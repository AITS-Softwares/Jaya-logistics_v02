import { assertPanelSourceAvailable, withPanelSourceGuard } from '@/lib/panelSourceExclusivity';
import { reconcileOrderCancellations } from '@/lib/reconcileOrderCancellations';
import { panelApprovalStatus } from '@/lib/reapprovalPresentation.mjs';
import { saveNumberedDocument } from '@/lib/saveNumberedDocument';



// import { NextResponse } from "next/server";
// import connectDb from "@/lib/db";
// import PricingPanel from "./PricingPanel";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import { getNextPricingSerialNumber } from "./PricingCounter";
// import mongoose from 'mongoose';

// // ── PERMISSION FUNCTIONS ──

// function isAuthorized(user) {
//   if (!user) return false;

//   // Company admins have full access
//   if (user.type === "company") return true;

//   // Admin role has full access
//   if (user.roles && user.roles.includes("Admin")) return true;

//   // Check module-based permissions for "Pricing Panel"
//   const modules = user.modules || {};
//   const moduleData = modules["Pricing Panel"];

//   if (!moduleData || !moduleData.selected) return false;

//   return true;
// }

// function hasPermission(user, action) {
//   if (!user) return false;
//   if (user.type === "company") return true;
//   if (user.roles && user.roles.includes("Admin")) return true;

//   const modules = user.modules || {};
//   const moduleData = modules["Pricing Panel"];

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
//         error: "Access denied. You don't have permission to access Pricing Panel.", 
//         status: 403 
//       };
//     }

//     if (requiredAction && !hasPermission(user, requiredAction)) {
//       return { 
//         error: `Permission denied: ${requiredAction} action not allowed for Pricing Panel.`, 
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

// function isValidObjectId(id) {
//   return id && mongoose.Types.ObjectId.isValid(id);
// }

// function formatDateDDMMYYYY(date) {
//   if (!date) return '';
//   const d = new Date(date);
//   if (isNaN(d.getTime())) return '';

//   const day = String(d.getDate()).padStart(2, '0');
//   const month = String(d.getMonth() + 1).padStart(2, '0');
//   const year = d.getFullYear();

//   return `${day}/${month}/${year}`;
// }

// /* ========================================
//    GET /api/pricing-panel - Requires 'view' permission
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
//     const format = url.searchParams.get("format");
//     const search = url.searchParams.get("search");
//     const pricingStatus = url.searchParams.get("pricingStatus");
//     const approvalStatus = url.searchParams.get("approvalStatus");
//     const fromDate = url.searchParams.get("fromDate");
//     const toDate = url.searchParams.get("toDate");

//     // ============ CASE 1: GET SINGLE PRICING PANEL BY ID ============
//     if (id) {
//       console.log(`📄 Fetching pricing panel by ID: ${id}`);

//       if (!isValidObjectId(id)) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Invalid pricing panel ID format" 
//         }, { status: 400 });
//       }

//       const pricingPanel = await PricingPanel.findOne({
//         _id: id,
//         companyId: user.companyId
//       }).lean();

//       if (!pricingPanel) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Pricing panel not found" 
//         }, { status: 404 });
//       }

//       return NextResponse.json({ 
//         success: true, 
//         data: pricingPanel 
//       }, { status: 200 });
//     }

//     // ============ CASE 2: TABLE FORMAT FOR REPORT ============
//     if (format === 'table') {
//       console.log("📋 Fetching pricing panels for table report");

//       let query = { 
//         companyId: user.companyId,
//         status: 'Active'
//       };

//       // Apply search filter
//       if (search) {
//         query.$or = [
//           { pricingSerialNo: { $regex: search, $options: 'i' } },
//           { partyName: { $regex: search, $options: 'i' } },
//           { branchName: { $regex: search, $options: 'i' } }
//         ];
//       }

//       // Apply approval status filter
//       if (approvalStatus) {
//         query['rateApproval.approvalStatus'] = approvalStatus;
//       }

//       // Apply date range filters
//       if (fromDate) {
//         query.date = { $gte: new Date(fromDate) };
//       }
//       if (toDate) {
//         const endDate = new Date(toDate);
//         endDate.setHours(23, 59, 59, 999);
//         query.date = { ...query.date, $lte: endDate };
//       }

//       const pricingPanels = await PricingPanel.find(query)
//         .sort({ date: -1, createdAt: -1 })
//         .lean();

//       console.log(`Found ${pricingPanels.length} pricing panels`);

//       const tableData = [];

//       for (const panel of pricingPanels) {
//         const formattedDate = panel.date ? formatDateDDMMYYYY(panel.date) : '';

//         if (panel.orders && panel.orders.length > 0) {
//           for (const order of panel.orders) {
//             const reportRow = panel.reportRows?.find(r => r.order === order.orderNo);

//             let vnnNumber = '-';
//             if (order.vehicleNegotiationId) {
//               try {
//                 const VehicleNegotiation = mongoose.models.VehicleNegotiation;
//                 if (VehicleNegotiation) {
//                   const vn = await VehicleNegotiation.findById(order.vehicleNegotiationId).select('vnnNo').lean();
//                   vnnNumber = vn?.vnnNo || '-';
//                 }
//               } catch (err) {
//                 console.error('Error fetching VNN:', err);
//               }
//             }

//             tableData.push({
//               panelId: panel._id.toString(),
//               date: formattedDate,
//               pricingSerialNo: panel.pricingSerialNo || '',
//               vnn: vnnNumber,
//               orderNo: order.orderNo || '',
//               partyName: order.partyName || panel.partyName || '',
//               plantCode: order.plantName || '',
//               orderType: order.orderType || '',
//               pinCode: order.pinCode || '',
//               taluka: order.talukaName || order.taluka || '-',
//               state: order.stateName || '',
//               district: order.districtName || '',
//               from: order.fromName || '',
//               to: order.toName || '',
//               weight: order.weight || 0,
//               pricing: reportRow?.pricing || panel.reportRows?.[0]?.pricing || 'Pending',
//               approval: panel.rateApproval?.approvalStatus || 'Pending',
//               branchName: panel.branchName || ''
//             });
//           }
//         } else {
//           tableData.push({
//             panelId: panel._id.toString(),
//             date: formattedDate,
//             pricingSerialNo: panel.pricingSerialNo || '',
//             vnn: '-',
//             orderNo: '',
//             partyName: panel.partyName || '',
//             plantCode: '',
//             orderType: '',
//             pinCode: '',
//             taluka: '-',
//             state: '',
//             district: '',
//             from: '',
//             to: '',
//             weight: 0,
//             pricing: panel.reportRows?.[0]?.pricing || 'Pending',
//             approval: panel.rateApproval?.approvalStatus || 'Pending',
//             branchName: panel.branchName || ''
//           });
//         }
//       }

//       return NextResponse.json({
//         success: true,
//         data: tableData,
//         total: tableData.length,
//         message: `Found ${tableData.length} order records`
//       }, { status: 200 });
//     }

//     // ============ CASE 3: GET LIST OF PRICING PANELS ============
//     console.log("📋 Fetching pricing panel list");

//     const pricingPanels = await PricingPanel.find({ 
//       companyId: user.companyId,
//       status: 'Active'
//     })
//     .select('pricingSerialNo date branchName partyName totalWeight totalAmount rateApproval panelStatus isDraft reapprovalState unlockRequest cancellation upstreamPending orders')
//     .sort({ createdAt: -1 })
//     .lean();

//     const formattedPanels = pricingPanels.map(panel => {
//       const vnns = new Set();
//       if (panel.orders && panel.orders.length > 0) {
//         panel.orders.forEach(order => {
//           if (order.vehicleNegotiationId) {
//             vnns.add(order.vehicleNegotiationId.toString().slice(-6));
//           }
//         });
//       }

//       return {
//         _id: panel._id,
//         pricingSerialNo: panel.pricingSerialNo,
//         date: panel.date ? new Date(panel.date).toISOString().split('T')[0] : '',
//         branchName: panel.branchName || 'N/A',
//         partyName: panel.partyName || 'N/A',
//         totalWeight: panel.totalWeight || 0,
//         totalAmount: panel.totalAmount || 0,
//         approvalStatus: panel.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('pricing', panel),
//         vnnCount: vnns.size,
//         vnnList: Array.from(vnns)
//       };
//     });

//     return NextResponse.json({
//       success: true,
//       data: formattedPanels,
//       total: formattedPanels.length
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ GET /pricing-panel error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: "Failed to fetch pricing panels",
//       error: error.message 
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    POST /api/pricing-panel - Requires 'create' permission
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

//     console.log("📝 Creating new pricing panel");

//     // Generate Pricing Serial Number
//     let pricingSerialNo = await getNextPricingSerialNumber(user.companyId);

//     // Check if Pricing Serial Number already exists
//     const existing = await PricingPanel.findOne({ pricingSerialNo, companyId: user.companyId });
//     if (existing) {
//       pricingSerialNo = await getNextPricingSerialNumber(user.companyId);
//     }

//     // Handle branch - it could be an ID string or an object from frontend
//     let branchId = null;
//     let branchName = '';
//     let branchCode = '';

//     if (body.header?.branch) {
//       if (typeof body.header.branch === 'object' && body.header.branch !== null) {
//         branchId = body.header.branch._id || null;
//         branchName = body.header.branch.name || body.header.branchName || '';
//         branchCode = body.header.branch.code || body.header.branchCode || '';
//       } else {
//         branchId = body.header.branch;
//         if (body.branches && Array.isArray(body.branches)) {
//           const branchFromArray = body.branches.find(b => b._id === branchId);
//           if (branchFromArray) {
//             branchName = branchFromArray.name || '';
//             branchCode = branchFromArray.code || '';
//           }
//         }
//       }
//     }

//     // Validate and process orders from the 'orders' array
//     const orders = [];

//     if (body.orders && Array.isArray(body.orders)) {
//       console.log(`Processing ${body.orders.length} orders from frontend`);

//       for (const order of body.orders) {
//         if (!order.orderNo || order.orderNo.trim() === "") {
//           console.log("Skipping empty order row");
//           continue;
//         }

//         // Handle vehicleNegotiationId properly
//         let vehicleNegotiationId = null;
//         if (order.vehicleNegotiationId) {
//           if (typeof order.vehicleNegotiationId === 'object' && order.vehicleNegotiationId !== null) {
//             vehicleNegotiationId = order.vehicleNegotiationId._id || null;
//           } else if (typeof order.vehicleNegotiationId === 'string') {
//             if (isValidObjectId(order.vehicleNegotiationId)) {
//               vehicleNegotiationId = new mongoose.Types.ObjectId(order.vehicleNegotiationId);
//             } else {
//               vehicleNegotiationId = order.vehicleNegotiationId;
//             }
//           }
//         }

//         // Find related data from reference arrays
//         const fromBranch = body.branches?.find(b => b._id === order.from);
//         const toBranch = body.branches?.find(b => b._id === order.to);
//         const plant = body.plants?.find(p => p._id === order.plantCode);
//         const country = body.countries?.find(c => c.code === order.country);
//         const state = body.states?.find(s => s._id === order.stateId);
//         const district = body.districts?.find(d => d._id === order.districtId);
//         const taluka = body.talukas?.find(t => t._id === order.talukaId);

//         orders.push({
//           orderNo: order.orderNo,
//           vehicleNegotiationId: vehicleNegotiationId,
//           partyName: order.partyName || body.header?.partyName || '',
//           customerId: order.customerId || body.header?.customerId || null,
//           customerCode: order.customerCode || '',
//           contactPerson: order.contactPerson || '',
//           plantCode: order.plantCode || null,
//           plantName: order.plantName || (plant ? `${plant.name} (${plant.code})` : ''),
//           plantCodeValue: order.plantCodeValue || '',
//           orderType: order.orderType || 'Sales',
//           pinCode: order.pinCode || '',
//           country: order.country || '',
//           countryName: country?.name || order.countryName || '',
//           state: order.state || '',
//           stateName: state ? state.name : order.stateName || '',
//           stateId: order.stateId || null,
//           district: order.district || '',
//           districtName: district ? district.name : order.districtName || '',
//           districtId: order.districtId || null,
//           taluka: order.taluka || '',
//           talukaName: taluka ? taluka.name : (order.talukaName || order.taluka || ''),
//           talukaId: order.talukaId || null,
//           from: order.from || null,
//           fromName: fromBranch ? fromBranch.name : order.fromName || '',
//           to: order.to || null,
//           toName: toBranch ? toBranch.name : order.toName || '',
//           locationRemark: order.locationRemark || '',
//           locationRate: order.locationRate || '',
//           priceList: order.priceList || '',
//           weight: parseFloat(order.weight) || 0,
//           rate: parseFloat(order.rate) || 0,
//           totalAmount: (parseFloat(order.weight) || 0) * (parseFloat(order.rate) || 0)
//         });
//       }
//     }

//     // Check if we have at least one valid order
//     if (orders.length === 0) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "At least one valid order is required" 
//       }, { status: 400 });
//     }

//     // Calculate totals
//     const totalAmount = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
//     const totalWeight = orders.reduce((sum, order) => sum + (order.weight || 0), 0);

//     // Handle customerId
//     let customerId = null;
//     if (body.header?.customerId) {
//       if (typeof body.header.customerId === 'object' && body.header.customerId !== null && body.header.customerId._id) {
//         customerId = new mongoose.Types.ObjectId(body.header.customerId._id);
//       } else if (typeof body.header.customerId === 'string' && 
//                  body.header.customerId.trim() !== '' && 
//                  mongoose.Types.ObjectId.isValid(body.header.customerId)) {
//         customerId = new mongoose.Types.ObjectId(body.header.customerId);
//       }
//     }

//     // Create pricing report rows
//     const reportRows = orders.map(order => ({
//       date: body.header?.date ? new Date(body.header.date) : new Date(),
//       pricingSerialNo: pricingSerialNo,
//       order: order.orderNo,
//       partyName: order.partyName || '-',
//       plantCode: order.plantName || '-',
//       orderType: order.orderType || 'Sales',
//       pinCode: order.pinCode || '-',
//       taluka: order.talukaName || order.taluka || '-',
//       state: order.stateName || '-',
//       district: order.districtName || '-',
//       from: order.fromName || '-',
//       to: order.toName || '-',
//       weight: order.weight || 0,
//       pricing: 'Pending',
//       approval: body.rateApproval?.approvalStatus || 'Pending'
//     }));

//     // Handle billing charges - convert to appropriate types
//     const cancellationCharges = typeof body.billing?.cancellationCharges === 'number' 
//       ? body.billing.cancellationCharges.toString() 
//       : (body.billing?.cancellationCharges || 'Nil');

//     const loadingCharges = typeof body.billing?.loadingCharges === 'number'
//       ? body.billing.loadingCharges.toString()
//       : (body.billing?.loadingCharges || 'Nil');

//     const otherCharges = typeof body.billing?.otherCharges === 'number'
//       ? body.billing.otherCharges.toString()
//       : (body.billing?.otherCharges || 'Nil');

//     // Create new pricing panel document
//     const newPricingPanel = new PricingPanel({
//       pricingSerialNo,
//       branch: branchId,
//       branchName: branchName || body.header?.branchName || '',
//       branchCode: branchCode || body.header?.branchCode || '',
//       delivery: body.header?.delivery || 'Normal',
//       date: body.header?.date ? new Date(body.header.date) : new Date(),
//       customerId,
//       partyName: body.header?.partyName || '',

//       // Billing Information
//       billingType: body.billing?.billingType || 'Multi - Order',
//       loadingPoints: parseInt(body.billing?.loadingPoints) || 1,
//       dropPoints: parseInt(body.billing?.dropPoints) || 1,
//       collectionCharges: parseFloat(body.billing?.collectionCharges) || 0,
//       cancellationCharges: cancellationCharges,
//       loadingCharges: loadingCharges,
//       otherCharges: otherCharges,

//       // Orders
//       orders: orders,
//       totalWeight,
//       totalAmount,

//       // Rate Approval
//       rateApproval: {
//         approvalType: body.rateApproval?.approvalType || 'Contract Rates',
//         uploadFile: body.rateApproval?.uploadFileName || '',
//         approvalStatus: body.rateApproval?.approvalStatus || 'Pending'
//       },

//       // Report Data
//       reportRows,

//       // Company & User Tracking
//       companyId: user.companyId,
//       createdBy: user.id,
//       panelStatus: 'Draft',
//       status: 'Active'
//     });

//     await newPricingPanel.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: "Pricing panel created successfully",
//       data: {
//         _id: newPricingPanel._id,
//         pricingSerialNo: newPricingPanel.pricingSerialNo
//       }
//     }, { status: 201 });

//   } catch (error) {
//     console.error("❌ POST /pricing-panel error:", error);

//     if (error.code === 11000) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing serial number already exists" 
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
//       message: error.message || "Failed to create pricing panel"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PUT /api/pricing-panel - Requires 'edit' permission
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
//     const { id } = body;

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing panel ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`📝 Updating pricing panel: ${id}`);

//     // Validate ID format
//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid pricing panel ID format" 
//       }, { status: 400 });
//     }

//     // Find the pricing panel
//     const pricingPanel = await PricingPanel.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!pricingPanel) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing panel not found" 
//       }, { status: 404 });
//     }

//     // Update header
//     if (body.header) {
//       pricingPanel.branch = body.header.branch || pricingPanel.branch;
//       pricingPanel.branchName = body.header.branchName || pricingPanel.branchName;
//       pricingPanel.branchCode = body.header.branchCode || pricingPanel.branchCode;
//       pricingPanel.delivery = body.header.delivery || pricingPanel.delivery;
//       pricingPanel.date = body.header.date ? new Date(body.header.date) : pricingPanel.date;
//       pricingPanel.customerId = body.header.customerId || pricingPanel.customerId;
//       pricingPanel.partyName = body.header.partyName || pricingPanel.partyName;
//     }

//     // Update billing
//     if (body.billing) {
//       pricingPanel.billingType = body.billing.billingType || pricingPanel.billingType;
//       pricingPanel.loadingPoints = parseInt(body.billing.loadingPoints) || pricingPanel.loadingPoints;
//       pricingPanel.dropPoints = parseInt(body.billing.dropPoints) || pricingPanel.dropPoints;
//       pricingPanel.collectionCharges = parseFloat(body.billing.collectionCharges) || pricingPanel.collectionCharges;

//       if (body.billing.cancellationCharges !== undefined) {
//         pricingPanel.cancellationCharges = typeof body.billing.cancellationCharges === 'number' 
//           ? body.billing.cancellationCharges.toString() 
//           : body.billing.cancellationCharges;
//       }

//       if (body.billing.loadingCharges !== undefined) {
//         pricingPanel.loadingCharges = typeof body.billing.loadingCharges === 'number' 
//           ? body.billing.loadingCharges.toString() 
//           : body.billing.loadingCharges;
//       }

//       if (body.billing.otherCharges !== undefined) {
//         pricingPanel.otherCharges = typeof body.billing.otherCharges === 'number' 
//           ? body.billing.otherCharges.toString() 
//           : body.billing.otherCharges;
//       }
//     }

//     // Update orders with complete fields
//     if (body.orders) {
//       const processedOrders = body.orders.map(order => ({
//         _id: order._id && isValidObjectId(order._id) 
//           ? new mongoose.Types.ObjectId(order._id) 
//           : new mongoose.Types.ObjectId(),
//         orderNo: order.orderNo || '',
//         vehicleNegotiationId: order.vehicleNegotiationId || null,
//         partyName: order.partyName || '',
//         customerId: order.customerId || null,
//         customerCode: order.customerCode || '',
//         contactPerson: order.contactPerson || '',
//         plantCode: order.plantCode || null,
//         plantName: order.plantName || '',
//         plantCodeValue: order.plantCodeValue || '',
//         orderType: order.orderType || 'Sales',
//         pinCode: order.pinCode || '',
//         country: order.country || '',
//         countryName: order.countryName || '',
//         state: order.state || '',
//         stateName: order.stateName || '',
//         stateId: order.stateId || null,
//         district: order.district || '',
//         districtName: order.districtName || '',
//         districtId: order.districtId || null,
//         taluka: order.taluka || '',
//         talukaName: order.talukaName || order.taluka || '',
//         talukaId: order.talukaId || null,
//         from: order.from || null,
//         fromName: order.fromName || '',
//         to: order.to || null,
//         toName: order.toName || '',
//         locationRate: order.locationRate || '',
//         priceList: order.priceList || '',
//         weight: parseFloat(order.weight) || 0,
//         rate: parseFloat(order.rate) || 0,
//         totalAmount: (parseFloat(order.weight) || 0) * (parseFloat(order.rate) || 0)
//       }));

//       pricingPanel.orders = processedOrders;
//       pricingPanel.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
//       pricingPanel.totalAmount = processedOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
//     }

//     // Update rate approval
//     if (body.rateApproval) {
//       pricingPanel.rateApproval = {
//         approvalType: body.rateApproval.approvalType || pricingPanel.rateApproval?.approvalType || 'Contract Rates',
//         uploadFile: body.rateApproval.uploadFile || pricingPanel.rateApproval?.uploadFile || '',
//         approvalStatus: body.rateApproval.approvalStatus || pricingPanel.rateApproval?.approvalStatus || 'Pending'
//       };
//     }

//     // Save the updated pricing panel (this will trigger pre-save hooks)
//     await pricingPanel.save();

//     console.log(`✅ Pricing panel updated successfully: ${id}`);

//     return NextResponse.json({ 
//       success: true, 
//       message: "Pricing panel updated successfully",
//       data: {
//         _id: pricingPanel._id,
//         pricingSerialNo: pricingPanel.pricingSerialNo
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PUT /pricing-panel error:", error);

//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return NextResponse.json({ 
//         success: false, 
//         message: messages.join(', ') 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update pricing panel"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    DELETE /api/pricing-panel - Requires 'delete' permission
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

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing panel ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`🗑️ Deleting pricing panel: ${id}`);

//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid pricing panel ID format" 
//       }, { status: 400 });
//     }

//     const pricingPanel = await PricingPanel.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!pricingPanel) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing panel not found" 
//       }, { status: 404 });
//     }

//     const result = await PricingPanel.deleteOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (result.deletedCount === 0) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Failed to delete pricing panel" 
//       }, { status: 500 });
//     }

//     console.log(`✅ Pricing panel deleted successfully: ${id}`);

//     return NextResponse.json({ 
//       success: true, 
//       message: "Pricing panel deleted successfully" 
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ DELETE /pricing-panel error:", error);

//     if (error.name === 'CastError') {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid pricing panel ID format" 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to delete pricing panel"
//     }, { status: 500 });
//   }
// }
// /* ========================================
//    PATCH /api/pricing-panel - Requires 'approve' permission
//    Handles: approve, reject, complete, update-approval, approve-with-update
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
//     const { id, action, approvalData } = body;

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing panel ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`📝 Updating pricing panel: ${id} - Action: ${action}`);

//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid pricing panel ID format" 
//       }, { status: 400 });
//     }

//     const pricingPanel = await PricingPanel.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!pricingPanel) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Pricing panel not found" 
//       }, { status: 404 });
//     }

//     // Handle different actions
//     switch(action) {
//       case 'approve':
//         // Simple approve - only update status
//         pricingPanel.rateApproval.approvalStatus = 'Approved';
//         pricingPanel.panelStatus = 'Approved';
//         break;

//       case 'reject':
//         // Simple reject - only update status
//         pricingPanel.rateApproval.approvalStatus = 'Rejected';
//         pricingPanel.panelStatus = 'Rejected';
//         break;

//       case 'complete':
//         // Complete - update status and report rows
//         pricingPanel.rateApproval.approvalStatus = 'Completed';
//         pricingPanel.panelStatus = 'Completed';
//         // Update report rows pricing status
//         if (pricingPanel.reportRows) {
//           pricingPanel.reportRows.forEach(row => {
//             row.pricing = 'Completed';
//           });
//         }
//         break;

//       case 'update-approval':
//         // Update approval details without changing status
//         if (approvalData) {
//           const currentApproval = pricingPanel.rateApproval || {};

//           // Update only the fields that are provided
//           if (approvalData.approvalType !== undefined) {
//             pricingPanel.rateApproval.approvalType = approvalData.approvalType;
//           }
//           if (approvalData.uploadFile !== undefined) {
//             pricingPanel.rateApproval.uploadFile = approvalData.uploadFile;
//           }
//           if (approvalData.remarks !== undefined) {
//             pricingPanel.rateApproval.remarks = approvalData.remarks;
//           }
//           // Keep existing approvalStatus if not changing
//           if (approvalData.approvalStatus !== undefined) {
//             pricingPanel.rateApproval.approvalStatus = approvalData.approvalStatus;
//           }
//         }
//         break;

//       case 'approve-with-update':
//         // Approve AND update approval details
//         if (approvalData) {
//           if (approvalData.approvalType !== undefined) {
//             pricingPanel.rateApproval.approvalType = approvalData.approvalType;
//           }
//           if (approvalData.uploadFile !== undefined) {
//             pricingPanel.rateApproval.uploadFile = approvalData.uploadFile;
//           }
//           if (approvalData.remarks !== undefined) {
//             pricingPanel.rateApproval.remarks = approvalData.remarks;
//           }
//         }
//         // Set status to Approved
//         pricingPanel.rateApproval.approvalStatus = 'Approved';
//         pricingPanel.panelStatus = 'Approved';
//         break;

//       default:
//         return NextResponse.json({ 
//           success: false, 
//           message: "Invalid action. Allowed: approve, reject, complete, update-approval, approve-with-update" 
//         }, { status: 400 });
//     }

//     await pricingPanel.save();

//     // Return appropriate success message
//     let successMessage = `Pricing panel ${action}d successfully`;
//     if (action === 'update-approval') {
//       successMessage = 'Approval details updated successfully';
//     } else if (action === 'approve-with-update') {
//       successMessage = 'Pricing panel approved with updates';
//     }

//     return NextResponse.json({ 
//       success: true, 
//       message: successMessage,
//       data: {
//         _id: pricingPanel._id,
//         pricingSerialNo: pricingPanel.pricingSerialNo,
//         approvalStatus: pricingPanel.rateApproval.approvalStatus,
//         panelStatus: pricingPanel.panelStatus
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PATCH /pricing-panel error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update pricing panel"
//     }, { status: 500 });
//   }
// }

// app/api/pricing-panel/route.js
import { withBranchAccess } from '@/lib/branchAccess';
import { NextResponse } from "next/server";
import { identifierFormatError } from "@/lib/identifierFormats";
import { unlink } from 'fs/promises';
import path from 'path';
import connectDb from "@/lib/db";
import PricingPanel from "./PricingPanel";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { getNextPricingSerialNumber } from "./PricingCounter";
import mongoose from 'mongoose';
import { activeOperatingCompanyId, companyScopeFilter } from "@/lib/companyScope";
import { validateOpenOrderRows } from '@/lib/orderRowStatus';
import { handleModuleDelete } from '@/lib/deletion/handler';
import VehicleNegotiation from '@/app/api/vehicle-negotiation/VehicleNegotiation';
import OrderPanel from '@/app/api/order-panel/OrderPanel';
import LoadingPanel from '@/app/api/loading-panel/LoadingPanel';
import RateMaster from '@/app/api/rate-master/schema';
import Location from '@/app/api/locations/schema';
import Branch from '@/app/api/branches/schema';
import { notifyModuleApprovers, notifyModuleDecision } from '@/lib/workflowNotifications';
import { assertSourcesCurrent, captureSourceDependencies, recordApprovedRevision } from '@/lib/reapprovalService';

// ── PERMISSION FUNCTIONS ──
const PART2_APPROVAL_MODULE = 'Pricing Panel - Part 2 Approval';

function hasPart2ApprovalPermission(user, action) {
  if (!user) return false;
  if (user.type === 'company' || user.roles?.includes('Admin')) return true;

  const moduleData = user.modules?.[PART2_APPROVAL_MODULE];
  if (!moduleData?.selected) return false;
  // Match the permission UI: a selected module has view access unless view was
  // explicitly disabled, while approve always requires an explicit grant.
  if (action === 'view') return moduleData.permissions?.view !== false;
  return moduleData.permissions?.[action] === true;
}

function isAuthorized(user) {
  if (!user) return false;

  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  return !!modules["Pricing Panel"]?.selected || !!modules[PART2_APPROVAL_MODULE]?.selected;
}

function hasPermission(user, action) {
  if (!user) return false;
  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  const moduleData = modules["Pricing Panel"];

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
        error: "Access denied. You don't have permission to access Pricing Panel.",
        status: 403
      };
    }

    if (requiredAction && !hasPermission(user, requiredAction)) {
      return {
        error: `Permission denied: ${requiredAction} action not allowed for Pricing Panel.`,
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

function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

function approvalRevision(panel) {
  return Math.max(1, Number(panel.rateApproval?.approvalRevision) || 1);
}

function addApprovalHistory(panel, { revision = approvalRevision(panel), action, user, remarks = '' }) {
  if (!panel.rateApproval.approvalHistory) panel.rateApproval.approvalHistory = [];
  panel.rateApproval.approvalHistory.push({
    revision,
    action,
    userId: user?.id || null,
    remarks,
    createdAt: new Date(),
  });
}

async function resolvePricingBranch(user, value) {
  const branchValue = typeof value === 'object' && value !== null
    ? value._id || value.id || value.value || value.code || value.name
    : value;
  if (!branchValue) return null;

  const scope = { companyId: user.companyId, isActive: { $ne: false } };
  const query = isValidObjectId(String(branchValue))
    ? { ...scope, _id: branchValue }
    : { ...scope, $or: [{ code: String(branchValue) }, { name: String(branchValue) }] };

  return Branch.findOne(query, { _id: 1, name: 1, code: 1 }).lean();
}

async function removeReplacedApprovalFile(relativePath) {
  if (typeof relativePath !== 'string' || !relativePath.startsWith('/uploads/pricing-approval/')) return;
  const filename = path.basename(relativePath);
  const locations = [
    path.join(process.cwd(), 'public', 'uploads', 'pricing-approval', filename),
    path.join(process.cwd(), 'uploads', 'pricing-approval', filename),
  ];
  await Promise.all(locations.map(async (filePath) => {
    try {
      await unlink(filePath);
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
  }));
}

function formatDateDDMMYYYY(date) {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

// The list's "Status" column describes the Part 1 workflow. The separate
// "Approval Status" column always mirrors rateApproval.approvalStatus.
function pricingListStatus(panel) {
  const approvalStatus = panel.rateApproval?.approvalStatus;
  const workflowPhase = panel.rateApproval?.workflowPhase;

  if (panel.panelStatus === 'Completed' || approvalStatus === 'Completed') return 'Completed';
  if (approvalStatus === 'Rejected') return 'Rejected';
  if (panel.panelStatus === 'Approved' || approvalStatus === 'Approved' || ['approved', 'locked'].includes(workflowPhase)) return 'Approved';
  if (panel.panelStatus === 'Submitted' || workflowPhase === 'part2') return 'Pending Approval';
  return 'Draft';
}

/* ========================================
   GET /api/pricing-panel - List requires 'view'; a specific panel supports its section roles
======================================== */
async function branchHandlerGET(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req);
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
    const format = url.searchParams.get("format");
    const search = url.searchParams.get("search");
    const pricingStatus = url.searchParams.get("pricingStatus");
    const approvalStatus = url.searchParams.get("approvalStatus");
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");

    if (id) {
      if (!['view', 'create', 'edit', 'approve'].some((action) => hasPermission(user, action)) &&
        !['view', 'approve'].some((action) => hasPart2ApprovalPermission(user, action))) {
        return NextResponse.json({
          success: false,
          message: 'Permission denied: no Pricing Panel role can view this record.'
        }, { status: 403 });
      }
      console.log(`📄 Fetching pricing panel by ID: ${id}`);

      if (!isValidObjectId(id)) {
        return NextResponse.json({
          success: false,
          message: "Invalid pricing panel ID format"
        }, { status: 400 });
      }

      const pricingPanel = await PricingPanel.findOne(companyScopeFilter(user, { _id: id })).lean();

      if (!pricingPanel) {
        return NextResponse.json({
          success: false,
          message: "Pricing panel not found"
        }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        data: pricingPanel,
        capabilities: {
          canAmendPart1: hasPermission(user, 'edit'),
          canAmendPart2: hasPart2ApprovalPermission(user, 'approve'),
          canApprovePart2: hasPart2ApprovalPermission(user, 'approve')
        }
      }, { status: 200 });
    }

    const hasPricingView = hasPermission(user, 'view');
    const hasPart2View = hasPart2ApprovalPermission(user, 'view') || hasPart2ApprovalPermission(user, 'approve');
    if (!hasPricingView && !hasPart2View) {
      return NextResponse.json({
        success: false,
        message: 'Permission denied: view action not allowed for Pricing Panel.'
      }, { status: 403 });
    }

    if (format === 'table') {
      console.log("📋 Fetching pricing panels for table report");

      let query = { status: 'Active' };
      // A Part 2 approver is deliberately limited to records that are actually
      // awaiting Part 2 approval; this permission does not expose all pricing data.
      if (!hasPricingView) query['rateApproval.workflowPhase'] = 'part2';

      if (search) {
        query.$or = [
          { pricingSerialNo: { $regex: search, $options: 'i' } },
          { partyName: { $regex: search, $options: 'i' } },
          { branchName: { $regex: search, $options: 'i' } },
          { subCompanyName: { $regex: search, $options: 'i' } },
          { subCompanyCode: { $regex: search, $options: 'i' } }
        ];
      }

      if (approvalStatus) {
        query['rateApproval.approvalStatus'] = approvalStatus;
      }

      if (fromDate) {
        query.date = { $gte: new Date(fromDate) };
      }
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        query.date = { ...query.date, $lte: endDate };
      }

      const pricingPanels = await PricingPanel.find(companyScopeFilter(user, query))
        .sort({ date: -1, createdAt: -1 })
        .lean();

      // Reconcile cancellations that happened before the pending-charge flag
      // was introduced. A charge is pending only when the cancelled order row
      // is present in Loading Info and the Pricing Panel row is still blank.
      const cancelledOrderPanels = await OrderPanel.find(companyScopeFilter(user, { 'plantRows.status': 'Cancelled' }))
        .select('orderPanelNo plantRows._id plantRows.status')
        .lean();
      const cancelledRowsByOrderNo = new Map();
      for (const sourcePanel of cancelledOrderPanels) {
        const rows = (sourcePanel.plantRows || []).filter((row) => row.status === 'Cancelled');
        if (rows.length) cancelledRowsByOrderNo.set(sourcePanel.orderPanelNo, rows);
      }
      const loadingPanelsForCancelledOrders = cancelledRowsByOrderNo.size
        ? await LoadingPanel.find(companyScopeFilter(user, { 'orderRows.orderNo': { $in: [...cancelledRowsByOrderNo.keys()] } }))
          .select('orderRows.orderNo orderRows.orderPanelId orderRows.orderRowId')
          .lean()
        : [];
      const cancelledRowsWithLoadingInfo = new Set();
      const cancelledOrderNumbersWithLoadingInfo = new Set();
      for (const loadingPanel of loadingPanelsForCancelledOrders) {
        for (const loadingRow of loadingPanel.orderRows || []) {
          const candidates = cancelledRowsByOrderNo.get(loadingRow.orderNo) || [];
          const matched = candidates.filter((row) => String(row._id) === String(loadingRow.orderRowId || ''));
          const linkedCancelledRows = matched.length ? matched : candidates.length === 1 ? candidates : [];
          for (const row of linkedCancelledRows) {
            cancelledRowsWithLoadingInfo.add(`${loadingRow.orderNo}:${String(row._id)}`);
            cancelledOrderNumbersWithLoadingInfo.add(loadingRow.orderNo);
          }
        }
      }

      console.log(`Found ${pricingPanels.length} pricing panels`);

      const tableData = [];

      for (const panel of pricingPanels) {
        const formattedDate = panel.date ? formatDateDDMMYYYY(panel.date) : '';
        const pricing = pricingListStatus(panel);
        // The list is grouped by panel in the UI. Calculate its weight once
        // from all saved order rows so old records with a stale/missing stored
        // total also display the correct total.
        const calculatedTotalWeight = (panel.orders || []).reduce(
          (sum, order) => sum + (Number(order.weight) || 0),
          0
        );
        const panelTotalWeight = calculatedTotalWeight || Number(panel.totalWeight || 0);

        if (panel.orders && panel.orders.length > 0) {
          for (const order of panel.orders) {
            const cancellationChargeEntered = String(order.cancellationCharges || '').trim() !== '' && String(order.cancellationCharges || '').trim().toLowerCase() !== 'nil';
            const cancellationChargeRequired = !cancellationChargeEntered && (
              !!order.cancellationChargeRequired || cancelledRowsWithLoadingInfo.has(`${order.orderNo}:${String(order.orderRowId || '')}`) ||
              ([...cancelledRowsWithLoadingInfo].some((key) => key.startsWith(`${order.orderNo}:`)) && !order.orderRowId)
            );
            const orderCancelled = !!order.cancellationChargeRequired || cancelledOrderNumbersWithLoadingInfo.has(order.orderNo);
            let vnnNumber = '-';
            if (order.vehicleNegotiationId) {
              try {
                const VehicleNegotiation = mongoose.models.VehicleNegotiation;
                if (VehicleNegotiation) {
                  const vn = await VehicleNegotiation.findById(order.vehicleNegotiationId).select('vnnNo').lean();
                  vnnNumber = vn?.vnnNo || '-';
                }
              } catch (err) {
                console.error('Error fetching VNN:', err);
              }
            }

            tableData.push({
              panelId: panel._id.toString(),
              date: formattedDate,
              pricingSerialNo: panel.pricingSerialNo || '',
              vnn: vnnNumber,
              orderNo: order.orderNo || '',
              partyName: order.partyName || panel.partyName || '',
              // Preserve the plant ID/code; plantName is display-only and must
              // never overwrite the value later reused by downstream forms.
              plantCode: order.plantCode || '',
              plantCodeValue: order.plantCodeValue || '',
              plantName: order.plantName || '',
              orderType: order.orderType || '',
              pinCode: order.pinCode || '',
              taluka: order.talukaName || order.taluka || '-',
              state: order.stateName || '',
              district: order.districtName || '',
              from: order.fromName || '',
              to: order.toName || '', locationRemark: order?.locationRemark || '',
              weight: order.weight || 0,
              cancellationChargeRequired,
              orderCancelled,
              totalWeight: panelTotalWeight,
              pricing,
              approval: panel.rateApproval?.approvalStatus || 'Pending',
              branchName: panel.branchName || '',
              branchCode: panel.branchCode || '',
              subCompanyName: order.subCompanyName || panel.subCompanyName || '',
              subCompanyCode: order.subCompanyCode || panel.subCompanyCode || ''
            });
          }
        } else {
          tableData.push({
            panelId: panel._id.toString(),
            date: formattedDate,
            pricingSerialNo: panel.pricingSerialNo || '',
            vnn: '-',
            orderNo: '',
            partyName: panel.partyName || '',
            plantCode: '',
            orderType: '',
            pinCode: '',
            taluka: '-',
            state: '',
            district: '',
            from: '',
            to: '',
            weight: 0,
            totalWeight: panelTotalWeight,
            pricing,
            approval: panel.rateApproval?.approvalStatus || 'Pending',
            branchName: panel.branchName || '',
            branchCode: panel.branchCode || '',
            subCompanyName: panel.subCompanyName || '',
            subCompanyCode: panel.subCompanyCode || ''
          });
        }
      }

      const filteredTableData = pricingStatus
        ? tableData.filter((row) => row.pricing === pricingStatus)
        : tableData;

      return NextResponse.json({
        success: true,
        data: filteredTableData,
        total: filteredTableData.length,
        message: `Found ${filteredTableData.length} order records`
      }, { status: 200 });
    }

    console.log("📋 Fetching pricing panel list");

    const listQuery = { status: 'Active' };
    if (!hasPricingView) listQuery['rateApproval.workflowPhase'] = 'part2';
    const pricingPanels = await PricingPanel.find(companyScopeFilter(user, listQuery))
      .select('pricingSerialNo date branchName partyName subCompanyName subCompanyCode totalWeight totalAmount rateApproval panelStatus isDraft reapprovalState unlockRequest cancellation upstreamPending orders')
      .sort({ createdAt: -1 })
      .lean();

    const formattedPanels = pricingPanels.map(panel => {
      const vnns = new Set();
      if (panel.orders && panel.orders.length > 0) {
        panel.orders.forEach(order => {
          if (order.vehicleNegotiationId) {
            vnns.add(order.vehicleNegotiationId.toString().slice(-6));
          }
        });
      }

      return {
        _id: panel._id,
        pricingSerialNo: panel.pricingSerialNo,
        date: panel.date ? new Date(panel.date).toISOString().split('T')[0] : '',
        branchName: panel.branchName || 'N/A',
        partyName: panel.partyName || 'N/A',
        subCompanyName: panel.subCompanyName || '',
        subCompanyCode: panel.subCompanyCode || '',
        totalWeight: panel.totalWeight || 0,
        totalAmount: panel.totalAmount || 0,
        approvalStatus: panel.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('pricing', panel),
        vnnCount: vnns.size,
        vnnList: Array.from(vnns)
      };
    });

    return NextResponse.json({
      success: true,
      data: formattedPanels,
      total: formattedPanels.length
    }, { status: 200 });

  } catch (error) {
    console.error("❌ GET /pricing-panel error:", error);
    return NextResponse.json({
      success: false,
      message: "Failed to fetch pricing panels",
      error: error.message
    }, { status: 500 });
  }
}

/* ========================================
   POST /api/pricing-panel - Requires 'create' permission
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
    const blockedRow = await validateOpenOrderRows(user, body.orders || []);
    if (blockedRow) return NextResponse.json({ success: false, message: blockedRow }, { status: 409 });

    const vnnIds = [...new Set((body.orders || []).map((order) => {
      const value = order?.vehicleNegotiationId;
      return typeof value === 'object' ? value?._id?.toString() : value?.toString();
    }).filter((id) => isValidObjectId(id)))];
    if (vnnIds.length) {
      const approvedCount = await VehicleNegotiation.countDocuments(companyScopeFilter(user, {
        _id: { $in: vnnIds },
        panelStatus: { $ne: 'Draft' },
        reapprovalState: { $in: [null, 'none'] },
        'approval.part3Status': 'Approved',
        'approval.vehicleNo': { $exists: true, $ne: '' },
        'approval.mobile': { $exists: true, $ne: '' },
        'approval.purchaseType': { $exists: true, $ne: '' },
        'approval.paymentTerms': { $exists: true, $ne: '' },
      }));
      if (approvedCount !== vnnIds.length) {
        return NextResponse.json({ success: false, message: 'Only Part 3 approved Vehicle Negotiations with completed vehicle placement can be used for Pricing.' }, { status: 409 });
      }
    }

    console.log("📝 Creating new pricing panel");

    // Assigned only inside the document-save transaction below.
    const pricingSerialNo = undefined;

    // Resolve the branch on the server instead of relying on the browser's
    // reference-data array. This guarantees that the saved ID, name and code
    // always describe the same branch.
    let branchId = null;
    let branchName = '';
    let branchCode = '';
    const selectedBranch = await resolvePricingBranch(
      user,
      body.header?.branch || body.header?.branchCode || body.header?.branchName,
    );
    if (!selectedBranch && !isDraftSave) {
      return NextResponse.json({ success: false, message: 'Select an active branch before saving the Pricing Panel.' }, { status: 400 });
    }
    branchId = selectedBranch?._id || null;
    branchName = selectedBranch?.name || '';
    branchCode = selectedBranch?.code || '';

    const subCompanyId = user.activeOperatingCompanyId;
    const subCompanyName = user.activeOperatingCompanyName || '';
    const subCompanyCode = user.activeOperatingCompanyCode || '';

    const requestedTotalWeight = (body.orders || []).reduce((sum, order) => sum + (Number(order?.weight) || 0), 0);

    // Process orders
    const orders = [];

    if (body.orders && Array.isArray(body.orders)) {
      console.log(`Processing ${body.orders.length} orders from frontend`);

      for (const order of body.orders) {
        if (!order.orderNo || order.orderNo.trim() === "") {
          console.log("Skipping empty order row");
          continue;
        }

        let vehicleNegotiationId = null;
        if (order.vehicleNegotiationId) {
          if (typeof order.vehicleNegotiationId === 'object' && order.vehicleNegotiationId !== null) {
            vehicleNegotiationId = order.vehicleNegotiationId._id || null;
          } else if (typeof order.vehicleNegotiationId === 'string') {
            if (isValidObjectId(order.vehicleNegotiationId)) {
              vehicleNegotiationId = new mongoose.Types.ObjectId(order.vehicleNegotiationId);
            } else {
              vehicleNegotiationId = order.vehicleNegotiationId;
            }
          }
        }

        const fromBranch = body.branches?.find(b => b._id === order.from);
        const toBranch = body.branches?.find(b => b._id === order.to);
        const plant = body.plants?.find(p => p._id === order.plantCode);
        const country = body.countries?.find(c => c.code === order.country);
        const state = body.states?.find(s => s._id === order.stateId);
        const district = body.districts?.find(d => d._id === order.districtId);
        const taluka = body.talukas?.find(t => t._id === order.talukaId);

        // Get sub-company from order or fallback to header
        let orderSubCompanyId = null;
        let orderSubCompanyName = '';
        let orderSubCompanyCode = '';

        orderSubCompanyId = subCompanyId;
        orderSubCompanyName = subCompanyName;
        orderSubCompanyCode = subCompanyCode;
        const resolvedRate = await resolvePricingRate(user, order, requestedTotalWeight);

        orders.push({
          orderNo: order.orderNo,
          orderRowId: order.orderRowId || order.originalRowId || order._id || '',
          vehicleNegotiationId: vehicleNegotiationId,
          vnnNumber: order.vnnNumber || '',
          partyName: order.partyName || body.header?.partyName || '',
          customerId: order.customerId || body.header?.customerId || null,
          customerCode: order.customerCode || '',
          contactPerson: order.contactPerson || '',
          plantCode: order.plantCode || null,
          plantName: order.plantName || (plant ? `${plant.name} (${plant.code})` : ''),
          plantCodeValue: order.plantCodeValue || '',
          orderType: order.orderType || 'Sales',
          pinCode: order.pinCode || '',
          country: order.country || '',
          countryName: country?.name || order.countryName || '',
          state: order.state || '',
          stateName: state ? state.name : order.stateName || '',
          stateId: order.stateId || null,
          district: order.district || '',
          districtName: district ? district.name : order.districtName || '',
          districtId: order.districtId || null,
          taluka: order.taluka || '',
          talukaName: taluka ? taluka.name : (order.talukaName || order.taluka || ''),
          talukaId: order.talukaId || null,
          from: order.from || null,
          fromName: fromBranch ? fromBranch.name : order.fromName || '',
          fromState: order.fromState || '',
          to: order.to || null,
          toName: toBranch ? toBranch.name : order.toName || '',
          locationRemark: order.locationRemark || '',
          locationRate: resolvedRate.locationName || order.locationRate || '',
          locationRateId: resolvedRate.locationRateId,
          locationId: resolvedRate.locationId,
          priceList: resolvedRate.priceList,
          priceListId: resolvedRate.priceListId,
          rateCalculationMode: resolvedRate.rateCalculationMode,
          weight: parseFloat(order.weight) || 0,
          rate: resolvedRate.rate,
          totalAmount: (parseFloat(order.weight) || 0) * resolvedRate.rate,
          subCompanyId: orderSubCompanyId,
          subCompanyName: orderSubCompanyName,
          subCompanyCode: orderSubCompanyCode,
          localStatus: order.localStatus || 'unknown',
          localStatusLabel: order.localStatusLabel || 'Unknown'
        });
      }
    }

    if (orders.length === 0) {
      return NextResponse.json({
        success: false,
        message: "At least one valid order is required"
      }, { status: 400 });
    }

    const totalAmount = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    const totalWeight = orders.reduce((sum, order) => sum + (order.weight || 0), 0);

    let customerId = null;
    if (body.header?.customerId) {
      if (typeof body.header.customerId === 'object' && body.header.customerId !== null && body.header.customerId._id) {
        customerId = new mongoose.Types.ObjectId(body.header.customerId._id);
      } else if (typeof body.header.customerId === 'string' &&
        body.header.customerId.trim() !== '' &&
        mongoose.Types.ObjectId.isValid(body.header.customerId)) {
        customerId = new mongoose.Types.ObjectId(body.header.customerId);
      }
    }

    const reportRows = orders.map(order => ({
      date: body.header?.date ? new Date(body.header.date) : new Date(),
      pricingSerialNo: pricingSerialNo,
      order: order.orderNo,
      partyName: order.partyName || '-',
      plantCode: order.plantName || '-',
      orderType: order.orderType || 'Sales',
      pinCode: order.pinCode || '-',
      taluka: order.talukaName || order.taluka || '-',
      state: order.stateName || '-',
      district: order.districtName || '-',
      from: order.fromName || '-',
      to: order.toName || '-', locationRemark: order?.locationRemark || '',
      weight: order.weight || 0,
      pricing: 'Pending',
      approval: body.rateApproval?.approvalStatus || 'Pending',
      subCompanyName: order.subCompanyName || subCompanyName || '',
      subCompanyCode: order.subCompanyCode || subCompanyCode || ''
    }));

    const cancellationCharges = typeof body.billing?.cancellationCharges === 'number'
      ? body.billing.cancellationCharges.toString()
      : (body.billing?.cancellationCharges || 'Nil');

    const loadingCharges = typeof body.billing?.loadingCharges === 'number'
      ? body.billing.loadingCharges.toString()
      : (body.billing?.loadingCharges || 'Nil');

    const otherCharges = typeof body.billing?.otherCharges === 'number'
      ? body.billing.otherCharges.toString()
      : (body.billing?.otherCharges || 'Nil');

    let newPricingPanel = new PricingPanel({
      pricingSerialNo,
      branch: branchId,
      branchName: branchName || body.header?.branchName || '',
      branchCode: branchCode || body.header?.branchCode || '',
      // ✅ ADD SUB-COMPANY TO HEADER
      subCompanyId: subCompanyId,
      subCompanyName: subCompanyName || body.header?.subCompanyName || '',
      subCompanyCode: subCompanyCode || body.header?.subCompanyCode || '',
      delivery: body.header?.delivery || 'Normal',
      date: body.header?.date ? new Date(body.header.date) : new Date(),
      customerId,
      partyName: body.header?.partyName || '',

      billingType: body.billing?.billingType || 'Multi - Order',
      loadingPoints: parseInt(body.billing?.loadingPoints) || 1,
      dropPoints: parseInt(body.billing?.dropPoints) || 1,
      collectionCharges: parseFloat(body.billing?.collectionCharges) || 0,
      cancellationCharges: cancellationCharges,
      loadingCharges: loadingCharges,
      otherCharges: otherCharges,

      orders: orders,
      totalWeight,
      totalAmount,

      rateApproval: {
        approvalType: body.rateApproval?.approvalType || 'Contract Rates',
        uploadFile: body.rateApproval?.uploadFileName || '',
        uploadFilePath: body.rateApproval?.uploadFilePath || '',
        uploadStoredName: body.rateApproval?.uploadStoredName || '',
        uploadFileSize: Number(body.rateApproval?.uploadFileSize) || 0,
        uploadMimeType: body.rateApproval?.uploadMimeType || '',
        remarks: body.rateApproval?.remarks || '',
        approvalStatus: 'Pending',
        workflowPhase: 'part1',
        approvalRevision: 1,
        submittedRevision: 0,
        approvedRevision: 0,
        approvalHistory: [],
      },

      reportRows,

      companyId: user.companyId,
      createdBy: user.id,
      panelStatus: 'Draft',
      isDraft: isDraftSave,
      status: 'Active'
    });

    newPricingPanel = await saveNumberedDocument(newPricingPanel, async session => {
      await assertPanelSourceAvailable(user, 'pricing', newPricingPanel, session);
      return getNextPricingSerialNumber(user.companyId, user.activeOperatingCompanyId, user.activeOperatingCompanyCode, session);
    }, ["pricingSerialNo", "header.pricingSerialNo"], { validateBeforeSave: !isDraftSave });
    await captureSourceDependencies('pricing', newPricingPanel, user.companyId);

    return NextResponse.json({
      success: true,
      message: "Pricing panel created successfully",
      data: {
        _id: newPricingPanel._id,
        pricingSerialNo: newPricingPanel.pricingSerialNo
      }
    }, { status: 201 });

  } catch (error) {
    console.error("❌ POST /pricing-panel error:", error);

    if (error.code === 11000) {
      return NextResponse.json({
        success: false,
        message: "Pricing serial number already exists"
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
      message: error.message || "Failed to create pricing panel"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   PUT /api/pricing-panel - Requires 'edit' permission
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
    const { id } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Pricing panel ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating pricing panel: ${id}`);

    if (!isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid pricing panel ID format"
      }, { status: 400 });
    }

    const pricingPanel = await PricingPanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!pricingPanel) {
      return NextResponse.json({
        success: false,
        message: "Pricing panel not found"
      }, { status: 404 });
    }

    const sourceBeforeEdit = pricingPanel.toObject({ depopulate: true });
    if (pricingPanel.upstreamPending?.length || pricingPanel.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This Pricing Panel is blocked while an upstream correction is in progress.' }, { status: 409 });
    }
    if (['Approved', 'Completed'].includes(pricingPanel.rateApproval?.approvalStatus || pricingPanel.panelStatus) && pricingPanel.reapprovalState !== 'unlocked') {
      return NextResponse.json({ success: false, message: 'Approved Pricing Panels are locked. An admin must unlock this record before editing.' }, { status: 409 });
    }
    if (pricingPanel.reapprovalState === 'pendingApproval' || pricingPanel.reapprovalState === 'syncFailed') {
      return NextResponse.json({ success: false, message: 'This Pricing Panel is awaiting approval or admin sync recovery.' }, { status: 409 });
    }

    const saveMode = body.saveMode;
    const isReapprovalEdit = ['unlocked', 'pendingReapproval'].includes(pricingPanel.reapprovalState);
    const wasDraft = !!pricingPanel.isDraft || pricingPanel.panelStatus === 'Draft';
    if ((saveMode === 'draft' || saveMode === 'submit') && !wasDraft && !isReapprovalEdit) {
      return NextResponse.json({ success: false, message: "Only a draft can be saved as draft or submitted" }, { status: 400 });
    }
    if (!saveMode && wasDraft) {
      return NextResponse.json({ success: false, message: "Submit this draft for approval first" }, { status: 400 });
    }

    // Part 1 is editable whenever the caller has Pricing Panel edit
    // permission. A save creates a new approval revision instead of freezing
    // the record after an earlier approval.

    // Re-resolve a branch sent by the form so its saved name/code cannot go
    // blank or diverge from the selected branch ID.
    if (body.header) {
      if (body.header.branch) {
        const selectedBranch = await resolvePricingBranch(user, body.header.branch);
        if (!selectedBranch) {
          return NextResponse.json({ success: false, message: 'The selected branch is unavailable for the active company.' }, { status: 400 });
        }
        pricingPanel.branch = selectedBranch._id;
        pricingPanel.branchName = selectedBranch.name || '';
        pricingPanel.branchCode = selectedBranch.code || '';
      }

      pricingPanel.subCompanyId = user.activeOperatingCompanyId;
      pricingPanel.subCompanyName = user.activeOperatingCompanyName || '';
      pricingPanel.subCompanyCode = user.activeOperatingCompanyCode || '';

      pricingPanel.delivery = body.header.delivery || pricingPanel.delivery;
      pricingPanel.date = body.header.date ? new Date(body.header.date) : pricingPanel.date;
      pricingPanel.customerId = body.header.customerId || pricingPanel.customerId;
      pricingPanel.partyName = body.header.partyName || pricingPanel.partyName;
    }

    // Update billing
    if (body.billing) {
      pricingPanel.billingType = body.billing.billingType || pricingPanel.billingType;
      pricingPanel.loadingPoints = parseInt(body.billing.loadingPoints) || pricingPanel.loadingPoints;
      pricingPanel.dropPoints = parseInt(body.billing.dropPoints) || pricingPanel.dropPoints;
      // pricingPanel.collectionCharges = parseFloat(body.billing.collectionCharges) || pricingPanel.collectionCharges;
      if (body.billing.collectionCharges !== undefined && body.billing.collectionCharges !== '') {
        const cc = Number(body.billing.collectionCharges);
        if (!Number.isFinite(cc) || cc < 0) {
          return NextResponse.json(
            { success: false, message: "Collection charges must be a non-negative number" },
            { status: 400 }
          );
        }
        pricingPanel.collectionCharges = cc;
      }


      if (body.billing.cancellationCharges !== undefined) {
        pricingPanel.cancellationCharges = typeof body.billing.cancellationCharges === 'number'
          ? body.billing.cancellationCharges.toString()
          : body.billing.cancellationCharges;
      }

      if (body.billing.loadingCharges !== undefined) {
        pricingPanel.loadingCharges = typeof body.billing.loadingCharges === 'number'
          ? body.billing.loadingCharges.toString()
          : body.billing.loadingCharges;
      }

      if (body.billing.otherCharges !== undefined) {
        pricingPanel.otherCharges = typeof body.billing.otherCharges === 'number'
          ? body.billing.otherCharges.toString()
          : body.billing.otherCharges;
      }
    }

    // Update orders
    if (body.orders) {
      const requestedTotalWeight = body.orders.reduce((sum, order) => sum + (Number(order?.weight) || 0), 0);
      const processedOrders = await Promise.all(body.orders.map(async (order) => {
        const resolvedRate = await resolvePricingRate(user, order, requestedTotalWeight);
        const existingOrder = (pricingPanel.orders || []).find((current) => String(current._id) === String(order._id) || (current.orderNo === order.orderNo && current.orderRowId === (order.orderRowId || order.originalRowId || order._id || '')));
        const cancellationCharges = order.cancellationCharges ?? existingOrder?.cancellationCharges ?? '';
        const chargeEntered = String(cancellationCharges).trim() !== '' && String(cancellationCharges).trim().toLowerCase() !== 'nil';
        return {
          _id: order._id && isValidObjectId(order._id)
            ? new mongoose.Types.ObjectId(order._id)
            : new mongoose.Types.ObjectId(),
          orderNo: order.orderNo || '',
      orderRowId: order.orderRowId || order.originalRowId || order._id || '',
          cancellationCharges,
          cancellationChargeRequired: !!existingOrder?.cancellationChargeRequired && !chargeEntered,
          vehicleNegotiationId: order.vehicleNegotiationId || null,
          vnnNumber: order.vnnNumber || '',
          partyName: order.partyName || '',
          customerId: order.customerId || null,
          customerCode: order.customerCode || '',
          contactPerson: order.contactPerson || '',
          plantCode: order.plantCode || null,
          plantName: order.plantName || '',
          plantCodeValue: order.plantCodeValue || '',
          orderType: order.orderType || 'Sales',
          pinCode: order.pinCode || '',
          country: order.country || '',
          countryName: order.countryName || '',
          state: order.state || '',
          stateName: order.stateName || '',
          stateId: order.stateId || null,
          district: order.district || '',
          districtName: order.districtName || '',
          districtId: order.districtId || null,
          taluka: order.taluka || '',
          talukaName: order.talukaName || order.taluka || '',
          talukaId: order.talukaId || null,
          from: order.from || null,
          fromName: order.fromName || '',
          fromState: order.fromState || '',
          to: order.to || null,
          toName: order.toName || '',
          locationRemark: order.locationRemark || '',
          locationRate: resolvedRate.locationName || order.locationRate || '',
          locationRateId: resolvedRate.locationRateId,
          locationId: resolvedRate.locationId,
          priceList: resolvedRate.priceList,
          priceListId: resolvedRate.priceListId,
          rateCalculationMode: resolvedRate.rateCalculationMode,
          weight: parseFloat(order.weight) || 0,
          rate: resolvedRate.rate,
          totalAmount: (parseFloat(order.weight) || 0) * resolvedRate.rate,
          subCompanyId: user.activeOperatingCompanyId,
          subCompanyName: user.activeOperatingCompanyName || '',
          subCompanyCode: user.activeOperatingCompanyCode || '',
          localStatus: order.localStatus || 'unknown',
          localStatusLabel: order.localStatusLabel || 'Unknown'
        };
      }));

      pricingPanel.orders = processedOrders;
      pricingPanel.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
      pricingPanel.totalAmount = processedOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    }

    // Update rate approval. A replacement gets a fresh filename; delete the
    // old physical file only after the database update has succeeded.
    const previousApprovalPath = pricingPanel.rateApproval?.uploadFilePath || '';
    let replacementApprovalPath = previousApprovalPath;
    if (body.rateApproval) {
      pricingPanel.rateApproval = {
        approvalType: body.rateApproval.approvalType || pricingPanel.rateApproval?.approvalType || 'Contract Rates',
        uploadFile: body.rateApproval.uploadFile || body.rateApproval.uploadFileName || pricingPanel.rateApproval?.uploadFile || '',
        uploadFilePath: body.rateApproval.uploadFilePath || pricingPanel.rateApproval?.uploadFilePath || '',
        uploadStoredName: body.rateApproval.uploadStoredName || pricingPanel.rateApproval?.uploadStoredName || '',
        uploadFileSize: body.rateApproval.uploadFileSize ?? pricingPanel.rateApproval?.uploadFileSize ?? 0,
        uploadMimeType: body.rateApproval.uploadMimeType || pricingPanel.rateApproval?.uploadMimeType || '',
        remarks: pricingPanel.rateApproval?.remarks ?? '',
        approvalStatus: pricingPanel.rateApproval?.approvalStatus || 'Pending',
        workflowPhase: pricingPanel.rateApproval?.workflowPhase || 'part1',
        approvalRevision: approvalRevision(pricingPanel),
        submittedRevision: Number(pricingPanel.rateApproval?.submittedRevision) || 0,
        approvedRevision: Number(pricingPanel.rateApproval?.approvedRevision) || 0,
        approvalHistory: pricingPanel.rateApproval?.approvalHistory || [],
      };
      replacementApprovalPath = pricingPanel.rateApproval.uploadFilePath;
    }

    const nextRevision = approvalRevision(pricingPanel) + 1;
    if (saveMode === 'submit' && (!pricingPanel.branch || !pricingPanel.orders?.length || pricingPanel.orders.some((order) =>
      !order.orderNo || !order.priceList || !order.locationRate || !Number.isFinite(Number(order.rate))))) {
      return NextResponse.json({ success: false, message: 'Save a complete Part 1 with an order, Price List, Location Rate, and valid rate for every row before submitting it.' }, { status: 422 });
    }
    pricingPanel.rateApproval.approvalRevision = nextRevision;
    pricingPanel.rateApproval.approvalStatus = 'Pending';
    if (saveMode === 'submit') {
      pricingPanel.rateApproval.submittedRevision = nextRevision;
      pricingPanel.rateApproval.workflowPhase = 'part2';
      pricingPanel.panelStatus = 'Submitted';
      pricingPanel.isDraft = false;
      addApprovalHistory(pricingPanel, { revision: nextRevision, action: 'submitted', user });
    } else {
      pricingPanel.rateApproval.submittedRevision = 0;
      pricingPanel.rateApproval.workflowPhase = 'part1';
      pricingPanel.panelStatus = 'Draft';
      pricingPanel.isDraft = saveMode === 'draft';
      addApprovalHistory(pricingPanel, {
        revision: nextRevision,
        action: 'changed',
        user,
        remarks: 'Part 1 updated; approval is required for this revision.',
      });
    }

    if (pricingPanel.sourceDependencies?.length) {
      try { await assertSourcesCurrent(pricingPanel, user.companyId); }
      catch (staleError) { return NextResponse.json({ success: false, message: staleError.message }, { status: staleError.status || 409 }); }
    }
    if (isReapprovalEdit) pricingPanel.reapprovalState = saveMode === 'submit' ? 'pendingApproval' : 'unlocked';
    await withPanelSourceGuard(user, 'pricing', pricingPanel, sourceBeforeEdit, session => pricingPanel.save({ validateBeforeSave: saveMode !== 'draft', session }));
    await captureSourceDependencies('pricing', pricingPanel, user.companyId);
    if (saveMode === 'submit') {
      await notifyModuleApprovers({
        user, module: 'Pricing Panel - Part 2 Approval', panelLabel: 'Pricing Panel',
        reference: pricingPanel.pricingSerialNo, url: `/admin/pricing-panel/${pricingPanel._id}`,
      });
    }
    if (replacementApprovalPath && replacementApprovalPath !== previousApprovalPath) {
      try {
        await removeReplacedApprovalFile(previousApprovalPath);
      } catch (error) {
        // The record already points to the new file. Keep the old file rather
        // than failing a successful update; it can be cleaned up safely later.
        console.error('Unable to remove replaced pricing approval file:', error);
      }
    }

    console.log(`✅ Pricing panel updated successfully: ${id}`);

    return NextResponse.json({
      success: true,
      message: "Pricing panel updated successfully",
      data: {
        _id: pricingPanel._id,
        pricingSerialNo: pricingPanel.pricingSerialNo,
        workflowPhase: pricingPanel.rateApproval.workflowPhase,
        approvalRevision: pricingPanel.rateApproval.approvalRevision,
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PUT /pricing-panel error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json({
        success: false,
        message: messages.join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update pricing panel"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   DELETE /api/pricing-panel - Requires 'delete' permission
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
  return await handleModuleDelete(req, 'pricing', user);

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Pricing panel ID is required"
      }, { status: 400 });
    }

    console.log(`🗑️ Deleting pricing panel: ${id}`);

    if (!isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid pricing panel ID format"
      }, { status: 400 });
    }

    const pricingPanel = await PricingPanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!pricingPanel) {
      return NextResponse.json({
        success: false,
        message: "Pricing panel not found"
      }, { status: 404 });
    }

    const result = await PricingPanel.deleteOne(companyScopeFilter(user, { _id: id }));

    if (result.deletedCount === 0) {
      return NextResponse.json({
        success: false,
        message: "Failed to delete pricing panel"
      }, { status: 500 });
    }

    console.log(`✅ Pricing panel deleted successfully: ${id}`);

    return NextResponse.json({
      success: true,
      message: "Pricing panel deleted successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("❌ DELETE /pricing-panel error:", error);

    if (error.name === 'CastError') {
      return NextResponse.json({
        success: false,
        message: "Invalid pricing panel ID format"
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: error.message || "Failed to delete pricing panel"
    }, { status: 500 });
  }
}

/* ========================================
   PATCH /api/pricing-panel - Requires 'approve' permission
======================================== */
async function branchHandlerPATCH(req) {
  await connectDb();
  const { user, error, status } = await validateUser(req);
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
    const { id, action, approvalData } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Pricing panel ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating pricing panel: ${id} - Action: ${action}`);

    if (!isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid pricing panel ID format"
      }, { status: 400 });
    }

    const pricingPanel = await PricingPanel.findOne(companyScopeFilter(user, { _id: id }));

    if (!pricingPanel) {
      return NextResponse.json({
        success: false,
        message: "Pricing panel not found"
      }, { status: 404 });
    }

    if (pricingPanel.upstreamPending?.length || pricingPanel.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This Pricing Panel cannot be approved while an upstream correction is in progress.' }, { status: 409 });
    }

    const part2Actions = ['approve', 'reject', 'update-approval', 'approve-with-update', 'amend-part2'];
    // Submitting is the final step of creating a Part 1 draft. A user with
    // create-only access must be able to submit the draft they just created;
    // changing an existing Part 1 still requires edit permission.
    if (action === 'submit-part1' && !hasPermission(user, 'edit') && !hasPermission(user, 'create')) {
      return NextResponse.json({ success: false, message: 'Permission denied: create or edit permission is required to submit Pricing Panel Part 1.' }, { status: 403 });
    }
    if (action === 'amend-part1' && !hasPermission(user, 'edit')) {
      return NextResponse.json({ success: false, message: 'Permission denied: edit action not allowed for Pricing Panel.' }, { status: 403 });
    }
    if (part2Actions.includes(action) && !hasPart2ApprovalPermission(user, 'approve')) {
      return NextResponse.json({ success: false, message: 'Permission denied: Pricing Panel Part 2 Approval permission is required.' }, { status: 403 });
    }
    if (pricingPanel.reapprovalState === 'unlocked' && ['approve', 'reject', 'update-approval', 'approve-with-update', 'amend-part2', 'complete'].includes(action)) {
      return NextResponse.json({ success: false, message: 'A Pricing editor must submit the correction before Part 2 approval can continue.' }, { status: 409 });
    }
    if (action === 'submit-part1' && (pricingPanel.approvedSnapshot || Number(pricingPanel.approvedRevision || pricingPanel.rateApproval?.approvedRevision) > 0) && !hasPermission(user, 'edit')) {
      return NextResponse.json({ success: false, message: 'Pricing edit permission is required to resubmit a correction.' }, { status: 403 });
    }
    if (action === 'complete' && !hasPermission(user, 'approve')) {
      return NextResponse.json({ success: false, message: 'Permission denied: approve action not allowed for Pricing Panel.' }, { status: 403 });
    }

    if (['amend-part1', 'amend-part2'].includes(action) && pricingPanel.reapprovalState !== 'unlocked') {
      return NextResponse.json({ success: false, message: 'An admin must unlock this approved Pricing Panel before it can be amended.' }, { status: 409 });
    }
    if (['submit-part1', 'approve', 'approve-with-update'].includes(action) && pricingPanel.sourceDependencies?.length) {
      try { await assertSourcesCurrent(pricingPanel, user.companyId); }
      catch (staleError) { return NextResponse.json({ success: false, message: staleError.message }, { status: staleError.status || 409 }); }
    }

    const workflowPhase = pricingPanel.rateApproval?.workflowPhase || 'part1';
    const requirePhase = (phase, message) => {
      if (workflowPhase !== phase) {
        return NextResponse.json({ success: false, message }, { status: 409 });
      }
      return null;
    };

    switch (action) {
      case 'approve':
        {
          const phaseError = requirePhase('part2', 'Part 2 is not open for approval.');
          if (phaseError) return phaseError;
        }
        pricingPanel.rateApproval.approvalStatus = 'Approved';
        pricingPanel.rateApproval.workflowPhase = 'approved';
        pricingPanel.rateApproval.approvedRevision = pricingPanel.rateApproval.submittedRevision || approvalRevision(pricingPanel);
        pricingPanel.panelStatus = 'Approved';
        addApprovalHistory(pricingPanel, {
          revision: pricingPanel.rateApproval.approvedRevision,
          action: 'approved',
          user,
          remarks: approvalData?.remarks || pricingPanel.rateApproval.remarks || '',
        });
        break;

      case 'reject':
        {
          const phaseError = requirePhase('part2', 'Part 2 is not open for approval.');
          if (phaseError) return phaseError;
        }
        pricingPanel.rateApproval.approvalStatus = 'Rejected';
        pricingPanel.rateApproval.workflowPhase = 'part1';
        pricingPanel.panelStatus = 'Draft';
        if (['pendingApproval', 'pendingReapproval'].includes(pricingPanel.reapprovalState)) pricingPanel.reapprovalState = 'unlocked';
        addApprovalHistory(pricingPanel, {
          revision: pricingPanel.rateApproval.submittedRevision || approvalRevision(pricingPanel),
          action: 'rejected',
          user,
          remarks: approvalData?.remarks || pricingPanel.rateApproval.remarks || '',
        });
        break;

      case 'complete':
        {
          if (!['approved', 'locked'].includes(workflowPhase)) {
            return NextResponse.json({ success: false, message: 'Pricing Panel must be approved before it can be completed.' }, { status: 409 });
          }
        }
        pricingPanel.rateApproval.approvalStatus = 'Completed';
        pricingPanel.panelStatus = 'Completed';
        if (pricingPanel.reportRows) {
          pricingPanel.reportRows.forEach(row => {
            row.pricing = 'Completed';
          });
        }
        break;

      case 'submit-part1':
        {
          const phaseError = requirePhase('part1', 'Part 1 is not open for submission.');
          if (phaseError) return phaseError;
        }
        if (!pricingPanel.branch || !pricingPanel.orders?.length || pricingPanel.orders.some((order) =>
          !order.orderNo || !order.priceList || !order.locationRate || !Number.isFinite(Number(order.rate)))) {
          return NextResponse.json({
            success: false,
            message: 'Save a complete Part 1 with an order, Price List, Location Rate, and valid rate for every row before submitting it.'
          }, { status: 422 });
        }
        pricingPanel.rateApproval.approvalStatus = 'Pending';
        pricingPanel.rateApproval.workflowPhase = 'part2';
        pricingPanel.rateApproval.submittedRevision = approvalRevision(pricingPanel);
        pricingPanel.panelStatus = 'Submitted';
        pricingPanel.isDraft = false;
        if (['unlocked', 'pendingReapproval'].includes(pricingPanel.reapprovalState)) pricingPanel.reapprovalState = 'pendingApproval';
        addApprovalHistory(pricingPanel, {
          revision: pricingPanel.rateApproval.submittedRevision,
          action: 'submitted',
          user,
        });
        break;

      case 'update-approval':
        {
          const phaseError = requirePhase('part2', 'Part 2 is not open for approval.');
          if (phaseError) return phaseError;
        }
        if (approvalData) {
          if (approvalData.remarks !== undefined) {
            pricingPanel.rateApproval.remarks = approvalData.remarks;
          }
          if (approvalData.approvalStatus !== undefined) {
            pricingPanel.rateApproval.approvalStatus = approvalData.approvalStatus;
            if (approvalData.approvalStatus === 'Rejected') {
              pricingPanel.rateApproval.workflowPhase = 'part1';
              pricingPanel.panelStatus = 'Draft';
              if (['pendingApproval', 'pendingReapproval'].includes(pricingPanel.reapprovalState)) pricingPanel.reapprovalState = 'unlocked';
              addApprovalHistory(pricingPanel, {
                revision: pricingPanel.rateApproval.submittedRevision || approvalRevision(pricingPanel),
                action: 'rejected',
                user,
                remarks: approvalData.remarks || pricingPanel.rateApproval.remarks || '',
              });
            }
          }
        }
        break;

      case 'approve-with-update':
        {
          const phaseError = requirePhase('part2', 'Part 2 is not open for approval.');
          if (phaseError) return phaseError;
        }
        if (approvalData) {
          if (approvalData.remarks !== undefined) {
            pricingPanel.rateApproval.remarks = approvalData.remarks;
          }
        }
        pricingPanel.rateApproval.approvalStatus = 'Approved';
        pricingPanel.rateApproval.workflowPhase = 'approved';
        pricingPanel.rateApproval.approvedRevision = pricingPanel.rateApproval.submittedRevision || approvalRevision(pricingPanel);
        pricingPanel.panelStatus = 'Approved';
        addApprovalHistory(pricingPanel, {
          revision: pricingPanel.rateApproval.approvedRevision,
          action: 'approved',
          user,
          remarks: approvalData?.remarks || pricingPanel.rateApproval.remarks || '',
        });
        break;

      case 'amend-part1':
        {
          if (!['approved', 'locked'].includes(workflowPhase)) {
            return NextResponse.json({ success: false, message: 'Only an approved Pricing Panel can be amended.' }, { status: 409 });
          }
        }
        pricingPanel.rateApproval.approvalStatus = 'Pending';
        pricingPanel.rateApproval.workflowPhase = 'part1';
        pricingPanel.panelStatus = 'Draft';
        if (pricingPanel.reapprovalState === 'pendingApproval') pricingPanel.reapprovalState = 'pendingReapproval';
        break;

      case 'amend-part2':
        {
          if (!['approved', 'locked'].includes(workflowPhase)) {
            return NextResponse.json({ success: false, message: 'Only an approved Pricing Panel can be amended.' }, { status: 409 });
          }
        }
        pricingPanel.rateApproval.approvalStatus = 'Pending';
        pricingPanel.rateApproval.workflowPhase = 'part2';
        pricingPanel.panelStatus = 'Submitted';
        break;

      default:
        return NextResponse.json({
          success: false,
          message: "Invalid action."
        }, { status: 400 });
    }

    await pricingPanel.save();
    if (['approve', 'approve-with-update'].includes(action)) {
      try { await recordApprovedRevision('pricing', pricingPanel._id, user); }
      catch (syncError) { return NextResponse.json({ success: false, message: `Pricing Panel approved, but its revision could not be recorded: ${syncError.message}` }, { status: 503 }); }
    }
    if (['submit-part1', 'amend-part2'].includes(action)) {
      await notifyModuleApprovers({
        user, module: 'Pricing Panel - Part 2 Approval', panelLabel: 'Pricing Panel',
        reference: pricingPanel.pricingSerialNo, url: `/admin/pricing-panel/${pricingPanel._id}`,
      });
    }

    const decisionAction = ['approve', 'reject', 'complete'].includes(action) ? action
      : ['approve-with-update', 'update-approval'].includes(action)
        ? (pricingPanel.rateApproval?.approvalStatus === 'Approved' ? 'approve' : pricingPanel.rateApproval?.approvalStatus === 'Rejected' ? 'reject' : '') : '';
    await notifyModuleDecision({ user, record: pricingPanel, module: 'Pricing Panel', reference: pricingPanel.pricingSerialNo, action: decisionAction, url: `/admin/pricing-panel/${pricingPanel._id}` });
    let successMessage = `Pricing panel ${action}d successfully`;
    if (action === 'update-approval') {
      successMessage = 'Approval details updated successfully';
    } else if (action === 'approve-with-update') {
      successMessage = 'Pricing panel approved with updates';
    }

    return NextResponse.json({
      success: true,
      message: successMessage,
      data: {
        _id: pricingPanel._id,
        pricingSerialNo: pricingPanel.pricingSerialNo,
        approvalStatus: pricingPanel.rateApproval.approvalStatus,
        panelStatus: pricingPanel.panelStatus,
        workflowPhase: pricingPanel.rateApproval.workflowPhase
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PATCH /pricing-panel error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update pricing panel"
    }, { status: 500 });
  }
}

/**
 * The browser may calculate a rate for convenience, but the API is the source
 * of truth. It always resolves the selected active slab again before save.
 */
async function resolvePricingRate(user, order, panelTotalWeight) {
  const rateCalculationMode = ['order_weight', 'total_weight', 'manual_rate'].includes(order.rateCalculationMode)
    ? order.rateCalculationMode
    : 'order_weight';
  const orderWeight = Number(order.weight);
  if (!Number.isFinite(orderWeight) || orderWeight < 0) {
    throw new Error(`A valid weight is required for order ${order.orderNo || 'row'}.`);
  }

  let rateMaster = null;
  if (isValidObjectId(order.priceListId)) {
    rateMaster = await RateMaster.findOne({
      _id: order.priceListId,
      companyId: user.companyId,
      isActive: { $ne: false },
    }).lean();
  }
  // Backward-compatible fallback for records saved before priceListId existed.
  if (!rateMaster && order.priceList) {
    rateMaster = await RateMaster.findOne({
      title: order.priceList,
      companyId: user.companyId,
      isActive: { $ne: false },
    }).lean();
  }
  if (!rateMaster) {
    throw new Error(`Select an active Price List for order ${order.orderNo || 'row'}.`);
  }

  if (rateCalculationMode === 'manual_rate') {
    if (rateMaster.usageMode !== 'manual_rate_default') {
      throw new Error('Manual Rate requires the active Default Price List.');
    }
    const selectedLocationId = order.locationId || order.locationRateId;
    if (!isValidObjectId(selectedLocationId)) {
      throw new Error(`Select a valid Location Master location for order ${order.orderNo || 'row'}.`);
    }
    const location = await Location.findOne({
      _id: selectedLocationId,
      companyId: user.companyId,
      isActive: { $ne: false },
    }).select('_id name').lean();
    if (!location) {
      throw new Error('The selected Location Master location is inactive or unavailable.');
    }
    const manualRate = Number(order.rate);
    if (!Number.isFinite(manualRate) || manualRate < 0) {
      throw new Error(`Enter a manual rate for order ${order.orderNo || 'row'}.`);
    }
    return {
      priceListId: rateMaster._id,
      priceList: rateMaster.title,
      locationRateId: null,
      locationId: location._id,
      locationName: location.name,
      rate: manualRate,
      rateCalculationMode,
    };
  }

  if (rateMaster.usageMode === 'manual_rate_default') {
    throw new Error('The Default Price List can only be used with Manual Rate.');
  }

  let locationRate = null;
  if (order.locationRateId) {
    locationRate = (rateMaster.locationRates || []).find((item) =>
      String(item._id) === String(order.locationRateId) && item.isActive !== false,
    );
  }
  if (!locationRate && order.locationRate) {
    const location = await Location.findOne({
      companyId: user.companyId,
      name: order.locationRate,
      isActive: { $ne: false },
    }).select('_id').lean();
    if (location) {
      locationRate = (rateMaster.locationRates || []).find((item) =>
        String(item.locationId) === String(location._id) && item.isActive !== false,
      );
    }
  }
  if (!locationRate) {
    throw new Error(`Select a valid Location Rate for order ${order.orderNo || 'row'}.`);
  }

  const lookupWeight = rateCalculationMode === 'total_weight' ? Number(panelTotalWeight) : orderWeight;
  if (!Number.isFinite(lookupWeight) || lookupWeight < 0) {
    throw new Error('A valid total weight is required to calculate the rate.');
  }
  const matchingSlab = (rateMaster.locationRates || []).find((item) =>
    item.isActive !== false &&
    String(item.locationId) === String(locationRate.locationId) &&
    lookupWeight >= Number(item.fromQty) && lookupWeight < Number(item.toQty),
  );

  if (matchingSlab) {
    const location = await Location.findOne({
      _id: matchingSlab.locationId,
      companyId: user.companyId,
      isActive: { $ne: false },
    }).select('name').lean();
    if (!location) {
      throw new Error('The selected Location Master location is inactive or unavailable.');
    }
    return {
      priceListId: rateMaster._id,
      priceList: rateMaster.title,
      locationRateId: matchingSlab._id,
      locationId: locationRate.locationId,
      locationName: location.name,
      rate: Number(matchingSlab.rate),
      rateCalculationMode,
    };
  }

  const basis = rateCalculationMode === 'total_weight' ? 'total panel weight' : 'order weight';
  throw new Error(`${basis} ${lookupWeight} has no active rate slab for ${order.locationRate || 'the selected location'} in ${rateMaster.title}.`);
}

export const GET = withBranchAccess(branchHandlerGET);
export const POST = withBranchAccess(branchHandlerPOST);
export const PUT = withBranchAccess(branchHandlerPUT);
export const DELETE = withBranchAccess(branchHandlerDELETE);
export const PATCH = withBranchAccess(branchHandlerPATCH);
