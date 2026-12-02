"use client";




// // "use client";

// // import { useMemo, useState, useEffect, useRef } from "react";
// // import { useRouter } from "next/navigation";

// // /** =========================
// //  * CONSTANTS
// //  ========================= */
// // const ORDER_TYPES = ["Sales", "STO Order", "Export", "Import"];
// // const HIRED_OWNED_OPTIONS = ["Hired", "Owned"];
// // const UNIT_OPTIONS = ["MT", "KG", "LTR", "TON", "M3", "PCS"];
// // const PKGS_TYPE_OPTIONS = ["Drum", "Boxes", "Bags", "Cartons", "Crates", "Pallets", "Box"];
// // const UOM_OPTIONS = ["KG", "LTR", "TON", "M3", "PCS", "Kgs", "Ltr", "MT"];
// // const PRODUCT_NAME_OPTIONS = [
// //   "CALCIUM NITRATE 20KG", 
// //   "CALCIUM NITRATE 10KG", 
// //   "CALCIUM NITRATE 1KG", 
// //   "Chromite Sand", 
// //   "Bud Builder", 
// //   "Di-Betic Easter", 
// //   "Polysulphate - Premium", 
// //   "YaraVita Stopit 1Ltr",
// //   "CN 25 Kgs"
// // ];
// // const SKU_SIZE_OPTIONS = ["20 Kgs", "10 Kgs", "1 Kgs", "100 Ltr", "200 Kgs", "1 Ltr", "20"];
// // const BOE_INVOICE_OPTIONS = ["As Per Invoice", "As Per Bill Of Entry", "NA"];
// // const LC_STATUS_OPTIONS = ["LC", "Not LC"];

// // function uid() {
// //   return Math.random().toString(36).slice(2, 10);
// // }

// // function num(v) {
// //   const n = Number(v);
// //   return Number.isFinite(n) ? n : 0;
// // }

// // /** =========================
// //  * DEFAULT EMPTY ROWS FOR EACH PACK TYPE
// //  ========================= */
// // function defaultPalletizationRow() {
// //   return {
// //     _id: uid(),
// //     packType: "PALLETIZATION",
// //     noOfPallets: "",
// //     unitPerPallets: "",
// //     totalPkgs: "",
// //     pkgsType: "",
// //     uom: "MT",
// //     skuSize: "",
// //     packWeight: "",
// //     productName: "",
// //     wtLtr: "",
// //     actualWt: "",
// //     chargedWt: "",
// //     wtUom: "MT",
// //   };
// // }

// // function defaultUniformRow() {
// //   return {
// //     _id: uid(),
// //     packType: "UNIFORM - BAGS/BOXES",
// //     totalPkgs: "",
// //     pkgsType: "",
// //     uom: "",
// //     skuSize: "",
// //     packWeight: "",
// //     productName: "",
// //     wtLtr: "",
// //     actualWt: "",
// //     chargedWt: "",
// //     wtUom: "MT",
// //   };
// // }

// // function defaultLooseCargoRow() {
// //   return {
// //     _id: uid(),
// //     packType: "LOOSE - CARGO",
// //     uom: "MT",
// //     productName: "",
// //     actualWt: "",
// //     chargedWt: "",
// //   };
// // }

// // function defaultNonUniformRow() {
// //   return {
// //     _id: uid(),
// //     packType: "NON-UNIFORM - GENERAL CARGO",
// //     nos: "",
// //     productName: "",
// //     uom: "MT",
// //     length: "",
// //     width: "",
// //     height: "",
// //     actualWt: "",
// //     chargedWt: "",
// //   };
// // }

// // export default function CreateConsignmentNote() {
// //   const [loading, setLoading] = useState(false);
// //   const [saving, setSaving] = useState(false);
// //   const [apiError, setApiError] = useState(null);
// //   const [fetchingOrder, setFetchingOrder] = useState(false);
// //   const [isReadOnly, setIsReadOnly] = useState(false);

// //   /** =========================
// //    * ORDER SEARCH STATE
// //    ========================= */
// //   const [showOrderDropdown, setShowOrderDropdown] = useState(false);
// //   const [filteredOrders, setFilteredOrders] = useState([]);
// //   const [allOrders, setAllOrders] = useState([]);
// //   const [ordersLoading, setOrdersLoading] = useState(false);
// //   const orderDropdownRef = useRef(null);

// //   /** =========================
// //    * VEHICLE NEGOTIATION STATE
// //    ========================= */
// //   const [vehicleNegotiationData, setVehicleNegotiationData] = useState(null);
// //   const [fetchingVehicleData, setFetchingVehicleData] = useState(false);

// //   /** =========================
// //    * CUSTOMER DROPDOWN STATES
// //    ========================= */
// //   const [showConsignorDropdown, setShowConsignorDropdown] = useState(false);
// //   const [showConsigneeDropdown, setShowConsigneeDropdown] = useState(false);
// //   const [customers, setCustomers] = useState([]);
// //   const [customersLoading, setCustomersLoading] = useState(false);
// //   const [filteredConsignors, setFilteredConsignors] = useState([]);
// //   const [filteredConsignees, setFilteredConsignees] = useState([]);
// //   const consignorDropdownRef = useRef(null);
// //   const consigneeDropdownRef = useRef(null);

// //   /** =========================
// //    * ADDRESS TITLE DROPDOWN STATES
// //    ========================= */
// //   const [showConsignorAddressDropdown, setShowConsignorAddressDropdown] = useState(false);
// //   const [showConsigneeAddressDropdown, setShowConsigneeAddressDropdown] = useState(false);
// //   const [consignorAddresses, setConsignorAddresses] = useState([]);
// //   const [consigneeAddresses, setConsigneeAddresses] = useState([]);
// //   const consignorAddressRef = useRef(null);
// //   const consigneeAddressRef = useRef(null);

// //   /** =========================
// //    * HEADER STATE
// //    ========================= */
// //   const generateLRNo = () => {
// //     const date = new Date();
// //     const year = date.getFullYear().toString().slice(-2);
// //     const month = (date.getMonth() + 1).toString().padStart(2, '0');
// //     const day = date.getDate().toString().padStart(2, '0');
// //     const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
// //     return `LR-${year}${month}${day}-${random}`;
// //   };

// //   const getCurrentDateFormatted = () => {
// //     const date = new Date();
// //     const day = date.getDate().toString().padStart(2, '0');
// //     const month = (date.getMonth() + 1).toString().padStart(2, '0');
// //     const year = date.getFullYear();
// //     return `${day}.${month}.${year}`;
// //   };

// //   const [header, setHeader] = useState({
// //     orderNo: "",
// //     partyName: "",
// //     orderType: "Sales",
// //     plantCode: "",
// //     plantName: "",
// //     hiredOwned: "Hired",
// //     vendorCode: "",
// //     vendorName: "",
// //     from: "",
// //     fromState: "",
// //     to: "",
// //     taluka: "",
// //     district: "",
// //     state: "",
// //     vehicleNo: "",
// //     partyNo: "",
// //     lrNo: generateLRNo(),
// //     lrDate: getCurrentDateFormatted(),
// //     unit: "MT",
// //     status: "Pending",
// //     lcStatus: "Not LC", // NEW: LC Status field
// //     remarks: "" // NEW: Remarks field
// //   });

// //   /** =========================
// //    * CONSIGNOR/CONSIGNEE STATE
// //    ========================= */
// //   const [consignor, setConsignor] = useState({
// //     name: "",
// //     address: "",
// //     customerId: "",
// //     selectedAddressTitle: ""
// //   });

// //   const [consignee, setConsignee] = useState({
// //     name: "",
// //     address: "",
// //     customerId: "",
// //     selectedAddressTitle: ""
// //   });

// //   /** =========================
// //    * INVOICE/BOE STATE
// //    ========================= */
// //   const [invoice, setInvoice] = useState({
// //     boeInvoice: "As Per Invoice",
// //     boeInvoiceNo: "",
// //     boeInvoiceDate: "",
// //     invoiceValue: "",
// //   });

// //   /** =========================
// //    * E-WAYBILL & CONTAINER STATE
// //    ========================= */
// //   const [ewaybill, setEwaybill] = useState({
// //     ewaybillNo: "",
// //     expiryDate: "",
// //     containerNo: "",
// //   });

// //   /** =========================
// //    * PRODUCT ROWS FOR EACH PACK TYPE
// //    ========================= */
// //   const [palletizationRows, setPalletizationRows] = useState([defaultPalletizationRow()]);
// //   const [uniformRows, setUniformRows] = useState([defaultUniformRow()]);
// //   const [looseCargoRows, setLooseCargoRows] = useState([defaultLooseCargoRow()]);
// //   const [nonUniformRows, setNonUniformRows] = useState([defaultNonUniformRow()]);

// //   /** =========================
// //    * FETCH ORDERS FROM API
// //    ========================= */
// //   const fetchOrders = async () => {
// //     setOrdersLoading(true);
// //     try {
// //       const token = localStorage.getItem('token');
// //       if (!token) {
// //         console.warn('No token found');
// //         setAllOrders([]);
// //         return;
// //       }

// //       const res = await fetch('/api/order-panel?format=table', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       if (!res.ok) {
// //         throw new Error(`API returned ${res.status}`);
// //       }

// //       const data = await res.json();
// //       console.log('Orders API response:', data);

// //       if (data.success && Array.isArray(data.data)) {
// //         setAllOrders(data.data);
// //         setFilteredOrders(data.data);
// //         console.log(`✅ Loaded ${data.data.length} orders`);
// //       } else {
// //         setAllOrders([]);
// //         setFilteredOrders([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching orders:', error);
// //       setAllOrders([]);
// //       setFilteredOrders([]);
// //       setApiError('Failed to load orders: ' + error.message);
// //     } finally {
// //       setOrdersLoading(false);
// //     }
// //   };

// //   /** =========================
// //    * FETCH VEHICLE NEGOTIATION BY ORDER NUMBER
// //    ========================= */
// //   const fetchVehicleNegotiationByOrder = async (orderNo) => {
// //     setFetchingVehicleData(true);
// //     try {
// //       const token = localStorage.getItem('token');
// //       if (!token) {
// //         console.warn('No token found');
// //         return null;
// //       }

// //       const res = await fetch('/api/vehicle-negotiation?format=table', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       if (!res.ok) {
// //         throw new Error(`API returned ${res.status}`);
// //       }

// //       const data = await res.json();
// //       console.log('Vehicle Negotiation API response:', data);

// //       if (data.success && Array.isArray(data.data)) {
// //         const matchingRecord = data.data.find(record => record.order === orderNo);

// //         if (matchingRecord && matchingRecord.vnId) {
// //           const detailRes = await fetch(`/api/vehicle-negotiation?id=${matchingRecord.vnId}`, {
// //             headers: { Authorization: `Bearer ${token}` },
// //           });

// //           const detailData = await detailRes.json();

// //           if (detailData.success && detailData.data) {
// //             console.log('✅ Found vehicle negotiation data:', detailData.data);
// //             setVehicleNegotiationData(detailData.data);
// //             return detailData.data;
// //           }
// //         }
// //       }

// //       setVehicleNegotiationData(null);
// //       return null;
// //     } catch (error) {
// //       console.error('Error fetching vehicle negotiation:', error);
// //       setVehicleNegotiationData(null);
// //       return null;
// //     } finally {
// //       setFetchingVehicleData(false);
// //     }
// //   };

// //   /** =========================
// //    * FETCH CUSTOMERS FROM API
// //    ========================= */
// //   const fetchCustomers = async () => {
// //     setCustomersLoading(true);
// //     try {
// //       const token = localStorage.getItem('token');
// //       if (!token) {
// //         console.warn('No token found');
// //         setCustomers([]);
// //         return;
// //       }

// //       const res = await fetch('/api/customers', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       if (!res.ok) {
// //         throw new Error(`API returned ${res.status}`);
// //       }

// //       const data = await res.json();
// //       console.log('Customers API response:', data);

// //       if (data.success && Array.isArray(data.data)) {
// //         const customersWithAddress = data.data.map(customer => ({
// //           ...customer,
// //           address: customer.address || customer.billingAddress || customer.shippingAddress || customer.customerAddress || ''
// //         }));
// //         setCustomers(customersWithAddress);
// //         setFilteredConsignors(customersWithAddress);
// //         setFilteredConsignees(customersWithAddress);
// //         console.log(`✅ Loaded ${customersWithAddress.length} customers`);
// //       } else {
// //         setCustomers([]);
// //         setFilteredConsignors([]);
// //         setFilteredConsignees([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching customers:', error);
// //       setCustomers([]);
// //       setFilteredConsignors([]);
// //       setFilteredConsignees([]);
// //     } finally {
// //       setCustomersLoading(false);
// //     }
// //   };

// //   /** =========================
// //    * HELPER FUNCTION TO EXTRACT ADDRESSES FROM CUSTOMER
// //    ========================= */
// //   const extractAddressesFromCustomer = (customer) => {
// //     const addresses = [];

// //     if (customer.billingAddresses && Array.isArray(customer.billingAddresses)) {
// //       customer.billingAddresses.forEach((addr, idx) => {
// //         if (addr.address1 || addr.address2 || addr.city) {
// //           const addressText = `${addr.address1 || ''} ${addr.address2 || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pin || ''}`.trim();
// //           if (addressText) {
// //             addresses.push({
// //               title: addr.title || `Billing Address ${idx + 1}`,
// //               address: addressText,
// //               type: 'billing',
// //               gstNumber: addr.gstNumber || ''
// //             });
// //           }
// //         }
// //       });
// //     }

// //     if (customer.shippingAddresses && Array.isArray(customer.shippingAddresses)) {
// //       customer.shippingAddresses.forEach((addr, idx) => {
// //         if (addr.address1 || addr.address2 || addr.city) {
// //           const addressText = `${addr.address1 || ''} ${addr.address2 || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pin || ''}`.trim();
// //           if (addressText) {
// //             addresses.push({
// //               title: addr.title || `Shipping Address ${idx + 1}`,
// //               address: addressText,
// //               type: 'shipping',
// //               gstNumber: addr.gstNumber || ''
// //             });
// //           }
// //         }
// //       });
// //     }

// //     if (addresses.length === 0) {
// //       const oldAddress = customer.address || customer.billingAddress || customer.shippingAddress || customer.customerAddress || '';
// //       if (oldAddress) {
// //         addresses.push({
// //           title: 'Default Address',
// //           address: oldAddress,
// //           type: 'default',
// //           gstNumber: ''
// //         });
// //       }
// //     }

// //     return addresses;
// //   };

// //   /** =========================
// //    * LOAD DATA ON MOUNT
// //    ========================= */
// //   useEffect(() => {
// //     fetchOrders();
// //     fetchCustomers();
// //   }, []);

// //   /** =========================
// //    * ORDER SEARCH HANDLERS
// //    ========================= */
// //   const handleOrderSearch = (query) => {
// //     setHeader(prev => ({ ...prev, orderNo: query }));

// //     if (!allOrders || allOrders.length === 0) {
// //       setFilteredOrders([]);
// //       return;
// //     }

// //     if (query.trim() === "") {
// //       setFilteredOrders(allOrders);
// //     } else {
// //       const filtered = allOrders.filter(order => {
// //         const orderNo = order.orderNo || order.orderPanelNo;
// //         return orderNo?.toLowerCase().includes(query.toLowerCase());
// //       });
// //       setFilteredOrders(filtered);
// //     }
// //   };

// //   const handleSelectOrder = async (order) => {
// //     setFetchingOrder(true);

// //     try {
// //       const token = localStorage.getItem('token');
// //       const orderId = order._id || order.originalOrderId;

// //       let fullOrder = order;

// //       if (orderId) {
// //         const res = await fetch(`/api/order-panel?id=${orderId}`, {
// //           headers: { Authorization: `Bearer ${token}` },
// //         });

// //         const data = await res.json();
// //         if (data.success && data.data) {
// //           fullOrder = data.data;
// //         }
// //       }

// //       console.log('Selected Order Details:', fullOrder);

// //       const orderNo = fullOrder.orderPanelNo || fullOrder.orderNo || order.orderNo || '';
// //       const partyName = fullOrder.partyName || fullOrder.customerName || order.partyName || '';

// //       let plantCode = '';
// //       let plantName = '';

// //       if (fullOrder.plantRows && fullOrder.plantRows.length > 0) {
// //         const firstRow = fullOrder.plantRows[0];
// //         plantCode = firstRow.plantCodeValue || firstRow.plantCode || '';
// //         plantName = firstRow.plantName || '';
// //       }

// //       let fromLocation = fullOrder.from || order.from || '';
// //       let fromState = '';
// //       let toLocation = fullOrder.to || order.to || '';
// //       let taluka = fullOrder.taluka || order.taluka || '';
// //       let district = fullOrder.district || order.district || '';
// //       let state = fullOrder.state || order.state || '';

// //       if (fullOrder.plantRows && fullOrder.plantRows.length > 0) {
// //         const firstRow = fullOrder.plantRows[0];
// //         fromLocation = firstRow.fromName || firstRow.from || fromLocation;
// //         fromState = firstRow.fromState || '';
// //         toLocation = firstRow.toName || firstRow.to || toLocation;
// //         taluka = firstRow.talukaName || firstRow.taluka || taluka;
// //         district = firstRow.districtName || firstRow.district || district;
// //         state = firstRow.stateName || firstRow.state || state;
// //       }

// //       const vehicleData = await fetchVehicleNegotiationByOrder(orderNo);

// //       if (vehicleData && vehicleData.approval) {
// //         console.log('🚛 Applying vehicle negotiation data:', vehicleData.approval);

// //         setHeader(prev => ({
// //           ...prev,
// //           orderNo: orderNo,
// //           partyName: partyName,
// //           plantCode: plantCode,
// //           plantName: plantName,
// //           from: fromLocation,
// //           fromState: fromState,
// //           to: toLocation,
// //           taluka: taluka,
// //           district: district,
// //           state: state,
// //           vendorCode: vehicleData.approval.vendorCode || prev.vendorCode,
// //           vendorName: vehicleData.approval.vendorName || prev.vendorName,
// //           vehicleNo: vehicleData.approval.vehicleNo || prev.vehicleNo,
// //           partyNo: vehicleData.approval.mobile || prev.partyNo,
// //           lcStatus: vehicleData.approval.lcStatus || prev.lcStatus
// //         }));
// //       } else {
// //         setHeader(prev => ({
// //           ...prev,
// //           orderNo: orderNo,
// //           partyName: partyName,
// //           plantCode: plantCode,
// //           plantName: plantName,
// //           from: fromLocation,
// //           fromState: fromState,
// //           to: toLocation,
// //           taluka: taluka,
// //           district: district,
// //           state: state,
// //         }));
// //       }

// //       setConsignor(prev => ({
// //         ...prev,
// //         name: partyName
// //       }));

// //       setIsReadOnly(true);

// //       if (fullOrder.packData) {
// //         if (fullOrder.packData.PALLETIZATION && fullOrder.packData.PALLETIZATION.length > 0) {
// //           const palletRows = fullOrder.packData.PALLETIZATION.map(item => ({
// //             _id: uid(),
// //             packType: "PALLETIZATION",
// //             noOfPallets: item.noOfPallets?.toString() || "",
// //             unitPerPallets: item.unitPerPallets?.toString() || "",
// //             totalPkgs: item.totalPkgs?.toString() || "",
// //             pkgsType: item.pkgsType || "",
// //             uom: item.uom || "MT",
// //             skuSize: item.skuSize || "",
// //             packWeight: item.packWeight?.toString() || "",
// //             productName: item.productName || "",
// //             wtLtr: item.wtLtr?.toString() || "",
// //             actualWt: item.actualWt?.toString() || "",
// //             chargedWt: item.chargedWt?.toString() || "",
// //             wtUom: item.wtUom || "MT",
// //           }));
// //           setPalletizationRows(palletRows);
// //         }

// //         if (fullOrder.packData['UNIFORM - BAGS/BOXES'] && fullOrder.packData['UNIFORM - BAGS/BOXES'].length > 0) {
// //           const uniformRowsData = fullOrder.packData['UNIFORM - BAGS/BOXES'].map(item => ({
// //             _id: uid(),
// //             packType: "UNIFORM - BAGS/BOXES",
// //             totalPkgs: item.totalPkgs?.toString() || "",
// //             pkgsType: item.pkgsType || "",
// //             uom: item.uom || "",
// //             skuSize: item.skuSize || "",
// //             packWeight: item.packWeight?.toString() || "",
// //             productName: item.productName || "",
// //             wtLtr: item.wtLtr?.toString() || "",
// //             actualWt: item.actualWt?.toString() || "",
// //             chargedWt: item.chargedWt?.toString() || "",
// //             wtUom: item.wtUom || "MT",
// //           }));
// //           setUniformRows(uniformRowsData);
// //         }

// //         if (fullOrder.packData['LOOSE - CARGO'] && fullOrder.packData['LOOSE - CARGO'].length > 0) {
// //           const looseRowsData = fullOrder.packData['LOOSE - CARGO'].map(item => ({
// //             _id: uid(),
// //             packType: "LOOSE - CARGO",
// //             uom: item.uom || "MT",
// //             productName: item.productName || "",
// //             actualWt: item.actualWt?.toString() || "",
// //             chargedWt: item.chargedWt?.toString() || "",
// //           }));
// //           setLooseCargoRows(looseRowsData);
// //         }

// //         if (fullOrder.packData['NON-UNIFORM - GENERAL CARGO'] && fullOrder.packData['NON-UNIFORM - GENERAL CARGO'].length > 0) {
// //           const nonUniformRowsData = fullOrder.packData['NON-UNIFORM - GENERAL CARGO'].map(item => ({
// //             _id: uid(),
// //             packType: "NON-UNIFORM - GENERAL CARGO",
// //             nos: item.nos?.toString() || "",
// //             productName: item.productName || "",
// //             uom: item.uom || "MT",
// //             length: item.length?.toString() || "",
// //             width: item.width?.toString() || "",
// //             height: item.height?.toString() || "",
// //             actualWt: item.actualWt?.toString() || "",
// //             chargedWt: item.chargedWt?.toString() || "",
// //           }));
// //           setNonUniformRows(nonUniformRowsData);
// //         }
// //       }

// //       const vehicleInfo = vehicleData?.approval?.vehicleNo ? 
// //         `\n🚛 Vehicle: ${vehicleData.approval.vehicleNo}\n👤 Vendor: ${vehicleData.approval.vendorName || 'N/A'}\n📱 Mobile: ${vehicleData.approval.mobile || 'N/A'}` : '';

// //       alert(`✅ Order ${orderNo} loaded successfully!${vehicleInfo}\nData is now read-only.`);

// //     } catch (error) {
// //       console.error('Error fetching order details:', error);
// //       alert(`❌ Failed to load order details: ${error.message}`);
// //     } finally {
// //       setFetchingOrder(false);
// //       setShowOrderDropdown(false);
// //     }
// //   };

// //   const handleOrderInputFocus = () => {
// //     if (!showOrderDropdown && allOrders && allOrders.length > 0) {
// //       setFilteredOrders(allOrders);
// //       setShowOrderDropdown(true);
// //     } else if (!allOrders || allOrders.length === 0) {
// //       fetchOrders();
// //     }
// //   };

// //   const handleOrderInputBlur = () => {
// //     setTimeout(() => {
// //       if (orderDropdownRef.current && !orderDropdownRef.current.contains(document.activeElement)) {
// //         setShowOrderDropdown(false);
// //       }
// //     }, 200);
// //   };

// //   const router = useRouter();

// //   /** =========================
// //    * CUSTOMER DROPDOWN HANDLERS
// //    ========================= */
// //   const handleConsignorSearch = (query) => {
// //     setConsignor(prev => ({ ...prev, name: query }));

// //     if (!customers || customers.length === 0) {
// //       setFilteredConsignors([]);
// //       return;
// //     }

// //     if (query.trim() === "") {
// //       setFilteredConsignors(customers);
// //     } else {
// //       const filtered = customers.filter(customer =>
// //         customer.customerName?.toLowerCase().includes(query.toLowerCase()) ||
// //         customer.customerCode?.toLowerCase().includes(query.toLowerCase())
// //       );
// //       setFilteredConsignors(filtered);
// //     }
// //   };

// //   const handleSelectConsignor = (customer) => {
// //     const addresses = extractAddressesFromCustomer(customer);

// //     setConsignor({
// //       name: customer.customerName,
// //       address: addresses.length > 0 ? addresses[0].address : '',
// //       customerId: customer._id,
// //       selectedAddressTitle: addresses.length > 0 ? addresses[0].title : ''
// //     });

// //     setConsignorAddresses(addresses);
// //     setShowConsignorDropdown(false);
// //   };

// //   const handleConsignorInputFocus = () => {
// //     if (!showConsignorDropdown) {
// //       if (customers.length === 0) {
// //         fetchCustomers();
// //       } else {
// //         setFilteredConsignors(customers);
// //         setShowConsignorDropdown(true);
// //       }
// //     }
// //   };

// //   const handleConsignorInputBlur = () => {
// //     setTimeout(() => {
// //       if (consignorDropdownRef.current && !consignorDropdownRef.current.contains(document.activeElement)) {
// //         setShowConsignorDropdown(false);
// //       }
// //     }, 200);
// //   };

// //   const handleSelectConsignorAddress = (addressObj) => {
// //     setConsignor(prev => ({
// //       ...prev,
// //       address: addressObj.address,
// //       selectedAddressTitle: addressObj.title
// //     }));
// //     setShowConsignorAddressDropdown(false);
// //   };

// //   const handleConsigneeSearch = (query) => {
// //     setConsignee(prev => ({ ...prev, name: query }));

// //     if (!customers || customers.length === 0) {
// //       setFilteredConsignees([]);
// //       return;
// //     }

// //     if (query.trim() === "") {
// //       setFilteredConsignees(customers);
// //     } else {
// //       const filtered = customers.filter(customer =>
// //         customer.customerName?.toLowerCase().includes(query.toLowerCase()) ||
// //         customer.customerCode?.toLowerCase().includes(query.toLowerCase())
// //       );
// //       setFilteredConsignees(filtered);
// //     }
// //   };

// //   const handleSelectConsignee = (customer) => {
// //     const addresses = extractAddressesFromCustomer(customer);

// //     setConsignee({
// //       name: customer.customerName,
// //       address: addresses.length > 0 ? addresses[0].address : '',
// //       customerId: customer._id,
// //       selectedAddressTitle: addresses.length > 0 ? addresses[0].title : ''
// //     });

// //     setConsigneeAddresses(addresses);
// //     setShowConsigneeDropdown(false);
// //   };

// //   const handleConsigneeInputFocus = () => {
// //     if (!showConsigneeDropdown) {
// //       if (customers.length === 0) {
// //         fetchCustomers();
// //       } else {
// //         setFilteredConsignees(customers);
// //         setShowConsigneeDropdown(true);
// //       }
// //     }
// //   };

// //   const handleConsigneeInputBlur = () => {
// //     setTimeout(() => {
// //       if (consigneeDropdownRef.current && !consigneeDropdownRef.current.contains(document.activeElement)) {
// //         setShowConsigneeDropdown(false);
// //       }
// //     }, 200);
// //   };

// //   const handleSelectConsigneeAddress = (addressObj) => {
// //     setConsignee(prev => ({
// //       ...prev,
// //       address: addressObj.address,
// //       selectedAddressTitle: addressObj.title
// //     }));
// //     setShowConsigneeAddressDropdown(false);
// //   };

// //   /** =========================
// //    * CALCULATED VALUES
// //    ========================= */
// //   const calculateTotalActualWt = () => {
// //     let total = 0;
// //     palletizationRows.forEach(row => total += num(row.actualWt));
// //     uniformRows.forEach(row => total += num(row.actualWt));
// //     looseCargoRows.forEach(row => total += num(row.actualWt));
// //     nonUniformRows.forEach(row => total += num(row.actualWt));
// //     return total;
// //   };

// //   /** =========================
// //    * HANDLE SAVE
// //    ========================= */
// //   const handleSave = async () => {
// //     if (!header.partyName) {
// //       alert("Please enter party name");
// //       return;
// //     }

// //     if (!header.vendorName) {
// //       alert("Please enter vendor name");
// //       return;
// //     }

// //     setSaving(true);

// //     try {
// //       const token = localStorage.getItem('token');
// //       if (!token) {
// //         throw new Error("No authentication token found");
// //       }

// //       const payload = {
// //         header,
// //         consignor,
// //         consignee,
// //         invoice,
// //         ewaybill,
// //         lcStatus: header.lcStatus,
// //         remarks: header.remarks,
// //         packData: {
// //           PALLETIZATION: palletizationRows,
// //           'UNIFORM - BAGS/BOXES': uniformRows,
// //           'LOOSE - CARGO': looseCargoRows,
// //           'NON-UNIFORM - GENERAL CARGO': nonUniformRows
// //         },
// //         totalWeight: calculateTotalActualWt(),
// //         vehicleNegotiationRef: vehicleNegotiationData?._id || null
// //       };

// //       console.log("Saving consignment note:", payload);

// //       const res = await fetch('/api/consignment-note', {
// //         method: 'POST',
// //         headers: {
// //           'Content-Type': 'application/json',
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: JSON.stringify(payload),
// //       });

// //       const contentType = res.headers.get('content-type');
// //       if (!contentType || !contentType.includes('application/json')) {
// //         const text = await res.text();
// //         console.error('Non-JSON response:', text.substring(0, 500));
// //         throw new Error('Server returned an error page. Please check your API endpoint.');
// //       }

// //       const data = await res.json();

// //       if (!res.ok) {
// //         throw new Error(data.message || `Failed to save consignment note: ${res.status}`);
// //       }

// //       alert(`✅ Consignment Note saved successfully!\nLR No: ${data.data?.lrNo || header.lrNo}`);

// //       router.push('/admin/Consignment-Note');

// //     } catch (error) {
// //       console.error('Error saving consignment note:', error);
// //       alert(`❌ Error: ${error.message}`);
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const vehicleSummary = getVehicleSummary();

// //   return (
// //     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
// //       {/* ===== Sticky Top Bar ===== */}
// //       <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
// //         <div className="mx-auto max-w-full px-4 py-3 flex items-center justify-between">
// //           <div>
// //             <div className="flex items-center gap-3">
// //               <button
// //                 onClick={() => router.push('/admin/Consignment-Note')}
// //                 className="text-purple-600 hover:text-purple-800 font-medium text-sm flex items-center gap-1"
// //               >
// //                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
// //                 </svg>
// //                 Back to List
// //               </button>
// //               <div className="text-lg font-extrabold text-slate-900">
// //                 Create Consignment Note (LR)
// //               </div>
// //             </div>
// //             <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
// //               <span>LR No: {header.lrNo}</span>
// //               <span>|</span>
// //               <span>Date: {header.lrDate}</span>
// //               <span>|</span>
// //               <span>Status: {header.status}</span>
// //               <span>|</span>
// //               <span>LC: {header.lcStatus}</span>
// //               {isReadOnly && (
// //                 <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs">
// //                   🔒 Read Only Mode - Data loaded from Order
// //                 </span>
// //               )}
// //               {fetchingOrder && (
// //                 <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs flex items-center">
// //                   <svg className="animate-spin h-3 w-3 mr-1" viewBox="0 0 24 24">
// //                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
// //                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
// //                   </svg>
// //                   Loading order...
// //                 </span>
// //               )}
// //               {apiError && (
// //                 <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-xs">
// //                   ⚠️ {apiError}
// //                 </span>
// //               )}
// //             </div>
// //           </div>

// //           <div className="flex items-center gap-3">
// //             <button
// //               onClick={handleSave}
// //               disabled={saving || fetchingOrder}
// //               className={`rounded-xl px-5 py-2 text-sm font-bold text-white transition ${
// //                 saving || fetchingOrder
// //                   ? 'bg-gray-400 cursor-not-allowed' 
// //                   : 'bg-emerald-600 hover:bg-emerald-700'
// //               }`}
// //             >
// //               {saving ? (
// //                 <span className="flex items-center gap-2">
// //                   <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
// //                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
// //                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
// //                   </svg>
// //                   Saving...
// //                 </span>
// //               ) : 'Save LR'}
// //             </button>
// //           </div>
// //         </div>
// //       </div>

// //       {/* ===== Main Content ===== */}
// //       <div className="mx-auto max-w-full p-4">
// //         {/* ===== Order Selection ===== */}
// //         <Card title="Select Order">
// //           <div className="grid grid-cols-12 gap-4">
// //             <div className="col-span-12 md:col-span-4 relative" ref={orderDropdownRef}>
// //               <label className="text-xs font-bold text-slate-600">Order No *</label>
// //               <div className="relative">
// //                 <input
// //                   type="text"
// //                   value={header.orderNo}
// //                   onChange={(e) => handleOrderSearch(e.target.value)}
// //                   onFocus={handleOrderInputFocus}
// //                   onBlur={handleOrderInputBlur}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 pr-8"
// //                   placeholder="Search order no..."
// //                   readOnly={isReadOnly}
// //                 />
// //                 {ordersLoading && (
// //                   <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
// //                     <svg className="animate-spin h-4 w-4 text-purple-500" viewBox="0 0 24 24">
// //                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
// //                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
// //                     </svg>
// //                   </div>
// //                 )}
// //               </div>
// //               {showOrderDropdown && !isReadOnly && (
// //                 <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //                   {ordersLoading ? (
// //                     <div className="p-3 text-center text-sm text-slate-500">Loading orders...</div>
// //                   ) : filteredOrders.length > 0 ? (
// //                     filteredOrders.map((order, index) => (
// //                       <div
// //                         key={order._id || index}
// //                         onMouseDown={() => handleSelectOrder(order)}
// //                         className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
// //                       >
// //                         <div className="font-medium text-slate-800">
// //                           {order.orderNo || order.orderPanelNo}
// //                         </div>
// //                         <div className="text-xs text-slate-500 mt-1">
// //                           Party: {order.partyName || order.customerName || 'N/A'}
// //                         </div>
// //                         <div className="text-xs text-slate-400">
// //                           From: {order.from || 'N/A'} → To: {order.to || 'N/A'}
// //                         </div>
// //                       </div>
// //                     ))
// //                   ) : (
// //                     <div className="p-3 text-center text-sm text-slate-500">
// //                       {header.orderNo.trim() ? 
// //                         `No orders found for "${header.orderNo}"` : 
// //                         "No orders available. Please create orders first."
// //                       }
// //                     </div>
// //                   )}
// //                 </div>
// //               )}
// //               <div className="text-xs text-slate-400 mt-1">Search and select order to auto-fill details (Read Only after selection)</div>
// //             </div>
// //           </div>
// //         </Card>

// //         {/* ===== Party Information ===== */}
// //         <Card title="Party Information">
// //           <div className="grid grid-cols-12 gap-4">
// //             <div className="col-span-12 md:col-span-3">
// //               <label className="text-xs font-bold text-slate-600">Party Name *</label>
// //               <input
// //                 type="text"
// //                 value={header.partyName}
// //                 onChange={(e) => setHeader({ ...header, partyName: e.target.value })}
// //                 readOnly={isReadOnly}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //                 placeholder="Enter party name"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Order No</label>
// //               <input
// //                 type="text"
// //                 value={header.orderNo}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             {/* LC/Not LC Dropdown */}
// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">LC / Not LC</label>
// //               <select
// //                 value={header.lcStatus}
// //                 onChange={(e) => setHeader({ ...header, lcStatus: e.target.value })}
// //                 disabled={isReadOnly}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //               >
// //                 {LC_STATUS_OPTIONS.map((opt) => (
// //                   <option key={opt} value={opt}>{opt}</option>
// //                 ))}
// //               </select>
// //               <div className="text-xs text-slate-400 mt-1">Letter of Credit status</div>
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Order Type</label>
// //               <select
// //                 value={header.orderType}
// //                 onChange={(e) => setHeader({ ...header, orderType: e.target.value })}
// //                 disabled={isReadOnly}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //               >
// //                 {ORDER_TYPES.map((opt) => (
// //                   <option key={opt} value={opt}>{opt}</option>
// //                 ))}
// //               </select>
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Plant Code</label>
// //               <input
// //                 type="text"
// //                 value={header.plantCode}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-1">
// //               <label className="text-xs font-bold text-slate-600">Hired/Owned</label>
// //               <select
// //                 value={header.hiredOwned}
// //                 onChange={(e) => setHeader({ ...header, hiredOwned: e.target.value })}
// //                 disabled={isReadOnly}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //               >
// //                 {HIRED_OWNED_OPTIONS.map((opt) => (
// //                   <option key={opt} value={opt}>{opt}</option>
// //                 ))}
// //               </select>
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Vendor Code</label>
// //               <input
// //                 type="text"
// //                 value={header.vendorCode}
// //                 onChange={(e) => setHeader({ ...header, vendorCode: e.target.value })}
// //                 readOnly={isReadOnly || !!vehicleNegotiationData}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //                 placeholder="Enter vendor code"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Vendor Name *</label>
// //               <input
// //                 type="text"
// //                 value={header.vendorName}
// //                 onChange={(e) => setHeader({ ...header, vendorName: e.target.value })}
// //                 readOnly={isReadOnly || !!vehicleNegotiationData}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //                 placeholder="Enter vendor name"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">From</label>
// //               <input
// //                 type="text"
// //                 value={header.from}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">To</label>
// //               <input
// //                 type="text"
// //                 value={header.to}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-1">
// //               <label className="text-xs font-bold text-slate-600">Taluka</label>
// //               <input
// //                 type="text"
// //                 value={header.taluka}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-1">
// //               <label className="text-xs font-bold text-slate-600">District</label>
// //               <input
// //                 type="text"
// //                 value={header.district}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-1">
// //               <label className="text-xs font-bold text-slate-600">State</label>
// //               <input
// //                 type="text"
// //                 value={header.state}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Vehicle No</label>
// //               <input
// //                 type="text"
// //                 value={header.vehicleNo}
// //                 onChange={(e) => setHeader({ ...header, vehicleNo: e.target.value })}
// //                 readOnly={isReadOnly || !!vehicleNegotiationData}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //                 placeholder="HR38X8960"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">Party/Mobile No</label>
// //               <input
// //                 type="text"
// //                 value={header.partyNo}
// //                 onChange={(e) => setHeader({ ...header, partyNo: e.target.value })}
// //                 readOnly={isReadOnly || !!vehicleNegotiationData}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //                 placeholder="8182482111"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">LR No</label>
// //               <input
// //                 type="text"
// //                 value={header.lrNo}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-2">
// //               <label className="text-xs font-bold text-slate-600">LR Date</label>
// //               <input
// //                 type="text"
// //                 value={header.lrDate}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //               />
// //             </div>

// //             <div className="col-span-12 md:col-span-1">
// //               <label className="text-xs font-bold text-slate-600">Unit</label>
// //               <select
// //                 value={header.unit}
// //                 onChange={(e) => setHeader({ ...header, unit: e.target.value })}
// //                 disabled={isReadOnly}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //               >
// //                 {UNIT_OPTIONS.map((opt) => (
// //                   <option key={opt} value={opt}>{opt}</option>
// //                 ))}
// //               </select>
// //             </div>

// //             <div className="col-span-12 md:col-span-1">
// //               <label className="text-xs font-bold text-slate-600">Status</label>
// //               <input
// //                 type="text"
// //                 value={header.status}
// //                 readOnly
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-yellow-50 px-3 py-2 text-sm font-medium text-yellow-800 outline-none cursor-not-allowed"
// //               />
// //             </div>
// //           </div>
// //         </Card>

// //         {/* ===== BOE / Invoice Information ===== */}
// //         <div className="mt-4">
// //           <Card title="BOE / Invoice Details">
// //             <div className="grid grid-cols-12 gap-4">
// //               <div className="col-span-12 md:col-span-3">
// //                 <label className="text-xs font-bold text-slate-600">BOE / INV</label>
// //                 <select
// //                   value={invoice.boeInvoice}
// //                   onChange={(e) => setInvoice({ ...invoice, boeInvoice: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                 >
// //                   {BOE_INVOICE_OPTIONS.map((opt) => (
// //                     <option key={opt} value={opt}>{opt}</option>
// //                   ))}
// //                 </select>
// //               </div>

// //               <div className="col-span-12 md:col-span-3">
// //                 <label className="text-xs font-bold text-slate-600">BOE / Invoice No</label>
// //                 <input
// //                   type="text"
// //                   value={invoice.boeInvoiceNo}
// //                   onChange={(e) => setInvoice({ ...invoice, boeInvoiceNo: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                   placeholder="DC20004623"
// //                 />
// //               </div>

// //               <div className="col-span-12 md:col-span-3">
// //                 <label className="text-xs font-bold text-slate-600">BOE / Invoice Date</label>
// //                 <input
// //                   type="text"
// //                   value={invoice.boeInvoiceDate}
// //                   onChange={(e) => setInvoice({ ...invoice, boeInvoiceDate: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                   placeholder="DD.MM.YYYY"
// //                 />
// //               </div>

// //               <div className="col-span-12 md:col-span-3">
// //                 <label className="text-xs font-bold text-slate-600">Invoice Value</label>
// //                 <input
// //                   type="text"
// //                   value={invoice.invoiceValue}
// //                   onChange={(e) => setInvoice({ ...invoice, invoiceValue: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                   placeholder="1589233"
// //                 />
// //               </div>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* ===== E-waybill & Container ===== */}
// //         <div className="mt-4">
// //           <Card title="E-waybill & Container Details">
// //             <div className="grid grid-cols-12 gap-4">
// //               <div className="col-span-12 md:col-span-4">
// //                 <label className="text-xs font-bold text-slate-600">E-waybill No</label>
// //                 <input
// //                   type="text"
// //                   value={ewaybill.ewaybillNo}
// //                   onChange={(e) => setEwaybill({ ...ewaybill, ewaybillNo: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                   placeholder="5641 3563 6264"
// //                 />
// //               </div>

// //               <div className="col-span-12 md:col-span-4">
// //                 <label className="text-xs font-bold text-slate-600">Expiry Date</label>
// //                 <input
// //                   type="text"
// //                   value={ewaybill.expiryDate}
// //                   onChange={(e) => setEwaybill({ ...ewaybill, expiryDate: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                   placeholder="DD.MM.YYYY"
// //                 />
// //               </div>

// //               <div className="col-span-12 md:col-span-4">
// //                 <label className="text-xs font-bold text-slate-600">Container No</label>
// //                 <input
// //                   type="text"
// //                   value={ewaybill.containerNo}
// //                   onChange={(e) => setEwaybill({ ...ewaybill, containerNo: e.target.value })}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                   placeholder="TEU8753185M"
// //                 />
// //               </div>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* ===== Consignor & Consignee ===== */}
// //         <div className="mt-4">
// //           <div className="grid grid-cols-12 gap-4">
// //             <div className="col-span-12 md:col-span-6">
// //               <Card title="Consignor (Sender)">
// //                 <div className="space-y-3">
// //                   <div className="relative" ref={consignorDropdownRef}>
// //                     <label className="text-xs font-bold text-slate-600">Consignor Name *</label>
// //                     <div className="flex gap-2">
// //                       <div className="flex-1 relative">
// //                         <input
// //                           type="text"
// //                           value={consignor.name}
// //                           onChange={(e) => handleConsignorSearch(e.target.value)}
// //                           onFocus={handleConsignorInputFocus}
// //                           onBlur={handleConsignorInputBlur}
// //                           className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                           placeholder="Search customer by name..."
// //                           autoComplete="off"
// //                         />
// //                         {showConsignorDropdown && (
// //                           <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //                             {customersLoading ? (
// //                               <div className="p-3 text-center text-sm text-slate-500">
// //                                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500 mx-auto"></div>
// //                                 <p className="mt-1">Loading customers...</p>
// //                               </div>
// //                             ) : filteredConsignors.length > 0 ? (
// //                               filteredConsignors.map((customer) => {
// //                                 const addresses = extractAddressesFromCustomer(customer);
// //                                 const addressCount = addresses.length;

// //                                 return (
// //                                   <div
// //                                     key={customer._id}
// //                                     onMouseDown={() => handleSelectConsignor(customer)}
// //                                     className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
// //                                   >
// //                                     <div className="font-medium text-slate-800">{customer.customerName}</div>
// //                                     <div className="text-xs text-slate-500 mt-1">
// //                                       Code: {customer.customerCode}
// //                                       {customer.contactPersonName && ` • Contact: ${customer.contactPersonName}`}
// //                                       {addressCount > 0 && ` • ${addressCount} address(es)`}
// //                                     </div>
// //                                   </div>
// //                                 );
// //                               })
// //                             ) : (
// //                               <div className="p-3 text-center text-sm text-slate-500">
// //                                 {consignor.name.trim() ? 
// //                                   `No customers found for "${consignor.name}"` : 
// //                                   "No customers available"
// //                                 }
// //                               </div>
// //                             )}
// //                           </div>
// //                         )}
// //                       </div>
// //                     </div>
// //                   </div>

// //                   <div className="relative" ref={consignorAddressRef}>
// //                     <label className="text-xs font-bold text-slate-600">Select Address Title</label>
// //                     <div className="relative">
// //                       <input
// //                         type="text"
// //                         value={consignor.selectedAddressTitle}
// //                         onFocus={() => {
// //                           if (consignor.customerId && consignorAddresses.length > 0) {
// //                             setShowConsignorAddressDropdown(true);
// //                           }
// //                         }}
// //                         onBlur={handleConsignorInputBlur}
// //                         readOnly
// //                         className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-50 px-3 py-2 text-sm outline-none cursor-pointer"
// //                         placeholder={consignorAddresses.length > 0 ? "Select an address..." : "No addresses available"}
// //                       />
// //                       {showConsignorAddressDropdown && consignorAddresses.length > 0 && (
// //                         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //                           {consignorAddresses.map((addr, idx) => (
// //                             <div
// //                               key={idx}
// //                               onMouseDown={() => handleSelectConsignorAddress(addr)}
// //                               className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0"
// //                             >
// //                               <div className="font-medium text-slate-800">{addr.title}</div>
// //                               <div className="text-xs text-slate-500 mt-1">{addr.address.substring(0, 100)}...</div>
// //                               {addr.gstNumber && (
// //                                 <div className="text-xs text-slate-400 mt-0.5">GST: {addr.gstNumber}</div>
// //                               )}
// //                             </div>
// //                           ))}
// //                         </div>
// //                       )}
// //                     </div>
// //                   </div>

// //                   <div>
// //                     <label className="text-xs font-bold text-slate-600">Consignor Address</label>
// //                     <textarea
// //                       value={consignor.address}
// //                       onChange={(e) => setConsignor({ ...consignor, address: e.target.value })}
// //                       rows={4}
// //                       className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                       placeholder="Enter complete address"
// //                     />
// //                     {consignor.address && consignor.customerId && (
// //                       <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
// //                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
// //                         </svg>
// //                         Address auto-filled from selected customer
// //                       </div>
// //                     )}
// //                   </div>
// //                 </div>
// //               </Card>
// //             </div>

// //             <div className="col-span-12 md:col-span-6">
// //               <Card title="Consignee (Receiver)">
// //                 <div className="space-y-3">
// //                   <div className="relative" ref={consigneeDropdownRef}>
// //                     <label className="text-xs font-bold text-slate-600">Consignee Name *</label>
// //                     <div className="flex gap-2">
// //                       <div className="flex-1 relative">
// //                         <input
// //                           type="text"
// //                           value={consignee.name}
// //                           onChange={(e) => handleConsigneeSearch(e.target.value)}
// //                           onFocus={handleConsigneeInputFocus}
// //                           onBlur={handleConsigneeInputBlur}
// //                           className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                           placeholder="Search customer by name..."
// //                           autoComplete="off"
// //                         />
// //                         {showConsigneeDropdown && (
// //                           <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //                             {customersLoading ? (
// //                               <div className="p-3 text-center text-sm text-slate-500">
// //                                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500 mx-auto"></div>
// //                                 <p className="mt-1">Loading customers...</p>
// //                               </div>
// //                             ) : filteredConsignees.length > 0 ? (
// //                               filteredConsignees.map((customer) => {
// //                                 const addresses = extractAddressesFromCustomer(customer);
// //                                 const addressCount = addresses.length;

// //                                 return (
// //                                   <div
// //                                     key={customer._id}
// //                                     onMouseDown={() => handleSelectConsignee(customer)}
// //                                     className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
// //                                   >
// //                                     <div className="font-medium text-slate-800">{customer.customerName}</div>
// //                                     <div className="text-xs text-slate-500 mt-1">
// //                                       Code: {customer.customerCode}
// //                                       {customer.contactPersonName && ` • Contact: ${customer.contactPersonName}`}
// //                                       {addressCount > 0 && ` • ${addressCount} address(es)`}
// //                                     </div>
// //                                   </div>
// //                                 );
// //                               })
// //                             ) : (
// //                               <div className="p-3 text-center text-sm text-slate-500">
// //                                 {consignee.name.trim() ? 
// //                                   `No customers found for "${consignee.name}"` : 
// //                                   "No customers available"
// //                                 }
// //                               </div>
// //                             )}
// //                           </div>
// //                         )}
// //                       </div>
// //                     </div>
// //                   </div>

// //                   <div className="relative" ref={consigneeAddressRef}>
// //                     <label className="text-xs font-bold text-slate-600">Select Address Title</label>
// //                     <div className="relative">
// //                       <input
// //                         type="text"
// //                         value={consignee.selectedAddressTitle}
// //                         onFocus={() => {
// //                           if (consignee.customerId && consigneeAddresses.length > 0) {
// //                             setShowConsigneeAddressDropdown(true);
// //                           }
// //                         }}
// //                         onBlur={handleConsignorInputBlur}
// //                         readOnly
// //                         className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-50 px-3 py-2 text-sm outline-none cursor-pointer"
// //                         placeholder={consigneeAddresses.length > 0 ? "Select an address..." : "No addresses available"}
// //                       />
// //                       {showConsigneeAddressDropdown && consigneeAddresses.length > 0 && (
// //                         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //                           {consigneeAddresses.map((addr, idx) => (
// //                             <div
// //                               key={idx}
// //                               onMouseDown={() => handleSelectConsigneeAddress(addr)}
// //                               className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0"
// //                             >
// //                               <div className="font-medium text-slate-800">{addr.title}</div>
// //                               <div className="text-xs text-slate-500 mt-1">{addr.address.substring(0, 100)}...</div>
// //                               {addr.gstNumber && (
// //                                 <div className="text-xs text-slate-400 mt-0.5">GST: {addr.gstNumber}</div>
// //                               )}
// //                             </div>
// //                           ))}
// //                         </div>
// //                       )}
// //                     </div>
// //                   </div>

// //                   <div>
// //                     <label className="text-xs font-bold text-slate-600">Consignee Address</label>
// //                     <textarea
// //                       value={consignee.address}
// //                       onChange={(e) => setConsignee({ ...consignee, address: e.target.value })}
// //                       rows={4}
// //                       className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
// //                       placeholder="Enter complete address"
// //                     />
// //                     {consignee.address && consignee.customerId && (
// //                       <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
// //                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
// //                         </svg>
// //                         Address auto-filled from selected customer
// //                       </div>
// //                     )}
// //                   </div>
// //                 </div>
// //               </Card>
// //             </div>
// //           </div>
// //         </div>

// //         {/* ===== Product Details - All 4 Pack Types ===== */}

// //         {/* PALLETIZATION Section */}
// //         <div className="mt-4">
// //           <Card title="Palletization">
// //             <div className="overflow-auto rounded-xl border border-yellow-300">
// //               <table className="min-w-full w-full text-sm">
// //                 <thead className="sticky top-0 bg-yellow-400">
// //                   <tr>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">NO OF PALLETS</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UNIT PER PALLETS</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">TOTAL PKGS</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PKG TYPE</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">SKU - SIZE</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PACK - WEIGHT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT (LTR)</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT UOM</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {palletizationRows.map((row) => (
// //                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.noOfPallets} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.unitPerPallets} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.totalPkgs} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.pkgsType} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.skuSize} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.packWeight} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtLtr} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtUom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* UNIFORM - BAGS/BOXES Section */}
// //         <div className="mt-4">
// //           <Card title="Uniform - Bags/Boxes">
// //             <div className="overflow-auto rounded-xl border border-yellow-300">
// //               <table className="min-w-full w-full text-sm">
// //                 <thead className="sticky top-0 bg-yellow-400">
// //                   <tr>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">TOTAL PKGS</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PKG TYPE</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">SKU - SIZE</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PACK - WEIGHT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT (LTR)</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT UOM</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {uniformRows.map((row) => (
// //                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.totalPkgs} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.pkgsType} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.skuSize} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.packWeight} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtLtr} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtUom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* LOOSE - CARGO Section */}
// //         <div className="mt-4">
// //           <Card title="Loose - Cargo">
// //             <div className="overflow-auto rounded-xl border border-yellow-300">
// //               <table className="min-w-full w-full text-sm">
// //                 <thead className="sticky top-0 bg-yellow-400">
// //                   <tr>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {looseCargoRows.map((row) => (
// //                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* NON-UNIFORM - GENERAL CARGO Section */}
// //         <div className="mt-4">
// //           <Card title="Non-uniform - General Cargo">
// //             <div className="overflow-auto rounded-xl border border-yellow-300">
// //               <table className="min-w-full w-full text-sm">
// //                 <thead className="sticky top-0 bg-yellow-400">
// //                   <tr>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">NOS</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">LENGTH</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WIDTH</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">HEIGHT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
// //                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {nonUniformRows.map((row) => (
// //                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.nos} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.length} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.width} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.height} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* ===== Summary Card ===== */}
// //         <div className="mt-4">
// //           <Card title="Summary">
// //             <div className="grid grid-cols-12 gap-4">
// //               <div className="col-span-12 md:col-span-3">
// //                 <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
// //                   <h3 className="text-sm font-bold text-slate-800 mb-3">Order Summary</h3>
// //                   <div className="space-y-2">
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Order No:</span>
// //                       <span className="font-bold text-blue-800">{header.orderNo || 'N/A'}</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Party Name:</span>
// //                       <span className="font-bold text-blue-800">{header.partyName || 'N/A'}</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">LC Status:</span>
// //                       <span className={`font-bold ${header.lcStatus === 'LC' ? 'text-green-600' : 'text-orange-600'}`}>
// //                         {header.lcStatus || 'N/A'}
// //                       </span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">From - To:</span>
// //                       <span className="font-bold text-blue-800">{header.from || 'N/A'} → {header.to || 'N/A'}</span>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>

// //               <div className="col-span-12 md:col-span-3">
// //                 <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200">
// //                   <h3 className="text-sm font-bold text-slate-800 mb-3">Vehicle Summary</h3>
// //                   <div className="space-y-2">
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Vehicle No:</span>
// //                       <span className={`font-bold ${header.vehicleNo && header.vehicleNo !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
// //                         {header.vehicleNo || 'N/A'}
// //                       </span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Vendor:</span>
// //                       <span className={`font-bold ${header.vendorName && header.vendorName !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
// //                         {header.vendorName || 'N/A'}
// //                       </span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Mobile No:</span>
// //                       <span className={`font-bold ${header.partyNo && header.partyNo !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
// //                         {header.partyNo || 'N/A'}
// //                       </span>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>

// //               <div className="col-span-12 md:col-span-3">
// //                 <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
// //                   <h3 className="text-sm font-bold text-slate-800 mb-3">Weight Summary</h3>
// //                   <div className="space-y-2">
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Total Weight:</span>
// //                       <span className="text-xl font-bold text-purple-800">{calculateTotalActualWt().toFixed(2)} {header.unit}</span>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>

// //               <div className="col-span-12 md:col-span-3">
// //                 <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
// //                   <h3 className="text-sm font-bold text-slate-800 mb-3">Status</h3>
// //                   <div className="space-y-2">
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">LR No:</span>
// //                       <span className="font-bold text-green-800">{header.lrNo}</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Date:</span>
// //                       <span className="font-bold text-green-800">{header.lrDate}</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-sm text-slate-600">Status:</span>
// //                       <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${
// //                         header.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
// //                         header.status === 'Approved' ? 'bg-green-100 text-green-800' :
// //                         header.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
// //                         'bg-red-100 text-red-800'
// //                       }`}>
// //                         {header.status}
// //                       </span>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>
// //             </div>
// //           </Card>
// //         </div>

// //         {/* ===== Remarks Section ===== */}
// //         <div className="mt-4">
// //           <Card title="Remarks">
// //             <div className="grid grid-cols-12 gap-4">
// //               <div className="col-span-12">
// //                 <label className="text-xs font-bold text-slate-600">Remarks / Notes</label>
// //                 <textarea
// //                   value={header.remarks}
// //                   onChange={(e) => setHeader({ ...header, remarks: e.target.value })}
// //                   readOnly={isReadOnly}
// //                   rows={3}
// //                   className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
// //                   placeholder="Enter any additional remarks or notes..."
// //                 />
// //                 <div className="text-xs text-slate-400 mt-1">Optional: Add any special instructions or notes</div>
// //               </div>
// //             </div>
// //           </Card>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // /** =========================
// //  * REUSABLE COMPONENTS
// //  ========================= */

// // function Card({ title, right, children }) {
// //   return (
// //     <div className="rounded-2xl border border-slate-200 bg-white shadow-sm mb-4">
// //       <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
// //         <div className="text-sm font-extrabold text-slate-900">{title}</div>
// //         {right || null}
// //       </div>
// //       <div className="p-4">{children}</div>
// //     </div>
// //   );
// // }

// "use client";

// import { useMemo, useState, useEffect, useRef } from "react";
// import { useRouter } from "next/navigation";

// /** =========================
//  * CONSTANTS
//  ========================= */
// const ORDER_TYPES = ["Sales", "STO Order", "Export", "Import"];
// const HIRED_OWNED_OPTIONS = ["Hired", "Owned"];
// const UNIT_OPTIONS = ["MT", "KG", "LTR", "TON", "M3", "PCS"];
// const PKGS_TYPE_OPTIONS = ["Drum", "Boxes", "Bags", "Cartons", "Crates", "Pallets", "Box"];
// const UOM_OPTIONS = ["KG", "LTR", "TON", "M3", "PCS", "Kgs", "Ltr", "MT"];
// const PRODUCT_NAME_OPTIONS = [
//   "CALCIUM NITRATE 20KG", 
//   "CALCIUM NITRATE 10KG", 
//   "CALCIUM NITRATE 1KG", 
//   "Chromite Sand", 
//   "Bud Builder", 
//   "Di-Betic Easter", 
//   "Polysulphate - Premium", 
//   "YaraVita Stopit 1Ltr",
//   "CN 25 Kgs"
// ];
// const SKU_SIZE_OPTIONS = ["20 Kgs", "10 Kgs", "1 Kgs", "100 Ltr", "200 Kgs", "1 Ltr", "20"];
// const BOE_INVOICE_OPTIONS = ["As Per Invoice", "As Per Bill Of Entry", "NA"];
// const LC_STATUS_OPTIONS = ["LC", "Not LC"];
// const LR_TYPE_OPTIONS = ["Export", "Import", "Normal"];
// const VEHICLE_REACH_OPTIONS = ["Reach", "Not Reach"];
// const VERIFICATION_OPTIONS = ["Verified", "Not Verified"];

// function uid() {
//   return Math.random().toString(36).slice(2, 10);
// }

// function num(v) {
//   const n = Number(v);
//   return Number.isFinite(n) ? n : 0;
// }

// /** =========================
//  * DEFAULT EMPTY ROWS FOR EACH PACK TYPE
//  ========================= */
// function defaultPalletizationRow() {
//   return {
//     _id: uid(),
//     packType: "PALLETIZATION",
//     noOfPallets: "",
//     unitPerPallets: "",
//     totalPkgs: "",
//     pkgsType: "",
//     uom: "MT",
//     skuSize: "",
//     packWeight: "",
//     productName: "",
//     wtLtr: "",
//     actualWt: "",
//     chargedWt: "",
//     wtUom: "MT",
//   };
// }

// function defaultUniformRow() {
//   return {
//     _id: uid(),
//     packType: "UNIFORM - BAGS/BOXES",
//     totalPkgs: "",
//     pkgsType: "",
//     uom: "",
//     skuSize: "",
//     packWeight: "",
//     productName: "",
//     wtLtr: "",
//     actualWt: "",
//     chargedWt: "",
//     wtUom: "MT",
//   };
// }

// function defaultLooseCargoRow() {
//   return {
//     _id: uid(),
//     packType: "LOOSE - CARGO",
//     uom: "MT",
//     productName: "",
//     actualWt: "",
//     chargedWt: "",
//   };
// }

// function defaultNonUniformRow() {
//   return {
//     _id: uid(),
//     packType: "NON-UNIFORM - GENERAL CARGO",
//     nos: "",
//     productName: "",
//     uom: "MT",
//     length: "",
//     width: "",
//     height: "",
//     actualWt: "",
//     chargedWt: "",
//   };
// }

// export default function CreateConsignmentNote() {
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [apiError, setApiError] = useState(null);
//   const [fetchingOrder, setFetchingOrder] = useState(false);
//   const [isReadOnly, setIsReadOnly] = useState(false);

//   /** =========================
//    * ORDER SEARCH STATE
//    ========================= */
//   const [showOrderDropdown, setShowOrderDropdown] = useState(false);
//   const [filteredOrders, setFilteredOrders] = useState([]);
//   const [allOrders, setAllOrders] = useState([]);
//   const [ordersLoading, setOrdersLoading] = useState(false);
//   const orderDropdownRef = useRef(null);

//   /** =========================
//    * VEHICLE NEGOTIATION STATE
//    ========================= */
//   const [vehicleNegotiationData, setVehicleNegotiationData] = useState(null);
//   const [fetchingVehicleData, setFetchingVehicleData] = useState(false);

//   /** =========================
//    * CUSTOMER DROPDOWN STATES
//    ========================= */
//   const [showConsignorDropdown, setShowConsignorDropdown] = useState(false);
//   const [showConsigneeDropdown, setShowConsigneeDropdown] = useState(false);
//   const [customers, setCustomers] = useState([]);
//   const [customersLoading, setCustomersLoading] = useState(false);
//   const [filteredConsignors, setFilteredConsignors] = useState([]);
//   const [filteredConsignees, setFilteredConsignees] = useState([]);
//   const consignorDropdownRef = useRef(null);
//   const consigneeDropdownRef = useRef(null);

//   /** =========================
//    * ADDRESS TITLE DROPDOWN STATES
//    ========================= */
//   const [showConsignorAddressDropdown, setShowConsignorAddressDropdown] = useState(false);
//   const [showConsigneeAddressDropdown, setShowConsigneeAddressDropdown] = useState(false);
//   const [consignorAddresses, setConsignorAddresses] = useState([]);
//   const [consigneeAddresses, setConsigneeAddresses] = useState([]);
//   const consignorAddressRef = useRef(null);
//   const consigneeAddressRef = useRef(null);

//   /** =========================
//    * HEADER STATE
//    ========================= */
//   const generateLRNo = () => {
//     const date = new Date();
//     const year = date.getFullYear().toString().slice(-2);
//     const month = (date.getMonth() + 1).toString().padStart(2, '0');
//     const day = date.getDate().toString().padStart(2, '0');
//     const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
//     return `LR-${year}${month}${day}-${random}`;
//   };

//   const getCurrentDateFormatted = () => {
//     const date = new Date();
//     const day = date.getDate().toString().padStart(2, '0');
//     const month = (date.getMonth() + 1).toString().padStart(2, '0');
//     const year = date.getFullYear();
//     return `${day}.${month}.${year}`;
//   };

//   const [header, setHeader] = useState({
//     orderNo: "",
//     partyName: "",
//     orderType: "Sales",
//     plantCode: "",
//     plantName: "",
//     hiredOwned: "Hired",
//     vendorCode: "",
//     vendorName: "",
//     from: "",
//     fromState: "",
//     to: "",
//     taluka: "",
//     district: "",
//     state: "",
//     vehicleNo: "",
//     partyNo: "",
//     lrNo: generateLRNo(),
//     lrDate: getCurrentDateFormatted(),
//     unit: "MT",
//     status: "Pending",
//     lcStatus: "Not LC",
//     lrType: "Normal",
//     vehicleReach: "Not Reach",
//     verification: "Not Verified",
//     vehicleUnloadedDate: "",
//     remarks: ""
//   });

//   /** =========================
//    * CONSIGNOR/CONSIGNEE STATE
//    ========================= */
//   const [consignor, setConsignor] = useState({
//     name: "",
//     address: "",
//     customerId: "",
//     selectedAddressTitle: ""
//   });

//   const [consignee, setConsignee] = useState({
//     name: "",
//     address: "",
//     customerId: "",
//     selectedAddressTitle: ""
//   });

//   /** =========================
//    * INVOICE/BOE STATE
//    ========================= */
//   const [invoice, setInvoice] = useState({
//     boeInvoice: "As Per Invoice",
//     boeInvoiceNo: "",
//     boeInvoiceDate: "",
//     invoiceValue: "",
//   });

//   /** =========================
//    * E-WAYBILL & CONTAINER STATE
//    ========================= */
//   const [ewaybill, setEwaybill] = useState({
//     ewaybillNo: "",
//     expiryDate: "",
//     containerNo: "",
//   });

//   /** =========================
//    * PRODUCT ROWS FOR EACH PACK TYPE
//    ========================= */
//   const [palletizationRows, setPalletizationRows] = useState([defaultPalletizationRow()]);
//   const [uniformRows, setUniformRows] = useState([defaultUniformRow()]);
//   const [looseCargoRows, setLooseCargoRows] = useState([defaultLooseCargoRow()]);
//   const [nonUniformRows, setNonUniformRows] = useState([defaultNonUniformRow()]);

//   /** =========================
//    * FETCH ORDERS FROM API
//    ========================= */
//   const fetchOrders = async () => {
//     setOrdersLoading(true);
//     try {
//       const token = localStorage.getItem('token');
//       if (!token) {
//         console.warn('No token found');
//         setAllOrders([]);
//         return;
//       }

//       const res = await fetch('/api/order-panel?format=table', {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (!res.ok) {
//         throw new Error(`API returned ${res.status}`);
//       }

//       const data = await res.json();
//       console.log('Orders API response:', data);

//       if (data.success && Array.isArray(data.data)) {
//         setAllOrders(data.data);
//         setFilteredOrders(data.data);
//         console.log(`✅ Loaded ${data.data.length} orders`);
//       } else {
//         setAllOrders([]);
//         setFilteredOrders([]);
//       }
//     } catch (error) {
//       console.error('Error fetching orders:', error);
//       setAllOrders([]);
//       setFilteredOrders([]);
//       setApiError('Failed to load orders: ' + error.message);
//     } finally {
//       setOrdersLoading(false);
//     }
//   };

//   /** =========================
//    * FETCH VEHICLE NEGOTIATION BY ORDER NUMBER
//    ========================= */
//   const fetchVehicleNegotiationByOrder = async (orderNo) => {
//     setFetchingVehicleData(true);
//     try {
//       const token = localStorage.getItem('token');
//       if (!token) {
//         console.warn('No token found');
//         return null;
//       }

//       const res = await fetch('/api/vehicle-negotiation?format=table', {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (!res.ok) {
//         throw new Error(`API returned ${res.status}`);
//       }

//       const data = await res.json();
//       console.log('Vehicle Negotiation API response:', data);

//       if (data.success && Array.isArray(data.data)) {
//         const matchingRecord = data.data.find(record => record.order === orderNo);

//         if (matchingRecord && matchingRecord.vnId) {
//           const detailRes = await fetch(`/api/vehicle-negotiation?id=${matchingRecord.vnId}`, {
//             headers: { Authorization: `Bearer ${token}` },
//           });

//           const detailData = await detailRes.json();

//           if (detailData.success && detailData.data) {
//             console.log('✅ Found vehicle negotiation data:', detailData.data);
//             setVehicleNegotiationData(detailData.data);
//             return detailData.data;
//           }
//         }
//       }

//       setVehicleNegotiationData(null);
//       return null;
//     } catch (error) {
//       console.error('Error fetching vehicle negotiation:', error);
//       setVehicleNegotiationData(null);
//       return null;
//     } finally {
//       setFetchingVehicleData(false);
//     }
//   };

//   /** =========================
//    * FETCH CUSTOMERS FROM API
//    ========================= */
//   const fetchCustomers = async () => {
//     setCustomersLoading(true);
//     try {
//       const token = localStorage.getItem('token');
//       if (!token) {
//         console.warn('No token found');
//         setCustomers([]);
//         return;
//       }

//       const res = await fetch('/api/customers', {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (!res.ok) {
//         throw new Error(`API returned ${res.status}`);
//       }

//       const data = await res.json();
//       console.log('Customers API response:', data);

//       if (data.success && Array.isArray(data.data)) {
//         const customersWithAddress = data.data.map(customer => ({
//           ...customer,
//           address: customer.address || customer.billingAddress || customer.shippingAddress || customer.customerAddress || ''
//         }));
//         setCustomers(customersWithAddress);
//         setFilteredConsignors(customersWithAddress);
//         setFilteredConsignees(customersWithAddress);
//         console.log(`✅ Loaded ${customersWithAddress.length} customers`);
//       } else {
//         setCustomers([]);
//         setFilteredConsignors([]);
//         setFilteredConsignees([]);
//       }
//     } catch (error) {
//       console.error('Error fetching customers:', error);
//       setCustomers([]);
//       setFilteredConsignors([]);
//       setFilteredConsignees([]);
//     } finally {
//       setCustomersLoading(false);
//     }
//   };

//   /** =========================
//    * HELPER FUNCTION TO EXTRACT ADDRESSES FROM CUSTOMER
//    ========================= */
//   const extractAddressesFromCustomer = (customer) => {
//     const addresses = [];

//     if (customer.billingAddresses && Array.isArray(customer.billingAddresses)) {
//       customer.billingAddresses.forEach((addr, idx) => {
//         if (addr.address1 || addr.address2 || addr.city) {
//           const addressText = `${addr.address1 || ''} ${addr.address2 || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pin || ''}`.trim();
//           if (addressText) {
//             addresses.push({
//               title: addr.title || `Billing Address ${idx + 1}`,
//               address: addressText,
//               type: 'billing',
//               gstNumber: addr.gstNumber || ''
//             });
//           }
//         }
//       });
//     }

//     if (customer.shippingAddresses && Array.isArray(customer.shippingAddresses)) {
//       customer.shippingAddresses.forEach((addr, idx) => {
//         if (addr.address1 || addr.address2 || addr.city) {
//           const addressText = `${addr.address1 || ''} ${addr.address2 || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pin || ''}`.trim();
//           if (addressText) {
//             addresses.push({
//               title: addr.title || `Shipping Address ${idx + 1}`,
//               address: addressText,
//               type: 'shipping',
//               gstNumber: addr.gstNumber || ''
//             });
//           }
//         }
//       });
//     }

//     if (addresses.length === 0) {
//       const oldAddress = customer.address || customer.billingAddress || customer.shippingAddress || customer.customerAddress || '';
//       if (oldAddress) {
//         addresses.push({
//           title: 'Default Address',
//           address: oldAddress,
//           type: 'default',
//           gstNumber: ''
//         });
//       }
//     }

//     return addresses;
//   };

//   /** =========================
//    * LOAD DATA ON MOUNT
//    ========================= */
//   useEffect(() => {
//     fetchOrders();
//     fetchCustomers();
//   }, []);

//   /** =========================
//    * ORDER SEARCH HANDLERS
//    ========================= */
//   const handleOrderSearch = (query) => {
//     setHeader(prev => ({ ...prev, orderNo: query }));

//     if (!allOrders || allOrders.length === 0) {
//       setFilteredOrders([]);
//       return;
//     }

//     if (query.trim() === "") {
//       setFilteredOrders(allOrders);
//     } else {
//       const filtered = allOrders.filter(order => {
//         const orderNo = order.orderNo || order.orderPanelNo;
//         return orderNo?.toLowerCase().includes(query.toLowerCase());
//       });
//       setFilteredOrders(filtered);
//     }
//   };

//   const handleSelectOrder = async (order) => {
//     setFetchingOrder(true);

//     try {
//       const token = localStorage.getItem('token');
//       const orderId = order._id || order.originalOrderId;

//       let fullOrder = order;

//       if (orderId) {
//         const res = await fetch(`/api/order-panel?id=${orderId}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });

//         const data = await res.json();
//         if (data.success && data.data) {
//           fullOrder = data.data;
//         }
//       }

//       console.log('Selected Order Details:', fullOrder);

//       const orderNo = fullOrder.orderPanelNo || fullOrder.orderNo || order.orderNo || '';
//       const partyName = fullOrder.partyName || fullOrder.customerName || order.partyName || '';

//       let plantCode = '';
//       let plantName = '';

//       if (fullOrder.plantRows && fullOrder.plantRows.length > 0) {
//         const firstRow = fullOrder.plantRows[0];
//         plantCode = firstRow.plantCodeValue || firstRow.plantCode || '';
//         plantName = firstRow.plantName || '';
//       }

//       let fromLocation = fullOrder.from || order.from || '';
//       let fromState = '';
//       let toLocation = fullOrder.to || order.to || '';
//       let taluka = fullOrder.taluka || order.taluka || '';
//       let district = fullOrder.district || order.district || '';
//       let state = fullOrder.state || order.state || '';

//       if (fullOrder.plantRows && fullOrder.plantRows.length > 0) {
//         const firstRow = fullOrder.plantRows[0];
//         fromLocation = firstRow.fromName || firstRow.from || fromLocation;
//         fromState = firstRow.fromState || '';
//         toLocation = firstRow.toName || firstRow.to || toLocation;
//         taluka = firstRow.talukaName || firstRow.taluka || taluka;
//         district = firstRow.districtName || firstRow.district || district;
//         state = firstRow.stateName || firstRow.state || state;
//       }

//       const vehicleData = await fetchVehicleNegotiationByOrder(orderNo);

//       if (vehicleData && vehicleData.approval) {
//         console.log('🚛 Applying vehicle negotiation data:', vehicleData.approval);

//         setHeader(prev => ({
//           ...prev,
//           orderNo: orderNo,
//           partyName: partyName,
//           plantCode: plantCode,
//           plantName: plantName,
//           from: fromLocation,
//           fromState: fromState,
//           to: toLocation,
//           taluka: taluka,
//           district: district,
//           state: state,
//           vendorCode: vehicleData.approval.vendorCode || prev.vendorCode,
//           vendorName: vehicleData.approval.vendorName || prev.vendorName,
//           vehicleNo: vehicleData.approval.vehicleNo || prev.vehicleNo,
//           partyNo: vehicleData.approval.mobile || prev.partyNo,
//           lcStatus: vehicleData.approval.lcStatus || prev.lcStatus
//         }));
//       } else {
//         setHeader(prev => ({
//           ...prev,
//           orderNo: orderNo,
//           partyName: partyName,
//           plantCode: plantCode,
//           plantName: plantName,
//           from: fromLocation,
//           fromState: fromState,
//           to: toLocation,
//           taluka: taluka,
//           district: district,
//           state: state,
//         }));
//       }

//       setConsignor(prev => ({
//         ...prev,
//         name: partyName
//       }));

//       setIsReadOnly(true);

//       if (fullOrder.packData) {
//         if (fullOrder.packData.PALLETIZATION && fullOrder.packData.PALLETIZATION.length > 0) {
//           const palletRows = fullOrder.packData.PALLETIZATION.map(item => ({
//             _id: uid(),
//             packType: "PALLETIZATION",
//             noOfPallets: item.noOfPallets?.toString() || "",
//             unitPerPallets: item.unitPerPallets?.toString() || "",
//             totalPkgs: item.totalPkgs?.toString() || "",
//             pkgsType: item.pkgsType || "",
//             uom: item.uom || "MT",
//             skuSize: item.skuSize || "",
//             packWeight: item.packWeight?.toString() || "",
//             productName: item.productName || "",
//             wtLtr: item.wtLtr?.toString() || "",
//             actualWt: item.actualWt?.toString() || "",
//             chargedWt: item.chargedWt?.toString() || "",
//             wtUom: item.wtUom || "MT",
//           }));
//           setPalletizationRows(palletRows);
//         }

//         if (fullOrder.packData['UNIFORM - BAGS/BOXES'] && fullOrder.packData['UNIFORM - BAGS/BOXES'].length > 0) {
//           const uniformRowsData = fullOrder.packData['UNIFORM - BAGS/BOXES'].map(item => ({
//             _id: uid(),
//             packType: "UNIFORM - BAGS/BOXES",
//             totalPkgs: item.totalPkgs?.toString() || "",
//             pkgsType: item.pkgsType || "",
//             uom: item.uom || "",
//             skuSize: item.skuSize || "",
//             packWeight: item.packWeight?.toString() || "",
//             productName: item.productName || "",
//             wtLtr: item.wtLtr?.toString() || "",
//             actualWt: item.actualWt?.toString() || "",
//             chargedWt: item.chargedWt?.toString() || "",
//             wtUom: item.wtUom || "MT",
//           }));
//           setUniformRows(uniformRowsData);
//         }

//         if (fullOrder.packData['LOOSE - CARGO'] && fullOrder.packData['LOOSE - CARGO'].length > 0) {
//           const looseRowsData = fullOrder.packData['LOOSE - CARGO'].map(item => ({
//             _id: uid(),
//             packType: "LOOSE - CARGO",
//             uom: item.uom || "MT",
//             productName: item.productName || "",
//             actualWt: item.actualWt?.toString() || "",
//             chargedWt: item.chargedWt?.toString() || "",
//           }));
//           setLooseCargoRows(looseRowsData);
//         }

//         if (fullOrder.packData['NON-UNIFORM - GENERAL CARGO'] && fullOrder.packData['NON-UNIFORM - GENERAL CARGO'].length > 0) {
//           const nonUniformRowsData = fullOrder.packData['NON-UNIFORM - GENERAL CARGO'].map(item => ({
//             _id: uid(),
//             packType: "NON-UNIFORM - GENERAL CARGO",
//             nos: item.nos?.toString() || "",
//             productName: item.productName || "",
//             uom: item.uom || "MT",
//             length: item.length?.toString() || "",
//             width: item.width?.toString() || "",
//             height: item.height?.toString() || "",
//             actualWt: item.actualWt?.toString() || "",
//             chargedWt: item.chargedWt?.toString() || "",
//           }));
//           setNonUniformRows(nonUniformRowsData);
//         }
//       }

//       const vehicleInfo = vehicleData?.approval?.vehicleNo ? 
//         `\n🚛 Vehicle: ${vehicleData.approval.vehicleNo}\n👤 Vendor: ${vehicleData.approval.vendorName || 'N/A'}\n📱 Mobile: ${vehicleData.approval.mobile || 'N/A'}` : '';

//       alert(`✅ Order ${orderNo} loaded successfully!${vehicleInfo}\nData is now read-only.`);

//     } catch (error) {
//       console.error('Error fetching order details:', error);
//       alert(`❌ Failed to load order details: ${error.message}`);
//     } finally {
//       setFetchingOrder(false);
//       setShowOrderDropdown(false);
//     }
//   };

//   const handleOrderInputFocus = () => {
//     if (!showOrderDropdown && allOrders && allOrders.length > 0) {
//       setFilteredOrders(allOrders);
//       setShowOrderDropdown(true);
//     } else if (!allOrders || allOrders.length === 0) {
//       fetchOrders();
//     }
//   };

//   const handleOrderInputBlur = () => {
//     setTimeout(() => {
//       if (orderDropdownRef.current && !orderDropdownRef.current.contains(document.activeElement)) {
//         setShowOrderDropdown(false);
//       }
//     }, 200);
//   };

//   const router = useRouter();

//   /** =========================
//    * CUSTOMER DROPDOWN HANDLERS
//    ========================= */
//   const handleConsignorSearch = (query) => {
//     setConsignor(prev => ({ ...prev, name: query }));

//     if (!customers || customers.length === 0) {
//       setFilteredConsignors([]);
//       return;
//     }

//     if (query.trim() === "") {
//       setFilteredConsignors(customers);
//     } else {
//       const filtered = customers.filter(customer =>
//         customer.customerName?.toLowerCase().includes(query.toLowerCase()) ||
//         customer.customerCode?.toLowerCase().includes(query.toLowerCase())
//       );
//       setFilteredConsignors(filtered);
//     }
//   };

//   const handleSelectConsignor = (customer) => {
//     const addresses = extractAddressesFromCustomer(customer);

//     setConsignor({
//       name: customer.customerName,
//       address: addresses.length > 0 ? addresses[0].address : '',
//       customerId: customer._id,
//       selectedAddressTitle: addresses.length > 0 ? addresses[0].title : ''
//     });

//     setConsignorAddresses(addresses);
//     setShowConsignorDropdown(false);
//   };

//   const handleConsignorInputFocus = () => {
//     if (!showConsignorDropdown) {
//       if (customers.length === 0) {
//         fetchCustomers();
//       } else {
//         setFilteredConsignors(customers);
//         setShowConsignorDropdown(true);
//       }
//     }
//   };

//   const handleConsignorInputBlur = () => {
//     setTimeout(() => {
//       if (consignorDropdownRef.current && !consignorDropdownRef.current.contains(document.activeElement)) {
//         setShowConsignorDropdown(false);
//       }
//     }, 200);
//   };

//   const handleSelectConsignorAddress = (addressObj) => {
//     setConsignor(prev => ({
//       ...prev,
//       address: addressObj.address,
//       selectedAddressTitle: addressObj.title
//     }));
//     setShowConsignorAddressDropdown(false);
//   };

//   const handleConsigneeSearch = (query) => {
//     setConsignee(prev => ({ ...prev, name: query }));

//     if (!customers || customers.length === 0) {
//       setFilteredConsignees([]);
//       return;
//     }

//     if (query.trim() === "") {
//       setFilteredConsignees(customers);
//     } else {
//       const filtered = customers.filter(customer =>
//         customer.customerName?.toLowerCase().includes(query.toLowerCase()) ||
//         customer.customerCode?.toLowerCase().includes(query.toLowerCase())
//       );
//       setFilteredConsignees(filtered);
//     }
//   };

//   const handleSelectConsignee = (customer) => {
//     const addresses = extractAddressesFromCustomer(customer);

//     setConsignee({
//       name: customer.customerName,
//       address: addresses.length > 0 ? addresses[0].address : '',
//       customerId: customer._id,
//       selectedAddressTitle: addresses.length > 0 ? addresses[0].title : ''
//     });

//     setConsigneeAddresses(addresses);
//     setShowConsigneeDropdown(false);
//   };

//   const handleConsigneeInputFocus = () => {
//     if (!showConsigneeDropdown) {
//       if (customers.length === 0) {
//         fetchCustomers();
//       } else {
//         setFilteredConsignees(customers);
//         setShowConsigneeDropdown(true);
//       }
//     }
//   };

//   const handleConsigneeInputBlur = () => {
//     setTimeout(() => {
//       if (consigneeDropdownRef.current && !consigneeDropdownRef.current.contains(document.activeElement)) {
//         setShowConsigneeDropdown(false);
//       }
//     }, 200);
//   };

//   const handleSelectConsigneeAddress = (addressObj) => {
//     setConsignee(prev => ({
//       ...prev,
//       address: addressObj.address,
//       selectedAddressTitle: addressObj.title
//     }));
//     setShowConsigneeAddressDropdown(false);
//   };

//   /** =========================
//    * CALCULATED VALUES
//    ========================= */
//   const calculateTotalActualWt = () => {
//     let total = 0;
//     palletizationRows.forEach(row => total += num(row.actualWt));
//     uniformRows.forEach(row => total += num(row.actualWt));
//     looseCargoRows.forEach(row => total += num(row.actualWt));
//     nonUniformRows.forEach(row => total += num(row.actualWt));
//     return total;
//   };

//   /** =========================
//    * HANDLE SAVE
//    ========================= */
//   const handleSave = async () => {
//     if (!header.partyName) {
//       alert("Please enter party name");
//       return;
//     }

//     if (!header.vendorName) {
//       alert("Please enter vendor name");
//       return;
//     }

//     setSaving(true);

//     try {
//       const token = localStorage.getItem('token');
//       if (!token) {
//         throw new Error("No authentication token found");
//       }

//       const payload = {
//         header,
//         consignor,
//         consignee,
//         invoice,
//         ewaybill,
//         lcStatus: header.lcStatus,
//         lrType: header.lrType,
//         vehicleReach: header.vehicleReach,
//         verification: header.verification,
//         vehicleUnloadedDate: header.vehicleUnloadedDate,
//         remarks: header.remarks,
//         packData: {
//           PALLETIZATION: palletizationRows,
//           'UNIFORM - BAGS/BOXES': uniformRows,
//           'LOOSE - CARGO': looseCargoRows,
//           'NON-UNIFORM - GENERAL CARGO': nonUniformRows
//         },
//         totalWeight: calculateTotalActualWt(),
//         vehicleNegotiationRef: vehicleNegotiationData?._id || null
//       };

//       console.log("Saving consignment note:", payload);

//       const res = await fetch('/api/consignment-note', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(payload),
//       });

//       const contentType = res.headers.get('content-type');
//       if (!contentType || !contentType.includes('application/json')) {
//         const text = await res.text();
//         console.error('Non-JSON response:', text.substring(0, 500));
//         throw new Error('Server returned an error page. Please check your API endpoint.');
//       }

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.message || `Failed to save consignment note: ${res.status}`);
//       }

//       alert(`✅ Consignment Note saved successfully!\nLR No: ${data.data?.lrNo || header.lrNo}`);

//       router.push('/admin/Consignment-Note');

//     } catch (error) {
//       console.error('Error saving consignment note:', error);
//       alert(`❌ Error: ${error.message}`);
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
//       {/* ===== Sticky Top Bar ===== */}
//       <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
//         <div className="mx-auto max-w-full px-4 py-3 flex items-center justify-between">
//           <div>
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={() => router.push('/admin/Consignment-Note')}
//                 className="text-purple-600 hover:text-purple-800 font-medium text-sm flex items-center gap-1"
//               >
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
//                 </svg>
//                 Back to List
//               </button>
//               <div className="text-lg font-extrabold text-slate-900">
//                 Create Consignment Note (LR)
//               </div>
//             </div>
//             <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
//               <span>LR No: {header.lrNo}</span>
//               <span>|</span>
//               <span>Date: {header.lrDate}</span>
//               <span>|</span>
//               <span>Status: {header.status}</span>
//               <span>|</span>
//               <span>LC: {header.lcStatus}</span>
//               <span>|</span>
//               <span>LR Type: {header.lrType}</span>
//               {isReadOnly && (
//                 <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs">
//                   🔒 Read Only Mode - Data loaded from Order
//                 </span>
//               )}
//               {fetchingOrder && (
//                 <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs flex items-center">
//                   <svg className="animate-spin h-3 w-3 mr-1" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Loading order...
//                 </span>
//               )}
//               {apiError && (
//                 <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-xs">
//                   ⚠️ {apiError}
//                 </span>
//               )}
//             </div>
//           </div>

//           <div className="flex items-center gap-3">
//             <button
//               onClick={handleSave}
//               disabled={saving || fetchingOrder}
//               className={`rounded-xl px-5 py-2 text-sm font-bold text-white transition ${
//                 saving || fetchingOrder
//                   ? 'bg-gray-400 cursor-not-allowed' 
//                   : 'bg-emerald-600 hover:bg-emerald-700'
//               }`}
//             >
//               {saving ? (
//                 <span className="flex items-center gap-2">
//                   <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Saving...
//                 </span>
//               ) : 'Save LR'}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ===== Main Content ===== */}
//       <div className="mx-auto max-w-full p-4">
//         {/* ===== Order Selection ===== */}
//         <Card title="Select Order">
//           <div className="grid grid-cols-12 gap-4">
//             <div className="col-span-12 md:col-span-4 relative" ref={orderDropdownRef}>
//               <label className="text-xs font-bold text-slate-600">Order No *</label>
//               <div className="relative">
//                 <input
//                   type="text"
//                   value={header.orderNo}
//                   onChange={(e) => handleOrderSearch(e.target.value)}
//                   onFocus={handleOrderInputFocus}
//                   onBlur={handleOrderInputBlur}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 pr-8"
//                   placeholder="Search order no..."
//                   readOnly={isReadOnly}
//                 />
//                 {ordersLoading && (
//                   <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
//                     <svg className="animate-spin h-4 w-4 text-purple-500" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                   </div>
//                 )}
//               </div>
//               {showOrderDropdown && !isReadOnly && (
//                 <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//                   {ordersLoading ? (
//                     <div className="p-3 text-center text-sm text-slate-500">Loading orders...</div>
//                   ) : filteredOrders.length > 0 ? (
//                     filteredOrders.map((order, index) => (
//                       <div
//                         key={order._id || index}
//                         onMouseDown={() => handleSelectOrder(order)}
//                         className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
//                       >
//                         <div className="font-medium text-slate-800">
//                           {order.orderNo || order.orderPanelNo}
//                         </div>
//                         <div className="text-xs text-slate-500 mt-1">
//                           Party: {order.partyName || order.customerName || 'N/A'}
//                         </div>
//                         <div className="text-xs text-slate-400">
//                           From: {order.from || 'N/A'} → To: {order.to || 'N/A'}
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="p-3 text-center text-sm text-slate-500">
//                       {header.orderNo.trim() ? 
//                         `No orders found for "${header.orderNo}"` : 
//                         "No orders available. Please create orders first."
//                       }
//                     </div>
//                   )}
//                 </div>
//               )}
//               <div className="text-xs text-slate-400 mt-1">Search and select order to auto-fill details (Read Only after selection)</div>
//             </div>
//           </div>
//         </Card>

//         {/* ===== Party Information ===== */}
//         <Card title="Party Information">
//           <div className="grid grid-cols-12 gap-4">
//             <div className="col-span-12 md:col-span-3">
//               <label className="text-xs font-bold text-slate-600">Party Name *</label>
//               <input
//                 type="text"
//                 value={header.partyName}
//                 onChange={(e) => setHeader({ ...header, partyName: e.target.value })}
//                 readOnly={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                 placeholder="Enter party name"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Order No</label>
//               <input
//                 type="text"
//                 value={header.orderNo}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             {/* LC/Not LC Dropdown */}
//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">LC / Not LC</label>
//               <select
//                 value={header.lcStatus}
//                 onChange={(e) => setHeader({ ...header, lcStatus: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {LC_STATUS_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//               <div className="text-xs text-slate-400 mt-1">Letter of Credit status</div>
//             </div>

//             {/* LR Type Dropdown */}
//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">LR Type</label>
//               <select
//                 value={header.lrType}
//                 onChange={(e) => setHeader({ ...header, lrType: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {LR_TYPE_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//               <div className="text-xs text-slate-400 mt-1">Export / Import / Normal</div>
//             </div>

//             {/* Vehicle Reach Dropdown */}
//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Vehicle Reach</label>
//               <select
//                 value={header.vehicleReach}
//                 onChange={(e) => setHeader({ ...header, vehicleReach: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {VEHICLE_REACH_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//               <div className="text-xs text-slate-400 mt-1">Vehicle reached or not</div>
//             </div>

//             {/* Verification Dropdown */}
//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Verification</label>
//               <select
//                 value={header.verification}
//                 onChange={(e) => setHeader({ ...header, verification: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {VERIFICATION_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//               <div className="text-xs text-slate-400 mt-1">Verified or not</div>
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Order Type</label>
//               <select
//                 value={header.orderType}
//                 onChange={(e) => setHeader({ ...header, orderType: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {ORDER_TYPES.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Plant Code</label>
//               <input
//                 type="text"
//                 value={header.plantCode}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-1">
//               <label className="text-xs font-bold text-slate-600">Hired/Owned</label>
//               <select
//                 value={header.hiredOwned}
//                 onChange={(e) => setHeader({ ...header, hiredOwned: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {HIRED_OWNED_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Vendor Code</label>
//               <input
//                 type="text"
//                 value={header.vendorCode}
//                 onChange={(e) => setHeader({ ...header, vendorCode: e.target.value })}
//                 readOnly={isReadOnly || !!vehicleNegotiationData}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                 placeholder="Enter vendor code"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Vendor Name *</label>
//               <input
//                 type="text"
//                 value={header.vendorName}
//                 onChange={(e) => setHeader({ ...header, vendorName: e.target.value })}
//                 readOnly={isReadOnly || !!vehicleNegotiationData}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                 placeholder="Enter vendor name"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">From</label>
//               <input
//                 type="text"
//                 value={header.from}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">To</label>
//               <input
//                 type="text"
//                 value={header.to}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-1">
//               <label className="text-xs font-bold text-slate-600">Taluka</label>
//               <input
//                 type="text"
//                 value={header.taluka}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-1">
//               <label className="text-xs font-bold text-slate-600">District</label>
//               <input
//                 type="text"
//                 value={header.district}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-1">
//               <label className="text-xs font-bold text-slate-600">State</label>
//               <input
//                 type="text"
//                 value={header.state}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Vehicle No</label>
//               <input
//                 type="text"
//                 value={header.vehicleNo}
//                 onChange={(e) => setHeader({ ...header, vehicleNo: e.target.value })}
//                 readOnly={isReadOnly || !!vehicleNegotiationData}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                 placeholder="HR38X8960"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">Party/Mobile No</label>
//               <input
//                 type="text"
//                 value={header.partyNo}
//                 onChange={(e) => setHeader({ ...header, partyNo: e.target.value })}
//                 readOnly={isReadOnly || !!vehicleNegotiationData}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                 placeholder="8182482111"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">LR No</label>
//               <input
//                 type="text"
//                 value={header.lrNo}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-2">
//               <label className="text-xs font-bold text-slate-600">LR Date</label>
//               <input
//                 type="text"
//                 value={header.lrDate}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
//               />
//             </div>

//             <div className="col-span-12 md:col-span-1">
//               <label className="text-xs font-bold text-slate-600">Unit</label>
//               <select
//                 value={header.unit}
//                 onChange={(e) => setHeader({ ...header, unit: e.target.value })}
//                 disabled={isReadOnly}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//               >
//                 {UNIT_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="col-span-12 md:col-span-1">
//               <label className="text-xs font-bold text-slate-600">Status</label>
//               <input
//                 type="text"
//                 value={header.status}
//                 readOnly
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-yellow-50 px-3 py-2 text-sm font-medium text-yellow-800 outline-none cursor-not-allowed"
//               />
//             </div>
//           </div>
//         </Card>

//         {/* ===== BOE / Invoice Information ===== */}
//         <div className="mt-4">
//           <Card title="BOE / Invoice Details">
//             <div className="grid grid-cols-12 gap-4">
//               <div className="col-span-12 md:col-span-3">
//                 <label className="text-xs font-bold text-slate-600">BOE / INV</label>
//                 <select
//                   value={invoice.boeInvoice}
//                   onChange={(e) => setInvoice({ ...invoice, boeInvoice: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                 >
//                   {BOE_INVOICE_OPTIONS.map((opt) => (
//                     <option key={opt} value={opt}>{opt}</option>
//                   ))}
//                 </select>
//               </div>

//               <div className="col-span-12 md:col-span-3">
//                 <label className="text-xs font-bold text-slate-600">BOE / Invoice No</label>
//                 <input
//                   type="text"
//                   value={invoice.boeInvoiceNo}
//                   onChange={(e) => setInvoice({ ...invoice, boeInvoiceNo: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                   placeholder="DC20004623"
//                 />
//               </div>

//               <div className="col-span-12 md:col-span-3">
//                 <label className="text-xs font-bold text-slate-600">BOE / Invoice Date</label>
//                 <input
//                   type="text"
//                   value={invoice.boeInvoiceDate}
//                   onChange={(e) => setInvoice({ ...invoice, boeInvoiceDate: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                   placeholder="DD.MM.YYYY"
//                 />
//               </div>

//               <div className="col-span-12 md:col-span-3">
//                 <label className="text-xs font-bold text-slate-600">Invoice Value</label>
//                 <input
//                   type="text"
//                   value={invoice.invoiceValue}
//                   onChange={(e) => setInvoice({ ...invoice, invoiceValue: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                   placeholder="1589233"
//                 />
//               </div>
//             </div>
//           </Card>
//         </div>

//         {/* ===== E-waybill & Container ===== */}
//         <div className="mt-4">
//           <Card title="E-waybill & Container Details">
//             <div className="grid grid-cols-12 gap-4">
//               <div className="col-span-12 md:col-span-4">
//                 <label className="text-xs font-bold text-slate-600">E-waybill No</label>
//                 <input
//                   type="text"
//                   value={ewaybill.ewaybillNo}
//                   onChange={(e) => setEwaybill({ ...ewaybill, ewaybillNo: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                   placeholder="5641 3563 6264"
//                 />
//               </div>

//               <div className="col-span-12 md:col-span-4">
//                 <label className="text-xs font-bold text-slate-600">Expiry Date</label>
//                 <input
//                   type="text"
//                   value={ewaybill.expiryDate}
//                   onChange={(e) => setEwaybill({ ...ewaybill, expiryDate: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                   placeholder="DD.MM.YYYY"
//                 />
//               </div>

//               <div className="col-span-12 md:col-span-4">
//                 <label className="text-xs font-bold text-slate-600">Container No</label>
//                 <input
//                   type="text"
//                   value={ewaybill.containerNo}
//                   onChange={(e) => setEwaybill({ ...ewaybill, containerNo: e.target.value })}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                   placeholder="TEU8753185M"
//                 />
//               </div>
//             </div>
//           </Card>
//         </div>

//         {/* ===== Consignor & Consignee ===== */}
//         <div className="mt-4">
//           <div className="grid grid-cols-12 gap-4">
//             <div className="col-span-12 md:col-span-6">
//               <Card title="Consignor (Sender)">
//                 <div className="space-y-3">
//                   <div className="relative" ref={consignorDropdownRef}>
//                     <label className="text-xs font-bold text-slate-600">Consignor Name *</label>
//                     <div className="flex gap-2">
//                       <div className="flex-1 relative">
//                         <input
//                           type="text"
//                           value={consignor.name}
//                           onChange={(e) => handleConsignorSearch(e.target.value)}
//                           onFocus={handleConsignorInputFocus}
//                           onBlur={handleConsignorInputBlur}
//                           className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                           placeholder="Search customer by name..."
//                           autoComplete="off"
//                         />
//                         {showConsignorDropdown && (
//                           <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//                             {customersLoading ? (
//                               <div className="p-3 text-center text-sm text-slate-500">
//                                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500 mx-auto"></div>
//                                 <p className="mt-1">Loading customers...</p>
//                               </div>
//                             ) : filteredConsignors.length > 0 ? (
//                               filteredConsignors.map((customer) => {
//                                 const addresses = extractAddressesFromCustomer(customer);
//                                 const addressCount = addresses.length;

//                                 return (
//                                   <div
//                                     key={customer._id}
//                                     onMouseDown={() => handleSelectConsignor(customer)}
//                                     className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
//                                   >
//                                     <div className="font-medium text-slate-800">{customer.customerName}</div>
//                                     <div className="text-xs text-slate-500 mt-1">
//                                       Code: {customer.customerCode}
//                                       {customer.contactPersonName && ` • Contact: ${customer.contactPersonName}`}
//                                       {addressCount > 0 && ` • ${addressCount} address(es)`}
//                                     </div>
//                                   </div>
//                                 );
//                               })
//                             ) : (
//                               <div className="p-3 text-center text-sm text-slate-500">
//                                 {consignor.name.trim() ? 
//                                   `No customers found for "${consignor.name}"` : 
//                                   "No customers available"
//                                 }
//                               </div>
//                             )}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="relative" ref={consignorAddressRef}>
//                     <label className="text-xs font-bold text-slate-600">Select Address Title</label>
//                     <div className="relative">
//                       <input
//                         type="text"
//                         value={consignor.selectedAddressTitle}
//                         onFocus={() => {
//                           if (consignor.customerId && consignorAddresses.length > 0) {
//                             setShowConsignorAddressDropdown(true);
//                           }
//                         }}
//                         onBlur={handleConsignorInputBlur}
//                         readOnly
//                         className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-50 px-3 py-2 text-sm outline-none cursor-pointer"
//                         placeholder={consignorAddresses.length > 0 ? "Select an address..." : "No addresses available"}
//                       />
//                       {showConsignorAddressDropdown && consignorAddresses.length > 0 && (
//                         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//                           {consignorAddresses.map((addr, idx) => (
//                             <div
//                               key={idx}
//                               onMouseDown={() => handleSelectConsignorAddress(addr)}
//                               className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0"
//                             >
//                               <div className="font-medium text-slate-800">{addr.title}</div>
//                               <div className="text-xs text-slate-500 mt-1">{addr.address.substring(0, 100)}...</div>
//                               {addr.gstNumber && (
//                                 <div className="text-xs text-slate-400 mt-0.5">GST: {addr.gstNumber}</div>
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   <div>
//                     <label className="text-xs font-bold text-slate-600">Consignor Address</label>
//                     <textarea
//                       value={consignor.address}
//                       onChange={(e) => setConsignor({ ...consignor, address: e.target.value })}
//                       rows={4}
//                       className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                       placeholder="Enter complete address"
//                     />
//                     {consignor.address && consignor.customerId && (
//                       <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
//                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                         </svg>
//                         Address auto-filled from selected customer
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </Card>
//             </div>

//             <div className="col-span-12 md:col-span-6">
//               <Card title="Consignee (Receiver)">
//                 <div className="space-y-3">
//                   <div className="relative" ref={consigneeDropdownRef}>
//                     <label className="text-xs font-bold text-slate-600">Consignee Name *</label>
//                     <div className="flex gap-2">
//                       <div className="flex-1 relative">
//                         <input
//                           type="text"
//                           value={consignee.name}
//                           onChange={(e) => handleConsigneeSearch(e.target.value)}
//                           onFocus={handleConsigneeInputFocus}
//                           onBlur={handleConsigneeInputBlur}
//                           className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                           placeholder="Search customer by name..."
//                           autoComplete="off"
//                         />
//                         {showConsigneeDropdown && (
//                           <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//                             {customersLoading ? (
//                               <div className="p-3 text-center text-sm text-slate-500">
//                                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500 mx-auto"></div>
//                                 <p className="mt-1">Loading customers...</p>
//                               </div>
//                             ) : filteredConsignees.length > 0 ? (
//                               filteredConsignees.map((customer) => {
//                                 const addresses = extractAddressesFromCustomer(customer);
//                                 const addressCount = addresses.length;

//                                 return (
//                                   <div
//                                     key={customer._id}
//                                     onMouseDown={() => handleSelectConsignee(customer)}
//                                     className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
//                                   >
//                                     <div className="font-medium text-slate-800">{customer.customerName}</div>
//                                     <div className="text-xs text-slate-500 mt-1">
//                                       Code: {customer.customerCode}
//                                       {customer.contactPersonName && ` • Contact: ${customer.contactPersonName}`}
//                                       {addressCount > 0 && ` • ${addressCount} address(es)`}
//                                     </div>
//                                   </div>
//                                 );
//                               })
//                             ) : (
//                               <div className="p-3 text-center text-sm text-slate-500">
//                                 {consignee.name.trim() ? 
//                                   `No customers found for "${consignee.name}"` : 
//                                   "No customers available"
//                                 }
//                               </div>
//                             )}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="relative" ref={consigneeAddressRef}>
//                     <label className="text-xs font-bold text-slate-600">Select Address Title</label>
//                     <div className="relative">
//                       <input
//                         type="text"
//                         value={consignee.selectedAddressTitle}
//                         onFocus={() => {
//                           if (consignee.customerId && consigneeAddresses.length > 0) {
//                             setShowConsigneeAddressDropdown(true);
//                           }
//                         }}
//                         onBlur={handleConsignorInputBlur}
//                         readOnly
//                         className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-50 px-3 py-2 text-sm outline-none cursor-pointer"
//                         placeholder={consigneeAddresses.length > 0 ? "Select an address..." : "No addresses available"}
//                       />
//                       {showConsigneeAddressDropdown && consigneeAddresses.length > 0 && (
//                         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//                           {consigneeAddresses.map((addr, idx) => (
//                             <div
//                               key={idx}
//                               onMouseDown={() => handleSelectConsigneeAddress(addr)}
//                               className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0"
//                             >
//                               <div className="font-medium text-slate-800">{addr.title}</div>
//                               <div className="text-xs text-slate-500 mt-1">{addr.address.substring(0, 100)}...</div>
//                               {addr.gstNumber && (
//                                 <div className="text-xs text-slate-400 mt-0.5">GST: {addr.gstNumber}</div>
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   <div>
//                     <label className="text-xs font-bold text-slate-600">Consignee Address</label>
//                     <textarea
//                       value={consignee.address}
//                       onChange={(e) => setConsignee({ ...consignee, address: e.target.value })}
//                       rows={4}
//                       className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
//                       placeholder="Enter complete address"
//                     />
//                     {consignee.address && consignee.customerId && (
//                       <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
//                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                         </svg>
//                         Address auto-filled from selected customer
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </Card>
//             </div>
//           </div>
//         </div>

//         {/* ===== Product Details - All 4 Pack Types ===== */}

//         {/* PALLETIZATION Section */}
//         <div className="mt-4">
//           <Card title="Palletization">
//             <div className="overflow-auto rounded-xl border border-yellow-300">
//               <table className="min-w-full w-full text-sm">
//                 <thead className="sticky top-0 bg-yellow-400">
//                   <tr>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">NO OF PALLETS</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UNIT PER PALLETS</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">TOTAL PKGS</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PKG TYPE</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">SKU - SIZE</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PACK - WEIGHT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT (LTR)</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT UOM</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {palletizationRows.map((row) => (
//                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.noOfPallets} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.unitPerPallets} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.totalPkgs} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.pkgsType} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.skuSize} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.packWeight} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtLtr} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtUom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </Card>
//         </div>

//         {/* UNIFORM - BAGS/BOXES Section */}
//         <div className="mt-4">
//           <Card title="Uniform - Bags/Boxes">
//             <div className="overflow-auto rounded-xl border border-yellow-300">
//               <table className="min-w-full w-full text-sm">
//                 <thead className="sticky top-0 bg-yellow-400">
//                   <tr>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">TOTAL PKGS</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PKG TYPE</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">SKU - SIZE</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PACK - WEIGHT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT (LTR)</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WT UOM</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {uniformRows.map((row) => (
//                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.totalPkgs} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.pkgsType} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.skuSize} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.packWeight} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtLtr} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.wtUom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </Card>
//         </div>

//         {/* LOOSE - CARGO Section */}
//         <div className="mt-4">
//           <Card title="Loose - Cargo">
//             <div className="overflow-auto rounded-xl border border-yellow-300">
//               <table className="min-w-full w-full text-sm">
//                 <thead className="sticky top-0 bg-yellow-400">
//                   <tr>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {looseCargoRows.map((row) => (
//                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </Card>
//         </div>

//         {/* NON-UNIFORM - GENERAL CARGO Section */}
//         <div className="mt-4">
//           <Card title="Non-uniform - General Cargo">
//             <div className="overflow-auto rounded-xl border border-yellow-300">
//               <table className="min-w-full w-full text-sm">
//                 <thead className="sticky top-0 bg-yellow-400">
//                   <tr>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">NOS</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">PRODUCT NAME</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">UOM</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">LENGTH</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">WIDTH</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">HEIGHT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">ACTUAL - WT</th>
//                     <th className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">CHARGED - WT</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {nonUniformRows.map((row) => (
//                     <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.nos} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.productName} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.uom} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.length} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.width} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.height} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.actualWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                       <td className="border border-yellow-300 px-2 py-2"><input type="text" value={row.chargedWt} readOnly className="w-full bg-gray-100 px-2 py-1.5 text-sm rounded" /></td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </Card>
//         </div>

//         {/* ===== Summary Card ===== */}
//         <div className="mt-4">
//           <Card title="Summary">
//             <div className="grid grid-cols-12 gap-4">
//               <div className="col-span-12 md:col-span-3">
//                 <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
//                   <h3 className="text-sm font-bold text-slate-800 mb-3">Order Summary</h3>
//                   <div className="space-y-2">
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Order No:</span>
//                       <span className="font-bold text-blue-800">{header.orderNo || 'N/A'}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Party Name:</span>
//                       <span className="font-bold text-blue-800">{header.partyName || 'N/A'}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">LC Status:</span>
//                       <span className={`font-bold ${header.lcStatus === 'LC' ? 'text-green-600' : 'text-orange-600'}`}>
//                         {header.lcStatus || 'N/A'}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">LR Type:</span>
//                       <span className="font-bold text-blue-800">{header.lrType || 'Normal'}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">From - To:</span>
//                       <span className="font-bold text-blue-800">{header.from || 'N/A'} → {header.to || 'N/A'}</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="col-span-12 md:col-span-3">
//                 <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200">
//                   <h3 className="text-sm font-bold text-slate-800 mb-3">Vehicle Summary</h3>
//                   <div className="space-y-2">
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Vehicle No:</span>
//                       <span className={`font-bold ${header.vehicleNo && header.vehicleNo !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
//                         {header.vehicleNo || 'N/A'}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Vehicle Reach:</span>
//                       <span className={`font-bold ${header.vehicleReach === 'Reach' ? 'text-green-600' : 'text-red-600'}`}>
//                         {header.vehicleReach || 'N/A'}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Verification:</span>
//                       <span className={`font-bold ${header.verification === 'Verified' ? 'text-green-600' : 'text-red-600'}`}>
//                         {header.verification || 'N/A'}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Vendor:</span>
//                       <span className={`font-bold ${header.vendorName && header.vendorName !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
//                         {header.vendorName || 'N/A'}
//                       </span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Mobile No:</span>
//                       <span className={`font-bold ${header.partyNo && header.partyNo !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
//                         {header.partyNo || 'N/A'}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="col-span-12 md:col-span-3">
//                 <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
//                   <h3 className="text-sm font-bold text-slate-800 mb-3">Weight Summary</h3>
//                   <div className="space-y-2">
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Total Weight:</span>
//                       <span className="text-xl font-bold text-purple-800">{calculateTotalActualWt().toFixed(2)} {header.unit}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Vehicle Unloaded:</span>
//                       <span className="font-bold text-purple-800">{header.vehicleUnloadedDate || 'N/A'}</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="col-span-12 md:col-span-3">
//                 <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
//                   <h3 className="text-sm font-bold text-slate-800 mb-3">Status</h3>
//                   <div className="space-y-2">
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">LR No:</span>
//                       <span className="font-bold text-green-800">{header.lrNo}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Date:</span>
//                       <span className="font-bold text-green-800">{header.lrDate}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-sm text-slate-600">Status:</span>
//                       <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${
//                         header.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
//                         header.status === 'Approved' ? 'bg-green-100 text-green-800' :
//                         header.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
//                         'bg-red-100 text-red-800'
//                       }`}>
//                         {header.status}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </Card>
//         </div>

//         {/* ===== Vehicle Unloaded Date & Remarks Section ===== */}
//         <div className="mt-4">
//           <Card title="Vehicle Unloaded & Remarks">
//             <div className="grid grid-cols-12 gap-4">
//               <div className="col-span-12 md:col-span-4">
//                 <label className="text-xs font-bold text-slate-600">Vehicle Unloaded Date</label>
//                 <input
//                   type="date"
//                   value={header.vehicleUnloadedDate}
//                   onChange={(e) => setHeader({ ...header, vehicleUnloadedDate: e.target.value })}
//                   readOnly={isReadOnly}
//                   className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                 />
//                 <div className="text-xs text-slate-400 mt-1">Date when vehicle was unloaded</div>
//               </div>

//               <div className="col-span-12 md:col-span-8">
//                 <label className="text-xs font-bold text-slate-600">Remarks / Notes</label>
//                 <textarea
//                   value={header.remarks}
//                   onChange={(e) => setHeader({ ...header, remarks: e.target.value })}
//                   readOnly={isReadOnly}
//                   rows={3}
//                   className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
//                   placeholder="Enter any additional remarks or notes..."
//                 />
//                 <div className="text-xs text-slate-400 mt-1">Optional: Add any special instructions or notes</div>
//               </div>
//             </div>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }

// /** =========================
//  * REUSABLE COMPONENTS
//  ========================= */

// function Card({ title, right, children }) {
//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white shadow-sm mb-4">
//       <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
//         <div className="text-sm font-extrabold text-slate-900">{title}</div>
//         {right || null}
//       </div>
//       <div className="p-4">{children}</div>
//     </div>
//   );
// }


import EwaybillMissingFields from "@/components/EwaybillMissingFields";
import { resolveParty, addressPartyFields } from "@/lib/ewaybill-data.mjs";
import { destinationLabel } from '@/lib/destination.mjs';
import { useMemo, useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LRInvoiceUpload from "@/components/LRInvoiceUpload";
import InvoiceDateInput from "@/components/InvoiceDateInput";
import LRProductPackingTables from "@/components/LRProductPackingTables";
import LRPreviewModal, { makePreviewNote } from "@/components/LRPreviewModal";


/** =========================
 * CONSTANTS
 ========================= */
const ORDER_TYPES = ["Sales", "STO Order", "Export", "Import"];
const HIRED_OWNED_OPTIONS = ["Hired", "Owned"];
const UNIT_OPTIONS = ["MT", "KG", "LTR", "TON", "M3", "PCS"];
const PKGS_TYPE_OPTIONS = ["Drum", "Boxes", "Bags", "Cartons", "Crates", "Pallets", "Box"];
const UOM_OPTIONS = ["KG", "LTR", "TON", "M3", "PCS", "Kgs", "Ltr", "MT"];
const PRODUCT_NAME_OPTIONS = [
  "CALCIUM NITRATE 20KG",
  "CALCIUM NITRATE 10KG",
  "CALCIUM NITRATE 1KG",
  "Chromite Sand",
  "Bud Builder",
  "Di-Betic Easter",
  "Polysulphate - Premium",
  "YaraVita Stopit 1Ltr",
  "CN 25 Kgs"
];
const SKU_SIZE_OPTIONS = ["20 Kgs", "10 Kgs", "1 Kgs", "100 Ltr", "200 Kgs", "1 Ltr", "20"];
const BOE_INVOICE_OPTIONS = ["As Per Invoice", "As Per Bill Of Entry", "NA"];
const LC_STATUS_OPTIONS = ["LC", "Not LC"];
const LR_TYPE_OPTIONS = ["Export", "Import", "Normal"];
const VEHICLE_REACH_OPTIONS = ["Reach", "Not Reach"];
const VERIFICATION_OPTIONS = ["Verified", "Not Verified"];
// Orders that already have an LR in one of these statuses are hidden from the order picker
const HIDE_ORDER_IF_LR_STATUS = ['Approved'];
// LRs in these statuses do not count as "weight already covered" in the order dropdown
const IGNORE_LR_STATUS_FOR_WEIGHT = ['Rejected', 'Cancelled'];
const normText = (v) => String(v ?? '').trim().toLowerCase();

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const TO_KG = { KG: 1, KGS: 1, MT: 1000, TON: 1000 };
const patchPkgs = (r) => {
  const actual = parseFloat(r.actualWt) * TO_KG[String(r.wtUom || "MT").toUpperCase()];
  const pack = parseFloat(r.packWeight);
  return actual > 0 && pack > 0 ? { ...r, totalPkgs: String(Math.round(actual / pack)) } : r;
};

/** =========================
 * DEFAULT EMPTY ROWS FOR EACH PACK TYPE
 ========================= */
function defaultPalletizationRow() {
  return {
    _id: uid(),
    packType: "PALLETIZATION",
    noOfPallets: "",
    unitPerPallets: "",
    totalPkgs: "",
    pkgsType: "",
    uom: "MT",
    skuSize: "",
    packWeight: "",
    productName: "",
    wtLtr: "",
    actualWt: "",
    chargedWt: "",
    wtUom: "MT",
  };
}

function defaultUniformRow() {
  return {
    _id: uid(),
    packType: "UNIFORM - BAGS/BOXES",
    totalPkgs: "",
    pkgsType: "",
    uom: "",
    skuSize: "",
    packWeight: "",
    productName: "",
    wtLtr: "",
    actualWt: "",
    chargedWt: "",
    wtUom: "MT",
  };
}

function defaultLooseCargoRow() {
  return {
    _id: uid(),
    packType: "LOOSE - CARGO",
    uom: "MT",
    productName: "",
    actualWt: "",
    chargedWt: "",
  };
}

function defaultNonUniformRow() {
  return {
    _id: uid(),
    packType: "NON-UNIFORM - GENERAL CARGO",
    nos: "",
    productName: "",
    uom: "MT",
    length: "",
    width: "",
    height: "",
    actualWt: "",
    chargedWt: "",
  };
}

export default function CreateConsignmentNote() {
  const searchParams = useSearchParams();
  const pendingOrderNo = searchParams.get("orderNo") || searchParams.get("sourceNo");
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [fetchingOrder, setFetchingOrder] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [previewNote, setPreviewNote] = useState(null);

  /** =========================
   * SUB-COMPANY STATE
   ========================= */
  const [subCompanies, setSubCompanies] = useState([]);
  const [subCompaniesLoading, setSubCompaniesLoading] = useState(false);

  /** =========================
   * ORDER SEARCH STATE
   ========================= */
  const [showOrderDropdown, setShowOrderDropdown] = useState(false);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const orderDropdownRef = useRef(null);
  const autoLoadingInfoOrderRef = useRef(false);
  const [orderRows, setOrderRows] = useState([]);        // rows of the selected order
  const [selectedRowId, setSelectedRowId] = useState('');
  const [existingLrs, setExistingLrs] = useState([]);
  const [lrEligibleRows, setLrEligibleRows] = useState([]);    // to know which rows already have an LR
  const [orderPlantRows, setOrderPlantRows] = useState({}); // normalised order no -> its plantRows
  const requestedOrdersRef = useRef(new Set());

  /** =========================
   * VEHICLE NEGOTIATION STATE
   ========================= */
  const [vehicleNegotiationData, setVehicleNegotiationData] = useState(null);
  const [fetchingVehicleData, setFetchingVehicleData] = useState(false);

  /** =========================
   * CUSTOMER DROPDOWN STATES
   ========================= */
  const [showConsignorDropdown, setShowConsignorDropdown] = useState(false);
  const [showConsigneeDropdown, setShowConsigneeDropdown] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [filteredConsignors, setFilteredConsignors] = useState([]);
  const [filteredConsignees, setFilteredConsignees] = useState([]);
  const consignorDropdownRef = useRef(null);
  const consigneeDropdownRef = useRef(null);

  /** =========================
   * ADDRESS TITLE DROPDOWN STATES
   ========================= */
  const [showConsignorAddressDropdown, setShowConsignorAddressDropdown] = useState(false);
  const [showConsigneeAddressDropdown, setShowConsigneeAddressDropdown] = useState(false);
  const [consignorAddresses, setConsignorAddresses] = useState([]);
  const [consigneeAddresses, setConsigneeAddresses] = useState([]);
  const consignorAddressRef = useRef(null);
  const consigneeAddressRef = useRef(null);

  /** =========================
   * HEADER STATE - ADDED SUB-COMPANY
   ========================= */
  const generateLRNo = () => {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `LR-${year}${month}${day}-${random}`;
  };

  const getCurrentDateFormatted = () => {
    const date = new Date();
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const [header, setHeader] = useState({
    orderNo: "",
    partyName: "",
    orderType: "Sales",
    plantCode: "",
    plantName: "",
    hiredOwned: "Hired",
    vendorCode: "",
    vendorName: "",
    from: "",
    fromState: "",
    to: "",
    taluka: "",
    district: "",
    state: "",
    vehicleNo: "",
    partyNo: "",
    lrNo: generateLRNo(),
    lrDate: getCurrentDateFormatted(),
    unit: "MT",
    status: "Pending",
    lcStatus: "Not LC",
    lrType: "Normal",
    vehicleReach: "Not Reach",
    verification: "Not Verified",
    // vehicleUnloadedDate: "",
    // remarks: "",
    // ✅ ADD SUB-COMPANY FIELDS
    subCompanyId: "",
    subCompanyName: "",
    subCompanyCode: ""
  });

  const orderRowInfo = useMemo(() => {
    const used = new Set();
    return orderRows.map((row) => {
      let lr = existingLrs.find((l) => l.orderRowId && String(l.orderRowId) === String(row._id)) || null;
      if (!lr) {
        // Older LR without a row id: covers the first row with the same order and destination
        lr = existingLrs.find((l) => !l.orderRowId && !used.has(l._id)
          && normText(l.header?.orderNo) === normText(header.orderNo)
          && normText(l.header?.to) === normText(row.toName || row.to)) || null;
        if (lr) used.add(lr._id);
      }
      return { row, lr };
    });
  }, [orderRows, existingLrs, header.orderNo]);

  /** =========================
   * CONSIGNOR/CONSIGNEE STATE
   ========================= */
  const [consignor, setConsignor] = useState({
    name: "",
    address: "",
    customerId: "",
    selectedAddressTitle: ""
  });

  const [consignee, setConsignee] = useState({
    name: "",
    address: "",
    customerId: "",
    gstNumber: "",
    selectedAddressTitle: ""
  });

  /** =========================
   * INVOICE/BOE STATE
   ========================= */
  useEffect(() => { setConsignor(p => resolveParty(p, customers)); }, [customers, consignor.customerId, consignor.name, consignor.address, consignor.selectedAddressTitle]);
  useEffect(() => { setConsignee(p => resolveParty(p, customers)); }, [customers, consignee.customerId, consignee.name, consignee.address, consignee.selectedAddressTitle]);

  const [invoice, setInvoice] = useState({
    boeInvoice: "As Per Invoice",
    boeInvoiceNo: "",
    boeInvoiceDate: "",
    invoiceValue: "",
    file: null
  });

  /** =========================
   * E-WAYBILL & CONTAINER STATE
   ========================= */
  const [ewaybill, setEwaybill] = useState({
    status: "",
    ewaybillNo: "",
    expiryDate: "",
    containerNo: "",
  });
  const [ewbScan, setEwbScan] = useState("idle"); // idle | scanning | found | notfound | unavailable

  const invoiceScanRef = useRef(0);
  const [invoiceExtractionMessage, setInvoiceExtractionMessage] = useState("");
  const handleInvoiceFile = async (f) => {
    const scan = ++invoiceScanRef.current;
    setInvoice(p => {
      const next = { ...p, file: f, extraction: null, ewaybillData: p.file?.filePath === f?.filePath ? p.ewaybillData : null };
      if (p.file?.filePath !== f?.filePath && p.extraction?.invoice) {
        for (const key of ["boeInvoiceNo", "boeInvoiceDate", "invoiceValue"]) {
          if (p[key] === p.extraction.invoice[key]) next[key] = "";
        }
      }
      return next;
    });
    setInvoiceExtractionMessage("");
    if (!f) { setEwbScan("idle"); return; }
    setEwbScan("scanning");
    try {
      const res = await fetch("/api/consignment-note/extract-ewaybill", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: JSON.stringify({ filePath: f.filePath }),
      });
      const d = await res.json();
      if (scan !== invoiceScanRef.current) return;
      setInvoiceExtractionMessage(d.message || (d.warnings || []).join(" "));
      if (!res.ok || !d.success || d.ocr !== "ok") { setEwbScan("unavailable"); return; }
      setInvoice(p => ({ ...p, ...(p.boeInvoice !== "As Per Invoice" ? {} : d.invoice), extraction: d.extraction }));
      if (d.found) {
        setEwaybill(p => {
          if (p.ewaybillNo && p.ewaybillNo !== d.ewaybillNo) {
            return p;
          }
          return { ...p, status: "Provided by Customer", ewaybillNo: d.ewaybillNo, expiryDate: d.expiryDate || p.expiryDate };
        });
        setEwbScan("found");
        setInvoiceExtractionMessage(previous => `Invoice details extracted. E-way bill ${d.ewaybillNo} appears on this invoice; check it against any existing LR number. ${previous}`);
      } else {
        // Default a new, unclassified LR; never replace an existing number or manual choice.
        setEwaybill(p => p.ewaybillNo || p.status ? p : { ...p, status: "To Be Generated" });
        setEwbScan("notfound");
      }
    } catch {
      if (scan === invoiceScanRef.current) { setEwbScan("unavailable"); setInvoiceExtractionMessage("Automatic extraction failed. You can enter invoice details manually."); }
    }
  };
  /** =========================
   * PRODUCT ROWS FOR EACH PACK TYPE
   ========================= */
  const [palletizationRows, setPalletizationRows] = useState([defaultPalletizationRow()]);
  const [uniformRows, setUniformRows] = useState([defaultUniformRow()]);
  const [looseCargoRows, setLooseCargoRows] = useState([defaultLooseCargoRow()]);
  const [nonUniformRows, setNonUniformRows] = useState([defaultNonUniformRow()]);

  /** =========================
   * FETCH SUB-COMPANIES
   ========================= */
  const fetchSubCompanies = async () => {
    setSubCompaniesLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('No token found');
        setSubCompanies([]);
        return;
      }

      const res = await fetch('/api/subcompanies', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data = await res.json();
      console.log('Sub-Companies API response:', data);

      if (data.success && Array.isArray(data.data)) {
        setSubCompanies(data.data);
        console.log(`✅ Loaded ${data.data.length} sub-companies`);
      } else {
        setSubCompanies([]);
      }
    } catch (error) {
      console.error('Error fetching sub-companies:', error);
      setSubCompanies([]);
      setApiError('Failed to load sub-companies: ' + error.message);
    } finally {
      setSubCompaniesLoading(false);
    }
  };

  /** =========================
   * FETCH ORDERS FROM API
   ========================= */
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('No token found');
        setAllOrders([]);
        return;
      }

      const res = await fetch('/api/order-panel?table=true&openOnly=true', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data = await res.json();
      console.log('Orders API response:', data);

      const vnnOrdersRes = await fetch('/api/consignment-note/reference-data?lookup=vnnOrders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!vnnOrdersRes.ok) throw new Error(`Vehicle Negotiation lookup returned ${vnnOrdersRes.status}`);
      const vnnOrdersData = await vnnOrdersRes.json();
      if (!vnnOrdersData.success) throw new Error(vnnOrdersData.message || 'Failed to load approved and placed Vehicle Negotiation orders');
      const eligibleRows = vnnOrdersData.data?.eligibleRows || [];
      setLrEligibleRows(eligibleRows);

      // Collect order numbers that already have an approved/completed LR
      const approvedRowIds = new Set();
      const legacyKeys = new Set();
      let allLrs = []; // every existing LR, used for the LR details / remaining weight in the dropdown
      try {
        const lrRes = await fetch('/api/consignment-note', { headers: { Authorization: `Bearer ${token}` } });
        if (lrRes.ok) {
          const lrData = await lrRes.json();
          allLrs = Array.isArray(lrData.data) ? lrData.data : [];
          setExistingLrs(allLrs);
          allLrs.forEach((n) => {
            if (!HIDE_ORDER_IF_LR_STATUS.includes(n.header?.status)) return;
            if (n.orderRowId) approvedRowIds.add(String(n.orderRowId));
            else legacyKeys.add(`${normText(n.header?.orderNo)}|${normText(n.header?.to)}`);
          });
        }
      } catch (e) {
        console.warn('Could not load existing LRs, showing all orders', e);
      }

      if (data.success && Array.isArray(data.data)) {
        // Does this order row already have a live LR? (by row id, or by order no + destination for old LRs)
        const rowLr = (o) => allLrs.find((l) =>
          !IGNORE_LR_STATUS_FOR_WEIGHT.includes(l.header?.status || 'Pending') && (
            (l.orderRowId && String(l.orderRowId) === String(o.originalRowId)) ||
            (!l.orderRowId
              && normText(l.header?.orderNo) === normText(o.orderNo || o.orderPanelNo)
              && normText(l.header?.to) === normText(o.to))
          ));

        const stats = {};
        data.data.forEach((o) => {
          const no = normText(o.orderNo || o.orderPanelNo);
          const s = stats[no] || (stats[no] = { rows: 0, total: 0, used: 0, done: 0, lrs: [] });
          const w = Number(o.weight) || 0;
          s.rows += 1;
          s.total += w;
          if (rowLr(o)) {            // this row already has an LR (Pending counts)
            s.done += 1;
            s.used += w;             // use the row's own weight, not the LR's pack-data total
          }
        });
        allLrs.forEach((l) => {
          const s = stats[normText(l.header?.orderNo)];
          if (s) s.lrs.push({ lrNo: l.lrNo, status: l.header?.status || 'Pending', weight: Number(l.totalWeight) || 0 });
        });

        const seen = new Set();
        const availableOrders = data.data
          .filter((o) => {
            const no = normText(o.orderNo || o.orderPanelNo);
            if (!eligibleRows.some(row => normText(row.orderNo) === no && (!row.orderRowId || String(row.orderRowId) === String(o.originalRowId)))) return false;
            const covered = (o.originalRowId && approvedRowIds.has(String(o.originalRowId)))
              || legacyKeys.has(`${no}|${normText(o.to)}`);
            if (covered || seen.has(no)) return false;
            seen.add(no);
            return true;
          })
          .map((o) => ({ ...o, stats: stats[normText(o.orderNo || o.orderPanelNo)] }));
        setAllOrders(availableOrders);
        setFilteredOrders(availableOrders);
      } else {
        setAllOrders([]);
        setFilteredOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setAllOrders([]);
      setFilteredOrders([]);
      setApiError('Failed to load orders: ' + error.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  /** =========================
   * FETCH VEHICLE NEGOTIATION BY ORDER NUMBER
   ========================= */
  const fetchVehicleNegotiationByOrder = async (orderNo) => {
    setFetchingVehicleData(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('No token found');
        return null;
      }

      const res = await fetch(`/api/consignment-note/reference-data?orderNo=${encodeURIComponent(orderNo)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data = await res.json();
      const vehicleNegotiation = data.data?.vehicleNegotiation;
      if (data.success && vehicleNegotiation) {
        console.log('✅ Found linked vehicle negotiation data:', vehicleNegotiation);
        setVehicleNegotiationData(vehicleNegotiation);
        return vehicleNegotiation;
      }

      setVehicleNegotiationData(null);
      return null;
    } catch (error) {
      console.error('Error fetching vehicle negotiation:', error);
      setVehicleNegotiationData(null);
      return null;
    } finally {
      setFetchingVehicleData(false);
    }
  };

  /** =========================
   * FETCH CUSTOMERS FROM API
   ========================= */
  const fetchCustomers = async () => {
    setCustomersLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('No token found');
        setCustomers([]);
        return;
      }

      const res = await fetch('/api/customers', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data = await res.json();
      console.log('Customers API response:', data);

      if (data.success && Array.isArray(data.data)) {
        const customersWithAddress = data.data.map(customer => ({
          ...customer,
          address: customer.address || customer.billingAddress || customer.shippingAddress || customer.customerAddress || ''
        }));
        setCustomers(customersWithAddress);
        setFilteredConsignors(customersWithAddress);
        setFilteredConsignees(customersWithAddress);
        console.log(`✅ Loaded ${customersWithAddress.length} customers`);
      } else {
        setCustomers([]);
        setFilteredConsignors([]);
        setFilteredConsignees([]);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      setCustomers([]);
      setFilteredConsignors([]);
      setFilteredConsignees([]);
    } finally {
      setCustomersLoading(false);
    }
  };

  /** =========================
   * HELPER FUNCTION TO EXTRACT ADDRESSES FROM CUSTOMER
   ========================= */
  const extractAddressesFromCustomer = (customer) => {
    const addresses = [];

    if (customer.billingAddresses && Array.isArray(customer.billingAddresses)) {
      customer.billingAddresses.forEach((addr, idx) => {
        if (addr.address1 || addr.address2 || addr.city) {
          const addressText = `${addr.address1 || ''} ${addr.address2 || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pin || ''}`.trim();
          if (addressText) {
            addresses.push({
              ...addressPartyFields(addr),
              title: addr.title || `Billing Address ${idx + 1}`,
              address: addressText,
              type: 'billing',
              gstNumber: addr.gstNumber || ''
            });
          }
        }
      });
    }

    if (customer.shippingAddresses && Array.isArray(customer.shippingAddresses)) {
      customer.shippingAddresses.forEach((addr, idx) => {
        if (addr.address1 || addr.address2 || addr.city) {
          const addressText = `${addr.address1 || ''} ${addr.address2 || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pin || ''}`.trim();
          if (addressText) {
            addresses.push({
              ...addressPartyFields(addr),
              title: addr.title || `Shipping Address ${idx + 1}`,
              address: addressText,
              type: 'shipping',
              gstNumber: addr.gstNumber || ''
            });
          }
        }
      });
    }

    if (addresses.length === 0) {
      const oldAddress = customer.address || customer.billingAddress || customer.shippingAddress || customer.customerAddress || '';
      if (oldAddress) {
        addresses.push({
          title: 'Default Address',
          address: oldAddress,
          type: 'default',
          gstNumber: ''
        });
      }
    }

    return addresses;
  };

  /** =========================
   * LOAD DATA ON MOUNT
   ========================= */
  useEffect(() => {
    fetchOrders();
    fetchCustomers();
    fetchSubCompanies();
  }, []);

  // When LR is opened from Loading Info, resolve its source order and run the
  // same order-selection path used by the normal dropdown.
  useEffect(() => {
    const loadingInfoNo = new URLSearchParams(window.location.search).get('loadingInfoNo');
    if (!loadingInfoNo || autoLoadingInfoOrderRef.current || !allOrders.length) return;

    const loadSourceOrder = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/loading-panel?vehicleArrivalNo=${encodeURIComponent(loadingInfoNo)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Loading Info could not be loaded');

        const sourceOrderNo = data.data?.orderRows?.[0]?.orderNo || data.data?.orderRows?.[0]?.orderPanelNo;
        if (!sourceOrderNo) throw new Error('The selected Loading Info has no order number');

        const sourceOrder = allOrders.find((order) =>
          String(order.orderNo || order.orderPanelNo || '').trim().toLowerCase() === String(sourceOrderNo).trim().toLowerCase()
        );
        if (!sourceOrder) throw new Error(`Order ${sourceOrderNo} is not available for LR creation`);

        autoLoadingInfoOrderRef.current = true;
        await handleSelectOrder(sourceOrder, { silent: true });
      } catch (error) {
        console.error('Unable to auto-load the Loading Info order:', error);
        setApiError(error.message);
      }
    };

    loadSourceOrder();
  }, [allOrders]);

  /** =========================
   * ORDER SEARCH HANDLERS
   ========================= */
  useEffect(() => {
    if (!pendingOrderNo || !allOrders.length) return;
    const selectedOrder = allOrders.find((order) =>
      normText(order.orderNo || order.orderPanelNo) === normText(pendingOrderNo)
    );
    if (selectedOrder) handleSelectOrder(selectedOrder, { silent: true });
  }, [pendingOrderNo, allOrders]);

  const handleOrderSearch = (query) => {
    setHeader(prev => ({ ...prev, orderNo: query }));

    if (!allOrders || allOrders.length === 0) {
      setFilteredOrders([]);
      return;
    }

    if (query.trim() === "") {
      setFilteredOrders(allOrders);
    } else {
      const filtered = allOrders.filter(order => {
        const orderNo = order.orderNo || order.orderPanelNo;
        return orderNo?.toLowerCase().includes(query.toLowerCase());
      });
      setFilteredOrders(filtered);
    }
  };

  const handleSelectOrder = async (order, { silent = false, selectedRowId: requestedRowId = '', selectedRow: requestedRow = null } = {}) => {
    setFetchingOrder(true);

    try {
      const token = localStorage.getItem('token');
      const orderId = order.originalOrderId || order._id;

      let fullOrder = order;

      if (orderId) {
        const res = await fetch(`/api/order-panel?id=${orderId}&openOnly=true`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (!res.ok || !data.success || !data.data) {
          throw new Error(data.message || 'Unable to load the selected order details.');
        }
        fullOrder = data.data;
      }

      console.log('Selected Order Details:', fullOrder);

      const orderNo = fullOrder.orderPanelNo || fullOrder.orderNo || order.orderNo || '';
      const partyName = fullOrder.partyName || fullOrder.customerName || order.partyName || '';

      const planRows = (Array.isArray(fullOrder.plantRows) ? fullOrder.plantRows : []).filter(row => lrEligibleRows.some(eligible => normText(eligible.orderNo) === normText(orderNo) && (!eligible.orderRowId || String(eligible.orderRowId) === String(row._id))));
      setOrderRows(planRows);
      const isTaken = (r) => existingLrs.some((l) =>
        (l.orderRowId && String(l.orderRowId) === String(r._id)) ||
        (!l.orderRowId && normText(l.header?.orderNo) === normText(orderNo) && normText(l.header?.to) === normText(r.toName || r.to)));
      const sameDrop = (a, b) => a && b
        && normText(a.toName || a.to || a.cityName || a.city) === normText(b.toName || b.to || b.cityName || b.city)
        && normText(a.fromName || a.from) === normText(b.fromName || b.from)
        && normText(a.talukaName || a.taluka) === normText(b.talukaName || b.taluka);
      const pickedRow =
        planRows.find((r) => String(r._id) === String(requestedRowId) && !isTaken(r)) ||
        planRows.find((r) => sameDrop(r, requestedRow) && !isTaken(r)) ||
        planRows.find((r) => String(r._id) === String(order.originalRowId) && !isTaken(r)) ||
        planRows.find((r) => !isTaken(r)) ||
        planRows[0] || requestedRow;
      setSelectedRowId(pickedRow ? String(pickedRow._id) : '');
      const eligibleDropRows = planRows.filter((row) => row.toName || row.to || row.cityName || row.city);
      const singleDropId = eligibleDropRows.length === 1 ? String(eligibleDropRows[0]._id) : '';
      const selectedDropId = pickedRow ? String(pickedRow._id) : '';
      const packsForSelectedDrop = (rows = []) => rows.filter((item) => {
        const linkedId = item.plantRowId ? String(item.plantRowId) : '';
        return linkedId ? linkedId === selectedDropId : Boolean(singleDropId && singleDropId === selectedDropId);
      });

      let plantCode = '';
      let plantName = '';

      if (fullOrder.plantRows && fullOrder.plantRows.length > 0) {
        const firstRow = pickedRow;;
        plantCode = firstRow.plantCodeValue || firstRow.plantCode || '';
        plantName = firstRow.plantName || '';
      }

      let fromLocation = fullOrder.from || order.from || '';
      let fromState = '';
      let toLocation = fullOrder.to || order.to || '';
      let locationRemark = '';
      let taluka = fullOrder.taluka || order.taluka || '';
      let district = fullOrder.district || order.district || '';
      let state = fullOrder.state || order.state || '';

      if (fullOrder.plantRows && fullOrder.plantRows.length > 0) {
        const firstRow = pickedRow || fullOrder.plantRows[0];
        fromLocation = firstRow.fromName || firstRow.from || fromLocation;
        fromState = firstRow.fromState || '';
        toLocation = firstRow.toName || firstRow.to || toLocation;
        locationRemark = firstRow.locationRemark || '';
        taluka = firstRow.talukaName || firstRow.taluka || taluka;
        district = firstRow.districtName || firstRow.district || district;
        state = firstRow.stateName || firstRow.state || state;
      }

      // ✅ Get sub-company from order
      const subCompanyName = fullOrder.subCompanyName || '';
      const subCompanyCode = fullOrder.subCompanyCode || '';
      const subCompanyId = fullOrder.subCompanyId || '';

      const vehicleData = await fetchVehicleNegotiationByOrder(orderNo);

      if (vehicleData && vehicleData.approval) {
        console.log('🚛 Applying vehicle negotiation data:', vehicleData.approval);

        setHeader(prev => ({
          ...prev,
          orderNo: orderNo,
          partyName: partyName,
          plantCode: plantCode,
          plantName: plantName,
          from: fromLocation,
          fromState: fromState,
          to: toLocation,
          locationRemark,
          taluka: taluka,
          district: district,
          state: state,
          vendorCode: vehicleData.approval.vendorCode || prev.vendorCode,
          vendorName: vehicleData.approval.vendorName || prev.vendorName,
          vehicleNo: vehicleData.approval.vehicleNo || prev.vehicleNo,
          partyNo: vehicleData.approval.mobile || prev.partyNo,
          lcStatus: vehicleData.approval.lcStatus || prev.lcStatus,
          // ✅ Set sub-company
          subCompanyId: subCompanyId || prev.subCompanyId,
          subCompanyName: subCompanyName || prev.subCompanyName,
          subCompanyCode: subCompanyCode || prev.subCompanyCode
        }));
      } else {
        setHeader(prev => ({
          ...prev,
          orderNo: orderNo,
          partyName: partyName,
          plantCode: plantCode,
          plantName: plantName,
          from: fromLocation,
          fromState: fromState,
          to: toLocation,
          locationRemark,
          taluka: taluka,
          district: district,
          state: state,
          // ✅ Set sub-company
          subCompanyId: subCompanyId || prev.subCompanyId,
          subCompanyName: subCompanyName || prev.subCompanyName,
          subCompanyCode: subCompanyCode || prev.subCompanyCode
        }));
      }

      setConsignor(prev => ({
        ...prev,
        name: partyName
      }));

      setIsReadOnly(true);

      setPalletizationRows([]);
      setUniformRows([]);
      setLooseCargoRows([]);
      setNonUniformRows([]);

      if (fullOrder.packData) {
        if (fullOrder.packData.PALLETIZATION && fullOrder.packData.PALLETIZATION.length > 0) {
          const palletRows = packsForSelectedDrop(fullOrder.packData.PALLETIZATION).map(item => patchPkgs({
            _id: uid(),
            packType: "PALLETIZATION",
            noOfPallets: item.noOfPallets?.toString() || "",
            unitPerPallets: item.unitPerPallets?.toString() || "",
            totalPkgs: item.totalPkgs?.toString() || "",
            pkgsType: item.pkgsType || "",
            uom: item.uom || "MT",
            skuSize: item.skuSize || "",
            packWeight: item.packWeight?.toString() || "",
            productName: item.productName || "",
            wtLtr: item.wtLtr?.toString() || "",
            actualWt: item.actualWt?.toString() || "",
            chargedWt: item.chargedWt?.toString() || "",
            wtUom: item.wtUom || "MT",
          }));
          setPalletizationRows(palletRows);
        }

        if (fullOrder.packData['UNIFORM - BAGS/BOXES'] && fullOrder.packData['UNIFORM - BAGS/BOXES'].length > 0) {
          const uniformRowsData = packsForSelectedDrop(fullOrder.packData['UNIFORM - BAGS/BOXES']).map(item => patchPkgs({
            _id: uid(),
            packType: "UNIFORM - BAGS/BOXES",
            totalPkgs: item.totalPkgs?.toString() || "",
            pkgsType: item.pkgsType || "",
            uom: item.uom || "",
            skuSize: item.skuSize || "",
            packWeight: item.packWeight?.toString() || "",
            productName: item.productName || "",
            wtLtr: item.wtLtr?.toString() || "",
            actualWt: item.actualWt?.toString() || "",
            chargedWt: item.chargedWt?.toString() || "",
            wtUom: item.wtUom || "MT",
          }));
          setUniformRows(uniformRowsData);
        }

        if (fullOrder.packData['LOOSE - CARGO'] && fullOrder.packData['LOOSE - CARGO'].length > 0) {
          const looseRowsData = packsForSelectedDrop(fullOrder.packData['LOOSE - CARGO']).map(item => ({
            _id: uid(),
            packType: "LOOSE - CARGO",
            uom: item.uom || "MT",
            productName: item.productName || "",
            actualWt: item.actualWt?.toString() || "",
            chargedWt: item.chargedWt?.toString() || "",
          }));
          setLooseCargoRows(looseRowsData);
        }

        if (fullOrder.packData['NON-UNIFORM - GENERAL CARGO'] && fullOrder.packData['NON-UNIFORM - GENERAL CARGO'].length > 0) {
          const nonUniformRowsData = packsForSelectedDrop(fullOrder.packData['NON-UNIFORM - GENERAL CARGO']).map(item => ({
            _id: uid(),
            packType: "NON-UNIFORM - GENERAL CARGO",
            nos: item.nos?.toString() || "",
            productName: item.productName || "",
            uom: item.uom || "MT",
            length: item.length?.toString() || "",
            width: item.width?.toString() || "",
            height: item.height?.toString() || "",
            actualWt: item.actualWt?.toString() || "",
            chargedWt: item.chargedWt?.toString() || "",
          }));
          setNonUniformRows(nonUniformRowsData);
        }
      }

      const vehicleInfo = vehicleData?.approval?.vehicleNo ?
        `\n🚛 Vehicle: ${vehicleData.approval.vehicleNo}\n👤 Vendor: ${vehicleData.approval.vendorName || 'N/A'}\n📱 Mobile: ${vehicleData.approval.mobile || 'N/A'}` : '';

      const subCompanyInfo = subCompanyName ? `\n🏢 Sub-Company: ${subCompanyName} (${subCompanyCode})` : '';

      if (!silent) {
        alert(`✅ Order ${orderNo} loaded successfully!${vehicleInfo}${subCompanyInfo}\nData is now read-only.`);
      }

    } catch (error) {
      console.error('Error fetching order details:', error);
      alert(`❌ Failed to load order details: ${error.message}`);
    } finally {
      setFetchingOrder(false);
      setShowOrderDropdown(false);
    }
  };

  const chooseOrderRow = (row) => {
    const selectedOrder = allOrders.find((order) => normText(order.orderNo || order.orderPanelNo) === normText(header.orderNo));
    if (selectedOrder) {
      setSelectedRowId(String(row._id));
      setHeader((p) => ({ ...p, plantCode: row.plantCodeValue || row.plantCode || p.plantCode, plantName: row.plantName || p.plantName, from: row.fromName || row.from || p.from, fromState: row.fromState || '', to: row.toName || row.to || p.to, locationRemark: row?.locationRemark || '', taluka: row.talukaName || row.taluka || '', district: row.districtName || row.district || '', state: row.stateName || row.state || '' }));
      handleSelectOrder(selectedOrder, { silent: true, selectedRowId: String(row._id), selectedRow: row });
      return;
    }
    setSelectedRowId(String(row._id));
    setHeader((p) => ({ ...p, plantCode: row.plantCodeValue || row.plantCode || p.plantCode, plantName: row.plantName || p.plantName, from: row.fromName || row.from || p.from, fromState: row.fromState || '', to: row.toName || row.to || p.to, locationRemark: row?.locationRemark || '', taluka: row.talukaName || row.taluka || '', district: row.districtName || row.district || '', state: row.stateName || row.state || '' }));
  };
  // Real row data for the listed orders (the table list only has a summary row)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    filteredOrders.slice(0, 40).forEach(async (o) => {
      const key = normText(o.orderNo || o.orderPanelNo);
      if (requestedOrdersRef.current.has(key)) return;
      requestedOrdersRef.current.add(key);

      // same id order as handleSelectOrder, which is known to work
      const ids = [...new Set([o._id, o.originalOrderId].filter(Boolean))];
      for (const id of ids) {
        try {
          const res = await fetch(`/api/order-panel?id=${id}&openOnly=true`, { headers: { Authorization: `Bearer ${token}` } });
          const d = await res.json();
          console.log('[LR dropdown] rows request', key, id, res.status, d);
          if (d.success && Array.isArray(d.data?.plantRows) && d.data.plantRows.length > 0) {
            setOrderPlantRows((p) => ({ ...p, [key]: d.data.plantRows }));
            return;
          }
        } catch (err) {
          console.warn('[LR dropdown] rows request failed', key, id, err);
        }
      }
      requestedOrdersRef.current.delete(key); // retry on the next search
    });
  }, [filteredOrders]);

  // null until the real rows have loaded
  const statsFor = (order) => {
    const key = normText(order.orderNo || order.orderPanelNo);
    const rows = orderPlantRows[key];
    if (!rows) return null;
    let total = 0, used = 0, done = 0;
    rows.forEach((r) => {
      const w = Number(r.weight) || 0;
      total += w;
      const lr = existingLrs.find((l) =>
        !IGNORE_LR_STATUS_FOR_WEIGHT.includes(l.header?.status || 'Pending') && (
          (l.orderRowId && String(l.orderRowId) === String(r._id)) ||
          (!l.orderRowId && normText(l.header?.orderNo) === key && normText(l.header?.to) === normText(r.toName || r.to))
        ));
      if (lr) { used += w; done += 1; }
    });
    return { ...(order.stats || { lrs: [] }), rows: rows.length, total, used, done };
  };

  // hide an order only once its real rows are loaded and every row has a live LR
  const visibleOrders = filteredOrders.filter((o) => {
    const s = statsFor(o);
    return !s || !(s.rows > 0 && s.done >= s.rows);
  });

  const handleOrderInputFocus = () => {
    if (!showOrderDropdown && allOrders && allOrders.length > 0) {
      setFilteredOrders(allOrders);
      setShowOrderDropdown(true);
    } else if (!allOrders || allOrders.length === 0) {
      fetchOrders();
    }
  };

  const handleOrderInputBlur = () => {
    setTimeout(() => {
      if (orderDropdownRef.current && !orderDropdownRef.current.contains(document.activeElement)) {
        setShowOrderDropdown(false);
      }
    }, 200);
  };

  /** =========================
   * CUSTOMER DROPDOWN HANDLERS
   ========================= */
  const handleConsignorSearch = (query) => {
    setConsignor(prev => ({ ...prev, name: query }));

    if (!customers || customers.length === 0) {
      setFilteredConsignors([]);
      return;
    }

    if (query.trim() === "") {
      setFilteredConsignors(customers);
    } else {
      const filtered = customers.filter(customer =>
        customer.customerName?.toLowerCase().includes(query.toLowerCase()) ||
        customer.customerCode?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredConsignors(filtered);
    }
  };

  const handleSelectConsignor = (customer) => {
    const addresses = extractAddressesFromCustomer(customer);

    setConsignor({
      ...addressPartyFields(addresses[0]),
      name: customer.customerName,
      address: addresses.length > 0 ? addresses[0].address : '',
      customerId: customer._id,
      gstNumber: addresses[0]?.gstNumber || '',
      selectedAddressTitle: addresses.length > 0 ? addresses[0].title : ''
    });

    setConsignorAddresses(addresses);
    setShowConsignorDropdown(false);
  };

  const handleConsignorInputFocus = () => {
    if (!showConsignorDropdown) {
      if (customers.length === 0) {
        fetchCustomers();
      } else {
        setFilteredConsignors(customers);
        setShowConsignorDropdown(true);
      }
    }
  };

  const handleConsignorInputBlur = () => {
    setTimeout(() => {
      if (consignorDropdownRef.current && !consignorDropdownRef.current.contains(document.activeElement)) {
        setShowConsignorDropdown(false);
      }
    }, 200);
  };

  const handleSelectConsignorAddress = (addressObj) => {
    setConsignor(prev => ({
      ...prev,
      ...addressPartyFields(addressObj),
      address: addressObj.address,
      gstNumber: addressObj.gstNumber || '',
      selectedAddressTitle: addressObj.title
    }));
    setShowConsignorAddressDropdown(false);
  };

  const handleConsigneeSearch = (query) => {
    setConsignee(prev => ({ ...prev, name: query }));

    if (!customers || customers.length === 0) {
      setFilteredConsignees([]);
      return;
    }

    if (query.trim() === "") {
      setFilteredConsignees(customers);
    } else {
      const filtered = customers.filter(customer =>
        customer.customerName?.toLowerCase().includes(query.toLowerCase()) ||
        customer.customerCode?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredConsignees(filtered);
    }
  };

  const handleSelectConsignee = (customer) => {
    const addresses = extractAddressesFromCustomer(customer);

    setConsignee({
      ...addressPartyFields(addresses[0]),
      name: customer.customerName,
      address: addresses.length > 0 ? addresses[0].address : '',
      customerId: customer._id,
      gstNumber: addresses.length > 0 ? addresses[0].gstNumber : (customer.gstNumber || ''),
      selectedAddressTitle: addresses.length > 0 ? addresses[0].title : ''
    });

    setConsigneeAddresses(addresses);
    setShowConsigneeDropdown(false);
  };

  const handleConsigneeInputFocus = () => {
    if (!showConsigneeDropdown) {
      if (customers.length === 0) {
        fetchCustomers();
      } else {
        setFilteredConsignees(customers);
        setShowConsigneeDropdown(true);
      }
    }
  };

  const handleConsigneeInputBlur = () => {
    setTimeout(() => {
      if (consigneeDropdownRef.current && !consigneeDropdownRef.current.contains(document.activeElement)) {
        setShowConsigneeDropdown(false);
      }
    }, 200);
  };

  const handleSelectConsigneeAddress = (addressObj) => {
    setConsignee(prev => ({
      ...prev,
      ...addressPartyFields(addressObj),
      address: addressObj.address,
      gstNumber: addressObj.gstNumber || '',
      selectedAddressTitle: addressObj.title
    }));
    setShowConsigneeAddressDropdown(false);
  };

  /** =========================
   * CALCULATED VALUES
   ========================= */
  const calculateTotalActualWt = () => {
    let total = 0;
    palletizationRows.forEach(row => total += num(row.actualWt));
    uniformRows.forEach(row => total += num(row.actualWt));
    looseCargoRows.forEach(row => total += num(row.actualWt));
    nonUniformRows.forEach(row => total += num(row.actualWt));
    return total;
  };

  // const handleInvoiceFile = async (e) => {
  //   const file = e.target.files?.[0]; e.target.value = "";
  //   if (!file) return;
  //   try {
  //     const fd = new FormData(); fd.append("file", file);
  //     const res = await fetch("/api/consignment-note/upload-invoice", {
  //       method: "POST", headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }, body: fd
  //     });
  //     const d = await res.json().catch(() => null);
  //     if (!res.ok || !d?.success) return alert(d?.message || `Upload failed (HTTP ${res.status})`);
  //     setInvoice(p => ({ ...p, file: d.data }));
  //   } catch (err) {
  //     alert(`Upload failed: ${err.message}`);
  //   }
  // };

  const viewInvoiceFile = async () => {
    const w = window.open("", "_blank"); // open first so pop-up blockers allow it
    try {
      const name = invoice.file.filePath.split("/").pop();
      const res = await fetch(`/api/consignment-note/upload-invoice?name=${encodeURIComponent(name)}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
      if (!res.ok) throw new Error();
      const u = URL.createObjectURL(await res.blob());
      w ? w.location.replace(u) : window.open(u);
      setTimeout(() => URL.revokeObjectURL(u), 300000);
    } catch { w?.close(); alert("Invoice could not be opened."); }
  };

  /** =========================
   * HANDLE SAVE - INCLUDING SUB-COMPANY
   ========================= */
  const [existingLrConflict, setExistingLrConflict] = useState(null);
  const createdNoteIdRef = useRef(null);
  const saveInFlight = useRef(false);
  const handleSave = async (saveMode = 'draft') => {
    if (ewbScan === "scanning") { alert("Please wait for invoice extraction to finish before saving."); return; }
    if (saveInFlight.current) throw new Error('LR save is already in progress.');
    const isDraftSave = saveMode === 'draft';
    if (!isDraftSave && !header.partyName) {
      alert("Please enter party name");
      return;
    }

    if (!isDraftSave && !header.vendorName) {
      alert("Please enter vendor name");
      return;
    }

    if (!isDraftSave && orderRows.length) {
      const info = orderRowInfo.find((x) => String(x.row._id) === selectedRowId);
      if (!info) { alert("Please choose which order row this LR is for"); return; }
      if (info.lr) { alert(`This row already has LR ${info.lr.lrNo}`); return; }
    }

    if (!isDraftSave && !ewaybill.status) { alert("Please select the E-waybill option"); return; }
    const ewbDigits = String(ewaybill.ewaybillNo).replace(/\s/g, "");
    if (!isDraftSave && ewaybill.status === "Provided by Customer" && !/^\d{12}$/.test(ewbDigits)) {
      alert("E-waybill number must be 12 digits"); return;
    }
    if (!isDraftSave && ewaybill.status === "To Be Generated" && ewbDigits && !/^\d{12}$/.test(ewbDigits)) {
      alert("E-waybill number must be 12 digits"); return;
    }
    saveInFlight.current = true;
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error("No authentication token found");
      }

      const payload = {
        saveMode,
        ...(createdNoteIdRef.current ? { id: createdNoteIdRef.current } : {}),
        loadingInfoNo: new URLSearchParams(window.location.search).get('loadingInfoNo') || '',
        orderRowId: selectedRowId || '',
        consignmentBreakdown: (() => {
          const r = orderRows.find((x) => String(x._id) === selectedRowId);
          return r ? [{ orderNo: header.orderNo, from: r.fromName || r.from || header.from, to: r.toName || r.to || header.to, locationRemark: r?.locationRemark || '', weight: Number(r.weight) || 0, unit: header.unit || 'MT' }] : undefined;
        })(),
        header: {
          ...header,
          // ✅ Include sub-company in header
          subCompanyId: header.subCompanyId || '',
          subCompanyName: header.subCompanyName || '',
          subCompanyCode: header.subCompanyCode || ''
        },
        consignor,
        consignee,
        invoice,
        ewaybill,
        lcStatus: header.lcStatus,
        lrType: header.lrType,
        vehicleReach: header.vehicleReach,
        verification: header.verification,
        // vehicleUnloadedDate: header.vehicleUnloadedDate,
        // remarks: header.remarks,
        // ✅ Add sub-company at root level
        subCompanyId: header.subCompanyId || '',
        subCompanyName: header.subCompanyName || '',
        subCompanyCode: header.subCompanyCode || '',
        packData: {
          PALLETIZATION: palletizationRows,
          'UNIFORM - BAGS/BOXES': uniformRows,
          'LOOSE - CARGO': looseCargoRows,
          'NON-UNIFORM - GENERAL CARGO': nonUniformRows
        },
        totalWeight: calculateTotalActualWt(),
        vehicleNegotiationRef: vehicleNegotiationData?._id || null,
        vnnNo: vehicleNegotiationData?.vnnNo || ""
      };

      console.log("Saving consignment note with sub-company:", payload);

      const res = await fetch('/api/consignment-note', {
        method: createdNoteIdRef.current ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        console.error('Non-JSON response:', text.substring(0, 500));
        throw new Error('Server returned an error page. Please check your API endpoint.');
      }

      const data = await res.json();

      if (!res.ok) {
        if (data.code === 'ORDER_ROW_LR_EXISTS') setExistingLrConflict(data.existingNote || null);
        throw new Error(data.message || `Failed to save consignment note: ${res.status}`);
      }

      if (!data.success) throw new Error(data.message || 'Unable to save LR.');
      const savedId = data.data?._id || createdNoteIdRef.current;
      if (!savedId) throw new Error('LR saved without a record ID. Refresh the list before trying again.');
      createdNoteIdRef.current = savedId;
      setExistingLrConflict(null);
      if (isDraftSave) {
        router.push('/admin/Consignment-Note');
        return savedId;
      }

      const subCompanyMsg = header.subCompanyName ? `\n🏢 Sub-Company: ${header.subCompanyName}` : '';
      alert(isDraftSave
        ? `✅ Consignment Note saved as a draft.\nLR No: ${data.data?.lrNo || header.lrNo}${subCompanyMsg}\nOpening the saved LR to continue.`
        : `✅ Consignment Note saved successfully!\nLR No: ${data.data?.lrNo || header.lrNo}${subCompanyMsg}`);

      router.push('/admin/Consignment-Note');

    } catch (error) {
      console.error('Error saving consignment note:', error);
      alert(`❌ Error: ${error.message}`);
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      {/* ===== Sticky Top Bar ===== */}
      <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-full px-4 py-3 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/admin/Consignment-Note')}
                className="text-purple-600 hover:text-purple-800 font-medium text-sm flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to List
              </button>
              <div className="text-lg font-extrabold text-slate-900">
                Create Consignment Note (LR)
              </div>
            </div>
            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
              <span>LR No: {header.lrNo}</span>
              <span>|</span>
              <span>Date: {header.lrDate}</span>
              <span>|</span>
              <span>Status: {header.status}</span>
              <span>|</span>
              <span>LC: {header.lcStatus}</span>
              <span>|</span>
              <span>LR Type: {header.lrType}</span>
              {header.subCompanyName && (
                <>
                  <span>|</span>
                  <span className="text-blue-600 font-medium">🏢 {header.subCompanyName}</span>
                </>
              )}
              {isReadOnly && (
                <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs">
                  🔒 Read Only Mode - Data loaded from Order
                </span>
              )}
              {fetchingOrder && (
                <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs flex items-center">
                  <svg className="animate-spin h-3 w-3 mr-1" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading order...
                </span>
              )}
              {apiError && (
                <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-xs">
                  ⚠️ {apiError}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => handleSave('draft')} disabled={saving || fetchingOrder} className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-2 text-sm font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-60">Save as Draft</button>
            <button
              type="button"
              disabled={fetchingOrder}
              onClick={() => setPreviewNote(makePreviewNote({
                header, consignor, consignee, invoice, ewaybill,
                palletizationRows, uniformRows, looseCargoRows, nonUniformRows,
                loadingInfoNo: new URLSearchParams(window.location.search).get("loadingInfoNo") || "",
              }))}
              className="rounded-xl border border-blue-300 bg-white px-5 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
            >
              👁 Preview LR
            </button>
            <button
              onClick={() => handleSave('draft')}
              disabled={saving || fetchingOrder}
              className={`rounded-xl px-5 py-2 text-sm font-bold text-white transition ${saving || fetchingOrder
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : 'Save LR'}
            </button>
          </div>
        </div>
      </div>

      {/* ===== Main Content ===== */}
      <div className="mx-auto max-w-full p-4">
        {existingLrConflict && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p>{existingLrConflict.isDraft ? 'Draft LR' : 'LR'} <strong>{existingLrConflict.lrNo}</strong> already exists for this order row. Continue in that record. Values entered here have not been saved.</p>
          <button type="button" onClick={() => router.push(`/admin/Consignment-Note/${existingLrConflict.id}`)} className="rounded-xl bg-purple-600 px-4 py-2 font-bold text-white hover:bg-purple-700">Open existing {existingLrConflict.isDraft ? 'draft' : 'LR'}</button>
        </div>}
        {/* ===== Order Selection ===== */}
        <Card title="Select Order">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-4 relative" ref={orderDropdownRef}>
              <label className="text-xs font-bold text-slate-600">Order No *</label>
              <div className="relative">
                <input
                  type="text"
                  value={header.orderNo}
                  onChange={(e) => handleOrderSearch(e.target.value)}
                  onFocus={handleOrderInputFocus}
                  onBlur={handleOrderInputBlur}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 pr-8"
                  placeholder="Search order no..."
                  readOnly={isReadOnly}
                />
                {ordersLoading && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <svg className="animate-spin h-4 w-4 text-purple-500" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                )}
              </div>
              {showOrderDropdown && !isReadOnly && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-80 overflow-y-auto">
                  {ordersLoading ? (
                    <div className="p-3 text-center text-sm text-slate-500">Loading orders...</div>
                  ) : visibleOrders.length > 0 ? (
                    visibleOrders.map((order, index) => {
                      const st = statsFor(order);
                      return (
                        <div
                          key={order._id || index}
                          onMouseDown={() => handleSelectOrder(order)}
                          className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
                        >
                          <div className="font-medium text-slate-800">
                            {order.orderNo || order.orderPanelNo}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Party: {order.partyName || order.customerName || 'N/A'}
                          </div>
                          <div className="text-xs text-slate-400">
                            From: {order.from || 'N/A'} → To: {destinationLabel(order, order.to || 'N/A')}
                          </div>
                          {order.subCompanyName && (
                            <div className="text-xs text-blue-600 mt-0.5">
                              🏢 {order.subCompanyName}
                            </div>
                          )}

                          {/* ===== LR details + remaining weight for this order ===== */}
                          {!st && (
                            <div className="mt-1.5 text-[11px] text-slate-400">Loading order rows…</div>
                          )}
                          {st && (
                            <div className="mt-1.5">
                              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                                  Total {Math.round(st.total * 1000) / 1000} MT
                                </span>
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                                  LR made {Math.round(st.used * 1000) / 1000} MT
                                </span>
                                <span className="rounded bg-green-100 px-1.5 py-0.5 text-green-800">
                                  Remaining {Math.round(Math.max(st.total - st.used, 0) * 1000) / 1000} MT
                                </span>
                                <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-800">
                                  {Math.max(st.rows - st.done, 0)} of {st.rows} rows pending
                                </span>
                              </div>
                              {st.lrs?.length > 0 ? (
                                <div className="mt-1 space-y-0.5">
                                  {st.lrs.slice(0, 3).map((lr) => (
                                    <div key={lr.lrNo} className="text-[11px] text-slate-500">
                                      {lr.lrNo} · {lr.status}{lr.weight ? ` · ${Math.round(lr.weight * 1000) / 1000} MT` : ''}
                                    </div>
                                  ))}
                                  {st.lrs.length > 3 && (
                                    <div className="text-[11px] text-slate-400">+{st.lrs.length - 3} more LR</div>
                                  )}
                                </div>
                              ) : (
                                <div className="mt-1 text-[11px] text-slate-400">No LR created yet</div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-3 text-center text-sm text-slate-500">
                      {header.orderNo.trim() ?
                        `No orders found for "${header.orderNo}"` :
                        "No orders available. Please create orders first."
                      }
                    </div>
                  )}
                </div>
              )}
              <div className="text-xs text-slate-400 mt-1">Search and select order to auto-fill details (Read Only after selection)</div>
            </div>

            {/* ===== SUB-COMPANY DROPDOWN ===== */}
            <div className="col-span-12 md:col-span-4">
              <label className="text-xs font-bold text-slate-600">Sub-Company</label>
              {isReadOnly || header.subCompanyName ? (
                <div className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm text-slate-700">
                  {header.subCompanyName ? `${header.subCompanyName} (${header.subCompanyCode})` : 'Auto-filled from order'}
                  {header.subCompanyName && (
                    <span className="text-xs text-green-600 ml-2">✓ Auto-filled</span>
                  )}
                </div>
              ) : (
                <select
                  value={header.subCompanyId || ''}
                  onChange={(e) => {
                    const subCompanyId = e.target.value;
                    const selected = subCompanies.find(sc => sc._id === subCompanyId);
                    setHeader(prev => ({
                      ...prev,
                      subCompanyId: subCompanyId,
                      subCompanyName: selected?.name || '',
                      subCompanyCode: selected?.code || ''
                    }));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                >
                  <option value="">Select Sub-Company</option>
                  {subCompanies.map((sc) => (
                    <option key={sc._id} value={sc._id}>
                      {sc.name} ({sc.code})
                    </option>
                  ))}
                </select>
              )}
              {header.subCompanyName && (
                <div className="text-xs text-green-600 mt-0.5">✓ Selected: {header.subCompanyName} ({header.subCompanyCode})</div>
              )}
              <div className="text-xs text-slate-400 mt-1">Select sub-company or auto-filled from order</div>
            </div>
          </div>
        </Card>
        {orderRows.length > 0 && (
          <Card title={`Order ${header.orderNo} — choose the row for this LR`}>
            <div className="overflow-auto rounded-xl border border-yellow-300">
              <table className="min-w-full w-full text-sm">
                <thead className="sticky top-0 bg-yellow-400">
                  <tr>
                    {['', 'FROM', 'TO', 'LOCATION REMARK', 'TALUKA', 'DISTRICT', 'WEIGHT', 'ROW STATUS', 'LR'].map((h) => (
                      <th key={h} className="border border-yellow-500 px-2 py-3 text-xs font-extrabold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orderRowInfo.map(({ row, lr }) => {
                    const chosen = String(row._id) === selectedRowId;
                    return (
                      <tr key={row._id} className={chosen ? 'bg-yellow-100' : 'hover:bg-yellow-50'}>
                        <td className="border border-yellow-300 px-2 py-2 text-center">
                          <input type="radio" name="order-row" checked={chosen} disabled={Boolean(lr) || fetchingOrder} onChange={() => chooseOrderRow(row)} />
                        </td>
                        <td className="border border-yellow-300 px-2 py-2">{row.fromName || row.from}</td>
                        <td className="border border-yellow-300 px-2 py-2">{destinationLabel(row, row.toName || row.to)}</td>
                        <td className="border border-yellow-300 px-2 py-2">{row.locationRemark || '—'}</td>
                        <td className="border border-yellow-300 px-2 py-2">{row.talukaName || row.taluka}</td>
                        <td className="border border-yellow-300 px-2 py-2">{row.districtName || row.district}</td>
                        <td className="border border-yellow-300 px-2 py-2 font-semibold">{row.weight || 0} MT</td>
                        <td className="border border-yellow-300 px-2 py-2">{row.status || 'Open'}</td>
                        <td className="border border-yellow-300 px-2 py-2">{lr ? `${lr.lrNo} (${lr.header?.status || 'Pending'})` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Selected row weight: {Number(orderRows.find((r) => String(r._id) === selectedRowId)?.weight) || 0} MT • LR total from pack data: {calculateTotalActualWt()} MT
            </p>
          </Card>
        )}

        {/* ===== Party Information ===== */}
        <Card title="Party Information">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-3">
              <label className="text-xs font-bold text-slate-600">Party Name *</label>
              <input
                type="text"
                value={header.partyName}
                onChange={(e) => setHeader({ ...header, partyName: e.target.value })}
                readOnly={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="Enter party name"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Order No</label>
              <input
                type="text"
                value={header.orderNo}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            {/* LC/Not LC Dropdown */}
            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">LC / Not LC</label>
              <select
                value={header.lcStatus}
                onChange={(e) => setHeader({ ...header, lcStatus: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {LC_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <div className="text-xs text-slate-400 mt-1">Letter of Credit status</div>
            </div>

            {/* LR Type Dropdown */}
            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">LR Type</label>
              <select
                value={header.lrType}
                onChange={(e) => setHeader({ ...header, lrType: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {LR_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <div className="text-xs text-slate-400 mt-1">Export / Import / Normal</div>
            </div>

            {/* Vehicle Reach Dropdown */}
            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Vehicle Reach</label>
              <select
                value={header.vehicleReach}
                onChange={(e) => setHeader({ ...header, vehicleReach: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {VEHICLE_REACH_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <div className="text-xs text-slate-400 mt-1">Vehicle reached or not</div>
            </div>

            {/* Verification Dropdown */}
            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Verification</label>
              <select
                value={header.verification}
                onChange={(e) => setHeader({ ...header, verification: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {VERIFICATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <div className="text-xs text-slate-400 mt-1">Verified or not</div>
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Order Type</label>
              <select
                value={header.orderType}
                onChange={(e) => setHeader({ ...header, orderType: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {ORDER_TYPES.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Plant Code</label>
              <input
                type="text"
                value={header.plantCode}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-1">
              <label className="text-xs font-bold text-slate-600">Hired/Owned</label>
              <select
                value={header.hiredOwned}
                onChange={(e) => setHeader({ ...header, hiredOwned: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {HIRED_OWNED_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Vendor Code</label>
              <input
                type="text"
                value={header.vendorCode}
                onChange={(e) => setHeader({ ...header, vendorCode: e.target.value })}
                readOnly={isReadOnly || !!vehicleNegotiationData}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="Enter vendor code"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Vendor Name *</label>
              <input
                type="text"
                value={header.vendorName}
                onChange={(e) => setHeader({ ...header, vendorName: e.target.value })}
                readOnly={isReadOnly || !!vehicleNegotiationData}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="Enter vendor name"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">From</label>
              <input
                type="text"
                value={header.from}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">To</label>
              <input
                type="text"
                value={destinationLabel(header, header.to)}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-1">
              <label className="text-xs font-bold text-slate-600">Taluka</label>
              <input
                type="text"
                value={header.taluka}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-1">
              <label className="text-xs font-bold text-slate-600">District</label>
              <input
                type="text"
                value={header.district}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-1">
              <label className="text-xs font-bold text-slate-600">State</label>
              <input
                type="text"
                value={header.state}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Vehicle No</label>
              <input
                type="text"
                value={header.vehicleNo}
                onChange={(e) => setHeader({ ...header, vehicleNo: e.target.value })}
                readOnly={isReadOnly || !!vehicleNegotiationData}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="HR38X8960"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">Party/Mobile No</label>
              <input
                type="text"
                value={header.partyNo}
                onChange={(e) => setHeader({ ...header, partyNo: e.target.value })}
                readOnly={isReadOnly || !!vehicleNegotiationData}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${(isReadOnly || vehicleNegotiationData) ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="8182482111"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">LR No</label>
              <input
                type="text"
                value={header.lrNo}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <label className="text-xs font-bold text-slate-600">LR Date</label>
              <input
                type="text"
                value={header.lrDate}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-100 px-3 py-2 text-sm outline-none cursor-not-allowed"
              />
            </div>

            <div className="col-span-12 md:col-span-1">
              <label className="text-xs font-bold text-slate-600">Unit</label>
              <select
                value={header.unit}
                onChange={(e) => setHeader({ ...header, unit: e.target.value })}
                disabled={isReadOnly}
                className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
              >
                {UNIT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-span-12 md:col-span-1">
              <label className="text-xs font-bold text-slate-600">Status</label>
              <input
                type="text"
                value={header.status}
                readOnly
                className="mt-1 w-full rounded-xl border border-slate-200 bg-yellow-50 px-3 py-2 text-sm font-medium text-yellow-800 outline-none cursor-not-allowed"
              />
            </div>
          </div>
        </Card>

        {/* ===== BOE / Invoice Information ===== */}
        <div className="mt-4">
          <Card title="BOE / Invoice Details">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">BOE / INV</label>
                <select
                  value={invoice.boeInvoice}
                  disabled={ewbScan === "scanning"}
                  onChange={(e) => setInvoice({ ...invoice, boeInvoice: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                >
                  {BOE_INVOICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">BOE / Invoice No</label>
                <input
                  type="text"
                  value={invoice.boeInvoiceNo}
                  disabled={ewbScan === "scanning"}
                  onChange={(e) => setInvoice({ ...invoice, boeInvoiceNo: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                  placeholder="DC20004623"
                />
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">BOE / Invoice Date</label>
                <InvoiceDateInput
                  value={invoice.boeInvoiceDate}
                  disabled={ewbScan === "scanning"}
                  onChange={value => setInvoice(previous => ({ ...previous, boeInvoiceDate: value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                />
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">Invoice Value</label>
                <input
                  type="text"
                  value={invoice.invoiceValue}
                  disabled={ewbScan === "scanning"}
                  onChange={(e) => setInvoice({ ...invoice, invoiceValue: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                  placeholder="1589233"
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <LRInvoiceUpload
                  file={invoice.file}
                  extraction={invoice.extraction}
                  extracting={ewbScan === "scanning"}
                  extractionMessage={invoiceExtractionMessage}
                  onChange={handleInvoiceFile}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* ===== E-waybill & Container ===== */}
        {/* ===== E-waybill & Container ===== */}
        <div className="mt-4">
          <Card title="E-waybill & Container Details">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">E-waybill</label>
                <select
                  value={ewaybill.status}
                  onChange={(e) => setEwaybill({ ...ewaybill, status: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                >
                  <option value="">— Select —</option>
                  <option value="Provided by Customer">Provided by Customer</option>
                  <option value="To Be Generated">To Be Generated</option>
                </select>
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">E-waybill No</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={14}
                  value={ewaybill.ewaybillNo}
                  readOnly={!ewaybill.status}
                  onChange={(e) => setEwaybill({ ...ewaybill, ewaybillNo: e.target.value })}
                  className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${ewaybill.status ? "bg-white" : "bg-slate-100 text-slate-400"}`}
                  placeholder="5641 3563 6264"
                />
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">Expiry Date</label>
                <input
                  type="date"
                  value={ewaybill.expiryDate}
                  readOnly={!ewaybill.status}
                  onChange={(e) => setEwaybill({ ...ewaybill, expiryDate: e.target.value })}
                  className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${ewaybill.status ? "bg-white" : "bg-slate-100 text-slate-400"}`}
                />
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs font-bold text-slate-600">Container No</label>
                <input
                  type="text"
                  value={ewaybill.containerNo}
                  onChange={(e) => setEwaybill({ ...ewaybill, containerNo: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                  placeholder="TEU8753185M"
                />
              </div>
              {ewbScan !== "idle" && (
                <div className={`col-span-12 rounded-xl px-3 py-2 text-xs ${ewbScan === "found" ? "bg-green-50 text-green-700" : "bg-slate-50 text-slate-600"}`}>
                  {ewbScan === "scanning" && "Reading invoice number, date, value and e-way bill…"}
                  {ewbScan === "found" && "✓ E-waybill number found on the invoice and filled in. Please check it."}
                  {ewbScan === "notfound" && "No e-way bill number was detected. Unselected LRs default to To Be Generated; check for an existing bill before generating."}
                  {ewbScan === "unavailable" && "The invoice could not be read automatically. Please choose the e-waybill option yourself."}
                </div>
              )}
            </div>
          <EwaybillMissingFields invoice={invoice} onChange={setInvoice} consignor={consignor} consignee={consignee} header={header} status={ewaybill.status} readOnly={saving || ewbScan === "scanning"} />
          <p className="mt-4 rounded-xl border border-purple-100 bg-purple-50 px-4 py-3 text-xs text-purple-800">Save the LR as a draft first. Preview ERPNext request, Generate, Fetch &amp; Verify and View PDF are available on the saved LR’s Edit page.</p>
          </Card>
        </div>

        {/* ===== Consignor & Consignee ===== */}
        <div className="mt-4">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-6">
              <Card title="Consignor (Sender)">
                <div className="space-y-3">
                  <div className="relative" ref={consignorDropdownRef}>
                    <label className="text-xs font-bold text-slate-600">Consignor Name *</label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={consignor.name}
                          onChange={(e) => handleConsignorSearch(e.target.value)}
                          onFocus={handleConsignorInputFocus}
                          onBlur={handleConsignorInputBlur}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                          placeholder="Search customer by name..."
                          autoComplete="off"
                        />
                        {showConsignorDropdown && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                            {customersLoading ? (
                              <div className="p-3 text-center text-sm text-slate-500">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500 mx-auto"></div>
                                <p className="mt-1">Loading customers...</p>
                              </div>
                            ) : filteredConsignors.length > 0 ? (
                              filteredConsignors.map((customer) => {
                                const addresses = extractAddressesFromCustomer(customer);
                                const addressCount = addresses.length;

                                return (
                                  <div
                                    key={customer._id}
                                    onMouseDown={() => handleSelectConsignor(customer)}
                                    className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
                                  >
                                    <div className="font-medium text-slate-800">{customer.customerName}</div>
                                    <div className="text-xs text-slate-500 mt-1">
                                      Code: {customer.customerCode}
                                      {customer.contactPersonName && ` • Contact: ${customer.contactPersonName}`}
                                      {addressCount > 0 && ` • ${addressCount} address(es)`}
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="p-3 text-center text-sm text-slate-500">
                                {consignor.name.trim() ?
                                  `No customers found for "${consignor.name}"` :
                                  "No customers available"
                                }
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="relative" ref={consignorAddressRef}>
                    <label className="text-xs font-bold text-slate-600">Select Address Title</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={consignor.selectedAddressTitle}
                        onFocus={() => {
                          if (consignor.customerId && consignorAddresses.length > 0) {
                            setShowConsignorAddressDropdown(true);
                          }
                        }}
                        onBlur={handleConsignorInputBlur}
                        readOnly
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-50 px-3 py-2 text-sm outline-none cursor-pointer"
                        placeholder={consignorAddresses.length > 0 ? "Select an address..." : "No addresses available"}
                      />
                      {showConsignorAddressDropdown && consignorAddresses.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          {consignorAddresses.map((addr, idx) => (
                            <div
                              key={idx}
                              onMouseDown={() => handleSelectConsignorAddress(addr)}
                              className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0"
                            >
                              <div className="font-medium text-slate-800">{addr.title}</div>
                              <div className="text-xs text-slate-500 mt-1">{addr.address.substring(0, 100)}...</div>
                              {addr.gstNumber && (
                                <div className="text-xs text-slate-400 mt-0.5">GST: {addr.gstNumber}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600">Consignor Address</label>
                    <textarea
                      value={consignor.address}
                      onChange={(e) => setConsignor({ ...consignor, address: e.target.value })}
                      rows={4}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                      placeholder="Enter complete address"
                    />
                    {consignor.address && consignor.customerId && (
                      <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Address auto-filled from selected customer
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            <div className="col-span-12 md:col-span-6">
              <Card title="Consignee (Receiver)">
                <div className="space-y-3">
                  <div className="relative" ref={consigneeDropdownRef}>
                    <label className="text-xs font-bold text-slate-600">Consignee Name *</label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={consignee.name}
                          onChange={(e) => handleConsigneeSearch(e.target.value)}
                          onFocus={handleConsigneeInputFocus}
                          onBlur={handleConsigneeInputBlur}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                          placeholder="Search customer by name..."
                          autoComplete="off"
                        />
                        {showConsigneeDropdown && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                            {customersLoading ? (
                              <div className="p-3 text-center text-sm text-slate-500">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500 mx-auto"></div>
                                <p className="mt-1">Loading customers...</p>
                              </div>
                            ) : filteredConsignees.length > 0 ? (
                              filteredConsignees.map((customer) => {
                                const addresses = extractAddressesFromCustomer(customer);
                                const addressCount = addresses.length;

                                return (
                                  <div
                                    key={customer._id}
                                    onMouseDown={() => handleSelectConsignee(customer)}
                                    className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
                                  >
                                    <div className="font-medium text-slate-800">{customer.customerName}</div>
                                    <div className="text-xs text-slate-500 mt-1">
                                      Code: {customer.customerCode}
                                      {customer.contactPersonName && ` • Contact: ${customer.contactPersonName}`}
                                      {addressCount > 0 && ` • ${addressCount} address(es)`}
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="p-3 text-center text-sm text-slate-500">
                                {consignee.name.trim() ?
                                  `No customers found for "${consignee.name}"` :
                                  "No customers available"
                                }
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="relative" ref={consigneeAddressRef}>
                    <label className="text-xs font-bold text-slate-600">Select Address Title</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={consignee.selectedAddressTitle}
                        onFocus={() => {
                          if (consignee.customerId && consigneeAddresses.length > 0) {
                            setShowConsigneeAddressDropdown(true);
                          }
                        }}
                        onBlur={handleConsignorInputBlur}
                        readOnly
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-gray-50 px-3 py-2 text-sm outline-none cursor-pointer"
                        placeholder={consigneeAddresses.length > 0 ? "Select an address..." : "No addresses available"}
                      />
                      {showConsigneeAddressDropdown && consigneeAddresses.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          {consigneeAddresses.map((addr, idx) => (
                            <div
                              key={idx}
                              onMouseDown={() => handleSelectConsigneeAddress(addr)}
                              className="p-3 hover:bg-purple-50 cursor-pointer border-b border-slate-100 last:border-b-0"
                            >
                              <div className="font-medium text-slate-800">{addr.title}</div>
                              <div className="text-xs text-slate-500 mt-1">{addr.address.substring(0, 100)}...</div>
                              {addr.gstNumber && (
                                <div className="text-xs text-slate-400 mt-0.5">GST: {addr.gstNumber}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600">Consignee Address</label>
                    <textarea
                      value={consignee.address}
                      onChange={(e) => setConsignee({ ...consignee, address: e.target.value })}
                      rows={4}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                      placeholder="Enter complete address"
                    />
                    {consignee.address && consignee.customerId && (
                      <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Address auto-filled from selected customer
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        <LRProductPackingTables palletizationRows={palletizationRows} uniformRows={uniformRows} looseCargoRows={looseCargoRows} nonUniformRows={nonUniformRows} />

        {/* ===== Summary Card ===== */}
        <div className="mt-4">
          <Card title="Summary">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-3">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Order Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Order No:</span>
                      <span className="font-bold text-blue-800">{header.orderNo || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Party Name:</span>
                      <span className="font-bold text-blue-800">{header.partyName || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">LC Status:</span>
                      <span className={`font-bold ${header.lcStatus === 'LC' ? 'text-green-600' : 'text-orange-600'}`}>
                        {header.lcStatus || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">LR Type:</span>
                      <span className="font-bold text-blue-800">{header.lrType || 'Normal'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">From - To:</span>
                      <span className="font-bold text-blue-800">{header.from || 'N/A'} → {destinationLabel(header, header.to || 'N/A')}</span>
                    </div>
                    {header.subCompanyName && (
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-600">Sub-Company:</span>
                        <span className="font-bold text-blue-800">{header.subCompanyName}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-3">
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-200">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Vehicle Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Vehicle No:</span>
                      <span className={`font-bold ${header.vehicleNo && header.vehicleNo !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
                        {header.vehicleNo || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Vehicle Reach:</span>
                      <span className={`font-bold ${header.vehicleReach === 'Reach' ? 'text-green-600' : 'text-red-600'}`}>
                        {header.vehicleReach || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Verification:</span>
                      <span className={`font-bold ${header.verification === 'Verified' ? 'text-green-600' : 'text-red-600'}`}>
                        {header.verification || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Vendor:</span>
                      <span className={`font-bold ${header.vendorName && header.vendorName !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
                        {header.vendorName || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Mobile No:</span>
                      <span className={`font-bold ${header.partyNo && header.partyNo !== 'N/A' ? 'text-green-700' : 'text-amber-800'}`}>
                        {header.partyNo || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-3">
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Weight Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Total Weight:</span>
                      <span className="text-xl font-bold text-purple-800">{calculateTotalActualWt().toFixed(2)} {header.unit}</span>
                    </div>
                    {/* <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Vehicle Unloaded:</span>
                      <span className="font-bold text-purple-800">{header.vehicleUnloadedDate || 'N/A'}</span>
                    </div> */}
                  </div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-3">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Status</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">LR No:</span>
                      <span className="font-bold text-green-800">{header.lrNo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Date:</span>
                      <span className="font-bold text-green-800">{header.lrDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Status:</span>
                      <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${header.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        header.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          header.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                            'bg-red-100 text-red-800'
                        }`}>
                        {header.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* ===== Vehicle Unloaded Date & Remarks Section ===== */}
        {/* <div className="mt-4">
          <Card title="Vehicle Unloaded & Remarks">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-4">
                <label className="text-xs font-bold text-slate-600">Vehicle Unloaded Date</label>
                <input
                  type="date"
                  value={header.vehicleUnloadedDate}
                  onChange={(e) => setHeader({ ...header, vehicleUnloadedDate: e.target.value })}
                  readOnly={isReadOnly}
                  className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                />
                <div className="text-xs text-slate-400 mt-1">Date when vehicle was unloaded</div>
              </div>

              <div className="col-span-12 md:col-span-8">
                <label className="text-xs font-bold text-slate-600">Remarks / Notes</label>
                <textarea
                  value={header.remarks}
                  onChange={(e) => setHeader({ ...header, remarks: e.target.value })}
                  readOnly={isReadOnly}
                  rows={3}
                  className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                  placeholder="Enter any additional remarks or notes..."
                />
                <div className="text-xs text-slate-400 mt-1">Optional: Add any special instructions or notes</div>
              </div>
            </div>
          </Card>
        </div> */}
      </div>
      <LRPreviewModal open={!!previewNote} note={previewNote} onClose={() => setPreviewNote(null)} />
    </div>
  );
}

/** =========================
 * REUSABLE COMPONENTS
 ========================= */

function Card({ title, right, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm mb-4">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="text-sm font-extrabold text-slate-900">{title}</div>
        {right || null}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}
