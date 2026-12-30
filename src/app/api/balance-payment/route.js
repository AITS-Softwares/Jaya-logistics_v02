import { enrichOrderDestinationRemarks } from '@/lib/approvedDestinationRemarks';
import { destinationLabel } from '@/lib/destination.mjs';
import { assertPanelSourceAvailable, withPanelSourceGuard } from '@/lib/panelSourceExclusivity';
import { saveNumberedDocument } from '@/lib/saveNumberedDocument';
// // import { NextResponse } from "next/server";
// // import connectDb from "@/lib/db";
// // import BalancePayment from "./BalancePayment";
// // import { getNextBalancePaymentNumber } from "./BalancePaymentCounter";
// // import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// // import mongoose from 'mongoose';

// // function num(v) {
// //   const n = Number(v);
// //   return Number.isFinite(n) ? n : 0;
// // }

// // function isAuthorized(user) {
// //   return user?.type === "company" || user?.role === "Admin" || user?.permissions?.includes("balance_payment");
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
// //     return { error: "Invalid token", status: 401 };
// //   }
// // }

// // // GET - Fetch balance payments
// // export async function GET(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) return NextResponse.json({ success: false, message: error }, { status });

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");
// //     const format = url.searchParams.get("format");
// //     const search = url.searchParams.get("search");
// //     const fromDate = url.searchParams.get("fromDate");
// //     const toDate = url.searchParams.get("toDate");
// //     const paymentStatus = url.searchParams.get("paymentStatus");

// //     // Get single by ID
// //     if (id) {
// //       if (!mongoose.Types.ObjectId.isValid(id)) {
// //         return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
// //       }
// //       const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId }).lean();
// //       if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
// //       return NextResponse.json({ success: true, data: payment });
// //     }

// //     // Table format for list view
// //     if (format === 'table') {
// //       let query = { companyId: user.companyId };

// //       if (search) {
// //         query.$or = [
// //           { balancePaymentNo: { $regex: search, $options: 'i' } },
// //           { purchaseNo: { $regex: search, $options: 'i' } },
// //           { vendorName: { $regex: search, $options: 'i' } },
// //           { vendorNamePayment: { $regex: search, $options: 'i' } },
// //           { podNo: { $regex: search, $options: 'i' } }
// //         ];
// //       }

// //       if (paymentStatus) query.paymentStatus = paymentStatus;

// //       if (fromDate || toDate) {
// //         query.createdAt = {};
// //         if (fromDate) query.createdAt.$gte = new Date(fromDate);
// //         if (toDate) query.createdAt.$lte = new Date(toDate + 'T23:59:59');
// //       }

// //       const payments = await BalancePayment.find(query).sort({ createdAt: -1 }).lean();

// //       const tableData = payments.map(p => ({
// //         _id: p._id,
// //         balancePaymentNo: p.balancePaymentNo,
// //         branch: p.branch,
// //         date: p.date,
// //         purchaseNo: p.purchaseNo,
// //         vendorName: p.vendorName || p.vendorNamePayment,
// //         vendorCode: p.vendorCode,
// //         from: p.from || p.orderRows?.[0]?.from || '',
// //         to: p.to || p.orderRows?.[0]?.to || '',
// //         weight: p.weight,
// //         total: p.amount,
// //         advance: p.advance,
// //         poAddition: p.poAddition || 0,
// //         poDeduction: p.poDeduction || 0,
// //         podDeduction: p.podDeduction || 0,
// //         finalBalance: p.finalBalance || p.balance || 0,
// //         dueDate: p.dueDate || '',
// //         transactionId: p.transactionId,
// //         paymentDate: p.paymentDate ? new Date(p.paymentDate).toISOString().split('T')[0] : '',
// //         paymentStatus: p.paymentStatus,
// //         podNo: p.podNo
// //       }));

// //       return NextResponse.json({ success: true, data: tableData, count: tableData.length });
// //     }

// //     // List for dropdown
// //     const payments = await BalancePayment.find({ companyId: user.companyId })
// //       .select('balancePaymentNo purchaseNo paymentStatus')
// //       .sort({ createdAt: -1 })
// //       .lean();

// //     return NextResponse.json({ success: true, data: payments });

// //   } catch (error) {
// //     console.error("GET Error:", error);
// //     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
// //   }
// // }

// // // POST - Create new balance payment
// // export async function POST(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) return NextResponse.json({ success: false, message: error }, { status });

// //     const body = await req.json();

// //     console.log("📝 Creating Balance Payment with body:", body);

// //     // Generate payment number
// //     const balancePaymentNo = await getNextBalancePaymentNumber(user.companyId);

// //     // Calculate values
// //     const amount = num(body.amount);
// //     const advance = num(body.advance);
// //     const totalAddition = num(body.totalAddition);
// //     const totalDeduction = num(body.totalDeduction);
// //     const poAddition = num(body.poAddition) || totalAddition;
// //     const poDeduction = num(body.poDeduction) || totalDeduction;
// //     const podDeduction = num(body.podDeduction) || 0;
// //     const balance = amount - advance + totalAddition - totalDeduction;
// //     const finalBalance = amount - advance - poDeduction - podDeduction + poAddition;

// //     const payment = new BalancePayment({
// //       balancePaymentNo,
// //       branch: body.branch || '',
// //       date: body.date || new Date().toISOString().split('T')[0],
// //       vendorName: body.vendorName || '',
// //       podNo: body.podNo || '',
// //       purchaseNo: body.purchaseNo || '',
// //       orderRows: (body.orderRows || []).map(row => ({
// //         _id: row._id,
// //         orderNo: row.orderNo || '',
// //         partyName: row.partyName || '',
// //         plantCode: row.plantCode || '',
// //         orderType: row.orderType || '',
// //         pinCode: row.pinCode || '',
// //         state: row.state || '',
// //         district: row.district || '',
// //         from: row.from || '',
// //         to: row.to || '',
// //         locationRate: row.locationRate || '',
// //         priceList: row.priceList || '',
// //         weight: row.weight || '0',
// //         rate: row.rate || '0',
// //         totalAmount: row.totalAmount || '0'
// //       })),
// //       vendorStatus: body.vendorStatus || 'Active',
// //       vendorCode: body.vendorCode || '',
// //       vendorNamePayment: body.vendorNamePayment || '',
// //       vehicleNo: body.vehicleNo || '',
// //       purchaseType: body.purchaseType || 'Safi Vehicle',
// //       rateType: body.rateType || 'Per MT',
// //       rate: num(body.rate),
// //       weight: num(body.weight),
// //       amount: amount,
// //       advance: advance,
// //       totalAddition: totalAddition,
// //       totalDeduction: totalDeduction,
// //       balance: balance,
// //       poAddition: poAddition,
// //       poDeduction: poDeduction,
// //       podDeduction: podDeduction,
// //       finalBalance: finalBalance,
// //       dueDate: body.dueDate || '',
// //       vendorNameDebit: body.vendorNameDebit || '',
// //       accountNoCredit: body.accountNoCredit || '',
// //       finalAmount: num(body.finalAmount),
// //       remarks: body.remarks || 'Balance Payment',
// //       transactionId: body.transactionId || '',
// //       bankVendorCode: body.bankVendorCode || '',
// //       paymentStatus: body.paymentStatus || 'Pending',
// //       paymentDate: body.paymentDate ? new Date(body.paymentDate) : new Date(),
// //       companyId: user.companyId,
// //       createdBy: user.id
// //     });

// //     await payment.save();

// //     console.log("✅ Balance Payment saved:", payment.balancePaymentNo);

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Balance Payment created successfully",
// //       data: { _id: payment._id, balancePaymentNo: payment.balancePaymentNo, purchaseNo: payment.purchaseNo }
// //     }, { status: 201 });

// //   } catch (error) {
// //     console.error("POST Error:", error);
// //     if (error.code === 11000) {
// //       return NextResponse.json({ success: false, message: "Payment number already exists" }, { status: 400 });
// //     }
// //     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
// //   }
// // }

// // // PUT - Update balance payment
// // export async function PUT(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) return NextResponse.json({ success: false, message: error }, { status });

// //     const body = await req.json();
// //     const { id } = body;

// //     if (!id || !mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
// //     }

// //     const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId });
// //     if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

// //     // Update all fields
// //     payment.branch = body.branch || payment.branch;
// //     payment.date = body.date || payment.date;
// //     payment.vendorName = body.vendorName || payment.vendorName;
// //     payment.podNo = body.podNo || payment.podNo;
// //     payment.purchaseNo = body.purchaseNo || payment.purchaseNo;

// //     if (body.orderRows) {
// //       payment.orderRows = body.orderRows.map(row => ({
// //         _id: row._id,
// //         orderNo: row.orderNo || '',
// //         partyName: row.partyName || '',
// //         plantCode: row.plantCode || '',
// //         orderType: row.orderType || '',
// //         pinCode: row.pinCode || '',
// //         state: row.state || '',
// //         district: row.district || '',
// //         from: row.from || '',
// //         to: row.to || '',
// //         locationRate: row.locationRate || '',
// //         priceList: row.priceList || '',
// //         weight: row.weight || '0',
// //         rate: row.rate || '0',
// //         totalAmount: row.totalAmount || '0'
// //       }));
// //     }

// //     payment.vendorStatus = body.vendorStatus || payment.vendorStatus;
// //     payment.vendorCode = body.vendorCode || payment.vendorCode;
// //     payment.vendorNamePayment = body.vendorNamePayment || payment.vendorNamePayment;
// //     payment.vehicleNo = body.vehicleNo || payment.vehicleNo;
// //     payment.purchaseType = body.purchaseType || payment.purchaseType;
// //     payment.rateType = body.rateType || payment.rateType;
// //     payment.rate = num(body.rate);
// //     payment.weight = num(body.weight);
// //     payment.amount = num(body.amount);
// //     payment.advance = num(body.advance);
// //     payment.totalAddition = num(body.totalAddition);
// //     payment.totalDeduction = num(body.totalDeduction);
// //     payment.poAddition = num(body.poAddition) || payment.poAddition;
// //     payment.poDeduction = num(body.poDeduction) || payment.poDeduction;
// //     payment.podDeduction = num(body.podDeduction) || payment.podDeduction;
// //     payment.finalBalance = num(body.finalBalance) || payment.finalBalance;
// //     payment.dueDate = body.dueDate || payment.dueDate;
// //     payment.balance = payment.amount - payment.advance + payment.totalAddition - payment.totalDeduction;
// //     payment.vendorNameDebit = body.vendorNameDebit || payment.vendorNameDebit;
// //     payment.accountNoCredit = body.accountNoCredit || payment.accountNoCredit;
// //     payment.finalAmount = num(body.finalAmount);
// //     payment.remarks = body.remarks || payment.remarks;
// //     payment.transactionId = body.transactionId || payment.transactionId;
// //     payment.bankVendorCode = body.bankVendorCode || payment.bankVendorCode;
// //     payment.paymentStatus = body.paymentStatus || payment.paymentStatus;

// //     if (body.paymentDate) payment.paymentDate = new Date(body.paymentDate);

// //     await payment.save();

// //     return NextResponse.json({ 
// //       success: true, 
// //       message: "Balance Payment updated successfully",
// //       data: { _id: payment._id, balancePaymentNo: payment.balancePaymentNo }
// //     });

// //   } catch (error) {
// //     console.error("PUT Error:", error);
// //     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
// //   }
// // }

// // // DELETE - Delete balance payment
// // export async function DELETE(req) {
// //   try {
// //     await connectDb();
// //     const { user, error, status } = await validateUser(req);
// //     if (error) return NextResponse.json({ success: false, message: error }, { status });

// //     const url = new URL(req.url);
// //     const id = url.searchParams.get("id");

// //     if (!id || !mongoose.Types.ObjectId.isValid(id)) {
// //       return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
// //     }

// //     const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId });
// //     if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

// //     await BalancePayment.deleteOne({ _id: id, companyId: user.companyId });

// //     return NextResponse.json({ success: true, message: "Balance Payment deleted successfully" });

// //   } catch (error) {
// //     console.error("DELETE Error:", error);
// //     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
// //   }
// // }

// import { NextResponse } from "next/server";
// import connectDb from "@/lib/db";
// import BalancePayment from "./BalancePayment";
// import { getNextBalancePaymentNumber } from "./BalancePaymentCounter";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import mongoose from 'mongoose';

// // ── PERMISSION FUNCTIONS ──

// function isAuthorized(user) {
//   if (!user) return false;

//   // Company admins have full access
//   if (user.type === "company") return true;

//   // Admin role has full access
//   if (user.roles && user.roles.includes("Admin")) return true;

//   // Check module-based permissions for "Balance-Payment"
//   const modules = user.modules || {};
//   const moduleData = modules["Balance-Payment"];

//   if (!moduleData || !moduleData.selected) return false;

//   return true;
// }

// function hasPermission(user, action) {
//   if (!user) return false;
//   if (user.type === "company") return true;
//   if (user.roles && user.roles.includes("Admin")) return true;

//   const modules = user.modules || {};
//   const moduleData = modules["Balance-Payment"];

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
//         error: "Access denied. You don't have permission to access Balance Payment.", 
//         status: 403 
//       };
//     }

//     if (requiredAction && !hasPermission(user, requiredAction)) {
//       return { 
//         error: `Permission denied: ${requiredAction} action not allowed for Balance Payment.`, 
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

// function num(v) {
//   const n = Number(v);
//   return Number.isFinite(n) ? n : 0;
// }

// function isValidObjectId(id) {
//   return id && mongoose.Types.ObjectId.isValid(id);
// }

// /* ========================================
//    GET /api/balance-payment - Requires 'view' permission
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
//     const format = url.searchParams.get("format");
//     const search = url.searchParams.get("search");
//     const fromDate = url.searchParams.get("fromDate");
//     const toDate = url.searchParams.get("toDate");
//     const paymentStatus = url.searchParams.get("paymentStatus");

//     // Get single by ID
//     if (id) {
//       if (!isValidObjectId(id)) {
//         return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
//       }
//       const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId }).lean();
//       if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
//       return NextResponse.json({ success: true, data: payment });
//     }

//     // Table format for list view
//     if (format === 'table') {
//       let query = { companyId: user.companyId };

//       if (search) {
//         query.$or = [
//           { balancePaymentNo: { $regex: search, $options: 'i' } },
//           { purchaseNo: { $regex: search, $options: 'i' } },
//           { vendorName: { $regex: search, $options: 'i' } },
//           { vendorNamePayment: { $regex: search, $options: 'i' } },
//           { podNo: { $regex: search, $options: 'i' } }
//         ];
//       }

//       if (paymentStatus) query.paymentStatus = paymentStatus;

//       if (fromDate || toDate) {
//         query.createdAt = {};
//         if (fromDate) query.createdAt.$gte = new Date(fromDate);
//         if (toDate) query.createdAt.$lte = new Date(toDate + 'T23:59:59');
//       }

//       const payments = await BalancePayment.find(query).sort({ createdAt: -1 }).lean();

//       const tableData = payments.map(p => ({
//         _id: p._id,
//         balancePaymentNo: p.balancePaymentNo,
//         branch: p.branch,
//         date: p.date,
//         purchaseNo: p.purchaseNo,
//         vendorName: p.vendorName || p.vendorNamePayment,
//         vendorCode: p.vendorCode,
//         from: p.from || p.orderRows?.[0]?.from || '',
//         to: p.to || p.orderRows?.[0]?.to || '',
//         weight: p.weight,
//         amount: p.amount,
//         advance: p.advance,
//         poAddition: p.poAddition || 0,
//         poDeduction: p.poDeduction || 0,
//         podDeduction: p.podDeduction || 0,
//         finalBalance: p.finalBalance || p.balance || 0,
//         dueDate: p.dueDate || '',
//         transactionId: p.transactionId,
//         paymentDate: p.paymentDate ? new Date(p.paymentDate).toISOString().split('T')[0] : '',
//         paymentStatus: p.paymentStatus,
//         podNo: p.podNo
//       }));

//       return NextResponse.json({ success: true, data: tableData, count: tableData.length });
//     }

//     // List for dropdown
//     const payments = await BalancePayment.find({ companyId: user.companyId })
//       .select('balancePaymentNo purchaseNo paymentStatus')
//       .sort({ createdAt: -1 })
//       .lean();

//     return NextResponse.json({ success: true, data: payments });

//   } catch (error) {
//     console.error("GET Error:", error);
//     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
//   }
// }

// /* ========================================
//    POST /api/balance-payment - Requires 'create' permission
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

//     console.log("📝 Creating Balance Payment with body:", body);

//     // Generate payment number
//     const balancePaymentNo = await getNextBalancePaymentNumber(user.companyId);

//     // Calculate values
//     const amount = num(body.amount);
//     const advance = num(body.advance);
//     const totalAddition = num(body.totalAddition);
//     const totalDeduction = num(body.totalDeduction);
//     const poAddition = num(body.poAddition) || totalAddition;
//     const poDeduction = num(body.poDeduction) || totalDeduction;
//     const podDeduction = num(body.podDeduction) || 0;
//     const balance = amount - advance + totalAddition - totalDeduction;
//     const finalBalance = amount - advance - poDeduction - podDeduction + poAddition;

//     const payment = new BalancePayment({
//       balancePaymentNo,
//       branch: body.branch || '',
//       date: body.date || new Date().toISOString().split('T')[0],
//       vendorName: body.vendorName || '',
//       podNo: body.podNo || '',
//       purchaseNo: body.purchaseNo || '',
//       orderRows: (body.orderRows || []).map(row => ({
//         _id: row._id,
//         orderNo: row.orderNo || '',
//         partyName: row.partyName || '',
//         plantCode: row.plantCode || '',
//         orderType: row.orderType || '',
//         pinCode: row.pinCode || '',
//         state: row.state || '',
//         district: row.district || '',
//         from: row.from || '',
//         to: row.to || '',
//         locationRate: row.locationRate || '',
//         priceList: row.priceList || '',
//         weight: row.weight || '0',
//         rate: row.rate || '0',
//         totalAmount: row.totalAmount || '0'
//       })),
//       vendorStatus: body.vendorStatus || 'Active',
//       vendorCode: body.vendorCode || '',
//       vendorNamePayment: body.vendorNamePayment || '',
//       vehicleNo: body.vehicleNo || '',
//       purchaseType: body.purchaseType || 'Safi Vehicle',
//       rateType: body.rateType || 'Per MT',
//       rate: num(body.rate),
//       weight: num(body.weight),
//       amount: amount,
//       advance: advance,
//       totalAddition: totalAddition,
//       totalDeduction: totalDeduction,
//       balance: balance,
//       poAddition: poAddition,
//       poDeduction: poDeduction,
//       podDeduction: podDeduction,
//       finalBalance: finalBalance,
//       dueDate: body.dueDate || '',
//       vendorNameDebit: body.vendorNameDebit || '',
//       accountNoCredit: body.accountNoCredit || '',
//       finalAmount: num(body.finalAmount),
//       remarks: body.remarks || 'Balance Payment',
//       transactionId: body.transactionId || '',
//       bankVendorCode: body.bankVendorCode || '',
//       paymentStatus: body.paymentStatus || 'Pending',
//       paymentDate: body.paymentDate ? new Date(body.paymentDate) : new Date(),
//       companyId: user.companyId,
//       createdBy: user.id
//     });

//     await payment.save();

//     console.log("✅ Balance Payment saved:", payment.balancePaymentNo);

//     return NextResponse.json({ 
//       success: true, 
//       message: "Balance Payment created successfully",
//       data: { _id: payment._id, balancePaymentNo: payment.balancePaymentNo, purchaseNo: payment.purchaseNo }
//     }, { status: 201 });

//   } catch (error) {
//     console.error("POST Error:", error);
//     if (error.code === 11000) {
//       return NextResponse.json({ success: false, message: "Payment number already exists" }, { status: 400 });
//     }
//     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
//   }
// }

// /* ========================================
//    PUT /api/balance-payment - Requires 'edit' permission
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

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
//     }

//     const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId });
//     if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

//     // Update all fields
//     payment.branch = body.branch || payment.branch;
//     payment.date = body.date || payment.date;
//     payment.vendorName = body.vendorName || payment.vendorName;
//     payment.podNo = body.podNo || payment.podNo;
//     payment.purchaseNo = body.purchaseNo || payment.purchaseNo;

//     if (body.orderRows) {
//       payment.orderRows = body.orderRows.map(row => ({
//         _id: row._id,
//         orderNo: row.orderNo || '',
//         partyName: row.partyName || '',
//         plantCode: row.plantCode || '',
//         orderType: row.orderType || '',
//         pinCode: row.pinCode || '',
//         state: row.state || '',
//         district: row.district || '',
//         from: row.from || '',
//         to: row.to || '',
//         locationRate: row.locationRate || '',
//         priceList: row.priceList || '',
//         weight: row.weight || '0',
//         rate: row.rate || '0',
//         totalAmount: row.totalAmount || '0'
//       }));
//     }

//     payment.vendorStatus = body.vendorStatus || payment.vendorStatus;
//     payment.vendorCode = body.vendorCode || payment.vendorCode;
//     payment.vendorNamePayment = body.vendorNamePayment || payment.vendorNamePayment;
//     payment.vehicleNo = body.vehicleNo || payment.vehicleNo;
//     payment.purchaseType = body.purchaseType || payment.purchaseType;
//     payment.rateType = body.rateType || payment.rateType;
//     payment.rate = num(body.rate);
//     payment.weight = num(body.weight);
//     payment.amount = num(body.amount);
//     payment.advance = num(body.advance);
//     payment.totalAddition = num(body.totalAddition);
//     payment.totalDeduction = num(body.totalDeduction);
//     payment.poAddition = num(body.poAddition) || payment.poAddition;
//     payment.poDeduction = num(body.poDeduction) || payment.poDeduction;
//     payment.podDeduction = num(body.podDeduction) || payment.podDeduction;
//     payment.finalBalance = num(body.finalBalance) || payment.finalBalance;
//     payment.dueDate = body.dueDate || payment.dueDate;
//     payment.balance = payment.amount - payment.advance + payment.totalAddition - payment.totalDeduction;
//     payment.vendorNameDebit = body.vendorNameDebit || payment.vendorNameDebit;
//     payment.accountNoCredit = body.accountNoCredit || payment.accountNoCredit;
//     payment.finalAmount = num(body.finalAmount);
//     payment.remarks = body.remarks || payment.remarks;
//     payment.transactionId = body.transactionId || payment.transactionId;
//     payment.bankVendorCode = body.bankVendorCode || payment.bankVendorCode;
//     payment.paymentStatus = body.paymentStatus || payment.paymentStatus;

//     if (body.paymentDate) payment.paymentDate = new Date(body.paymentDate);

//     await payment.save();

//     return NextResponse.json({ 
//       success: true, 
//       message: "Balance Payment updated successfully",
//       data: { _id: payment._id, balancePaymentNo: payment.balancePaymentNo }
//     });

//   } catch (error) {
//     console.error("PUT Error:", error);
//     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
//   }
// }

// /* ========================================
//    DELETE /api/balance-payment - Requires 'delete' permission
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

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
//     }

//     const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId });
//     if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

//     await BalancePayment.deleteOne({ _id: id, companyId: user.companyId });

//     return NextResponse.json({ success: true, message: "Balance Payment deleted successfully" });

//   } catch (error) {
//     console.error("DELETE Error:", error);
//     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
//   }
// }

// /* ========================================
//    PATCH /api/balance-payment - Requires 'approve' permission
//    Handles: approve, reject, complete, queue with remarks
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

//     const url = new URL(req.url);
//     const id = url.searchParams.get("id");
//     const action = url.searchParams.get("action");

//     if (!id || !isValidObjectId(id)) {
//       return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
//     }

//     const payment = await BalancePayment.findOne({ _id: id, companyId: user.companyId });
//     if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

//     // Get body for additional data
//     const body = await req.json();

//     // Handle different actions with remarks support
//     if (action === 'approve') {
//       payment.paymentStatus = body.paymentStatus || 'Approved';

//       // Update remarks if provided
//       if (body.remarks !== undefined) {
//         payment.remarks = body.remarks;
//       }

//       await payment.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: "Balance Payment approved successfully",
//         data: { 
//           _id: payment._id, 
//           balancePaymentNo: payment.balancePaymentNo, 
//           paymentStatus: payment.paymentStatus,
//           remarks: payment.remarks
//         }
//       }, { status: 200 });
//     }

//     if (action === 'reject') {
//       payment.paymentStatus = body.paymentStatus || 'Rejected';

//       if (body.remarks !== undefined) {
//         payment.remarks = body.remarks;
//       }

//       await payment.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: "Balance Payment rejected successfully",
//         data: { 
//           _id: payment._id, 
//           balancePaymentNo: payment.balancePaymentNo, 
//           paymentStatus: payment.paymentStatus,
//           remarks: payment.remarks
//         }
//       }, { status: 200 });
//     }

//     if (action === 'complete') {
//       payment.paymentStatus = body.paymentStatus || 'Completed';

//       if (body.remarks !== undefined) {
//         payment.remarks = body.remarks;
//       }

//       await payment.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: "Balance Payment completed successfully",
//         data: { 
//           _id: payment._id, 
//           balancePaymentNo: payment.balancePaymentNo, 
//           paymentStatus: payment.paymentStatus,
//           remarks: payment.remarks
//         }
//       }, { status: 200 });
//     }

//     if (action === 'queue') {
//       payment.paymentStatus = body.paymentStatus || 'Queued';

//       if (body.remarks !== undefined) {
//         payment.remarks = body.remarks;
//       }

//       await payment.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: "Balance Payment queued successfully",
//         data: { 
//           _id: payment._id, 
//           balancePaymentNo: payment.balancePaymentNo, 
//           paymentStatus: payment.paymentStatus,
//           remarks: payment.remarks
//         }
//       }, { status: 200 });
//     }

//     // Update status only (for general updates)
//     if (action === 'update-status') {
//       if (body.paymentStatus) {
//         payment.paymentStatus = body.paymentStatus;
//       }

//       if (body.remarks !== undefined) {
//         payment.remarks = body.remarks;
//       }

//       await payment.save();

//       return NextResponse.json({ 
//         success: true, 
//         message: `Balance Payment status updated to ${payment.paymentStatus}`,
//         data: { 
//           _id: payment._id, 
//           balancePaymentNo: payment.balancePaymentNo, 
//           paymentStatus: payment.paymentStatus,
//           remarks: payment.remarks
//         }
//       }, { status: 200 });
//     }

//     return NextResponse.json({ 
//       success: false, 
//       message: "Invalid action. Allowed: approve, reject, complete, queue, update-status" 
//     }, { status: 400 });

//   } catch (error) {
//     console.error("PATCH Error:", error);
//     return NextResponse.json({ success: false, message: error.message }, { status: 500 });
//   }
// }

import { recordPaymentSettlement } from '@/lib/paymentConfirmationRules.mjs';
import { maybeSendPaymentConfirmation } from '@/lib/paymentConfirmationService';
import { withBranchAccess } from '@/lib/branchAccess';
import { getIciciEnvironment, isIciciInquiryEnabled, isIciciQueueApiSkipped, generateLocalPaymentQueue } from '@/lib/paymentQueueConfig.mjs';
import { iciciPaymentEnvironment, refreshPendingIciciBatch } from '@/lib/iciciPendingStatus.mjs';
import { NextResponse } from "next/server";
import { identifierFormatError } from "@/lib/identifierFormats";
import connectDb from "@/lib/db";
import BalancePayment from "./BalancePayment";
import { getNextBalancePaymentNumber } from "./BalancePaymentCounter";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import mongoose from 'mongoose';
import { activeOperatingCompanyId, companyScopeFilter } from "@/lib/companyScope";
import { deriveBalanceForPod } from "@/lib/advanceSettlement";
import { assertValidAmounts, BALANCE_STATUSES, SETTLED_BALANCE_STATUSES } from "@/lib/paymentRules";
import { handleModuleDelete } from "@/lib/deletion/handler";
import { inquireCibNeftPayment, inquireCibPayment, normalizeCibStatus, stableIciciUniqueId, submitCibPayment } from "@/lib/iciciCib";
import Supplier from "@/models/SupplierModels";
import { notifyModuleApprovers, notifyModuleDecision } from "@/lib/workflowNotifications";

// ── PERMISSION FUNCTIONS ──

function isAuthorized(user) {
  if (!user) return false;

  // Company admins have full access
  if (user.type === "company") return true;

  // Admin role has full access
  if (user.roles && user.roles.includes("Admin")) return true;

  // Check module-based permissions for "Balance-Payment"
  const modules = user.modules || {};
  const moduleData = modules["Balance-Payment"];

  if (!moduleData || !moduleData.selected) return false;

  return true;
}

function hasPermission(user, action) {
  if (!user) return false;
  if (user.type === "company") return true;
  if (user.roles && user.roles.includes("Admin")) return true;

  const modules = user.modules || {};
  const moduleData = modules["Balance-Payment"];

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
        error: "Access denied. You don't have permission to access Balance Payment.",
        status: 403
      };
    }

    // requiredAction can be one action or a list (any one of them is enough)
    const actions = Array.isArray(requiredAction) ? requiredAction : requiredAction ? [requiredAction] : [];
    if (actions.length && !actions.some((a) => hasPermission(user, a))) {
      return {
        error: `Permission denied: ${actions.join(" or ")} action not allowed for Balance Payment.`,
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

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

/* ========================================
   GET /api/balance-payment - Requires 'view' permission
======================================== */
async function branchHandlerGET(req) {
  try {
    await connectDb();
    // Opening one payment (edit / approve pages) needs view OR edit OR approve; the list still needs view
    const idParam = new URL(req.url).searchParams.get("id");
    const { user, error, status } = await validateUser(req, idParam ? ['view', 'edit', 'approve'] : 'view');
    if (error) {
      return NextResponse.json({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const format = url.searchParams.get("format");
    const search = url.searchParams.get("search");
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");
    const paymentStatus = url.searchParams.get("paymentStatus");

    // Get single by ID
    if (id) {
      if (!isValidObjectId(id)) {
        return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
      }
      const payment = await BalancePayment.findOne(companyScopeFilter(user, { _id: id })).lean();
      if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
      // Breakdown snapshot saved with the payment; older records have none, so rebuild it from the POD while unsettled
      let breakdown = payment.breakdown || null;
      if (!breakdown && payment.podNo && !SETTLED_BALANCE_STATUSES.includes(payment.paymentStatus)) {
        try {
          const d = await deriveBalanceForPod(user, payment.podNo);
          if (!d.error) breakdown = d.fields.breakdown || null;
        } catch (e) {
          console.error("Breakdown lookup failed:", e?.message || e);
        }
      }
      await enrichOrderDestinationRemarks(user, [payment], "orderRows");
      return NextResponse.json({ success: true, data: { ...payment, breakdown } });
    }

    // Table format for list view
    if (format === 'table') {
      let query = {};

      if (search) {
        query.$or = [
          { balancePaymentNo: { $regex: search, $options: 'i' } },
          { purchaseNo: { $regex: search, $options: 'i' } },
          { vendorName: { $regex: search, $options: 'i' } },
          { vendorNamePayment: { $regex: search, $options: 'i' } },
          { podNo: { $regex: search, $options: 'i' } },
          { companyName: { $regex: search, $options: 'i' } },
          { subCompanyName: { $regex: search, $options: 'i' } }
        ];
      }

      if (paymentStatus) query.paymentStatus = paymentStatus;

      if (fromDate || toDate) {
        query.createdAt = {};
        if (fromDate) query.createdAt.$gte = new Date(fromDate);
        if (toDate) query.createdAt.$lte = new Date(toDate + 'T23:59:59');
      }

      const payments = await BalancePayment.find(companyScopeFilter(user, query)).sort({ createdAt: -1 }).lean();

      await enrichOrderDestinationRemarks(user, payments, "orderRows");
      const tableData = payments.map(p => ({
        _id: p._id,
        balancePaymentNo: p.balancePaymentNo,
        branch: p.branch,
        date: p.date,
        purchaseNo: p.purchaseNo,
        vendorName: p.vendorName || p.vendorNamePayment,
        vendorCode: p.vendorCode,
        companyName: p.companyName || '',
        subCompanyName: p.subCompanyName || '',
        from: p.from || p.orderRows?.[0]?.from || '',
        to: [...new Set((p.orderRows || []).map(row => destinationLabel(row, '')).filter(Boolean))].join(', ') || p.to || '',
        weight: p.weight,
        amount: p.amount,
        advance: p.advance,
        poAddition: p.poAddition || 0,
        poDeduction: p.poDeduction || 0,
        podDeduction: p.podDeduction || 0,
        finalBalance: p.finalBalance || p.balance || 0,
        dueDate: p.dueDate || '',
        transactionId: p.transactionId,
        bankIntegration: p.bankIntegration || null,
        paymentDate: p.paymentDate ? new Date(p.paymentDate).toISOString().split('T')[0] : '',
        queueGenerated: !!p.queueGenerated,
        queueDate: p.queueDate || null,
        paymentStatus: p.isDraft ? 'Draft' : p.paymentStatus,
        isDraft: !!p.isDraft,
        podNo: p.podNo,
        orderRows: (p.orderRows || []).map((row) => ({ orderNo: row.orderNo || "" }))
      }));

      return NextResponse.json({ success: true, data: tableData, count: tableData.length });
    }

    // List for dropdown
    const payments = await BalancePayment.find(companyScopeFilter(user))
      .select('balancePaymentNo purchaseNo paymentStatus companyName subCompanyName')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: payments });

  } catch (error) {
    console.error("GET Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

/* ========================================
   POST /api/balance-payment - Requires 'create' permission
======================================== */
async function branchHandlerPOST(req) {
  let paymentEmailResult = null;
  const paymentReply = (payload, options) => NextResponse.json({ ...payload, ...(paymentEmailResult ? { paymentEmail: paymentEmailResult } : {}) }, options);

  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'create');
    if (error) {
      return paymentReply({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return paymentReply({ success: false, message: formatError }, { status: 400 });
    const isDraftSave = body.saveMode === 'draft';

    console.log("📝 Creating Balance Payment with body:", body);

    // ✅ Extract company information from body
    const companyName = body.companyName || body.header?.companyName || '';
    const companyCode = body.companyCode || body.header?.companyCode || '';
    const subCompanyId = user.activeOperatingCompanyId;
    const subCompanyName = user.activeOperatingCompanyName || '';
    const subCompanyCode = user.activeOperatingCompanyCode || '';

    // Money is derived on the server from POD + queued/settled advances. Browser amounts are ignored.
    // (Uses only this user's company scope, so no POD / Advance Payment permission is required.)
    const derived = await deriveBalanceForPod(user, body.podNo);
    if (derived.error) return paymentReply({ success: false, message: derived.error }, { status: derived.status });
    const existingPayment = await BalancePayment.findOne(companyScopeFilter(user, { podNo: derived.pod.podNo }))
      .select("balancePaymentNo")
      .lean();
    if (existingPayment) {
      return paymentReply({
        success: false,
        message: `A Balance Payment (${existingPayment.balancePaymentNo}) already exists for POD ${derived.pod.podNo}. Open that payment to continue editing its draft.`,
      }, { status: 409 });
    }
    const f = derived.fields;
    if (f.finalBalance < 0) {
      return paymentReply({ success: false, message: "POD final balance is negative - nothing is payable." }, { status: 400 });
    }
    const { amount, advance, totalAddition, totalDeduction, poAddition, poDeduction, podDeduction, finalBalance } = f;
    const balance = amount - advance + totalAddition - totalDeduction;

    // Partial payments are allowed: finalAmount may be any value from 0 up to the POD final balance.
    let finalAmount = finalBalance;
    if (body.finalAmount !== undefined && body.finalAmount !== "") {
      const amtErr = assertValidAmounts({ finalAmount: body.finalAmount });
      if (amtErr) return paymentReply({ success: false, message: amtErr }, { status: 400 });
      if (num(body.finalAmount) > finalBalance + 0.005) {
        return paymentReply({ success: false, message: `Final amount cannot exceed the POD final balance (${finalBalance}).` }, { status: 400 });
      }
      finalAmount = num(body.finalAmount);
    }

    let payment = new BalancePayment({
      paymentEmail: { requested: body.paymentEmailRequested === true },
      balancePaymentNo: 'pending-number',

      // ✅ COMPANY INFORMATION
      companyId: user.companyId,
      companyName: companyName,
      companyCode: companyCode,
      subCompanyId: subCompanyId,
      subCompanyName: subCompanyName,
      subCompanyCode: subCompanyCode,

      branch: body.branch || '',
      branchCode: body.branchCode || '',
      date: body.date || new Date().toISOString().split('T')[0],
      vendorName: body.vendorName || '',
      podNo: derived.pod.podNo,
      purchaseNo: f.purchaseNo,

      orderRows: (body.orderRows || []).map(row => ({
        _id: row._id,
        orderNo: row.orderNo || '',
        partyName: row.partyName || '',
        plantCode: row.plantCode || '',
        orderType: row.orderType || '',
        pinCode: row.pinCode || '',
        state: row.state || '',
        stateName: row.stateName || row.state || '',
        fromState: row.fromState || '',
        district: row.district || '',
        from: row.from || '',
        fromName: row.fromName || row.from || '',
        to: row.to || '',
        toName: row.toName || row.to || '',
        locationRemark: row.locationRemark || "",
        locationRate: row.locationRate || '',
        priceList: row.priceList || '',
        weight: row.weight || '0',
        rate: row.rate || '0',
        totalAmount: row.totalAmount || '0',
        localStatus: row.localStatus || 'unknown',
        localStatusLabel: row.localStatusLabel || 'Unknown'
      })),

      vendorStatus: body.vendorStatus || 'Active',
      vendorCode: body.vendorCode || '',
      vendorNamePayment: body.vendorNamePayment || '',
      vehicleNo: body.vehicleNo || '',
      purchaseType: body.purchaseType || 'Safi Vehicle',
      rateType: body.rateType || 'Per MT',
      rate: num(body.rate),
      weight: num(body.weight),
      amount: amount,
      advance: advance,
      totalAddition: totalAddition,
      totalDeduction: totalDeduction,
      balance: balance,
      poAddition: poAddition,
      poDeduction: poDeduction,
      podDeduction: podDeduction,
      finalBalance: finalBalance,
      dueDate: body.dueDate || '',
      vendorNameDebit: body.vendorNameDebit || '',
      accountNoCredit: body.accountNoCredit || '',
      bankIfsc: body.bankIfsc || '',
      finalAmount: finalAmount,
      remarks: body.remarks || 'Balance Payment',
      transactionId: body.transactionId || '',
      bankVendorCode: body.bankVendorCode || '',
      breakdown: f.breakdown || null,
      // A new payment starts as Pending unless the creator also holds the approve permission
      paymentStatus: isDraftSave ? 'Draft' : ((hasPermission(user, 'approve') && BALANCE_STATUSES.includes(body.paymentStatus)) ? body.paymentStatus : 'Pending'),
      isDraft: isDraftSave,
      paymentDate: String(body.transactionId || '').trim() ? new Date() : null,
      createdBy: user.id
    });

    // Allocate and save in one transaction. If validation or persistence fails,
    // the counter increment rolls back with the payment insert.
    recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
    payment = await saveNumberedDocument(payment, async session => {
      await assertPanelSourceAvailable(user, 'balance', payment, session);
      return getNextBalancePaymentNumber(user.companyId, user.activeOperatingCompanyId, user.activeOperatingCompanyCode, session);
    }, ['balancePaymentNo'], { validateBeforeSave: !isDraftSave });

    paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

    console.log("✅ Balance Payment saved:", payment.balancePaymentNo);

    if (!isDraftSave && payment.paymentStatus === 'Pending') {
      await notifyModuleApprovers({
        user,
        module: 'Balance-Payment',
        panelLabel: 'Balance Payment',
        reference: payment.balancePaymentNo,
        url: `/admin/Balance-Payment/${payment._id}`,
      });
    }

    return paymentReply({
      success: true,
      message: "Balance Payment created successfully",
      data: {
        _id: payment._id,
        balancePaymentNo: payment.balancePaymentNo,
        purchaseNo: payment.purchaseNo,
        companyName: payment.companyName,
        subCompanyName: payment.subCompanyName
      }
    }, { status: 201 });

  } catch (error) {
    console.error("POST Error:", error);
    if (error.code === 11000) {
      return paymentReply({ success: false, message: "Payment number already exists" }, { status: 400 });
    }
    return paymentReply({ success: false, message: error.message }, { status: error.status || 500 });
  }
}

/* ========================================
   PUT /api/balance-payment - Requires 'edit' permission
======================================== */
async function branchHandlerPUT(req) {
  let paymentEmailResult = null;
  const paymentReply = (payload, options) => NextResponse.json({ ...payload, ...(paymentEmailResult ? { paymentEmail: paymentEmailResult } : {}) }, options);

  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'edit');
    if (error) {
      return paymentReply({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const body = await req.json();
    const formatError = identifierFormatError(body);
    if (formatError) return paymentReply({ success: false, message: formatError }, { status: 400 });
    const { id } = body;

    if (!id || !isValidObjectId(id)) {
      return paymentReply({ success: false, message: "Invalid ID" }, { status: 400 });
    }

    const payment = await BalancePayment.findOne(companyScopeFilter(user, { _id: id }));
    if (payment && typeof body.paymentEmailRequested === 'boolean' && hasPermission(user, 'edit')) { payment.paymentEmail ||= {}; payment.paymentEmail.requested = body.paymentEmailRequested; }

    if (!payment) return paymentReply({ success: false, message: "Not found" }, { status: 404 });
    const sourceBeforeEdit = payment.toObject({ depopulate: true });
    if (payment.bankIntegration?.provider === 'ICICI_CIB' && payment.queueGenerated) {
      return paymentReply({ success: false, message: 'A payment submitted to ICICI cannot be edited. Reconcile or resolve it through the bank status workflow.' }, { status: 409 });
    }
    const saveMode = body.saveMode;
    const wasDraft = !!payment.isDraft || payment.paymentStatus === 'Draft';
    if (saveMode && !['draft', 'submit'].includes(saveMode)) {
      return paymentReply({ success: false, message: "Invalid saveMode" }, { status: 400 });
    }
    if (saveMode === 'submit' && !hasPermission(user, 'create')) {
      return paymentReply({ success: false, message: "Permission denied: create action required to submit a Balance Payment draft." }, { status: 403 });
    }
    if ((saveMode === 'draft' || saveMode === 'submit') && !wasDraft) {
      return paymentReply({ success: false, message: "Only a draft can be saved as draft or submitted" }, { status: 400 });
    }
    if (!saveMode && wasDraft) {
      return paymentReply({ success: false, message: "Submit this draft for approval first" }, { status: 400 });
    }
    if (payment.queueGenerated) {
      return paymentReply({ success: false, message: "Cannot update payment after queue generation." }, { status: 409 });
    }
    if (saveMode === 'submit') {
      payment.isDraft = false;
      payment.paymentStatus = 'Pending';
    }

    // ✅ Update company information
    if (body.companyName !== undefined) payment.companyName = body.companyName;
    if (body.companyCode !== undefined) payment.companyCode = body.companyCode;
    payment.subCompanyId = user.activeOperatingCompanyId;
    payment.subCompanyName = user.activeOperatingCompanyName || '';
    payment.subCompanyCode = user.activeOperatingCompanyCode || '';

    // Update all fields
    payment.branch = body.branch || payment.branch;
    payment.branchCode = body.branchCode || payment.branchCode;
    payment.date = body.date || payment.date;
    payment.vendorName = body.vendorName || payment.vendorName;
    payment.podNo = body.podNo || payment.podNo;
    payment.purchaseNo = body.purchaseNo || payment.purchaseNo;

    if (body.orderRows) {
      payment.orderRows = body.orderRows.map(row => ({
        _id: row._id,
        orderNo: row.orderNo || '',
        partyName: row.partyName || '',
        plantCode: row.plantCode || '',
        orderType: row.orderType || '',
        pinCode: row.pinCode || '',
        state: row.state || '',
        stateName: row.stateName || row.state || '',
        fromState: row.fromState || '',
        district: row.district || '',
        from: row.from || '',
        fromName: row.fromName || row.from || '',
        to: row.to || '',
        toName: row.toName || row.to || '',
        locationRemark: row.locationRemark || "",
        locationRate: row.locationRate || '',
        priceList: row.priceList || '',
        weight: row.weight || '0',
        rate: row.rate || '0',
        totalAmount: row.totalAmount || '0',
        localStatus: row.localStatus || 'unknown',
        localStatusLabel: row.localStatusLabel || 'Unknown'
      }));
    }

    payment.vendorStatus = body.vendorStatus || payment.vendorStatus;
    payment.vendorCode = body.vendorCode || payment.vendorCode;
    payment.vendorNamePayment = body.vendorNamePayment || payment.vendorNamePayment;
    payment.vehicleNo = body.vehicleNo || payment.vehicleNo;
    payment.purchaseType = body.purchaseType || payment.purchaseType;
    payment.rateType = body.rateType || payment.rateType;
    payment.rate = num(body.rate);
    payment.weight = num(body.weight);

    // Money is re-derived from the POD + PAID advances on every edit of an unsettled payment.
    // Paid/Completed payments keep their stored figures. Amounts from the browser are ignored.
    let payableLimit = null;
    const podRef = body.podNo || payment.podNo;
    if (podRef && !SETTLED_BALANCE_STATUSES.includes(payment.paymentStatus)) {
      const derived = await deriveBalanceForPod(user, podRef);
      if (derived.error) return paymentReply({ success: false, message: derived.error }, { status: derived.status });
      if (derived.fields.finalBalance < 0) {
        return paymentReply({ success: false, message: "POD final balance is negative - nothing is payable." }, { status: 400 });
      }
      Object.assign(payment, derived.fields);
      payment.balance = num(payment.amount) - num(payment.advance) + num(payment.totalAddition) - num(payment.totalDeduction);
      payableLimit = derived.fields.finalBalance;
    }
    payment.dueDate = body.dueDate || payment.dueDate;
    payment.vendorNameDebit = body.vendorNameDebit || payment.vendorNameDebit;
    payment.accountNoCredit = body.accountNoCredit || payment.accountNoCredit;
    payment.bankIfsc = body.bankIfsc || payment.bankIfsc;
    if (body.finalAmount !== undefined && body.finalAmount !== "") {
      const amtErr = assertValidAmounts({ finalAmount: body.finalAmount });
      if (amtErr && saveMode !== 'draft') return paymentReply({ success: false, message: amtErr }, { status: 400 });
      if (saveMode !== 'draft' && payableLimit !== null && num(body.finalAmount) > payableLimit + 0.005) {
        return paymentReply({ success: false, message: `Final amount cannot exceed the POD final balance (${payableLimit}).` }, { status: 400 });
      }
      payment.finalAmount = num(body.finalAmount);
    } else if (payableLimit !== null && payment.finalAmount > payableLimit) {
      payment.finalAmount = payableLimit; // never leave a stale amount above what is now payable
    }
    payment.remarks = body.remarks || payment.remarks;
    const nextTransactionId = body.transactionId !== undefined ? String(body.transactionId || '').trim() : payment.transactionId;
    if (nextTransactionId !== String(payment.transactionId || '').trim() || (nextTransactionId && !payment.paymentDate)) {
      payment.transactionId = nextTransactionId;
      payment.paymentDate = nextTransactionId ? new Date() : null;
    }
    payment.bankVendorCode = body.bankVendorCode || payment.bankVendorCode;
    // Status can only be changed by an approver - an edit-only user cannot approve/reject through this route
    if (body.paymentStatus && body.paymentStatus !== payment.paymentStatus) {
      if (!hasPermission(user, 'approve')) {
        return paymentReply({ success: false, message: "Permission denied: changing the payment status requires the approve permission." }, { status: 403 });
      }
      if (!BALANCE_STATUSES.includes(body.paymentStatus)) {
        return paymentReply({ success: false, message: `Invalid status. Allowed: ${BALANCE_STATUSES.join(", ")}` }, { status: 400 });
      }
      payment.paymentStatus = body.paymentStatus;
    }

    if (saveMode === 'draft') {
      payment.isDraft = true;
      payment.paymentStatus = 'Draft';
    }
    recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
    await withPanelSourceGuard(user, 'balance', payment, sourceBeforeEdit, session => payment.save({ validateBeforeSave: saveMode !== 'draft', session }));
    paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

    if (saveMode === 'submit' && wasDraft && payment.paymentStatus === 'Pending') {
      await notifyModuleApprovers({
        user,
        module: 'Balance-Payment',
        panelLabel: 'Balance Payment',
        reference: payment.balancePaymentNo,
        url: `/admin/Balance-Payment/${payment._id}`,
      });
    }

    return paymentReply({
      success: true,
      message: "Balance Payment updated successfully",
      data: {
        _id: payment._id,
        balancePaymentNo: payment.balancePaymentNo,
        companyName: payment.companyName,
        subCompanyName: payment.subCompanyName
      }
    });

  } catch (error) {
    console.error("PUT Error:", error);
    return paymentReply({ success: false, message: error.message }, { status: error.status || 500 });
  }
}

/* ========================================
   DELETE /api/balance-payment - Requires 'delete' permission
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
    return await handleModuleDelete(req, 'balance', user);

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({ success: false, message: "Invalid ID" }, { status: 400 });
    }

    const payment = await BalancePayment.findOne(companyScopeFilter(user, { _id: id }));
    if (!payment) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
    if (payment.bankIntegration?.provider === 'ICICI_CIB') {
      return NextResponse.json({ success: false, message: 'A payment submitted to ICICI cannot be deleted. Reconcile or resolve it through the bank status workflow.' }, { status: 409 });
    }

    await BalancePayment.deleteOne(companyScopeFilter(user, { _id: id }));

    return NextResponse.json({ success: true, message: "Balance Payment deleted successfully" });

  } catch (error) {
    console.error("DELETE Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

/* ========================================
   PATCH /api/balance-payment - Requires 'approve' permission
   Handles: approve, reject, complete, queue with remarks
======================================== */
async function branchHandlerPATCH(req) {
  let paymentEmailResult = null;
  const paymentReply = (payload, options) => NextResponse.json({ ...payload, ...(paymentEmailResult ? { paymentEmail: paymentEmailResult } : {}) }, options);

  try {
    await connectDb();
    const { user, error, status } = await validateUser(req, 'approve');
    if (error) {
      return paymentReply({
        success: false,
        message: error,
        code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
      }, { status });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const action = url.searchParams.get("action");

    async function checkBankStatus(payment) {
      const uniqueId = payment.bankIntegration.uniqueId;
      const previousUpdatedAt = payment.updatedAt;
      const result = await inquireCibPayment({ uniqueId });
      const transactionNotFound = normalizeCibStatus(result.status) === 'UNKNOWN' && /transaction not found|invalid inquiry req id.*unique id/i.test(result.message || '');
      const retryAllowed = transactionNotFound && payment.bankIntegration.submittedAt && Date.now() - new Date(payment.bankIntegration.submittedAt).getTime() >= 2 * 60 * 60 * 1000;
      let bankStatus = retryAllowed ? 'NOT_FOUND' : normalizeCibStatus(result.status);
      let bankMessage = result.message;
      let bankRequestId = result.requestId;
      let bankUtr = result.utr;
      if (payment.bankIntegration.transactionType === 'RGS' && bankStatus === 'SUCCESS') {
        const utr = bankUtr || payment.bankIntegration.utrNumber;
        if (!utr) { bankStatus = 'PENDING FOR PROCESSING'; bankMessage = 'Awaiting UTR and final bank credit confirmation.'; }
        else {
          const neftResult = await inquireCibNeftPayment({ utrNumber: utr });
          bankStatus = neftResult.status; bankMessage = neftResult.message;
          bankRequestId = neftResult.requestId || bankRequestId; bankUtr = neftResult.utr || bankUtr;
        }
      }
      payment.bankIntegration.bankStatus = bankStatus;
      payment.bankIntegration.requestId = bankRequestId || payment.bankIntegration.requestId;
      payment.bankIntegration.utrNumber = bankUtr || payment.bankIntegration.utrNumber;
      payment.bankIntegration.message = bankMessage;
      payment.bankIntegration.responseCode = result.responseCode;
      payment.bankIntegration.checkedAt = new Date();
      payment.bankIntegration.lastError = '';
      payment.bankIntegration.events = [...(payment.bankIntegration.events || []), { event: payment.bankIntegration.transactionType === 'RGS' && bankStatus !== normalizeCibStatus(result.status) ? 'NEFT_INCREMENTAL_STATUS' : 'STATUS_INQUIRY', bankStatus, message: bankMessage, requestId: bankRequestId, utrNumber: bankUtr, at: new Date() }].slice(-50);
      if (bankUtr) payment.transactionId = bankUtr;
      if (bankStatus === 'SUCCESS') payment.paymentStatus = 'Completed';
      else if (bankStatus === 'FAILURE' || bankStatus === 'REVERSED') payment.paymentStatus = 'Rejected';
      if (retryAllowed) {
        payment.queueGenerated = false;
        payment.paymentStatus = 'Pending';
      }
      if (!['SUCCESS', 'FAILURE', 'REVERSED'].includes(bankStatus) && !retryAllowed && ['Paid', 'Completed'].includes(payment.paymentStatus)) payment.paymentStatus = 'Queued';
      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      if (previousUpdatedAt) payment.$where = { updatedAt: previousUpdatedAt };
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);
      return { balancePaymentNo: payment.balancePaymentNo, bankStatus, retryAllowed: !!retryAllowed, queueGenerated: payment.queueGenerated, uniqueId, requestId: payment.bankIntegration.requestId, utrNumber: payment.bankIntegration.utrNumber, checkedAt: payment.bankIntegration.checkedAt };
    }

    if (action === 'check-pending-status') {
      if (!isIciciInquiryEnabled()) return paymentReply({ success: false, message: 'ICICI status inquiry is disabled for this server.' }, { status: 409 });
      const cursor = url.searchParams.get('cursor');
      if (cursor && !isValidObjectId(cursor)) return paymentReply({ success: false, message: 'Invalid refresh cursor.' }, { status: 400 });
      const data = await refreshPendingIciciBatch({
        model: BalancePayment,
        scope: filter => companyScopeFilter(user, filter),
        environment: getIciciEnvironment(), cursor,
        statusField: 'paymentStatus', check: checkBankStatus,
      });
      return NextResponse.json({ success: true, data });
    }

    if (!id || !isValidObjectId(id)) {
      return paymentReply({ success: false, message: "Invalid ID" }, { status: 400 });
    }

    const payment = await BalancePayment.findOne(companyScopeFilter(user, { _id: id }));
    if (!payment) return paymentReply({ success: false, message: "Not found" }, { status: 404 });

    if (payment.isDraft) {
      return paymentReply({ success: false, message: "Open and save this draft before changing its approval status." }, { status: 400 });
    }

    // Quick approval sends an empty object; tolerate clients that omit it.
    const body = await req.json().catch(() => ({}));

    if (body.paymentStatus && !BALANCE_STATUSES.includes(body.paymentStatus)) {
      return paymentReply({ success: false, message: `Invalid status. Allowed: ${BALANCE_STATUSES.join(", ")}` }, { status: 400 });
    }

    // Handle different actions with remarks support
    if (action === 'approve') {
      if (payment.bankIntegration?.provider === 'ICICI_CIB') return paymentReply({ success: false, message: 'This payment must be authorized in ICICI CIB. ERP approval cannot approve a bank transaction.' }, { status: 409 });
      payment.paymentStatus = body.paymentStatus || 'Approved';

      if (body.remarks !== undefined) {
        payment.remarks = body.remarks;
      }

      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

      await notifyModuleDecision({ user, record: payment, module: 'Balance-Payment', reference: payment.balancePaymentNo,
        action: payment.paymentStatus === 'Approved' ? 'approve' : ['Paid', 'Completed'].includes(payment.paymentStatus) ? 'complete' : payment.paymentStatus === 'Rejected' ? 'reject' : '', url: `/admin/Balance-Payment/${payment._id}` });
      return paymentReply({
        success: true,
        message: "Balance Payment approved successfully",
        data: {
          _id: payment._id,
          balancePaymentNo: payment.balancePaymentNo,
          paymentStatus: payment.paymentStatus,
          remarks: payment.remarks
        }
      }, { status: 200 });
    }

    if (action === 'reject') {
      if (payment.bankIntegration?.provider === 'ICICI_CIB') return paymentReply({ success: false, message: 'Reject this payment in ICICI CIB, then refresh its bank status in the ERP.' }, { status: 409 });
      payment.paymentStatus = body.paymentStatus || 'Rejected';

      if (body.remarks !== undefined) {
        payment.remarks = body.remarks;
      }

      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

      await notifyModuleDecision({ user, record: payment, module: 'Balance-Payment', reference: payment.balancePaymentNo, action: 'reject', url: `/admin/Balance-Payment/${payment._id}` });
      return paymentReply({
        success: true,
        message: "Balance Payment rejected successfully",
        data: {
          _id: payment._id,
          balancePaymentNo: payment.balancePaymentNo,
          paymentStatus: payment.paymentStatus,
          remarks: payment.remarks
        }
      }, { status: 200 });
    }

    if (action === 'complete') {
      if (payment.bankIntegration?.provider === 'ICICI_CIB') return paymentReply({ success: false, message: 'ICICI transaction status is bank-controlled. Use status inquiry to refresh it.' }, { status: 409 });
      payment.paymentStatus = body.paymentStatus || 'Completed';

      if (body.remarks !== undefined) {
        payment.remarks = body.remarks;
      }

      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

      await notifyModuleDecision({ user, record: payment, module: 'Balance-Payment', reference: payment.balancePaymentNo, action: 'complete', url: `/admin/Balance-Payment/${payment._id}` });
      return paymentReply({
        success: true,
        message: "Balance Payment completed successfully",
        data: {
          _id: payment._id,
          balancePaymentNo: payment.balancePaymentNo,
          paymentStatus: payment.paymentStatus,
          remarks: payment.remarks
        }
      }, { status: 200 });
    }

    if (action === 'queue') {
      if (payment.bankIntegration?.provider === 'ICICI_CIB') return paymentReply({ success: false, message: 'ICICI transaction status is bank-controlled. Use status inquiry to refresh it.' }, { status: 409 });
      if (payment.paymentStatus !== 'Approved') return paymentReply({ success: false, message: 'Approve this Balance Payment before queuing it.' }, { status: 409 });
      payment.paymentStatus = body.paymentStatus || 'Queued';

      if (body.remarks !== undefined) {
        payment.remarks = body.remarks;
      }

      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

      return paymentReply({
        success: true,
        message: "Balance Payment queued successfully",
        data: {
          _id: payment._id,
          balancePaymentNo: payment.balancePaymentNo,
          paymentStatus: payment.paymentStatus,
          remarks: payment.remarks
        }
      }, { status: 200 });
    }

    if (action === 'generate-queue') {
      if (payment.queueGenerated) {
        return paymentReply({ success: false, message: "Payment queue has already been generated." }, { status: 409 });
      }
      if (payment.paymentStatus !== 'Approved') {
        return paymentReply({ success: false, message: 'Approve this Balance Payment before generating its queue.' }, { status: 409 });
      }
      if (payment.paymentStatus === 'Rejected' || payment.paymentStatus === 'Completed' || payment.paymentStatus === 'Paid') {
        return paymentReply({ success: false, message: `Cannot generate a queue for a ${payment.paymentStatus} payment.` }, { status: 400 });
      }

      // Temporary API skip; normal ICICI submission below is preserved.
      if (isIciciQueueApiSkipped()) {
        let data;
        try { data = generateLocalPaymentQueue('balance', payment, user); }
        catch (error) { return paymentReply({ success: false, message: error.message }, { status: error.status || 400 }); }
        recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
        await payment.save();
        paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);
        return paymentReply({ success: true, message: 'Payment queue generated successfully.', data });
      }
      if (payment.bankIntegration?.provider === 'ERP_QUEUE') return paymentReply({ success: false, message: 'This payment already has a generated queue. It will not be submitted again when bank API calling resumes.' }, { status: 409 });
      if (payment.bankIntegration?.provider === 'ICICI_CIB' && iciciPaymentEnvironment(payment) !== getIciciEnvironment()) {
        return paymentReply({ success: false, message: 'This payment belongs to a different ICICI environment.' }, { status: 409 });
      }

      const uniqueId = payment.bankIntegration?.uniqueId || stableIciciUniqueId('balance', payment._id);
      const supplierCode = payment.vendorCode || payment.bankVendorCode;
      const supplier = supplierCode
        ? await Supplier.findOne({ companyId: user.companyId, supplierCode }).select('supplierName bankAccountNumber ifscCode').lean()
        : null;
      const bankPayment = payment.toObject();
      if (!bankPayment.accountNoCredit) bankPayment.accountNoCredit = supplier?.bankAccountNumber || '';
      if (!bankPayment.bankIfsc) bankPayment.bankIfsc = supplier?.ifscCode || '';
      if (!bankPayment.vendorNameDebit) bankPayment.vendorNameDebit = supplier?.supplierName || '';
      let result;
      try {
        result = await submitCibPayment({ kind: 'balance', payment: bankPayment, uniqueId });
      } catch (bankError) {
        if (bankError.code === 'ICICI_PAYMENT_VALIDATION') return paymentReply({ success: false, message: bankError.message, code: bankError.code }, { status: 400 });
        if (/configuration is incomplete|not enabled|restricted to the documented sandbox|must be RTG|OAEP_HASH/i.test(bankError.message)) {
          return paymentReply({ success: false, message: bankError.message, code: 'ICICI_UAT_NOT_CONFIGURED' }, { status: 503 });
        }
        if (bankError.code !== 'ICICI_UNCERTAIN') return paymentReply({ success: false, message: 'Could not prepare the ICICI request. Check the server certificate configuration.' }, { status: 500 });
        payment.bankIntegration = { ...(payment.bankIntegration?.toObject?.() || payment.bankIntegration || {}), provider: 'ICICI_CIB', environment: getIciciEnvironment(), uniqueId, transactionType: bankError.transactionType || '', bankStatus: 'UNCERTAIN', submittedAt: new Date(), lastError: String(bankError.message || 'ICICI response was not received').slice(0, 500) };
        payment.bankIntegration.events = [...(payment.bankIntegration.events || []), { event: 'SUBMISSION_UNCERTAIN', bankStatus: 'UNCERTAIN', message: payment.bankIntegration.lastError, at: new Date() }].slice(-50);
        payment.queueGenerated = true;
        payment.queueDate = new Date();
        payment.paymentStatus = 'Queued';
        recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
        await payment.save();
        paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);
        return paymentReply({ success: false, uncertain: true, message: 'ICICI response was not conclusive. Check bank status before any retry.', data: { uniqueId, bankStatus: 'UNCERTAIN' } }, { status: 502 });
      }
      let bankStatus = !result.accepted && !result.rejected ? 'UNCERTAIN' : normalizeCibStatus(result.status);
      if (bankStatus === 'SUCCESS' && result.transactionType === 'RGS') bankStatus = 'PENDING FOR PROCESSING';
      payment.bankIntegration = { provider: 'ICICI_CIB', environment: getIciciEnvironment(), uniqueId, transactionType: result.transactionType, bankStatus, requestId: result.requestId, utrNumber: result.utr, message: result.message, responseCode: result.responseCode, submittedAt: new Date(), checkedAt: new Date(), lastError: '', events: [...(payment.bankIntegration?.events || []), { event: 'PAYMENT_SUBMITTED', bankStatus, message: result.message, requestId: result.requestId, utrNumber: result.utr, at: new Date() }].slice(-50) };
      payment.queueGenerated = result.accepted || !result.rejected;
      payment.queueDate = payment.queueGenerated ? new Date() : payment.queueDate;
      if (result.utr) payment.transactionId = result.utr;
      payment.paymentStatus = bankStatus === 'SUCCESS' && result.transactionType !== 'RGS' ? 'Completed' : bankStatus === 'FAILURE' ? 'Rejected' : 'Queued';
      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);
      return paymentReply({
        success: result.accepted,
        uncertain: bankStatus === 'UNCERTAIN',
        message: result.message || (bankStatus === 'UNCERTAIN' ? 'ICICI did not return a conclusive status. Check bank status before retrying.' : bankStatus === 'PENDING FOR APPROVAL' ? 'Submitted to ICICI and waiting for authorization in CIB.' : result.accepted ? 'Payment submitted to ICICI.' : 'ICICI did not accept the payment.'),
        data: { _id: payment._id, balancePaymentNo: payment.balancePaymentNo, queueGenerated: payment.queueGenerated, queueDate: payment.queueDate, paymentStatus: payment.paymentStatus, bankStatus, uniqueId, requestId: result.requestId, utrNumber: result.utr }
      }, { status: result.accepted ? 200 : 502 });
    }

    if (action === 'check-status') {
      if (!isIciciInquiryEnabled()) return paymentReply({ success: false, message: 'ICICI status inquiry is disabled for this server.' }, { status: 409 });
      if (payment.bankIntegration?.provider !== 'ICICI_CIB' || !payment.bankIntegration.uniqueId) return paymentReply({ success: false, message: 'No ICICI submission exists for this payment.' }, { status: 409 });
      if (iciciPaymentEnvironment(payment) !== getIciciEnvironment()) return paymentReply({ success: false, message: 'This payment belongs to a different ICICI environment.' }, { status: 409 });
      const data = await checkBankStatus(payment);
      return paymentReply({ success: true, data });
    }

    // Update status only (for general updates)
    if (action === 'update-status') {
      if (payment.bankIntegration?.provider === 'ICICI_CIB') return paymentReply({ success: false, message: 'ICICI transaction status is bank-controlled. Use status inquiry to refresh it.' }, { status: 409 });
      if (body.paymentStatus) {
        payment.paymentStatus = body.paymentStatus;
      }

      if (body.remarks !== undefined) {
        payment.remarks = body.remarks;
      }

      recordPaymentSettlement('balance', payment, user, hasPermission(user, 'approve'));
      await payment.save();
      paymentEmailResult = await maybeSendPaymentConfirmation('balance', payment, user);

      return paymentReply({
        success: true,
        message: `Balance Payment status updated to ${payment.paymentStatus}`,
        data: {
          _id: payment._id,
          balancePaymentNo: payment.balancePaymentNo,
          paymentStatus: payment.paymentStatus,
          remarks: payment.remarks
        }
      }, { status: 200 });
    }

    return paymentReply({
      success: false,
      message: "Invalid action. Allowed: approve, reject, complete, queue, generate-queue, update-status"
    }, { status: 400 });

  } catch (error) {
    console.error("PATCH Error:", error);
    return paymentReply({ success: false, message: error.message }, { status: error.status || 500 });
  }
}

export const GET = withBranchAccess(branchHandlerGET);
export const POST = withBranchAccess(branchHandlerPOST);
export const PUT = withBranchAccess(branchHandlerPUT);
export const DELETE = withBranchAccess(branchHandlerDELETE);
export const PATCH = withBranchAccess(branchHandlerPATCH);
