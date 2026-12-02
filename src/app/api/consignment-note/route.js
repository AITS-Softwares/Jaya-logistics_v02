import { applyLrLocationRemarks } from '@/lib/lrDestination.mjs';
import { destinationLabel } from '@/lib/destination.mjs';
import { assertPanelSourceAvailable, withPanelSourceGuard } from '@/lib/panelSourceExclusivity';
import { reconcileOrderCancellations } from '@/lib/reconcileOrderCancellations';
import { panelApprovalStatus } from '@/lib/reapprovalPresentation.mjs';
import { isVnnReadyForDownstream } from '@/lib/vehicleNegotiationWorkflow';
import { saveNumberedDocument } from '@/lib/saveNumberedDocument';

// // import { NextResponse } from "next/server";
// // import connectDb from "@/lib/db";
// // import ConsignmentNote from "./ConsignmentNote";
// // import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// // import { getNextLRNumber } from "./ConsignmentCounter";
// // import mongoose from 'mongoose';

// // // Helper function to convert to number
// // function num(value) {
// //   if (value === null || value === undefined || value === '') return 0;
// //   const n = Number(value);
// //   return Number.isFinite(n) ? n : 0;
// // }

// // // ✅ Role-based access check
// // function isAuthorized(user) {
// //   return (
// //     user?.type === "company" ||
// //     user?.role === "Admin" ||
// //     user?.permissions?.includes("consignment_note")
// //   );
// // }

// // async function validateUser(req) {
// //   const token = getTokenFromHeader(req);
// //   if (!token) return { error: "Token missing", status: 401 };

// //   try {
// //     const user = await verifyJWT(token);
// //     if (!user) return { error: "Invalid token", status: 401 };
// //     if (!isAuthorized(user)) return { error: "Unauthorized", status: 403 };
// //     return { user, error: null, status: 200 };
// //   } catch (err) {
// //     console.error("JWT Verification Failed:", err?.message || err);
// //     return { error: "Invalid token", status: 401 };
// //   }
// // }

// // /* ========================================
// //    GET /api/consignment-note
// // ======================================== */
// // export async function GET(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error }, { status });
// //     }

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");
// //     const lrNo = url.searchParams.get("lrNo");
// //     const format = url.searchParams.get("format");
// //     const search = url.searchParams.get("search");
// //     const fromDate = url.searchParams.get("fromDate");
// //     const toDate = url.searchParams.get("toDate");
// //     const statusFilter = url.searchParams.get("status");

// //     // ============ CASE 1: GET SINGLE BY ID ============
// //     if (id) {
// //       if (!mongoose.Types.ObjectId.isValid(id)) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Invalid consignment note ID format" 
// //         }, { status: 400 });
// //       }

// //       const note = await ConsignmentNote.findOne({
// //         _id: id,
// //         companyId: user.companyId
// //       }).lean();

// //       if (!note) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Consignment note not found" 
// //         }, { status: 404 });
// //       }

// //       return NextResponse.json({ 
// //         success: true, 
// //         data: note 
// //       }, { status: 200 });
// //     }

// //     // ============ CASE 2: GET SINGLE BY LR NUMBER ============
// //     if (lrNo) {
// //       const note = await ConsignmentNote.findOne({
// //         lrNo: lrNo,
// //         companyId: user.companyId
// //       }).lean();

// //       if (!note) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: "Consignment note not found" 
// //         }, { status: 404 });
// //       }

// //       return NextResponse.json({ 
// //         success: true, 
// //         data: note 
// //       }, { status: 200 });
// //     }

// //     // ============ CASE 3: TABLE FORMAT FOR LIST VIEW ============
// //     if (format === 'table') {
// //       let query = { companyId: user.companyId };

// //       // Search filter
// //       if (search) {
// //         query.$or = [
// //           { lrNo: { $regex: search, $options: 'i' } },
// //           { loadingInfoNo: { $regex: search, $options: 'i' } },
// //           { vnnNo: { $regex: search, $options: 'i' } },
// //           { 'header.partyName': { $regex: search, $options: 'i' } },
// //           { 'header.orderNo': { $regex: search, $options: 'i' } },
// //           { 'header.vendorName': { $regex: search, $options: 'i' } },
// //           { 'header.vehicleNo': { $regex: search, $options: 'i' } }
// //         ];
// //       }

// //       // Status filter
// //       if (statusFilter) {
// //         query['header.status'] = statusFilter;
// //       }

// //       // Date range filter
// //       if (fromDate || toDate) {
// //         query.createdAt = {};
// //         if (fromDate) {
// //           query.createdAt.$gte = new Date(fromDate);
// //         }
// //         if (toDate) {
// //           query.createdAt.$lte = new Date(toDate + 'T23:59:59');
// //         }
// //       }

// //       const notes = await ConsignmentNote.find(query)
// //         .sort({ createdAt: -1 })
// //         .lean();

// //       const tableData = notes.map(note => ({
// //         _id: note._id,
// //         date: note.createdAt ? new Date(note.createdAt).toLocaleDateString('en-GB').replace(/\//g, '.') : '',
// //         lrNo: note.lrNo || 'N/A',
// //         loadingInfoNo: note.loadingInfoNo || '',
// //         vnnNo: note.vnnNo || '',
// //         partyName: note.header?.partyName || 'N/A',
// //         orderNo: note.header?.orderNo || 'N/A',
// //         vendorName: note.header?.vendorName || 'N/A',
// //         vendorCode: note.header?.vendorCode || 'N/A',
// //         from: note.header?.from || 'N/A',
// //         to: note.header?.to || 'N/A',
// //         vehicleNo: note.header?.vehicleNo || 'N/A',
// //         totalWeight: note.totalWeight || 0,
// //         unit: note.header?.unit || 'MT',
// //         status: note.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('lr', note)
// //       }));

// //       return NextResponse.json({
// //         success: true,
// //         data: tableData,
// //         count: tableData.length
// //       }, { status: 200 });
// //     }

// //     // ============ CASE 4: LIST FOR DROPDOWNS ============
// //     const notes = await ConsignmentNote.find({ 
// //       companyId: user.companyId 
// //     })
// //     .select('lrNo loadingInfoNo vnnNo header.partyName header.orderNo header.status')
// //     .sort({ createdAt: -1 })
// //     .lean();

// //     return NextResponse.json({
// //       success: true,
// //       data: notes
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ GET /consignment-note error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to fetch consignment notes"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    POST /api/consignment-note - Create New
// // ======================================== */
// // export async function POST(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error }, { status });
// //     }

// //     const body = await req.json();


    console.log("📝 Creating new consignment note");

// //     // Generate LR number if not provided
// //     let lrNo = body.header?.lrNo || await getNextLRNumber(user.companyId);

// //     // Check if loadingInfoNo is already used (if provided)
// //     if (body.loadingInfoNo) {
// //       const existing = await ConsignmentNote.findOne({
// //         loadingInfoNo: body.loadingInfoNo,
// //         companyId: user.companyId
// //       });

// //       if (existing) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: `Loading Info ${body.loadingInfoNo} is already used in consignment note ${existing.lrNo}` 
// //         }, { status: 400 });
// //       }
// //     }

// //     // Process pack data from frontend structure
// //     const packData = {
// //       PALLETIZATION: (body.packData?.PALLETIZATION || []).map(row => ({
// //         _id: row._id,
// //         packType: "PALLETIZATION",
// //         noOfPallets: row.noOfPallets || '',
// //         unitPerPallets: row.unitPerPallets || '',
// //         totalPkgs: row.totalPkgs || '',
// //         pkgsType: row.pkgsType || '',
// //         uom: row.uom || 'MT',
// //         skuSize: row.skuSize || '',
// //         packWeight: row.packWeight || '',
// //         productName: row.productName || '',
// //         wtLtr: row.wtLtr || '',
// //         actualWt: row.actualWt || '',
// //         chargedWt: row.chargedWt || '',
// //         wtUom: row.wtUom || 'MT'
// //       })),
// //       'UNIFORM - BAGS/BOXES': (body.packData?.['UNIFORM - BAGS/BOXES'] || []).map(row => ({
// //         _id: row._id,
// //         packType: "UNIFORM - BAGS/BOXES",
// //         totalPkgs: row.totalPkgs || '',
// //         pkgsType: row.pkgsType || '',
// //         uom: row.uom || '',
// //         skuSize: row.skuSize || '',
// //         packWeight: row.packWeight || '',
// //         productName: row.productName || '',
// //         wtLtr: row.wtLtr || '',
// //         actualWt: row.actualWt || '',
// //         chargedWt: row.chargedWt || '',
// //         wtUom: row.wtUom || 'MT'
// //       })),
// //       'LOOSE - CARGO': (body.packData?.['LOOSE - CARGO'] || []).map(row => ({
// //         _id: row._id,
// //         packType: "LOOSE - CARGO",
// //         uom: row.uom || 'MT',
// //         productName: row.productName || '',
// //         actualWt: row.actualWt || '',
// //         chargedWt: row.chargedWt || ''
// //       })),
// //       'NON-UNIFORM - GENERAL CARGO': (body.packData?.['NON-UNIFORM - GENERAL CARGO'] || []).map(row => ({
// //         _id: row._id,
// //         packType: "NON-UNIFORM - GENERAL CARGO",
// //         nos: row.nos || '',
// //         productName: row.productName || '',
// //         uom: row.uom || 'MT',
// //         length: row.length || '',
// //         width: row.width || '',
// //         height: row.height || '',
// //         actualWt: row.actualWt || '',
// //         chargedWt: row.chargedWt || ''
// //       }))
// //     };

// //     // Create consignment note
// //     const consignmentNote = new ConsignmentNote({
// //       lrNo,
// //       vnnNo: body.vnnNo || '',
// //       vehicleNegotiationRef: body.vehicleNegotiationRef || null,
// //       loadingInfoNo: body.loadingInfoNo || '',
// //       header: {
// //         orderNo: body.header?.orderNo || '',
// //         partyName: body.header?.partyName || '',
// //         orderType: body.header?.orderType || 'Sales',
// //         plantCode: body.header?.plantCode || '',
// //         plantName: body.header?.plantName || '',
// //         hiredOwned: body.header?.hiredOwned || 'Hired',
// //         vendorCode: body.header?.vendorCode || '',
// //         vendorName: body.header?.vendorName || '',
// //         from: body.header?.from || '',
// //         to: body.header?.to || '',
// //         taluka: body.header?.taluka || '',
// //         district: body.header?.district || '',
// //         state: body.header?.state || '',
// //         vehicleNo: body.header?.vehicleNo || '',
// //         partyNo: body.header?.partyNo || '',
// //         lrNo: body.header?.lrNo || lrNo,
// //         lrDate: body.header?.lrDate || '',
// //         unit: body.header?.unit || 'MT',
// //         status: body.header?.status || 'Pending'
// //       },
// //       consignor: {
// //         name: body.consignor?.name || '',
// //         address: body.consignor?.address || '',
// //         customerId: body.consignor?.customerId || '',
// //         selectedAddressTitle: body.consignor?.selectedAddressTitle || ''
// //       },
// //       consignee: {
// //         name: body.consignee?.name || '',
// //         address: body.consignee?.address || '',
// //         customerId: body.consignee?.customerId || '',
// //         selectedAddressTitle: body.consignee?.selectedAddressTitle || ''
// //       },
// //       invoice: {
// //         boeInvoice: body.invoice?.boeInvoice || 'As Per Invoice',
// //         boeInvoiceNo: body.invoice?.boeInvoiceNo || '',
// //         boeInvoiceDate: body.invoice?.boeInvoiceDate || '',
// //         invoiceValue: body.invoice?.invoiceValue || ''
// //       },
// //       ewaybill: {
// //         ewaybillNo: body.ewaybill?.ewaybillNo || '',
// //         expiryDate: body.ewaybill?.expiryDate || '',
// //         containerNo: body.ewaybill?.containerNo || ''
// //       },
// //       packData: packData,
// //       companyId: user.companyId,
// //       createdBy: user.id
// //     });

// //     await consignmentNote.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Consignment note created successfully",
// //       data: {
// //         _id: consignmentNote._id,
// //         lrNo: consignmentNote.lrNo,
// //         loadingInfoNo: consignmentNote.loadingInfoNo
// //       }
// //     }, { status: 201 });

// //   } catch (error) {
// //     console.error("❌ POST /consignment-note error:", error);

// //     if (error.code === 11000) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "LR number already exists" 
// //       }, { status: 400 });
// //     }

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to create consignment note"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    PUT /api/consignment-note - Update
// // ======================================== */
// // export async function PUT(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error }, { status });
// //     }

// //     const body = await req.json();
// //     const { id } = body;

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Consignment note ID is required" 
// //       }, { status: 400 });
// //     }

// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid consignment note ID format" 
// //       }, { status: 400 });
// //     }

// //     const note = await ConsignmentNote.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!note) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Consignment note not found" 
// //       }, { status: 404 });
// //     }

// //     // Check if loadingInfoNo is being changed and if new one is already used
// //     if (body.loadingInfoNo && body.loadingInfoNo !== note.loadingInfoNo) {
// //       const existing = await ConsignmentNote.findOne({
// //         loadingInfoNo: body.loadingInfoNo,
// //         companyId: user.companyId,
// //         _id: { $ne: id }
// //       });

// //       if (existing) {
// //         return NextResponse.json({ 
// //           success: false, 
// //           message: `Loading Info ${body.loadingInfoNo} is already used in consignment note ${existing.lrNo}` 
// //         }, { status: 400 });
// //       }
// //     }

// //     // Update reference fields
// //     if (body.vnnNo !== undefined) note.vnnNo = body.vnnNo;
// //     if (body.vehicleNegotiationRef !== undefined) note.vehicleNegotiationRef = body.vehicleNegotiationRef;
// //     if (body.loadingInfoNo !== undefined) note.loadingInfoNo = body.loadingInfoNo;

// //     // Update header
// //     if (body.header) {
// //       note.header = {
// //         ...note.header,
// //         ...body.header
// //       };
// //     }

// //     // Update consignor
// //     if (body.consignor) {
// //       note.consignor = {
// //         ...note.consignor,
// //         ...body.consignor
// //       };
// //     }

// //     // Update consignee
// //     if (body.consignee) {
// //       note.consignee = {
// //         ...note.consignee,
// //         ...body.consignee
// //       };
// //     }

// //     // Update invoice
// //     if (body.invoice) {
// //       note.invoice = {
// //         ...note.invoice,
// //         ...body.invoice
// //       };
// //     }

// //     // Update ewaybill
// //     if (body.ewaybill) {
// //       note.ewaybill = {
// //         ...note.ewaybill,
// //         ...body.ewaybill
// //       };
// //     }

// //     // Update pack data
// //     if (body.packData) {
// //       note.packData = {
// //         PALLETIZATION: (body.packData.PALLETIZATION || []).map(row => ({
// //           _id: row._id,
// //           packType: "PALLETIZATION",
// //           noOfPallets: row.noOfPallets || '',
// //           unitPerPallets: row.unitPerPallets || '',
// //           totalPkgs: row.totalPkgs || '',
// //           pkgsType: row.pkgsType || '',
// //           uom: row.uom || 'MT',
// //           skuSize: row.skuSize || '',
// //           packWeight: row.packWeight || '',
// //           productName: row.productName || '',
// //           wtLtr: row.wtLtr || '',
// //           actualWt: row.actualWt || '',
// //           chargedWt: row.chargedWt || '',
// //           wtUom: row.wtUom || 'MT'
// //         })),
// //         'UNIFORM - BAGS/BOXES': (body.packData['UNIFORM - BAGS/BOXES'] || []).map(row => ({
// //           _id: row._id,
// //           packType: "UNIFORM - BAGS/BOXES",
// //           totalPkgs: row.totalPkgs || '',
// //           pkgsType: row.pkgsType || '',
// //           uom: row.uom || '',
// //           skuSize: row.skuSize || '',
// //           packWeight: row.packWeight || '',
// //           productName: row.productName || '',
// //           wtLtr: row.wtLtr || '',
// //           actualWt: row.actualWt || '',
// //           chargedWt: row.chargedWt || '',
// //           wtUom: row.wtUom || 'MT'
// //         })),
// //         'LOOSE - CARGO': (body.packData['LOOSE - CARGO'] || []).map(row => ({
// //           _id: row._id,
// //           packType: "LOOSE - CARGO",
// //           uom: row.uom || 'MT',
// //           productName: row.productName || '',
// //           actualWt: row.actualWt || '',
// //           chargedWt: row.chargedWt || ''
// //         })),
// //         'NON-UNIFORM - GENERAL CARGO': (body.packData['NON-UNIFORM - GENERAL CARGO'] || []).map(row => ({
// //           _id: row._id,
// //           packType: "NON-UNIFORM - GENERAL CARGO",
// //           nos: row.nos || '',
// //           productName: row.productName || '',
// //           uom: row.uom || 'MT',
// //           length: row.length || '',
// //           width: row.width || '',
// //           height: row.height || '',
// //           actualWt: row.actualWt || '',
// //           chargedWt: row.chargedWt || ''
// //         }))
// //       };
// //     }

// //     note.updatedAt = Date.now();
// //     await note.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Consignment note updated successfully",
// //       data: {
// //         _id: note._id,
// //         lrNo: note.lrNo,
// //         loadingInfoNo: note.loadingInfoNo
// //       }
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ PUT /consignment-note error:", error);

// //     if (error.name === 'ValidationError') {
// //       const messages = Object.values(error.errors).map(err => err.message);
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: messages.join(', ') 
// //       }, { status: 400 });
// //     }

// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to update consignment note"
// //     }, { status: 500 });
// //   }
// // }

// // /* ========================================
// //    DELETE /api/consignment-note - Delete
// // ======================================== */
// // export async function DELETE(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) {
// //       return NextResponse.json({ success: false, message: error }, { status });
// //     }

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");

// //     if (!id) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Consignment note ID is required" 
// //       }, { status: 400 });
// //     }

// //     if (!mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Invalid consignment note ID format" 
// //       }, { status: 400 });
// //     }

// //     // Find the note first to check if it exists
// //     const note = await ConsignmentNote.findOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     if (!note) {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: "Consignment note not found" 
// //       }, { status: 404 });
// //     }

// //     // Don't delete approved/completed notes
// //     if (note.header?.status === 'Approved' || note.header?.status === 'Completed') {
// //       return NextResponse.json({ 
// //         success: false, 
// //         message: `Cannot delete ${note.header.status} consignment note` 
// //       }, { status: 400 });
// //     }

// //     // Delete the note
// //     await ConsignmentNote.deleteOne({
// //       _id: id,
// //       companyId: user.companyId
// //     });

// //     console.log(`✅ Consignment note deleted: ${note.lrNo}`);

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Consignment note deleted successfully",
// //       data: {
// //         lrNo: note.lrNo,
// //         loadingInfoNo: note.loadingInfoNo
// //       }
// //     }, { status: 200 });

// //   } catch (error) {
// //     console.error("❌ DELETE /consignment-note error:", error);
// //     return NextResponse.json({ 
// //       success: false, 
// //       message: error.message || "Failed to delete consignment note"
// //     }, { status: 500 });
// //   }
// // }

// import { NextResponse } from "next/server";
// import connectDb from "@/lib/db";
// import ConsignmentNote from "./ConsignmentNote";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import { getNextLRNumber } from "./ConsignmentCounter";
// import mongoose from 'mongoose';

// // ── PERMISSION FUNCTIONS ──

// function isAuthorized(user) {
//   if (!user) return false;

//   // Company admins have full access
//   if (user.type === "company") return true;

//   // Admin role has full access
//   if (user.roles && user.roles.includes("Admin")) return true;

//   // Check module-based permissions for "Consignment Note"
//   const modules = user.modules || {};
//   const moduleData = modules["Consignment Note"];

//   if (!moduleData || !moduleData.selected) return false;

//   return true;
// }

// function hasPermission(user, action) {
//   if (!user) return false;
//   if (user.type === "company") return true;
//   if (user.roles && user.roles.includes("Admin")) return true;

//   const modules = user.modules || {};
//   const moduleData = modules["Consignment Note"];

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
//         error: "Access denied. You don't have permission to access Consignment Notes.", 
//         status: 403 
//       };
//     }

//     if (requiredAction && !hasPermission(user, requiredAction)) {
//       return { 
//         error: `Permission denied: ${requiredAction} action not allowed for Consignment Notes.`, 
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
//    GET /api/consignment-note - Requires 'view' permission
// ======================================== */
// export async function GET(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'view');
//     if (error) {
//       return NextResponse.json({ 
//         success: false, 
//         message: error,
//         code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//       }, { status });
//     }

//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");
//     const lrNo = url.searchParams.get("lrNo");
//     const format = url.searchParams.get("format");
//     const search = url.searchParams.get("search");
//     const fromDate = url.searchParams.get("fromDate");
//     const toDate = url.searchParams.get("toDate");
//     const statusFilter = url.searchParams.get("status");

//     // ============ CASE 1: GET SINGLE BY ID ============
//     if (id) {
//       if (!isValidObjectId(id)) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Invalid consignment note ID format" 
//         }, { status: 400 });
//       }

//       const note = await ConsignmentNote.findOne({
//         _id: id,
//         companyId: user.companyId
//       }).lean();

//       if (!note) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Consignment note not found" 
//         }, { status: 404 });
//       }

//       return NextResponse.json({ 
//         success: true, 
//         data: note 
//       }, { status: 200 });
//     }

//     // ============ CASE 2: GET SINGLE BY LR NUMBER ============
//     if (lrNo) {
//       const note = await ConsignmentNote.findOne({
//         lrNo: lrNo,
//         companyId: user.companyId
//       }).lean();

//       if (!note) {
//         return NextResponse.json({ 
//           success: false, 
//           message: "Consignment note not found" 
//         }, { status: 404 });
//       }

//       return NextResponse.json({ 
//         success: true, 
//         data: note 
//       }, { status: 200 });
//     }

//     // ============ CASE 3: TABLE FORMAT FOR LIST VIEW ============
//     if (format === 'table') {
//       let query = { companyId: user.companyId };

//       // Search filter
//       if (search) {
//         query.$or = [
//           { lrNo: { $regex: search, $options: 'i' } },
//           { loadingInfoNo: { $regex: search, $options: 'i' } },
//           { vnnNo: { $regex: search, $options: 'i' } },
//           { 'header.partyName': { $regex: search, $options: 'i' } },
//           { 'header.orderNo': { $regex: search, $options: 'i' } },
//           { 'header.vendorName': { $regex: search, $options: 'i' } },
//           { 'header.vehicleNo': { $regex: search, $options: 'i' } }
//         ];
//       }

//       // Status filter
//       if (statusFilter) {
//         query['header.status'] = statusFilter;
//       }

//       // Date range filter
//       if (fromDate || toDate) {
//         query.createdAt = {};
//         if (fromDate) {
//           query.createdAt.$gte = new Date(fromDate);
//         }
//         if (toDate) {
//           query.createdAt.$lte = new Date(toDate + 'T23:59:59');
//         }
//       }

//       const notes = await ConsignmentNote.find(query)
//         .sort({ createdAt: -1 })
//         .lean();

//       const tableData = notes.map(note => ({
//         _id: note._id,
//         date: note.createdAt ? new Date(note.createdAt).toLocaleDateString('en-GB').replace(/\//g, '.') : '',
//         lrNo: note.lrNo || 'N/A',
//         loadingInfoNo: note.loadingInfoNo || '',
//         vnnNo: note.vnnNo || '',
//         partyName: note.header?.partyName || 'N/A',
//         orderNo: note.header?.orderNo || 'N/A',
//         vendorName: note.header?.vendorName || 'N/A',
//         vendorCode: note.header?.vendorCode || 'N/A',
//         from: note.header?.from || 'N/A',
//         to: note.header?.to || 'N/A',
//         vehicleNo: note.header?.vehicleNo || 'N/A',
//         totalWeight: note.totalWeight || 0,
//         unit: note.header?.unit || 'MT',
//         status: note.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('lr', note)
//       }));

//       return NextResponse.json({
//         success: true,
//         data: tableData,
//         count: tableData.length
//       }, { status: 200 });
//     }

//     // ============ CASE 4: LIST FOR DROPDOWNS ============
//     const notes = await ConsignmentNote.find({ 
//       companyId: user.companyId 
//     })
//     .select('lrNo loadingInfoNo vnnNo header.partyName header.orderNo header.status')
//     .sort({ createdAt: -1 })
//     .lean();

//     return NextResponse.json({
//       success: true,
//       data: notes
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ GET /consignment-note error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to fetch consignment notes"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    POST /api/consignment-note - Requires 'create' permission
// ======================================== */
// export async function POST(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'create');
//     if (error) {
//       return NextResponse.json({ 
//         success: false, 
//         message: error,
//         code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//       }, { status });
//     }

//     const body = await req.json();


    console.log("📝 Creating new consignment note");

//     // Generate LR number if not provided
//     let lrNo = body.header?.lrNo || await getNextLRNumber(user.companyId);

//     // Check if loadingInfoNo is already used (if provided)
//     if (body.loadingInfoNo) {
//       const existing = await ConsignmentNote.findOne({
//         loadingInfoNo: body.loadingInfoNo,
//         companyId: user.companyId
//       });

//       if (existing) {
//         return NextResponse.json({ 
//           success: false, 
//           message: `Loading Info ${body.loadingInfoNo} is already used in consignment note ${existing.lrNo}` 
//         }, { status: 400 });
//       }
//     }

//     // Process pack data from frontend structure
//     const packData = {
//       PALLETIZATION: (body.packData?.PALLETIZATION || []).map(row => ({
//         _id: row._id,
//         packType: "PALLETIZATION",
//         noOfPallets: row.noOfPallets || '',
//         unitPerPallets: row.unitPerPallets || '',
//         totalPkgs: row.totalPkgs || '',
//         pkgsType: row.pkgsType || '',
//         uom: row.uom || 'MT',
//         skuSize: row.skuSize || '',
//         packWeight: row.packWeight || '',
//         productName: row.productName || '',
//         wtLtr: row.wtLtr || '',
//         actualWt: row.actualWt || '',
//         chargedWt: row.chargedWt || '',
//         wtUom: row.wtUom || 'MT'
//       })),
//       'UNIFORM - BAGS/BOXES': (body.packData?.['UNIFORM - BAGS/BOXES'] || []).map(row => ({
//         _id: row._id,
//         packType: "UNIFORM - BAGS/BOXES",
//         totalPkgs: row.totalPkgs || '',
//         pkgsType: row.pkgsType || '',
//         uom: row.uom || '',
//         skuSize: row.skuSize || '',
//         packWeight: row.packWeight || '',
//         productName: row.productName || '',
//         wtLtr: row.wtLtr || '',
//         actualWt: row.actualWt || '',
//         chargedWt: row.chargedWt || '',
//         wtUom: row.wtUom || 'MT'
//       })),
//       'LOOSE - CARGO': (body.packData?.['LOOSE - CARGO'] || []).map(row => ({
//         _id: row._id,
//         packType: "LOOSE - CARGO",
//         uom: row.uom || 'MT',
//         productName: row.productName || '',
//         actualWt: row.actualWt || '',
//         chargedWt: row.chargedWt || ''
//       })),
//       'NON-UNIFORM - GENERAL CARGO': (body.packData?.['NON-UNIFORM - GENERAL CARGO'] || []).map(row => ({
//         _id: row._id,
//         packType: "NON-UNIFORM - GENERAL CARGO",
//         nos: row.nos || '',
//         productName: row.productName || '',
//         uom: row.uom || 'MT',
//         length: row.length || '',
//         width: row.width || '',
//         height: row.height || '',
//         actualWt: row.actualWt || '',
//         chargedWt: row.chargedWt || ''
//       }))
//     };

//     // Create consignment note
//     const consignmentNote = new ConsignmentNote({
//       lrNo,
//       vnnNo: body.vnnNo || '',
//       vehicleNegotiationRef: body.vehicleNegotiationRef || null,
//       loadingInfoNo: body.loadingInfoNo || '',
//       header: {
//         orderNo: body.header?.orderNo || '',
//         partyName: body.header?.partyName || '',
//         orderType: body.header?.orderType || 'Sales',
//         plantCode: body.header?.plantCode || '',
//         plantName: body.header?.plantName || '',
//         hiredOwned: body.header?.hiredOwned || 'Hired',
//         vendorCode: body.header?.vendorCode || '',
//         vendorName: body.header?.vendorName || '',
//         from: body.header?.from || '',
//         to: body.header?.to || '',
//         taluka: body.header?.taluka || '',
//         district: body.header?.district || '',
//         state: body.header?.state || '',
//         vehicleNo: body.header?.vehicleNo || '',
//         partyNo: body.header?.partyNo || '',
//         lrNo: body.header?.lrNo || lrNo,
//         lrDate: body.header?.lrDate || '',
//         unit: body.header?.unit || 'MT',
//         status: body.header?.status || 'Pending'
//       },
//       consignor: {
//         name: body.consignor?.name || '',
//         address: body.consignor?.address || '',
//         customerId: body.consignor?.customerId || '',
//         selectedAddressTitle: body.consignor?.selectedAddressTitle || ''
//       },
//       consignee: {
//         name: body.consignee?.name || '',
//         address: body.consignee?.address || '',
//         customerId: body.consignee?.customerId || '',
//         selectedAddressTitle: body.consignee?.selectedAddressTitle || ''
//       },
//       invoice: {
//         boeInvoice: body.invoice?.boeInvoice || 'As Per Invoice',
//         boeInvoiceNo: body.invoice?.boeInvoiceNo || '',
//         boeInvoiceDate: body.invoice?.boeInvoiceDate || '',
//         invoiceValue: body.invoice?.invoiceValue || ''
//       },
//       ewaybill: {
//         ewaybillNo: body.ewaybill?.ewaybillNo || '',
//         expiryDate: body.ewaybill?.expiryDate || '',
//         containerNo: body.ewaybill?.containerNo || ''
//       },
//       packData: packData,
//       companyId: user.companyId,
//       createdBy: user.id
//     });

//     await consignmentNote.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: "Consignment note created successfully",
//       data: {
//         _id: consignmentNote._id,
//         lrNo: consignmentNote.lrNo,
//         loadingInfoNo: consignmentNote.loadingInfoNo
//       }
//     }, { status: 201 });

//   } catch (error) {
//     console.error("❌ POST /consignment-note error:", error);

//     if (error.code === 11000) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "LR number already exists" 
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
//       message: error.message || "Failed to create consignment note"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PUT /api/consignment-note - Requires 'edit' permission
// ======================================== */
// export async function PUT(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'edit');
//     if (error) {
//       return NextResponse.json({ 
//         success: false, 
//         message: error,
//         code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//       }, { status });
//     }

//     const body = await req.json();
//     const { id } = body;

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Consignment note ID is required" 
//       }, { status: 400 });
//     }

//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid consignment note ID format" 
//       }, { status: 400 });
//     }

//     const note = await ConsignmentNote.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!note) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Consignment note not found" 
//       }, { status: 404 });
//     }

//     // Check if loadingInfoNo is being changed and if new one is already used
//     if (body.loadingInfoNo && body.loadingInfoNo !== note.loadingInfoNo) {
//       const existing = await ConsignmentNote.findOne({
//         loadingInfoNo: body.loadingInfoNo,
//         companyId: user.companyId,
//         _id: { $ne: id }
//       });

//       if (existing) {
//         return NextResponse.json({ 
//           success: false, 
//           message: `Loading Info ${body.loadingInfoNo} is already used in consignment note ${existing.lrNo}` 
//         }, { status: 400 });
//       }
//     }

//     // Update reference fields
//     if (body.vnnNo !== undefined) note.vnnNo = body.vnnNo;
//     if (body.vehicleNegotiationRef !== undefined) note.vehicleNegotiationRef = body.vehicleNegotiationRef;
//     if (body.loadingInfoNo !== undefined) note.loadingInfoNo = body.loadingInfoNo;

//     // Update header
//     if (body.header) {
//       note.header = {
//         ...note.header,
//         ...body.header
//       };
//     }

//     // Update consignor
//     if (body.consignor) {
//       note.consignor = {
//         ...note.consignor,
//         ...body.consignor
//       };
//     }

//     // Update consignee
//     if (body.consignee) {
//       note.consignee = {
//         ...note.consignee,
//         ...body.consignee
//       };
//     }

//     // Update invoice
//     if (body.invoice) {
//       note.invoice = {
//         ...note.invoice,
//         ...body.invoice
//       };
//     }

//     // Update ewaybill
//     if (body.ewaybill) {
//       note.ewaybill = {
//         ...note.ewaybill,
//         ...body.ewaybill
//       };
//     }

//     // Update pack data
//     if (body.packData) {
//       note.packData = {
//         PALLETIZATION: (body.packData.PALLETIZATION || []).map(row => ({
//           _id: row._id,
//           packType: "PALLETIZATION",
//           noOfPallets: row.noOfPallets || '',
//           unitPerPallets: row.unitPerPallets || '',
//           totalPkgs: row.totalPkgs || '',
//           pkgsType: row.pkgsType || '',
//           uom: row.uom || 'MT',
//           skuSize: row.skuSize || '',
//           packWeight: row.packWeight || '',
//           productName: row.productName || '',
//           wtLtr: row.wtLtr || '',
//           actualWt: row.actualWt || '',
//           chargedWt: row.chargedWt || '',
//           wtUom: row.wtUom || 'MT'
//         })),
//         'UNIFORM - BAGS/BOXES': (body.packData['UNIFORM - BAGS/BOXES'] || []).map(row => ({
//           _id: row._id,
//           packType: "UNIFORM - BAGS/BOXES",
//           totalPkgs: row.totalPkgs || '',
//           pkgsType: row.pkgsType || '',
//           uom: row.uom || '',
//           skuSize: row.skuSize || '',
//           packWeight: row.packWeight || '',
//           productName: row.productName || '',
//           wtLtr: row.wtLtr || '',
//           actualWt: row.actualWt || '',
//           chargedWt: row.chargedWt || '',
//           wtUom: row.wtUom || 'MT'
//         })),
//         'LOOSE - CARGO': (body.packData['LOOSE - CARGO'] || []).map(row => ({
//           _id: row._id,
//           packType: "LOOSE - CARGO",
//           uom: row.uom || 'MT',
//           productName: row.productName || '',
//           actualWt: row.actualWt || '',
//           chargedWt: row.chargedWt || ''
//         })),
//         'NON-UNIFORM - GENERAL CARGO': (body.packData['NON-UNIFORM - GENERAL CARGO'] || []).map(row => ({
//           _id: row._id,
//           packType: "NON-UNIFORM - GENERAL CARGO",
//           nos: row.nos || '',
//           productName: row.productName || '',
//           uom: row.uom || 'MT',
//           length: row.length || '',
//           width: row.width || '',
//           height: row.height || '',
//           actualWt: row.actualWt || '',
//           chargedWt: row.chargedWt || ''
//         }))
//       };
//     }

//     note.updatedAt = Date.now();
//     await note.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: "Consignment note updated successfully",
//       data: {
//         _id: note._id,
//         lrNo: note.lrNo,
//         loadingInfoNo: note.loadingInfoNo
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PUT /consignment-note error:", error);

//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return NextResponse.json({ 
//         success: false, 
//         message: messages.join(', ') 
//       }, { status: 400 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update consignment note"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    DELETE /api/consignment-note - Requires 'delete' permission
// ======================================== */
// export async function DELETE(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'delete');
//     if (error) {
//       return NextResponse.json({ 
//         success: false, 
//         message: error,
//         code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//       }, { status });
//     }

//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");

//     if (!id) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Consignment note ID is required" 
//       }, { status: 400 });
//     }

//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid consignment note ID format" 
//       }, { status: 400 });
//     }

//     // Find the note first to check if it exists
//     const note = await ConsignmentNote.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!note) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Consignment note not found" 
//       }, { status: 404 });
//     }

//     // Don't delete approved/completed notes
//     if (note.header?.status === 'Approved' || note.header?.status === 'Completed') {
//       return NextResponse.json({ 
//         success: false, 
//         message: `Cannot delete ${note.header.status} consignment note` 
//       }, { status: 400 });
//     }

//     // Delete the note
//     await ConsignmentNote.deleteOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     console.log(`✅ Consignment note deleted: ${note.lrNo}`);

//     return NextResponse.json({ 
//       success: true, 
//       message: "Consignment note deleted successfully",
//       data: {
//         lrNo: note.lrNo,
//         loadingInfoNo: note.loadingInfoNo
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ DELETE /consignment-note error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to delete consignment note"
//     }, { status: 500 });
//   }
// }

// /* ========================================
//    PATCH /api/consignment-note - Requires 'approve' permission
//    Handles: approve, reject, complete
// ======================================== */
// export async function PATCH(req) {
//   try {
//     await connectDb();
//     const { user, error, status } = await validateUser(req, 'approve');
//     if (error) {
//       return NextResponse.json({ 
//         success: false, 
//         message: error,
//         code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
//       }, { status });
//     }

//     const body = await req.json();
//     const { id, action } = body;

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Valid ID is required" 
//       }, { status: 400 });
//     }

//     console.log(`📝 Updating consignment note status: ${id} - ${action}`);

//     const note = await ConsignmentNote.findOne({
//       _id: id,
//       companyId: user.companyId
//     });

//     if (!note) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Consignment note not found" 
//       }, { status: 404 });
//     }

//     const allowedActions = ['approve', 'reject', 'complete'];
//     if (!allowedActions.includes(action)) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Invalid action. Allowed: approve, reject, complete" 
//       }, { status: 400 });
//     }

//     const statusMap = {
//       'approve': 'Approved',
//       'reject': 'Rejected',
//       'complete': 'Completed'
//     };

//     // Update status
//     note.header.status = statusMap[action];
//     note.updatedAt = Date.now();

//     // Also update the overall status if you have a top-level status field
//     if (note.status) {
//       note.status = statusMap[action];
//     }

//     await note.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: `Consignment note ${action}d successfully`,
//       data: {
//         _id: note._id,
//         lrNo: note.lrNo,
//         status: note.header.status
//       }
//     }, { status: 200 });

//   } catch (error) {
//     console.error("❌ PATCH /consignment-note error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: error.message || "Failed to update consignment note status"
//     }, { status: 500 });
//   }
// }

import { withBranchAccess } from '@/lib/branchAccess';
import { NextResponse } from "next/server";
import { identifierFormatError } from "@/lib/identifierFormats";
import connectDb from "@/lib/db";
import ConsignmentNote from "./ConsignmentNote";
import Customer from "@/models/CustomerModel";
import LoadingPanel from "../loading-panel/LoadingPanel";
import PurchasePanel from "../purchase-panel/PurchasePanel";
import OrderPanel from "../order-panel/OrderPanel";
import VehicleNegotiation from "../vehicle-negotiation/VehicleNegotiation";
import DetentionRule from "../detention-rules/DetentionRule";
import { detentionRuleFilter } from '@/lib/detentionRuleScope.mjs';
import { calculateDetention, selectDetentionRule } from "@/lib/detentionCalculation";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { getNextLRNumber } from "./ConsignmentCounter";
import { getLRCompletion, LR_COMPLETION_SELECT } from "../loading-panel/findLRs";
import mongoose from 'mongoose';
import { activeOperatingCompanyId, companyScopeFilter } from "@/lib/companyScope";
import { validateOpenOrderRows } from '@/lib/orderRowStatus';
import { handleModuleDelete } from '@/lib/deletion/handler';
import { notifyModuleApprovers, notifyModuleDecision } from '@/lib/workflowNotifications';
import { assertSourcesCurrent, captureSourceDependencies, recordApprovedRevision } from '@/lib/reapprovalService';
import { getLrCargoWeight, withLrCargoWeight } from '@/lib/lrWeight.mjs';
import { statutorySnapshot } from '@/lib/ewaybill-validation.mjs';
import { lrRowConflict, isOrderRowDuplicate } from '@/lib/lr-row-conflict.mjs';

async function includeLrLocationRemarks(note, user) {
  const numbers = [...new Set([note.header?.orderNo, ...(note.consignmentBreakdown || []).map(row => row.orderNo)].filter(Boolean))];
  if (!numbers.length) return;
  const orders = await OrderPanel.find(companyScopeFilter(user, { orderPanelNo: { $in: numbers } }))
    .select('orderPanelNo plantRows panelStatus reapprovalState approvedSnapshot.plantRows').lean();
  Object.assign(note, applyLrLocationRemarks(note, orders));
}

async function includeConsigneeGst(note, user) {
  if (!note || note.consignee?.gstNumber || !note.consignee?.customerId) return note;
  const customer = await Customer.findOne(companyScopeFilter(user, { _id: note.consignee.customerId }))
    .select('gstNumber billingAddresses shippingAddresses')
    .lean();
  if (!customer) return note;
  const addresses = [...(customer.billingAddresses || []), ...(customer.shippingAddresses || [])];
  const selectedAddress = addresses.find((address) => address.title === note.consignee.selectedAddressTitle);
  note.consignee.gstNumber = selectedAddress?.gstNumber || customer.gstNumber || '';
  return note;
}

// ── PERMISSION FUNCTIONS ──

function isAuthorized(user) {
  if (!user) return false;

  // Company admins have full access
  if (user.type === "company") return true;

  // Admin role has full access
  if (user.roles && user.roles.includes("Admin")) return true;

  // Tracking Plan may read LR context but cannot modify consignment notes.
  const modules = user.modules || {};
  const moduleData = modules["Consignment Note"] || modules["Tracking Plan"];

  if (!moduleData || !moduleData.selected) return false;

  return true;
}

function hasPermission(user, action) {
  if (!user) return false;
  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  const moduleData = modules["Consignment Note"];

  // Tracking Plan is intentionally read-only and can only fetch LR context.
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
        error: "Access denied. You don't have permission to access Consignment Notes.",
        status: 403
      };
    }

    if (requiredAction && !hasPermission(user, requiredAction)) {
      return {
        error: `Permission denied: ${requiredAction} action not allowed for Consignment Notes.`,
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

function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

const cleanInvoiceFile = (f) =>
  f?.filePath?.startsWith("uploads/lr-invoice/") && !f.filePath.includes("..")
    ? { fileName: String(f.fileName || "").slice(0, 200), filePath: f.filePath, mimeType: f.mimeType || "", fileSize: Number(f.fileSize) || 0 }
    : undefined;

function formatIndiaDateTime(timestamp) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(timestamp).reduce((result, part) => {
    result[part.type] = part.value;
    return result;
  }, {});

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}`
  };
}


// Out Date/Time is recorded ONCE, at the moment the LAST LR of a Loading Info becomes
// approved with its invoice (every order row covered). Called after an LR is approved
// and after an LR is saved with its invoice. It never overwrites a stored Out Date/Time,
// and it does nothing while any LR is still missing, unapproved or without an invoice.
async function recordOutWhenAllLRsDone(user, loadingInfoNo) {
  if (!loadingInfoNo) return;
  const loadingInfo = await LoadingPanel.findOne(
    companyScopeFilter(user, { vehicleArrivalNo: loadingInfoNo })
  );
  if (!loadingInfo || loadingInfo.arrivalDetails?.outDate) return;

  const completion = await getLRCompletion(user, loadingInfo.toObject(), LR_COMPLETION_SELECT);
  if (!completion.complete) return;

  const { date: outDate, time: outTime } = formatIndiaDateTime(new Date());
  loadingInfo.arrivalDetails = loadingInfo.arrivalDetails || {};
  loadingInfo.arrivalDetails.outDate = new Date(`${outDate}T00:00:00.000Z`);
  loadingInfo.arrivalDetails.outTime = outTime;
  await loadingInfo.save();
  await synchronizePurchaseDetention(user, loadingInfo, outDate, outTime);
}

async function synchronizePurchaseDetention(user, loadingInfo, outDate, outTime) {
  const purchase = await PurchasePanel.findOne(companyScopeFilter(user, {
    loadingInfoNo: loadingInfo.vehicleArrivalNo
  }));

  if (!purchase) return;

  const inDate = loadingInfo.arrivalDetails?.date;
  const inTime = loadingInfo.arrivalDetails?.time || '';
  const localStatus = purchase.orderRows?.[0]?.localStatus || 'unknown';
  const rules = await DetentionRule.find(detentionRuleFilter(user, {
    active: true, effectiveFrom: { $lte: new Date() }
  })).sort({ priority: 1, effectiveFrom: -1 }).lean();
  const rule = selectDetentionRule(rules, localStatus, inTime);
  const result = calculateDetention({ inDate, inTime, outDate, outTime, localStatus, rule });

  purchase.arrivalDetails = purchase.arrivalDetails || {};
  purchase.arrivalDetails.inDate = inDate || purchase.arrivalDetails.inDate;
  purchase.arrivalDetails.inTime = inTime;
  purchase.arrivalDetails.outDate = new Date(`${outDate}T00:00:00.000Z`);
  purchase.arrivalDetails.outTime = outTime;
  if (result) Object.assign(purchase.arrivalDetails, result);
  await purchase.save();
}

// Read-only access for other modules that must pick an LR (e.g. POD).
// Those users are checked against THEIR OWN module permission, so they don't
// also need "Consignment Note" permission.
const LR_LOOKUP_MODULES = {
  pod: "Proof Of Delivery",
};

async function validateUserForLRLookup(req, forKey) {
  const moduleName = LR_LOOKUP_MODULES[forKey];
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
        (moduleData.permissions?.create === true ||
          moduleData.permissions?.edit === true ||
          moduleData.permissions?.view === true));

    if (!canUseModule) {
      return { error: `Access denied. You don't have permission to access ${moduleName}.`, status: 403 };
    }
    return { user, error: null, status: 200 };
  } catch (err) {
    console.error("JWT Verification Failed:", err?.message || err);
    return { error: "Authentication failed. Please login again.", status: 401 };
  }
}

/* ========================================
   GET /api/consignment-note - Requires 'view' permission
======================================== */
async function branchHandlerGET(req) {
  try {
    await connectDb();
    const forKey = new URL(req.url).searchParams.get("for");
    const { user, error, status } = await validateUserForLRLookup(req, forKey);
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    await reconcileOrderCancellations(user);
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const lrNo = url.searchParams.get("lrNo");
    const format = url.searchParams.get("format");
    const search = url.searchParams.get("search");
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");
    const statusFilter = url.searchParams.get("status");
    const loadingInfoNo = url.searchParams.get("loadingInfoNo");
    const pendingLookup = url.searchParams.get("lookup");
    if (pendingLookup === "pendingCount" || pendingLookup === "pendingList") {
      const normalize = (value) => String(value || "").trim().toLowerCase();
      const [orders, notes, negotiations] = await Promise.all([
        OrderPanel.find(companyScopeFilter(user)).select("orderPanelNo plantRows panelStatus isDraft partyName customerName customerId").lean(),
        ConsignmentNote.find(companyScopeFilter(user)).select("orderRowId isDraft header.orderNo header.to header.status").lean(),
        VehicleNegotiation.find(companyScopeFilter(user, { isDraft: { $ne: true }, panelStatus: { $nin: ['Draft', 'Cancelled'] }, 'approval.part3Status': 'Approved' })).lean(),
      ]);
      const eligibleRows = negotiations.filter(isVnnReadyForDownstream).flatMap(vnn =>
        (vnn.orders || []).map(row => ({ ...row, vnnNo: vnn.vnnNo })));
      const partyName = (...names) => names.map((name) => String(name || '').trim())
        .find((name) => name && !['n/a', 'na', '-', '—', 'null', 'undefined'].includes(name.toLowerCase())) || '';
      const customerIds = [...new Set(orders.flatMap((order) => [order.customerId, ...(order.plantRows || []).map((row) => row.customerId)])
        .map((value) => String(value || '')).filter((value) => mongoose.Types.ObjectId.isValid(value)))];
      const customers = customerIds.length ? await Customer.find(companyScopeFilter(user, { _id: { $in: customerIds } }))
        .select('customerName').lean() : [];
      const customerNames = new Map(customers.map((customer) => [String(customer._id), customer.customerName]));
      const resolvePartyName = (order, row = {}) => {
        const linkedRows = eligibleRows.filter((entry) =>
          normalize(entry.orderNo) === normalize(order.orderPanelNo)
          && (!entry.orderRowId || !row._id || String(entry.orderRowId) === String(row._id)));
        const loadingParties = [...new Set(linkedRows.map((entry) => partyName(entry.partyName)).filter(Boolean))];
        return partyName(row.partyName, order.partyName, order.customerName,
          customerNames.get(String(row.customerId || order.customerId || '')),
          loadingParties.length === 1 ? loadingParties[0] : '');
      };
      // A saved draft LR already has a record and can be reopened from the list.
      const existingRows = new Set(notes.filter((note) => note.orderRowId).map((note) => String(note.orderRowId)));
      const legacyKeys = new Set(notes.filter((note) => !note.orderRowId).map((note) => `${normalize(note.header?.orderNo)}|${normalize(note.header?.to)}`));
      const sourceRows = orders.flatMap((order) => {
        if (order.isDraft || (order.panelStatus || 'Draft') === 'Draft') return [];
        const openRows = (order.plantRows || []).filter((row) => (row.status || 'Open') === 'Open' && !row.statusRequest?.action);
        return order.plantRows?.length
          ? openRows.map((row) => ({ originalRowId: row._id, orderNo: order.orderPanelNo, to: row.toName || row.to || "", locationRemark: row?.locationRemark || '', weight: row.weight || "", partyName: resolvePartyName(order, row) }))
          : [{ orderNo: order.orderPanelNo, to: "N/A", partyName: resolvePartyName(order) }];
      });
      const seen = new Set();
      const pendingRows = [];
      sourceRows.forEach((row) => {
        const no = normalize(row.orderNo);
        const source = eligibleRows.find(entry => normalize(entry.orderNo) === no
          && (!entry.orderRowId || String(entry.orderRowId) === String(row.originalRowId)));
        if (!no || !source) return;
        const covered = (row.originalRowId && existingRows.has(String(row.originalRowId)))
          || legacyKeys.has(`${no}|${normalize(row.to)}`);
        if (covered || seen.has(no)) return;
        seen.add(no);
        pendingRows.push({
          orderNo: row.orderNo,
          to: row.to, locationRemark: row?.locationRemark || '',
          date: "",
          weight: row.weight || "",
          vnnNo: source.vnnNo || "",
          partyName: row.partyName || "",
        });
      });
      if (pendingLookup === "pendingList") return NextResponse.json({ success: true, data: { rows: pendingRows } });
      return NextResponse.json({ success: true, data: { count: pendingRows.length } });
    }

    // ============ CASE 1: GET SINGLE BY ID ============
    if (id) {
      if (!isValidObjectId(id)) {
        return NextResponse.json({
          success: false,
          message: "Invalid consignment note ID format"
        }, { status: 400 });
      }

      const note = await ConsignmentNote.findOne(companyScopeFilter(user, { _id: id })).lean();

      if (!note) {
        return NextResponse.json({
          success: false,
          message: "Consignment note not found"
        }, { status: 404 });
      }

      if (forKey === "pod" && note.isDraft) {
        return NextResponse.json({ success: false, message: "Draft Consignment Notes are not available for Proof of Delivery" }, { status: 404 });
      }

      await includeLrLocationRemarks(note, user);
      await includeConsigneeGst(note, user);
      return NextResponse.json({
        success: true,
        data: note
      }, { status: 200 });
    }

    // ============ CASE 2: GET SINGLE BY LR NUMBER ============
    if (lrNo) {
      const note = await ConsignmentNote.findOne(companyScopeFilter(user, { lrNo })).lean();

      if (!note) {
        return NextResponse.json({
          success: false,
          message: "Consignment note not found"
        }, { status: 404 });
      }

      if (forKey === "pod" && note.isDraft) {
        return NextResponse.json({ success: false, message: "Draft Consignment Notes are not available for Proof of Delivery" }, { status: 404 });
      }

      await includeLrLocationRemarks(note, user);
      await includeConsigneeGst(note, user);
      return NextResponse.json({
        success: true,
        data: note
      }, { status: 200 });
    }

    // ============ CASE 2B: GET ALL LRs OF A LOADING INFO (may be empty) ============
    if (loadingInfoNo) {
      const notes = await ConsignmentNote.find(
        companyScopeFilter(user, { loadingInfoNo })
      ).sort({ createdAt: 1 }).lean();
      await Promise.all(notes.map(async (note) => {
        await includeLrLocationRemarks(note, user);
        await includeConsigneeGst(note, user);
      }));
      return NextResponse.json({ success: true, data: notes }, { status: 200 });
    }

    // ============ CASE 3: TABLE FORMAT FOR LIST VIEW ============
    if (format === 'table') {
      let query = {};

      // Search filter
      if (search) {
        query.$or = [
          { lrNo: { $regex: search, $options: 'i' } },
          { loadingInfoNo: { $regex: search, $options: 'i' } },
          { vnnNo: { $regex: search, $options: 'i' } },
          { subCompanyName: { $regex: search, $options: 'i' } },
          { subCompanyCode: { $regex: search, $options: 'i' } },
          { 'header.partyName': { $regex: search, $options: 'i' } },
          { 'header.orderNo': { $regex: search, $options: 'i' } },
          { 'header.vendorName': { $regex: search, $options: 'i' } },
          { 'header.vehicleNo': { $regex: search, $options: 'i' } }
        ];
      }

      // Status filter
      if (statusFilter) {
        query['header.status'] = statusFilter;
      }

      // Date range filter
      if (fromDate || toDate) {
        query.createdAt = {};
        if (fromDate) {
          query.createdAt.$gte = new Date(fromDate);
        }
        if (toDate) {
          query.createdAt.$lte = new Date(toDate + 'T23:59:59');
        }
      }

      if (forKey === "pod") {
        // POD may only select submitted LRs. Cover legacy records that have a
        // Draft header status even if their isDraft flag was never set.
        query.$and = [
          ...(query.$and || []),
          { isDraft: { $ne: true } },
          { "header.status": { $ne: "Draft" } },
        ];
      }

      const notes = await ConsignmentNote.find(companyScopeFilter(user, query))
        .sort({ createdAt: -1 })
        .lean();

      // Fetch whole-order totals alongside the LR list so they refresh after
      // reapproval and do not depend on the user's separate Order Panel access.
      const noteOrderNumbers = (note) => [...new Set([note.header?.orderNo, ...(note.consignmentBreakdown || []).map((line) => line.orderNo)]
        .map((value) => String(value || '').trim()).filter((value) => value && value !== 'N/A'))];
      const orderNumbers = [...new Set(notes.flatMap(noteOrderNumbers))];
      const linkedOrders = orderNumbers.length ? await OrderPanel.find(companyScopeFilter(user, {
        orderPanelNo: { $in: orderNumbers },
      })).select('orderPanelNo plantRows totalWeight panelStatus reapprovalState approvedSnapshot.plantRows approvedSnapshot.totalWeight').lean() : [];
      const orderTotals = new Map(linkedOrders.map((order) => {
        const approved = order.reapprovalState && order.reapprovalState !== 'none' && order.approvedSnapshot
          ? order.approvedSnapshot : order;
        const total = approved.plantRows?.length
          ? approved.plantRows.reduce((sum, row) => sum + (Number(row.weight) || 0), 0)
          : Number(approved.totalWeight) || 0;
        return [String(order.orderPanelNo).trim(), total];
      }));

      // Older LRs (and LRs created before a server restart during development)
      // may not yet contain the saved split. Resolve it once from Loading Info.
      const missingBreakdownLoadingNos = notes
        .filter((note) => !note.consignmentBreakdown?.length && note.loadingInfoNo)
        .map((note) => note.loadingInfoNo);
      const loadingInfos = missingBreakdownLoadingNos.length
        ? await LoadingPanel.find(companyScopeFilter(user, {
          vehicleArrivalNo: { $in: missingBreakdownLoadingNos }
        })).select('vehicleArrivalNo orderRows').lean()
        : [];
      const loadingInfoByNo = new Map(loadingInfos.map((info) => [info.vehicleArrivalNo, info]));

      const tableData = notes.map(savedNote => {
        const note = applyLrLocationRemarks(savedNote, linkedOrders);
        const sourceRows = loadingInfoByNo.get(note.loadingInfoNo)?.orderRows || [];
        // A Loading Info can serve several LRs. Legacy fallback must select only
        // this LR's drop rather than displaying the entire vehicle's orders.
        const normalize = (value) => String(value || '').trim().toLowerCase();
        const matchingRows = sourceRows.filter((row) => note.orderRowId
          ? String(row.orderRowId || row.originalRowId || '') === String(note.orderRowId)
          : normalize(row.orderNo) === normalize(note.header?.orderNo)
            && normalize(row.toName || row.to) === normalize(note.header?.to)
            && (!note.header?.from || normalize(row.fromName || row.from) === normalize(note.header.from)));
        const sourceBreakdown = (matchingRows.length === 1 ? matchingRows : []).map((row) => ({
          orderNo: row.orderNo || note.header?.orderNo || 'N/A',
          from: row.fromName || row.from || note.header?.from || 'N/A',
          to: row.toName || row.to || note.header?.to || 'N/A', locationRemark: row?.locationRemark || '',
          weight: Number(row.weight) || 0,
          unit: row.unit || note.header?.unit || 'MT'
        }));
        const fallbackBreakdown = [{
          orderNo: note.header?.orderNo || 'N/A',
          from: note.header?.from || 'N/A',
          to: note.header?.to || 'N/A', locationRemark: note.header?.locationRemark || '',
          weight: note.totalWeight || 0,
          unit: note.header?.unit || 'MT'
        }];
        const savedBreakdown = note.consignmentBreakdown?.length
          ? note.consignmentBreakdown
          : (sourceBreakdown.length ? sourceBreakdown : fallbackBreakdown);
        const consignmentBreakdown = withLrCargoWeight(applyLrLocationRemarks({ ...note, consignmentBreakdown: savedBreakdown }, linkedOrders).consignmentBreakdown, note);
        const linkedOrderNumbers = noteOrderNumbers(note);
        const orderTotalWeight = linkedOrderNumbers.length && linkedOrderNumbers.every((number) => orderTotals.has(number))
          ? Math.round(linkedOrderNumbers.reduce((sum, number) => sum + orderTotals.get(number), 0) * 1000) / 1000
          : undefined;

        return {
          _id: note._id,
          date: note.createdAt ? new Date(note.createdAt).toLocaleDateString('en-GB').replace(/\//g, '.') : '',
          lrNo: note.lrNo || 'N/A',
          loadingInfoNo: note.loadingInfoNo || '',
          vnnNo: note.vnnNo || '',
          subCompanyName: note.subCompanyName || '',
          subCompanyCode: note.subCompanyCode || '',
          partyName: note.header?.partyName || 'N/A',
          orderNo: note.header?.orderNo || 'N/A',
          vendorName: note.header?.vendorName || 'N/A',
          vendorCode: note.header?.vendorCode || 'N/A',
          from: [...new Set(consignmentBreakdown.map(r => r.from).filter(v => v && v !== 'N/A'))].join(', ') || note.header?.from || 'N/A',
          to: [...new Set(consignmentBreakdown.map(r => destinationLabel(r, '')).filter(v => v && v !== 'N/A'))].join(', ') || destinationLabel(note.header, 'N/A'),
          vehicleNo: note.header?.vehicleNo || 'N/A',
          totalWeight: getLrCargoWeight(note),
          orderTotalWeight,
          unit: note.header?.unit || 'MT',
          consignmentBreakdown,
          status: note.unlockRequest?.status === 'pending' ? 'Unlock requested' : panelApprovalStatus('lr', note)
        };
      });

      return NextResponse.json({
        success: true,
        data: tableData,
        count: tableData.length
      }, { status: 200 });
    }

    // ============ CASE 4: LIST FOR DROPDOWNS ============
    const notes = await ConsignmentNote.find(companyScopeFilter(user))
      .select('lrNo loadingInfoNo vnnNo subCompanyName subCompanyCode header.partyName header.orderNo header.to header.status orderRowId').sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: notes
    }, { status: 200 });

  } catch (error) {
    console.error("❌ GET /consignment-note error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to fetch consignment notes"
    }, { status: 500 });
  }
}


// Finds the Loading Info this LR belongs to, from the order no.
async function resolveLoadingInfoNo(user, body) {
  const norm = (v) => String(v || '').replace(/[\s-]/g, '').toUpperCase();
  const orderNo = String(body.header?.orderNo || '').trim();
  if (!orderNo) return '';

  const b = body.consignmentBreakdown?.[0] || {};
  const to = norm(b.to || body.header?.to);
  const wt = Number(b.weight) || 0;
  const veh = norm(body.header?.vehicleNo);

  const panels = await LoadingPanel.find(companyScopeFilter(user, { 'orderRows.orderNo': orderNo }))
    .select('vehicleArrivalNo vehicleInfo.vehicleNo orderRows.orderNo orderRows.to orderRows.toName orderRows.weight')
    .lean();
  if (!panels.length) return '';

  const lrs = await ConsignmentNote.find(companyScopeFilter(user, {
    loadingInfoNo: { $in: panels.map((p) => p.vehicleArrivalNo) },
    'header.orderNo': orderNo,
    'header.status': { $nin: ['Rejected'] },
  })).select('loadingInfoNo header.to consignmentBreakdown').lean();

  // Keep only Loading Infos that have a matching row with no LR yet.
  let candidates = panels.filter((p) => {
    const rows = (p.orderRows || []).filter((r) =>
      r.orderNo === orderNo && norm(r.toName || r.to) === to && (!wt || Number(r.weight) === wt)).length;
    const used = lrs.filter((l) => {
      const lb = l.consignmentBreakdown?.[0] || {};
      return l.loadingInfoNo === p.vehicleArrivalNo
        && norm(lb.to || l.header?.to) === to && (!wt || Number(lb.weight) === wt);
    }).length;
    return rows > used;
  });

  // Order is in more than one open Loading Info: use the vehicle number to decide.
  if (candidates.length > 1 && veh) {
    candidates = candidates.filter((p) => norm(p.vehicleInfo?.vehicleNo) === veh);
  }
  return candidates.length === 1 ? candidates[0].vehicleArrivalNo : '';
}
/* ========================================
   POST /api/consignment-note - Requires 'create' permission
======================================== */
async function branchHandlerPOST(req) {
  let requestUser;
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

    requestUser = user;
    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return NextResponse.json({ success: false, message: formatError }, { status: 400 });
    const isDraftSave = body.saveMode === 'draft';
    const blockedRow = isDraftSave ? null : await validateOpenOrderRows(user, [{
      orderNo: body.header?.orderNo,
      orderRowId: body.orderRowId,
      plantCode: body.header?.plantCode,
      plantName: body.header?.plantName,
      from: body.header?.from,
      to: body.header?.to, locationRemark: body.header?.locationRemark || '',
    }]);
    if (blockedRow) return NextResponse.json({ success: false, message: blockedRow }, { status: 409 });


    console.log("📝 Creating new consignment note");

    let lrNo;

    const orderRowId = String(body.orderRowId || '').trim();
    if (orderRowId) {
      const rowTaken = await ConsignmentNote.findOne(companyScopeFilter(user, { orderRowId })).select('_id lrNo isDraft header.status').lean();
      if (rowTaken) {
        return NextResponse.json(lrRowConflict(rowTaken), { status: 409 });
      }
    }
    // Check if loadingInfoNo is already used (if provided)
    // Link to the Loading Info automatically from the order no (when not given)
    let autoLinked = false;
    if (!body.loadingInfoNo) {
      const auto = await resolveLoadingInfoNo(user, body);
      if (auto) { body.loadingInfoNo = auto; autoLinked = true; }
    }
    // Check if loadingInfoNo is already used (if provided)
    let linkedLoadingInfo = null;
    if (body.loadingInfoNo) {
      const existing = (orderRowId || autoLinked || isDraftSave) ? null : await ConsignmentNote.findOne(companyScopeFilter(user, { loadingInfoNo: body.loadingInfoNo, isDraft: { $ne: true } }));
      if (existing) {
        return NextResponse.json({
          success: false,
          message: `Loading Info ${body.loadingInfoNo} is already used in consignment note ${existing.lrNo}`
        }, { status: 400 });
      }


      linkedLoadingInfo = await LoadingPanel.findOne(companyScopeFilter(user, {
        vehicleArrivalNo: body.loadingInfoNo
      }));
      if (!linkedLoadingInfo) {
        return NextResponse.json({
          success: false,
          message: `Loading Info ${body.loadingInfoNo} was not found.`
        }, { status: 404 });
      }
      if (orderRowId) {
        const wanted = String(body.header?.orderNo || '').trim().toLowerCase();
        const inLoading = (linkedLoadingInfo.orderRows || []).some(
          (r) => String(r.orderNo || '').trim().toLowerCase() === wanted
        );
        if (!inLoading) {
          return NextResponse.json({
            success: false,
            message: `Order ${body.header?.orderNo || ''} is not part of Loading Info ${body.loadingInfoNo}`
          }, { status: 400 });
        }
      }
    }

    // ✅ Get sub-company from body
    const subCompanyId = user.activeOperatingCompanyId;
    const subCompanyName = user.activeOperatingCompanyName || '';
    const subCompanyCode = user.activeOperatingCompanyCode || '';

    // Process pack data from frontend structure
    const packData = {
      PALLETIZATION: (body.packData?.PALLETIZATION || []).map(row => ({
        _id: row._id,
        packType: "PALLETIZATION",
        noOfPallets: row.noOfPallets || '',
        unitPerPallets: row.unitPerPallets || '',
        totalPkgs: row.totalPkgs || '',
        pkgsType: row.pkgsType || '',
        uom: row.uom || 'MT',
        skuSize: row.skuSize || '',
        packWeight: row.packWeight || '',
        productName: row.productName || '',
        wtLtr: row.wtLtr || '',
        actualWt: row.actualWt || '',
        chargedWt: row.chargedWt || '',
        wtUom: row.wtUom || 'MT'
      })),
      'UNIFORM - BAGS/BOXES': (body.packData?.['UNIFORM - BAGS/BOXES'] || []).map(row => ({
        _id: row._id,
        packType: "UNIFORM - BAGS/BOXES",
        totalPkgs: row.totalPkgs || '',
        pkgsType: row.pkgsType || '',
        uom: row.uom || '',
        skuSize: row.skuSize || '',
        packWeight: row.packWeight || '',
        productName: row.productName || '',
        wtLtr: row.wtLtr || '',
        actualWt: row.actualWt || '',
        chargedWt: row.chargedWt || '',
        wtUom: row.wtUom || 'MT'
      })),
      'LOOSE - CARGO': (body.packData?.['LOOSE - CARGO'] || []).map(row => ({
        _id: row._id,
        packType: "LOOSE - CARGO",
        uom: row.uom || 'MT',
        productName: row.productName || '',
        actualWt: row.actualWt || '',
        chargedWt: row.chargedWt || ''
      })),
      'NON-UNIFORM - GENERAL CARGO': (body.packData?.['NON-UNIFORM - GENERAL CARGO'] || []).map(row => ({
        _id: row._id,
        packType: "NON-UNIFORM - GENERAL CARGO",
        nos: row.nos || '',
        productName: row.productName || '',
        uom: row.uom || 'MT',
        length: row.length || '',
        width: row.width || '',
        height: row.height || '',
        actualWt: row.actualWt || '',
        chargedWt: row.chargedWt || ''
      }))
    };

    // Store the Loading Info rows on the LR so individual order/destination
    // weights remain available even if the source record is changed later.
    const sourceOrderRows = Array.isArray(body.consignmentBreakdown) && body.consignmentBreakdown.length
      ? body.consignmentBreakdown
      : (orderRowId ? [] : (linkedLoadingInfo?.orderRows || []));
    const consignmentBreakdown = sourceOrderRows
      .map((row) => ({
        orderNo: row.orderNo || body.header?.orderNo || '',
        from: row.fromName || row.from || body.header?.from || '',
        to: row.toName || row.to || body.header?.to || '', locationRemark: row?.locationRemark || '',
        weight: Number(row.weight) || 0,
        unit: row.unit || body.header?.unit || 'MT'
      }))
      .filter((row) => row.orderNo || row.from || row.to || row.weight);

    // Create consignment note with sub-company
    // Assigned only inside the document-save transaction below.
    let consignmentNote = new ConsignmentNote({
      lrNo,
      vnnNo: body.vnnNo || '',
      vehicleNegotiationRef: body.vehicleNegotiationRef || null,
      loadingInfoNo: body.loadingInfoNo || '',
      orderRowId,

      // ✅ Sub-Company at root level
      subCompanyId,
      subCompanyName,
      subCompanyCode,

      // LC Status
      lcStatus: body.lcStatus || body.header?.lcStatus || 'Not LC',
      lrType: body.lrType || body.header?.lrType || 'Normal',
      vehicleReach: body.vehicleReach || body.header?.vehicleReach || 'Not Reach',
      verification: body.verification || body.header?.verification || 'Not Verified',
      vehicleUnloadedDate: body.vehicleUnloadedDate || body.header?.vehicleUnloadedDate || '',
      remarks: body.remarks || body.header?.remarks || '',

      header: {
        orderNo: body.header?.orderNo || '',
        partyName: body.header?.partyName || '',
        orderType: body.header?.orderType || 'Sales',
        plantCode: body.header?.plantCode || '',
        plantName: body.header?.plantName || '',
        hiredOwned: body.header?.hiredOwned || 'Hired',
        vendorCode: body.header?.vendorCode || '',
        vendorName: body.header?.vendorName || '',
        from: body.header?.from || '',
        fromState: body.header?.fromState || '',
        to: body.header?.to || '', locationRemark: body.header?.locationRemark || '',
        taluka: body.header?.taluka || '',
        district: body.header?.district || '',
        state: body.header?.state || '',
        vehicleNo: body.header?.vehicleNo || '',
        partyNo: body.header?.partyNo || '',
        lrNo,
        lrDate: body.header?.lrDate || '',
        unit: body.header?.unit || 'MT',
        status: isDraftSave ? 'Draft' : 'Pending',
        lcStatus: body.lcStatus || body.header?.lcStatus || 'Not LC',
        lrType: body.lrType || body.header?.lrType || 'Normal',
        vehicleReach: body.vehicleReach || body.header?.vehicleReach || 'Not Reach',
        verification: body.verification || body.header?.verification || 'Not Verified',
        vehicleUnloadedDate: body.vehicleUnloadedDate || body.header?.vehicleUnloadedDate || '',
        remarks: body.remarks || body.header?.remarks || '',
        subCompanyId: subCompanyId,
        subCompanyName: subCompanyName,
        subCompanyCode: subCompanyCode
      },
      consignor: {
        address1: body.consignor?.address1, address2: body.consignor?.address2, city: body.consignor?.city, pinCode: body.consignor?.pinCode, stateCode: body.consignor?.stateCode, state: body.consignor?.state,
        name: body.consignor?.name || '',
        address: body.consignor?.address || '',
        customerId: body.consignor?.customerId || '',
        gstNumber: body.consignor?.gstNumber || '',
        selectedAddressTitle: body.consignor?.selectedAddressTitle || ''
      },
      consignee: {
        address1: body.consignee?.address1, address2: body.consignee?.address2, city: body.consignee?.city, pinCode: body.consignee?.pinCode, stateCode: body.consignee?.stateCode, state: body.consignee?.state,
        name: body.consignee?.name || '',
        address: body.consignee?.address || '',
        customerId: body.consignee?.customerId || '',
        gstNumber: body.consignee?.gstNumber || '',
        selectedAddressTitle: body.consignee?.selectedAddressTitle || ''
      },
      invoice: {
        boeInvoice: body.invoice?.boeInvoice || 'As Per Invoice',
        boeInvoiceNo: body.invoice?.boeInvoiceNo || '',
        boeInvoiceDate: body.invoice?.boeInvoiceDate || '',
        invoiceValue: body.invoice?.invoiceValue || '',
        file: cleanInvoiceFile(body.invoice?.file),
        ewaybillData: body.invoice?.ewaybillData || null,
        extraction: body.invoice?.extraction?.sourceFilePath === body.invoice?.file?.filePath ? body.invoice.extraction : null
      },
      ewaybill: {
        status: body.ewaybill?.status || '',
        ewaybillNo: body.ewaybill?.ewaybillNo || '',
        expiryDate: body.ewaybill?.expiryDate || '',
        containerNo: body.ewaybill?.containerNo || ''
      },
      packData: packData,
      consignmentBreakdown,
      isDraft: isDraftSave,
      companyId: user.companyId,
      createdBy: user.id
    });

    consignmentNote = await saveNumberedDocument(consignmentNote, async session => {
      await assertPanelSourceAvailable(user, 'lr', consignmentNote, session, { exclusiveLoading: !orderRowId && !autoLinked && !isDraftSave });
      return getNextLRNumber(user.companyId, user.activeOperatingCompanyId, user.activeOperatingCompanyCode, session);
    }, ["lrNo", "header.lrNo"], { validateBeforeSave: !isDraftSave });
    if (!isDraftSave) await captureSourceDependencies('lr', consignmentNote, user.companyId);
    if (!isDraftSave && consignmentNote.header?.status === 'Pending') {
      await notifyModuleApprovers({
        user, module: 'Consignment Note', panelLabel: 'Consignment Note',
        reference: consignmentNote.lrNo, url: `/admin/Consignment-Note/${consignmentNote._id}`,
      });
    }

    // Bypass a stale Mongoose model cache in a running development server so
    // the new field is persisted immediately without requiring a restart.
    if (consignmentBreakdown.length) {
      await ConsignmentNote.collection.updateOne(
        { _id: consignmentNote._id },
        { $set: { consignmentBreakdown } }
      );
    }

    // Out Date/Time is NOT set on LR creation. It is stamped when the LR is
    // approved (see PATCH below).
    if (!isDraftSave && linkedLoadingInfo && !linkedLoadingInfo.consignmentNote) {
      linkedLoadingInfo.consignmentNote = consignmentNote.lrNo;
      await linkedLoadingInfo.save();
    }

    return NextResponse.json({
      success: true,
      message: "Consignment note created successfully",
      data: {
        _id: consignmentNote._id,
        lrNo: consignmentNote.lrNo,
        loadingInfoNo: consignmentNote.loadingInfoNo,
        lrGeneratedAt: consignmentNote.createdAt,
        subCompanyName: consignmentNote.subCompanyName
      }
    }, { status: 201 });

  } catch (error) {
    console.error("❌ POST /consignment-note error:", error);

    if (error.code === 11000) {
      if (isOrderRowDuplicate(error)) {
        // Handle races as well as existing drafts. Never reveal a record outside
        // the current operating-company/branch visibility.
        let existing;
        if (requestUser && error.keyValue?.orderRowId) {
          try { existing = await ConsignmentNote.findOne(companyScopeFilter(requestUser, {orderRowId:String(error.keyValue.orderRowId)})).select('_id lrNo isDraft header.status').lean(); }
          catch { /* Return the safe generic conflict if lookup is unavailable. */ }
        }
        return NextResponse.json(existing ? lrRowConflict(existing) : {success:false,code:'ORDER_ROW_LR_EXISTS',message:'An LR already reserves this order row. Open the existing LR from the list, or ask an administrator to locate it.'}, {status:409});
      }
      return NextResponse.json({
        success: false,
        message: "LR number already exists"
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
      message: error.message || "Failed to create consignment note"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   PUT /api/consignment-note - Requires 'edit' permission
======================================== */
async function branchHandlerPUT(req) {
  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'edit');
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
    const { id } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Consignment note ID is required"
      }, { status: 400 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid consignment note ID format"
      }, { status: 400 });
    }

    const note = await ConsignmentNote.findOne(companyScopeFilter(user, { _id: id }));

    if (!note) {
      return NextResponse.json({
        success: false,
        message: "Consignment note not found"
      }, { status: 404 });
    }

    const staleEwaybillProcessing = note.ewaybill?.apiState === 'processing' && note.ewaybill.processingStartedAt && Date.now() - new Date(note.ewaybill.processingStartedAt).getTime() >= 120_000;
    if (note.ewaybill?.apiState === 'processing' && !staleEwaybillProcessing) return NextResponse.json({ success: false, message: 'An e-way bill request is processing. Wait before editing this LR.' }, { status: 409 });
    if (['complete', 'uncertain'].includes(note.ewaybill?.apiState) || staleEwaybillProcessing) {
      const before = statutorySnapshot(note);
      const candidate = { ...note.toObject(), ...body, header: { ...note.header?.toObject?.() || note.header, ...body.header },
        consignor: { ...note.consignor?.toObject?.() || note.consignor, ...body.consignor },
        consignee: { ...note.consignee?.toObject?.() || note.consignee, ...body.consignee },
        invoice: { ...note.invoice?.toObject?.() || note.invoice, ...body.invoice }, subCompanyId: body.subCompanyId || note.subCompanyId };
      if (JSON.stringify(before) !== JSON.stringify(statutorySnapshot(candidate))) return NextResponse.json({ success: false, message: 'Invoice, parties, company, goods and vehicle are locked by the e-way bill result. Reconcile the statutory record before changing them.' }, { status: 409 });
      if (note.ewaybill.apiState === 'complete' && body.ewaybill?.ewaybillNo !== undefined && String(body.ewaybill.ewaybillNo).replace(/\s/g, '') !== String(note.ewaybill.ewaybillNo).replace(/\s/g, '')) return NextResponse.json({ success: false, message: 'A verified e-way bill number cannot be replaced through LR editing.' }, { status: 409 });
      if (note.ewaybill.apiState === 'complete' && body.ewaybill?.expiryDate !== undefined && body.ewaybill.expiryDate !== note.ewaybill.expiryDate) return NextResponse.json({ success: false, message: 'Verified e-way bill validity is maintained through Fetch, not manual LR editing.' }, { status: 409 });
    }
    // Refuse a stale editor save if preparation/generation or another editor changed the LR.
    note.$where = { updatedAt: note.updatedAt, 'ewaybill.apiState': note.ewaybill?.apiState ?? { $exists: false } };
    if (note.upstreamPending?.length || note.reapprovalState === 'blockedByUpstream') {
      return NextResponse.json({ success: false, message: 'This LR is waiting for upstream corrections to be reviewed first.' }, { status: 409 });
    }
    if (note.reapprovalState === 'pendingApproval' || note.reapprovalState === 'syncFailed') return NextResponse.json({ success: false, message: 'This LR is waiting for approval or admin sync recovery.' }, { status: 409 });
    const isApprovedLocked = ['Approved', 'Completed'].includes(note.header?.status);
    const isReapprovalEdit = ['unlocked', 'pendingApproval', 'pendingReapproval'].includes(note.reapprovalState);
    if (isApprovedLocked && !isReapprovalEdit) return NextResponse.json({ success: false, message: 'Approved LRs are locked. Ask an admin to unlock this LR before editing.' }, { status: 409 });

    const saveMode = body.saveMode;
    const wasDraft = !!note.isDraft || note.header?.status === 'Draft';
    if (saveMode && !['draft', 'submit'].includes(saveMode)) {
      return NextResponse.json({ success: false, message: "Invalid saveMode" }, { status: 400 });
    }
    if ((saveMode === 'draft' || saveMode === 'submit') && !wasDraft && !isReapprovalEdit) {
      return NextResponse.json({ success: false, message: "Only a draft can be saved as draft or submitted" }, { status: 400 });
    }
    if (!saveMode && wasDraft) {
      return NextResponse.json({ success: false, message: "Submit this draft for approval first" }, { status: 400 });
    }
    const isDraftSave = saveMode === 'draft';
    if (saveMode === 'submit' && body.orderRowId) {
      const rowTaken = await ConsignmentNote.findOne(companyScopeFilter(user, {
        orderRowId: String(body.orderRowId), isDraft: { $ne: true }, _id: { $ne: id },
      })).select('lrNo').lean();
      if (rowTaken) return NextResponse.json({ success: false, message: `This order row already has consignment note ${rowTaken.lrNo}` }, { status: 409 });
    }

    // Status transitions are approval actions. An editor may save LR details,
    // but may not approve, reject, or complete an LR through the edit endpoint.
    const currentStatus = note.header?.status || 'Pending';
    if (!saveMode && body.header?.status !== undefined && body.header.status !== currentStatus) {
      return NextResponse.json({
        success: false,
        message: 'Status can only be changed through the approval action.'
      }, { status: 403 });
    }

    const sourceBeforeEdit = note.toObject({ depopulate: true });
    // Check if loadingInfoNo is being changed and if new one is already used
    if (saveMode !== 'draft' && body.loadingInfoNo && body.loadingInfoNo !== note.loadingInfoNo) {
      const existing = await ConsignmentNote.findOne(companyScopeFilter(user, {
        loadingInfoNo: body.loadingInfoNo,
        _id: { $ne: id },
      }));

      if (existing) {
        return NextResponse.json({
          success: false,
          message: `Loading Info ${body.loadingInfoNo} is already used in consignment note ${existing.lrNo}`
        }, { status: 400 });
      }
    }

    // ✅ Update sub-company
    note.subCompanyId = note.subCompanyId || user.activeOperatingCompanyId;
    note.subCompanyName = note.subCompanyName || user.activeOperatingCompanyName || '';
    note.subCompanyCode = note.subCompanyCode || user.activeOperatingCompanyCode || '';

    // Update reference fields
    if (body.vnnNo !== undefined) note.vnnNo = body.vnnNo;
    if (body.vehicleNegotiationRef !== undefined) note.vehicleNegotiationRef = body.vehicleNegotiationRef;
    if (body.loadingInfoNo !== undefined) note.loadingInfoNo = body.loadingInfoNo;

    // Update LC/LR/Vehicle fields
    if (body.lcStatus !== undefined) note.lcStatus = body.lcStatus;
    if (body.lrType !== undefined) note.lrType = body.lrType;
    if (body.vehicleReach !== undefined) note.vehicleReach = body.vehicleReach;
    if (body.verification !== undefined) note.verification = body.verification;
    if (body.vehicleUnloadedDate !== undefined) note.vehicleUnloadedDate = body.vehicleUnloadedDate;
    if (body.remarks !== undefined) note.remarks = body.remarks;

    // Update header with sub-company
    if (body.header) {
      const { status: _status, ...editableHeader } = body.header;
      note.header = {
        ...note.header,
        ...editableHeader,
        subCompanyId: note.subCompanyId,
        subCompanyName: note.subCompanyName,
        subCompanyCode: note.subCompanyCode
      };
    }

    // Update consignor
    if (body.consignor) {
      note.consignor = {
        ...note.consignor,
        ...body.consignor
      };
    }

    // Update consignee
    if (body.consignee) {
      note.consignee = {
        ...note.consignee,
        ...body.consignee
      };
    }

    // Update invoice
    if (body.invoice) {
      const { file, ...rest } = body.invoice;
      note.invoice = { ...(note.invoice?.toObject?.() ?? note.invoice), ...rest };
      if (file !== undefined) note.invoice.file = cleanInvoiceFile(file);
      if (note.invoice.extraction?.sourceFilePath !== note.invoice.file?.filePath) note.invoice.extraction = null;
    }

    // Document storage and API provenance are owned by the protected e-way bill endpoint.
    if (body.ewaybill) {
      if (body.ewaybill.ewaybillNo !== undefined && String(body.ewaybill.ewaybillNo).replace(/\s/g, '') !== String(note.ewaybill?.ewaybillNo || '').replace(/\s/g, '')) {
        note.set('ewaybill.file', undefined);
        note.set('ewaybill.verifiedAt', undefined);
        note.set('ewaybill.source', 'manual');
        // Keep any uncertain generation marker until it is reconciled through Fetch.
      }
      for (const key of ['status', 'ewaybillNo', 'expiryDate', 'containerNo']) {
        if (body.ewaybill[key] !== undefined) note.set(`ewaybill.${key}`, body.ewaybill[key]);
      }
    }

    // Update pack data
    if (body.packData) {
      note.packData = {
        PALLETIZATION: (body.packData.PALLETIZATION || []).map(row => ({
          _id: row._id,
          packType: "PALLETIZATION",
          noOfPallets: row.noOfPallets || '',
          unitPerPallets: row.unitPerPallets || '',
          totalPkgs: row.totalPkgs || '',
          pkgsType: row.pkgsType || '',
          uom: row.uom || 'MT',
          skuSize: row.skuSize || '',
          packWeight: row.packWeight || '',
          productName: row.productName || '',
          wtLtr: row.wtLtr || '',
          actualWt: row.actualWt || '',
          chargedWt: row.chargedWt || '',
          wtUom: row.wtUom || 'MT'
        })),
        'UNIFORM - BAGS/BOXES': (body.packData['UNIFORM - BAGS/BOXES'] || []).map(row => ({
          _id: row._id,
          packType: "UNIFORM - BAGS/BOXES",
          totalPkgs: row.totalPkgs || '',
          pkgsType: row.pkgsType || '',
          uom: row.uom || '',
          skuSize: row.skuSize || '',
          packWeight: row.packWeight || '',
          productName: row.productName || '',
          wtLtr: row.wtLtr || '',
          actualWt: row.actualWt || '',
          chargedWt: row.chargedWt || '',
          wtUom: row.wtUom || 'MT'
        })),
        'LOOSE - CARGO': (body.packData['LOOSE - CARGO'] || []).map(row => ({
          _id: row._id,
          packType: "LOOSE - CARGO",
          uom: row.uom || 'MT',
          productName: row.productName || '',
          actualWt: row.actualWt || '',
          chargedWt: row.chargedWt || ''
        })),
        'NON-UNIFORM - GENERAL CARGO': (body.packData['NON-UNIFORM - GENERAL CARGO'] || []).map(row => ({
          _id: row._id,
          packType: "NON-UNIFORM - GENERAL CARGO",
          nos: row.nos || '',
          productName: row.productName || '',
          uom: row.uom || 'MT',
          length: row.length || '',
          width: row.width || '',
          height: row.height || '',
          actualWt: row.actualWt || '',
          chargedWt: row.chargedWt || ''
        }))
      };
    }

    note.updatedAt = Date.now();
    if (isDraftSave) {
      note.isDraft = true;
      note.header.status = 'Draft';
    } else if (wasDraft) {
      note.isDraft = false;
      note.header.status = 'Pending';
    }
    if (isReapprovalEdit && saveMode !== 'draft') {
      note.isDraft = false;
      note.header.status = 'Pending';
      note.reapprovalState = 'pendingApproval';
    }
    await withPanelSourceGuard(user, 'lr', note, sourceBeforeEdit, session => note.save({ validateBeforeSave: !isDraftSave, session }), { exclusiveLoading: saveMode !== 'draft' && !!body.loadingInfoNo && body.loadingInfoNo !== sourceBeforeEdit.loadingInfoNo });
    if (saveMode === 'submit' && (wasDraft || isReapprovalEdit) && note.header?.status === 'Pending') {
      await notifyModuleApprovers({
        user, module: 'Consignment Note', panelLabel: 'Consignment Note',
        reference: note.lrNo, url: `/admin/Consignment-Note/${note._id}`,
      });
    }
    if (wasDraft && !isDraftSave && note.loadingInfoNo) {
      const loadingInfo = await LoadingPanel.findOne(companyScopeFilter(user, { vehicleArrivalNo: note.loadingInfoNo }));
      if (loadingInfo && !loadingInfo.consignmentNote) {
        loadingInfo.consignmentNote = note.lrNo;
        await loadingInfo.save();
      }
    }

    // An invoice uploaded on an already-approved LR can be the last missing piece.
    // if (note.loadingInfoNo && ['Approved', 'Completed'].includes(note.header?.status)) {
    //   try { await recordOutWhenAllLRsDone(user, note.loadingInfoNo); }
    //   catch (e) { console.error("recordOutWhenAllLRsDone (PUT) failed:", e); }
    // }

    return NextResponse.json({
      success: true,
      message: "Consignment note updated successfully",
      data: {
        _id: note._id,
        lrNo: note.lrNo,
        loadingInfoNo: note.loadingInfoNo,
        subCompanyName: note.subCompanyName
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PUT /consignment-note error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json({
        success: false,
        message: messages.join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update consignment note"
    }, { status: error.status || 500 });
  }
}

/* ========================================
   DELETE /api/consignment-note - Requires 'delete' permission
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
    return await handleModuleDelete(req, 'lr', user);

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({
        success: false,
        message: "Consignment note ID is required"
      }, { status: 400 });
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Invalid consignment note ID format"
      }, { status: 400 });
    }

    // Find the note first to check if it exists
    const note = await ConsignmentNote.findOne(companyScopeFilter(user, { _id: id }));

    if (!note) {
      return NextResponse.json({
        success: false,
        message: "Consignment note not found"
      }, { status: 404 });
    }

    if (note.upstreamPending?.length || note.reapprovalState === 'blockedByUpstream') return NextResponse.json({ success: false, message: 'This LR cannot be approved until its upstream corrections are reviewed.' }, { status: 409 });
    if (['unlocked', 'pendingReapproval'].includes(note.reapprovalState)) return NextResponse.json({ success: false, message: 'This LR must be edited and resubmitted before approval.' }, { status: 409 });

    // Don't delete approved/completed notes
    if (note.header?.status === 'Approved' || note.header?.status === 'Completed') {
      return NextResponse.json({
        success: false,
        message: `Cannot delete ${note.header.status} consignment note`
      }, { status: 400 });
    }

    // Delete the note
    await ConsignmentNote.deleteOne(companyScopeFilter(user, { _id: id }));

    console.log(`✅ Consignment note deleted: ${note.lrNo}`);

    return NextResponse.json({
      success: true,
      message: "Consignment note deleted successfully",
      data: {
        lrNo: note.lrNo,
        loadingInfoNo: note.loadingInfoNo
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ DELETE /consignment-note error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to delete consignment note"
    }, { status: 500 });
  }
}

/* ========================================
   PATCH /api/consignment-note - Requires 'approve' permission
   Handles: approve, reject, complete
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
    const { id, action } = body;

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({
        success: false,
        message: "Valid ID is required"
      }, { status: 400 });
    }

    console.log(`📝 Updating consignment note status: ${id} - ${action}`);

    const note = await ConsignmentNote.findOne(companyScopeFilter(user, { _id: id }));

    if (!note) {
      return NextResponse.json({
        success: false,
        message: "Consignment note not found"
      }, { status: 404 });
    }

    if (note.isDraft) {
      return NextResponse.json({ success: false, message: "Open and save this draft before changing its approval status." }, { status: 400 });
    }

    if (note.reapprovalState === 'unlocked') return NextResponse.json({ success: false, message: 'This LR must be edited and resubmitted before approval.' }, { status: 409 });

    const allowedActions = ['approve', 'reject', 'complete'];
    if (!allowedActions.includes(action)) {
      return NextResponse.json({
        success: false,
        message: "Invalid action. Allowed: approve, reject, complete"
      }, { status: 400 });
    }
    if (action === 'approve') {
      // Repair legacy Order blockers left on an LR after both the Order and
      // its linked VNN have completed their approval hops. Keep any unrelated
      // blockers intact; the LR approver can proceed only when this chain is clear.
      const orderMarkers = (note.upstreamPending || []).filter((marker) => marker.panel === 'order');
      if (orderMarkers.length && (note.vnnNo || note.vehicleNegotiationRef)) {
        const markerOrderIds = orderMarkers.map((marker) => String(marker.recordId || '')).filter((value) => mongoose.isValidObjectId(value));
        const markerOrderNos = orderMarkers.map((marker) => String(marker.recordNo || '')).filter(Boolean);
        const orderFilters = [
          ...(markerOrderIds.length ? [{ _id: { $in: markerOrderIds } }] : []),
          ...(markerOrderNos.length ? [{ orderPanelNo: { $in: markerOrderNos } }] : []),
        ];
        const vnnFilters = [
          ...(note.vnnNo ? [{ vnnNo: note.vnnNo }] : []),
          ...(note.vehicleNegotiationRef ? [{ _id: note.vehicleNegotiationRef }] : []),
        ];
        const [orders, vnn] = await Promise.all([
          orderFilters.length
            ? OrderPanel.find({ companyId: user.companyId, $or: orderFilters }).select('_id orderPanelNo reapprovalState panelStatus status').lean()
            : Promise.resolve([]),
          vnnFilters.length ? VehicleNegotiation.findOne({ companyId: user.companyId, $or: vnnFilters })
            .select('_id reapprovalState panelStatus status').lean() : Promise.resolve(null),
        ]);
        const approvedOrderKeys = new Set(orders.filter((order) =>
          (!order.reapprovalState || order.reapprovalState === 'none')
          && ['Approved', 'Completed'].includes(order.panelStatus || order.status)
        ).flatMap((order) => [`id:${String(order._id)}`, `no:${String(order.orderPanelNo || '')}`]));
        const resolvedOrderMarkers = orderMarkers.filter((marker) =>
          approvedOrderKeys.has(`id:${String(marker.recordId || '')}`)
          || approvedOrderKeys.has(`no:${String(marker.recordNo || '')}`)
        );
        if (resolvedOrderMarkers.length && vnn && (!vnn.reapprovalState || vnn.reapprovalState === 'none')
          && ['Approved', 'Completed'].includes(vnn.panelStatus || vnn.status)) {
          const resolvedIds = new Set(resolvedOrderMarkers.map((marker) => String(marker.recordId || '')).filter(Boolean));
          const resolvedNos = new Set(resolvedOrderMarkers.map((marker) => String(marker.recordNo || '')).filter(Boolean));
          note.upstreamPending = (note.upstreamPending || []).filter((marker) => !(marker.panel === 'order'
            && (resolvedIds.has(String(marker.recordId || '')) || resolvedNos.has(String(marker.recordNo || '')))));
          if (note.reapprovalState === 'blockedByUpstream' && !note.upstreamPending.some((marker) => marker.panel !== 'loading')) {
            note.reapprovalState = 'pendingReapproval';
            note.pendingStateBeforeBlock = '';
          }
          await note.save();
        }
      }
      const legacyLoadingMarkers = (note.upstreamPending || []).filter((marker) => marker.panel === 'loading');
      const upstreamMarkers = (note.upstreamPending || []).filter((marker) => marker.panel !== 'loading');
      if (legacyLoadingMarkers.length && !upstreamMarkers.length && note.reapprovalState === 'blockedByUpstream') {
        const previousState = legacyLoadingMarkers[legacyLoadingMarkers.length - 1]?.previousState || note.pendingStateBeforeBlock || 'none';
        note.upstreamPending = [];
        note.reapprovalState = previousState;
        note.pendingStateBeforeBlock = '';
      }
      if (upstreamMarkers.length || (note.reapprovalState === 'blockedByUpstream' && !legacyLoadingMarkers.length)) {
        const sourceMarker = upstreamMarkers[0];
        const sourceLabel = sourceMarker?.panel === 'order' ? 'Order Panel' : sourceMarker?.panel === 'vnn' ? 'Vehicle Negotiation' : 'upstream panel';
        const nextLabel = sourceMarker?.panel === 'order' ? 'Vehicle Negotiation' : sourceMarker?.panel === 'vnn' ? 'Consignment Note' : sourceLabel;
        return NextResponse.json({ success: false, message: `Cannot approve this LR yet. Reapproval is still pending at ${nextLabel}${sourceMarker?.recordNo ? ` (upstream ${sourceLabel} ${sourceMarker.recordNo})` : ''}. Contact the ${nextLabel} approver first.` }, { status: 409 });
      }
    }
    if (action === 'approve') {
      try { await assertSourcesCurrent(note, user.companyId); }
      catch (staleError) { return NextResponse.json({ success: false, message: staleError.message }, { status: staleError.status || 409 }); }
    }

    const statusMap = {
      'approve': 'Approved',
      'reject': 'Rejected',
      'complete': 'Completed'
    };

    const wasApproved = ['Approved', 'Completed'].includes(note.header.status);

    // Update status
    note.header.status = statusMap[action];
    if (action === 'approve' && !wasApproved) {
      note.header.approvedAt = new Date();
    }
    note.updatedAt = Date.now();

    if (action === 'reject' && ['pendingApproval', 'pendingReapproval'].includes(note.reapprovalState)) note.reapprovalState = 'unlocked';
    await note.save();
    if (action === 'approve') {
      try { await recordApprovedRevision('lr', note._id, user); }
      catch (syncError) { return NextResponse.json({ success: false, message: `LR approved, but revision recording failed and requires admin review: ${syncError.message}` }, { status: 503 }); }
    }

    await notifyModuleDecision({ user, record: note, module: 'Consignment Note', reference: note.lrNo, action, url: `/admin/Consignment-Note/${note._id}` });
    // Out Date/Time (and the Purchase detention) are set only when the LAST LR of
    // this Loading Info is approved with its invoice - not by the first LR.
    // if (action === 'approve' && note.loadingInfoNo) {
    //   await recordOutWhenAllLRsDone(user, note.loadingInfoNo);
    // }
    return NextResponse.json({
      success: true,
      message: `Consignment note ${action}d successfully`,
      data: {
        _id: note._id,
        lrNo: note.lrNo,
        status: note.header.status
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ PATCH /consignment-note error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || "Failed to update consignment note status"
    }, { status: 500 });
  }
}

export const GET = withBranchAccess(branchHandlerGET);
export const POST = withBranchAccess(branchHandlerPOST);
export const PUT = withBranchAccess(branchHandlerPUT);
export const DELETE = withBranchAccess(branchHandlerDELETE);
export const PATCH = withBranchAccess(branchHandlerPATCH);
