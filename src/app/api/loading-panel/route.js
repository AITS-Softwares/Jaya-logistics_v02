import { assertPanelSourceAvailable, withPanelSourceGuard } from '@/lib/panelSourceExclusivity';
import { reconcileOrderCancellations } from '@/lib/reconcileOrderCancellations';
import { panelApprovalStatus } from '@/lib/reapprovalPresentation.mjs';
import { loadingSubmissionError } from '@/lib/loadingPhotoPolicy.mjs';
import { saveNumberedDocument } from '@/lib/saveNumberedDocument';
import { isStagedLoading, newLoadingWorkflow, filterLoadingFields, prepareLoadingEdit, loadingApprovalDecision, loadingWorkflowForReview } from '@/lib/loadingApprovalWorkflow.mjs';


// import { NextResponse } from "next/server";
// import connectDb from "@/lib/db";
// import LoadingPanel from "./LoadingPanel";
// import { getNextLoadingNumber } from "./LoadingCounter";
// import mongoose from 'mongoose';
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

// // ── PERMISSION FUNCTIONS ──

// function isAuthorized(user) {
//   if (!user) return false;

//   // Company admins have full access
//   if (user.type === "company") return true;

//   // Admin role has full access
//   if (user.roles && user.roles.includes("Admin")) return true;

//   // Check module-based permissions for "Loading Info"
//   const modules = user.modules || {};
//   const moduleData = modules["Loading Info"];

//   if (!moduleData || !moduleData.selected) return false;

//   return true;
// }

// function hasPermission(user, action) {
//   if (!user) return false;
//   if (user.type === "company") return true;
//   if (user.roles && user.roles.includes("Admin")) return true;

//   const modules = user.modules || {};
//   const moduleData = modules["Loading Info"];

//   if (!moduleData || !moduleData.selected) return false;

//   const permissions = moduleData.permissions || {};
//   return permissions[action] === true;
// }

// async function validateUser(req, requiredAction = null) {
//   const token = getTokenFromHeader(req);
//   if (!token) return { error: "Authentication required. Please login.", status: 401 };

//   try {
//     const user = verifyJWT(token);
//     if (!user) return { error: "Invalid or expired token. Please login again.", status: 401 };

//     if (!isAuthorized(user)) {
//       return { 
//         error: "Access denied. You don't have permission to access Loading Info.", 
//         status: 403 
//       };
//     }

//     if (requiredAction && !hasPermission(user, requiredAction)) {
//       return { 
//         error: `Permission denied: ${requiredAction} action not allowed for Loading Info.`, 
//         status: 403 
//       };
//     }

//     return { user, error: null, status: 200 };
//   } catch (err) {
//     console.error("JWT Verification Failed:", err?.message || err);
//     return { error: "Authentication failed. Please login again.", status: 401 };
//   }
// }

// // ── HELPER FUNCTIONS ──

// function num(value) {
//   if (value === null || value === undefined || value === '') return 0;
//   const n = Number(value);
//   return Number.isFinite(n) ? n : 0;
// }

// function isValidObjectId(id) {
//   return id && mongoose.Types.ObjectId.isValid(id);
// }

// /* ========================================
//    GET /api/loading-panel - Requires 'view' permission
// ======================================== */
// export async function GET(req) {
//   await connectDb();
//   const { user, error, status } = await validateUser(req, 'view');
//   if (error) {
//     return NextResponse.json({ 
//       success: false, 
//       message: error,
//       code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//     }, { status });
//   }

//   try {
//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");
//     const vehicleArrivalNo = url.searchParams.get("vehicleArrivalNo");
//     const format = url.searchParams.get("format");
//     const search = url.searchParams.get("search");
//     const fromDate = url.searchParams.get("fromDate");
//     const toDate = url.searchParams.get("toDate");

//     // ============ CASE 1: GET SINGLE LOADING PANEL ============
//     if (id || vehicleArrivalNo) {
//       console.log(`📄 Fetching loading panel: ${id || vehicleArrivalNo}`);

//       let query = { companyId: user.companyId };

//       if (id && isValidObjectId(id)) {
//         query._id = id;
//       } else if (vehicleArrivalNo) {
//         query.vehicleArrivalNo = vehicleArrivalNo;
//       } else {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Invalid ID format" 
//         }, { status: 400 });
//       }

//       const loadingPanel = await LoadingPanel.findOne(query).lean();

//       if (!loadingPanel) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Loading panel not found" 
//         }, { status: 404 });
//       }

//       // Format dates for frontend
//       const formattedPanel = {
//         ...loadingPanel,
//         date: loadingPanel.date ? new Date(loadingPanel.date).toISOString().split('T')[0] : '',
//         arrivalDetails: {
//           ...loadingPanel.arrivalDetails,
//           date: loadingPanel.arrivalDetails?.date ? 
//             new Date(loadingPanel.arrivalDetails.date).toISOString().split('T')[0] : '',
//           outDate: loadingPanel.arrivalDetails?.outDate ? 
//             new Date(loadingPanel.arrivalDetails.outDate).toISOString().split('T')[0] : ''
//         },
//         // Convert Map to object for frontend
//         vlPhotoDetails: loadingPanel.vlPhotoDetails instanceof Map 
//           ? Object.fromEntries(loadingPanel.vlPhotoDetails) 
//           : (loadingPanel.vlPhotoDetails || {})
//       };

//       return NextResponse.json({ 
//         success: true, 
//         data: formattedPanel 
//       }, { status: 200 });
//     }

//     // ============ CASE 2: GET LIST OF LOADING PANELS ============
//     console.log("📋 Fetching loading panel list");

//     // Build query with filters
//     let query = { companyId: user.companyId };

//     // Add search filter
//     if (search) {
//       query.$or = [
//         { vehicleArrivalNo: { $regex: search, $options: 'i' } },
//         { vehicleNegotiationNo: { $regex: search, $options: 'i' } },
//         { 'vehicleInfo.vehicleNo': { $regex: search, $options: 'i' } },
//         { 'vehicleInfo.driverMobileNo': { $regex: search, $options: 'i' } },
//         { 'vehicleInfo.driverName': { $regex: search, $options: 'i' } },
//         { branchName: { $regex: search, $options: 'i' } }
//       ];
//     }

//     // Add date filters
//     if (fromDate || toDate) {
//       query.date = {};
//       if (fromDate) {
//         query.date.$gte = new Date(fromDate);
//       }
//       if (toDate) {
//         query.date.$lte = new Date(toDate + 'T23:59:59');
//       }
//     }

//     const loadingPanels = await LoadingPanel.find(query)
//       .sort({ createdAt: -1 })
//       .lean();

//     // Check if this is for the table report format
//     if (format === 'table') {
//       const formattedPanels = loadingPanels.map(panel => {
//         // Calculate VL photo count
//         const vlPhotos = [
//           panel.vlUploads?.vl1, panel.vlUploads?.vl2, panel.vlUploads?.vl3,
//           panel.vlUploads?.vl4, panel.vlUploads?.vl5, panel.vlUploads?.vl6,
//           panel.vlUploads?.vl7, panel.vlUploads?.vl8, panel.vlUploads?.vl9,
//           panel.vlUploads?.vl10, panel.vlUploads?.vl11, panel.vlUploads?.vl12,
//           panel.vlUploads?.vl13, panel.vlUploads?.vl14, panel.vlUploads?.vl15,
//           panel.vlUploads?.videoVl
//         ].filter(v => v && v !== '' && v !== 'Not Set');

//         return {
//           _id: panel._id,
//           date: panel.date ? new Date(panel.date).toISOString().split('T')[0] : '',
//           vehicleArrivalNo: panel.vehicleArrivalNo || 'N/A',
//           vehicleNegotiationNo: panel.vehicleNegotiationNo || 'N/A',
//           branch: panel.branchName || panel.branchCode || 'N/A',
//           delivery: panel.delivery || 'Normal',
//           vehicleNo: panel.vehicleInfo?.vehicleNo || 'N/A',
//           driverNo: panel.vehicleInfo?.driverMobileNo || 'N/A',
//           supervisorName: panel.vehicleInfo?.driverName || 'N/A',
//           totalWeight: panel.totalWeight || 0,
//           detentionDays: panel.detentionDays || '',
//           detentionNumber: panel.detentionNumber || '',
//           hasHelper: panel.hasHelper || false,
//           outTime: panel.arrivalDetails?.outTime || '',
//           outDate: panel.arrivalDetails?.outDate ? new Date(panel.arrivalDetails.outDate).toISOString().split('T')[0] : '',
//           vlPhotoCount: vlPhotos.length,
//           vehicleSlipCount: panel.vehicleSlips?.length || 0,
//           loadedVehicleSlipCount: panel.loadedVehicleSlips?.length || 0,

//           // Approval statuses
//           vbpStatus: panel.vbpUploads?.approval || 'Not Set',
//           vbpApproval: panel.vbpUploads?.approval || 'Not Set',
//           vbpRemark: panel.vbpUploads?.remark || '',

//           vftStatus: panel.vftUploads?.approval || 'Not Set',
//           vftApproval: panel.vftUploads?.approval || 'Not Set',

//           vlStatus: panel.vlUploads?.approval || 'Not Set',
//           vlApproval: panel.vlUploads?.approval || 'Not Set',
//           vlLoadingStatus: panel.vlUploads?.loadingStatus || 'Not Set',

//           votStatus: panel.votUploads?.approval || 'Not Set',
//           votApproval: panel.votUploads?.approval || 'Not Set',

//           weighmentApproval: panel.loadedWeighment?.approval || 'Not Set',

//           // Document fields
//           consignmentNote: panel.consignmentNote || '',
//           invoice: panel.invoice || '',
//           ewaybill: panel.ewaybill || '',

//           panelStatus: panel.panelStatus || 'Draft'
//         };
//       });

//       return NextResponse.json({
//         success: true,
//         data: formattedPanels
//       }, { status: 200 });
//     }

//     // Default format (simple list)
//     const formattedPanels = loadingPanels.map(panel => ({
//       _id: panel._id,
//       vehicleArrivalNo: panel.vehicleArrivalNo || 'N/A',
//       vehicleNegotiationNo: panel.vehicleNegotiationNo || 'N/A',
//       branchName: panel.branchName || 'N/A',
//       vehicleNo: panel.vehicleInfo?.vehicleNo || 'N/A',
//       totalWeight: panel.totalWeight || 0,
//       panelStatus: panel.panelStatus || 'Draft',
//       createdAt: panel.createdAt ? new Date(panel.createdAt).toISOString().split('T')[0] : ''
//     }));

//     return NextResponse.json({
//       success: true,
//       data: formattedPanels
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ GET /loading-panel error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: "Failed to fetch loading panels",
//       error: error.message 
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    POST /api/loading-panel - Requires 'create' permission
// ======================================== */
// export async function POST(req) {
//   await connectDb();
//   const { user, error, status } = await validateUser(req, 'create');
//   if (error) {
//     return NextResponse.json({ 
//       success: false, 
//       message: error,
//       code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//     }, { status });
//   }

//   try {
//     const body = await req.json();

//     console.log("📝 Creating new loading panel");

//     // Generate vehicle arrival number
//     let vehicleArrivalNo = await getNextLoadingNumber(user.companyId);

//     // Check if vehicle arrival number already exists
//     const existing = await LoadingPanel.findOne({ 
//       vehicleArrivalNo, 
//       companyId: user.companyId 
//     });

//     if (existing) {
//       vehicleArrivalNo = `LD-${Date.now().toString().slice(-8)}`;
//     }

//     // Process order rows
//     const processedOrderRows = (body.orderRows || []).map(row => ({
//       _id: new mongoose.Types.ObjectId(),
//       orderNo: row.orderNo || '',
//       partyName: row.partyName || '',
//       plantCode: row.plantCode || '',
//       plantName: row.plantName || '',
//       orderType: row.orderType || '',
//       pinCode: row.pinCode || '',
//       taluka: row.taluka || '',
//       talukaName: row.talukaName || row.taluka || '',
//       district: row.district || '',
//       districtName: row.districtName || row.district || '',
//       state: row.state || '',
//       stateName: row.stateName || row.state || '',
//       from: row.from || '',
//       fromName: row.fromName || row.from || '',
//       to: row.to || '',
//       toName: row.toName || row.to || '',
//       weight: num(row.weight),
//       collectionCharges: num(row.collectionCharges) || 0,
//       cancellationCharges: row.cancellationCharges || 'Nil',
//       loadingCharges: row.loadingCharges || 'Nil',
//       otherCharges: num(row.otherCharges) || 0
//     }));

//     // Process helper info
//     const processedHelperInfo = {
//       name: body.helperInfo?.name || '',
//       mobileNo: body.helperInfo?.mobileNo || '',
//       photo: body.helperInfo?.photo || [],
//       aadharPhoto: body.helperInfo?.aadharPhoto || []
//     };

//     // Process pack data
//     const processPackData = (packData) => {
//       const result = {
//         PALLETIZATION: [],
//         'UNIFORM - BAGS/BOXES': [],
//         'LOOSE - CARGO': [],
//         'NON-UNIFORM - GENERAL CARGO': []
//       };

//       if (!packData) return result;

//       if (packData.PALLETIZATION && Array.isArray(packData.PALLETIZATION)) {
//         result.PALLETIZATION = packData.PALLETIZATION.map(item => ({
//           _id: new mongoose.Types.ObjectId(),
//           noOfPallets: num(item.noOfPallets),
//           unitPerPallets: num(item.unitPerPallets),
//           totalPkgs: num(item.totalPkgs),
//           pkgsType: item.pkgsType || '',
//           uom: item.uom || '',
//           skuSize: item.skuSize || '',
//           packWeight: num(item.packWeight),
//           productName: item.productName || '',
//           wtLtr: num(item.wtLtr),
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt),
//           wtUom: item.wtUom || '',
//           isUniform: item.isUniform || false
//         }));
//       }

//       if (packData['UNIFORM - BAGS/BOXES'] && Array.isArray(packData['UNIFORM - BAGS/BOXES'])) {
//         result['UNIFORM - BAGS/BOXES'] = packData['UNIFORM - BAGS/BOXES'].map(item => ({
//           _id: new mongoose.Types.ObjectId(),
//           totalPkgs: num(item.totalPkgs),
//           pkgsType: item.pkgsType || '',
//           uom: item.uom || '',
//           skuSize: item.skuSize || '',
//           packWeight: num(item.packWeight),
//           productName: item.productName || '',
//           wtLtr: num(item.wtLtr),
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt),
//           wtUom: item.wtUom || ''
//         }));
//       }

//       if (packData['LOOSE - CARGO'] && Array.isArray(packData['LOOSE - CARGO'])) {
//         result['LOOSE - CARGO'] = packData['LOOSE - CARGO'].map(item => ({
//           _id: new mongoose.Types.ObjectId(),
//           uom: item.uom || '',
//           productName: item.productName || '',
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt)
//         }));
//       }

//       if (packData['NON-UNIFORM - GENERAL CARGO'] && Array.isArray(packData['NON-UNIFORM - GENERAL CARGO'])) {
//         result['NON-UNIFORM - GENERAL CARGO'] = packData['NON-UNIFORM - GENERAL CARGO'].map(item => ({
//           _id: new mongoose.Types.ObjectId(),
//           nos: num(item.nos),
//           productName: item.productName || '',
//           uom: item.uom || '',
//           length: num(item.length),
//           width: num(item.width),
//           height: num(item.height),
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt)
//         }));
//       }

//       return result;
//     };

//     // Process VL Photo Details
//     let processedVlPhotoDetails = new Map();

//     if (body.vlPhotoDetails && typeof body.vlPhotoDetails === 'object') {
//       for (const [key, value] of Object.entries(body.vlPhotoDetails)) {
//         if (value && typeof value === 'object' && !Array.isArray(value)) {
//           processedVlPhotoDetails.set(key, {
//             height: num(value.height),
//             width: num(value.width),
//             nose: num(value.nose)
//           });
//         } else if (typeof value === 'number') {
//           const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
//           if (match) {
//             const baseKey = match[1];
//             const field = match[2];
//             let existing = processedVlPhotoDetails.get(baseKey);
//             if (!existing) {
//               existing = { height: 0, width: 0, nose: 0 };
//             }
//             existing[field] = value;
//             processedVlPhotoDetails.set(baseKey, existing);
//           }
//         } else if (typeof value === 'string' && !isNaN(parseFloat(value))) {
//           const numValue = parseFloat(value);
//           const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
//           if (match) {
//             const baseKey = match[1];
//             const field = match[2];
//             let existing = processedVlPhotoDetails.get(baseKey);
//             if (!existing) {
//               existing = { height: 0, width: 0, nose: 0 };
//             }
//             existing[field] = numValue;
//             processedVlPhotoDetails.set(baseKey, existing);
//           }
//         }
//       }
//     }

//     // Process deduction rows
//     const processedDeductionRows = (body.deductionRows || []).map(row => ({
//       _id: new mongoose.Types.ObjectId(),
//       description: row.description || '',
//       amount: num(row.amount)
//     }));

//     // Calculate totals
//     const totalWeight = processedOrderRows.reduce((sum, row) => sum + row.weight, 0);
//     const totalActualWeight = body.totalActualWeight || 0;
//     const totalCharges = body.totalCharges || 0;

//     // Handle branch ID
//     let branchId = null;
//     if (body.header?.branch) {
//       if (isValidObjectId(body.header.branch)) {
//         branchId = new mongoose.Types.ObjectId(body.header.branch);
//       }
//     }

//     // Process vlUploads with dynamic fields (up to vl15)
//     const processedVlUploads = {
//       vl1: body.vlUploads?.vl1 || '',
//       vl2: body.vlUploads?.vl2 || '',
//       vl3: body.vlUploads?.vl3 || '',
//       vl4: body.vlUploads?.vl4 || '',
//       vl5: body.vlUploads?.vl5 || '',
//       vl6: body.vlUploads?.vl6 || '',
//       vl7: body.vlUploads?.vl7 || '',
//       vl8: body.vlUploads?.vl8 || '',
//       vl9: body.vlUploads?.vl9 || '',
//       vl10: body.vlUploads?.vl10 || '',
//       vl11: body.vlUploads?.vl11 || '',
//       vl12: body.vlUploads?.vl12 || '',
//       vl13: body.vlUploads?.vl13 || '',
//       vl14: body.vlUploads?.vl14 || '',
//       vl15: body.vlUploads?.vl15 || '',
//       videoVl: body.vlUploads?.videoVl || '',
//       approval: body.vlUploads?.approval || '',
//       loadingStatus: body.vlUploads?.loadingStatus && body.vlUploads.loadingStatus !== '' 
//         ? body.vlUploads.loadingStatus 
//         : 'Not Loaded'
//     };

//     // Create loading panel document
//     const loadingPanelData = {
//       vehicleArrivalNo,
//       vehicleNegotiationNo: body.vehicleNegotiationNo || body.header?.vehicleNegotiationNo || '',

//       // Header
//       branch: branchId,
//       branchName: body.header?.branchName || '',
//       branchCode: body.header?.branchCode || '',
//       date: body.header?.date ? new Date(body.header.date) : new Date(),
//       delivery: body.header?.delivery || 'Normal',

//       // Billing
//       billingType: body.header?.billingType || 'Multi - Order',
//       noOfLoadingPoints: parseInt(body.header?.noOfLoadingPoints) || 0,
//       noOfDroppingPoint: parseInt(body.header?.noOfDroppingPoint) || 0,
//       collectionCharges: body.header?.collectionCharges || '',
//       cancellationCharges: body.header?.cancellationCharges || '',
//       loadingCharges: body.header?.loadingCharges || '',
//       otherCharges: body.header?.otherCharges || '',

//       // Orders
//       orderRows: processedOrderRows,

//       // Vehicle Info
//       vehicleInfo: {
//         vehicleNo: body.vehicleInfo?.vehicleNo || '',
//         driverMobileNo: body.vehicleInfo?.driverMobileNo || '',
//         driverName: body.vehicleInfo?.driverName || '',
//         drivingLicense: body.vehicleInfo?.drivingLicense || '',
//         vehicleWeight: num(body.vehicleInfo?.vehicleWeight),
//         vehicleOwnerName: body.vehicleInfo?.vehicleOwnerName || '',
//         vehicleOwnerRC: body.vehicleInfo?.vehicleOwnerRC || '',
//         ownerPanCard: body.vehicleInfo?.ownerPanCard || '',
//         ownerAadharCard: body.vehicleInfo?.ownerAadharCard || '',
//         verified: body.vehicleInfo?.verified || false,
//         vehicleType: body.vehicleInfo?.vehicleType || '',
//         message: body.vehicleInfo?.message || '',
//         remarks: body.vehicleInfo?.remarks || '',
//         vehicleId: body.vehicleInfo?.vehicleId || '',
//         insuranceNumber: body.vehicleInfo?.insuranceNumber || '',
//         chasisNumber: body.vehicleInfo?.chasisNumber || '',
//         fitnessNumber: body.vehicleInfo?.fitnessNumber || '',
//         pucNumber: body.vehicleInfo?.pucNumber || '',
//         rcDocument: body.vehicleInfo?.rcDocument || '',
//         panDocument: body.vehicleInfo?.panDocument || '',
//         licenseDocument: body.vehicleInfo?.licenseDocument || '',
//         driverPhoto: body.vehicleInfo?.driverPhoto || '',
//         aadharDocument: body.vehicleInfo?.aadharDocument || ''
//       },

//       // Helper / Co-Driver
//       hasHelper: body.hasHelper || false,
//       helperInfo: processedHelperInfo,

//       // Vehicle Photos
//       vehiclePhotos: body.vehiclePhotos || [],

//       // Detention Information
//       detentionDays: body.detentionDays || '',
//       detentionNumber: body.detentionNumber || '',

//       // Vehicle Slips
//       vehicleSlips: body.vehicleSlips || [],

//       // Loaded Vehicle Slip
//       loadedVehicleSlips: body.loadedVehicleSlips || [],

//       // VL Photo Details
//       vlPhotoDetails: processedVlPhotoDetails,

//       // Pack Data
//       packData: processPackData(body.packData),
//       activePack: body.activePack || 'PALLETIZATION',

//       // Deductions
//       deductionRows: processedDeductionRows,
//       totalQuantity: body.totalQuantity || '',

//       // Upload sections - VBP
//       vbpUploads: {
//         vbp1: body.vbpUploads?.vbp1 || '',
//         vbp2: body.vbpUploads?.vbp2 || '',
//         vbp3: body.vbpUploads?.vbp3 || '',
//         vbp4: body.vbpUploads?.vbp4 || '',
//         vbp5: body.vbpUploads?.vbp5 || '',
//         vbp6: body.vbpUploads?.vbp6 || '',
//         vbp7: body.vbpUploads?.vbp7 || '',
//         videoVbp: body.vbpUploads?.videoVbp || '',
//         approval: body.vbpUploads?.approval || '',
//         remark: body.vbpUploads?.remark || ''
//       },

//       // Upload sections - VFT
//       vftUploads: {
//         vft1: body.vftUploads?.vft1 || '',
//         vft2: body.vftUploads?.vft2 || '',
//         vft3: body.vftUploads?.vft3 || '',
//         vft4: body.vftUploads?.vft4 || '',
//         vft5: body.vftUploads?.vft5 || '',
//         vft6: body.vftUploads?.vft6 || '',
//         vft7: body.vftUploads?.vft7 || '',
//         videoVft: body.vftUploads?.videoVft || '',
//         approval: body.vftUploads?.approval || ''
//       },

//       // Upload sections - VOT
//       votUploads: {
//         vot1: body.votUploads?.vot1 || '',
//         vot2: body.votUploads?.vot2 || '',
//         vot3: body.votUploads?.vot3 || '',
//         vot4: body.votUploads?.vot4 || '',
//         vot5: body.votUploads?.vot5 || '',
//         vot6: body.votUploads?.vot6 || '',
//         vot7: body.votUploads?.vot7 || '',
//         videoVot: body.votUploads?.videoVot || '',
//         approval: body.votUploads?.approval || ''
//       },

//       // Upload sections - VL
//       vlUploads: processedVlUploads,

//       // Loaded weighment
//       loadedWeighment: {
//         weighSlip: body.loadedWeighment?.weighSlip || '',
//         approval: body.loadedWeighment?.approval || '',
//         loadingCharges: num(body.loadedWeighment?.loadingCharges),
//         loadingStaffMunshiyana: num(body.loadedWeighment?.loadingStaffMunshiyana),
//         otherExpenses: num(body.loadedWeighment?.otherExpenses),
//         vehicleFloorTarpaulin: num(body.loadedWeighment?.vehicleFloorTarpaulin),
//         vehicleOuterTarpaulin: num(body.loadedWeighment?.vehicleOuterTarpaulin)
//       },

//       // GPS Tracking
//       gpsTracking: {
//         driverMobileNumber: body.gpsTracking?.driverMobileNumber || '',
//         isTrackingActive: body.gpsTracking?.isTrackingActive || false
//       },

//       // Arrival details
//       arrivalDetails: {
//         date: body.arrivalDetails?.date ? new Date(body.arrivalDetails.date) : null,
//         time: body.arrivalDetails?.time || '',
//         outDate: body.arrivalDetails?.outDate ? new Date(body.arrivalDetails.outDate) : null,
//         outTime: body.arrivalDetails?.outTime || ''
//       },

//       // Totals
//       totalWeight,
//       totalActualWeight,
//       totalCharges,

//       // Document fields
//       consignmentNote: body.consignmentNote || '',
//       invoice: body.invoice || '',
//       ewaybill: body.ewaybill || '',

//       // Selected references
//       selectedVehicle: body.selectedVehicle || null,
//       selectedVehicleNegotiation: body.selectedVehicleNegotiation || null,

//       // Company & User
//       companyId: new mongoose.Types.ObjectId(user.companyId),
//       createdBy: new mongoose.Types.ObjectId(user.id),
//       panelStatus: 'Draft'
//     };

//     // Create and save
//     const newLoadingPanel = new LoadingPanel(loadingPanelData);
//     const savedPanel = await newLoadingPanel.save();

//     console.log("✅ Loading panel saved successfully, ID:", savedPanel._id);

//     return NextResponse.json({ 
//       success: true, 
//       message: "Loading panel created successfully",
//       data: {
//         _id: savedPanel._id,
//         vehicleArrivalNo: savedPanel.vehicleArrivalNo
//       }
//     }, { status: 201 });

//   } catch (error) {
//     console.error("❌ POST /loading-panel error:", error);

//     if (error.code === 11000) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle arrival number already exists. Please try again." 
//       }, { status: 400 });
//     }

//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return NextResponse.json({ 
//         success: false, 
//         message: messages.join(', ') 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: `Failed to create loading panel: ${error.message}` 
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PUT /api/loading-panel - Requires 'edit' permission
// ======================================== */
// export async function PUT(req) {
//   await connectDb();
//   const { user, error, status } = await validateUser(req, 'edit');
//   if (error) {
//     return NextResponse.json({ 
//       success: false, 
//       message: error,
//       code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//     }, { status });
//   }

//   try {
//     const body = await req.json();
//     const { id, ...updateData } = body;

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Valid ID is required" 
//       }, { status: 400 });
//     }

//     // Check if loading panel exists
//     const existingPanel = await LoadingPanel.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!existingPanel) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Loading panel not found" 
//       }, { status: 404 });
//     }

//     // Process order rows if present
//     if (updateData.orderRows) {
//       updateData.orderRows = updateData.orderRows.map(row => ({
//         _id: row._id && isValidObjectId(row._id) 
//           ? new mongoose.Types.ObjectId(row._id) 
//           : new mongoose.Types.ObjectId(),
//         orderNo: row.orderNo || '',
//         partyName: row.partyName || '',
//         plantCode: row.plantCode || '',
//         plantName: row.plantName || '',
//         orderType: row.orderType || '',
//         pinCode: row.pinCode || '',
//         taluka: row.taluka || '',
//         talukaName: row.talukaName || row.taluka || '',
//         district: row.district || '',
//         districtName: row.districtName || row.district || '',
//         state: row.state || '',
//         stateName: row.stateName || row.state || '',
//         from: row.from || '',
//         fromName: row.fromName || row.from || '',
//         to: row.to || '',
//         toName: row.toName || row.to || '',
//         weight: num(row.weight),
//         collectionCharges: num(row.collectionCharges) || 0,
//         cancellationCharges: row.cancellationCharges || 'Nil',
//         loadingCharges: row.loadingCharges || 'Nil',
//         otherCharges: num(row.otherCharges) || 0
//       }));

//       updateData.totalWeight = updateData.orderRows.reduce((sum, row) => sum + row.weight, 0);
//     }

//     // Process helper info if present
//     if (updateData.helperInfo) {
//       updateData.helperInfo = {
//         name: updateData.helperInfo.name || '',
//         mobileNo: updateData.helperInfo.mobileNo || '',
//         photo: updateData.helperInfo.photo || [],
//         aadharPhoto: updateData.helperInfo.aadharPhoto || []
//       };
//     }

//     // Process VL Photo Details for PUT
//     if (updateData.vlPhotoDetails && typeof updateData.vlPhotoDetails === 'object') {
//       const processedDetails = new Map();
//       for (const [key, value] of Object.entries(updateData.vlPhotoDetails)) {
//         if (value && typeof value === 'object' && !Array.isArray(value)) {
//           processedDetails.set(key, {
//             height: num(value.height),
//             width: num(value.width),
//             nose: num(value.nose)
//           });
//         } else if (typeof value === 'number') {
//           const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
//           if (match) {
//             const baseKey = match[1];
//             const field = match[2];
//             let existing = processedDetails.get(baseKey);
//             if (!existing) {
//               existing = { height: 0, width: 0, nose: 0 };
//             }
//             existing[field] = value;
//             processedDetails.set(baseKey, existing);
//           }
//         }
//       }
//       updateData.vlPhotoDetails = processedDetails;
//     }

//     // Process arrivalDetails with outDate
//     if (updateData.arrivalDetails) {
//       updateData.arrivalDetails = {
//         date: updateData.arrivalDetails.date ? new Date(updateData.arrivalDetails.date) : existingPanel.arrivalDetails?.date,
//         time: updateData.arrivalDetails.time || existingPanel.arrivalDetails?.time || '',
//         outDate: updateData.arrivalDetails.outDate ? new Date(updateData.arrivalDetails.outDate) : existingPanel.arrivalDetails?.outDate,
//         outTime: updateData.arrivalDetails.outTime || existingPanel.arrivalDetails?.outTime || ''
//       };
//     }

//     // Process pack data if present
//     if (updateData.packData) {
//       updateData.packData = {
//         PALLETIZATION: (updateData.packData.PALLETIZATION || []).map(item => ({
//           _id: item._id && isValidObjectId(item._id) 
//             ? new mongoose.Types.ObjectId(item._id) 
//             : new mongoose.Types.ObjectId(),
//           noOfPallets: num(item.noOfPallets),
//           unitPerPallets: num(item.unitPerPallets),
//           totalPkgs: num(item.totalPkgs),
//           pkgsType: item.pkgsType || '',
//           uom: item.uom || '',
//           skuSize: item.skuSize || '',
//           packWeight: num(item.packWeight),
//           productName: item.productName || '',
//           wtLtr: num(item.wtLtr),
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt),
//           wtUom: item.wtUom || '',
//           isUniform: item.isUniform || false
//         })),
//         'UNIFORM - BAGS/BOXES': (updateData.packData['UNIFORM - BAGS/BOXES'] || []).map(item => ({
//           _id: item._id && isValidObjectId(item._id) 
//             ? new mongoose.Types.ObjectId(item._id) 
//             : new mongoose.Types.ObjectId(),
//           totalPkgs: num(item.totalPkgs),
//           pkgsType: item.pkgsType || '',
//           uom: item.uom || '',
//           skuSize: item.skuSize || '',
//           packWeight: num(item.packWeight),
//           productName: item.productName || '',
//           wtLtr: num(item.wtLtr),
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt),
//           wtUom: item.wtUom || ''
//         })),
//         'LOOSE - CARGO': (updateData.packData['LOOSE - CARGO'] || []).map(item => ({
//           _id: item._id && isValidObjectId(item._id) 
//             ? new mongoose.Types.ObjectId(item._id) 
//             : new mongoose.Types.ObjectId(),
//           uom: item.uom || '',
//           productName: item.productName || '',
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt)
//         })),
//         'NON-UNIFORM - GENERAL CARGO': (updateData.packData['NON-UNIFORM - GENERAL CARGO'] || []).map(item => ({
//           _id: item._id && isValidObjectId(item._id) 
//             ? new mongoose.Types.ObjectId(item._id) 
//             : new mongoose.Types.ObjectId(),
//           nos: num(item.nos),
//           productName: item.productName || '',
//           uom: item.uom || '',
//           length: num(item.length),
//           width: num(item.width),
//           height: num(item.height),
//           actualWt: num(item.actualWt),
//           chargedWt: num(item.chargedWt)
//         }))
//       };
//     }

//     // Remove _id from update data
//     delete updateData._id;
//     delete updateData.__v;
//     delete updateData.createdAt;
//     delete updateData.updatedAt;

//     updateData.updatedAt = new Date();

//     const updatedPanel = await LoadingPanel.findByIdAndUpdate(
//       id,
//       { $set: updateData },
//       { new: true, runValidators: true }
//     );

//     return NextResponse.json({ 
//       success: true, 
//       message: "Loading panel updated successfully",
//       data: {
//         _id: updatedPanel._id,
//         vehicleArrivalNo: updatedPanel.vehicleArrivalNo
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PUT /loading-panel error:", error);

//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return NextResponse.json({ 
//         success: false, 
//         message: messages.join(', ') 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: `Failed to update loading panel: ${error.message}` 
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    DELETE /api/loading-panel - Requires 'delete' permission
// ======================================== */
// export async function DELETE(req) {
//   await connectDb();
//   const { user, error, status } = await validateUser(req, 'delete');
//   if (error) {
//     return NextResponse.json({ 
//       success: false, 
//       message: error,
//       code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//     }, { status });
//   }

//   try {
//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Valid ID is required" 
//       }, { status: 400 });
//     }

//     const deletedPanel = await LoadingPanel.findOneAndDelete({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!deletedPanel) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Loading panel not found" 
//       }, { status: 404 });
//     }

//     return NextResponse.json({ 
//       success: true, 
//       message: "Loading panel deleted successfully" 
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ DELETE /loading-panel error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: `Failed to delete loading panel: ${error.message}` 
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PATCH /api/loading-panel - Requires 'approve' permission
//    Handles: approve, reject, complete with all editable fields
// ======================================== */
// export async function PATCH(req) {
//   await connectDb();
//   const { user, error, status } = await validateUser(req, 'approve');
//   if (error) {
//     return NextResponse.json({ 
//       success: false, 
//       message: error,
//       code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//     }, { status });
//   }

//   try {
//     const body = await req.json();
//     const { id, action, ...updateFields } = body;

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Valid ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`📝 Updating loading panel status: ${id} - ${action}`);

//     const loadingPanel = await LoadingPanel.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!loadingPanel) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Loading panel not found" 
//       }, { status: 404 });
//     }

//     // Handle different actions
//     const allowedActions = ['approve', 'reject', 'complete'];
//     if (!allowedActions.includes(action)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid action. Allowed: approve, reject, complete" 
//       }, { status: 400 });
//     }

//     // Update approval statuses
//     const statusMap = {
//       'approve': 'Approved',
//       'reject': 'Rejected',
//       'complete': 'Completed'
//     };

//     const newStatus = statusMap[action];

//     // Update VBP approval and remark
//     if (loadingPanel.vbpUploads) {
//       loadingPanel.vbpUploads.approval = updateFields.vbpApproval || newStatus;
//       if (updateFields.vbpRemark !== undefined) {
//         loadingPanel.vbpUploads.remark = updateFields.vbpRemark;
//       }
//     }

//     // Update VFT approval
//     if (loadingPanel.vftUploads) {
//       loadingPanel.vftUploads.approval = updateFields.vftApproval || newStatus;
//     }

//     // Update VOT approval
//     if (loadingPanel.votUploads) {
//       loadingPanel.votUploads.approval = updateFields.votApproval || newStatus;
//     }

//     // Update VL approval and loading status
//     if (loadingPanel.vlUploads) {
//       loadingPanel.vlUploads.approval = updateFields.vlApproval || newStatus;
//       if (updateFields.vlLoadingStatus !== undefined) {
//         loadingPanel.vlUploads.loadingStatus = updateFields.vlLoadingStatus;
//       }
//     }

//     // Update Loaded Weighment approval and charges
//     if (loadingPanel.loadedWeighment) {
//       loadingPanel.loadedWeighment.approval = updateFields.weighmentApproval || newStatus;
//       if (updateFields.loadingCharges !== undefined) {
//         loadingPanel.loadedWeighment.loadingCharges = num(updateFields.loadingCharges);
//       }
//       if (updateFields.loadingStaffMunshiyana !== undefined) {
//         loadingPanel.loadedWeighment.loadingStaffMunshiyana = num(updateFields.loadingStaffMunshiyana);
//       }
//       if (updateFields.otherExpenses !== undefined) {
//         loadingPanel.loadedWeighment.otherExpenses = num(updateFields.otherExpenses);
//       }
//       if (updateFields.vehicleFloorTarpaulin !== undefined) {
//         loadingPanel.loadedWeighment.vehicleFloorTarpaulin = num(updateFields.vehicleFloorTarpaulin);
//       }
//       if (updateFields.vehicleOuterTarpaulin !== undefined) {
//         loadingPanel.loadedWeighment.vehicleOuterTarpaulin = num(updateFields.vehicleOuterTarpaulin);
//       }
//     }

//     // Update GPS Tracking
//     if (loadingPanel.gpsTracking) {
//       if (updateFields.driverMobileNumber !== undefined) {
//         loadingPanel.gpsTracking.driverMobileNumber = updateFields.driverMobileNumber;
//       }
//       if (updateFields.isTrackingActive !== undefined) {
//         loadingPanel.gpsTracking.isTrackingActive = updateFields.isTrackingActive;
//       }
//     }

//     // Update Arrival Details
//     if (loadingPanel.arrivalDetails) {
//       if (updateFields.arrivalDate) {
//         loadingPanel.arrivalDetails.date = new Date(updateFields.arrivalDate);
//       }
//       if (updateFields.arrivalTime !== undefined) {
//         loadingPanel.arrivalDetails.time = updateFields.arrivalTime;
//       }
//       if (updateFields.outDate) {
//         loadingPanel.arrivalDetails.outDate = new Date(updateFields.outDate);
//       }
//       if (updateFields.outTime !== undefined) {
//         loadingPanel.arrivalDetails.outTime = updateFields.outTime;
//       }
//     }

//     // Update Detention Days
//     if (updateFields.detentionDays !== undefined) {
//       loadingPanel.detentionDays = updateFields.detentionDays;
//     }

//     // Update Helper Info
//     if (updateFields.hasHelper !== undefined) {
//       loadingPanel.hasHelper = updateFields.hasHelper;
//     }
//     if (loadingPanel.helperInfo) {
//       if (updateFields.helperName !== undefined) {
//         loadingPanel.helperInfo.name = updateFields.helperName;
//       }
//       if (updateFields.helperMobileNo !== undefined) {
//         loadingPanel.helperInfo.mobileNo = updateFields.helperMobileNo;
//       }
//     }

//     // Update panel status
//     loadingPanel.panelStatus = action === 'complete' ? 'Completed' : 
//                                action === 'approve' ? 'Approved' : 
//                                'Rejected';

//     await loadingPanel.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: `Loading panel ${action}d successfully with all updates`,
//       data: {
//         _id: loadingPanel._id,
//         vehicleArrivalNo: loadingPanel.vehicleArrivalNo,
//         panelStatus: loadingPanel.panelStatus
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PATCH /loading-panel error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update loading panel"
//     }, { status: 500 });
//   }
// }

// app/api/loading-panel/route.js
import { withBranchAccess } from '@/lib/branchAccess';
import { NextResponse } from "next/server";
import { identifierFormatError } from "@/lib/identifierFormats";
import connectDb from "@/lib/db";
import LoadingPanel from "./LoadingPanel";
import { getNextLoadingNumber } from "./LoadingCounter";
import mongoose from 'mongoose';
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { assertSourcesCurrent, captureSourceDependencies, recordApprovedRevision } from '@/lib/reapprovalService';
import { activeOperatingCompanyId, companyScopeFilter } from "@/lib/companyScope";
import VehicleNegotiation from '@/app/api/vehicle-negotiation/VehicleNegotiation';
import OrderPanel from '@/app/api/order-panel/OrderPanel';
import { findLRsForPanel, getLRCompletion, LR_COMPLETION_SELECT } from "./findLRs";
import { validateOpenOrderRows } from '@/lib/orderRowStatus';
import { handleModuleDelete } from '@/lib/deletion/handler';
import { notifyModuleCreateUsers, notifyModuleApprovers, notifyModuleDecision, notifyModulePermissionUsers } from '@/lib/workflowNotifications';
import { syncOperationalDriverProfile } from '@/lib/driverOperationalSync';

// ── PERMISSION FUNCTIONS ──

function isAuthorized(user) {
  if (!user) return false;

  // Company admins have full access
  if (user.type === "company") return true;

  // Admin role has full access
  if (user.roles && user.roles.includes("Admin")) return true;

  // Check module-based permissions for "Loading Info"
  const modules = user.modules || {};
  const moduleData = modules["Loading Info"] || modules["Tracking Plan"];

  if (!moduleData || !moduleData.selected) return false;

  return true;
}

function hasPermission(user, action) {
  if (!user) return false;
  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  const moduleData = modules["Loading Info"];

  // Tracking Plan is read-only: it may only view Loading Info
  if (action === 'view' && (!moduleData || !moduleData.selected)) {
    const trackingPlan = modules["Tracking Plan"];
    if (trackingPlan?.selected) return trackingPlan.permissions?.view === true;
  }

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
        error: "Access denied. You don't have permission to access Loading Info.",
        status: 403
      };
    }

    if (requiredAction && !hasPermission(user, requiredAction)) {
      return {
        error: `Permission denied: ${requiredAction} action not allowed for Loading Info.`,
        status: 403
      };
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

async function areLoadingInfoPhotosOptional(user, orderRows = []) {
  const orderPanelIds = [...new Set(orderRows.map((row) => String(row.orderPanelId || '')).filter((id) => mongoose.Types.ObjectId.isValid(id)))];
  const orderNumbers = [...new Set(orderRows.map((row) => String(row.orderNo || '').trim()).filter(Boolean))];
  const alternatives = [
    ...(orderPanelIds.length ? [{ _id: { $in: orderPanelIds } }] : []),
    ...(orderNumbers.length ? [{ orderPanelNo: { $in: orderNumbers } }] : []),
  ];
  if (!alternatives.length) return false;
  return Boolean(await OrderPanel.exists(companyScopeFilter(user, {
    $and: [{ $or: alternatives }, { loadingInfoPhotosOptional: true }],
  })));
}

function indiaUploadDateTime(timestamp = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(timestamp).reduce((result, part) => ({ ...result, [part.type]: part.value }), {});
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

async function notifyConsignmentNoteTeamLoadingInfoReady(user, loadingInfo) {
  return notifyModuleCreateUsers({
    user,
    module: 'Consignment Note',
    panelLabel: 'Loading Info',
    reference: loadingInfo.vehicleArrivalNo,
    readyMessage: `Loading Info ${loadingInfo.vehicleArrivalNo} is ready for LR creation.`,
    url: '/admin/Consignment-Note',
  });
}

// Uploaded slips are stored as ".../<Date.now()>-<uuid>-<name>", so for records saved
// before `vehicleSlipUploadedAt` existed the upload moment can still be recovered.
function slipUploadedAtFromFiles(slips = []) {
  const stamps = (slips || [])
    .map((f) => String(f || '').split('/').pop().match(/^(\d{13})-/))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .filter((t) => t > Date.UTC(2020, 0, 1) && t < Date.now() + 86400000);
  return stamps.length ? new Date(Math.min(...stamps)) : null;
}

// Arrival date/time come ONLY from the vehicle slip upload. A date without a time is never valid.
function arrivalFromPanel(panel) {
  const stored = panel.arrivalDetails || {};
  const at = panel.vehicleSlipUploadedAt
    ? new Date(panel.vehicleSlipUploadedAt)
    : ((panel.vehicleSlips || []).length && !stored.time ? slipUploadedAtFromFiles(panel.vehicleSlips) : null);
  if (at) return indiaUploadDateTime(at);
  if (stored.date && stored.time) {
    return { date: new Date(stored.date).toISOString().split('T')[0], time: stored.time };
  }
  return { date: '', time: '' };
}

/* ========================================
   GET /api/loading-panel - Requires 'view' permission
======================================== */
async function branchHandlerGET(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req, 'view');
  if (error) {
    return NextResponse.json({
      success: false,
      message: error,
      code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
    }, { status });
  }

  try {
    await reconcileOrderCancellations(user);
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const vehicleArrivalNo = url.searchParams.get("vehicleArrivalNo");
    const format = url.searchParams.get("format");
    const search = url.searchParams.get("search");
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");
    const panelStatus = url.searchParams.get("status");

    // ============ CASE 1: GET SINGLE LOADING PANEL ============
    if (id || vehicleArrivalNo) {
      console.log(`📄 Fetching loading panel: ${id || vehicleArrivalNo}`);

      let query = {};

      if (id && isValidObjectId(id)) {
        query._id = id;
      } else if (vehicleArrivalNo) {
        query.vehicleArrivalNo = vehicleArrivalNo;
      } else {
        return NextResponse.json({
          success: false,
          message: "Invalid ID format"
        }, { status: 400 });
      }

      const loadingPanel = await LoadingPanel.findOne(companyScopeFilter(user, query)).lean();

      if (!loadingPanel) {
        return NextResponse.json({
          success: false,
          message: "Loading panel not found"
        }, { status: 404 });
      }

      loadingPanel.loadingWorkflow = loadingWorkflowForReview(loadingPanel);

      // Out Date/Time is the moment the LAST LR of this Loading Info was approved with its
      // invoice. It is saved once at that moment (see the consignment-note route); for
      // records saved before that, derive it from the same event instead of the first LR.
      let derivedOut = null;
      if (!loadingPanel.arrivalDetails?.outDate) {
        const completion = await getLRCompletion(user, loadingPanel, LR_COMPLETION_SELECT);
        if (completion.completedAt) {
          const p = indiaUploadDateTime(completion.completedAt);
          derivedOut = { outDate: p.date, outTime: p.time };
        }
      }
      const arrival = arrivalFromPanel(loadingPanel);

      // Format dates for frontend
      const formattedPanel = {
        ...loadingPanel,
        date: loadingPanel.date ? new Date(loadingPanel.date).toISOString().split('T')[0] : '',
        arrivalDetails: {
          ...loadingPanel.arrivalDetails,
          date: arrival.date,
          time: arrival.time,
          outDate: loadingPanel.arrivalDetails?.outDate ?
            new Date(loadingPanel.arrivalDetails.outDate).toISOString().split('T')[0] : (derivedOut?.outDate || ''),
          outTime: loadingPanel.arrivalDetails?.outTime || derivedOut?.outTime || ''
        },
        // Convert Map to object for frontend
        vlPhotoDetails: loadingPanel.vlPhotoDetails instanceof Map
          ? Object.fromEntries(loadingPanel.vlPhotoDetails)
          : (loadingPanel.vlPhotoDetails || {})
      };

      return NextResponse.json({
        success: true,
        data: formattedPanel
      }, { status: 200 });
    }

    // ============ CASE 2: GET LIST OF LOADING PANELS ============
    console.log("📋 Fetching loading panel list");

    // Build query with filters
    let query = {};

    // Add search filter
    if (search) {
      query.$or = [
        { vehicleArrivalNo: { $regex: search, $options: 'i' } },
        { vehicleNegotiationNo: { $regex: search, $options: 'i' } },
        { 'vehicleInfo.vehicleNo': { $regex: search, $options: 'i' } },
        { 'vehicleInfo.driverMobileNo': { $regex: search, $options: 'i' } },
        { 'vehicleInfo.driverName': { $regex: search, $options: 'i' } },
        { branchName: { $regex: search, $options: 'i' } },
        { subCompanyName: { $regex: search, $options: 'i' } },
        { subCompanyCode: { $regex: search, $options: 'i' } }
      ];
    }

    // Add date filters
    if (fromDate || toDate) {
      query.date = {};
      if (fromDate) {
        query.date.$gte = new Date(fromDate);
      }
      if (toDate) {
        query.date.$lte = new Date(toDate + 'T23:59:59');
      }
    }

    if (panelStatus && panelStatus !== "Pending to Create") {
      query.panelStatus = panelStatus;
    }

    const loadingPanels = await LoadingPanel.find(companyScopeFilter(user, query))
      .setOptions({ includeDeleted: format === 'table' && new URL(req.url).searchParams.get('includeDeleted') === 'true' })
      .sort({ createdAt: -1 })
      .lean();

    const linkedOrderNos = [...new Set(loadingPanels.flatMap((panel) => (panel.orderRows || []).map((row) => row.orderNo).filter(Boolean)))];
    const linkedOrderPanelIds = [...new Set(loadingPanels.flatMap((panel) => (panel.orderRows || []).map((row) => row.orderPanelId).filter((value) => mongoose.Types.ObjectId.isValid(value))))];
    const linkedOrderPanels = linkedOrderNos.length || linkedOrderPanelIds.length
      ? await OrderPanel.find(companyScopeFilter(user, { $or: [
        ...(linkedOrderNos.length ? [{ orderPanelNo: { $in: linkedOrderNos } }] : []),
        ...(linkedOrderPanelIds.length ? [{ _id: { $in: linkedOrderPanelIds } }] : [])
      ] }), { orderPanelNo: 1, plantRows: 1, panelStatus: 1 }).lean()
      : [];
    const linkedPanelsById = new Map(linkedOrderPanels.map((panel) => [String(panel._id), panel]));
    const linkedPanelsByNo = new Map(linkedOrderPanels.map((panel) => [String(panel.orderPanelNo), panel]));
    const withLinkedOrderRows = (panel) => {
      const uniqueRows = new Map();
      (panel.orderRows || []).forEach((loadingRow) => {
        const sourcePanel = linkedPanelsById.get(String(loadingRow.orderPanelId || '')) || linkedPanelsByNo.get(String(loadingRow.orderNo || ''));
        const byId = sourcePanel?.plantRows?.find((row) => String(row._id) === String(loadingRow.orderRowId || ''));
        const norm = (value) => String(value || '').trim().toLowerCase();
        const candidates = (sourcePanel?.plantRows || []).filter((row) =>
          (!loadingRow.plantName && !loadingRow.plantCodeValue || [row.plantName, row.plantCodeValue, row.plantCode].some((value) => norm(value) === norm(loadingRow.plantName || loadingRow.plantCodeValue))) &&
          (!loadingRow.toName && !loadingRow.to || norm(row.toName || row.to) === norm(loadingRow.toName || loadingRow.to))
        );
        const sourceRow = byId || (candidates.length === 1 ? candidates[0] : null);
        const orderNo = loadingRow.orderNo || sourcePanel?.orderPanelNo || '';
        if (!orderNo) return;
        const linkedRow = {
          orderNo,
          plantName: loadingRow.plantName || loadingRow.plantCodeValue || sourceRow?.plantName || '',
          orderPanelId: sourcePanel?._id ? String(sourcePanel._id) : loadingRow.orderPanelId || '',
          orderRowId: sourceRow?._id ? String(sourceRow._id) : loadingRow.orderRowId || '',
          status: sourceRow?.status || (sourcePanel ? 'Open' : 'Unknown'),
          statusReason: sourceRow?.statusReason || '',
          statusRequest: sourceRow?.statusRequest || null,
          panelStatus: sourcePanel?.panelStatus || ''
        };
        const key = `${linkedRow.orderPanelId || norm(orderNo)}:${norm(orderNo)}`;
        const current = uniqueRows.get(key);
        if (!current) uniqueRows.set(key, linkedRow);
        else if (current.status !== linkedRow.status) current.status = 'Mixed';
        if (current && !current.statusRequest && linkedRow.statusRequest) current.statusRequest = linkedRow.statusRequest;
      });
      return [...uniqueRows.values()];
    };

    // Check if this is for the table report format
    if (format === 'table') {
      const formattedPanels = loadingPanels.map(panel => {
        // Calculate VL photo count
        const vlPhotos = [
          panel.vlUploads?.vl1, panel.vlUploads?.vl2, panel.vlUploads?.vl3,
          panel.vlUploads?.vl4, panel.vlUploads?.vl5, panel.vlUploads?.vl6,
          panel.vlUploads?.vl7, panel.vlUploads?.vl8, panel.vlUploads?.vl9,
          panel.vlUploads?.vl10, panel.vlUploads?.vl11, panel.vlUploads?.vl12,
          panel.vlUploads?.vl13, panel.vlUploads?.vl14, panel.vlUploads?.vl15,
          panel.vlUploads?.videoVl
        ].filter(v => v && v !== '' && v !== 'Not Set');

        const vnnNo = panel.selectedVehicleNegotiation?.vnnNo || panel.vehicleNegotiationNo || '';

        return {
          _id: panel._id,
          displayStatus: panel.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('loading', panel),
          cancellation: panel.cancellation || null,
          date: panel.date ? new Date(panel.date).toISOString().split('T')[0] : '',
          isDeleted: panel.isDeleted === true,
          deletedAt: panel.deletedAt || null,
          deleteReason: panel.deleteReason || '',
          vehicleArrivalNo: panel.vehicleArrivalNo || 'N/A',
          vehicleNegotiationNo: panel.vehicleNegotiationNo || 'N/A',
          vnnNo,
          vnnCount: vnnNo ? 1 : 0,
          orderNumbers: [...new Set((panel.orderRows || []).map((row) => row.orderNo).filter(Boolean))],
          linkedOrderRows: withLinkedOrderRows(panel),
          branch: panel.branchName || panel.branchCode || 'N/A',
          subCompanyName: panel.subCompanyName || '',
          subCompanyCode: panel.subCompanyCode || '',
          delivery: panel.delivery || 'Normal',
          vehicleNo: panel.vehicleInfo?.vehicleNo || 'N/A',
          driverNo: panel.vehicleInfo?.driverMobileNo || 'N/A',
          supervisorName: panel.vehicleInfo?.driverName || 'N/A',
          totalWeight: panel.totalWeight || 0,
          detentionDays: panel.detentionDays || '',
          detentionNumber: panel.detentionNumber || '',
          hasHelper: panel.hasHelper || false,
          outTime: panel.arrivalDetails?.outTime || '',
          outDate: panel.arrivalDetails?.outDate ? new Date(panel.arrivalDetails.outDate).toISOString().split('T')[0] : '',
          vlPhotoCount: vlPhotos.length,
          vehicleSlipCount: panel.vehicleSlips?.length || 0,
          loadedVehicleSlipCount: panel.loadedVehicleSlips?.length || 0,

          // Approval statuses
          vbpStatus: panel.vbpUploads?.approval || 'Not Set',
          vbpApproval: panel.vbpUploads?.approval || 'Not Set',
          vbpRemark: panel.vbpUploads?.remark || '',

          vftStatus: panel.vftUploads?.approval || 'Not Set',
          vftApproval: panel.vftUploads?.approval || 'Not Set',

          vlStatus: panel.vlUploads?.approval || 'Not Set',
          vlApproval: panel.vlUploads?.approval || 'Not Set',
          vlLoadingStatus: panel.vlUploads?.loadingStatus || 'Not Set',

          votStatus: panel.votUploads?.approval || 'Not Set',
          votApproval: panel.votUploads?.approval || 'Not Set',

          weighmentApproval: panel.loadedWeighment?.approval || 'Not Set',

          // Document fields
          consignmentNote: panel.consignmentNote || '',
          invoice: panel.invoice || '',
          ewaybill: panel.ewaybill || '',

          loadingWorkflow: loadingWorkflowForReview(panel) || null,
          panelStatus: panel.panelStatus || 'Draft',
          isDraft: !!panel.isDraft
        };
      });

      return NextResponse.json({
        success: true,
        data: formattedPanels
      }, { status: 200 });
    }

    // Default format (simple list)
    {
      const formattedPanels = loadingPanels.map(panel => {
        // Calculate VL photo count
        const vlPhotos = [
          panel.vlUploads?.vl1, panel.vlUploads?.vl2, panel.vlUploads?.vl3,
          panel.vlUploads?.vl4, panel.vlUploads?.vl5, panel.vlUploads?.vl6,
          panel.vlUploads?.vl7, panel.vlUploads?.vl8, panel.vlUploads?.vl9,
          panel.vlUploads?.vl10, panel.vlUploads?.vl11, panel.vlUploads?.vl12,
          panel.vlUploads?.vl13, panel.vlUploads?.vl14, panel.vlUploads?.vl15,
          panel.vlUploads?.videoVl
        ].filter(v => v && v !== '' && v !== 'Not Set');

        return {
          _id: panel._id,
          displayStatus: panel.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('loading', panel),
          cancellation: panel.cancellation || null,
          date: panel.date ? new Date(panel.date).toISOString().split('T')[0] : '',
          vehicleArrivalNo: panel.vehicleArrivalNo || 'N/A',
          vehicleNegotiationNo: panel.vehicleNegotiationNo || 'N/A',
          branch: panel.branchName || panel.branchCode || 'N/A',
          subCompanyId: panel.subCompanyId || '',        // ✅ ADD THIS LINE
          subCompanyName: panel.subCompanyName || '',    // ✅ Already exists
          subCompanyCode: panel.subCompanyCode || '',    // ✅ Already exists
          delivery: panel.delivery || 'Normal',
          vehicleNo: panel.vehicleInfo?.vehicleNo || 'N/A',
          driverNo: panel.vehicleInfo?.driverMobileNo || 'N/A',
          supervisorName: panel.vehicleInfo?.driverName || 'N/A',
          totalWeight: panel.totalWeight || 0,
          detentionDays: panel.detentionDays || '',
          detentionNumber: panel.detentionNumber || '',
          hasHelper: panel.hasHelper || false,
          outTime: panel.arrivalDetails?.outTime || '',
          outDate: panel.arrivalDetails?.outDate ? new Date(panel.arrivalDetails.outDate).toISOString().split('T')[0] : '',
          vlPhotoCount: vlPhotos.length,
          vehicleSlipCount: panel.vehicleSlips?.length || 0,
          loadedVehicleSlipCount: panel.loadedVehicleSlips?.length || 0,

          // Approval statuses
          vbpStatus: panel.vbpUploads?.approval || 'Not Set',
          vbpApproval: panel.vbpUploads?.approval || 'Not Set',
          vbpRemark: panel.vbpUploads?.remark || '',

          vftStatus: panel.vftUploads?.approval || 'Not Set',
          vftApproval: panel.vftUploads?.approval || 'Not Set',

          vlStatus: panel.vlUploads?.approval || 'Not Set',
          vlApproval: panel.vlUploads?.approval || 'Not Set',
          vlLoadingStatus: panel.vlUploads?.loadingStatus || 'Not Set',

          votStatus: panel.votUploads?.approval || 'Not Set',
          votApproval: panel.votUploads?.approval || 'Not Set',

          weighmentApproval: panel.loadedWeighment?.approval || 'Not Set',

          // Document fields
          consignmentNote: panel.consignmentNote || '',
          invoice: panel.invoice || '',
          ewaybill: panel.ewaybill || '',

          loadingWorkflow: panel.loadingWorkflow || null,
          isDraft: !!panel.isDraft,
          panelStatus: panel.panelStatus || 'Draft'
        };
      });

      return NextResponse.json({
        success: true,
        data: formattedPanels
      }, { status: 200 });
    }

  } catch (error) {
    console.error("❌ GET /loading-panel error:", error);
    return NextResponse.json({
      success: false,
      message: "Failed to fetch loading panels",
      error: error.message
    }, { status: 500 });
  }
}

/* ========================================
   POST /api/loading-panel - Requires 'create' permission
======================================== */
async function branchHandlerPOST(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req, 'create');
  if (error) {
    return NextResponse.json({
      success: false,
      message: error,
      code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
    }, { status });
  }

  try {
    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const isDraftSave = body.saveMode === 'draft';
    const loadingInfoPhotosOptional = await areLoadingInfoPhotosOptional(user, body.orderRows || []);
    const submissionError = isDraftSave ? null : loadingSubmissionError(body, 1, loadingInfoPhotosOptional);
    if (submissionError) return NextResponse.json({ success: false, message: submissionError }, { status: 400 });
    const blockedRow = isDraftSave ? null : await validateOpenOrderRows(user, body.orderRows || []);
    if (blockedRow) return NextResponse.json({ success: false, message: blockedRow }, { status: 409 });

    const selectedVnnId = body.selectedVehicleNegotiation?.id || body.selectedVehicleNegotiation?._id;
    const selectedVnnNo = body.selectedVehicleNegotiation?.vnnNo || body.vehicleNegotiationNo || body.header?.vehicleNegotiationNo;
    if (!isDraftSave && (selectedVnnId || selectedVnnNo)) {
      const vnnQuery = selectedVnnId && mongoose.Types.ObjectId.isValid(selectedVnnId) ? { _id: selectedVnnId } : { vnnNo: selectedVnnNo };
      const approvedVnn = await VehicleNegotiation.findOne(companyScopeFilter(user, {
        ...vnnQuery,
        panelStatus: { $ne: 'Draft' },
        'approval.part3Status': 'Approved',
        'approval.vehicleNo': { $exists: true, $ne: '' },
        'approval.mobile': { $exists: true, $ne: '' },
        'approval.purchaseType': { $exists: true, $ne: '' },
        'approval.paymentTerms': { $exists: true, $ne: '' },
      })).select('_id orders reapprovalState').lean();
      if (!approvedVnn) {
        return NextResponse.json({ success: false, message: 'Only Part 3 approved Vehicle Negotiations with completed vehicle placement can be used for Loading.' }, { status: 409 });
      }
      if (['unlocked', 'pendingApproval', 'pendingReapproval', 'blockedByUpstream', 'syncFailed'].includes(approvedVnn.reapprovalState)) {
        return NextResponse.json({ success: false, message: `Vehicle Negotiation ${selectedVnnNo || ''} is under correction or awaiting reapproval. Loading creation is paused.` }, { status: 409 });
      }
      const heldNegotiationRow = await validateOpenOrderRows(user, approvedVnn.orders || []);
      if (heldNegotiationRow) return NextResponse.json({ success: false, message: heldNegotiationRow }, { status: 409 });
    }

    console.log("📝 Creating new loading panel");

    // Generate vehicle arrival number
    // Assigned only inside the document-save transaction below.
    const vehicleArrivalNo = undefined;

    const subCompanyId = user.activeOperatingCompanyId;
    const subCompanyName = user.activeOperatingCompanyName || '';
    const subCompanyCode = user.activeOperatingCompanyCode || '';

    // Process order rows with sub-company
    const processedOrderRows = (body.orderRows || []).map(row => ({
      _id: new mongoose.Types.ObjectId(),
      orderNo: row.orderNo || '',
      orderPanelId: row.orderPanelId || '',
      partyName: row.partyName || '',
      orderRowId: row.orderRowId || row.originalRowId || row._id || '',
      plantCode: row.plantCode || '',
      plantCodeValue: row.plantCodeValue || '',
      plantName: row.plantName || '',
      orderType: row.orderType || '',
      pinCode: row.pinCode || '',
      taluka: row.taluka || '',
      talukaName: row.talukaName || row.taluka || '',
      district: row.district || '',
      districtName: row.districtName || row.district || '',
      state: row.state || '',
      stateName: row.stateName || row.state || '',
      from: row.from || '',
      fromName: row.fromName || row.from || '',
      fromState: row.fromState || '',
      to: row.to || '',
      toName: row.toName || row.to || '',
      locationRemark: row.locationRemark || "",
      weight: num(row.weight),
      collectionCharges: num(row.collectionCharges) || 0,
      cancellationCharges: row.cancellationCharges || 'Nil',
      loadingCharges: row.loadingCharges || 'Nil',
      otherCharges: num(row.otherCharges) || 0,
      localStatus: row.localStatus || 'unknown',
      localStatusLabel: row.localStatusLabel || 'Unknown',
      // Sub-company for each order
      subCompanyId,
      subCompanyName,
      subCompanyCode
    }));

    // Process helper info
    const processedHelperInfo = {
      name: body.helperInfo?.name || '',
      mobileNo: body.helperInfo?.mobileNo || '',
      photo: body.helperInfo?.photo || [],
      aadharPhoto: body.helperInfo?.aadharPhoto || []
    };

    // Process pack data
    const processPackData = (packData) => {
      const result = {
        PALLETIZATION: [],
        'UNIFORM - BAGS/BOXES': [],
        'LOOSE - CARGO': [],
        'NON-UNIFORM - GENERAL CARGO': []
      };

      if (!packData) return result;

      if (packData.PALLETIZATION && Array.isArray(packData.PALLETIZATION)) {
        result.PALLETIZATION = packData.PALLETIZATION.map(item => ({
          _id: new mongoose.Types.ObjectId(),
          noOfPallets: num(item.noOfPallets),
          unitPerPallets: num(item.unitPerPallets),
          totalPkgs: num(item.totalPkgs),
          pkgsType: item.pkgsType || '',
          uom: item.uom || '',
          skuSize: item.skuSize || '',
          packWeight: num(item.packWeight),
          productName: item.productName || '',
          wtLtr: num(item.wtLtr),
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt),
          wtUom: item.wtUom || '',
          isUniform: item.isUniform || false
        }));
      }

      if (packData['UNIFORM - BAGS/BOXES'] && Array.isArray(packData['UNIFORM - BAGS/BOXES'])) {
        result['UNIFORM - BAGS/BOXES'] = packData['UNIFORM - BAGS/BOXES'].map(item => ({
          _id: new mongoose.Types.ObjectId(),
          totalPkgs: num(item.totalPkgs),
          pkgsType: item.pkgsType || '',
          uom: item.uom || '',
          skuSize: item.skuSize || '',
          packWeight: num(item.packWeight),
          productName: item.productName || '',
          wtLtr: num(item.wtLtr),
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt),
          wtUom: item.wtUom || ''
        }));
      }

      if (packData['LOOSE - CARGO'] && Array.isArray(packData['LOOSE - CARGO'])) {
        result['LOOSE - CARGO'] = packData['LOOSE - CARGO'].map(item => ({
          _id: new mongoose.Types.ObjectId(),
          uom: item.uom || '',
          productName: item.productName || '',
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt)
        }));
      }

      if (packData['NON-UNIFORM - GENERAL CARGO'] && Array.isArray(packData['NON-UNIFORM - GENERAL CARGO'])) {
        result['NON-UNIFORM - GENERAL CARGO'] = packData['NON-UNIFORM - GENERAL CARGO'].map(item => ({
          _id: new mongoose.Types.ObjectId(),
          nos: num(item.nos),
          productName: item.productName || '',
          uom: item.uom || '',
          length: num(item.length),
          width: num(item.width),
          height: num(item.height),
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt)
        }));
      }

      return result;
    };

    // Process VL Photo Details
    let processedVlPhotoDetails = new Map();

    if (body.vlPhotoDetails && typeof body.vlPhotoDetails === 'object') {
      for (const [key, value] of Object.entries(body.vlPhotoDetails)) {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          processedVlPhotoDetails.set(key, {
            height: num(value.height),
            width: num(value.width),
            nose: num(value.nose)
          });
        } else if (typeof value === 'number') {
          const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
          if (match) {
            const baseKey = match[1];
            const field = match[2];
            let existing = processedVlPhotoDetails.get(baseKey);
            if (!existing) {
              existing = { height: 0, width: 0, nose: 0 };
            }
            existing[field] = value;
            processedVlPhotoDetails.set(baseKey, existing);
          }
        } else if (typeof value === 'string' && !isNaN(parseFloat(value))) {
          const numValue = parseFloat(value);
          const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
          if (match) {
            const baseKey = match[1];
            const field = match[2];
            let existing = processedVlPhotoDetails.get(baseKey);
            if (!existing) {
              existing = { height: 0, width: 0, nose: 0 };
            }
            existing[field] = numValue;
            processedVlPhotoDetails.set(baseKey, existing);
          }
        }
      }
    }
    processedVlPhotoDetails.forEach((detail) => {
      detail.total = (num(detail.width) * num(detail.height)) + num(detail.nose);
    });

    // Process deduction rows
    const processedDeductionRows = (body.deductionRows || []).map(row => ({
      _id: new mongoose.Types.ObjectId(),
      description: row.description || '',
      amount: num(row.amount)
    }));

    // Calculate totals
    const totalWeight = processedOrderRows.reduce((sum, row) => sum + row.weight, 0);
    const totalActualWeight = body.totalActualWeight || 0;
    const totalCharges = body.totalCharges || 0;

    // Handle branch ID
    let branchId = null;
    if (body.header?.branch) {
      if (isValidObjectId(body.header.branch)) {
        branchId = new mongoose.Types.ObjectId(body.header.branch);
      }
    }

    // Process vlUploads with dynamic fields (up to vl15)
    const processedVlUploads = {
      vl1: body.vlUploads?.vl1 || '',
      vl2: body.vlUploads?.vl2 || '',
      vl3: body.vlUploads?.vl3 || '',
      vl4: body.vlUploads?.vl4 || '',
      vl5: body.vlUploads?.vl5 || '',
      vl6: body.vlUploads?.vl6 || '',
      vl7: body.vlUploads?.vl7 || '',
      vl8: body.vlUploads?.vl8 || '',
      vl9: body.vlUploads?.vl9 || '',
      vl10: body.vlUploads?.vl10 || '',
      vl11: body.vlUploads?.vl11 || '',
      vl12: body.vlUploads?.vl12 || '',
      vl13: body.vlUploads?.vl13 || '',
      vl14: body.vlUploads?.vl14 || '',
      vl15: body.vlUploads?.vl15 || '',
      videoVl: body.vlUploads?.videoVl || '',
      approval: '',
      loadingStatus: body.vlUploads?.loadingStatus && body.vlUploads.loadingStatus !== ''
        ? body.vlUploads.loadingStatus
        : 'Not Loaded'
    };

    // The first vehicle-slip upload is the recorded vehicle-arrival event. Keep
    // one timestamp for both fields so a request crossing midnight cannot save
    // a date and time from two different moments.
    const vehicleSlipUploadedAt = body.vehicleSlips?.length ? new Date() : null;
    const vehicleSlipArrival = vehicleSlipUploadedAt
      ? indiaUploadDateTime(vehicleSlipUploadedAt)
      : null;

    // Create loading panel document
    const loadingPanelData = {
      vehicleArrivalNo,
      vehicleNegotiationNo: body.vehicleNegotiationNo || body.header?.vehicleNegotiationNo || '',
      loadingInfoPhotosOptional,

      // Header
      branch: branchId,
      branchName: body.header?.branchName || '',
      branchCode: body.header?.branchCode || '',
      // Sub-Company
      subCompanyId: subCompanyId,
      subCompanyName: subCompanyName || body.header?.subCompanyName || '',
      subCompanyCode: subCompanyCode || body.header?.subCompanyCode || '',
      date: body.header?.date ? new Date(body.header.date) : new Date(),
      delivery: body.header?.delivery || 'Normal',

      // Billing
      billingType: body.header?.billingType || 'Multi - Order',
      noOfLoadingPoints: parseInt(body.header?.noOfLoadingPoints) || 0,
      noOfDroppingPoint: parseInt(body.header?.noOfDroppingPoint) || 0,
      collectionCharges: body.header?.collectionCharges || '',
      cancellationCharges: body.header?.cancellationCharges || '',
      loadingCharges: body.header?.loadingCharges || '',
      otherCharges: body.header?.otherCharges || '',

      // Orders
      orderRows: processedOrderRows,

      // Vehicle Info with sub-company
      vehicleInfo: {
        vehicleNo: body.vehicleInfo?.vehicleNo || '',
        driverMobileNo: body.vehicleInfo?.driverMobileNo || '',
        driverName: body.vehicleInfo?.driverName || '',
        drivingLicense: body.vehicleInfo?.drivingLicense || '',
        vehicleWeight: num(body.vehicleInfo?.vehicleWeight),
        vehicleOwnerName: body.vehicleInfo?.vehicleOwnerName || '',
        vehicleOwnerRC: body.vehicleInfo?.vehicleOwnerRC || '',
        ownerPanCard: body.vehicleInfo?.ownerPanCard || '',
        ownerAadharCard: body.vehicleInfo?.ownerAadharCard || '',
        verified: body.vehicleInfo?.verified || false,
        vehicleType: body.vehicleInfo?.vehicleType || '',
        message: body.vehicleInfo?.message || '',
        remarks: body.vehicleInfo?.remarks || '',
        vehicleId: body.vehicleInfo?.vehicleId || '',
        insuranceNumber: body.vehicleInfo?.insuranceNumber || '',
        chasisNumber: body.vehicleInfo?.chasisNumber || '',
        fitnessNumber: body.vehicleInfo?.fitnessNumber || '',
        pucNumber: body.vehicleInfo?.pucNumber || '',
        rcDocument: body.vehicleInfo?.rcDocument || '',
        panDocument: body.vehicleInfo?.panDocument || '',
        licenseDocument: body.vehicleInfo?.licenseDocument || '',
        driverPhoto: body.vehicleInfo?.driverPhoto || '',
        aadharDocument: body.vehicleInfo?.aadharDocument || '',
        // Sub-Company for vehicle
        subCompanyId: subCompanyId,
        subCompanyName: subCompanyName,
        subCompanyCode: subCompanyCode
      },

      // Helper / Co-Driver
      hasHelper: body.hasHelper || false,
      helperInfo: processedHelperInfo,

      // Vehicle Photos
      vehiclePhotos: body.vehiclePhotos || [],

      // Detention Information
      detentionDays: body.detentionDays || '',
      detentionNumber: body.detentionNumber || '',

      // Vehicle Slips
      vehicleSlips: body.vehicleSlips || [],
      vehicleSlipUploadedAt,

      // Loaded Vehicle Slip
      loadedVehicleSlips: body.loadedVehicleSlips || [],

      // VL Photo Details
      vlPhotoDetails: processedVlPhotoDetails,

      // Pack Data
      packData: processPackData(body.packData),
      activePack: body.activePack || 'PALLETIZATION',

      // Deductions
      deductionRows: processedDeductionRows,
      totalQuantity: body.totalQuantity || '',

      // Upload sections - VBP
      vbpUploads: {
        vbp1: body.vbpUploads?.vbp1 || '',
        vbp2: body.vbpUploads?.vbp2 || '',
        vbp3: body.vbpUploads?.vbp3 || '',
        vbp4: body.vbpUploads?.vbp4 || '',
        vbp5: body.vbpUploads?.vbp5 || '',
        vbp6: body.vbpUploads?.vbp6 || '',
        vbp7: body.vbpUploads?.vbp7 || '',
        videoVbp: body.vbpUploads?.videoVbp || '',
        approval: '',
        remark: body.vbpUploads?.remark || ''
      },

      // Upload sections - VFT
      vftUploads: {
        vft1: body.vftUploads?.vft1 || '',
        vft2: body.vftUploads?.vft2 || '',
        vft3: body.vftUploads?.vft3 || '',
        vft4: body.vftUploads?.vft4 || '',
        vft5: body.vftUploads?.vft5 || '',
        vft6: body.vftUploads?.vft6 || '',
        vft7: body.vftUploads?.vft7 || '',
        videoVft: body.vftUploads?.videoVft || '',
        approval: ''
      },

      // Upload sections - VOT
      votUploads: {
        vot1: body.votUploads?.vot1 || '',
        vot2: body.votUploads?.vot2 || '',
        vot3: body.votUploads?.vot3 || '',
        vot4: body.votUploads?.vot4 || '',
        vot5: body.votUploads?.vot5 || '',
        vot6: body.votUploads?.vot6 || '',
        vot7: body.votUploads?.vot7 || '',
        videoVot: body.votUploads?.videoVot || '',
        approval: ''
      },

      // Upload sections - VL
      vlUploads: processedVlUploads,

      // Loaded weighment
      loadedWeighment: {
        weighSlip: body.loadedWeighment?.weighSlip || '',
        approval: '',
        loadingCharges: num(body.loadedWeighment?.loadingCharges),
        loadingStaffMunshiyana: num(body.loadedWeighment?.loadingStaffMunshiyana),
        otherExpenses: num(body.loadedWeighment?.otherExpenses),
        vehicleFloorTarpaulin: num(body.loadedWeighment?.vehicleFloorTarpaulin),
        vehicleOuterTarpaulin: num(body.loadedWeighment?.vehicleOuterTarpaulin)
      },

      // GPS Tracking
      gpsTracking: {
        driverMobileNumber: body.gpsTracking?.driverMobileNumber || '',
        isTrackingActive: body.gpsTracking?.isTrackingActive || false
      },

      // Arrival details
      arrivalDetails: {
        // A vehicle slip is authoritative; do not allow client-supplied arrival
        // values to replace its upload timestamp. Without a slip, a date is only
        // accepted together with its time (e.g. a driver-photo capture).
        date: vehicleSlipArrival ? new Date(vehicleSlipArrival.date) : (body.arrivalDetails?.date && body.arrivalDetails?.time ? new Date(body.arrivalDetails.date) : null),
        time: vehicleSlipArrival?.time || (body.arrivalDetails?.date && body.arrivalDetails?.time ? body.arrivalDetails.time : ''),
        // Out Date/Time is set by the system once the last LR is approved with its invoice.
        outDate: null,
        outTime: ''
      },

      // Totals
      totalWeight,
      totalActualWeight,
      totalCharges,

      // Document fields
      consignmentNote: body.consignmentNote || '',
      invoice: body.invoice || '',
      ewaybill: body.ewaybill || '',

      // Selected references
      selectedVehicle: body.selectedVehicle || null,
      selectedVehicleNegotiation: body.selectedVehicleNegotiation || null,

      // Company & User
      companyId: new mongoose.Types.ObjectId(user.companyId),
      createdBy: new mongoose.Types.ObjectId(user.id),
      panelStatus: isDraftSave ? 'Draft' : 'Submitted',
      loadingWorkflow: newLoadingWorkflow(!isDraftSave),
      isDraft: isDraftSave
    };

    // Part 2 opens only after Part 1 approval.
    for (const key of Object.keys(filterLoadingFields(loadingPanelData, 2))) delete loadingPanelData[key];
    loadingPanelData.vbpUploads.approval = '';
    loadingPanelData.vftUploads.approval = '';
    // Create and save
    let newLoadingPanel = new LoadingPanel(loadingPanelData);
    const savedPanel = await saveNumberedDocument(newLoadingPanel, async session => {
      await assertPanelSourceAvailable(user, 'loading', newLoadingPanel, session);
      return getNextLoadingNumber(user.companyId, user.activeOperatingCompanyId, user.activeOperatingCompanyCode, session);
    }, ["vehicleArrivalNo"], { validateBeforeSave: !isDraftSave });
    await syncOperationalDriverProfile({
      companyId: user.companyId,
      driverName: savedPanel.vehicleInfo?.driverName,
      mobile: savedPanel.vehicleInfo?.driverMobileNo,
      licenceNumber: savedPanel.vehicleInfo?.drivingLicense,
      source: 'loading',
      sourceReference: savedPanel.vehicleArrivalNo,
      createdBy: user.id,
    });
    if (!isDraftSave) await captureSourceDependencies('loading', savedPanel, user.companyId);
    if (!isDraftSave) {

      await notifyModuleApprovers({ user, module: 'Loading Info', panelLabel: 'Loading Info',
        reference: savedPanel.vehicleArrivalNo, url: `/admin/Loading-Info/${savedPanel._id}` });
    }

    console.log("✅ Loading panel saved successfully, ID:", savedPanel._id);

    return NextResponse.json({
      success: true,
      message: "Loading panel created successfully",
      data: {
        _id: savedPanel._id,
        vehicleArrivalNo: savedPanel.vehicleArrivalNo
      }
    }, { status: 201 });

  } catch (error) {
    console.error("❌ POST /loading-panel error:", error);

    if (error.code === 11000) {
      return NextResponse.json({
        success: false,
        message: "Vehicle arrival number already exists. Please try again."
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
      message: `Failed to create loading panel: ${error.message}`
    }, { status: error.status || 500 });
  }
}

/* ========================================
   PUT /api/loading-panel - Requires 'edit' permission
======================================== */
async function branchHandlerPUT(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req, 'edit');
  if (error) {
    return NextResponse.json({
      success: false,
      message: error,
      code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
    }, { status });
  }

  try {
    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const { id, saveMode, ...incomingData } = body;
    delete incomingData.loadedSlipUploads;
    let updateData = incomingData;

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Valid ID is required"
      }, { status: 400 });
    }

    // Check if loading panel exists
    const existingPanel = await LoadingPanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!existingPanel) {
      return NextResponse.json({
        success: false,
        message: "Loading panel not found"
      }, { status: 404 });
    }

    const sourceBeforeEdit = existingPanel.toObject({ depopulate: true });
    existingPanel.loadingWorkflow = loadingWorkflowForReview(existingPanel);

    if (existingPanel.upstreamPending?.length || existingPanel.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This record is waiting for upstream corrections to be reviewed first.' }, { status: 409 });
    }
    if (existingPanel.reapprovalState === 'pendingApproval' || existingPanel.reapprovalState === 'syncFailed') return NextResponse.json({ success: false, message: 'This Loading Info is waiting for approval or admin sync recovery.' }, { status: 409 });
    const isApprovedLocked = ['Approved', 'Completed'].includes(existingPanel.panelStatus);
    const isReapprovalEdit = ['unlocked', 'pendingApproval', 'pendingReapproval'].includes(existingPanel.reapprovalState);
    if (isApprovedLocked && !isReapprovalEdit) {
      return NextResponse.json({ success: false, message: 'Approved Loading Info is locked. Ask an admin to unlock it before editing.' }, { status: 409 });
    }

    const staged = isStagedLoading(existingPanel);
    if (!staged && saveMode !== 'draft') {
      const optional = await areLoadingInfoPhotosOptional(user, updateData.orderRows || existingPanel.orderRows || []);
      const submissionError = loadingSubmissionError({ ...existingPanel.toObject(), ...updateData }, 0, optional);
      if (submissionError) return NextResponse.json({ success: false, message: submissionError }, { status: 400 });
    }
    const wasDraft = !!existingPanel.isDraft || existingPanel.panelStatus === 'Draft';
    if (staged) {
      try { updateData = prepareLoadingEdit(existingPanel, incomingData, saveMode); }
      catch (error) { return NextResponse.json({ success: false, message: error.message }, { status: error.status || 409 }); }
      if (updateData.header) {
        for (const key of ['branch', 'branchName', 'branchCode', 'date', 'delivery', 'billingType', 'noOfLoadingPoints', 'noOfDroppingPoint', 'collectionCharges', 'cancellationCharges', 'loadingCharges', 'otherCharges']) {
          if (updateData.header[key] !== undefined) updateData[key] = updateData.header[key];
        }
        delete updateData.header;
      }
      if (saveMode === 'submit') {
        const optional = await areLoadingInfoPhotosOptional(user, updateData.orderRows || existingPanel.orderRows || []);
        const submissionError = loadingSubmissionError({ ...existingPanel.toObject(), ...updateData }, updateData.loadingWorkflow.currentPart, optional);
        if (submissionError) return NextResponse.json({ success: false, message: submissionError }, { status: 400 });
      }
      if (isReapprovalEdit && saveMode === 'submit') updateData.reapprovalState = 'pendingApproval';
    } else {
    if (saveMode && !['draft', 'submit'].includes(saveMode)) {
      return NextResponse.json({ success: false, message: "Invalid saveMode" }, { status: 400 });
    }
    if (saveMode && !['draft', 'submit'].includes(saveMode)) {
      return NextResponse.json({ success: false, message: "Invalid saveMode" }, { status: 400 });
    }
    if ((saveMode === 'draft' || saveMode === 'submit') && !wasDraft && !isReapprovalEdit) {
      return NextResponse.json({ success: false, message: "Only a draft can be saved as draft or submitted" }, { status: 400 });
    }
    if (!saveMode && wasDraft) {
      return NextResponse.json({ success: false, message: "Submit this draft for approval first" }, { status: 400 });
    }
    if (saveMode === 'draft') {
      updateData.isDraft = true;
      updateData.panelStatus = 'Draft';
    } else if (saveMode === 'submit') {
      updateData.isDraft = false;
      updateData.panelStatus = 'Submitted';
    }
    if (isReapprovalEdit && saveMode !== 'draft') {
      updateData.isDraft = false;
      updateData.panelStatus = 'Submitted';
      updateData.reapprovalState = 'pendingApproval';
    }

    }

    // Merge vehicleInfo instead of replacing it, and never let a save blank the vehicle number.
    if (updateData.vehicleInfo) {
      const prev = existingPanel.vehicleInfo?.toObject
        ? existingPanel.vehicleInfo.toObject()
        : (existingPanel.vehicleInfo || {});
      const next = { ...prev, ...updateData.vehicleInfo };
      if (!updateData.vehicleInfo.vehicleNo && prev.vehicleNo) next.vehicleNo = prev.vehicleNo;
      updateData.vehicleInfo = next;
    }

    // First vehicle-slip upload is the authoritative vehicle-arrival event.
    // Later replacement uploads must not overwrite the original arrival time.
    const isFirstVehicleSlip = Array.isArray(updateData.vehicleSlips) && updateData.vehicleSlips.length > 0 && !(existingPanel.vehicleSlips || []).length;
    if (isFirstVehicleSlip) {
      const uploadedAt = new Date();
      const captured = indiaUploadDateTime(uploadedAt);
      updateData.vehicleSlipUploadedAt = uploadedAt;
      updateData.arrivalDetails = { ...(updateData.arrivalDetails || {}), date: captured.date, time: captured.time };
    }

    // Heal records whose slip was saved before `vehicleSlipUploadedAt` existed.
    if (!isFirstVehicleSlip && (existingPanel.vehicleSlips || []).length && !existingPanel.vehicleSlipUploadedAt) {
      const at = slipUploadedAtFromFiles(existingPanel.vehicleSlips) || existingPanel.createdAt || new Date();
      const captured = indiaUploadDateTime(at);
      updateData.vehicleSlipUploadedAt = at;
      updateData.arrivalDetails = { ...(updateData.arrivalDetails || {}), date: captured.date, time: captured.time };
    }

    updateData.subCompanyId = user.activeOperatingCompanyId;
    updateData.subCompanyName = user.activeOperatingCompanyName || '';
    updateData.subCompanyCode = user.activeOperatingCompanyCode || '';
    if (updateData.header) {
      updateData.header.subCompanyId = user.activeOperatingCompanyId;
      updateData.header.subCompanyName = user.activeOperatingCompanyName || '';
      updateData.header.subCompanyCode = user.activeOperatingCompanyCode || '';
    }

    // Process order rows if present
    if (updateData.orderRows) {
      updateData.orderRows = updateData.orderRows.map(row => ({
        _id: row._id && isValidObjectId(row._id)
          ? new mongoose.Types.ObjectId(row._id)
          : new mongoose.Types.ObjectId(),
        orderNo: row.orderNo || '',
        orderPanelId: row.orderPanelId || '',
        partyName: row.partyName || '',
        plantCode: row.plantCode || '',
        plantCodeValue: row.plantCodeValue || '',
        plantName: row.plantName || '',
        orderType: row.orderType || '',
        pinCode: row.pinCode || '',
        taluka: row.taluka || '',
        talukaName: row.talukaName || row.taluka || '',
        district: row.district || '',
        districtName: row.districtName || row.district || '',
        state: row.state || '',
        stateName: row.stateName || row.state || '',
        from: row.from || '',
        fromName: row.fromName || row.from || '',
        fromState: row.fromState || '',
        to: row.to || '',
        toName: row.toName || row.to || '',
        locationRemark: row.locationRemark || "",
        weight: num(row.weight),
        collectionCharges: num(row.collectionCharges) || 0,
        cancellationCharges: row.cancellationCharges || 'Nil',
        loadingCharges: row.loadingCharges || 'Nil',
        otherCharges: num(row.otherCharges) || 0,
        localStatus: row.localStatus || 'unknown',
        localStatusLabel: row.localStatusLabel || 'Unknown',
        subCompanyId: user.activeOperatingCompanyId,
        subCompanyName: user.activeOperatingCompanyName || '',
        subCompanyCode: user.activeOperatingCompanyCode || ''
      }));

      updateData.totalWeight = updateData.orderRows.reduce((sum, row) => sum + row.weight, 0);
      updateData.loadingInfoPhotosOptional = await areLoadingInfoPhotosOptional(user, updateData.orderRows);
    }

    // Process helper info if present
    if (updateData.helperInfo) {
      updateData.helperInfo = {
        name: updateData.helperInfo.name || '',
        mobileNo: updateData.helperInfo.mobileNo || '',
        photo: updateData.helperInfo.photo || [],
        aadharPhoto: updateData.helperInfo.aadharPhoto || []
      };
    }

    // Process VL Photo Details for PUT
    if (updateData.vlPhotoDetails && typeof updateData.vlPhotoDetails === 'object') {
      const processedDetails = new Map();
      for (const [key, value] of Object.entries(updateData.vlPhotoDetails)) {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          processedDetails.set(key, {
            height: num(value.height),
            width: num(value.width),
            nose: num(value.nose)
          });
        } else if (typeof value === 'number') {
          const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
          if (match) {
            const baseKey = match[1];
            const field = match[2];
            let existing = processedDetails.get(baseKey);
            if (!existing) {
              existing = { height: 0, width: 0, nose: 0 };
            }
            existing[field] = value;
            processedDetails.set(baseKey, existing);
          }
        } else if (typeof value === 'string' && !isNaN(parseFloat(value))) {
          const match = key.match(/(vl\d+_\d+)_(height|width|nose)/);
          if (match) {
            const baseKey = match[1];
            const field = match[2];
            let existing = processedDetails.get(baseKey);
            if (!existing) {
              existing = { height: 0, width: 0, nose: 0 };
            }
            existing[field] = parseFloat(value);
            processedDetails.set(baseKey, existing);
          }
        }
      }
      processedDetails.forEach((detail) => {
        detail.total = (num(detail.width) * num(detail.height)) + num(detail.nose);
      });
      updateData.vlPhotoDetails = Object.fromEntries(processedDetails);
    }

    // Process arrivalDetails. A date is only accepted together with its time, and
    // Out Date/Time can never be edited here: it is stored once, by the system, when
    // the last LR of this Loading Info is approved with its invoice.
    if (updateData.arrivalDetails) {
      const incoming = updateData.arrivalDetails;
      const pair = Boolean(incoming.date && incoming.time);
      updateData.arrivalDetails = {
        date: pair ? new Date(incoming.date) : (existingPanel.arrivalDetails?.date || null),
        time: pair ? incoming.time : (existingPanel.arrivalDetails?.time || ''),
        outDate: existingPanel.arrivalDetails?.outDate || null,
        outTime: existingPanel.arrivalDetails?.outTime || ''
      };
    }

    // Process pack data if present
    if (updateData.packData) {
      updateData.packData = {
        PALLETIZATION: (updateData.packData.PALLETIZATION || []).map(item => ({
          _id: item._id && isValidObjectId(item._id)
            ? new mongoose.Types.ObjectId(item._id)
            : new mongoose.Types.ObjectId(),
          noOfPallets: num(item.noOfPallets),
          unitPerPallets: num(item.unitPerPallets),
          totalPkgs: num(item.totalPkgs),
          pkgsType: item.pkgsType || '',
          uom: item.uom || '',
          skuSize: item.skuSize || '',
          packWeight: num(item.packWeight),
          productName: item.productName || '',
          wtLtr: num(item.wtLtr),
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt),
          wtUom: item.wtUom || '',
          isUniform: item.isUniform || false
        })),
        'UNIFORM - BAGS/BOXES': (updateData.packData['UNIFORM - BAGS/BOXES'] || []).map(item => ({
          _id: item._id && isValidObjectId(item._id)
            ? new mongoose.Types.ObjectId(item._id)
            : new mongoose.Types.ObjectId(),
          totalPkgs: num(item.totalPkgs),
          pkgsType: item.pkgsType || '',
          uom: item.uom || '',
          skuSize: item.skuSize || '',
          packWeight: num(item.packWeight),
          productName: item.productName || '',
          wtLtr: num(item.wtLtr),
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt),
          wtUom: item.wtUom || ''
        })),
        'LOOSE - CARGO': (updateData.packData['LOOSE - CARGO'] || []).map(item => ({
          _id: item._id && isValidObjectId(item._id)
            ? new mongoose.Types.ObjectId(item._id)
            : new mongoose.Types.ObjectId(),
          uom: item.uom || '',
          productName: item.productName || '',
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt)
        })),
        'NON-UNIFORM - GENERAL CARGO': (updateData.packData['NON-UNIFORM - GENERAL CARGO'] || []).map(item => ({
          _id: item._id && isValidObjectId(item._id)
            ? new mongoose.Types.ObjectId(item._id)
            : new mongoose.Types.ObjectId(),
          nos: num(item.nos),
          productName: item.productName || '',
          uom: item.uom || '',
          length: num(item.length),
          width: num(item.width),
          height: num(item.height),
          actualWt: num(item.actualWt),
          chargedWt: num(item.chargedWt)
        }))
      };
    }

    // Remove _id from update data
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    delete updateData.updatedAt;
    delete updateData.companyId;
    delete updateData.createdBy;

    updateData.updatedAt = new Date();

    const updatedPanel = await withPanelSourceGuard(user, 'loading', { ...sourceBeforeEdit, ...updateData }, sourceBeforeEdit, session => LoadingPanel.findOneAndUpdate(
      companyScopeFilter(user, { _id: id }),
      { $set: updateData },
      { new: true, runValidators: saveMode !== 'draft', session }
    ));
    await syncOperationalDriverProfile({
      companyId: user.companyId,
      driverName: updatedPanel.vehicleInfo?.driverName,
      mobile: updatedPanel.vehicleInfo?.driverMobileNo,
      licenceNumber: updatedPanel.vehicleInfo?.drivingLicense,
      source: 'loading',
      sourceReference: updatedPanel.vehicleArrivalNo,
      createdBy: user.id,
    });

    if (saveMode === 'submit' && (wasDraft || isReapprovalEdit) && updatedPanel?.panelStatus === 'Submitted') {
      if (!staged) await notifyConsignmentNoteTeamLoadingInfoReady(user, updatedPanel);
      await notifyModuleApprovers({
        user,
        module: 'Loading Info',
        panelLabel: 'Loading Info',
        reference: updatedPanel.vehicleArrivalNo,
        url: `/admin/Loading-Info/${updatedPanel._id}`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Loading panel updated successfully",
      data: {
        _id: updatedPanel._id,
        vehicleArrivalNo: updatedPanel.vehicleArrivalNo
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PUT /loading-panel error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json({
        success: false,
        message: messages.join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: `Failed to update loading panel: ${error.message}`
    }, { status: error.status || 500 });
  }
}

/* ========================================
   DELETE /api/loading-panel - Requires 'delete' permission
======================================== */
async function branchHandlerDELETE(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req, 'delete');
  if (error) {
    return NextResponse.json({
      success: false,
      message: error,
      code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
    }, { status });
  }
  return await handleModuleDelete(req, 'loading', user);

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Valid ID is required"
      }, { status: 400 });
    }

    const deletedPanel = await LoadingPanel.findOneAndDelete(companyScopeFilter(user, { _id: id }));

    if (!deletedPanel) {
      return NextResponse.json({
        success: false,
        message: "Loading panel not found"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Loading panel deleted successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("❌ DELETE /loading-panel error:", error);
    return NextResponse.json({
      success: false,
      message: `Failed to delete loading panel: ${error.message}`
    }, { status: 500 });
  }
}

/* ========================================
   PATCH /api/loading-panel - Requires 'approve' permission
======================================== */
async function branchHandlerPATCH(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req, 'approve');
  if (error) {
    return NextResponse.json({
      success: false,
      message: error,
      code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
    }, { status });
  }

  try {
    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const { id, action, ...updateFields } = body;

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Valid ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating loading panel status: ${id} - ${action}`);

    const loadingPanel = await LoadingPanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!loadingPanel) {
      return NextResponse.json({
        success: false,
        message: "Loading panel not found"
      }, { status: 404 });
    }

    loadingPanel.loadingWorkflow = loadingWorkflowForReview(loadingPanel);

    if (action === 'approve') {
      const orderMarkers = (loadingPanel.upstreamPending || []).filter((marker) => marker.panel === 'order');
      if (orderMarkers.length && loadingPanel.vehicleNegotiationNo) {
        const markerOrderIds = orderMarkers.map((marker) => String(marker.recordId || '')).filter((value) => mongoose.isValidObjectId(value));
        const markerOrderNos = orderMarkers.map((marker) => String(marker.recordNo || '')).filter(Boolean);
        const orderFilters = [
          ...(markerOrderIds.length ? [{ _id: { $in: markerOrderIds } }] : []),
          ...(markerOrderNos.length ? [{ orderPanelNo: { $in: markerOrderNos } }] : []),
        ];
        const [orders, vnn] = await Promise.all([
          orderFilters.length
            ? OrderPanel.find({ companyId: user.companyId, $or: orderFilters }).select('_id orderPanelNo reapprovalState panelStatus status').lean()
            : Promise.resolve([]),
          VehicleNegotiation.findOne({ companyId: user.companyId, vnnNo: loadingPanel.vehicleNegotiationNo })
            .select('_id orders reapprovalState panelStatus status').lean(),
        ]);
        const approvedOrderKeys = new Set(orders.filter((order) =>
          (!order.reapprovalState || order.reapprovalState === 'none')
          && ['Approved', 'Completed'].includes(order.panelStatus || order.status)
        ).flatMap((order) => [`id:${String(order._id)}`, `no:${String(order.orderPanelNo || '')}`]));
        const resolvedOrderMarkers = orderMarkers.filter((marker) =>
          (vnn?.orders || []).some((row) =>
            (marker.recordNo && String(row.orderNo || '').trim().toLowerCase() === String(marker.recordNo).trim().toLowerCase())
            || (marker.recordId && String(row.orderPanelId || '') === String(marker.recordId))
          ) && (approvedOrderKeys.has(`id:${String(marker.recordId || '')}`)
            || approvedOrderKeys.has(`no:${String(marker.recordNo || '')}`))
        );
        if (resolvedOrderMarkers.length && vnn && (!vnn.reapprovalState || vnn.reapprovalState === 'none')
          && ['Approved', 'Completed'].includes(vnn.panelStatus || vnn.status)) {
          const resolvedIds = new Set(resolvedOrderMarkers.map((marker) => String(marker.recordId || '')).filter(Boolean));
          const resolvedNos = new Set(resolvedOrderMarkers.map((marker) => String(marker.recordNo || '')).filter(Boolean));
          loadingPanel.upstreamPending = (loadingPanel.upstreamPending || []).filter((marker) => !(marker.panel === 'order'
            && (resolvedIds.has(String(marker.recordId || '')) || resolvedNos.has(String(marker.recordNo || '')))));
          if (loadingPanel.reapprovalState === 'blockedByUpstream'
            && !loadingPanel.upstreamPending.some((marker) => marker.panel !== 'loading')) {
            loadingPanel.reapprovalState = 'pendingReapproval';
            loadingPanel.pendingStateBeforeBlock = '';
          }
          await loadingPanel.save();
        }
      }
    }

    if (loadingPanel.upstreamPending?.length || loadingPanel.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This record cannot be approved until its upstream corrections are reviewed.' }, { status: 409 });
    }
    if (loadingPanel.reapprovalState === 'unlocked') return NextResponse.json({ success: false, message: 'This record must be edited and resubmitted before approval.' }, { status: 409 });

    if (loadingPanel.isDraft) {
      return NextResponse.json({ success: false, message: "Open and save this draft before changing its approval status." }, { status: 400 });
    }

    // Handle different actions
    const allowedActions = ['approve', 'reject', 'complete'];
    if (!allowedActions.includes(action)) {
      return NextResponse.json({
        success: false,
        message: "Invalid action. Allowed: approve, reject, complete"
      }, { status: 400 });
    }
    if (action === 'approve') {
      try { await assertSourcesCurrent(loadingPanel, user.companyId); }
      catch (staleError) { return NextResponse.json({ success: false, message: staleError.message }, { status: staleError.status || 409 }); }
    }

    let stageDecision = null;
    if (isStagedLoading(loadingPanel)) {
      try { loadingPanel.loadingWorkflow = loadingWorkflowForReview(loadingPanel); stageDecision = loadingApprovalDecision(loadingPanel, updateFields, action, user); }
      catch (error) { return NextResponse.json({ success: false, message: error.message }, { status: error.status || 409 }); }
      loadingPanel.loadingWorkflow = stageDecision.workflow;
      if (stageDecision.part === 1) {
        const fallback = action === 'reject' ? 'Rejected' : 'Approved';
        loadingPanel.vbpUploads.approval = updateFields.vbpApproval || fallback;
        loadingPanel.vbpUploads.remark = updateFields.vbpRemark ?? loadingPanel.vbpUploads.remark;
        loadingPanel.vftUploads.approval = updateFields.vftApproval || fallback;
        loadingPanel.panelStatus = stageDecision.status === 'Submitted' ? 'Submitted' : 'Draft';
        loadingPanel.isDraft = stageDecision.status !== 'Submitted';
        if (loadingPanel.approvedSnapshot && stageDecision.status !== 'Submitted') loadingPanel.reapprovalState = 'unlocked';
        await loadingPanel.save();
        if (stageDecision.status === 'Approved') await notifyModulePermissionUsers({
          user, module: 'Loading Info', action: 'edit', type: 'loading-part2-edit-required',
          reference: loadingPanel.vehicleArrivalNo, url: `/admin/Loading-Info/${loadingPanel._id}`,
          message: `Loading Info ${loadingPanel.vehicleArrivalNo} Part 1 is approved. An editor must complete and submit Part 2.`,
        });
        if (stageDecision.status !== 'Submitted') await notifyModuleDecision({ user, record: loadingPanel, module: 'Loading Info', reference: loadingPanel.vehicleArrivalNo, action: stageDecision.status === 'Approved' ? 'approve' : 'reject', url: '/admin/Loading-Info/' + loadingPanel._id });
        return NextResponse.json({ success: true, message: stageDecision.status === 'Approved' ? 'Part 1 approved. Part 2 is now open for editing.' : 'Part 1 review saved.', data: loadingPanel });
      }
    }

    // Update approval statuses
    const statusMap = {
      'approve': 'Approved',
      'reject': 'Rejected',
      'complete': 'Completed'
    };

    const newStatus = statusMap[action];

    // Update VBP approval and remark
    if (loadingPanel.vbpUploads && !stageDecision) {
      loadingPanel.vbpUploads.approval = updateFields.vbpApproval || newStatus;
      if (updateFields.vbpRemark !== undefined) {
        loadingPanel.vbpUploads.remark = updateFields.vbpRemark;
      }
    }

    // Update VFT approval
    if (loadingPanel.vftUploads && !stageDecision) {
      loadingPanel.vftUploads.approval = updateFields.vftApproval || newStatus;
    }

    // Update VOT approval
    if (loadingPanel.votUploads) {
      loadingPanel.votUploads.approval = updateFields.votApproval || newStatus;
    }

    // Update VL approval and loading status
    if (loadingPanel.vlUploads) {
      loadingPanel.vlUploads.approval = updateFields.vlApproval || newStatus;
      if (updateFields.vlLoadingStatus !== undefined) {
        loadingPanel.vlUploads.loadingStatus = updateFields.vlLoadingStatus;
      }
    }

    // Update Loaded Weighment approval and charges
    if (loadingPanel.loadedWeighment) {
      loadingPanel.loadedWeighment.approval = updateFields.weighmentApproval || newStatus;
      if (updateFields.loadingCharges !== undefined) {
        loadingPanel.loadedWeighment.loadingCharges = num(updateFields.loadingCharges);
      }
      if (updateFields.loadingStaffMunshiyana !== undefined) {
        loadingPanel.loadedWeighment.loadingStaffMunshiyana = num(updateFields.loadingStaffMunshiyana);
      }
      if (updateFields.otherExpenses !== undefined) {
        loadingPanel.loadedWeighment.otherExpenses = num(updateFields.otherExpenses);
      }
      if (updateFields.vehicleFloorTarpaulin !== undefined) {
        loadingPanel.loadedWeighment.vehicleFloorTarpaulin = num(updateFields.vehicleFloorTarpaulin);
      }
      if (updateFields.vehicleOuterTarpaulin !== undefined) {
        loadingPanel.loadedWeighment.vehicleOuterTarpaulin = num(updateFields.vehicleOuterTarpaulin);
      }
    }

    // Update GPS Tracking
    if (loadingPanel.gpsTracking) {
      if (updateFields.driverMobileNumber !== undefined) {
        loadingPanel.gpsTracking.driverMobileNumber = updateFields.driverMobileNumber;
      }
      if (updateFields.isTrackingActive !== undefined) {
        loadingPanel.gpsTracking.isTrackingActive = updateFields.isTrackingActive;
      }
    }

    // Update Arrival Details
    if (loadingPanel.arrivalDetails) {
      if (updateFields.arrivalDate) {
        loadingPanel.arrivalDetails.date = new Date(updateFields.arrivalDate);
      }
      if (updateFields.arrivalTime !== undefined) {
        loadingPanel.arrivalDetails.time = updateFields.arrivalTime;
      }
      if (updateFields.outDate) {
        loadingPanel.arrivalDetails.outDate = new Date(updateFields.outDate);
      }
      if (updateFields.outTime !== undefined) {
        loadingPanel.arrivalDetails.outTime = updateFields.outTime;
      }
    }

    // Update Detention Days
    if (updateFields.detentionDays !== undefined) {
      loadingPanel.detentionDays = updateFields.detentionDays;
    }

    // Update Helper Info
    if (updateFields.hasHelper !== undefined) {
      loadingPanel.hasHelper = updateFields.hasHelper;
    }
    if (loadingPanel.helperInfo) {
      if (updateFields.helperName !== undefined) {
        loadingPanel.helperInfo.name = updateFields.helperName;
      }
      if (updateFields.helperMobileNo !== undefined) {
        loadingPanel.helperInfo.mobileNo = updateFields.helperMobileNo;
      }
    }

    // Update panel status
    loadingPanel.panelStatus = action === 'complete' ? 'Completed' :
      action === 'approve' ? 'Approved' :
        'Rejected';

    if (stageDecision) {
      loadingPanel.panelStatus = stageDecision.final ? 'Approved' : stageDecision.status === 'Submitted' ? 'Submitted' : 'Draft';
      loadingPanel.isDraft = stageDecision.status === 'Rejected';
      if (stageDecision.status === 'Rejected' && loadingPanel.approvedSnapshot) loadingPanel.reapprovalState = 'unlocked';
    }
    if (action === 'reject' && ['pendingApproval', 'pendingReapproval'].includes(loadingPanel.reapprovalState)) loadingPanel.reapprovalState = 'unlocked';
    await loadingPanel.save();
    if (action === 'approve' && (!stageDecision || stageDecision.final)) {
      try { await recordApprovedRevision('loading', loadingPanel._id, user); }
      catch (syncError) { return NextResponse.json({ success: false, message: `Loading Info approved, but downstream sync failed and is blocked for admin retry: ${syncError.message}` }, { status: 503 }); }
    }

    if (!stageDecision || stageDecision.status !== 'Submitted') await notifyModuleDecision({ user, record: loadingPanel, module: 'Loading Info', reference: loadingPanel.vehicleArrivalNo, action: stageDecision?.status === 'Rejected' ? 'reject' : action, url: `/admin/Loading-Info/${loadingPanel._id}` });
    if ((action === 'approve' || action === 'complete') && (!stageDecision || stageDecision.final)) {
      await notifyConsignmentNoteTeamLoadingInfoReady(user, loadingPanel);
      await notifyModuleCreateUsers({
        user,
        module: 'Purchase Panel',
        panelLabel: 'Purchase Panel',
        reference: loadingPanel.vehicleArrivalNo,
        url: '/admin/Purchase-Panel/create',
      });
    }

    return NextResponse.json({
      success: true,
      message: `Loading panel ${action}d successfully with all updates`,
      data: {
        _id: loadingPanel._id,
        vehicleArrivalNo: loadingPanel.vehicleArrivalNo,
        panelStatus: loadingPanel.panelStatus
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PATCH /loading-panel error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update loading panel"
    }, { status: 500 });
  }
}

export const GET = withBranchAccess(branchHandlerGET);
export const POST = withBranchAccess(branchHandlerPOST);
export const PUT = withBranchAccess(branchHandlerPUT);
export const DELETE = withBranchAccess(branchHandlerDELETE);
export const PATCH = withBranchAccess(branchHandlerPATCH);
