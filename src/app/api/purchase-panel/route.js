import { assertPanelSourceAvailable, withPanelSourceGuard } from '@/lib/panelSourceExclusivity';
import { assertSourcesCurrent, captureSourceDependencies, recordApprovedRevision } from '@/lib/reapprovalService';
import { saveNumberedDocument } from '@/lib/saveNumberedDocument';
// app/api/purchase-panel/route.js
import { withBranchAccess } from '@/lib/branchAccess';
import { NextResponse } from "next/server";
import { identifierFormatError } from "@/lib/identifierFormats";
import connectDb from "@/lib/db";
import PurchasePanel from "./PurchasePanel";
import { handleModuleDelete } from "@/lib/deletion/handler";
import ConsignmentNote from "../consignment-note/ConsignmentNote";
import LoadingPanel from "../loading-panel/LoadingPanel";
import { getLRCompletion, LR_COMPLETION_SELECT } from "../loading-panel/findLRs";
import DetentionRule from "../detention-rules/DetentionRule";
import { detentionRuleFilter } from '@/lib/detentionRuleScope.mjs';
import { calculateDetention, selectDetentionRule } from "@/lib/detentionCalculation";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { getNextPurchaseNumber } from "./PurchaseCounter";
import mongoose from 'mongoose';
import { activeOperatingCompanyId, companyScopeFilter } from "@/lib/companyScope";
import AdvancePayment from "../Advance-Payment/AdvancePayment";
import POD from "../pod-panel/POD";
import { filterOpenOrderRows, validateOpenOrderRows } from '@/lib/orderRowStatus';
import { notifyModuleApprovers, notifyModuleCreateUsers, notifyModuleDecision } from '@/lib/workflowNotifications';
import { advanceForFixedBalance } from "@/lib/purchasePaymentTerms.mjs";

// ── PERMISSION FUNCTIONS ──

function isAuthorized(user) {
  if (!user) return false;

  // Company admins have full access
  if (user.type === "company") return true;

  // Admin role has full access
  if (user.roles && user.roles.includes("Admin")) return true;

  // Check module-based permissions for "Purchase Panel"
  const modules = user.modules || {};
  const moduleData = modules["Purchase Panel"];

  if (!moduleData || !moduleData.selected) return false;

  return true;
}

function hasPermission(user, action) {
  if (!user) return false;
  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  const moduleData = modules["Purchase Panel"];

  if (!moduleData || !moduleData.selected) return false;

  const permissions = moduleData.permissions || {};
  return permissions[action] === true;
}

async function validateUser(req, requiredAction = null) {
  const token = getTokenFromHeader(req);
  if (!token) return { error: "Authentication required. Please login.", status: 401 };

  try {
    const user = verifyJWT(token);
    if (!user) return { error: "Invalid or expired token. Please login again.", status: 401 };
    try { activeOperatingCompanyId(user); } catch (error) { return { error: error.message, status: 401 }; }

    if (!isAuthorized(user)) {
      return {
        error: "Access denied. You don't have permission to access Purchase Panel.",
        status: 403
      };
    }

    if (requiredAction && !hasPermission(user, requiredAction)) {
      return {
        error: `Permission denied: ${requiredAction} action not allowed for Purchase Panel.`,
        status: 403
      };
    }

    return { user, error: null, status: 200 };
  } catch (err) {
    console.error("JWT Verification Failed:", err?.message || err);
    return { error: "Authentication failed. Please login again.", status: 401 };
  }
}

// Read-only access for other modules that must pick a Purchase Panel record
// (e.g. Advance Payment). Their users get access based on THEIR OWN module
// permission, so they do not also need "Purchase Panel" permission.
const PURCHASE_LOOKUP_MODULES = {
  "advance-payment": "Advance Payment",
  pod: "Proof Of Delivery",
};

function isPurchaseDraft(purchase) {
  return !!purchase?.isDraft || purchase?.panelStatus === 'Draft';
}

function isPurchaseApproved(purchase) {
  return purchase?.approval?.status === 'Approved' && (!purchase.reapprovalState || purchase.reapprovalState === 'none') && !purchase.upstreamPending?.length;
}

async function validateUserForPurchaseLookup(req, forKey) {
  const moduleName = PURCHASE_LOOKUP_MODULES[forKey];
  if (!moduleName) return validateUser(req, "view");

  const token = getTokenFromHeader(req);
  if (!token) return { error: "Authentication required. Please login.", status: 401 };

  try {
    const user = verifyJWT(token);
    if (!user) return { error: "Invalid or expired token. Please login again.", status: 401 };
    try { activeOperatingCompanyId(user); } catch (error) { return { error: error.message, status: 401 }; }

    const isAdmin = user.type === "company" || user.roles?.includes("Admin");
    const moduleData = user.modules?.[moduleName];
    const canUseModule =
      isAdmin ||
      (moduleData?.selected === true &&
        (moduleData.permissions?.create === true || moduleData.permissions?.view === true));

    if (!canUseModule) {
      return { error: `Access denied. You don't have permission to access ${moduleName}.`, status: 403 };
    }
    return { user, error: null, status: 200 };
  } catch (err) {
    console.error("JWT Verification Failed:", err?.message || err);
    return { error: "Authentication failed. Please login again.", status: 401 };
  }
}

// ── HELPER FUNCTIONS ──

function num(value) {
  if (value === null || value === undefined || value === '') return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function advanceFromPaymentTerms(paymentTerms, purchaseAmount, fallbackAdvance = 0) {
  const amount = num(purchaseAmount);
  return advanceForFixedBalance(paymentTerms, amount) ?? num(fallbackAdvance);
}

function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

// The upload timestamp is the source of truth for Purchase arrival-in. Older
// Loading Info records may not have it, so retain their saved arrival values as
// a backward-compatible fallback.
function arrivalFromLoadingInfo(loadingInfo) {
  if (!loadingInfo) return null;

  if (loadingInfo.vehicleSlipUploadedAt) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date(loadingInfo.vehicleSlipUploadedAt))
      .reduce((result, part) => ({ ...result, [part.type]: part.value }), {});

    return {
      date: new Date(`${parts.year}-${parts.month}-${parts.day}`),
      time: `${parts.hour}:${parts.minute}`,
      outDate: loadingInfo.arrivalDetails?.outDate || null,
      outTime: loadingInfo.arrivalDetails?.outTime || ''
    };
  }

  const arrival = loadingInfo.arrivalDetails || {};
  return {
    date: arrival.date || null,
    time: arrival.time || '',
    outDate: arrival.outDate || null,
    outTime: arrival.outTime || ''
  };
}

// Departure (Out) = the moment the LAST LR of the Loading Info was approved with its
// invoice (every order row covered). A stored Out Date/Time always wins, because it is
// recorded once at that moment. Until all LRs are done there is no Out Date/Time.
async function arrivalWithLR(user, loadingInfo) {
  const base = arrivalFromLoadingInfo(loadingInfo);
  if (!loadingInfo?.vehicleArrivalNo) return base;
  if (base?.outDate) return base;

  const completion = await getLRCompletion(user, loadingInfo, LR_COMPLETION_SELECT);
  if (!completion.completedAt) return base;

  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(completion.completedAt)
    .reduce((r, part) => ({ ...r, [part.type]: part.value }), {});

  return {
    ...(base || {}),
    outDate: new Date(`${p.year}-${p.month}-${p.day}`),
    outTime: `${p.hour}:${p.minute}`
  };
}

async function getLRCodeByOrderNo(orderNo, companyId) {
  if (!orderNo) return '';

  try {
    const consignmentNote = await ConsignmentNote.findOne({
      'header.orderNo': orderNo,
      companyId: companyId
    }).lean();

    return consignmentNote?.lrNo || consignmentNote?.header?.lrNo || '';
  } catch (error) {
    console.error(`Error fetching LR code for order ${orderNo}:`, error);
    return '';
  }
}

async function getLRCodeForPurchase(purchase, companyId) {
  let lrCode = '';

  if (purchase.orderRows && purchase.orderRows.length > 0) {
    const firstOrderNo = purchase.orderRows[0]?.orderNo;
    if (firstOrderNo) {
      lrCode = await getLRCodeByOrderNo(firstOrderNo, companyId);
    }
  }

  return lrCode;
}

/* ========================================
   GET /api/purchase-panel - Requires 'view' permission
======================================== */
// Loading charges & expenses are entered on Loading Info (loadedWeighment).
// Loading Info is the source of truth, so Purchase Panel always mirrors it.
function loadingExpensesFromLoadingInfo(loadingInfo) {
  const w = loadingInfo?.loadedWeighment;
  if (!w) return null;
  const n = (v) => Number(v) || 0;
  const loadingExpenses = {
    loadingCharges: n(w.loadingCharges),
    loadingStaffMunshiyana: n(w.loadingStaffMunshiyana),
    otherExpenses: n(w.otherExpenses),
    vehicleFloorTarpaulin: n(w.vehicleFloorTarpaulin),
    vehicleOuterTarpaulin: n(w.vehicleOuterTarpaulin),
  };
  const totalLoadingExpenses = Object.values(loadingExpenses).reduce((a, b) => a + b, 0);
  return { loadingExpenses, totalLoadingExpenses };
}

async function branchHandlerGET(req) {
  try {
    await connectDb();
    const forKey = new URL(req.url).searchParams.get("for");
    const { user, error, status } = await validateUserForPurchaseLookup(req, forKey);
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const purchaseNo = url.searchParams.get("purchaseNo");
    const format = url.searchParams.get("format");
    const search = url.searchParams.get("search");
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");
    const statusFilter = url.searchParams.get("status");

    const enhancePurchase = async (purchase) => {
      let fromLocation = '';
      let toLocation = '';

      if (purchase.orderRows && purchase.orderRows.length > 0) {
        fromLocation = purchase.orderRows[0]?.from || '';
        toLocation = purchase.orderRows[0]?.to || '';
      }

      const lrCode = await getLRCodeForPurchase(purchase, user.companyId);
      const loadingInfo = purchase.loadingInfoNo
        ? await LoadingPanel.findOne(companyScopeFilter(user, { vehicleArrivalNo: purchase.loadingInfoNo })).lean()
        : null;
      const loadingArrival = await arrivalWithLR(user, loadingInfo);
      const arrivalDetails = loadingArrival
        ? {
          ...purchase.arrivalDetails,
          inDate: loadingArrival.date || purchase.arrivalDetails?.inDate || null,
          inTime: loadingArrival.time || purchase.arrivalDetails?.inTime || '',
          outDate: loadingArrival.outDate || purchase.arrivalDetails?.outDate || null,
          outTime: loadingArrival.outTime || purchase.arrivalDetails?.outTime || '',
        }
        : purchase.arrivalDetails;

      const loadingFromInfo = loadingExpensesFromLoadingInfo(loadingInfo);

      return {
        ...purchase,
        ...(loadingFromInfo || {}),
        arrivalDetails,
        fromLocation,
        toLocation,
        lrCode
      };
    };

    // CASE 1: GET SINGLE PURCHASE BY ID
    if (id) {
      if (!isValidObjectId(id)) {
        return NextResponse.json({
          success: false,
          message: "Invalid purchase ID format"
        }, { status: 400 });
      }

      const purchase = await PurchasePanel.findOne(companyScopeFilter(user, { _id: id })).lean();

      if (!purchase) {
        return NextResponse.json({
          success: false,
          message: "Purchase not found"
        }, { status: 404 });
      }

      if ((forKey === 'advance-payment' || forKey === 'pod') && isPurchaseDraft(purchase)) {
        return NextResponse.json({ success: false, message: "Draft Purchase Panels are not available for this workflow" }, { status: 404 });
      }
      if (forKey === 'advance-payment' && !isPurchaseApproved(purchase)) {
        return NextResponse.json({ success: false, message: "Only Approved Purchase Panels are available for Advance Payment." }, { status: 409 });
      }

      const enhancedPurchase = await enhancePurchase(purchase);
      if (forKey === 'advance-payment') enhancedPurchase.orderRows = await filterOpenOrderRows(user, enhancedPurchase.orderRows || []);

      return NextResponse.json({
        success: true,
        data: enhancedPurchase
      }, { status: 200 });
    }

    // CASE 2: GET SINGLE PURCHASE BY PURCHASE NUMBER
    if (purchaseNo) {
      const purchase = await PurchasePanel.findOne(companyScopeFilter(user, { purchaseNo })).lean();

      if (!purchase) {
        return NextResponse.json({
          success: false,
          message: "Purchase not found"
        }, { status: 404 });
      }

      if ((forKey === 'advance-payment' || forKey === 'pod') && isPurchaseDraft(purchase)) {
        return NextResponse.json({ success: false, message: "Draft Purchase Panels are not available for this workflow" }, { status: 404 });
      }
      if (forKey === 'advance-payment' && !isPurchaseApproved(purchase)) {
        return NextResponse.json({ success: false, message: "Only Approved Purchase Panels are available for Advance Payment." }, { status: 409 });
      }

      const enhancedPurchase = await enhancePurchase(purchase);
      if (forKey === 'advance-payment') enhancedPurchase.orderRows = await filterOpenOrderRows(user, enhancedPurchase.orderRows || []);

      return NextResponse.json({
        success: true,
        data: enhancedPurchase
      }, { status: 200 });
    }

    // CASE 3: TABLE FORMAT FOR LIST VIEW
    if (format === 'table') {
      let query = {};

      if (search) {
        query.$or = [
          { purchaseNo: { $regex: search, $options: 'i' } },
          { vnnNo: { $regex: search, $options: 'i' } },
          { pricingSerialNo: { $regex: search, $options: 'i' } },
          { subCompanyName: { $regex: search, $options: 'i' } },
          { subCompanyCode: { $regex: search, $options: 'i' } },
          { 'purchaseDetails.vendorName': { $regex: search, $options: 'i' } },
          { 'purchaseDetails.vehicleNo': { $regex: search, $options: 'i' } }
        ];
      }

      if (statusFilter) {
        if (statusFilter === 'Draft') {
          query.$and = [...(query.$and || []), { $or: [{ isDraft: true }, { panelStatus: 'Draft' }] }];
        }
        else query['approval.status'] = statusFilter;
      }

      if (fromDate || toDate) {
        query.createdAt = {};
        if (fromDate) {
          query.createdAt.$gte = new Date(fromDate);
        }
        if (toDate) {
          query.createdAt.$lte = new Date(toDate + 'T23:59:59');
        }
      }

      const purchases = await PurchasePanel.find(companyScopeFilter(user, query))
        .sort({ createdAt: -1 })
        .lean();

      const purchasesWithLR = await Promise.all(purchases.map(async (purchase) => {
        let fromLocation = '';
        let toLocation = '';
        let lrCode = '';

        if (purchase.orderRows && purchase.orderRows.length > 0) {
          fromLocation = purchase.orderRows[0]?.from || '';
          toLocation = purchase.orderRows[0]?.to || '';

          const firstOrderNo = purchase.orderRows[0]?.orderNo;
          if (firstOrderNo) {
            lrCode = await getLRCodeByOrderNo(firstOrderNo, user.companyId);
          }
        }

        const vehicleNo = purchase.purchaseDetails?.vehicleNo ||
          purchase.vehicleNo ||
          purchase.header?.vehicleNo ||
          '';

        return {
          _id: purchase._id,
          date: purchase.createdAt ? new Date(purchase.createdAt).toLocaleDateString('en-IN') : '',
          purchaseNo: purchase.purchaseNo || 'N/A',
          vnnNo: purchase.vnnNo || 'N/A',
          pricingSerialNo: purchase.pricingSerialNo || 'N/A',
          loadingInfoNo: purchase.loadingInfoNo || 'N/A',
          vendorName: purchase.purchaseDetails?.vendorName || 'N/A',
          vendorCode: purchase.purchaseDetails?.vendorCode || 'N/A',
          vehicleNo: vehicleNo,
          fromLocation: fromLocation,
          toLocation: toLocation,
          lrCode: lrCode,
          amount: purchase.purchaseAmountFromVNN || purchase.purchaseDetails?.amount || 0,
          balance: purchase.balance || 0,
          memoStatus: purchase.memoFile?.filePath || purchase.memoFile?.fullPath || purchase.memoFile?.filename ? 'Uploaded' : 'Pending',
          status: isPurchaseDraft(purchase) ? 'Draft' : (purchase.approval?.status || 'Pending'),
          isDraft: isPurchaseDraft(purchase),
          orderRows: forKey === 'advance-payment'
            ? await filterOpenOrderRows(user, purchase.orderRows || [])
            : (purchase.orderRows || []),
          subCompanyName: purchase.subCompanyName || '',
          subCompanyCode: purchase.subCompanyCode || ''
        };
      }));

      // Advance Payment page only: hide purchases that already have an advance payment,
      // including drafts, so a draft does not keep the purchase in the create picker/count.
      // Hide purchases that already have a payment/POD, for the page that is asking
      let tableResult = purchasesWithLR;
      const purchaseNos = purchasesWithLR.map((p) => p.purchaseNo);

      if (forKey === "advance-payment") {
        const existing = await AdvancePayment.find(
          companyScopeFilter(user, { purchaseNo: { $in: purchaseNos } })
        ).select("purchaseNo").lean();
        const used = new Set(existing.map((a) => a.purchaseNo));
        tableResult = purchasesWithLR.filter((p) =>
          !p.isDraft && p.status === 'Approved' && !used.has(p.purchaseNo)
        );
      } else if (forKey === "pod") {
        // POD requires an approved purchase with its memo uploaded.
        const eligibleSet = new Set(purchasesWithLR
          .filter((p) => p.status === "Approved" && p.memoStatus === "Uploaded")
          .map((p) => p.purchaseNo));
        // The POD edit page passes the purchase of the POD being edited so it stays selectable.
        const keepNo = (url.searchParams.get("includePurchaseNo") || "").trim();

        // Same rule as POST /api/pod-panel: a Rejected POD does not block a new one
        const existing = await POD.find(
          companyScopeFilter(user, {
            purchaseNo: { $in: purchaseNos },
            podStatus: { $ne: "Rejected" },
          })
        ).select("purchaseNo").lean();
        const used = new Set(existing.map((p) => p.purchaseNo));
        tableResult = purchasesWithLR.filter((p) =>
          (!p.isDraft && p.purchaseNo === keepNo) || (!p.isDraft && eligibleSet.has(p.purchaseNo) && !used.has(p.purchaseNo))
        );
      }

      // "yet to be created" chip on the Advance / POD list pages: same list the create dropdown shows
      if (url.searchParams.get("count") === "1") {
        return NextResponse.json({ success: true, data: { count: tableResult.length } }, { status: 200 });
      }

      return NextResponse.json({
        success: true,
        data: tableResult,
        count: tableResult.length
      }, { status: 200 });
    }

    // CASE 4: LIST FOR DROPDOWNS
    const purchases = await PurchasePanel.find(companyScopeFilter(user))
      .select('purchaseNo vnnNo pricingSerialNo subCompanyName subCompanyCode purchaseDetails.vendorName purchaseAmountFromVNN approval.status orderRows purchaseDetails.vehicleNo isDraft')
      .sort({ createdAt: -1 })
      .lean();

    const enhancedPurchases = await Promise.all(purchases.map(async (purchase) => {
      let fromLocation = '';
      let toLocation = '';
      let lrCode = '';

      if (purchase.orderRows && purchase.orderRows.length > 0) {
        fromLocation = purchase.orderRows[0]?.from || '';
        toLocation = purchase.orderRows[0]?.to || '';

        const firstOrderNo = purchase.orderRows[0]?.orderNo;
        if (firstOrderNo) {
          lrCode = await getLRCodeByOrderNo(firstOrderNo, user.companyId);
        }
      }

      const vehicleNo = purchase.purchaseDetails?.vehicleNo || '';

      return {
        ...purchase,
        fromLocation,
        toLocation,
        lrCode,
        vehicleNo
      };
    }));

    return NextResponse.json({
      success: true,
      data: enhancedPurchases
    }, { status: 200 });

  } catch (error) {
    console.error("❌ GET /purchase-panel error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to fetch purchases"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   POST /api/purchase-panel - Requires 'create' permission
======================================== */
async function branchHandlerPOST(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'create');
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const isDraftSave = body.saveMode === 'draft';
    const blockedRow = isDraftSave ? null : await validateOpenOrderRows(user, body.orderRows || body.orders || []);
    if (blockedRow) return NextResponse.json({ success: false, message: blockedRow }, { status: 409 });

    console.log("📝 Creating new purchase");

    // A Loading Info can create one Purchase. A hard-deleted Purchase is
    // absent from this check, which automatically releases its Loading Info.
    if (!body.loadingInfoNo) {
      return NextResponse.json({ success: false, message: "Loading Info is required." }, { status: 400 });
    }

    const eligibleLoadingInfo = await LoadingPanel.findOne(companyScopeFilter(user, {
      vehicleArrivalNo: body.loadingInfoNo,
      panelStatus: { $in: ['Approved', 'Completed'] },
    })).lean();
    if (!eligibleLoadingInfo) {
      return NextResponse.json({ success: false, message: "Select an approved or completed Loading Info." }, { status: 400 });
    }
    if (eligibleLoadingInfo.reapprovalState && eligibleLoadingInfo.reapprovalState !== 'none' || eligibleLoadingInfo.upstreamPending?.length) {
      return NextResponse.json({ success: false, message: 'This Loading Info is under review. Purchase creation is paused until its reapproval is complete.' }, { status: 409 });
    }
    const heldLoadingRow = await validateOpenOrderRows(user, eligibleLoadingInfo.orderRows || []);
    if (heldLoadingRow) return NextResponse.json({ success: false, message: heldLoadingRow }, { status: 409 });

    const existingPurchase = await PurchasePanel.findOne(
      companyScopeFilter(user, { loadingInfoNo: body.loadingInfoNo }),
    ).lean();

    if (existingPurchase) {
      return NextResponse.json({ success: false, message: `Loading Info ${body.loadingInfoNo} is already used in purchase ${existingPurchase.purchaseNo}.` }, { status: 409 });
    }
    // Assigned only inside the document-save transaction below.
    const purchaseNo = undefined;

    const subCompanyId = user.activeOperatingCompanyId;
    const subCompanyName = user.activeOperatingCompanyName || '';
    const subCompanyCode = user.activeOperatingCompanyCode || '';

    const processedOrderRows = (body.orders || body.orderRows || []).map(row => ({
      _id: new mongoose.Types.ObjectId(),
      orderNo: row.orderNo || '',
      orderRowId: row.orderRowId || row.originalRowId || row._id || '',
      partyName: row.partyName || '',
      plantCode: row.plantCode || '',
      plantName: row.plantName || '',
      orderType: row.orderType || 'Sales',
      pinCode: row.pinCode || '',
      taluka: row.taluka || '',
      district: row.district || '',
      state: row.state || '',
      stateName: row.stateName || row.state || '',
      country: row.country || '',
      from: row.from || '',
      fromName: row.fromName || row.from || '',
      fromState: row.fromState || '',
      to: row.to || '',
      toName: row.toName || row.to || '',
      locationRemark: row.locationRemark || "",
      locationRate: row.locationRate || '',
      priceList: row.priceList || '',
      weight: num(row.weight),
      rate: num(row.rate),
      totalAmount: num(row.totalAmount) || (num(row.weight) * num(row.rate)),
      collectionCharges: row.collectionCharges || '0',
      cancellationCharges: row.cancellationCharges || 'Nil',
      loadingCharges: row.loadingCharges || 'Nil',
      otherCharges: row.otherCharges || '0',
      localStatus: row.localStatus || 'unknown',
      localStatusLabel: row.localStatusLabel || 'Unknown',
      subCompanyId,
      subCompanyName,
      subCompanyCode
    }));

    const processedAdditions = (body.additions || []).map(row => ({
      _id: new mongoose.Types.ObjectId(),
      description: row.description || '',
      amount: num(row.amount)
    }));

    const processedDeductions = (body.deductions || []).map(row => ({
      _id: new mongoose.Types.ObjectId(),
      description: row.description || '',
      amount: num(row.amount)
    }));

    const totalOrderAmount = processedOrderRows.reduce((sum, row) => sum + (row.totalAmount || 0), 0);
    const totalAdditions = processedAdditions.reduce((sum, row) => sum + (row.amount || 0), 0);
    const totalDeductions = processedDeductions.reduce((sum, row) => sum + (row.amount || 0), 0);

    const purchaseAmountFromVNN = num(body.purchaseAmountFromVNN) || num(body.purchaseDetails?.amount) || totalOrderAmount;
    const advance = advanceFromPaymentTerms(
      body.purchaseDetails?.paymentTerms,
      purchaseAmountFromVNN,
      body.purchaseDetails?.advance,
    );

    const totalLoadingExpenses = (
      num(body.loadingExpenses?.loadingCharges) +
      num(body.loadingExpenses?.loadingStaffMunshiyana) +
      num(body.loadingExpenses?.otherExpenses) +
      num(body.loadingExpenses?.vehicleFloorTarpaulin) +
      num(body.loadingExpenses?.vehicleOuterTarpaulin)
    );

    const totalWarehouseExpenses = (
      num(body.warehouseExpenses?.wVehicleFloorTarpaulin) +
      num(body.warehouseExpenses?.wVehicleOuterTarpaulin)
    );

    const balance = purchaseAmountFromVNN - advance;
    const netEffect = advance + totalAdditions - totalDeductions - totalLoadingExpenses - totalWarehouseExpenses;

    let branchId = null;
    if (body.header?.branch) {
      if (isValidObjectId(body.header.branch)) {
        branchId = new mongoose.Types.ObjectId(body.header.branch);
      } else if (typeof body.header.branch === 'object' && body.header.branch._id) {
        branchId = new mongoose.Types.ObjectId(body.header.branch._id);
      }
    }

    // Loading Info is the source of truth for gate arrival/departure timestamps.
    const linkedLoadingInfo = body.loadingInfoNo
      ? await LoadingPanel.findOne(companyScopeFilter(user, { vehicleArrivalNo: body.loadingInfoNo })).lean()
      : null;
    const loadingArrival = (await arrivalWithLR(user, linkedLoadingInfo)) || {};
    const arrivalDetails = {
      inDate: loadingArrival.date ? new Date(loadingArrival.date) : (body.arrivalDetails?.inDate ? new Date(body.arrivalDetails.inDate) : null),
      inTime: loadingArrival.time || body.arrivalDetails?.inTime || '',
      outDate: loadingArrival.outDate ? new Date(loadingArrival.outDate) : (body.arrivalDetails?.outDate ? new Date(body.arrivalDetails.outDate) : null),
      outTime: loadingArrival.outTime || body.arrivalDetails?.outTime || '',
      remarks: body.arrivalDetails?.remarks || '',
      detentionDays: num(body.arrivalDetails?.detentionDays),
      detentionAmount: num(body.arrivalDetails?.detentionAmount)
    };

    let purchase = new PurchasePanel({
      purchaseNo,
      vehicleNegotiationId: body.vehicleNegotiationId || null,
      vnnNo: body.vnnNo || body.selectedVNNNo || '',
      pricingSerialNo: body.header?.pricingSerialNo || body.pricingSerialNo || '',
      loadingInfoNo: body.loadingInfoNo || '',
      purchaseAmountFromVNN,

      // Sub-Company at main level
      subCompanyId,
      subCompanyName,
      subCompanyCode,

      header: {
        purchaseNo,
        pricingSerialNo: body.header?.pricingSerialNo || '',
        branch: branchId,
        branchName: body.header?.branchName || '',
        branchCode: body.header?.branchCode || '',
        subCompanyId,
        subCompanyName,
        subCompanyCode,
        date: body.header?.date ? new Date(body.header.date) : new Date(),
        delivery: body.header?.delivery || 'Normal',
      },

      billing: {
        billingType: body.billing?.billingType || 'Multi - Order',
        noOfLoadingPoints: body.billing?.noOfLoadingPoints || '1',
        noOfDroppingPoint: body.billing?.noOfDroppingPoint || '1',
        collectionCharges: body.billing?.collectionCharges || '0',
        cancellationCharges: body.billing?.cancellationCharges || 'Nil',
        loadingCharges: body.billing?.loadingCharges || 'Nil',
        otherCharges: body.billing?.otherCharges || 'Nil',
      },

      orderRows: processedOrderRows,

      purchaseDetails: {
        vendorStatus: body.purchaseDetails?.vendorStatus || 'Active',
        vendorName: body.purchaseDetails?.vendorName || '',
        vendorCode: body.purchaseDetails?.vendorCode || '',
        vehicleNo: body.purchaseDetails?.vehicleNo || '',
        vehicleType: body.purchaseDetails?.vehicleType || '',
        driverMobileNo: body.purchaseDetails?.driverMobileNo || '',
        purchaseType: body.purchaseDetails?.purchaseType || 'Loading & Unloading',
        paymentTerms: body.purchaseDetails?.paymentTerms || '80 % Advance',
        rateType: body.purchaseDetails?.rateType || 'Per MT',
        rate: num(body.purchaseDetails?.rate),
        weight: num(body.purchaseDetails?.weight),
        amount: purchaseAmountFromVNN,
        advance: advance,
        vehicleFloorTarpaulin: num(body.purchaseDetails?.vehicleFloorTarpaulin),
        vehicleOuterTarpaulin: num(body.purchaseDetails?.vehicleOuterTarpaulin),
        purchaseDate: body.purchaseDetails?.purchaseDate ? new Date(body.purchaseDetails.purchaseDate) : new Date(),
        subCompanyId,
        subCompanyName,
        subCompanyCode
      },

      loadingExpenses: {
        loadingCharges: num(body.loadingExpenses?.loadingCharges),
        loadingStaffMunshiyana: num(body.loadingExpenses?.loadingStaffMunshiyana),
        otherExpenses: num(body.loadingExpenses?.otherExpenses),
        vehicleFloorTarpaulin: num(body.loadingExpenses?.vehicleFloorTarpaulin),
        vehicleOuterTarpaulin: num(body.loadingExpenses?.vehicleOuterTarpaulin),
      },
      totalLoadingExpenses,

      warehouseExpenses: {
        wVehicleFloorTarpaulin: num(body.warehouseExpenses?.wVehicleFloorTarpaulin),
        wVehicleOuterTarpaulin: num(body.warehouseExpenses?.wVehicleOuterTarpaulin),
      },
      totalWarehouseExpenses,

      additions: processedAdditions,
      deductions: processedDeductions,
      totalAdditions,
      totalDeductions,
      totalOrderAmount,
      balance,
      netEffect,

      registeredVehicle: {
        vehiclePlate: body.registeredVehicle?.vehiclePlate || body.registeredVehicle?.registeredPlate || '',
        isRegistered: body.registeredVehicle?.isRegistered || false,
      },

      approval: {
        status: body.approval?.status || 'Pending',
        remarks: body.approval?.remarks || '',
      },

      arrivalDetails,

      memoFile: body.memoFile || null,

      companyId: user.companyId,
      createdBy: user.id,
      panelStatus: 'Draft',
      isDraft: isDraftSave
    });

    // Covers the rare case where a Purchase is created after its LR already exists.
    if (loadingArrival.date && loadingArrival.time && loadingArrival.outDate && loadingArrival.outTime) {
      const rules = await DetentionRule.find(detentionRuleFilter(user, { active: true, effectiveFrom: { $lte: new Date() } })).sort({ priority: 1, effectiveFrom: -1 }).lean();
      const localStatus = processedOrderRows[0]?.localStatus || 'unknown';
      const rule = selectDetentionRule(rules, localStatus, loadingArrival.time);
      const result = calculateDetention({ inDate: loadingArrival.date, inTime: loadingArrival.time, outDate: loadingArrival.outDate, outTime: loadingArrival.outTime, localStatus, rule });
      if (result) Object.assign(purchase.arrivalDetails, result);
    }

    await captureSourceDependencies('purchase', purchase, user.companyId, { save: false });
    purchase = await saveNumberedDocument(purchase, async session => {
      await assertPanelSourceAvailable(user, 'purchase', purchase, session);
      return getNextPurchaseNumber(user.companyId, user.activeOperatingCompanyId, user.activeOperatingCompanyCode, session);
    }, ["purchaseNo", "header.purchaseNo"], { validateBeforeSave: !isDraftSave });
    if (!isDraftSave && purchase.approval?.status === 'Pending') {
      await notifyModuleApprovers({ user, module: 'Purchase Panel', panelLabel: 'Purchase Panel',
        reference: purchase.purchaseNo, url: `/admin/Purchase-Panel/${purchase._id}` });
    }

    return NextResponse.json({
      success: true,
      message: "Purchase created successfully",
      data: {
        _id: purchase._id,
        purchaseNo: purchase.purchaseNo,
        vnnNo: purchase.vnnNo,
        pricingSerialNo: purchase.pricingSerialNo,
        subCompanyName: purchase.subCompanyName,
        subCompanyCode: purchase.subCompanyCode
      }
    }, { status: 201 });

  } catch (error) {
    console.error("❌ POST /purchase-panel error:", error);

    if (error.code === 11000) {
      return NextResponse.json({
        success: false,
        message: "Purchase number already exists"
      }, { status: 400 });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json({
        success: false,
        message: messages.join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: error.message || "Failed to create purchase"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   PUT /api/purchase-panel - Requires 'edit' permission
======================================== */
async function branchHandlerPUT(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req);
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }
    const canEdit = hasPermission(user, 'edit');
    if (!canEdit) {
      return NextResponse.json({
        success: false,
        message: "Permission denied: edit action required for Purchase Panel.",
        code: 'FORBIDDEN'
      }, { status: 403 });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const { id } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Purchase ID is required"
      }, { status: 400 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid purchase ID format"
      }, { status: 400 });
    }

    const purchase = await PurchasePanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!purchase) {
      return NextResponse.json({
        success: false,
        message: "Purchase not found"
      }, { status: 404 });
    }

    const sourceBeforeEdit = purchase.toObject({ depopulate: true });
    const saveMode = body.saveMode;
    const correctionOpen = purchase.reapprovalState === 'unlocked' && !purchase.upstreamPending?.length;
    if (purchase.upstreamPending?.length || ['blockedByUpstream', 'syncFailed', 'pendingApproval', 'pendingReapproval'].includes(purchase.reapprovalState)) return NextResponse.json({success:false,message:'Finish the upstream review or the current Purchase approval before editing this record.'},{status:409});
    const wasDraft = isPurchaseDraft(purchase) || correctionOpen;
    if (saveMode && !['draft', 'submit'].includes(saveMode)) {
      return NextResponse.json({ success: false, message: "Invalid saveMode" }, { status: 400 });
    }
    if ((saveMode === 'draft' || saveMode === 'submit') && !wasDraft) {
      return NextResponse.json({ success: false, message: "Only a draft can be saved as draft or submitted" }, { status: 400 });
    }
    if (!saveMode && wasDraft) {
      return NextResponse.json({ success: false, message: "Submit this draft for approval first" }, { status: 400 });
    }

    if (saveMode === 'submit' && canEdit) {
      purchase.isDraft = false;
      purchase.panelStatus = 'Submitted';
      purchase.approval = { ...(purchase.approval?.toObject?.() || purchase.approval || {}), status: 'Pending' };
    }

    // Approval decisions are handled through the approval workflow, never the
    // regular edit form. A submitted draft must enter that workflow as Pending.

    // Once approved/completed the purchase is locked. Only the MEMO file may still change.
    const purchaseLocked = !correctionOpen && (
      ['Approved', 'Completed'].includes(purchase.panelStatus) ||
      purchase.approval?.status === 'Approved');
    if (purchaseLocked) {
      const blockedKeys = Object.keys(body).filter((k) => !['id', 'memoFile'].includes(k));
      if (blockedKeys.length) {
        return NextResponse.json({
          success: false,
          message: `Purchase ${purchase.purchaseNo} is ${purchase.panelStatus || purchase.approval?.status} and can no longer be edited.`,
          code: 'LOCKED'
        }, { status: 409 });
      }
    }

    purchase.subCompanyId = user.activeOperatingCompanyId;
    purchase.subCompanyName = user.activeOperatingCompanyName || '';
    purchase.subCompanyCode = user.activeOperatingCompanyCode || '';

    // Update references
    if (body.vehicleNegotiationId !== undefined) purchase.vehicleNegotiationId = body.vehicleNegotiationId;
    if (body.vnnNo !== undefined) purchase.vnnNo = body.vnnNo;
    if (body.pricingSerialNo !== undefined) purchase.pricingSerialNo = body.pricingSerialNo;
    if (body.loadingInfoNo !== undefined) purchase.loadingInfoNo = body.loadingInfoNo;
    if (body.purchaseAmountFromVNN !== undefined) purchase.purchaseAmountFromVNN = num(body.purchaseAmountFromVNN);

    // Update header
    if (body.header) {
      purchase.header = {
        ...purchase.header,
        ...body.header,
        branch: body.header.branch ? new mongoose.Types.ObjectId(body.header.branch) : purchase.header.branch,
        subCompanyId: user.activeOperatingCompanyId,
        subCompanyName: user.activeOperatingCompanyName || '',
        subCompanyCode: user.activeOperatingCompanyCode || '',
        date: body.header.date ? new Date(body.header.date) : purchase.header.date
      };
    }

    // Update billing
    if (body.billing) {
      purchase.billing = {
        ...purchase.billing,
        ...body.billing
      };
    }

    // Update order rows with sub-company
    if (body.orderRows || body.orders) {
      const orders = body.orderRows || body.orders;
      purchase.orderRows = orders.map(row => ({
        _id: row._id && isValidObjectId(row._id)
          ? new mongoose.Types.ObjectId(row._id)
          : new mongoose.Types.ObjectId(),
        orderNo: row.orderNo || '',
        partyName: row.partyName || '',
        orderRowId: row.orderRowId || row.originalRowId || row._id || '',
        plantCode: row.plantCode || '',
        plantName: row.plantName || '',
        orderType: row.orderType || 'Sales',
        pinCode: row.pinCode || '',
        taluka: row.taluka || '',
        district: row.district || '',
        state: row.state || '',
        stateName: row.stateName || row.state || '',
        country: row.country || '',
        from: row.from || '',
        fromName: row.fromName || row.from || '',
        fromState: row.fromState || '',
        to: row.to || '',
        toName: row.toName || row.to || '',
        locationRemark: row.locationRemark || "",
        locationRate: row.locationRate || '',
        priceList: row.priceList || '',
        weight: num(row.weight),
        rate: num(row.rate),
        totalAmount: num(row.totalAmount) || (num(row.weight) * num(row.rate)),
        collectionCharges: row.collectionCharges || '0',
        cancellationCharges: row.cancellationCharges || 'Nil',
        loadingCharges: row.loadingCharges || 'Nil',
        otherCharges: row.otherCharges || '0',
        localStatus: row.localStatus || 'unknown',
        localStatusLabel: row.localStatusLabel || 'Unknown',
        subCompanyId: user.activeOperatingCompanyId,
        subCompanyName: user.activeOperatingCompanyName || '',
        subCompanyCode: user.activeOperatingCompanyCode || ''
      }));
    }

    // Update purchase details with sub-company
    if (body.purchaseDetails) {
      purchase.purchaseDetails = {
        ...purchase.purchaseDetails,
        ...body.purchaseDetails,
        rate: num(body.purchaseDetails.rate),
        weight: num(body.purchaseDetails.weight),
        amount: num(body.purchaseDetails.amount),
        advance: num(body.purchaseDetails.advance),
        vehicleFloorTarpaulin: num(body.purchaseDetails.vehicleFloorTarpaulin),
        vehicleOuterTarpaulin: num(body.purchaseDetails.vehicleOuterTarpaulin),
        subCompanyId: purchase.subCompanyId || null,
        subCompanyName: purchase.subCompanyName || '',
        subCompanyCode: purchase.subCompanyCode || '',
        purchaseDate: body.purchaseDetails.purchaseDate ? new Date(body.purchaseDetails.purchaseDate) : purchase.purchaseDetails.purchaseDate
      };
    }

    // Update loading expenses (Loading Info wins over whatever the form sent)
    const putLoadingSource = purchase.loadingInfoNo
      ? await LoadingPanel.findOne(companyScopeFilter(user, { vehicleArrivalNo: purchase.loadingInfoNo })).lean()
      : null;
    const putLoadingFromInfo = loadingExpensesFromLoadingInfo(putLoadingSource);
    if (putLoadingFromInfo) {
      body.loadingExpenses = putLoadingFromInfo.loadingExpenses;
    }
    if (body.loadingExpenses) {
      purchase.loadingExpenses = {
        loadingCharges: num(body.loadingExpenses.loadingCharges),
        loadingStaffMunshiyana: num(body.loadingExpenses.loadingStaffMunshiyana),
        otherExpenses: num(body.loadingExpenses.otherExpenses),
        vehicleFloorTarpaulin: num(body.loadingExpenses.vehicleFloorTarpaulin),
        vehicleOuterTarpaulin: num(body.loadingExpenses.vehicleOuterTarpaulin)
      };
      purchase.totalLoadingExpenses = (
        purchase.loadingExpenses.loadingCharges +
        purchase.loadingExpenses.loadingStaffMunshiyana +
        purchase.loadingExpenses.otherExpenses +
        purchase.loadingExpenses.vehicleFloorTarpaulin +
        purchase.loadingExpenses.vehicleOuterTarpaulin
      );
    }

    // Update warehouse expenses
    if (body.warehouseExpenses) {
      purchase.warehouseExpenses = {
        wVehicleFloorTarpaulin: num(body.warehouseExpenses.wVehicleFloorTarpaulin),
        wVehicleOuterTarpaulin: num(body.warehouseExpenses.wVehicleOuterTarpaulin)
      };
      purchase.totalWarehouseExpenses = (
        purchase.warehouseExpenses.wVehicleFloorTarpaulin +
        purchase.warehouseExpenses.wVehicleOuterTarpaulin
      );
    }

    // Update additions
    if (body.additions) {
      purchase.additions = body.additions.map(row => ({
        _id: row._id && isValidObjectId(row._id)
          ? new mongoose.Types.ObjectId(row._id)
          : new mongoose.Types.ObjectId(),
        description: row.description || '',
        amount: num(row.amount)
      }));
      purchase.totalAdditions = purchase.additions.reduce((sum, row) => sum + (row.amount || 0), 0);
    }

    // Update deductions
    if (body.deductions) {
      purchase.deductions = body.deductions.map(row => ({
        _id: row._id && isValidObjectId(row._id)
          ? new mongoose.Types.ObjectId(row._id)
          : new mongoose.Types.ObjectId(),
        description: row.description || '',
        amount: num(row.amount)
      }));
      purchase.totalDeductions = purchase.deductions.reduce((sum, row) => sum + (row.amount || 0), 0);
    }

    // Update totals
    purchase.totalOrderAmount = purchase.orderRows.reduce((sum, row) => sum + (row.totalAmount || 0), 0);
    const purchaseAmount = purchase.purchaseAmountFromVNN || purchase.purchaseDetails?.amount || 0;
    purchase.purchaseDetails.advance = advanceFromPaymentTerms(
      purchase.purchaseDetails.paymentTerms,
      purchaseAmount,
      purchase.purchaseDetails.advance,
    );
    purchase.balance = purchaseAmount - (purchase.purchaseDetails?.advance || 0);
    purchase.netEffect = (purchase.purchaseDetails?.advance || 0) + purchase.totalAdditions - purchase.totalDeductions - purchase.totalLoadingExpenses - purchase.totalWarehouseExpenses;

    // Update registered vehicle
    if (body.registeredVehicle) {
      purchase.registeredVehicle = {
        vehiclePlate: body.registeredVehicle.vehiclePlate || body.registeredVehicle.registeredPlate || purchase.registeredVehicle.vehiclePlate,
        isRegistered: body.registeredVehicle.isRegistered !== undefined ? body.registeredVehicle.isRegistered : purchase.registeredVehicle.isRegistered
      };
    }

    // Keep Loading Info/LR timestamps and detention result server-controlled.
    if (body.arrivalDetails) {
      const source = purchase.loadingInfoNo
        ? await LoadingPanel.findOne(companyScopeFilter(user, { vehicleArrivalNo: purchase.loadingInfoNo })).lean()
        : null;
      const loadingArrival = await arrivalWithLR(user, source);
      if (loadingArrival) {
        purchase.arrivalDetails.inDate = loadingArrival.date || purchase.arrivalDetails.inDate;
        purchase.arrivalDetails.inTime = loadingArrival.time || purchase.arrivalDetails.inTime;
        purchase.arrivalDetails.outDate = loadingArrival.outDate || purchase.arrivalDetails.outDate;
        purchase.arrivalDetails.outTime = loadingArrival.outTime || purchase.arrivalDetails.outTime;
      }
      purchase.arrivalDetails.remarks = body.arrivalDetails.remarks !== undefined ? body.arrivalDetails.remarks : purchase.arrivalDetails.remarks;
    }

    // Update memo file
    if (body.memoFile !== undefined) {
      purchase.memoFile = body.memoFile;
    }

    if (saveMode === 'draft') {
      purchase.isDraft = true;
      purchase.panelStatus = 'Draft';
    }
    if (correctionOpen) {
      purchase.approval.status = 'Pending';
      purchase.isDraft = saveMode !== 'submit';
      purchase.panelStatus = saveMode === 'submit' ? 'Submitted' : 'Draft';
      purchase.reapprovalState = saveMode === 'submit' ? 'pendingApproval' : 'unlocked';
    }
    await captureSourceDependencies('purchase', purchase, user.companyId, { save: false });
    await withPanelSourceGuard(user, 'purchase', purchase, sourceBeforeEdit, session => purchase.save({ validateBeforeSave: saveMode !== 'draft', session }));
    if (saveMode === 'submit') {
      await notifyModuleApprovers({
        user, module: 'Purchase Panel', panelLabel: 'Purchase Panel',
        reference: purchase.purchaseNo, url: `/admin/Purchase-Panel/${purchase._id}`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Purchase updated successfully",
      data: {
        _id: purchase._id,
        purchaseNo: purchase.purchaseNo,
        vnnNo: purchase.vnnNo,
        pricingSerialNo: purchase.pricingSerialNo,
        subCompanyName: purchase.subCompanyName,
        subCompanyCode: purchase.subCompanyCode
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PUT /purchase-panel error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update purchase"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   DELETE /api/purchase-panel - Requires 'delete' permission
======================================== */
async function branchHandlerDELETE(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'delete');
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }
    return await handleModuleDelete(req, 'purchase', user);

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Valid ID is required"
      }, { status: 400 });
    }

    const result = await PurchasePanel.deleteOne(companyScopeFilter(user, { _id: id }));

    if (result.deletedCount === 0) {
      return NextResponse.json({
        success: false,
        message: "Purchase not found"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Purchase deleted successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("❌ DELETE /purchase-panel error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to delete purchase"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   PATCH /api/purchase-panel - Requires 'approve' permission
   Handles: approve, reject, complete with remarks
======================================== */
async function branchHandlerPATCH(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'approve');
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const { id, action, remarks } = body;

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Valid ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating purchase status: ${id} - ${action}`);

    const purchase = await PurchasePanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!purchase) {
      return NextResponse.json({
        success: false,
        message: "Purchase not found"
      }, { status: 404 });
    }

    if (purchase.upstreamPending?.length || ['blockedByUpstream', 'unlocked', 'syncFailed'].includes(purchase.reapprovalState)) return NextResponse.json({success:false,message:'Purchase approval is blocked until upstream review is complete and corrections are submitted.'},{status:409});
    await assertSourcesCurrent(purchase, user.companyId);
    await captureSourceDependencies('purchase', purchase, user.companyId, { save: false });
    await assertSourcesCurrent(purchase, user.companyId);

    if (purchase.isDraft) {
      return NextResponse.json({ success: false, message: "Open and save this draft before changing its approval status." }, { status: 400 });
    }

    const allowedActions = ['approve', 'reject', 'complete'];
    if (!allowedActions.includes(action)) {
      return NextResponse.json({
        success: false,
        message: "Invalid action. Allowed: approve, reject, complete"
      }, { status: 400 });
    }

    const statusMap = {
      'approve': 'Approved',
      'reject': 'Rejected',
      'complete': 'Completed'
    };

    // Update approval status
    purchase.approval.status = statusMap[action];

    // Update remarks if provided
    if (remarks !== undefined) {
      purchase.approval.remarks = remarks;
    }

    // Update panel status
    purchase.panelStatus = statusMap[action];

    if (action === 'reject' && purchase.reapprovalState && purchase.reapprovalState !== 'none') { purchase.reapprovalState = 'unlocked'; purchase.isDraft = true; purchase.panelStatus = 'Draft'; }
    await purchase.save();
    if (action === 'approve' || action === 'complete') await recordApprovedRevision('purchase', purchase._id, user);

    await notifyModuleDecision({ user, record: purchase, module: 'Purchase Panel', reference: purchase.purchaseNo, action, url: `/admin/Purchase-Panel/${purchase._id}` });
    if (action === 'approve' || action === 'complete') {
      await notifyModuleCreateUsers({
        user, module: 'Advance Payment', panelLabel: 'Purchase Panel',
        reference: purchase.purchaseNo, url: '/admin/Advance-Payment/create',
      });
      if (purchase.memoFile?.filePath || purchase.memoFile?.fullPath || purchase.memoFile?.filename) {
        await notifyModuleCreateUsers({
          user, module: 'Proof Of Delivery', panelLabel: 'Purchase Panel',
          reference: purchase.purchaseNo, url: '/admin/ProofofDelivery/create',
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Purchase ${action}d successfully`,
      data: {
        _id: purchase._id,
        purchaseNo: purchase.purchaseNo,
        status: purchase.approval.status,
        remarks: purchase.approval.remarks
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PATCH /purchase-panel error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update purchase status"
    }, { status: error.status || 500 });
  }
}

export const GET = withBranchAccess(branchHandlerGET);
export const POST = withBranchAccess(branchHandlerPOST);
export const PUT = withBranchAccess(branchHandlerPUT);
export const DELETE = withBranchAccess(branchHandlerDELETE);
export const PATCH = withBranchAccess(branchHandlerPATCH);
