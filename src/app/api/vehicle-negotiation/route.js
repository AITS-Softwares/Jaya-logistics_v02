import { assertVnnOrdersAvailable } from '@/lib/vnnOrderExclusivity';
import { reconcileOrderCancellations } from '@/lib/reconcileOrderCancellations';
import { saveNumberedDocument } from '@/lib/saveNumberedDocument';


// // import { NextResponse } from "next/server";
// // import connectDb from "@/lib/db";
// // import VehicleNegotiation from "./VehicleNegotiation";
// // import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// // import { getNextVehicleNegotiationNumber } from "./VehicleNegotiationCounter";
// // import mongoose from 'mongoose';

// // // Helper function to format date as DD/MM/YYYY
// // function formatDateDDMMYYYY(date) {
// //   if (!date) return '';
// //   const d = new Date(date);
// //   if (isNaN(d.getTime())) return '';

// //   const day = String(d.getDate()).padStart(2, '0');
// //   const month = String(d.getMonth() + 1).padStart(2, '0');
// //   const year = d.getFullYear();

// //   return `${day}/${month}/${year}`;
// // }

// // // Helper function to validate ObjectId
// // function isValidObjectId(id) {
// //   return id && mongoose.Types.ObjectId.isValid(id);
// // }

// // // ── PERMISSION FUNCTIONS ──

// // function isAuthorized(user) {
// //   if (!user) return false;

// //   // Company admins have full access
// //   if (user.type === "company") return true;

// //   // Admin role has full access
// //   if (user.roles && user.roles.includes("Admin")) return true;

// //   // Check module-based permissions for "Vehicle Negotiation"
// //   const modules = user.modules || {};
// //   const moduleData = modules["Vehicle Negotiation"];

// //   if (!moduleData || !moduleData.selected) return false;

// //   return true;
// // }

// // function hasPermission(user, action) {
// //   if (!user) return false;
// //   if (user.type === "company") return true;
// //   if (user.roles && user.roles.includes("Admin")) return true;

// //   const modules = user.modules || {};
// //   const moduleData = modules["Vehicle Negotiation"];

// //   if (!moduleData || !moduleData.selected) return false;

// //   const permissions = moduleData.permissions || {};
// //   return permissions[action] === true;
// // }

// // async function validateUser(req, requiredAction = null) {
// //   const token = getTokenFromHeader(req);
// //   if (!token) return { error: "Authentication required. Please login.", status: 401 };

// //   try {
// //     const user = verifyJWT(token);
// //     if (!user) return { error: "Invalid or expired token. Please login again.", status: 401 };

// //     // Check if user is authorized at all
// //     if (!isAuthorized(user)) {
// //       return { 
// //         error: "Access denied. You don't have permission to access Vehicle Negotiation.", 
// //         status: 403 
// //       };
// //     }

// //     // If specific action is required, check it
// //     if (requiredAction && !hasPermission(user, requiredAction)) {
// //       return { 
// //         error: `Permission denied: ${requiredAction} action not allowed for Vehicle Negotiation.`, 
// //         status: 403 
// //       };
// //     }

// //     return { user, error: null, status: 200 };
// //   } catch (err) {
// //     console.error("JWT Verification Failed:", err?.message || err);
// //     return { error: "Authentication failed. Please login again.", status: 401 };
// //   }
// // }

// // /* ========================================
// //    GET /api/vehicle-negotiation - Requires 'view' permission
// // ======================================== */
// // export async function GET(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'view');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");
// //     const vnnNo = url.searchParams.get("vnnNo");
// //     const format = url.searchParams.get("format");
// //     const search = url.searchParams.get("search");
// //     const approvalStatus = url.searchParams.get("approvalStatus");
// //     const memoStatus = url.searchParams.get("memoStatus");
// //     const fromDate = url.searchParams.get("fromDate");
// //     const toDate = url.searchParams.get("toDate");

// //     // CASE 1: GET BY VNN NUMBER
// //     if (vnnNo) {
// //       console.log(` GET vehicle negotiation by VNN: ${vnnNo}`);

// //       const vehicleNegotiation = await VehicleNegotiation.findOne({
// //         vnnNo: vnnNo,
// //         companyId: user.companyId
// //       }).lean();

// //       if (!vehicleNegotiation) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Vehicle negotiation not found" 
// //         }, { status: 404 });
// //       }

// //       return NextResponse.json({ 
// //         success: true, 
// //         data: vehicleNegotiation 
// //       }, { status: 200 });
// //     }

// //     // CASE 2: GET BY ID
// //     if (id) {
// //       console.log(` GET single vehicle negotiation: ${id}`);

// //       if (!mongoose.Types.ObjectId.isValid(id)) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Invalid vehicle negotiation ID format" 
// //         }, { status: 400 });
// //       }

// //       const vehicleNegotiation = await VehicleNegotiation.findOne({
// //         _id: id,
// //         companyId: user.companyId
// //       }).lean();

// //       if (!vehicleNegotiation) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Vehicle negotiation not found" 
// //         }, { status: 404 });
// //       }

// //       return NextResponse.json({ 
// //         success: true, 
// //         data: vehicleNegotiation 
// //       }, { status: 200 });
// //     }

// //     // CASE 3: TABLE FORMAT with filters
// //     if (format === 'table') {
// //       console.log(" Fetching table format data");

// //       // Build query
// //       let query = { companyId: user.companyId };

// //       // Apply search filter
// //       if (search) {
// //         query.$or = [
// //           { vnnNo: { $regex: search, $options: 'i' } },
// //           { customerName: { $regex: search, $options: 'i' } },
// //           { 'approval.vendorName': { $regex: search, $options: 'i' } },
// //           { branchName: { $regex: search, $options: 'i' } },
// //           { subCompanyName: { $regex: search, $options: 'i' } },
// //           { subCompanyCode: { $regex: search, $options: 'i' } }
// //         ];
// //       }

// //       // Apply approval status filter
// //       if (approvalStatus) {
// //         query['approval.approvalStatus'] = approvalStatus;
// //       }

// //       // Apply memo status filter
// //       if (memoStatus) {
// //         query['approval.memoStatus'] = memoStatus;
// //       }

// //       // Apply date range filters
// //       if (fromDate) {
// //         query.date = { $gte: new Date(fromDate) };
// //       }
// //       if (toDate) {
// //         const endDate = new Date(toDate);
// //         endDate.setHours(23, 59, 59, 999);
// //         query.date = { ...query.date, $lte: endDate };
// //       }

// //       const vehicleNegotiations = await VehicleNegotiation.find(query)
// //         .sort({ date: -1, createdAt: -1 })
// //         .lean();

// //       const tableData = [];

// //       vehicleNegotiations.forEach(vn => {
// //         const formattedDate = vn.date ? formatDateDDMMYYYY(vn.date) : '';

// //         if (vn.orders && vn.orders.length > 0) {
// //           vn.orders.forEach(order => {
// //             tableData.push({
// //               date: formattedDate,
// //               vnn: vn.vnnNo || '',
// //               order: order.orderNo || '',
// //               partyName: order.partyName || vn.customerName || '',
// //               vendorName: vn.approval?.vendorName || '',
// //               vendorCode: vn.approval?.vendorCode || '',
// //               plantCode: order.plantName || order.plantCodeValue || '',
// //               orderType: order.orderType || '',
// //               pinCode: order.pinCode || '',
// //               from: order.fromName || '',
// //               to: order.toName || '',
// //               taluka: order.talukaName || order.taluka || '',
// //               district: order.districtName || '',
// //               state: order.stateName || '',
// //               country: order.countryName || '',
// //               weight: order.weight || 0,
// //               orderStatus: order.status || '',
// //               approval: vn.approval?.approvalStatus || 'Pending',
// //               memo: vn.approval?.memoStatus || 'Pending',
// //               vnId: vn._id.toString(),
// //               orderId: order._id ? order._id.toString() : null,
// //               branchName: vn.branchName || '',
// //               subCompanyName: order.subCompanyName || vn.subCompanyName || '',
// //               subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
// //             });
// //           });
// //         } else {
// //           tableData.push({
// //             date: formattedDate,
// //             vnn: vn.vnnNo || '',
// //             order: '',
// //             partyName: vn.customerName || '',
// //             vendorCode: vn.approval?.vendorCode || '',
// //             vendorName: vn.approval?.vendorName || '',
// //             plantCode: '',
// //             orderType: '',
// //             pinCode: '',
// //             from: '',
// //             to: '',
// //             taluka: '',
// //             district: '',
// //             state: '',
// //             country: '',
// //             weight: 0,
// //             orderStatus: '',
// //             approval: vn.approval?.approvalStatus || 'Pending',
// //             memo: vn.approval?.memoStatus || 'Pending',
// //             vnId: vn._id.toString(),
// //             orderId: null,
// //             branchName: vn.branchName || '',
// //             subCompanyName: vn.subCompanyName || '',
// //             subCompanyCode: vn.subCompanyCode || ''
// //           });
// //         }
// //       });

// //       return NextResponse.json({
// //         success: true,
// //         data: tableData,
// //         total: tableData.length,
// //         message: `Found ${tableData.length} order records`
// //       }, { status: 200 });
// //     }

// //     // CASE 4: REGULAR LIST
// //     const vehicleNegotiations = await VehicleNegotiation.find({
// //       companyId: user.companyId
// //     })
// //       .sort({ createdAt: -1 })
// //       .lean();

// //     return NextResponse.json({
// //       success: true,
// //       data: vehicleNegotiations,
// //       total: vehicleNegotiations.length
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ GET /vehicle-negotiation error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: "Failed to fetch vehicle negotiations",
// //       error: error.message 
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    POST /api/vehicle-negotiation - Requires 'create' permission
// // ======================================== */
// // export async function POST(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'create');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();

// //     console.log(" Creating new vehicle negotiation");

// //     // Generate vehicle negotiation number
// //     let vnnNo = await getNextVehicleNegotiationNumber(user.companyId);

// //     // Check if VNN number already exists
// //     const existing = await VehicleNegotiation.findOne({ vnnNo, companyId: user.companyId });
// //     if (existing) {
// //       vnnNo = await getNextVehicleNegotiationNumber(user.companyId);
// //     }

// //     // Process orders with proper null handling for ObjectId fields and sub-company
// //     const processedOrders = (body.orders || []).map(order => ({
// //       orderNo: order.orderNo || '',
// //       orderPanelId: order.orderPanelId || '',
// //       partyName: order.partyName || '',
// //       customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
// //       customerCode: order.customerCode || '',
// //       contactPerson: order.contactPerson || '',
// //       plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
// //       plantName: order.plantName || '',
// //       plantCodeValue: order.plantCodeValue || '',
// //       orderType: order.orderType || 'Sales',
// //       pinCode: order.pinCode || '',
// //       from: order.from && isValidObjectId(order.from) ? order.from : null,
// //       fromName: order.fromName || '',
// //       fromState: order.fromState || '',
// //       to: order.to && isValidObjectId(order.to) ? order.to : null,
// //       toName: order.toName || '',
// //       taluka: order.taluka || '',
// //       talukaName: order.talukaName || '',
// //       country: order.country || '',
// //       countryName: order.countryName || '',
// //       state: order.state || '',
// //       stateName: order.stateName || '',
// //       district: order.district || '',
// //       districtName: order.districtName || '',
// //       weight: Number(order.weight) || 0,
// //       status: order.status || 'Open',
// //       collectionCharges: Number(order.collectionCharges) || 0,
// //       cancellationCharges: order.cancellationCharges || 'Nil',
// //       loadingCharges: order.loadingCharges || 'Nil',
// //       otherCharges: Number(order.otherCharges) || 0,
// //       locationRemark: order.locationRemark || '',
// //       localStatus: order.localStatus || 'unknown',
// //       localStatusLabel: order.localStatusLabel || 'Unknown',
// //       // Sub-company fields for each order
// //       subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
// //       subCompanyName: order.subCompanyName || '',
// //       subCompanyCode: order.subCompanyCode || ''
// //     }));

// //     // Calculate total weight
// //     const totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);

// //     // Validate delivery value
// //     const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
// //     let delivery = body.header?.delivery || 'Normal';
// //     if (!validDeliveryValues.includes(delivery)) {
// //       delivery = 'Normal';
// //     }

// //     // Process selected order panels with sub-company
// //     const selectedOrderPanels = (body.selectedOrderPanels || []).map(panel => ({
// //       _id: panel._id || '',
// //       orderPanelNo: panel.orderPanelNo || '',
// //       subCompanyId: panel.subCompanyId || null,
// //       subCompanyName: panel.subCompanyName || '',
// //       subCompanyCode: panel.subCompanyCode || ''
// //     }));

// //     // Process vendors with purchase type
// //     const processedVendors = (body.vendors || []).map(v => ({
// //       vendorName: v.vendorName || '',
// //       vendorCode: v.vendorCode || '',
// //       purchaseType: v.purchaseType || '',
// //       marketRate: Number(v.marketRate) || 0
// //     }));

// //     // Create new vehicle negotiation with sub-company
// //     const newVehicleNegotiation = new VehicleNegotiation({
// //       vnnNo,
// //       branch: body.header?.branch && isValidObjectId(body.header?.branch) ? body.header?.branch : null,
// //       branchName: body.header?.branchName || '',
// //       branchCode: body.header?.branchCode || '',
// //       // Sub-company header fields
// //       subCompanyId: body.header?.subCompanyId && isValidObjectId(body.header?.subCompanyId) ? body.header?.subCompanyId : null,
// //       subCompanyName: body.header?.subCompanyName || '',
// //       subCompanyCode: body.header?.subCompanyCode || '',
// //       delivery: delivery,
// //       date: body.header?.date ? new Date(body.header.date) : new Date(),
// //       customerId: body.header?.customerId && isValidObjectId(body.header?.customerId) ? body.header?.customerId : null,
// //       customerName: body.header?.customerName || '',
// //       customerCode: body.header?.customerCode || '',
// //       contactPerson: body.header?.contactPerson || '',
// //       billingType: body.header?.billingType || 'Multi - Order',
// //       loadingPoints: Number(body.header?.loadingPoints) || 1,
// //       dropPoints: Number(body.header?.dropPoints) || 1,
// //       collectionCharges: Number(body.header?.collectionCharges) || 0,
// //       cancellationCharges: body.header?.cancellationCharges || 'Nil',
// //       loadingCharges: body.header?.loadingCharges || 'Nil',
// //       otherCharges: body.header?.otherCharges || 'Nil',
// //       selectedOrderPanels: selectedOrderPanels,
// //       orders: processedOrders,
// //       totalWeight,
// //       negotiation: {
// //         maxRate: Number(body.negotiation?.maxRate) || 0,
// //         targetRate: Number(body.negotiation?.targetRate) || 0,
// //         purchaseType: body.negotiation?.purchaseType || 'Loading & Unloading',
// //         oldRatePercent: body.negotiation?.oldRatePercent || '',
// //         remarks1: body.negotiation?.remarks1 || '',
// //         remarks2: body.negotiation?.remarks2 || ''
// //       },
// //       vendors: processedVendors,
// //       voiceNote: body.voiceUrl || '',
// //       voiceNoteFile: body.voiceFileInfo || null,

// //       // Complete APPROVAL SECTION with ALL fields from frontend
// //       approval: {
// //         vendorName: body.approval?.vendorName || '',
// //         vendorCode: body.approval?.vendorCode || '',
// //         vendorId: body.approval?.vendorId || null,
// //         vendorStatus: body.approval?.vendorStatus || 'Active',
// //         rateType: body.approval?.rateType || 'Per MT',
// //         finalPerMT: Number(body.approval?.finalPerMT) || 0,
// //         finalFix: Number(body.approval?.finalFix) || 0,
// //         vehicleNo: body.approval?.vehicleNo || '',
// //         vehicleId: body.approval?.vehicleId || '',
// //         vehicleData: body.approval?.vehicleData || null,
// //         mobile: body.approval?.mobile || '',
// //         purchaseType: body.approval?.purchaseType || 'Loading & Unloading',
// //         paymentTerms: body.approval?.paymentTerms || '80 % Advance',
// //         approvalStatus: body.approval?.approvalStatus || 'Pending',
// //         remarks: body.approval?.remarks || '',
// //         memoStatus: body.approval?.memoStatus || 'Pending',
// //         memoFile: body.approval?.memoFile || null
// //       },
// //       companyId: user.companyId,
// //       createdBy: user.id,
// //       panelStatus: 'Draft'
// //     });

// //     await newVehicleNegotiation.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation created successfully",
// //       data: {
// //         _id: newVehicleNegotiation._id,
// //         vnnNo: newVehicleNegotiation.vnnNo
// //       }
// //     }, { status: 201 });

// //   } catch (error) {
// //     console.error("❌ POST /vehicle-negotiation error:", error);

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to create vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    PUT /api/vehicle-negotiation - Requires 'edit' permission
// // ======================================== */
// // export async function PUT(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'edit');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();
// //     const { id } = body;

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(` Updating vehicle negotiation: ${id}`);

// //     // Validate ID format
// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     // Find the vehicle negotiation
// //     const vehicleNegotiation = await VehicleNegotiation.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!vehicleNegotiation) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     // Update header fields including sub-company
// //     if (body.header) {
// //       vehicleNegotiation.branch = body.header.branch && isValidObjectId(body.header.branch) 
// //         ? body.header.branch 
// //         : (vehicleNegotiation.branch || null);
// //       vehicleNegotiation.branchName = body.header.branchName || vehicleNegotiation.branchName || '';
// //       vehicleNegotiation.branchCode = body.header.branchCode || vehicleNegotiation.branchCode || '';

// //       // Update sub-company fields
// //       vehicleNegotiation.subCompanyId = body.header.subCompanyId && isValidObjectId(body.header.subCompanyId) 
// //         ? body.header.subCompanyId 
// //         : (vehicleNegotiation.subCompanyId || null);
// //       vehicleNegotiation.subCompanyName = body.header.subCompanyName || vehicleNegotiation.subCompanyName || '';
// //       vehicleNegotiation.subCompanyCode = body.header.subCompanyCode || vehicleNegotiation.subCompanyCode || '';

// //       const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
// //       let delivery = body.header.delivery || vehicleNegotiation.delivery || 'Normal';
// //       if (!validDeliveryValues.includes(delivery)) {
// //         delivery = 'Normal';
// //       }
// //       vehicleNegotiation.delivery = delivery;

// //       vehicleNegotiation.date = body.header.date ? new Date(body.header.date) : vehicleNegotiation.date;
// //       vehicleNegotiation.customerId = body.header.customerId && isValidObjectId(body.header.customerId) 
// //         ? body.header.customerId 
// //         : (vehicleNegotiation.customerId || null);
// //       vehicleNegotiation.customerName = body.header.customerName || vehicleNegotiation.customerName || '';
// //       vehicleNegotiation.customerCode = body.header.customerCode || vehicleNegotiation.customerCode || '';
// //       vehicleNegotiation.contactPerson = body.header.contactPerson || vehicleNegotiation.contactPerson || '';
// //       vehicleNegotiation.billingType = body.header.billingType || vehicleNegotiation.billingType || 'Multi - Order';
// //       vehicleNegotiation.loadingPoints = Number(body.header.loadingPoints) || vehicleNegotiation.loadingPoints || 1;
// //       vehicleNegotiation.dropPoints = Number(body.header.dropPoints) || vehicleNegotiation.dropPoints || 1;
// //       vehicleNegotiation.collectionCharges = Number(body.header.collectionCharges) || vehicleNegotiation.collectionCharges || 0;
// //       vehicleNegotiation.cancellationCharges = body.header.cancellationCharges || vehicleNegotiation.cancellationCharges || 'Nil';
// //       vehicleNegotiation.loadingCharges = body.header.loadingCharges || vehicleNegotiation.loadingCharges || 'Nil';
// //       vehicleNegotiation.otherCharges = body.header.otherCharges || vehicleNegotiation.otherCharges || 'Nil';
// //     }

// //     // Update selected order panels with sub-company
// //     if (body.selectedOrderPanels) {
// //       vehicleNegotiation.selectedOrderPanels = body.selectedOrderPanels.map(panel => ({
// //         _id: panel._id || '',
// //         orderPanelNo: panel.orderPanelNo || '',
// //         subCompanyId: panel.subCompanyId || null,
// //         subCompanyName: panel.subCompanyName || '',
// //         subCompanyCode: panel.subCompanyCode || ''
// //       }));
// //     }

// //     // Update orders with sub-company
// //     if (body.orders) {
// //       const processedOrders = body.orders.map(order => ({
// //         _id: order._id && isValidObjectId(order._id) 
// //           ? new mongoose.Types.ObjectId(order._id) 
// //           : new mongoose.Types.ObjectId(),
// //         orderNo: order.orderNo || '',
// //         orderPanelId: order.orderPanelId || '',
// //         partyName: order.partyName || '',
// //         customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
// //         customerCode: order.customerCode || '',
// //         contactPerson: order.contactPerson || '',
// //         plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
// //         plantName: order.plantName || '',
// //         plantCodeValue: order.plantCodeValue || '',
// //         orderType: order.orderType || 'Sales',
// //         pinCode: order.pinCode || '',
// //         from: order.from && isValidObjectId(order.from) ? order.from : null,
// //         fromName: order.fromName || '',
// //         fromState: order.fromState || '',
// //         to: order.to && isValidObjectId(order.to) ? order.to : null,
// //         toName: order.toName || '',
// //         taluka: order.taluka || '',
// //         talukaName: order.talukaName || '',
// //         country: order.country || '',
// //         countryName: order.countryName || '',
// //         state: order.state || '',
// //         stateName: order.stateName || '',
// //         district: order.district || '',
// //         districtName: order.districtName || '',
// //         weight: Number(order.weight) || 0,
// //         status: order.status || 'Open',
// //         collectionCharges: Number(order.collectionCharges) || 0,
// //         cancellationCharges: order.cancellationCharges || 'Nil',
// //         loadingCharges: order.loadingCharges || 'Nil',
// //         otherCharges: Number(order.otherCharges) || 0,
// //         locationRemark: order.locationRemark || '',
// //         localStatus: order.localStatus || 'unknown',
// //         localStatusLabel: order.localStatusLabel || 'Unknown',
// //         // Sub-company fields for each order
// //         subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
// //         subCompanyName: order.subCompanyName || '',
// //         subCompanyCode: order.subCompanyCode || ''
// //       }));

// //       vehicleNegotiation.orders = processedOrders;
// //       vehicleNegotiation.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
// //     }

// //     // Update negotiation
// //     if (body.negotiation) {
// //       vehicleNegotiation.negotiation = {
// //         maxRate: Number(body.negotiation.maxRate) || vehicleNegotiation.negotiation?.maxRate || 0,
// //         targetRate: Number(body.negotiation.targetRate) || vehicleNegotiation.negotiation?.targetRate || 0,
// //         purchaseType: body.negotiation.purchaseType || vehicleNegotiation.negotiation?.purchaseType || 'Loading & Unloading',
// //         oldRatePercent: body.negotiation.oldRatePercent || vehicleNegotiation.negotiation?.oldRatePercent || '',
// //         remarks1: body.negotiation.remarks1 || vehicleNegotiation.negotiation?.remarks1 || '',
// //         remarks2: body.negotiation.remarks2 || vehicleNegotiation.negotiation?.remarks2 || ''
// //       };
// //     }

// //     // Update vendors with purchase type
// //     if (body.vendors) {
// //       vehicleNegotiation.vendors = body.vendors.map(v => ({
// //         _id: v._id && isValidObjectId(v._id) 
// //           ? new mongoose.Types.ObjectId(v._id) 
// //           : new mongoose.Types.ObjectId(),
// //         vendorName: v.vendorName || '',
// //         vendorCode: v.vendorCode || '',
// //         purchaseType: v.purchaseType || '',
// //         marketRate: Number(v.marketRate) || 0
// //       }));
// //     }

// //     // Update voice note
// //     if (body.voiceUrl !== undefined) vehicleNegotiation.voiceNote = body.voiceUrl;
// //     if (body.voiceFileInfo) vehicleNegotiation.voiceNoteFile = body.voiceFileInfo;

// //     // Update approval with ALL fields
// //     if (body.approval) {
// //       const currentApproval = vehicleNegotiation.approval || {};

// //       const updatedApproval = {
// //         vendorName: body.approval.vendorName !== undefined ? body.approval.vendorName : (currentApproval.vendorName || ''),
// //         vendorCode: body.approval.vendorCode !== undefined ? body.approval.vendorCode : (currentApproval.vendorCode || ''),
// //         vendorId: body.approval.vendorId !== undefined ? body.approval.vendorId : (currentApproval.vendorId || null),
// //         vendorStatus: body.approval.vendorStatus !== undefined ? body.approval.vendorStatus : (currentApproval.vendorStatus || 'Active'),
// //         rateType: body.approval.rateType !== undefined ? body.approval.rateType : (currentApproval.rateType || 'Per MT'),
// //         finalPerMT: body.approval.finalPerMT !== undefined ? Number(body.approval.finalPerMT) : (currentApproval.finalPerMT || 0),
// //         finalFix: body.approval.finalFix !== undefined ? Number(body.approval.finalFix) : (currentApproval.finalFix || 0),
// //         vehicleNo: body.approval.vehicleNo !== undefined ? body.approval.vehicleNo : (currentApproval.vehicleNo || ''),
// //         vehicleId: body.approval.vehicleId !== undefined ? body.approval.vehicleId : (currentApproval.vehicleId || ''),
// //         vehicleData: body.approval.vehicleData !== undefined ? body.approval.vehicleData : (currentApproval.vehicleData || null),
// //         mobile: body.approval.mobile !== undefined ? body.approval.mobile : (currentApproval.mobile || ''),
// //         purchaseType: body.approval.purchaseType !== undefined ? body.approval.purchaseType : (currentApproval.purchaseType || 'Loading & Unloading'),
// //         paymentTerms: body.approval.paymentTerms !== undefined ? body.approval.paymentTerms : (currentApproval.paymentTerms || '80 % Advance'),
// //         approvalStatus: body.approval.approvalStatus !== undefined ? body.approval.approvalStatus : (currentApproval.approvalStatus || 'Pending'),
// //         remarks: body.approval.remarks !== undefined ? body.approval.remarks : (currentApproval.remarks || ''),
// //         memoStatus: body.approval.memoStatus !== undefined ? body.approval.memoStatus : (currentApproval.memoStatus || 'Pending'),
// //       };

// //       // Handle memoFile
// //       if (body.approval.memoFile !== undefined) {
// //         if (body.approval.memoFile && typeof body.approval.memoFile === 'object') {
// //           const hasFileData = body.approval.memoFile.filePath || 
// //                              body.approval.memoFile.filename || 
// //                              body.approval.memoFile.originalName;

// //           if (hasFileData) {
// //             updatedApproval.memoFile = {
// //               filePath: body.approval.memoFile.filePath || '',
// //               fullPath: body.approval.memoFile.fullPath || '',
// //               filename: body.approval.memoFile.filename || '',
// //               originalName: body.approval.memoFile.originalName || '',
// //               size: Number(body.approval.memoFile.size) || 0,
// //               mimeType: body.approval.memoFile.mimeType || '',
// //               uploadedAt: body.approval.memoFile.uploadedAt || new Date()
// //             };
// //           } else {
// //             updatedApproval.memoFile = null;
// //           }
// //         } else if (body.approval.memoFile === null) {
// //           updatedApproval.memoFile = null;
// //         } else if (currentApproval.memoFile) {
// //           updatedApproval.memoFile = currentApproval.memoFile;
// //         }
// //       } else if (currentApproval.memoFile) {
// //         updatedApproval.memoFile = currentApproval.memoFile;
// //       }

// //       vehicleNegotiation.approval = updatedApproval;
// //     }

// //     // Save the updated vehicle negotiation
// //     await vehicleNegotiation.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation updated successfully",
// //       data: {
// //         _id: vehicleNegotiation._id,
// //         vnnNo: vehicleNegotiation.vnnNo
// //       }
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ PUT /vehicle-negotiation error:", error);

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to update vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    DELETE /api/vehicle-negotiation - Requires 'delete' permission
// // ======================================== */
// // export async function DELETE(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'delete');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(`️ Deleting vehicle negotiation: ${id}`);

// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     const result = await VehicleNegotiation.deleteOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (result.deletedCount === 0) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation deleted successfully" 
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ DELETE /vehicle-negotiation error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to delete vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    PATCH /api/vehicle-negotiation - Requires 'approve' permission
// // ======================================== */
// // export async function PATCH(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'approve');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();
// //     const { id, action } = body;

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(` Updating vehicle negotiation status: ${id} - Action: ${action}`);

// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     const vehicleNegotiation = await VehicleNegotiation.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!vehicleNegotiation) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     // Handle approve action
// //     if (action === 'approve') {
// //       // Update approval status
// //       vehicleNegotiation.approval.approvalStatus = 'Approved';
// //       vehicleNegotiation.panelStatus = 'Approved';

// //       // You can also update other fields if needed
// //       // For example, if you want to allow updating vendor details during approval:
// //       if (body.vendorName) vehicleNegotiation.approval.vendorName = body.vendorName;
// //       if (body.vendorCode) vehicleNegotiation.approval.vendorCode = body.vendorCode;
// //       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
// //       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
// //       if (body.vehicleNo) vehicleNegotiation.approval.vehicleNo = body.vehicleNo;
// //       if (body.mobile) vehicleNegotiation.approval.mobile = body.mobile;
// //       if (body.purchaseType) vehicleNegotiation.approval.purchaseType = body.purchaseType;
// //       if (body.paymentTerms) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
// //       if (body.remarks) vehicleNegotiation.approval.remarks = body.remarks;
// //       if (body.memoStatus) vehicleNegotiation.approval.memoStatus = body.memoStatus;

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Vehicle negotiation approved successfully",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus,
// //           panelStatus: vehicleNegotiation.panelStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     // Handle reject action
// //     else if (action === 'reject') {
// //       vehicleNegotiation.approval.approvalStatus = 'Reject';
// //       vehicleNegotiation.panelStatus = 'Rejected';

// //       if (body.remarks) vehicleNegotiation.approval.remarks = body.remarks;

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Vehicle negotiation rejected successfully",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus,
// //           panelStatus: vehicleNegotiation.panelStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     // Handle update-approval action (for editing approval details without changing status)
// //     else if (action === 'update-approval') {
// //       const currentApproval = vehicleNegotiation.approval || {};

// //       // Update only the fields that are provided
// //       if (body.vendorName !== undefined) vehicleNegotiation.approval.vendorName = body.vendorName;
// //       if (body.vendorCode !== undefined) vehicleNegotiation.approval.vendorCode = body.vendorCode;
// //       if (body.vendorStatus !== undefined) vehicleNegotiation.approval.vendorStatus = body.vendorStatus;
// //       if (body.rateType !== undefined) vehicleNegotiation.approval.rateType = body.rateType;
// //       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
// //       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
// //       if (body.vehicleNo !== undefined) vehicleNegotiation.approval.vehicleNo = body.vehicleNo;
// //       if (body.vehicleId !== undefined) vehicleNegotiation.approval.vehicleId = body.vehicleId;
// //       if (body.vehicleData !== undefined) vehicleNegotiation.approval.vehicleData = body.vehicleData;
// //       if (body.mobile !== undefined) vehicleNegotiation.approval.mobile = body.mobile;
// //       if (body.purchaseType !== undefined) vehicleNegotiation.approval.purchaseType = body.purchaseType;
// //       if (body.paymentTerms !== undefined) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
// //       if (body.remarks !== undefined) vehicleNegotiation.approval.remarks = body.remarks;
// //       if (body.memoStatus !== undefined) vehicleNegotiation.approval.memoStatus = body.memoStatus;
// //       if (body.memoFile !== undefined) vehicleNegotiation.approval.memoFile = body.memoFile;

// //       // Keep existing approval status
// //       if (body.approvalStatus === undefined) {
// //         vehicleNegotiation.approval.approvalStatus = currentApproval.approvalStatus || 'Pending';
// //       } else {
// //         vehicleNegotiation.approval.approvalStatus = body.approvalStatus;
// //       }

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Approval details updated successfully",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     // Handle approve-with-update action (approve and update details)
// //     else if (action === 'approve-with-update') {
// //       // Update all fields
// //       if (body.vendorName !== undefined) vehicleNegotiation.approval.vendorName = body.vendorName;
// //       if (body.vendorCode !== undefined) vehicleNegotiation.approval.vendorCode = body.vendorCode;
// //       if (body.vendorStatus !== undefined) vehicleNegotiation.approval.vendorStatus = body.vendorStatus;
// //       if (body.rateType !== undefined) vehicleNegotiation.approval.rateType = body.rateType;
// //       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
// //       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
// //       if (body.vehicleNo !== undefined) vehicleNegotiation.approval.vehicleNo = body.vehicleNo;
// //       if (body.mobile !== undefined) vehicleNegotiation.approval.mobile = body.mobile;
// //       if (body.purchaseType !== undefined) vehicleNegotiation.approval.purchaseType = body.purchaseType;
// //       if (body.paymentTerms !== undefined) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
// //       if (body.remarks !== undefined) vehicleNegotiation.approval.remarks = body.remarks;
// //       if (body.memoStatus !== undefined) vehicleNegotiation.approval.memoStatus = body.memoStatus;
// //       if (body.memoFile !== undefined) vehicleNegotiation.approval.memoFile = body.memoFile;

// //       // Set status to Approved
// //       vehicleNegotiation.approval.approvalStatus = 'Approved';
// //       vehicleNegotiation.panelStatus = 'Approved';

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Vehicle negotiation approved with updates",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     else {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid action. Allowed: approve, reject, update-approval, approve-with-update" 
// //       }, { status: 400 });
// //     }

// //   } catch (error) {
// //     console.error("❌ PATCH /vehicle-negotiation error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to update vehicle negotiation status"
// //     }, { status: 500 });
// //   }
// // }

// // import { NextResponse } from "next/server";
// // import connectDb from "@/lib/db";
// // import VehicleNegotiation from "./VehicleNegotiation";
// // import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// // import { getNextVehicleNegotiationNumber } from "./VehicleNegotiationCounter";
// // import mongoose from 'mongoose';

// // // Helper function to format date as DD/MM/YYYY
// // function formatDateDDMMYYYY(date) {
// //   if (!date) return '';
// //   const d = new Date(date);
// //   if (isNaN(d.getTime())) return '';

// //   const day = String(d.getDate()).padStart(2, '0');
// //   const month = String(d.getMonth() + 1).padStart(2, '0');
// //   const year = d.getFullYear();

// //   return `${day}/${month}/${year}`;
// // }

// // // Helper function to validate ObjectId
// // function isValidObjectId(id) {
// //   return id && mongoose.Types.ObjectId.isValid(id);
// // }

// // // ── PERMISSION FUNCTIONS ──

// // function isAuthorized(user) {
// //   if (!user) return false;

// //   // Company admins have full access
// //   if (user.type === "company") return true;

// //   // Admin role has full access
// //   if (user.roles && user.roles.includes("Admin")) return true;

// //   // Check module-based permissions for "Vehicle Negotiation"
// //   const modules = user.modules || {};
// //   const moduleData = modules["Vehicle Negotiation"];

// //   if (!moduleData || !moduleData.selected) return false;

// //   return true;
// // }

// // function hasPermission(user, action) {
// //   if (!user) return false;
// //   if (user.type === "company") return true;
// //   if (user.roles && user.roles.includes("Admin")) return true;

// //   const modules = user.modules || {};
// //   const moduleData = modules["Vehicle Negotiation"];

// //   if (!moduleData || !moduleData.selected) return false;

// //   const permissions = moduleData.permissions || {};
// //   return permissions[action] === true;
// // }

// // async function validateUser(req, requiredAction = null) {
// //   const token = getTokenFromHeader(req);
// //   if (!token) return { error: "Authentication required. Please login.", status: 401 };

// //   try {
// //     const user = verifyJWT(token);
// //     if (!user) return { error: "Invalid or expired token. Please login again.", status: 401 };

// //     // Check if user is authorized at all
// //     if (!isAuthorized(user)) {
// //       return { 
// //         error: "Access denied. You don't have permission to access Vehicle Negotiation.", 
// //         status: 403 
// //       };
// //     }

// //     // If specific action is required, check it
// //     if (requiredAction && !hasPermission(user, requiredAction)) {
// //       return { 
// //         error: `Permission denied: ${requiredAction} action not allowed for Vehicle Negotiation.`, 
// //         status: 403 
// //       };
// //     }

// //     return { user, error: null, status: 200 };
// //   } catch (err) {
// //     console.error("JWT Verification Failed:", err?.message || err);
// //     return { error: "Authentication failed. Please login again.", status: 401 };
// //   }
// // }

// // /* ========================================
// //    GET /api/vehicle-negotiation - Requires 'view' permission
// // ======================================== */
// // export async function GET(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'view');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");
// //     const vnnNo = url.searchParams.get("vnnNo");
// //     const format = url.searchParams.get("format");
// //     const search = url.searchParams.get("search");
// //     const approvalStatus = url.searchParams.get("approvalStatus");
// //     const memoStatus = url.searchParams.get("memoStatus");
// //     const fromDate = url.searchParams.get("fromDate");
// //     const toDate = url.searchParams.get("toDate");

// //     // CASE 1: GET BY VNN NUMBER
// //     if (vnnNo) {
// //       console.log(`📄 GET vehicle negotiation by VNN: ${vnnNo}`);

// //       const vehicleNegotiation = await VehicleNegotiation.findOne({
// //         vnnNo: vnnNo,
// //         companyId: user.companyId
// //       }).lean();

// //       if (!vehicleNegotiation) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Vehicle negotiation not found" 
// //         }, { status: 404 });
// //       }

// //       return NextResponse.json({ 
// //         success: true, 
// //         data: vehicleNegotiation 
// //       }, { status: 200 });
// //     }

// //     // CASE 2: GET BY ID
// //     if (id) {
// //       console.log(`📄 GET single vehicle negotiation: ${id}`);

// //       if (!mongoose.Types.ObjectId.isValid(id)) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Invalid vehicle negotiation ID format" 
// //         }, { status: 400 });
// //       }

// //       const vehicleNegotiation = await VehicleNegotiation.findOne({
// //         _id: id,
// //         companyId: user.companyId
// //       }).lean();

// //       if (!vehicleNegotiation) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Vehicle negotiation not found" 
// //         }, { status: 404 });
// //       }

// //       return NextResponse.json({ 
// //         success: true, 
// //         data: vehicleNegotiation 
// //       }, { status: 200 });
// //     }

// //     // CASE 3: TABLE FORMAT with filters
// //     if (format === 'table') {
// //       console.log("📋 Fetching table format data");

// //       // Build query
// //       let query = { companyId: user.companyId };

// //       // Apply search filter
// //       if (search) {
// //         query.$or = [
// //           { vnnNo: { $regex: search, $options: 'i' } },
// //           { customerName: { $regex: search, $options: 'i' } },
// //           { 'approval.vendorName': { $regex: search, $options: 'i' } },
// //           { branchName: { $regex: search, $options: 'i' } },
// //           { subCompanyName: { $regex: search, $options: 'i' } },
// //           { subCompanyCode: { $regex: search, $options: 'i' } }
// //         ];
// //       }

// //       // Apply approval status filter
// //       if (approvalStatus) {
// //         query['approval.approvalStatus'] = approvalStatus;
// //       }

// //       // Apply memo status filter
// //       if (memoStatus) {
// //         query['approval.memoStatus'] = memoStatus;
// //       }

// //       // Apply date range filters
// //       if (fromDate) {
// //         query.date = { $gte: new Date(fromDate) };
// //       }
// //       if (toDate) {
// //         const endDate = new Date(toDate);
// //         endDate.setHours(23, 59, 59, 999);
// //         query.date = { ...query.date, $lte: endDate };
// //       }

// //       const vehicleNegotiations = await VehicleNegotiation.find(query)
// //         .sort({ date: -1, createdAt: -1 })
// //         .lean();

// //       const tableData = [];

// //       vehicleNegotiations.forEach(vn => {
// //         const formattedDate = vn.date ? formatDateDDMMYYYY(vn.date) : '';

// //         if (vn.orders && vn.orders.length > 0) {
// //           vn.orders.forEach(order => {
// //             tableData.push({
// //               date: formattedDate,
// //               vnn: vn.vnnNo || '',
// //               order: order.orderNo || '',
// //               partyName: order.partyName || vn.customerName || '',
// //               vendorName: vn.approval?.vendorName || '',
// //               vendorCode: vn.approval?.vendorCode || '',
// //               plantCode: order.plantName || order.plantCodeValue || '',
// //               orderType: order.orderType || '',
// //               pinCode: order.pinCode || '',
// //               from: order.fromName || '',
// //               to: order.toName || '',
// //               taluka: order.talukaName || order.taluka || '',
// //               district: order.districtName || '',
// //               state: order.stateName || '',
// //               country: order.countryName || '',
// //               weight: order.weight || 0,
// //               orderStatus: order.status || '',
// //               approval: vn.approval?.approvalStatus || 'Pending',
// //               memo: vn.approval?.memoStatus || 'Pending',
// //               vnId: vn._id.toString(),
// //               orderId: order._id ? order._id.toString() : null,
// //               branchName: vn.branchName || '',
// //               subCompanyName: order.subCompanyName || vn.subCompanyName || '',
// //               subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
// //             });
// //           });
// //         } else {
// //           tableData.push({
// //             date: formattedDate,
// //             vnn: vn.vnnNo || '',
// //             order: '',
// //             partyName: vn.customerName || '',
// //             vendorCode: vn.approval?.vendorCode || '',
// //             vendorName: vn.approval?.vendorName || '',
// //             plantCode: '',
// //             orderType: '',
// //             pinCode: '',
// //             from: '',
// //             to: '',
// //             taluka: '',
// //             district: '',
// //             state: '',
// //             country: '',
// //             weight: 0,
// //             orderStatus: '',
// //             approval: vn.approval?.approvalStatus || 'Pending',
// //             memo: vn.approval?.memoStatus || 'Pending',
// //             vnId: vn._id.toString(),
// //             orderId: null,
// //             branchName: vn.branchName || '',
// //             subCompanyName: vn.subCompanyName || '',
// //             subCompanyCode: vn.subCompanyCode || ''
// //           });
// //         }
// //       });

// //       return NextResponse.json({
// //         success: true,
// //         data: tableData,
// //         total: tableData.length,
// //         message: `Found ${tableData.length} order records`
// //       }, { status: 200 });
// //     }

// //     // CASE 4: REGULAR LIST
// //     const vehicleNegotiations = await VehicleNegotiation.find({
// //       companyId: user.companyId
// //     })
// //       .sort({ createdAt: -1 })
// //       .lean();

// //     return NextResponse.json({
// //       success: true,
// //       data: vehicleNegotiations,
// //       total: vehicleNegotiations.length
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ GET /vehicle-negotiation error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: "Failed to fetch vehicle negotiations",
// //       error: error.message 
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    POST /api/vehicle-negotiation - Requires 'create' permission
// // ======================================== */
// // export async function POST(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'create');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();

// //     console.log("📝 Creating new vehicle negotiation");

// //     // Generate vehicle negotiation number
// //     let vnnNo = await getNextVehicleNegotiationNumber(user.companyId);

// //     // Check if VNN number already exists
// //     const existing = await VehicleNegotiation.findOne({ vnnNo, companyId: user.companyId });
// //     if (existing) {
// //       vnnNo = await getNextVehicleNegotiationNumber(user.companyId);
// //     }

// //     // Process orders with proper null handling for ObjectId fields and sub-company
// //     const processedOrders = (body.orders || []).map(order => ({
// //       orderNo: order.orderNo || '',
// //       orderPanelId: order.orderPanelId || '',
// //       partyName: order.partyName || '',
// //       customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
// //       customerCode: order.customerCode || '',
// //       contactPerson: order.contactPerson || '',
// //       plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
// //       plantName: order.plantName || '',
// //       plantCodeValue: order.plantCodeValue || '',
// //       orderType: order.orderType || 'Sales',
// //       pinCode: order.pinCode || '',
// //       from: order.from && isValidObjectId(order.from) ? order.from : null,
// //       fromName: order.fromName || '',
// //       fromState: order.fromState || '',
// //       to: order.to && isValidObjectId(order.to) ? order.to : null,
// //       toName: order.toName || '',
// //       taluka: order.taluka || '',
// //       talukaName: order.talukaName || '',
// //       country: order.country || '',
// //       countryName: order.countryName || '',
// //       state: order.state || '',
// //       stateName: order.stateName || '',
// //       district: order.district || '',
// //       districtName: order.districtName || '',
// //       weight: Number(order.weight) || 0,
// //       status: order.status || 'Open',
// //       collectionCharges: Number(order.collectionCharges) || 0,
// //       cancellationCharges: order.cancellationCharges || 'Nil',
// //       loadingCharges: order.loadingCharges || 'Nil',
// //       otherCharges: Number(order.otherCharges) || 0,
// //       locationRemark: order.locationRemark || '',
// //       localStatus: order.localStatus || 'unknown',
// //       localStatusLabel: order.localStatusLabel || 'Unknown',
// //       // Sub-company fields for each order
// //       subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
// //       subCompanyName: order.subCompanyName || '',
// //       subCompanyCode: order.subCompanyCode || ''
// //     }));

// //     // Calculate total weight
// //     const totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);

// //     // Validate delivery value
// //     const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
// //     let delivery = body.header?.delivery || 'Normal';
// //     if (!validDeliveryValues.includes(delivery)) {
// //       delivery = 'Normal';
// //     }

// //     // Process selected order panels with sub-company
// //     const selectedOrderPanels = (body.selectedOrderPanels || []).map(panel => ({
// //       _id: panel._id || '',
// //       orderPanelNo: panel.orderPanelNo || '',
// //       subCompanyId: panel.subCompanyId || null,
// //       subCompanyName: panel.subCompanyName || '',
// //       subCompanyCode: panel.subCompanyCode || ''
// //     }));

// //     // Process vendors with purchase type
// //     const processedVendors = (body.vendors || []).map(v => ({
// //       vendorName: v.vendorName || '',
// //       vendorCode: v.vendorCode || '',
// //       purchaseType: v.purchaseType || '',
// //       marketRate: Number(v.marketRate) || 0
// //     }));

// //     // Create new vehicle negotiation with sub-company and approval fields
// //     const newVehicleNegotiation = new VehicleNegotiation({
// //       vnnNo,
// //       branch: body.header?.branch && isValidObjectId(body.header?.branch) ? body.header?.branch : null,
// //       branchName: body.header?.branchName || '',
// //       branchCode: body.header?.branchCode || '',
// //       // Sub-company header fields
// //       subCompanyId: body.header?.subCompanyId && isValidObjectId(body.header?.subCompanyId) ? body.header?.subCompanyId : null,
// //       subCompanyName: body.header?.subCompanyName || '',
// //       subCompanyCode: body.header?.subCompanyCode || '',
// //       delivery: delivery,
// //       date: body.header?.date ? new Date(body.header.date) : new Date(),
// //       customerId: body.header?.customerId && isValidObjectId(body.header?.customerId) ? body.header?.customerId : null,
// //       customerName: body.header?.customerName || '',
// //       customerCode: body.header?.customerCode || '',
// //       contactPerson: body.header?.contactPerson || '',
// //       billingType: body.header?.billingType || 'Multi - Order',
// //       loadingPoints: Number(body.header?.loadingPoints) || 1,
// //       dropPoints: Number(body.header?.dropPoints) || 1,
// //       collectionCharges: Number(body.header?.collectionCharges) || 0,
// //       cancellationCharges: body.header?.cancellationCharges || 'Nil',
// //       loadingCharges: body.header?.loadingCharges || 'Nil',
// //       otherCharges: body.header?.otherCharges || 'Nil',
// //       selectedOrderPanels: selectedOrderPanels,
// //       orders: processedOrders,
// //       totalWeight,
// //       negotiation: {
// //         maxRate: Number(body.negotiation?.maxRate) || 0,
// //         targetRate: Number(body.negotiation?.targetRate) || 0,
// //         purchaseType: body.negotiation?.purchaseType || 'Loading & Unloading',
// //         oldRatePercent: body.negotiation?.oldRatePercent || '',
// //         remarks1: body.negotiation?.remarks1 || '',
// //         remarks2: body.negotiation?.remarks2 || ''
// //       },
// //       vendors: processedVendors,
// //       voiceNote: body.voiceUrl || '',
// //       voiceNoteFile: body.voiceFileInfo || null,

// //       // Complete APPROVAL SECTION with ALL fields from frontend
// //       approval: {
// //         vendorName: body.approval?.vendorName || '',
// //         vendorCode: body.approval?.vendorCode || '',
// //         vendorId: body.approval?.vendorId || null,
// //         vendorStatus: body.approval?.vendorStatus || 'Active',
// //         rateType: body.approval?.rateType || 'Per MT',
// //         finalPerMT: Number(body.approval?.finalPerMT) || 0,
// //         finalFix: Number(body.approval?.finalFix) || 0,
// //         vehicleNo: body.approval?.vehicleNo || '',
// //         vehicleId: body.approval?.vehicleId || '',
// //         vehicleData: body.approval?.vehicleData || null,
// //         mobile: body.approval?.mobile || '',
// //         purchaseType: body.approval?.purchaseType || 'Loading & Unloading',
// //         paymentTerms: body.approval?.paymentTerms || '80 % Advance',
// //         approvalStatus: body.approval?.approvalStatus || 'Pending',
// //         remarks: body.approval?.remarks || '',
// //         memoStatus: body.approval?.memoStatus || 'Pending',
// //         memoFile: body.approval?.memoFile || null
// //       },
// //       companyId: user.companyId,
// //       createdBy: user.id,
// //       panelStatus: 'Draft'
// //     });

// //     await newVehicleNegotiation.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation created successfully",
// //       data: {
// //         _id: newVehicleNegotiation._id,
// //         vnnNo: newVehicleNegotiation.vnnNo
// //       }
// //     }, { status: 201 });

// //   } catch (error) {
// //     console.error("❌ POST /vehicle-negotiation error:", error);

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to create vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    PUT /api/vehicle-negotiation - Requires 'edit' permission
// // ======================================== */
// // export async function PUT(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'edit');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();
// //     const { id } = body;

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(`📝 Updating vehicle negotiation: ${id}`);

// //     // Validate ID format
// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     // Find the vehicle negotiation
// //     const vehicleNegotiation = await VehicleNegotiation.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!vehicleNegotiation) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     // Update header fields including sub-company
// //     if (body.header) {
// //       vehicleNegotiation.branch = body.header.branch && isValidObjectId(body.header.branch) 
// //         ? body.header.branch 
// //         : (vehicleNegotiation.branch || null);
// //       vehicleNegotiation.branchName = body.header.branchName || vehicleNegotiation.branchName || '';
// //       vehicleNegotiation.branchCode = body.header.branchCode || vehicleNegotiation.branchCode || '';

// //       // Update sub-company fields
// //       vehicleNegotiation.subCompanyId = body.header.subCompanyId && isValidObjectId(body.header.subCompanyId) 
// //         ? body.header.subCompanyId 
// //         : (vehicleNegotiation.subCompanyId || null);
// //       vehicleNegotiation.subCompanyName = body.header.subCompanyName || vehicleNegotiation.subCompanyName || '';
// //       vehicleNegotiation.subCompanyCode = body.header.subCompanyCode || vehicleNegotiation.subCompanyCode || '';

// //       const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
// //       let delivery = body.header.delivery || vehicleNegotiation.delivery || 'Normal';
// //       if (!validDeliveryValues.includes(delivery)) {
// //         delivery = 'Normal';
// //       }
// //       vehicleNegotiation.delivery = delivery;

// //       vehicleNegotiation.date = body.header.date ? new Date(body.header.date) : vehicleNegotiation.date;
// //       vehicleNegotiation.customerId = body.header.customerId && isValidObjectId(body.header.customerId) 
// //         ? body.header.customerId 
// //         : (vehicleNegotiation.customerId || null);
// //       vehicleNegotiation.customerName = body.header.customerName || vehicleNegotiation.customerName || '';
// //       vehicleNegotiation.customerCode = body.header.customerCode || vehicleNegotiation.customerCode || '';
// //       vehicleNegotiation.contactPerson = body.header.contactPerson || vehicleNegotiation.contactPerson || '';
// //       vehicleNegotiation.billingType = body.header.billingType || vehicleNegotiation.billingType || 'Multi - Order';
// //       vehicleNegotiation.loadingPoints = Number(body.header.loadingPoints) || vehicleNegotiation.loadingPoints || 1;
// //       vehicleNegotiation.dropPoints = Number(body.header.dropPoints) || vehicleNegotiation.dropPoints || 1;
// //       vehicleNegotiation.collectionCharges = Number(body.header.collectionCharges) || vehicleNegotiation.collectionCharges || 0;
// //       vehicleNegotiation.cancellationCharges = body.header.cancellationCharges || vehicleNegotiation.cancellationCharges || 'Nil';
// //       vehicleNegotiation.loadingCharges = body.header.loadingCharges || vehicleNegotiation.loadingCharges || 'Nil';
// //       vehicleNegotiation.otherCharges = body.header.otherCharges || vehicleNegotiation.otherCharges || 'Nil';
// //     }

// //     // Update selected order panels with sub-company
// //     if (body.selectedOrderPanels) {
// //       vehicleNegotiation.selectedOrderPanels = body.selectedOrderPanels.map(panel => ({
// //         _id: panel._id || '',
// //         orderPanelNo: panel.orderPanelNo || '',
// //         subCompanyId: panel.subCompanyId || null,
// //         subCompanyName: panel.subCompanyName || '',
// //         subCompanyCode: panel.subCompanyCode || ''
// //       }));
// //     }

// //     // Update orders with sub-company
// //     if (body.orders) {
// //       const processedOrders = body.orders.map(order => ({
// //         _id: order._id && isValidObjectId(order._id) 
// //           ? new mongoose.Types.ObjectId(order._id) 
// //           : new mongoose.Types.ObjectId(),
// //         orderNo: order.orderNo || '',
// //         orderPanelId: order.orderPanelId || '',
// //         partyName: order.partyName || '',
// //         customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
// //         customerCode: order.customerCode || '',
// //         contactPerson: order.contactPerson || '',
// //         plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
// //         plantName: order.plantName || '',
// //         plantCodeValue: order.plantCodeValue || '',
// //         orderType: order.orderType || 'Sales',
// //         pinCode: order.pinCode || '',
// //         from: order.from && isValidObjectId(order.from) ? order.from : null,
// //         fromName: order.fromName || '',
// //         fromState: order.fromState || '',
// //         to: order.to && isValidObjectId(order.to) ? order.to : null,
// //         toName: order.toName || '',
// //         taluka: order.taluka || '',
// //         talukaName: order.talukaName || '',
// //         country: order.country || '',
// //         countryName: order.countryName || '',
// //         state: order.state || '',
// //         stateName: order.stateName || '',
// //         district: order.district || '',
// //         districtName: order.districtName || '',
// //         weight: Number(order.weight) || 0,
// //         status: order.status || 'Open',
// //         collectionCharges: Number(order.collectionCharges) || 0,
// //         cancellationCharges: order.cancellationCharges || 'Nil',
// //         loadingCharges: order.loadingCharges || 'Nil',
// //         otherCharges: Number(order.otherCharges) || 0,
// //         locationRemark: order.locationRemark || '',
// //         localStatus: order.localStatus || 'unknown',
// //         localStatusLabel: order.localStatusLabel || 'Unknown',
// //         // Sub-company fields for each order
// //         subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
// //         subCompanyName: order.subCompanyName || '',
// //         subCompanyCode: order.subCompanyCode || ''
// //       }));

// //       vehicleNegotiation.orders = processedOrders;
// //       vehicleNegotiation.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
// //     }

// //     // Update negotiation
// //     if (body.negotiation) {
// //       vehicleNegotiation.negotiation = {
// //         maxRate: Number(body.negotiation.maxRate) || vehicleNegotiation.negotiation?.maxRate || 0,
// //         targetRate: Number(body.negotiation.targetRate) || vehicleNegotiation.negotiation?.targetRate || 0,
// //         purchaseType: body.negotiation.purchaseType || vehicleNegotiation.negotiation?.purchaseType || 'Loading & Unloading',
// //         oldRatePercent: body.negotiation.oldRatePercent || vehicleNegotiation.negotiation?.oldRatePercent || '',
// //         remarks1: body.negotiation.remarks1 || vehicleNegotiation.negotiation?.remarks1 || '',
// //         remarks2: body.negotiation.remarks2 || vehicleNegotiation.negotiation?.remarks2 || ''
// //       };
// //     }

// //     // Update vendors with purchase type
// //     if (body.vendors) {
// //       vehicleNegotiation.vendors = body.vendors.map(v => ({
// //         _id: v._id && isValidObjectId(v._id) 
// //           ? new mongoose.Types.ObjectId(v._id) 
// //           : new mongoose.Types.ObjectId(),
// //         vendorName: v.vendorName || '',
// //         vendorCode: v.vendorCode || '',
// //         purchaseType: v.purchaseType || '',
// //         marketRate: Number(v.marketRate) || 0
// //       }));
// //     }

// //     // Update voice note
// //     if (body.voiceUrl !== undefined) vehicleNegotiation.voiceNote = body.voiceUrl;
// //     if (body.voiceFileInfo) vehicleNegotiation.voiceNoteFile = body.voiceFileInfo;

// //     // Update approval with ALL fields
// //     if (body.approval) {
// //       const currentApproval = vehicleNegotiation.approval || {};

// //       const updatedApproval = {
// //         vendorName: body.approval.vendorName !== undefined ? body.approval.vendorName : (currentApproval.vendorName || ''),
// //         vendorCode: body.approval.vendorCode !== undefined ? body.approval.vendorCode : (currentApproval.vendorCode || ''),
// //         vendorId: body.approval.vendorId !== undefined ? body.approval.vendorId : (currentApproval.vendorId || null),
// //         vendorStatus: body.approval.vendorStatus !== undefined ? body.approval.vendorStatus : (currentApproval.vendorStatus || 'Active'),
// //         rateType: body.approval.rateType !== undefined ? body.approval.rateType : (currentApproval.rateType || 'Per MT'),
// //         finalPerMT: body.approval.finalPerMT !== undefined ? Number(body.approval.finalPerMT) : (currentApproval.finalPerMT || 0),
// //         finalFix: body.approval.finalFix !== undefined ? Number(body.approval.finalFix) : (currentApproval.finalFix || 0),
// //         vehicleNo: body.approval.vehicleNo !== undefined ? body.approval.vehicleNo : (currentApproval.vehicleNo || ''),
// //         vehicleId: body.approval.vehicleId !== undefined ? body.approval.vehicleId : (currentApproval.vehicleId || ''),
// //         vehicleData: body.approval.vehicleData !== undefined ? body.approval.vehicleData : (currentApproval.vehicleData || null),
// //         mobile: body.approval.mobile !== undefined ? body.approval.mobile : (currentApproval.mobile || ''),
// //         purchaseType: body.approval.purchaseType !== undefined ? body.approval.purchaseType : (currentApproval.purchaseType || 'Loading & Unloading'),
// //         paymentTerms: body.approval.paymentTerms !== undefined ? body.approval.paymentTerms : (currentApproval.paymentTerms || '80 % Advance'),
// //         approvalStatus: body.approval.approvalStatus !== undefined ? body.approval.approvalStatus : (currentApproval.approvalStatus || 'Pending'),
// //         remarks: body.approval.remarks !== undefined ? body.approval.remarks : (currentApproval.remarks || ''),
// //         memoStatus: body.approval.memoStatus !== undefined ? body.approval.memoStatus : (currentApproval.memoStatus || 'Pending'),
// //       };

// //       // Handle memoFile
// //       if (body.approval.memoFile !== undefined) {
// //         if (body.approval.memoFile && typeof body.approval.memoFile === 'object') {
// //           const hasFileData = body.approval.memoFile.filePath || 
// //                              body.approval.memoFile.filename || 
// //                              body.approval.memoFile.originalName;

// //           if (hasFileData) {
// //             updatedApproval.memoFile = {
// //               filePath: body.approval.memoFile.filePath || '',
// //               fullPath: body.approval.memoFile.fullPath || '',
// //               filename: body.approval.memoFile.filename || '',
// //               originalName: body.approval.memoFile.originalName || '',
// //               size: Number(body.approval.memoFile.size) || 0,
// //               mimeType: body.approval.memoFile.mimeType || '',
// //               uploadedAt: body.approval.memoFile.uploadedAt || new Date()
// //             };
// //           } else {
// //             updatedApproval.memoFile = null;
// //           }
// //         } else if (body.approval.memoFile === null) {
// //           updatedApproval.memoFile = null;
// //         } else if (currentApproval.memoFile) {
// //           updatedApproval.memoFile = currentApproval.memoFile;
// //         }
// //       } else if (currentApproval.memoFile) {
// //         updatedApproval.memoFile = currentApproval.memoFile;
// //       }

// //       vehicleNegotiation.approval = updatedApproval;
// //     }

// //     // Save the updated vehicle negotiation
// //     await vehicleNegotiation.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation updated successfully",
// //       data: {
// //         _id: vehicleNegotiation._id,
// //         vnnNo: vehicleNegotiation.vnnNo
// //       }
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ PUT /vehicle-negotiation error:", error);

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to update vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    DELETE /api/vehicle-negotiation - Requires 'delete' permission
// // ======================================== */
// // export async function DELETE(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'delete');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(`🗑️ Deleting vehicle negotiation: ${id}`);

// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     const result = await VehicleNegotiation.deleteOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (result.deletedCount === 0) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation deleted successfully" 
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ DELETE /vehicle-negotiation error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to delete vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    PATCH /api/vehicle-negotiation - Requires 'approve' permission
// // ======================================== */
// // export async function PATCH(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'approve');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();
// //     const { id, action } = body;

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(`📝 Updating vehicle negotiation status: ${id} - Action: ${action}`);

// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     const vehicleNegotiation = await VehicleNegotiation.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!vehicleNegotiation) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     // Handle approve action
// //     if (action === 'approve') {
// //       // Update approval status
// //       vehicleNegotiation.approval.approvalStatus = 'Approved';
// //       vehicleNegotiation.panelStatus = 'Approved';

// //       // You can also update other fields if needed
// //       if (body.vendorName) vehicleNegotiation.approval.vendorName = body.vendorName;
// //       if (body.vendorCode) vehicleNegotiation.approval.vendorCode = body.vendorCode;
// //       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
// //       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
// //       if (body.vehicleNo) vehicleNegotiation.approval.vehicleNo = body.vehicleNo;
// //       if (body.mobile) vehicleNegotiation.approval.mobile = body.mobile;
// //       if (body.purchaseType) vehicleNegotiation.approval.purchaseType = body.purchaseType;
// //       if (body.paymentTerms) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
// //       if (body.remarks) vehicleNegotiation.approval.remarks = body.remarks;
// //       if (body.memoStatus) vehicleNegotiation.approval.memoStatus = body.memoStatus;

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Vehicle negotiation approved successfully",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus,
// //           panelStatus: vehicleNegotiation.panelStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     // Handle reject action
// //     else if (action === 'reject') {
// //       vehicleNegotiation.approval.approvalStatus = 'Reject';
// //       vehicleNegotiation.panelStatus = 'Rejected';

// //       if (body.remarks) vehicleNegotiation.approval.remarks = body.remarks;

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Vehicle negotiation rejected successfully",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus,
// //           panelStatus: vehicleNegotiation.panelStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     // Handle update-approval action (for editing approval details without changing status)
// //     else if (action === 'update-approval') {
// //       const currentApproval = vehicleNegotiation.approval || {};

// //       // Update only the fields that are provided
// //       if (body.vendorName !== undefined) vehicleNegotiation.approval.vendorName = body.vendorName;
// //       if (body.vendorCode !== undefined) vehicleNegotiation.approval.vendorCode = body.vendorCode;
// //       if (body.vendorStatus !== undefined) vehicleNegotiation.approval.vendorStatus = body.vendorStatus;
// //       if (body.rateType !== undefined) vehicleNegotiation.approval.rateType = body.rateType;
// //       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
// //       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
// //       if (body.vehicleNo !== undefined) vehicleNegotiation.approval.vehicleNo = body.vehicleNo;
// //       if (body.vehicleId !== undefined) vehicleNegotiation.approval.vehicleId = body.vehicleId;
// //       if (body.vehicleData !== undefined) vehicleNegotiation.approval.vehicleData = body.vehicleData;
// //       if (body.mobile !== undefined) vehicleNegotiation.approval.mobile = body.mobile;
// //       if (body.purchaseType !== undefined) vehicleNegotiation.approval.purchaseType = body.purchaseType;
// //       if (body.paymentTerms !== undefined) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
// //       if (body.remarks !== undefined) vehicleNegotiation.approval.remarks = body.remarks;
// //       if (body.memoStatus !== undefined) vehicleNegotiation.approval.memoStatus = body.memoStatus;
// //       if (body.memoFile !== undefined) vehicleNegotiation.approval.memoFile = body.memoFile;

// //       // Keep existing approval status
// //       if (body.approvalStatus === undefined) {
// //         vehicleNegotiation.approval.approvalStatus = currentApproval.approvalStatus || 'Pending';
// //       } else {
// //         vehicleNegotiation.approval.approvalStatus = body.approvalStatus;
// //       }

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Approval details updated successfully",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     // Handle approve-with-update action (approve and update details)
// //     else if (action === 'approve-with-update') {
// //       // Update all fields
// //       if (body.vendorName !== undefined) vehicleNegotiation.approval.vendorName = body.vendorName;
// //       if (body.vendorCode !== undefined) vehicleNegotiation.approval.vendorCode = body.vendorCode;
// //       if (body.vendorStatus !== undefined) vehicleNegotiation.approval.vendorStatus = body.vendorStatus;
// //       if (body.rateType !== undefined) vehicleNegotiation.approval.rateType = body.rateType;
// //       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
// //       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
// //       if (body.vehicleNo !== undefined) vehicleNegotiation.approval.vehicleNo = body.vehicleNo;
// //       if (body.mobile !== undefined) vehicleNegotiation.approval.mobile = body.mobile;
// //       if (body.purchaseType !== undefined) vehicleNegotiation.approval.purchaseType = body.purchaseType;
// //       if (body.paymentTerms !== undefined) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
// //       if (body.remarks !== undefined) vehicleNegotiation.approval.remarks = body.remarks;
// //       if (body.memoStatus !== undefined) vehicleNegotiation.approval.memoStatus = body.memoStatus;
// //       if (body.memoFile !== undefined) vehicleNegotiation.approval.memoFile = body.memoFile;

// //       // Set status to Approved
// //       vehicleNegotiation.approval.approvalStatus = 'Approved';
// //       vehicleNegotiation.panelStatus = 'Approved';

// //       await vehicleNegotiation.save();

// //       return NextResponse.json({ 
// //         success: true, 
// //         message: "Vehicle negotiation approved with updates",
// //         data: {
// //           _id: vehicleNegotiation._id,
// //           vnnNo: vehicleNegotiation.vnnNo,
// //           approvalStatus: vehicleNegotiation.approval.approvalStatus
// //         }
// //       }, { status: 200 });
// //     }

// //     else {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid action. Allowed: approve, reject, update-approval, approve-with-update" 
// //       }, { status: 400 });
// //     }

// //   } catch (error) {
// //     console.error("❌ PATCH /vehicle-negotiation error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to update vehicle negotiation status"
// //     }, { status: 500 });
// //   }
// // }

// import { NextResponse } from "next/server";
// import connectDb from "@/lib/db";
// import VehicleNegotiation from "./VehicleNegotiation";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import { getNextVehicleNegotiationNumber } from "./VehicleNegotiationCounter";
// import mongoose from 'mongoose';

// // Helper function to format date as DD/MM/YYYY
// function formatDateDDMMYYYY(date) {
//   if (!date) return '';
//   const d = new Date(date);
//   if (isNaN(d.getTime())) return '';

//   const day = String(d.getDate()).padStart(2, '0');
//   const month = String(d.getMonth() + 1).padStart(2, '0');
//   const year = d.getFullYear();

//   return `${day}/${month}/${year}`;
// }

// // Helper function to validate ObjectId
// function isValidObjectId(id) {
//   return id && mongoose.Types.ObjectId.isValid(id);
// }

// // ── PERMISSION FUNCTIONS ──

// function isAuthorized(user) {
//   if (!user) return false;

//   // Company admins have full access
//   if (user.type === "company") return true;

//   // Admin role has full access
//   if (user.roles && user.roles.includes("Admin")) return true;

//   // Check module-based permissions for "Vehicle Negotiation"
//   const modules = user.modules || {};
//   const moduleData = modules["Vehicle Negotiation"];

//   if (!moduleData || !moduleData.selected) return false;

//   return true;
// }

// function hasPermission(user, action) {
//   if (!user) return false;
//   if (user.type === "company") return true;
//   if (user.roles && user.roles.includes("Admin")) return true;

//   const modules = user.modules || {};
//   const moduleData = modules["Vehicle Negotiation"];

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

//     // Check if user is authorized at all
//     if (!isAuthorized(user)) {
//       return { 
//         error: "Access denied. You don't have permission to access Vehicle Negotiation.", 
//         status: 403 
//       };
//     }

//     // If specific action is required, check it
//     if (requiredAction && !hasPermission(user, requiredAction)) {
//       return { 
//         error: `Permission denied: ${requiredAction} action not allowed for Vehicle Negotiation.`, 
//         status: 403 
//       };
//     }

//     return { user, error: null, status: 200 };
//   } catch (err) {
//     console.error("JWT Verification Failed:", err?.message || err);
//     return { error: "Authentication failed. Please login again.", status: 401 };
//   }
// }

// /* ========================================
//    GET /api/vehicle-negotiation - Requires 'view' permission
// ======================================== */
// export async function GET(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'view');
//     if (error) {
//       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
//     }

//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");
//     const vnnNo = url.searchParams.get("vnnNo");
//     const format = url.searchParams.get("format");
//     const search = url.searchParams.get("search");
//     const approvalStatus = url.searchParams.get("approvalStatus");
//     const memoStatus = url.searchParams.get("memoStatus");
//     const fromDate = url.searchParams.get("fromDate");
//     const toDate = url.searchParams.get("toDate");

//     // CASE 1: GET BY VNN NUMBER
//     if (vnnNo) {
//       console.log(`📄 GET vehicle negotiation by VNN: ${vnnNo}`);

//       const vehicleNegotiation = await VehicleNegotiation.findOne({
//         vnnNo: vnnNo,
//         companyId: user.companyId
//       }).lean();

//       if (!vehicleNegotiation) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Vehicle negotiation not found" 
//         }, { status: 404 });
//       }

//       return NextResponse.json({ 
//         success: true, 
//         data: vehicleNegotiation 
//       }, { status: 200 });
//     }

//     // CASE 2: GET BY ID
//     if (id) {
//       console.log(`📄 GET single vehicle negotiation: ${id}`);

//       if (!mongoose.Types.ObjectId.isValid(id)) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Invalid vehicle negotiation ID format" 
//         }, { status: 400 });
//       }

//       const vehicleNegotiation = await VehicleNegotiation.findOne({
//         _id: id,
//         companyId: user.companyId
//       }).lean();

//       if (!vehicleNegotiation) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Vehicle negotiation not found" 
//         }, { status: 404 });
//       }

//       return NextResponse.json({ 
//         success: true, 
//         data: vehicleNegotiation 
//       }, { status: 200 });
//     }

//     // CASE 3: TABLE FORMAT with filters
//     if (format === 'table') {
//       console.log("📋 Fetching table format data");

//       // Build query
//       let query = { companyId: user.companyId };

//       // Apply search filter
//       if (search) {
//         query.$or = [
//           { vnnNo: { $regex: search, $options: 'i' } },
//           { customerName: { $regex: search, $options: 'i' } },
//           { 'approval.vendorName': { $regex: search, $options: 'i' } },
//           { branchName: { $regex: search, $options: 'i' } },
//           { subCompanyName: { $regex: search, $options: 'i' } },
//           { subCompanyCode: { $regex: search, $options: 'i' } }
//         ];
//       }

//       // Apply approval status filter - check all three parts
//       if (approvalStatus) {
//         query.$or = query.$or || [];
//         query.$or.push(
//           { 'approval.part1Status': approvalStatus },
//           { 'approval.part2Status': approvalStatus },
//           { 'approval.part3Status': approvalStatus }
//         );
//       }

//       // Apply memo status filter
//       if (memoStatus) {
//         query['approval.memoStatus'] = memoStatus;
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

//       const vehicleNegotiations = await VehicleNegotiation.find(query)
//         .sort({ date: -1, createdAt: -1 })
//         .lean();

//       const tableData = [];

//       vehicleNegotiations.forEach(vn => {
//         const formattedDate = vn.date ? formatDateDDMMYYYY(vn.date) : '';
//         // Use part1Status as the main approval for display
//         const displayApproval = vn.approval?.part1Status || 'Pending';

//         if (vn.orders && vn.orders.length > 0) {
//           vn.orders.forEach(order => {
//             tableData.push({
//               date: formattedDate,
//               vnn: vn.vnnNo || '',
//               order: order.orderNo || '',
//               partyName: order.partyName || vn.customerName || '',
//               vendorName: vn.approval?.vendorName || '',
//               vendorCode: vn.approval?.vendorCode || '',
//               plantCode: order.plantName || order.plantCodeValue || '',
//               orderType: order.orderType || '',
//               pinCode: order.pinCode || '',
//               from: order.fromName || '',
//               to: order.toName || '',
//               taluka: order.talukaName || order.taluka || '',
//               district: order.districtName || '',
//               state: order.stateName || '',
//               country: order.countryName || '',
//               weight: order.weight || 0,
//               orderStatus: order.status || '',
//               approval: displayApproval,
//               memo: vn.approval?.memoStatus || 'Pending',
//               vnId: vn._id.toString(),
//               orderId: order._id ? order._id.toString() : null,
//               branchName: vn.branchName || '',
//               subCompanyName: order.subCompanyName || vn.subCompanyName || '',
//               subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
//             });
//           });
//         } else {
//           tableData.push({
//             date: formattedDate,
//             vnn: vn.vnnNo || '',
//             order: '',
//             partyName: vn.customerName || '',
//             vendorCode: vn.approval?.vendorCode || '',
//             vendorName: vn.approval?.vendorName || '',
//             plantCode: '',
//             orderType: '',
//             pinCode: '',
//             from: '',
//             to: '',
//             taluka: '',
//             district: '',
//             state: '',
//             country: '',
//             weight: 0,
//             orderStatus: '',
//             approval: displayApproval,
//             memo: vn.approval?.memoStatus || 'Pending',
//             vnId: vn._id.toString(),
//             orderId: null,
//             branchName: vn.branchName || '',
//             subCompanyName: vn.subCompanyName || '',
//             subCompanyCode: vn.subCompanyCode || ''
//           });
//         }
//       });

//       return NextResponse.json({
//         success: true,
//         data: tableData,
//         total: tableData.length,
//         message: `Found ${tableData.length} order records`
//       }, { status: 200 });
//     }

//     // CASE 4: REGULAR LIST
//     const vehicleNegotiations = await VehicleNegotiation.find({
//       companyId: user.companyId
//     })
//       .sort({ createdAt: -1 })
//       .lean();

//     return NextResponse.json({
//       success: true,
//       data: vehicleNegotiations,
//       total: vehicleNegotiations.length
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ GET /vehicle-negotiation error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: "Failed to fetch vehicle negotiations",
//       error: error.message 
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    POST /api/vehicle-negotiation - Requires 'create' permission
// ======================================== */
// export async function POST(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'create');
//     if (error) {
//       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
//     }

//     const body = await req.json();

//     console.log("📝 Creating new vehicle negotiation");

//     // Generate vehicle negotiation number
//     let vnnNo = await getNextVehicleNegotiationNumber(user.companyId);

//     // Check if VNN number already exists
//     const existing = await VehicleNegotiation.findOne({ vnnNo, companyId: user.companyId });
//     if (existing) {
//       vnnNo = await getNextVehicleNegotiationNumber(user.companyId);
//     }

//     // Process orders with proper null handling for ObjectId fields and sub-company
//     const processedOrders = (body.orders || []).map(order => ({
//       orderNo: order.orderNo || '',
//       orderPanelId: order.orderPanelId || '',
//       partyName: order.partyName || '',
//       customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
//       customerCode: order.customerCode || '',
//       contactPerson: order.contactPerson || '',
//       plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
//       plantName: order.plantName || '',
//       plantCodeValue: order.plantCodeValue || '',
//       orderType: order.orderType || 'Sales',
//       pinCode: order.pinCode || '',
//       from: order.from && isValidObjectId(order.from) ? order.from : null,
//       fromName: order.fromName || '',
//       fromState: order.fromState || '',
//       to: order.to && isValidObjectId(order.to) ? order.to : null,
//       toName: order.toName || '',
//       taluka: order.taluka || '',
//       talukaName: order.talukaName || '',
//       country: order.country || '',
//       countryName: order.countryName || '',
//       state: order.state || '',
//       stateName: order.stateName || '',
//       district: order.district || '',
//       districtName: order.districtName || '',
//       weight: Number(order.weight) || 0,
//       status: order.status || 'Open',
//       collectionCharges: Number(order.collectionCharges) || 0,
//       cancellationCharges: order.cancellationCharges || 'Nil',
//       loadingCharges: order.loadingCharges || 'Nil',
//       otherCharges: Number(order.otherCharges) || 0,
//       locationRemark: order.locationRemark || '',
//       localStatus: order.localStatus || 'unknown',
//       localStatusLabel: order.localStatusLabel || 'Unknown',
//       // Sub-company fields for each order
//       subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
//       subCompanyName: order.subCompanyName || '',
//       subCompanyCode: order.subCompanyCode || ''
//     }));

//     // Calculate total weight
//     const totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);

//     // Validate delivery value
//     const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
//     let delivery = body.header?.delivery || 'Normal';
//     if (!validDeliveryValues.includes(delivery)) {
//       delivery = 'Normal';
//     }

//     // Process selected order panels with sub-company
//     const selectedOrderPanels = (body.selectedOrderPanels || []).map(panel => ({
//       _id: panel._id || '',
//       orderPanelNo: panel.orderPanelNo || '',
//       subCompanyId: panel.subCompanyId || null,
//       subCompanyName: panel.subCompanyName || '',
//       subCompanyCode: panel.subCompanyCode || ''
//     }));

//     // Process vendors with purchase type
//     const processedVendors = (body.vendors || []).map(v => ({
//       vendorName: v.vendorName || '',
//       vendorCode: v.vendorCode || '',
//       purchaseType: v.purchaseType || '',
//       marketRate: Number(v.marketRate) || 0
//     }));

//     // Create new vehicle negotiation with separate approval fields
//     const newVehicleNegotiation = new VehicleNegotiation({
//       vnnNo,
//       branch: body.header?.branch && isValidObjectId(body.header?.branch) ? body.header?.branch : null,
//       branchName: body.header?.branchName || '',
//       branchCode: body.header?.branchCode || '',
//       // Sub-company header fields
//       subCompanyId: body.header?.subCompanyId && isValidObjectId(body.header?.subCompanyId) ? body.header?.subCompanyId : null,
//       subCompanyName: body.header?.subCompanyName || '',
//       subCompanyCode: body.header?.subCompanyCode || '',
//       delivery: delivery,
//       date: body.header?.date ? new Date(body.header.date) : new Date(),
//       customerId: body.header?.customerId && isValidObjectId(body.header?.customerId) ? body.header?.customerId : null,
//       customerName: body.header?.customerName || '',
//       customerCode: body.header?.customerCode || '',
//       contactPerson: body.header?.contactPerson || '',
//       billingType: body.header?.billingType || 'Multi - Order',
//       loadingPoints: Number(body.header?.loadingPoints) || 1,
//       dropPoints: Number(body.header?.dropPoints) || 1,
//       collectionCharges: Number(body.header?.collectionCharges) || 0,
//       cancellationCharges: body.header?.cancellationCharges || 'Nil',
//       loadingCharges: body.header?.loadingCharges || 'Nil',
//       otherCharges: body.header?.otherCharges || 'Nil',
//       selectedOrderPanels: selectedOrderPanels,
//       orders: processedOrders,
//       totalWeight,
//       negotiation: {
//         maxRate: Number(body.negotiation?.maxRate) || 0,
//         targetRate: Number(body.negotiation?.targetRate) || 0,
//         purchaseType: body.negotiation?.purchaseType || 'Loading & Unloading',
//         oldRatePercent: body.negotiation?.oldRatePercent || '',
//         remarks1: body.negotiation?.remarks1 || '',
//         remarks2: body.negotiation?.remarks2 || ''
//       },
//       vendors: processedVendors,
//       voiceNote: body.voiceUrl || '',
//       voiceNoteFile: body.voiceFileInfo || null,

//       // APPROVAL SECTION WITH SEPARATE FIELDS FOR EACH PART
//       approval: {
//         // Part 1 Approval
//         part1Status: 'Pending',
//         part1Remarks: body.approval?.part1Remarks || '',
//         // Part 2 Approval
//         part2Status: body.approval?.part2Status || 'Pending',
//         part2Remarks: body.approval?.part2Remarks || '',
//         // Part 3 Approval
//         part3Status: 'Pending',
//         part3Remarks: body.approval?.part3Remarks || '',
//         // Shared fields
//         vendorName: body.approval?.vendorName || '',
//         vendorCode: body.approval?.vendorCode || '',
//         vendorId: body.approval?.vendorId || null,
//         vendorStatus: body.approval?.vendorStatus || 'Active',
//         rateType: body.approval?.rateType || 'Per MT',
//         finalPerMT: Number(body.approval?.finalPerMT) || 0,
//         finalFix: Number(body.approval?.finalFix) || 0,
//         vehicleNo: body.approval?.vehicleNo || '',
//         vehicleId: body.approval?.vehicleId || '',
//         vehicleData: body.approval?.vehicleData || null,
//         mobile: body.approval?.mobile || '',
//         purchaseType: body.approval?.purchaseType || 'Loading & Unloading',
//         paymentTerms: body.approval?.paymentTerms || '80 % Advance',
//         memoStatus: body.approval?.memoStatus || 'Pending',
//         memoFile: body.approval?.memoFile || null
//       },
//       companyId: user.companyId,
//       createdBy: user.id,
//       panelStatus: 'Draft'
//     });

//     await newVehicleNegotiation.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: "Vehicle negotiation created successfully",
//       data: {
//         _id: newVehicleNegotiation._id,
//         vnnNo: newVehicleNegotiation.vnnNo
//       }
//     }, { status: 201 });

//   } catch (error) {
//     console.error("❌ POST /vehicle-negotiation error:", error);

//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return NextResponse.json({ 
//         success: false, 
//         message: messages.join(', ') 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to create vehicle negotiation"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PUT /api/vehicle-negotiation - Requires 'edit' permission
// ======================================== */
// // export async function PUT(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req, 'edit');
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
// //     }

// //     const body = await req.json();
// //     const { id } = body;

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation ID is required" 
// //       }, { status: 400 });
// //     }

// //     console.log(`📝 Updating vehicle negotiation: ${id}`);

// //     // Validate ID format
// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid vehicle negotiation ID format" 
// //       }, { status: 400 });
// //     }

// //     // Find the vehicle negotiation
// //     const vehicleNegotiation = await VehicleNegotiation.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!vehicleNegotiation) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Vehicle negotiation not found" 
// //       }, { status: 404 });
// //     }

// //     // Update header fields including sub-company
// //     if (body.header) {
// //       vehicleNegotiation.branch = body.header.branch && isValidObjectId(body.header.branch) 
// //         ? body.header.branch 
// //         : (vehicleNegotiation.branch || null);
// //       vehicleNegotiation.branchName = body.header.branchName || vehicleNegotiation.branchName || '';
// //       vehicleNegotiation.branchCode = body.header.branchCode || vehicleNegotiation.branchCode || '';

// //       // Update sub-company fields
// //       vehicleNegotiation.subCompanyId = body.header.subCompanyId && isValidObjectId(body.header.subCompanyId) 
// //         ? body.header.subCompanyId 
// //         : (vehicleNegotiation.subCompanyId || null);
// //       vehicleNegotiation.subCompanyName = body.header.subCompanyName || vehicleNegotiation.subCompanyName || '';
// //       vehicleNegotiation.subCompanyCode = body.header.subCompanyCode || vehicleNegotiation.subCompanyCode || '';

// //       const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
// //       let delivery = body.header.delivery || vehicleNegotiation.delivery || 'Normal';
// //       if (!validDeliveryValues.includes(delivery)) {
// //         delivery = 'Normal';
// //       }
// //       vehicleNegotiation.delivery = delivery;

// //       vehicleNegotiation.date = body.header.date ? new Date(body.header.date) : vehicleNegotiation.date;
// //       vehicleNegotiation.customerId = body.header.customerId && isValidObjectId(body.header.customerId) 
// //         ? body.header.customerId 
// //         : (vehicleNegotiation.customerId || null);
// //       vehicleNegotiation.customerName = body.header.customerName || vehicleNegotiation.customerName || '';
// //       vehicleNegotiation.customerCode = body.header.customerCode || vehicleNegotiation.customerCode || '';
// //       vehicleNegotiation.contactPerson = body.header.contactPerson || vehicleNegotiation.contactPerson || '';
// //       vehicleNegotiation.billingType = body.header.billingType || vehicleNegotiation.billingType || 'Multi - Order';
// //       vehicleNegotiation.loadingPoints = Number(body.header.loadingPoints) || vehicleNegotiation.loadingPoints || 1;
// //       vehicleNegotiation.dropPoints = Number(body.header.dropPoints) || vehicleNegotiation.dropPoints || 1;
// //       vehicleNegotiation.collectionCharges = Number(body.header.collectionCharges) || vehicleNegotiation.collectionCharges || 0;
// //       vehicleNegotiation.cancellationCharges = body.header.cancellationCharges || vehicleNegotiation.cancellationCharges || 'Nil';
// //       vehicleNegotiation.loadingCharges = body.header.loadingCharges || vehicleNegotiation.loadingCharges || 'Nil';
// //       vehicleNegotiation.otherCharges = body.header.otherCharges || vehicleNegotiation.otherCharges || 'Nil';
// //     }

// //     // Update selected order panels with sub-company
// //     if (body.selectedOrderPanels) {
// //       vehicleNegotiation.selectedOrderPanels = body.selectedOrderPanels.map(panel => ({
// //         _id: panel._id || '',
// //         orderPanelNo: panel.orderPanelNo || '',
// //         subCompanyId: panel.subCompanyId || null,
// //         subCompanyName: panel.subCompanyName || '',
// //         subCompanyCode: panel.subCompanyCode || ''
// //       }));
// //     }

// //     // Update orders with sub-company
// //     if (body.orders) {
// //       const processedOrders = body.orders.map(order => ({
// //         _id: order._id && isValidObjectId(order._id) 
// //           ? new mongoose.Types.ObjectId(order._id) 
// //           : new mongoose.Types.ObjectId(),
// //         orderNo: order.orderNo || '',
// //         orderPanelId: order.orderPanelId || '',
// //         partyName: order.partyName || '',
// //         customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
// //         customerCode: order.customerCode || '',
// //         contactPerson: order.contactPerson || '',
// //         plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
// //         plantName: order.plantName || '',
// //         plantCodeValue: order.plantCodeValue || '',
// //         orderType: order.orderType || 'Sales',
// //         pinCode: order.pinCode || '',
// //         from: order.from && isValidObjectId(order.from) ? order.from : null,
// //         fromName: order.fromName || '',
// //         fromState: order.fromState || '',
// //         to: order.to && isValidObjectId(order.to) ? order.to : null,
// //         toName: order.toName || '',
// //         taluka: order.taluka || '',
// //         talukaName: order.talukaName || '',
// //         country: order.country || '',
// //         countryName: order.countryName || '',
// //         state: order.state || '',
// //         stateName: order.stateName || '',
// //         district: order.district || '',
// //         districtName: order.districtName || '',
// //         weight: Number(order.weight) || 0,
// //         status: order.status || 'Open',
// //         collectionCharges: Number(order.collectionCharges) || 0,
// //         cancellationCharges: order.cancellationCharges || 'Nil',
// //         loadingCharges: order.loadingCharges || 'Nil',
// //         otherCharges: Number(order.otherCharges) || 0,
// //         locationRemark: order.locationRemark || '',
// //         localStatus: order.localStatus || 'unknown',
// //         localStatusLabel: order.localStatusLabel || 'Unknown',
// //         // Sub-company fields for each order
// //         subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
// //         subCompanyName: order.subCompanyName || '',
// //         subCompanyCode: order.subCompanyCode || ''
// //       }));

// //       vehicleNegotiation.orders = processedOrders;
// //       vehicleNegotiation.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
// //     }

// //     // Update negotiation
// //     if (body.negotiation) {
// //       vehicleNegotiation.negotiation = {
// //         maxRate: Number(body.negotiation.maxRate) || vehicleNegotiation.negotiation?.maxRate || 0,
// //         targetRate: Number(body.negotiation.targetRate) || vehicleNegotiation.negotiation?.targetRate || 0,
// //         purchaseType: body.negotiation.purchaseType || vehicleNegotiation.negotiation?.purchaseType || 'Loading & Unloading',
// //         oldRatePercent: body.negotiation.oldRatePercent || vehicleNegotiation.negotiation?.oldRatePercent || '',
// //         remarks1: body.negotiation.remarks1 || vehicleNegotiation.negotiation?.remarks1 || '',
// //         remarks2: body.negotiation.remarks2 || vehicleNegotiation.negotiation?.remarks2 || ''
// //       };
// //     }

// //     // Update vendors with purchase type
// //     if (body.vendors) {
// //       vehicleNegotiation.vendors = body.vendors.map(v => ({
// //         _id: v._id && isValidObjectId(v._id) 
// //           ? new mongoose.Types.ObjectId(v._id) 
// //           : new mongoose.Types.ObjectId(),
// //         vendorName: v.vendorName || '',
// //         vendorCode: v.vendorCode || '',
// //         purchaseType: v.purchaseType || '',
// //         marketRate: Number(v.marketRate) || 0
// //       }));
// //     }

// //     // Update voice note
// //     if (body.voiceUrl !== undefined) vehicleNegotiation.voiceNote = body.voiceUrl;
// //     if (body.voiceFileInfo) vehicleNegotiation.voiceNoteFile = body.voiceFileInfo;

// //     // ============================================
// //     // UPDATE APPROVAL WITH SEPARATE FIELDS
// //     // ============================================
// //     if (body.approval) {
// //       // Update Part 1 fields
// //       if (body.approval.part1Status !== undefined) {
// //         vehicleNegotiation.approval.part1Status = body.approval.part1Status;
// //       }
// //       if (body.approval.part1Remarks !== undefined) {
// //         vehicleNegotiation.approval.part1Remarks = body.approval.part1Remarks;
// //       }

// //       // Update Part 2 fields
// //       if (body.approval.part2Status !== undefined) {
// //         vehicleNegotiation.approval.part2Status = body.approval.part2Status;
// //       }
// //       if (body.approval.part2Remarks !== undefined) {
// //         vehicleNegotiation.approval.part2Remarks = body.approval.part2Remarks;
// //       }

// //       // Update Part 3 fields
// //       if (body.approval.part3Status !== undefined) {
// //         vehicleNegotiation.approval.part3Status = body.approval.part3Status;
// //       }
// //       if (body.approval.part3Remarks !== undefined) {
// //         vehicleNegotiation.approval.part3Remarks = body.approval.part3Remarks;
// //       }

// //       // Update shared fields
// //       if (body.approval.vendorName !== undefined) {
// //         vehicleNegotiation.approval.vendorName = body.approval.vendorName;
// //       }
// //       if (body.approval.vendorCode !== undefined) {
// //         vehicleNegotiation.approval.vendorCode = body.approval.vendorCode;
// //       }
// //       if (body.approval.vendorId !== undefined) {
// //         vehicleNegotiation.approval.vendorId = body.approval.vendorId;
// //       }
// //       if (body.approval.vendorStatus !== undefined) {
// //         vehicleNegotiation.approval.vendorStatus = body.approval.vendorStatus;
// //       }
// //       if (body.approval.rateType !== undefined) {
// //         vehicleNegotiation.approval.rateType = body.approval.rateType;
// //       }
// //       if (body.approval.finalPerMT !== undefined) {
// //         vehicleNegotiation.approval.finalPerMT = Number(body.approval.finalPerMT);
// //       }
// //       if (body.approval.finalFix !== undefined) {
// //         vehicleNegotiation.approval.finalFix = Number(body.approval.finalFix);
// //       }
// //       if (body.approval.vehicleNo !== undefined) {
// //         vehicleNegotiation.approval.vehicleNo = body.approval.vehicleNo;
// //       }
// //       if (body.approval.vehicleId !== undefined) {
// //         vehicleNegotiation.approval.vehicleId = body.approval.vehicleId;
// //       }
// //       if (body.approval.vehicleData !== undefined) {
// //         vehicleNegotiation.approval.vehicleData = body.approval.vehicleData;
// //       }
// //       if (body.approval.mobile !== undefined) {
// //         vehicleNegotiation.approval.mobile = body.approval.mobile;
// //       }
// //       if (body.approval.purchaseType !== undefined) {
// //         vehicleNegotiation.approval.purchaseType = body.approval.purchaseType;
// //       }
// //       if (body.approval.paymentTerms !== undefined) {
// //         vehicleNegotiation.approval.paymentTerms = body.approval.paymentTerms;
// //       }
// //       if (body.approval.memoStatus !== undefined) {
// //         vehicleNegotiation.approval.memoStatus = body.approval.memoStatus;
// //       }

// //       // Handle memoFile
// //       if (body.approval.memoFile !== undefined) {
// //         if (body.approval.memoFile && typeof body.approval.memoFile === 'object') {
// //           const hasFileData = body.approval.memoFile.filePath || 
// //                              body.approval.memoFile.filename || 
// //                              body.approval.memoFile.originalName;

// //           if (hasFileData) {
// //             vehicleNegotiation.approval.memoFile = {
// //               filePath: body.approval.memoFile.filePath || '',
// //               fullPath: body.approval.memoFile.fullPath || '',
// //               filename: body.approval.memoFile.filename || '',
// //               originalName: body.approval.memoFile.originalName || '',
// //               size: Number(body.approval.memoFile.size) || 0,
// //               mimeType: body.approval.memoFile.mimeType || '',
// //               uploadedAt: body.approval.memoFile.uploadedAt || new Date()
// //             };
// //           } else {
// //             vehicleNegotiation.approval.memoFile = null;
// //           }
// //         } else if (body.approval.memoFile === null) {
// //           vehicleNegotiation.approval.memoFile = null;
// //         }
// //       }
// //     }

// //     // Save the updated vehicle negotiation
// //     await vehicleNegotiation.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Vehicle negotiation updated successfully",
// //       data: {
// //         _id: vehicleNegotiation._id,
// //         vnnNo: vehicleNegotiation.vnnNo
// //       }
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ PUT /vehicle-negotiation error:", error);

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to update vehicle negotiation"
// //     }, { status: 500 });
// //   }
// // }
// // src/app/api/vehicle-negotiation/route.js

// /* ========================================
//    PUT /api/vehicle-negotiation - Supports both 'edit' and 'approve' permissions
// ======================================== */
// export async function PUT(req) {
//   try {
//     await connectDb();

//     const body = await req.json();
//     const { id } = body;

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle negotiation ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`📝 Updating vehicle negotiation: ${id}`);

//     // Validate ID format
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid vehicle negotiation ID format" 
//       }, { status: 400 });
//     }

//     // ─── CHECK PERMISSIONS ───
//     // First, validate the user exists
//     const token = getTokenFromHeader(req);
//     if (!token) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Authentication required. Please login.",
//         code: 'UNAUTHORIZED'
//       }, { status: 401 });
//     }

//     let user;
//     try {
//       user = verifyJWT(token);
//       if (!user) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Invalid or expired token. Please login again.",
//           code: 'UNAUTHORIZED'
//         }, { status: 401 });
//       }
//     } catch (err) {
//       console.error("JWT Verification Failed:", err?.message || err);
//       return NextResponse.json({ 
//         success: false, 
//         message: "Authentication failed. Please login again.",
//         code: 'UNAUTHORIZED'
//       }, { status: 401 });
//     }

//     // Check if user is authorized at all
//     if (!isAuthorized(user)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Access denied. You don't have permission to access Vehicle Negotiation.",
//         code: 'FORBIDDEN'
//       }, { status: 403 });
//     }

//     // ─── DETERMINE IF THIS IS AN APPROVAL UPDATE ───
//     // Check if the update is primarily about approval fields
//     const isApprovalUpdate = body.approval && (
//       body.approval.part1Status !== undefined ||
//       body.approval.part2Status !== undefined ||
//       body.approval.part3Status !== undefined ||
//       body.approval.part1Remarks !== undefined ||
//       body.approval.part2Remarks !== undefined ||
//       body.approval.part3Remarks !== undefined
//     );

//     // Check if this is a general edit (non-approval fields)
//     const isGeneralEdit = body.header || body.orders || body.negotiation || 
//                          body.vendors || body.selectedOrderPanels || 
//                          body.voiceUrl !== undefined || body.voiceFileInfo;

//     // Determine required permissions
//     let hasEditPermission = hasPermission(user, 'edit');
//     let hasApprovePermission = hasPermission(user, 'approve');

//     // If it's an approval update, user needs approve permission
//     if (isApprovalUpdate && !hasApprovePermission) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Permission denied: You need 'approve' permission to update approval status.",
//         code: 'FORBIDDEN'
//       }, { status: 403 });
//     }

//     // If it's a general edit, user needs edit permission
//     if (isGeneralEdit && !hasEditPermission) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Permission denied: You need 'edit' permission to modify vehicle negotiation.",
//         code: 'FORBIDDEN'
//       }, { status: 403 });
//     }

//     // If it's both approval and general edit, user needs both permissions
//     if (isApprovalUpdate && isGeneralEdit && !(hasEditPermission && hasApprovePermission)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Permission denied: This update requires both 'edit' and 'approve' permissions.",
//         code: 'FORBIDDEN'
//       }, { status: 403 });
//     }

//     // ─── PROCEED WITH UPDATE ───
//     await connectDb();

//     // Find the vehicle negotiation
//     const vehicleNegotiation = await VehicleNegotiation.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!vehicleNegotiation) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle negotiation not found" 
//       }, { status: 404 });
//     }

//     // ─── UPDATE HEADER FIELDS (requires 'edit' permission) ───
//     if (body.header && hasEditPermission) {
//       vehicleNegotiation.branch = body.header.branch && isValidObjectId(body.header.branch) 
//         ? body.header.branch 
//         : (vehicleNegotiation.branch || null);
//       vehicleNegotiation.branchName = body.header.branchName || vehicleNegotiation.branchName || '';
//       vehicleNegotiation.branchCode = body.header.branchCode || vehicleNegotiation.branchCode || '';

//       vehicleNegotiation.subCompanyId = body.header.subCompanyId && isValidObjectId(body.header.subCompanyId) 
//         ? body.header.subCompanyId 
//         : (vehicleNegotiation.subCompanyId || null);
//       vehicleNegotiation.subCompanyName = body.header.subCompanyName || vehicleNegotiation.subCompanyName || '';
//       vehicleNegotiation.subCompanyCode = body.header.subCompanyCode || vehicleNegotiation.subCompanyCode || '';

//       const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
//       let delivery = body.header.delivery || vehicleNegotiation.delivery || 'Normal';
//       if (!validDeliveryValues.includes(delivery)) {
//         delivery = 'Normal';
//       }
//       vehicleNegotiation.delivery = delivery;

//       vehicleNegotiation.date = body.header.date ? new Date(body.header.date) : vehicleNegotiation.date;
//       vehicleNegotiation.customerId = body.header.customerId && isValidObjectId(body.header.customerId) 
//         ? body.header.customerId 
//         : (vehicleNegotiation.customerId || null);
//       vehicleNegotiation.customerName = body.header.customerName || vehicleNegotiation.customerName || '';
//       vehicleNegotiation.customerCode = body.header.customerCode || vehicleNegotiation.customerCode || '';
//       vehicleNegotiation.contactPerson = body.header.contactPerson || vehicleNegotiation.contactPerson || '';
//       vehicleNegotiation.billingType = body.header.billingType || vehicleNegotiation.billingType || 'Multi - Order';
//       vehicleNegotiation.loadingPoints = Number(body.header.loadingPoints) || vehicleNegotiation.loadingPoints || 1;
//       vehicleNegotiation.dropPoints = Number(body.header.dropPoints) || vehicleNegotiation.dropPoints || 1;
//       vehicleNegotiation.collectionCharges = Number(body.header.collectionCharges) || vehicleNegotiation.collectionCharges || 0;
//       vehicleNegotiation.cancellationCharges = body.header.cancellationCharges || vehicleNegotiation.cancellationCharges || 'Nil';
//       vehicleNegotiation.loadingCharges = body.header.loadingCharges || vehicleNegotiation.loadingCharges || 'Nil';
//       vehicleNegotiation.otherCharges = body.header.otherCharges || vehicleNegotiation.otherCharges || 'Nil';
//     }

//     // ─── UPDATE SELECTED ORDER PANELS (requires 'edit' permission) ───
//     if (body.selectedOrderPanels && hasEditPermission) {
//       vehicleNegotiation.selectedOrderPanels = body.selectedOrderPanels.map(panel => ({
//         _id: panel._id || '',
//         orderPanelNo: panel.orderPanelNo || '',
//         subCompanyId: panel.subCompanyId || null,
//         subCompanyName: panel.subCompanyName || '',
//         subCompanyCode: panel.subCompanyCode || ''
//       }));
//     }

//     // ─── UPDATE ORDERS (requires 'edit' permission) ───
//     if (body.orders && hasEditPermission) {
//       const processedOrders = body.orders.map(order => ({
//         _id: order._id && isValidObjectId(order._id) 
//           ? new mongoose.Types.ObjectId(order._id) 
//           : new mongoose.Types.ObjectId(),
//         orderNo: order.orderNo || '',
//         orderPanelId: order.orderPanelId || '',
//         partyName: order.partyName || '',
//         customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
//         customerCode: order.customerCode || '',
//         contactPerson: order.contactPerson || '',
//         plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
//         plantName: order.plantName || '',
//         plantCodeValue: order.plantCodeValue || '',
//         orderType: order.orderType || 'Sales',
//         pinCode: order.pinCode || '',
//         from: order.from && isValidObjectId(order.from) ? order.from : null,
//         fromName: order.fromName || '',
//         fromState: order.fromState || '',
//         to: order.to && isValidObjectId(order.to) ? order.to : null,
//         toName: order.toName || '',
//         taluka: order.taluka || '',
//         talukaName: order.talukaName || '',
//         country: order.country || '',
//         countryName: order.countryName || '',
//         state: order.state || '',
//         stateName: order.stateName || '',
//         district: order.district || '',
//         districtName: order.districtName || '',
//         weight: Number(order.weight) || 0,
//         status: order.status || 'Open',
//         collectionCharges: Number(order.collectionCharges) || 0,
//         cancellationCharges: order.cancellationCharges || 'Nil',
//         loadingCharges: order.loadingCharges || 'Nil',
//         otherCharges: Number(order.otherCharges) || 0,
//         locationRemark: order.locationRemark || '',
//         localStatus: order.localStatus || 'unknown',
//         localStatusLabel: order.localStatusLabel || 'Unknown',
//         subCompanyId: order.subCompanyId && isValidObjectId(order.subCompanyId) ? order.subCompanyId : null,
//         subCompanyName: order.subCompanyName || '',
//         subCompanyCode: order.subCompanyCode || ''
//       }));

//       vehicleNegotiation.orders = processedOrders;
//       vehicleNegotiation.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
//     }

//     // ─── UPDATE NEGOTIATION (requires 'edit' permission) ───
//     if (body.negotiation && hasEditPermission) {
//       vehicleNegotiation.negotiation = {
//         maxRate: Number(body.negotiation.maxRate) || vehicleNegotiation.negotiation?.maxRate || 0,
//         targetRate: Number(body.negotiation.targetRate) || vehicleNegotiation.negotiation?.targetRate || 0,
//         purchaseType: body.negotiation.purchaseType || vehicleNegotiation.negotiation?.purchaseType || 'Loading & Unloading',
//         oldRatePercent: body.negotiation.oldRatePercent || vehicleNegotiation.negotiation?.oldRatePercent || '',
//         remarks1: body.negotiation.remarks1 || vehicleNegotiation.negotiation?.remarks1 || '',
//         remarks2: body.negotiation.remarks2 || vehicleNegotiation.negotiation?.remarks2 || ''
//       };
//     }

//     // ─── UPDATE VENDORS (requires 'edit' permission) ───
//     if (body.vendors && hasEditPermission) {
//       vehicleNegotiation.vendors = body.vendors.map(v => ({
//         _id: v._id && isValidObjectId(v._id) 
//           ? new mongoose.Types.ObjectId(v._id) 
//           : new mongoose.Types.ObjectId(),
//         vendorName: v.vendorName || '',
//         vendorCode: v.vendorCode || '',
//         purchaseType: v.purchaseType || '',
//         marketRate: Number(v.marketRate) || 0
//       }));
//     }

//     // ─── UPDATE VOICE NOTE (requires 'edit' permission) ───
//     if (body.voiceUrl !== undefined && hasEditPermission) {
//       vehicleNegotiation.voiceNote = body.voiceUrl;
//     }
//     if (body.voiceFileInfo && hasEditPermission) {
//       vehicleNegotiation.voiceNoteFile = body.voiceFileInfo;
//     }

//     // ─── UPDATE APPROVAL FIELDS (requires 'approve' permission) ───
//     if (body.approval && hasApprovePermission) {
//       // Update Part 1 fields
//       if (body.approval.part1Status !== undefined) {
//         vehicleNegotiation.approval.part1Status = body.approval.part1Status;
//       }
//       if (body.approval.part1Remarks !== undefined) {
//         vehicleNegotiation.approval.part1Remarks = body.approval.part1Remarks;
//       }

//       // Update Part 2 fields
//       if (body.approval.part2Status !== undefined) {
//         vehicleNegotiation.approval.part2Status = body.approval.part2Status;
//       }
//       if (body.approval.part2Remarks !== undefined) {
//         vehicleNegotiation.approval.part2Remarks = body.approval.part2Remarks;
//       }

//       // Update Part 3 fields
//       if (body.approval.part3Status !== undefined) {
//         vehicleNegotiation.approval.part3Status = body.approval.part3Status;
//       }
//       if (body.approval.part3Remarks !== undefined) {
//         vehicleNegotiation.approval.part3Remarks = body.approval.part3Remarks;
//       }

//       // Update shared approval fields
//       if (body.approval.vendorName !== undefined) {
//         vehicleNegotiation.approval.vendorName = body.approval.vendorName;
//       }
//       if (body.approval.vendorCode !== undefined) {
//         vehicleNegotiation.approval.vendorCode = body.approval.vendorCode;
//       }
//       if (body.approval.vendorId !== undefined) {
//         vehicleNegotiation.approval.vendorId = body.approval.vendorId;
//       }
//       if (body.approval.vendorStatus !== undefined) {
//         vehicleNegotiation.approval.vendorStatus = body.approval.vendorStatus;
//       }
//       if (body.approval.rateType !== undefined) {
//         vehicleNegotiation.approval.rateType = body.approval.rateType;
//       }
//       if (body.approval.finalPerMT !== undefined) {
//         vehicleNegotiation.approval.finalPerMT = Number(body.approval.finalPerMT);
//       }
//       if (body.approval.finalFix !== undefined) {
//         vehicleNegotiation.approval.finalFix = Number(body.approval.finalFix);
//       }
//       if (body.approval.vehicleNo !== undefined) {
//         vehicleNegotiation.approval.vehicleNo = body.approval.vehicleNo;
//       }
//       if (body.approval.vehicleId !== undefined) {
//         vehicleNegotiation.approval.vehicleId = body.approval.vehicleId;
//       }
//       if (body.approval.vehicleData !== undefined) {
//         vehicleNegotiation.approval.vehicleData = body.approval.vehicleData;
//       }
//       if (body.approval.mobile !== undefined) {
//         vehicleNegotiation.approval.mobile = body.approval.mobile;
//       }
//       if (body.approval.purchaseType !== undefined) {
//         vehicleNegotiation.approval.purchaseType = body.approval.purchaseType;
//       }
//       if (body.approval.paymentTerms !== undefined) {
//         vehicleNegotiation.approval.paymentTerms = body.approval.paymentTerms;
//       }
//       if (body.approval.memoStatus !== undefined) {
//         vehicleNegotiation.approval.memoStatus = body.approval.memoStatus;
//       }

//       // Handle memoFile
//       if (body.approval.memoFile !== undefined) {
//         if (body.approval.memoFile && typeof body.approval.memoFile === 'object') {
//           const hasFileData = body.approval.memoFile.filePath || 
//                              body.approval.memoFile.filename || 
//                              body.approval.memoFile.originalName;

//           if (hasFileData) {
//             vehicleNegotiation.approval.memoFile = {
//               filePath: body.approval.memoFile.filePath || '',
//               fullPath: body.approval.memoFile.fullPath || '',
//               filename: body.approval.memoFile.filename || '',
//               originalName: body.approval.memoFile.originalName || '',
//               size: Number(body.approval.memoFile.size) || 0,
//               mimeType: body.approval.memoFile.mimeType || '',
//               uploadedAt: body.approval.memoFile.uploadedAt || new Date()
//             };
//           } else {
//             vehicleNegotiation.approval.memoFile = null;
//           }
//         } else if (body.approval.memoFile === null) {
//           vehicleNegotiation.approval.memoFile = null;
//         }
//       }
//     }

//     // Save the updated vehicle negotiation
//     await vehicleNegotiation.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: "Vehicle negotiation updated successfully",
//       data: {
//         _id: vehicleNegotiation._id,
//         vnnNo: vehicleNegotiation.vnnNo,
//         updatedFields: {
//           header: !!body.header,
//           orders: !!body.orders,
//           negotiation: !!body.negotiation,
//           vendors: !!body.vendors,
//           approval: !!body.approval
//         }
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PUT /vehicle-negotiation error:", error);

//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return NextResponse.json({ 
//         success: false, 
//         message: messages.join(', ') 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update vehicle negotiation"
//     }, { status: 500 });
//   }
// }

// // ─── PERMISSION HELPER FUNCTIONS ───

// function isAuthorized(user) {
//   if (!user) return false;

//   // Company admins have full access
//   if (user.type === "company") return true;

//   // Admin role has full access
//   if (user.roles && user.roles.includes("Admin")) return true;

//   // Check module-based permissions for "Vehicle Negotiation"
//   const modules = user.modules || {};
//   const moduleData = modules["Vehicle Negotiation"];

//   if (!moduleData || !moduleData.selected) return false;

//   return true;
// }

// function hasPermission(user, action) {
//   if (!user) return false;
//   if (user.type === "company") return true;
//   if (user.roles && user.roles.includes("Admin")) return true;

//   const modules = user.modules || {};
//   const moduleData = modules["Vehicle Negotiation"];

//   if (!moduleData || !moduleData.selected) return false;

//   const permissions = moduleData.permissions || {};
//   return permissions[action] === true;
// }
// /* ========================================
//    DELETE /api/vehicle-negotiation - Requires 'delete' permission
// ======================================== */
// export async function DELETE(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'delete');
//     if (error) {
//       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
//     }

//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle negotiation ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`🗑️ Deleting vehicle negotiation: ${id}`);

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid vehicle negotiation ID format" 
//       }, { status: 400 });
//     }

//     const result = await VehicleNegotiation.deleteOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (result.deletedCount === 0) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle negotiation not found" 
//       }, { status: 404 });
//     }

//     return NextResponse.json({ 
//       success: true, 
//       message: "Vehicle negotiation deleted successfully" 
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ DELETE /vehicle-negotiation error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to delete vehicle negotiation"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PATCH /api/vehicle-negotiation - Requires 'approve' permission
// ======================================== */
// export async function PATCH(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'approve');
//     if (error) {
//       return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
//     }

//     const body = await req.json();
//     const { id, action, part } = body;

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle negotiation ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`📝 Updating vehicle negotiation status: ${id} - Action: ${action} - Part: ${part || 'all'}`);

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid vehicle negotiation ID format" 
//       }, { status: 400 });
//     }

//     const vehicleNegotiation = await VehicleNegotiation.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!vehicleNegotiation) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vehicle negotiation not found" 
//       }, { status: 404 });
//     }

//     if (!vehicleNegotiation.workflow?.part1Locked || vehicleNegotiation.panelStatus === 'Draft') return NextResponse.json({ success: false, message: 'Submit Parts 1 and 3 together before recording a VNN decision.' }, { status: 409 });

    // Handle approve action for specific part
//     if (action === 'approve') {
//       const partToUpdate = part || 'part1';

//       // Update specific part status
//       if (partToUpdate === 'part1') {
//         vehicleNegotiation.approval.part1Status = 'Approved';
//         if (body.remarks !== undefined) vehicleNegotiation.approval.part1Remarks = body.remarks;
//       } else if (partToUpdate === 'part2') {
//         vehicleNegotiation.approval.part2Status = 'Approved';
//         if (body.remarks !== undefined) vehicleNegotiation.approval.part2Remarks = body.remarks;
//       } else if (partToUpdate === 'part3') {
//         vehicleNegotiation.approval.part3Status = 'Approved';
//         if (body.remarks !== undefined) vehicleNegotiation.approval.part3Remarks = body.remarks;
//       }

//       // Update shared fields if provided
//       if (body.vendorName) vehicleNegotiation.approval.vendorName = body.vendorName;
//       if (body.vendorCode) vehicleNegotiation.approval.vendorCode = body.vendorCode;
//       if (body.finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(body.finalPerMT);
//       if (body.finalFix !== undefined) vehicleNegotiation.approval.finalFix = Number(body.finalFix);
//       if (body.vehicleNo) vehicleNegotiat if (type === 'vnn') {
        // root.workflow = root.workflow || {};
        // root.workflow.part1Locked = false;
        // root.workflow.part1LockedAt = null;
        // root.workflow.part1LockedBy = null;
        // root.approval = root.approval || {};
        // root.approval.part1Status = 'Pending';
        // root.approval.part3Status = 'Pending';ion.approval.vehicleNo = body.vehicleNo;
//       if (body.mobile) vehicleNegotiation.approval.mobile = body.mobile;
//       if (body.purchaseType) vehicleNegotiation.approval.purchaseType = body.purchaseType;
//       if (body.paymentTerms) vehicleNegotiation.approval.paymentTerms = body.paymentTerms;
//       if (body.memoStatus) vehicleNegotiation.approval.memoStatus = body.memoStatus;

//       await vehicleNegotiation.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: `Part ${partToUpdate} approved successfully`,
//         data: {
//           _id: vehicleNegotiation._id,
//           vnnNo: vehicleNegotiation.vnnNo,
//           part1Status: vehicleNegotiation.approval.part1Status,
//           part2Status: vehicleNegotiation.approval.part2Status,
//           part3Status: vehicleNegotiation.approval.part3Status
//         }
//       }, { status: 200 });
//     }

//     // Handle reject action for specific part
//     else if (action === 'reject') {
//       const partToUpdate = part || 'part1';

//       if (partToUpdate === 'part1') {
//         vehicleNegotiation.approval.part1Status = 'Reject';
//         if (body.remarks !== undefined) vehicleNegotiation.approval.part1Remarks = body.remarks;
//       } else if (partToUpdate === 'part2') {
//         vehicleNegotiation.approval.part2Status = 'Reject';
//         if (body.remarks !== undefined) vehicleNegotiation.approval.part2Remarks = body.remarks;
//       } else if (partToUpdate === 'part3') {
//         vehicleNegotiation.approval.part3Status = 'Reject';
//         if (body.remarks !== undefined) vehicleNegotiation.approval.part3Remarks = body.remarks;
//       }

//       await vehicleNegotiation.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: `Part ${partToUpdate} rejected successfully`,
//         data: {
//           _id: vehicleNegotiation._id,
//           vnnNo: vehicleNegotiation.vnnNo,
//           part1Status: vehicleNegotiation.approval.part1Status,
//           part2Status: vehicleNegotiation.approval.part2Status,
//           part3Status: vehicleNegotiation.approval.part3Status
//         }
//       }, { status: 200 });
//     }

//     else {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid action. Allowed: approve, reject" 
//       }, { status: 400 });
//     }

//   } catch (error) {
//     console.error("❌ PATCH /vehicle-negotiation error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update vehicle negotiation status"
//     }, { status: 500 });
//   }
// }

// src/app/api/vehicle-negotiation/route.js

import {INVALID_VNN_FIXED_RATE, parseVnnFixedRate, vnnPurchaseType} from '@/lib/vnnPart3.mjs';
import { withBranchAccess } from '@/lib/branchAccess';
import { NextResponse } from "next/server";
import { identifierFormatError } from "@/lib/identifierFormats";
import connectDb from "@/lib/db";
import VehicleNegotiation from "./VehicleNegotiation";
import Supplier from "@/models/SupplierModels";
import PricingPanel from "@/app/api/pricing-panel/PricingPanel";
import LoadingPanel from "@/app/api/loading-panel/LoadingPanel";
import OrderPanel from "@/app/api/order-panel/OrderPanel";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { getNextVehicleNegotiationNumber } from "./VehicleNegotiationCounter";
import { activeOperatingCompanyId, companyScopeFilter } from "@/lib/companyScope";
import { validateOpenOrderRows } from '@/lib/orderRowStatus';
import { handleModuleDelete } from '@/lib/deletion/handler';
import mongoose from 'mongoose';
import { isVnnCorrectionOpen, openVnnCorrectionParts } from '@/lib/vnn-correction.mjs';
import { vnnPlacementInputError } from '@/lib/vnn-placement.mjs';
import { syncOperationalDriverProfile } from '@/lib/driverOperationalSync';
import { getFinalVnnStatus, getVnnListStatus, isVnnReadyForDownstream, withVnnDisplayData } from '@/lib/vehicleNegotiationWorkflow';
import { notifyModuleApprovers, notifyModuleCreateUsers, notifyModuleDecision } from '@/lib/workflowNotifications';
import { applyApprovedVnnLocationRemarks, assertSourcesCurrent, captureSourceDependencies, recordApprovedRevision, withApprovedVnnLocationRemarks } from '@/lib/reapprovalService';

// Helper function to format date as DD/MM/YYYY
function formatDateDDMMYYYY(date) {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

// Helper function to validate ObjectId
function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

// ── PERMISSION FUNCTIONS ──

function isAuthorized(user) {
  if (!user) return false;

  // Company admins have full access
  if (user.type === "company") return true;

  // Admin role has full access
  if (user.roles && user.roles.includes("Admin")) return true;

  // Check module-based permissions for "Vehicle Negotiation"
  const modules = user.modules || {};
  const moduleData = modules["Vehicle Negotiation"];

  if (!moduleData || !moduleData.selected) return false;

  return true;
}

function hasPermission(user, action) {
  if (!user) return false;
  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  const moduleData = modules["Vehicle Negotiation"];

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
    try {
      activeOperatingCompanyId(user);
    } catch (scopeError) {
      return { error: scopeError.message, status: 401 };
    }

    // Check if user is authorized at all
    if (!isAuthorized(user)) {
      return {
        error: "Access denied. You don't have permission to access Vehicle Negotiation.",
        status: 403
      };
    }

    // If specific action is required, check it
    if (requiredAction && !hasPermission(user, requiredAction)) {
      return {
        error: `Permission denied: ${requiredAction} action not allowed for Vehicle Negotiation.`,
        status: 403
      };
    }

    return { user, error: null, status: 200 };
  } catch (err) {
    console.error("JWT Verification Failed:", err?.message || err);
    return { error: "Authentication failed. Please login again.", status: 401 };
  }
}

/* ========================================
   GET /api/vehicle-negotiation - Requires 'view' permission
======================================== */
async function withSavedSupplierNames(negotiation, user) {
  const entries = [...(negotiation.vendors || []), negotiation.approval].filter((entry) => entry && !entry.vendorName?.trim());
  const codes = [...new Set(entries.map((entry) => entry.vendorCode).filter(Boolean))];
  const ids = [...new Set(entries.map((entry) => entry.vendorId).filter((id) => mongoose.Types.ObjectId.isValid(id)))];
  if (!codes.length && !ids.length) return negotiation;

  const suppliers = await Supplier.find({ companyId: user.companyId, $or: [
    ...(codes.length ? [{ supplierCode: { $in: codes } }] : []),
    ...(ids.length ? [{ _id: { $in: ids } }] : []),
  ] }).setOptions({ includeUnapprovedMasters: true }).select("supplierCode supplierName").lean();
  const byId = new Map(suppliers.map((supplier) => [String(supplier._id), supplier.supplierName]));
  const byCode = new Map(suppliers.map((supplier) => [supplier.supplierCode, supplier.supplierName]));
  const fill = (entry) => {
    if (!entry || entry.vendorName?.trim()) return entry;
    const name = byId.get(String(entry.vendorId)) || byCode.get(entry.vendorCode);
    return name ? { ...entry, vendorName: name } : entry;
  };
  return { ...negotiation, vendors: (negotiation.vendors || []).map(fill), approval: fill(negotiation.approval) };
}

async function withLinkedOrderStatuses(negotiation, user) {
  negotiation = await withSavedSupplierNames(negotiation, user);
  const orders = negotiation.orders || [];
  const panelIds = [...new Set(orders.map((row) => row.orderPanelId).filter((value) => mongoose.Types.ObjectId.isValid(value)))];
  const orderNos = [...new Set(orders.map((row) => row.orderNo).filter(Boolean))];
  if (!panelIds.length && !orderNos.length) return negotiation;
  const panels = await OrderPanel.find(companyScopeFilter(user, { $or: [
    ...(panelIds.length ? [{ _id: { $in: panelIds } }] : []),
    ...(orderNos.length ? [{ orderPanelNo: { $in: orderNos } }] : [])
  ] }), { orderPanelNo: 1, plantRows: 1, panelStatus: 1, reapprovalState: 1, 'approvedSnapshot.plantRows': 1 }).lean();
  const byId = new Map(panels.map((panel) => [String(panel._id), panel]));
  const byNo = new Map(panels.map((panel) => [String(panel.orderPanelNo), panel]));
  return applyApprovedVnnLocationRemarks({
    ...negotiation,
    orders: orders.map((row) => {
      const panel = byId.get(String(row.orderPanelId || '')) || byNo.get(String(row.orderNo || ''));
      const plantRowById = panel?.plantRows?.find((candidate) => String(candidate._id) === String(row.orderRowId || ''));
      const norm = (value) => String(value || '').trim().toLowerCase();
      const matchingRows = (panel?.plantRows || []).filter((candidate) =>
        (!row.plantName && !row.plantCodeValue || [candidate.plantName, candidate.plantCodeValue, candidate.plantCode].some((value) => norm(value) === norm(row.plantName || row.plantCodeValue))) &&
        (!row.toName && !row.to || norm(candidate.toName || candidate.to) === norm(row.toName || row.to))
      );
      const plantRow = plantRowById || (matchingRows.length === 1 ? matchingRows[0] : null);
      return { ...row, orderPanelId: panel?._id ? String(panel._id) : row.orderPanelId, orderRowId: plantRow?._id ? String(plantRow._id) : row.orderRowId, sourceOrderStatus: plantRow?.status || (panel ? 'Open' : 'Unknown'), sourceStatusReason: plantRow?.statusReason || '' };
    })
  }, panels);
}

function uniqueVnnOrderPanels(selectedOrderPanels = []) {
  const seen = new Set();
  return selectedOrderPanels.filter((panel) => {
    const orderNo = String(panel?.orderPanelNo || '').trim().toLocaleLowerCase();
    const key = orderNo || `id:${String(panel?._id || '')}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function branchHandlerGET(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'view');
    if (error) {
      return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
    }

    await reconcileOrderCancellations(user);
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const vnnNo = url.searchParams.get("vnnNo");
    const format = url.searchParams.get("format");
    const search = url.searchParams.get("search");
    const approvalStatus = url.searchParams.get("approvalStatus");
    const memoStatus = url.searchParams.get("memoStatus");
    const eligibleFor = url.searchParams.get('eligibleFor');
    const pendingLookup = url.searchParams.get("lookup");
    if (pendingLookup === 'usedOrderPanels') {
      const excludeVnnId = url.searchParams.get('excludeVnnId');
      const usedQuery = {
        panelStatus: { $ne: 'Cancelled' },
        ...(mongoose.Types.ObjectId.isValid(excludeVnnId) ? { _id: { $ne: excludeVnnId } } : {}),
      };
      const negotiations = await VehicleNegotiation.find(companyScopeFilter(user, usedQuery))
        .select('orders.orderNo selectedOrderPanels.orderPanelNo')
        .lean();
      const usedOrderNos = [...new Set(negotiations.flatMap((item) => [
        ...(item.orders || []).map((order) => order.orderNo),
        ...(item.selectedOrderPanels || []).map((panel) => panel.orderPanelNo),
      ]).map((value) => String(value || '').trim()).filter(Boolean))];
      return NextResponse.json({ success: true, data: { usedOrderNos } });
    }
    if (pendingLookup === "pendingCount" || pendingLookup === "pendingList") {
      const [orderPanels, negotiations] = await Promise.all([
        OrderPanel.find(companyScopeFilter(user, { panelStatus: { $in: ['Approved', 'Partially on hold'] } }), { orderPanelNo: 1, plantRows: 1, createdAt: 1, customerName: 1, partyName: 1, branchName: 1 }).lean(),
        VehicleNegotiation.find(companyScopeFilter(user), { orders: 1 }).lean(),
      ]);
      const usedOrders = new Set(negotiations.flatMap((item) => (item.orders || []).map((order) => String(order.orderNo || ""))));
      const pending = orderPanels.filter((panel) => panel.orderPanelNo && (panel.plantRows || []).some((row) => (row.status || 'Open') === 'Open' && !row.statusRequest?.action) && !usedOrders.has(String(panel.orderPanelNo)));
      if (pendingLookup === "pendingList") {
        const rows = pending.map((panel) => ({
          _id: panel._id,
          orderNo: panel.orderPanelNo,
          date: panel.createdAt ? new Date(panel.createdAt).toISOString().split('T')[0] : '',
          partyName: panel.partyName || panel.customerName || panel.plantRows?.[0]?.partyName || '',
          branchName: panel.branchName || '',
          to: panel.plantRows?.[0]?.toName || panel.plantRows?.[0]?.to || '',
          locationRemark: panel.plantRows?.[0]?.locationRemark || '',
          weight: (panel.plantRows || []).reduce((sum, row) => sum + (Number(row.weight) || 0), 0),
        }));
        return NextResponse.json({ success: true, data: { rows } });
      }
      return NextResponse.json({ success: true, data: { count: pending.length } });
    }
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");

    // CASE 1: GET BY VNN NUMBER
    if (vnnNo) {
      console.log(`📄 GET vehicle negotiation by VNN: ${vnnNo}`);

      const vehicleNegotiation = await VehicleNegotiation.findOne(
        companyScopeFilter(user, { vnnNo })
      ).lean();

      if (!vehicleNegotiation) {
        return NextResponse.json({
          success: false,
          message: "Vehicle negotiation not found"
        }, { status: 404 });
      }

      const enrichedNegotiation = await withLinkedOrderStatuses(vehicleNegotiation, user);

      return NextResponse.json({
        success: true,
        data: enrichedNegotiation
      }, { status: 200 });
    }

    // CASE 2: GET BY ID
    if (id) {
      console.log(`📄 GET single vehicle negotiation: ${id}`);

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({
          success: false,
          message: "Invalid vehicle negotiation ID format"
        }, { status: 400 });
      }

      const vehicleNegotiation = await VehicleNegotiation.findOne(
        companyScopeFilter(user, { _id: id })
      ).lean();

      if (!vehicleNegotiation) {
        return NextResponse.json({
          success: false,
          message: "Vehicle negotiation not found"
        }, { status: 404 });
      }

      const enrichedNegotiation = await withLinkedOrderStatuses(vehicleNegotiation, user);

      return NextResponse.json({
        success: true,
        data: enrichedNegotiation
      }, { status: 200 });
    }

    // CASE 3: TABLE FORMAT with filters
    if (format === 'table') {
      console.log("📋 Fetching table format data");

      // Build query
      let query = {};

      // Apply search filter
      if (search) {
        query.$or = [
          { vnnNo: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { 'approval.vendorName': { $regex: search, $options: 'i' } },
          { branchName: { $regex: search, $options: 'i' } },
          { subCompanyName: { $regex: search, $options: 'i' } },
          { subCompanyCode: { $regex: search, $options: 'i' } }
        ];
      }

      // Apply memo status filter
      if (memoStatus) {
        query['approval.memoStatus'] = memoStatus;
      }

      // Apply date range filters
      if (fromDate) {
        query.date = { $gte: new Date(fromDate) };
      }
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        query.date = { ...query.date, $lte: endDate };
      }

      let vehicleNegotiations = await VehicleNegotiation.find(companyScopeFilter(user, query))
        .sort({ date: -1, createdAt: -1 })
        .lean();
      vehicleNegotiations = await Promise.all(vehicleNegotiations.map((negotiation) => withLinkedOrderStatuses(negotiation, user)));

      // The list represents the final VNN decision, not a retired single
      // approvalStatus field. Filtering here also keeps the result correct for
      // older records that pre-date the three-part workflow.
      if (approvalStatus) {
        vehicleNegotiations = vehicleNegotiations.filter((vn) => getVnnListStatus(vn) === approvalStatus);
      }

      const supplierCodes = [...new Set(vehicleNegotiations.map((vn) => vn.approval?.vendorCode).filter(Boolean))];
      const supplierPanByCode = new Map();
      if (supplierCodes.length) {
        const suppliers = await Supplier.find({ companyId: user.companyId, supplierCode: { $in: supplierCodes } }).setOptions({ includeUnapprovedMasters: true })
          .select("supplierCode pan")
          .lean();
        suppliers.forEach((supplier) => supplierPanByCode.set(supplier.supplierCode, supplier.pan || ""));
      }

      const tableData = [];

      vehicleNegotiations.forEach(vn => {
        const formattedDate = vn.date ? formatDateDDMMYYYY(vn.date) : '';
        const displayApproval = getVnnListStatus(vn);

        if (vn.orders && vn.orders.length > 0) {
          vn.orders.forEach(order => {
            tableData.push({
              date: formattedDate,
              vnn: vn.vnnNo || '',
              order: order.orderNo || '',
              orderNumbers: (vn.orders || []).map((item) => item.orderNo).filter(Boolean),
              partyName: order.partyName || vn.customerName || '',
              vendorName: vn.approval?.vendorName || '',
              vendorCode: vn.approval?.vendorCode || '',
              vendorPan: supplierPanByCode.get(vn.approval?.vendorCode) || '',
              vehicleNo: vn.approval?.vehicleNo || '',
              plantCode: order.plantName || order.plantCodeValue || '',
              orderType: order.orderType || '',
              pinCode: order.pinCode || '',
              from: order.fromName || '',
              to: order.toName || '', locationRemark: order?.locationRemark || '',
              taluka: order.talukaName || order.taluka || '',
              district: order.districtName || '',
              state: order.stateName || '',
              country: order.countryName || '',
              weight: order.weight || 0,
              orderStatus: order.status || '',
              sourceOrderStatus: order.sourceOrderStatus || 'Unknown',
              approval: displayApproval,
              memo: vn.approval?.memoStatus || 'Pending',
              vnId: vn._id.toString(),
              orderId: order._id ? order._id.toString() : null,
              orderPanelId: order.orderPanelId ? String(order.orderPanelId) : null,
              branchName: vn.branchName || '',
              branchCode: vn.branchCode || '',
              subCompanyName: order.subCompanyName || vn.subCompanyName || '',
              subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
            });
          });
        } else {
          tableData.push({
            date: formattedDate,
            vnn: vn.vnnNo || '',
            order: '',
            orderNumbers: [],
            partyName: vn.customerName || '',
            vendorCode: vn.approval?.vendorCode || '',
            vendorName: vn.approval?.vendorName || '',
            vendorPan: supplierPanByCode.get(vn.approval?.vendorCode) || '',
            vehicleNo: vn.approval?.vehicleNo || '',
            plantCode: '',
            orderType: '',
            pinCode: '',
            from: '',
            to: '',
            taluka: '',
            district: '',
            state: '',
            country: '',
            weight: 0,
            orderStatus: '',
            approval: displayApproval,
            memo: vn.approval?.memoStatus || 'Pending',
            vnId: vn._id.toString(),
            orderId: null,
            branchName: vn.branchName || '',
            branchCode: vn.branchCode || '',
            subCompanyName: vn.subCompanyName || '',
            subCompanyCode: vn.subCompanyCode || ''
          });
        }
      });

      return NextResponse.json({
        success: true,
        data: tableData,
        total: tableData.length,
        message: `Found ${tableData.length} order records`
      }, { status: 200 });
    }

    // CASE 4: REGULAR LIST
    let vehicleNegotiations = await VehicleNegotiation.find(companyScopeFilter(user))
      .sort({ createdAt: -1 })
      .lean();

    vehicleNegotiations = await Promise.all(vehicleNegotiations.map(record => withSavedSupplierNames(record, user)));
    vehicleNegotiations = vehicleNegotiations.map(withVnnDisplayData);
    if (eligibleFor === 'pricing' || eligibleFor === 'loading') {
      vehicleNegotiations = vehicleNegotiations.filter((vn) => vn.panelStatus !== 'Draft' && vn.panelStatus !== 'Cancelled' && vn.isReadyForDownstream);
    }

    return NextResponse.json({
      success: true,
      data: vehicleNegotiations,
      total: vehicleNegotiations.length
    }, { status: 200 });

  } catch (error) {
    console.error("❌ GET /vehicle-negotiation error:", error);
    return NextResponse.json({
      success: false,
      message: "Failed to fetch vehicle negotiations",
      error: error.message
    }, { status: 500 });
  }
}

/* ========================================
   POST /api/vehicle-negotiation - Requires 'create' permission
======================================== */
async function unapprovedVnnOrder(user, rows = [], panels = []) {
  const names = [...new Set([...rows.map(row => row.orderNo || row.orderPanelNo), ...panels.map(panel => panel.orderPanelNo)].filter(Boolean))];
  const ids = [...new Set([...rows.map(row => row.orderPanelId), ...panels.map(panel => panel._id || panel.orderPanelId)].filter(id => mongoose.isValidObjectId(id)))];
  if (!names.length && !ids.length) return null;
  const orders = await OrderPanel.find(companyScopeFilter(user, { $or: [{ orderPanelNo: { $in: names } }, { _id: { $in: ids } }] })).select('orderPanelNo panelStatus isDraft').lean();
  const blocked = orders.find(order => order.isDraft || !['Approved', 'Partially on hold'].includes(order.panelStatus));
  return blocked ? `Order ${blocked.orderPanelNo} must be approved before creating or adding it to a Vehicle Negotiation.` : null;
}

async function branchHandlerPOST(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'create');
    if (error) {
      return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const finalFix = parseVnnFixedRate(body.approval?.finalFix);
    if (finalFix === null) return NextResponse.json({ success: false, message: INVALID_VNN_FIXED_RATE }, { status: 422 });
    const unapproved = await unapprovedVnnOrder(user, body.orders || body.orderRows || [], body.selectedOrderPanels || []);
    if (unapproved) return NextResponse.json({ success: false, message: unapproved }, { status: 409 });

    const blockedRow = await validateOpenOrderRows(user, body.orders || body.orderRows || []);
    if (blockedRow) return NextResponse.json({ success: false, message: blockedRow }, { status: 409 });

    console.log("📝 Creating new vehicle negotiation");

    // Assigned only inside the document-save transaction below.
    const vnnNo = undefined;

    // Process orders with proper null handling for ObjectId fields and sub-company
    const processedOrders = (body.orders || []).map(order => ({
      orderNo: order.orderNo || '',
      orderPanelId: order.orderPanelId || '',
      orderRowId: order.orderRowId || order.originalRowId || order._id || '',
      partyName: order.partyName || '',
      customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
      customerCode: order.customerCode || '',
      contactPerson: order.contactPerson || '',
      plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
      plantName: order.plantName || '',
      plantCodeValue: order.plantCodeValue || '',
      orderType: order.orderType || 'Sales',
      pinCode: order.pinCode || '',
      from: order.from && isValidObjectId(order.from) ? order.from : null,
      fromName: order.fromName || '',
      fromState: order.fromState || '',
      to: order.to && isValidObjectId(order.to) ? order.to : null,
      toName: order.toName || '',
      locationRemark: order.locationRemark || "",
      taluka: order.taluka || '',
      talukaName: order.talukaName || '',
      country: order.country || '',
      countryName: order.countryName || '',
      state: order.state || '',
      stateName: order.stateName || '',
      stateId: order.stateId && isValidObjectId(order.stateId) ? order.stateId : null,
      district: order.district || '',
      districtName: order.districtName || '',
      districtId: order.districtId && isValidObjectId(order.districtId) ? order.districtId : null,
      talukaId: order.talukaId && isValidObjectId(order.talukaId) ? order.talukaId : null,
      weight: Number(order.weight) || 0,
      status: order.status || 'Open',
      collectionCharges: Number(order.collectionCharges) || 0,
      cancellationCharges: order.cancellationCharges || 'Nil',
      loadingCharges: order.loadingCharges || 'Nil',
      otherCharges: Number(order.otherCharges) || 0,
      locationRemark: order.locationRemark || '',
      localStatus: order.localStatus || 'unknown',
      localStatusLabel: order.localStatusLabel || 'Unknown',
      subCompanyId: user.activeOperatingCompanyId,
      subCompanyName: user.activeOperatingCompanyName || '',
      subCompanyCode: user.activeOperatingCompanyCode || ''
    }));

    // Calculate total weight
    const totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);

    // Validate delivery value
    const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
    let delivery = body.header?.delivery || 'Normal';
    if (!validDeliveryValues.includes(delivery)) {
      delivery = 'Normal';
    }

    // Process selected order panels with sub-company
    const selectedOrderPanels = uniqueVnnOrderPanels(body.selectedOrderPanels || []).map(panel => ({
      _id: panel._id || '',
      orderPanelNo: panel.orderPanelNo || '',
      subCompanyId: user.activeOperatingCompanyId,
      subCompanyName: user.activeOperatingCompanyName || '',
      subCompanyCode: user.activeOperatingCompanyCode || ''
    }));

    // Process vendors with purchase type
    const processedVendors = (body.vendors || []).map(v => ({
      vendorName: v.vendorName || '',
      vendorCode: v.vendorCode || '',
      purchaseType: v.purchaseType || '',
      marketRate: Number(v.marketRate) || 0
    }));

    // Create new vehicle negotiation with separate approval fields
    let newVehicleNegotiation = new VehicleNegotiation({
      vnnNo,
      branch: body.header?.branch && isValidObjectId(body.header?.branch) ? body.header?.branch : null,
      branchName: body.header?.branchName || '',
      branchCode: body.header?.branchCode || '',
      subCompanyId: user.activeOperatingCompanyId,
      subCompanyName: user.activeOperatingCompanyName || '',
      subCompanyCode: user.activeOperatingCompanyCode || '',
      delivery: delivery,
      date: body.header?.date ? new Date(body.header.date) : new Date(),
      customerId: body.header?.customerId && isValidObjectId(body.header?.customerId) ? body.header?.customerId : null,
      customerName: body.header?.customerName || '',
      customerCode: body.header?.customerCode || '',
      contactPerson: body.header?.contactPerson || '',
      billingType: body.header?.billingType || 'Multi - Order',
      loadingPoints: Number(body.header?.loadingPoints) || 1,
      dropPoints: Number(body.header?.dropPoints) || 1,
      collectionCharges: Number(body.header?.collectionCharges) || 0,
      cancellationCharges: body.header?.cancellationCharges || 'Nil',
      loadingCharges: body.header?.loadingCharges || 'Nil',
      otherCharges: body.header?.otherCharges || 'Nil',
      selectedOrderPanels: selectedOrderPanels,
      orders: processedOrders,
      totalWeight,
      negotiation: {
        maxRate: Number(body.negotiation?.maxRate) || 0,
        targetRate: Number(body.negotiation?.targetRate) || 0,
        purchaseType: body.negotiation?.purchaseType || 'Loading & Unloading',
        oldRatePercent: body.negotiation?.oldRatePercent || '',
        remarks1: body.negotiation?.remarks1 || '',
        remarks2: body.negotiation?.remarks2 || ''
      },
      vendors: processedVendors,
      voiceNote: body.voiceUrl || '',
      voiceNoteFile: body.voiceFileInfo || null,

      approval: {
        part1Status: 'Pending',
        part1Remarks: body.approval?.part1Remarks || '',
        part3Status: 'Pending',
        part3Remarks: body.approval?.part3Remarks || '',
        vendorName: body.approval?.vendorName || '',
        vendorCode: body.approval?.vendorCode || '',
        vendorId: body.approval?.vendorId || null,
        vendorStatus: body.approval?.vendorStatus || 'Active',
        rateType: body.approval?.rateType || 'Per MT',
        finalPerMT: Number(body.approval?.finalPerMT) || 0,
        finalFix,
        // Vehicle placement is completed only after Part 3 approval through
        // the dedicated Vehicle Negotiation Placement permission.
        vehicleNo: '',
        vehicleId: '',
        vehicleData: null,
        mobile: '',
        purchaseType: vnnPurchaseType(processedVendors,body.approval || {}),
        commercialRemarks: String(body.approval?.commercialRemarks || ''),
        paymentTerms: body.approval?.paymentTerms || '',
        advance: Number(body.approval?.advance) || 0,
        memoStatus: body.approval?.memoStatus || 'Pending',
        memoFile: body.approval?.memoFile || null
      },
      companyId: user.companyId,
      createdBy: user.id,
      workflow: {
        part1Locked: body.lockPart1 === true,
        part1LockedAt: body.lockPart1 === true ? new Date() : null,
        part1LockedBy: body.lockPart1 === true ? user.id : null,
        audit: body.lockPart1 === true ? [{ action: 'part1-locked', by: user.id, at: new Date() }] : []
      },
      panelStatus: body.lockPart1 === true ? 'Submitted' : 'Draft'
    });

    newVehicleNegotiation = await saveNumberedDocument(newVehicleNegotiation, async session => {
      await assertVnnOrdersAvailable(user, newVehicleNegotiation, session);
      return getNextVehicleNegotiationNumber(user.companyId, user.activeOperatingCompanyId, user.activeOperatingCompanyCode, session);
    }, ["vnnNo"]);
    await captureSourceDependencies('vnn', newVehicleNegotiation, user.companyId);

    if (body.lockPart1 === true) {
      await notifyModuleApprovers({
        user, module: 'Vehicle Negotiation', panelLabel: 'Vehicle Negotiation',
        reference: newVehicleNegotiation.vnnNo, url: `/admin/vehicle-negotiation/${newVehicleNegotiation._id}`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Vehicle negotiation created successfully",
      data: {
        _id: newVehicleNegotiation._id,
        vnnNo: newVehicleNegotiation.vnnNo
      }
    }, { status: 201 });

  } catch (error) {
    console.error("❌ POST /vehicle-negotiation error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json({
        success: false,
        message: messages.join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: error.message || "Failed to create vehicle negotiation"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   PUT /api/vehicle-negotiation - Supports both 'edit' and 'approve' permissions
======================================== */
async function branchHandlerPUT(req) {
  try {
    await connectDb();

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const { id } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating vehicle negotiation: ${id}`);

    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid vehicle negotiation ID format"
      }, { status: 400 });
    }

    // ─── CHECK PERMISSIONS ───
    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({
        success: false,
        message: "Authentication required. Please login.",
        code: 'UNAUTHORIZED'
      }, { status: 401 });
    }

    let user;
    try {
      user = verifyJWT(token);
      if (!user) {
        return NextResponse.json({
          success: false,
          message: "Invalid or expired token. Please login again.",
          code: 'UNAUTHORIZED'
        }, { status: 401 });
      }
      activeOperatingCompanyId(user);
    } catch (err) {
      console.error("JWT Verification Failed:", err?.message || err);
      return NextResponse.json({
        success: false,
        message: "Authentication failed. Please login again.",
        code: 'UNAUTHORIZED'
      }, { status: 401 });
    }

    // Check if user is authorized at all
    if (!isAuthorized(user)) {
      return NextResponse.json({
        success: false,
        message: "Access denied. You don't have permission to access Vehicle Negotiation.",
        code: 'FORBIDDEN'
      }, { status: 403 });
    }

    // ─── DETERMINE IF THIS IS AN APPROVAL UPDATE ───
    const isApprovalUpdate = body.approval && (
      body.approval.part1Status !== undefined ||
      body.approval.part3Status !== undefined ||
      body.approval.part1Remarks !== undefined ||
      body.approval.part3Remarks !== undefined
    );

    if (isApprovalUpdate) return NextResponse.json({ success: false, message: 'Use the combined VNN approval action to approve or reject Parts 1 and 3 together.' }, { status: 409 });

    const isGeneralEdit = body.placement || body.approval || body.header || body.orders || body.negotiation ||
      body.vendors || body.selectedOrderPanels ||
      body.voiceUrl !== undefined || body.voiceFileInfo;

    let hasEditPermission = hasPermission(user, 'edit');
    let hasApprovePermission = hasPermission(user, 'approve');

    // If it's an approval update, user needs approve permission
    if (isApprovalUpdate && !hasApprovePermission) {
      return NextResponse.json({
        success: false,
        message: "Permission denied: You need 'approve' permission to update approval status.",
        code: 'FORBIDDEN'
      }, { status: 403 });
    }

    // If it's a general edit, user needs edit permission
    if (isGeneralEdit && !hasEditPermission) {
      return NextResponse.json({
        success: false,
        message: "Permission denied: You need 'edit' permission to modify vehicle negotiation.",
        code: 'FORBIDDEN'
      }, { status: 403 });
    }

    // If it's both approval and general edit, user needs both permissions
    if (isApprovalUpdate && isGeneralEdit && !(hasEditPermission && hasApprovePermission)) {
      return NextResponse.json({
        success: false,
        message: "Permission denied: This update requires both 'edit' and 'approve' permissions.",
        code: 'FORBIDDEN'
      }, { status: 403 });
    }

    // ─── PROCEED WITH UPDATE ───
    // Find the vehicle negotiation
    const vehicleNegotiation = await VehicleNegotiation.findOne(companyScopeFilter(user, { _id: id }));

    if (!vehicleNegotiation) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation not found"
      }, { status: 404 });
    }

    const wasReadyForDownstream = isVnnReadyForDownstream(vehicleNegotiation);
    const correctionOpen = isVnnCorrectionOpen(vehicleNegotiation);
    // Explicit placement corrections require their own permission even when
    // saved together with Parts 1 and 3. Legacy approval payloads cannot write them.
    if (body.placement !== undefined) {
      const placementModule = user.modules?.['Vehicle Negotiation Placement'];
      const canEditPlacement = user.type === 'company' || user.roles?.includes('Admin') ||
        placementModule?.selected && placementModule.permissions?.edit === true;
      if (!canEditPlacement) return NextResponse.json({ success: false, message: 'Vehicle Negotiation Placement edit permission is required.' }, { status: 403 });
      if (!correctionOpen) return NextResponse.json({ success: false, message: 'Use the vehicle placement save action outside an unlocked correction.' }, { status: 409 });
      const inputError = vnnPlacementInputError(body.placement);
      if (inputError) return NextResponse.json({ success: false, message: inputError }, { status: 422 });
    }
    if (correctionOpen && isGeneralEdit) openVnnCorrectionParts(vehicleNegotiation);

    if (vehicleNegotiation.workflow?.cancelledOrderReplacementOnly && isGeneralEdit) {
      return NextResponse.json({ success: false, message: 'Only cancelled order replacements can be changed in this amendment. Use the dedicated replacement action; other edits require the admin correction workflow.' }, { status: 409 });
    }
    if (vehicleNegotiation.upstreamPending?.length || vehicleNegotiation.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This Vehicle Negotiation is waiting for upstream corrections to be reviewed first.' }, { status: 409 });
    }
    if (vehicleNegotiation.reapprovalState === 'pendingApproval' || vehicleNegotiation.reapprovalState === 'syncFailed') return NextResponse.json({ success: false, message: 'This Vehicle Negotiation is waiting for approval or admin sync recovery.' }, { status: 409 });
    if (wasReadyForDownstream && !['unlocked', 'pendingApproval', 'pendingReapproval'].includes(vehicleNegotiation.reapprovalState)) {
      return NextResponse.json({ success: false, message: 'Approved Vehicle Negotiations are locked. Ask an admin to unlock this record before editing.' }, { status: 409 });
    }

    if (vehicleNegotiation.workflow?.part1Locked && isGeneralEdit) {
      return NextResponse.json({
        success: false,
        message: 'Parts 1 and 3 are locked together. Use Amend to reopen both parts.'
      }, { status: 409 });
    }

    const finalFix = parseVnnFixedRate(body.approval?.finalFix);
    if (hasEditPermission && finalFix === null) return NextResponse.json({ success: false, message: INVALID_VNN_FIXED_RATE }, { status: 422 });

    // ─── UPDATE HEADER FIELDS (requires 'edit' permission) ───
    if (body.header && hasEditPermission) {
      vehicleNegotiation.branch = body.header.branch && isValidObjectId(body.header.branch)
        ? body.header.branch
        : (vehicleNegotiation.branch || null);
      vehicleNegotiation.branchName = body.header.branchName || vehicleNegotiation.branchName || '';
      vehicleNegotiation.branchCode = body.header.branchCode || vehicleNegotiation.branchCode || '';

      vehicleNegotiation.subCompanyId = user.activeOperatingCompanyId;
      vehicleNegotiation.subCompanyName = user.activeOperatingCompanyName || '';
      vehicleNegotiation.subCompanyCode = user.activeOperatingCompanyCode || '';

      const validDeliveryValues = ['Urgent', 'Normal', 'Express', 'Scheduled'];
      let delivery = body.header.delivery || vehicleNegotiation.delivery || 'Normal';
      if (!validDeliveryValues.includes(delivery)) {
        delivery = 'Normal';
      }
      vehicleNegotiation.delivery = delivery;

      vehicleNegotiation.date = body.header.date ? new Date(body.header.date) : vehicleNegotiation.date;
      vehicleNegotiation.customerId = body.header.customerId && isValidObjectId(body.header.customerId)
        ? body.header.customerId
        : (vehicleNegotiation.customerId || null);
      vehicleNegotiation.customerName = body.header.customerName || vehicleNegotiation.customerName || '';
      vehicleNegotiation.customerCode = body.header.customerCode || vehicleNegotiation.customerCode || '';
      vehicleNegotiation.contactPerson = body.header.contactPerson || vehicleNegotiation.contactPerson || '';
      vehicleNegotiation.billingType = body.header.billingType || vehicleNegotiation.billingType || 'Multi - Order';
      vehicleNegotiation.loadingPoints = Number(body.header.loadingPoints) || vehicleNegotiation.loadingPoints || 1;
      vehicleNegotiation.dropPoints = Number(body.header.dropPoints) || vehicleNegotiation.dropPoints || 1;
      vehicleNegotiation.collectionCharges = Number(body.header.collectionCharges) || vehicleNegotiation.collectionCharges || 0;
      vehicleNegotiation.cancellationCharges = body.header.cancellationCharges || vehicleNegotiation.cancellationCharges || 'Nil';
      vehicleNegotiation.loadingCharges = body.header.loadingCharges || vehicleNegotiation.loadingCharges || 'Nil';
      vehicleNegotiation.otherCharges = body.header.otherCharges || vehicleNegotiation.otherCharges || 'Nil';
    }

    // ─── UPDATE SELECTED ORDER PANELS (requires 'edit' permission) ───
    if (hasEditPermission && (body.selectedOrderPanels || body.orders)) {
      const previous = new Set((vehicleNegotiation.orders || []).map(order => `${order.orderPanelId || ''}:${order.orderRowId || ''}`));
      const added = (body.orders || []).filter(order => !previous.has(`${order.orderPanelId || ''}:${order.orderRowId || ''}`));
      const unapproved = await unapprovedVnnOrder(user, added, body.selectedOrderPanels || []);
      if (unapproved) return NextResponse.json({ success: false, message: unapproved }, { status: 409 });
    }

    if (body.selectedOrderPanels && hasEditPermission) {
      vehicleNegotiation.selectedOrderPanels = uniqueVnnOrderPanels(body.selectedOrderPanels).map(panel => ({
        _id: panel._id || '',
        orderPanelNo: panel.orderPanelNo || '',
        subCompanyId: user.activeOperatingCompanyId,
        subCompanyName: user.activeOperatingCompanyName || '',
        subCompanyCode: user.activeOperatingCompanyCode || ''
      }));
    }

    // ─── UPDATE ORDERS (requires 'edit' permission) ───
    if (body.orders && hasEditPermission) {
      const existingOrderLinks = new Set((vehicleNegotiation.orders || []).map((order) => `${order.orderPanelId || ''}:${order.orderRowId || ''}`));
      const addedOrderRows = body.orders.filter((order) => !existingOrderLinks.has(`${order.orderPanelId || ''}:${order.orderRowId || ''}`));
      const blockedRow = await validateOpenOrderRows(user, addedOrderRows);
      if (blockedRow) {
        return NextResponse.json({ success: false, message: blockedRow.message || 'Only open order rows can be added to a Vehicle Negotiation.' }, { status: 409 });
      }
      const processedOrders = body.orders.map(order => ({
        _id: order._id && isValidObjectId(order._id)
          ? new mongoose.Types.ObjectId(order._id)
          : new mongoose.Types.ObjectId(),
        orderNo: order.orderNo || '',
        orderPanelId: order.orderPanelId || '',
        orderRowId: order.orderRowId || '',
        partyName: order.partyName || '',
        customerId: order.customerId && isValidObjectId(order.customerId) ? order.customerId : null,
        customerCode: order.customerCode || '',
        contactPerson: order.contactPerson || '',
        plantCode: order.plantCode && isValidObjectId(order.plantCode) ? order.plantCode : null,
        plantName: order.plantName || '',
        plantCodeValue: order.plantCodeValue || '',
        orderType: order.orderType || 'Sales',
        pinCode: order.pinCode || '',
        from: order.from && isValidObjectId(order.from) ? order.from : null,
        fromName: order.fromName || '',
        fromState: order.fromState || '',
        to: order.to && isValidObjectId(order.to) ? order.to : null,
        toName: order.toName || '',
        locationRemark: order.locationRemark || "",
        taluka: order.taluka || '',
        talukaName: order.talukaName || '',
        country: order.country || '',
        countryName: order.countryName || '',
        state: order.state || '',
        stateName: order.stateName || '',
        stateId: order.stateId && isValidObjectId(order.stateId) ? order.stateId : null,
        district: order.district || '',
        districtName: order.districtName || '',
        districtId: order.districtId && isValidObjectId(order.districtId) ? order.districtId : null,
        talukaId: order.talukaId && isValidObjectId(order.talukaId) ? order.talukaId : null,
        weight: Number(order.weight) || 0,
        status: order.status || 'Open',
        collectionCharges: Number(order.collectionCharges) || 0,
        cancellationCharges: order.cancellationCharges || 'Nil',
        loadingCharges: order.loadingCharges || 'Nil',
        otherCharges: Number(order.otherCharges) || 0,
        locationRemark: order.locationRemark || '',
        localStatus: order.localStatus || 'unknown',
        localStatusLabel: order.localStatusLabel || 'Unknown',
        subCompanyId: user.activeOperatingCompanyId,
        subCompanyName: user.activeOperatingCompanyName || '',
        subCompanyCode: user.activeOperatingCompanyCode || ''
      }));

      vehicleNegotiation.orders = processedOrders;
      vehicleNegotiation.totalWeight = processedOrders.reduce((sum, order) => sum + (order.weight || 0), 0);
    }

    // ─── UPDATE NEGOTIATION (requires 'edit' permission) ───
    if (body.negotiation && hasEditPermission) {
      vehicleNegotiation.negotiation = {
        maxRate: Number(body.negotiation.maxRate) || vehicleNegotiation.negotiation?.maxRate || 0,
        targetRate: Number(body.negotiation.targetRate) || vehicleNegotiation.negotiation?.targetRate || 0,
        purchaseType: body.negotiation.purchaseType || vehicleNegotiation.negotiation?.purchaseType || 'Loading & Unloading',
        oldRatePercent: body.negotiation.oldRatePercent || vehicleNegotiation.negotiation?.oldRatePercent || '',
        remarks1: body.negotiation.remarks1 || vehicleNegotiation.negotiation?.remarks1 || '',
        remarks2: body.negotiation.remarks2 || vehicleNegotiation.negotiation?.remarks2 || ''
      };
    }

    // ─── UPDATE VENDORS (requires 'edit' permission) ───
    if (body.vendors && hasEditPermission) {
      vehicleNegotiation.vendors = body.vendors.map(v => ({
        _id: v._id && isValidObjectId(v._id)
          ? new mongoose.Types.ObjectId(v._id)
          : new mongoose.Types.ObjectId(),
        vendorName: v.vendorName || '',
        vendorCode: v.vendorCode || '',
        purchaseType: v.purchaseType || '',
        marketRate: Number(v.marketRate) || 0
      }));
    }

    // ─── UPDATE VOICE NOTE (requires 'edit' permission) ───
    if (body.voiceUrl !== undefined && hasEditPermission) {
      vehicleNegotiation.voiceNote = body.voiceUrl;
    }
    if (body.voiceFileInfo && hasEditPermission) {
      vehicleNegotiation.voiceNoteFile = body.voiceFileInfo;
    }

    // Approval decisions require approve permission; commercial Part 3 terms
    // are editable by users with Vehicle Negotiation edit permission.
    if (body.approval) {
      // Update Part 1 fields
      if (hasApprovePermission && body.approval.part1Status !== undefined) {
        vehicleNegotiation.approval.part1Status = body.approval.part1Status;
      }
      if (hasApprovePermission && body.approval.part1Remarks !== undefined) {
        vehicleNegotiation.approval.part1Remarks = body.approval.part1Remarks;
      }

      // Update Part 3 fields
      if (hasApprovePermission && body.approval.part3Status !== undefined) {
        vehicleNegotiation.approval.part3Status = body.approval.part3Status;
      }
      if (hasApprovePermission && body.approval.part3Remarks !== undefined) {
        vehicleNegotiation.approval.part3Remarks = body.approval.part3Remarks;
      }

      // Update commercial Part 3 fields
      if (hasEditPermission && body.approval.vendorName !== undefined) {
        vehicleNegotiation.approval.vendorName = body.approval.vendorName;
      }
      if (hasEditPermission && body.approval.vendorCode !== undefined) {
        vehicleNegotiation.approval.vendorCode = body.approval.vendorCode;
      }
      if (hasEditPermission && body.approval.vendorId !== undefined) {
        vehicleNegotiation.approval.vendorId = body.approval.vendorId;
      }
      if (hasEditPermission && body.approval.vendorStatus !== undefined) {
        vehicleNegotiation.approval.vendorStatus = body.approval.vendorStatus;
      }
      if (hasEditPermission && body.approval.rateType !== undefined) {
        vehicleNegotiation.approval.rateType = body.approval.rateType;
      }
      if (hasEditPermission && body.approval.finalPerMT !== undefined) {
        vehicleNegotiation.approval.finalPerMT = Number(body.approval.finalPerMT);
      }
      if (hasEditPermission && body.approval.finalFix !== undefined) {
        vehicleNegotiation.approval.finalFix = finalFix;
      }
      if (hasEditPermission && body.approval.paymentTerms !== undefined) {
        vehicleNegotiation.approval.paymentTerms = body.approval.paymentTerms;
      }
      if (hasEditPermission && body.approval.advance !== undefined) {
        vehicleNegotiation.approval.advance = Number(body.approval.advance) || 0;
      }
      // Placement fields are written only by the dedicated placement endpoint,
      // and memo metadata only by its dedicated memo endpoint. This keeps the
      // two field-level permissions enforceable even when this legacy endpoint
      // receives a larger approval payload.
    }

    if(hasEditPermission && (body.vendors || body.approval)) {
      vehicleNegotiation.approval.purchaseType=vnnPurchaseType(vehicleNegotiation.vendors,vehicleNegotiation.approval);
      if(body.approval?.commercialRemarks!==undefined)vehicleNegotiation.approval.commercialRemarks=String(body.approval.commercialRemarks);
    }
    if (body.placement !== undefined) {
      vehicleNegotiation.approval.vehicleNo = String(body.placement.vehicleNo).trim();
      vehicleNegotiation.approval.mobile = String(body.placement.mobile).trim();
      vehicleNegotiation.workflow ||= {};
      vehicleNegotiation.workflow.placementCompletedAt = new Date();
      vehicleNegotiation.workflow.placementCompletedBy = user.id || null;
      vehicleNegotiation.workflow.audit ||= [];
      vehicleNegotiation.workflow.audit.push({ action: 'vehicle-placement-saved', by: user.id || null, at: new Date() });
    }
    // Saving an amendment keeps both parts open until explicit submission.
    if (isGeneralEdit && ['unlocked', 'pendingReapproval'].includes(vehicleNegotiation.reapprovalState)) {
      vehicleNegotiation.approval.part1Status = 'Pending';
      vehicleNegotiation.approval.part3Status = 'Pending';
      vehicleNegotiation.panelStatus = 'Draft';
      vehicleNegotiation.reapprovalState = 'unlocked';
    }

    if (body.submitVnn === true) {
      if (!isGeneralEdit) return NextResponse.json({ success: false, message: 'Save the VNN details before submitting them for approval.' }, { status: 400 });
      vehicleNegotiation.approval.part1Status = 'Pending';
      vehicleNegotiation.approval.part3Status = 'Pending';
      vehicleNegotiation.approval.part1Remarks = '';
      vehicleNegotiation.approval.part3Remarks = '';
      vehicleNegotiation.panelStatus = 'Submitted';
      vehicleNegotiation.workflow = vehicleNegotiation.workflow || {};
      vehicleNegotiation.workflow.part1Locked = true;
      vehicleNegotiation.workflow.part1LockedAt = new Date();
      vehicleNegotiation.workflow.part1LockedBy = user.id || null;
      if (vehicleNegotiation.reapprovalState === 'unlocked') vehicleNegotiation.reapprovalState = 'pendingApproval';
      vehicleNegotiation.workflow.audit = vehicleNegotiation.workflow.audit || [];
      vehicleNegotiation.workflow.audit.push({ action: 'vnn-submitted-for-combined-approval', by: user.id || null, at: new Date() });
    }

    // Check links and save atomically so concurrent edits cannot reuse an order.
    if (body.orders || body.selectedOrderPanels) {
      await mongoose.connection.transaction(async session => {
        await assertVnnOrdersAvailable(user, vehicleNegotiation, session);
        await vehicleNegotiation.save({ session });
      });
    } else {
      await vehicleNegotiation.save();
    }

    if (body.placement !== undefined) await syncOperationalDriverProfile({ companyId: user.companyId, driverName: vehicleNegotiation.approval.driverName, mobile: vehicleNegotiation.approval.mobile, licenceNumber: vehicleNegotiation.approval.drivingLicense, source: 'vnn', sourceReference: vehicleNegotiation.vnnNo, createdBy: user.id });

    if (!wasReadyForDownstream && isVnnReadyForDownstream(vehicleNegotiation)) {
      await Promise.all([
        notifyModuleCreateUsers({
          user, module: 'Pricing Panel', panelLabel: 'Vehicle Negotiation',
          reference: vehicleNegotiation.vnnNo, url: '/admin/pricing-panel/create',
        }),
        notifyModuleCreateUsers({
          user, module: 'Loading Info', panelLabel: 'Vehicle Negotiation',
          reference: vehicleNegotiation.vnnNo, url: '/admin/Loading-Info/create',
        }),
      ]);
    }
    if (body.submitVnn === true) {
      await notifyModuleApprovers({ user, module: 'Vehicle Negotiation', panelLabel: 'Vehicle Negotiation', reference: vehicleNegotiation.vnnNo, url: `/admin/vehicle-negotiation/${vehicleNegotiation._id}` });
    }

    return NextResponse.json({
      success: true,
      message: "Vehicle negotiation updated successfully",
      data: {
        _id: vehicleNegotiation._id,
        vnnNo: vehicleNegotiation.vnnNo
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PUT /vehicle-negotiation error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json({
        success: false,
        message: messages.join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update vehicle negotiation"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   DELETE /api/vehicle-negotiation - Requires 'delete' permission
======================================== */
async function branchHandlerDELETE(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'delete');
    if (error) {
      return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
    }
    return await handleModuleDelete(req, 'vnn', user);

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation ID is required"
      }, { status: 400 });
    }

    console.log(`🗑️ Deleting vehicle negotiation: ${id}`);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid vehicle negotiation ID format"
      }, { status: 400 });
    }

    const vehicleNegotiation = await VehicleNegotiation.findOne(companyScopeFilter(user, { _id: id })).select('vnnNo').lean();

    if (!vehicleNegotiation) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation not found"
      }, { status: 404 });
    }

    const [pricingExists, loadingExists] = await Promise.all([
      PricingPanel.exists(companyScopeFilter(user, { 'orders.vehicleNegotiationId': id })),
      LoadingPanel.exists(companyScopeFilter(user, {
        $or: [
          { 'selectedVehicleNegotiation.id': id },
          { vehicleNegotiationNo: vehicleNegotiation.vnnNo }
        ]
      }))
    ]);

    if (pricingExists || loadingExists) {
      return NextResponse.json({
        success: false,
        message: 'This Vehicle Negotiation is already used in Pricing or Loading and cannot be deleted.'
      }, { status: 409 });
    }

    // Rate Target is stored in this same VNN document, so deleting the VNN
    // removes its Rate Target data atomically as part of this operation.
    const result = await VehicleNegotiation.deleteOne(companyScopeFilter(user, { _id: id }));

    if (result.deletedCount === 0) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation not found"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Vehicle negotiation deleted successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("❌ DELETE /vehicle-negotiation error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to delete vehicle negotiation"
    }, { status: 500 });
  }
}

/* ========================================
   PATCH /api/vehicle-negotiation - Requires 'approve' permission
   Specifically for approval/rejection actions
======================================== */
/* ========================================
   PATCH /api/vehicle-negotiation - Requires 'approve' permission
   Specifically for approval/rejection actions
======================================== */
async function branchHandlerPATCH(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'approve');
    if (error) {
      return NextResponse.json({ success: false, message: error, code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' }, { status });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const { id, action, part, remarks, vendorName, vendorCode, finalPerMT, finalFix, memoStatus } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating vehicle negotiation status: ${id} - Action: ${action} - Part: ${part || 'all'}`);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid vehicle negotiation ID format"
      }, { status: 400 });
    }

    const vehicleNegotiation = await VehicleNegotiation.findOne(companyScopeFilter(user, { _id: id }));

    if (!vehicleNegotiation) {
      return NextResponse.json({
        success: false,
        message: "Vehicle negotiation not found"
      }, { status: 404 });
    }

    const wasReadyForDownstream = isVnnReadyForDownstream(vehicleNegotiation);
    const isPendingReapproval = ['pendingApproval', 'pendingReapproval'].includes(vehicleNegotiation.reapprovalState);

    if (vehicleNegotiation.upstreamPending?.length || vehicleNegotiation.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This Vehicle Negotiation cannot be approved until its upstream corrections are reviewed.' }, { status: 409 });
    }
    if (vehicleNegotiation.reapprovalState === 'unlocked') return NextResponse.json({ success: false, message: 'This Vehicle Negotiation must be edited and resubmitted before approval.' }, { status: 409 });

    // Handle approve action for specific part
    if (action === 'approve') {
      try { await assertSourcesCurrent(vehicleNegotiation, user.companyId); }
      catch (staleError) { return NextResponse.json({ success: false, message: staleError.message }, { status: staleError.status || 409 }); }
      const reviewedVnn = await withApprovedVnnLocationRemarks(vehicleNegotiation.toObject(), user);
      for (let index = 0; index < vehicleNegotiation.orders.length; index++) {
        vehicleNegotiation.orders[index].locationRemark = reviewedVnn.orders[index].locationRemark || '';
      }
      const partToUpdate = part === 'part2' ? 'part2' : 'all';

      if (partToUpdate === 'part2') {
        return NextResponse.json({
          success: false,
          message: 'Rate Target has no separate approval. Save the Rate Target record to complete Part 2.'
        }, { status: 409 });
      }

      // Update specific part status
      if (partToUpdate === 'all') {
        vehicleNegotiation.approval.part1Status = 'Approved';
        vehicleNegotiation.approval.part3Status = 'Approved';
        if (remarks !== undefined) {
          vehicleNegotiation.approval.part1Remarks = remarks;
          vehicleNegotiation.approval.part3Remarks = remarks;
        }
        vehicleNegotiation.panelStatus = 'Approved';
      } else if (partToUpdate === 'part1') {
        vehicleNegotiation.approval.part1Status = 'Approved';
        if (remarks !== undefined) vehicleNegotiation.approval.part1Remarks = remarks;
      } else if (partToUpdate === 'part3') {
        vehicleNegotiation.approval.part3Status = 'Approved';
        if (remarks !== undefined) vehicleNegotiation.approval.part3Remarks = remarks;
        vehicleNegotiation.panelStatus = 'Approved';
      }

      // Update shared fields if provided
      if (vendorName) vehicleNegotiation.approval.vendorName = vendorName;
      if (vendorCode) vehicleNegotiation.approval.vendorCode = vendorCode;
      if (finalPerMT !== undefined) vehicleNegotiation.approval.finalPerMT = Number(finalPerMT);
      if (finalFix !== undefined) {
        const fixedRate = parseVnnFixedRate(finalFix);
        if (fixedRate === null) return NextResponse.json({ success: false, message: INVALID_VNN_FIXED_RATE }, { status: 422 });
        vehicleNegotiation.approval.finalFix = fixedRate;
      }
      if (memoStatus) vehicleNegotiation.approval.memoStatus = memoStatus;

      await vehicleNegotiation.save();

      if (isPendingReapproval || (!wasReadyForDownstream && isVnnReadyForDownstream(vehicleNegotiation))) {
        try { await recordApprovedRevision('vnn', vehicleNegotiation._id, user); }
        catch (syncError) { return NextResponse.json({ success: false, message: `Vehicle Negotiation approved, but downstream sync failed and is blocked for admin retry: ${syncError.message}` }, { status: 503 }); }
        await Promise.all([
          notifyModuleCreateUsers({
            user, module: 'Pricing Panel', panelLabel: 'Vehicle Negotiation',
            reference: vehicleNegotiation.vnnNo, url: '/admin/pricing-panel/create',
          }),
          notifyModuleCreateUsers({
            user, module: 'Loading Info', panelLabel: 'Vehicle Negotiation',
            reference: vehicleNegotiation.vnnNo, url: '/admin/Loading-Info/create',
          }),
        ]);
      }

      await notifyModuleDecision({ user, record: vehicleNegotiation, module: 'Vehicle Negotiation', reference: vehicleNegotiation.vnnNo, action: 'approve', url: `/admin/vehicle-negotiation/${vehicleNegotiation._id}` });
      return NextResponse.json({
        success: true,
        message: partToUpdate === 'all' ? 'Vehicle negotiation approved successfully' : `Part ${partToUpdate} approved successfully`,
        data: {
          _id: vehicleNegotiation._id,
          vnnNo: vehicleNegotiation.vnnNo,
          part1Status: vehicleNegotiation.approval.part1Status,
          part3Status: vehicleNegotiation.approval.part3Status
        }
      }, { status: 200 });
    }

    // Handle reject action for specific part
    else if (action === 'reject') {
      const partToUpdate = part === 'part2' ? 'part2' : 'all';

      if (partToUpdate === 'part2') {
        return NextResponse.json({
          success: false,
          message: 'Rate Target has no separate approval. Update the Rate Target record instead.'
        }, { status: 409 });
      }

      if (partToUpdate === 'all') {
        vehicleNegotiation.approval.part1Status = 'Reject';
        vehicleNegotiation.approval.part3Status = 'Reject';
        if (remarks !== undefined) {
          vehicleNegotiation.approval.part1Remarks = remarks;
          vehicleNegotiation.approval.part3Remarks = remarks;
        }
        vehicleNegotiation.panelStatus = 'Rejected';
      } else if (partToUpdate === 'part1') {
        vehicleNegotiation.approval.part1Status = 'Reject';
        if (remarks !== undefined) vehicleNegotiation.approval.part1Remarks = remarks;
      } else if (partToUpdate === 'part3') {
        vehicleNegotiation.approval.part3Status = 'Reject';
        if (remarks !== undefined) vehicleNegotiation.approval.part3Remarks = remarks;
        vehicleNegotiation.panelStatus = 'Rejected';
      }

      if (['pendingApproval', 'pendingReapproval'].includes(vehicleNegotiation.reapprovalState)) vehicleNegotiation.reapprovalState = 'unlocked';

      await vehicleNegotiation.save();

      await notifyModuleDecision({ user, record: vehicleNegotiation, module: 'Vehicle Negotiation', reference: vehicleNegotiation.vnnNo, action: 'reject', url: `/admin/vehicle-negotiation/${vehicleNegotiation._id}` });
      return NextResponse.json({
        success: true,
        message: partToUpdate === 'all' ? 'Vehicle negotiation rejected successfully' : `Part ${partToUpdate} rejected successfully`,
        data: {
          _id: vehicleNegotiation._id,
          vnnNo: vehicleNegotiation.vnnNo,
          part1Status: vehicleNegotiation.approval.part1Status,
          part3Status: vehicleNegotiation.approval.part3Status
        }
      }, { status: 200 });
    }

    else {
      return NextResponse.json({
        success: false,
        message: "Invalid action. Allowed: approve, reject"
      }, { status: 400 });
    }

  } catch (error) {
    console.error("❌ PATCH /vehicle-negotiation error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update vehicle negotiation status"
    }, { status: 500 });
  }
}

export const GET = withBranchAccess(branchHandlerGET);
export const POST = withBranchAccess(branchHandlerPOST);
export const PUT = withBranchAccess(branchHandlerPUT);
export const DELETE = withBranchAccess(branchHandlerDELETE);
export const PATCH = withBranchAccess(branchHandlerPATCH);
