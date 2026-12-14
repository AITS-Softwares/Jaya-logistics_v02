

// // "use client";

// // import { useMemo, useRef, useState, useEffect } from "react";
// // import { useRouter, useParams } from "next/navigation";
// // import mongoose from 'mongoose';

// // /* =======================
// //   HELPERS / CONSTANTS
// // ======================= */
// // const ORDER_TYPES = ["Sales", "STO Order", "Export", "Import"];
// // const STATUSES = ["Open", "Hold", "Cancelled"];
// // const BILLING_TYPES = ["Multi - Order", "Single Order"];

// // const PURCHASE_TYPES = ["Loading & Unloading", "Unloading Only", "Safi Vehicle"];
// // const VENDOR_STATUS = ["Active", "Blacklisted"];
// // const RATE_TYPES = ["Per MT", "Fixed"];
// // const PAYMENT_TERMS = [
// //   "80 % Advance",
// //   "90 % Advance",
// //   "Rs.10,000/- Balance Only",
// //   "Rs. 5000/- Balance Only",
// //   "Full Payment after Delivery",
// // ];
// // const APPROVALS = ["Approved", "Reject", "Pending"];

// // function uid() {
// //   return Math.random().toString(36).slice(2, 10);
// // }

// // function num(v) {
// //   const n = Number(v);
// //   return Number.isFinite(n) ? n : 0;
// // }

// // function isValidObjectId(id) {
// //   return id && mongoose.Types.ObjectId.isValid(id);
// // }

// // /* =======================
// //   Supplier Search Hook
// // ========================= */
// // function useSupplierSearch() {
// //   const [suppliers, setSuppliers] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState(null);

// //   const searchSuppliers = async () => {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/suppliers', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setSuppliers(data.data);
// //       } else {
// //         setSuppliers([]);
// //       }
// //     } catch (err) {
// //       console.error('Error fetching suppliers:', err);
// //       setSuppliers([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return { suppliers, loading, error, searchSuppliers };
// // }

// // /* =======================
// //   Customer Search Hook
// // ========================= */
// // function useCustomerSearch() {
// //   const [customers, setCustomers] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState(null);

// //   const searchCustomers = async () => {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/customers', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setCustomers(data.data);
// //       } else {
// //         setCustomers([]);
// //       }
// //     } catch (err) {
// //       console.error('Error fetching customers:', err);
// //       setCustomers([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return { customers, loading, error, searchCustomers };
// // }

// // /* =======================
// //   Vehicle Search Hook
// // ========================= */
// // function useVehicleSearch() {
// //   const [vehicles, setVehicles] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState(null);

// //   const searchVehicles = async () => {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/vehicles', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setVehicles(data.data);
// //       } else {
// //         setVehicles([]);
// //       }
// //     } catch (err) {
// //       console.error('Error fetching vehicles:', err);
// //       setVehicles([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const getVehicleById = async (id) => {
// //     setLoading(true);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch(`/api/vehicles?id=${id}`, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && data.data) {
// //         return data.data;
// //       }
// //       return null;
// //     } catch (err) {
// //       console.error('Error fetching vehicle:', err);
// //       return null;
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   useEffect(() => {
// //     searchVehicles();
// //   }, []);

// //   return { vehicles, loading, error, searchVehicles, getVehicleById };
// // }

// // /* =======================
// //   Order Panel Search Hook
// // ========================= */
// // function useOrderPanelSearch() {
// //   const [orderPanels, setOrderPanels] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState(null);

// //   const searchOrderPanels = async () => {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/order-panel', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setOrderPanels(data.data);
// //       } else {
// //         setOrderPanels([]);
// //       }
// //     } catch (err) {
// //       console.error('Error fetching order panels:', err);
// //       setOrderPanels([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const getOrderPanelById = async (id) => {
// //     setLoading(true);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch(`/api/order-panel?id=${id}`, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && data.data) {
// //         return data.data;
// //       }
// //       return null;
// //     } catch (err) {
// //       console.error('Error fetching order panel:', err);
// //       return null;
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   useEffect(() => {
// //     searchOrderPanels();
// //   }, []);

// //   return { orderPanels, loading, error, searchOrderPanels, getOrderPanelById };
// // }

// // /* =======================
// //   DEFAULT ROWS
// // ======================= */
// // function defaultOrderRow() {
// //   return {
// //     _id: uid(),
// //     orderNo: "",
// //     orderPanelId: "",
// //     partyName: "",
// //     customerId: null,
// //     customerCode: "",
// //     contactPerson: "",
// //     plantCode: null,
// //     plantName: "",
// //     plantCodeValue: "",
// //     orderType: "Sales",
// //     pinCode: "",
// //     from: null,
// //     fromName: "",
// //     fromState: "",
// //     to: null,
// //     toName: "",
// //     taluka: "",
// //     talukaName: "",
// //     district: "",
// //     districtName: "",
// //     state: "",
// //     stateName: "",
// //     country: "",
// //     countryName: "",
// //     weight: "",
// //     status: "Open",
// //     collectionCharges: "",
// //     cancellationCharges: "",
// //     loadingCharges: "",
// //     otherCharges: "",
// //     localStatus: "unknown",
// //     localStatusLabel: "Unknown",
// //     subCompanyId: null,
// //     subCompanyName: "",
// //     subCompanyCode: ""
// //   };
// // }

// // function defaultVendorRow() {
// //   return {
// //     _id: uid(),
// //     vendorName: "",
// //     vendorCode: "", 
// //     marketRate: "",
// //     purchaseType: "",
// //   };
// // }

// // /* =======================
// //   UI COMPONENTS
// // ========================= */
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

// // function Input({ label, value, onChange, col = "", type = "text", readOnly = false }) {
// //   return (
// //     <div className={col}>
// //       <label className="text-xs font-bold text-slate-600">{label}</label>
// //       <input
// //         type={type}
// //         value={value || ""}
// //         onChange={(e) => onChange?.(e.target.value)}
// //         readOnly={readOnly}
// //         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
// //           readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
// //         }`}
// //       />
// //     </div>
// //   );
// // }

// // function Select({ label, value, onChange, options = [], col = "", readOnly = false }) {
// //   return (
// //     <div className={col}>
// //       <label className="text-xs font-bold text-slate-600">{label}</label>
// //       <select
// //         value={value || ""}
// //         onChange={(e) => onChange?.(e.target.value)}
// //         disabled={readOnly}
// //         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
// //           readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
// //         }`}
// //       >
// //         <option value="">Select {label}</option>
// //         {options.map((o) => (
// //           <option key={o} value={o}>{o}</option>
// //         ))}
// //       </select>
// //     </div>
// //   );
// // }

// // function TableSearchableDropdown({ 
// //   items, 
// //   selectedId, 
// //   onSelect, 
// //   placeholder = "Search...",
// //   required = false,
// //   displayField = 'name',
// //   codeField = 'code',
// //   disabled = false,
// //   showCode = true,
// //   cellId = ""
// // }) {
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [filteredItems, setFilteredItems] = useState([]);
// //   const [showDropdown, setShowDropdown] = useState(false);
// //   const [selectedItem, setSelectedItem] = useState(null);
// //   const inputRef = useRef(null);
// //   const dropdownRef = useRef(null);
// //   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
// //   const isUpdatingRef = useRef(false);

// //   useEffect(() => {
// //     if (isUpdatingRef.current) return;

// //     if (selectedId && typeof selectedId === 'string') {
// //       const item = items.find(i => i._id === selectedId || i.code === selectedId || i.supplierName === selectedId);
// //       if (item) {
// //         setSelectedItem(item);
// //         setSearchQuery(getDisplayValue(item));
// //       } else {
// //         setSelectedItem(null);
// //         setSearchQuery("");
// //       }
// //     } else {
// //       setSelectedItem(null);
// //       setSearchQuery("");
// //     }
// //   }, [items, selectedId, displayField, codeField]);

// //   useEffect(() => {
// //     setFilteredItems(items);
// //   }, [items]);

// //   const getDisplayValue = (item) => {
// //     if (!item) return "";
// //     const display = item[displayField] || "";
// //     const code = item[codeField] && showCode ? ` (${item[codeField]})` : "";
// //     return `${display}${code}`;
// //   };

// //   const handleSearch = (query) => {
// //     setSearchQuery(query);

// //     if (!query.trim()) {
// //       setFilteredItems(items);
// //     } else {
// //       const filtered = items.filter(item => {
// //         const display = (item[displayField] || '').toLowerCase();
// //         const code = (item[codeField] || '').toLowerCase();
// //         const searchLower = query.toLowerCase();
// //         return display.includes(searchLower) || code.includes(searchLower);
// //       });
// //       setFilteredItems(filtered);
// //     }

// //     if (selectedItem && query !== getDisplayValue(selectedItem)) {
// //       setSelectedItem(null);
// //       isUpdatingRef.current = true;
// //       onSelect?.(null);
// //       setTimeout(() => { isUpdatingRef.current = false; }, 100);
// //     }
// //   };

// //   const handleSelectItem = (item) => {
// //     setSelectedItem(item);
// //     setSearchQuery(getDisplayValue(item));
// //     setShowDropdown(false);
// //     isUpdatingRef.current = true;
// //     onSelect?.(item);
// //     setTimeout(() => { isUpdatingRef.current = false; }, 100);
// //   };

// //   const handleInputFocus = () => {
// //     if (disabled) return;

// //     if (inputRef.current) {
// //       const rect = inputRef.current.getBoundingClientRect();
// //       setDropdownPosition({
// //         top: rect.bottom + window.scrollY,
// //         left: rect.left + window.scrollX,
// //         width: rect.width
// //       });
// //     }

// //     setFilteredItems(items);
// //     setShowDropdown(true);
// //   };

// //   const handleInputBlur = () => {
// //     setTimeout(() => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
// //         setShowDropdown(false);
// //       }
// //     }, 200);
// //   };

// //   useEffect(() => {
// //     const handleScroll = () => {
// //       if (showDropdown && inputRef.current) {
// //         const rect = inputRef.current.getBoundingClientRect();
// //         setDropdownPosition({
// //           top: rect.bottom + window.scrollY,
// //           left: rect.left + window.scrollX,
// //           width: rect.width
// //         });
// //       }
// //     };

// //     window.addEventListener('scroll', handleScroll, true);
// //     window.addEventListener('resize', handleScroll);

// //     return () => {
// //       window.removeEventListener('scroll', handleScroll, true);
// //       window.removeEventListener('resize', handleScroll);
// //     };
// //   }, [showDropdown]);

// //   return (
// //     <div className="relative w-full">
// //       <input
// //         ref={inputRef}
// //         type="text"
// //         value={searchQuery}
// //         onChange={(e) => handleSearch(e.target.value)}
// //         onFocus={handleInputFocus}
// //         onBlur={handleInputBlur}
// //         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:opacity-50"
// //         placeholder={placeholder}
// //         required={required}
// //         disabled={disabled}
// //         autoComplete="off"
// //       />

// //       {showDropdown && !disabled && (
// //         <div 
// //           ref={dropdownRef}
// //           style={{
// //             position: 'fixed',
// //             top: dropdownPosition.top,
// //             left: dropdownPosition.left,
// //             width: dropdownPosition.width,
// //             zIndex: 9999
// //           }}
// //           className="bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
// //         >
// //           {filteredItems.length > 0 ? (
// //             filteredItems.map((item) => (
// //               <div
// //                 key={item._id}
// //                 onMouseDown={(e) => {
// //                   e.preventDefault();
// //                   handleSelectItem(item);
// //                 }}
// //                 className={`p-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${
// //                   selectedItem?._id === item._id ? 'bg-sky-50' : ''
// //                 }`}
// //               >
// //                 <div className="font-medium text-slate-800 text-sm">
// //                   {item[displayField]}
// //                 </div>
// //                 {item[codeField] && showCode && (
// //                   <div className="text-xs text-slate-500 mt-0.5">
// //                     Code: {item[codeField]}
// //                   </div>
// //                 )}
// //               </div>
// //             ))
// //           ) : (
// //             <div className="p-2 text-center text-sm text-slate-500">
// //               {searchQuery.trim() ? 
// //                 `No items found for "${searchQuery}"` : 
// //                 "No items available"
// //               }
// //             </div>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // function SearchableDropdown({ 
// //   items, 
// //   selectedId, 
// //   onSelect, 
// //   placeholder = "Search...",
// //   required = false,
// //   displayField = 'name',
// //   codeField = 'code',
// //   disabled = false
// // }) {
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [filteredItems, setFilteredItems] = useState([]);
// //   const [showDropdown, setShowDropdown] = useState(false);
// //   const [selectedItem, setSelectedItem] = useState(null);
// //   const dropdownRef = useRef(null);

// //   useEffect(() => {
// //     setFilteredItems(items);
// //     if (selectedId) {
// //       const item = items.find(i => i._id === selectedId || i.code === selectedId);
// //       setSelectedItem(item);
// //       if (item) {
// //         setSearchQuery(getDisplayValue(item));
// //       }
// //     } else {
// //       setSelectedItem(null);
// //       setSearchQuery("");
// //     }
// //   }, [items, selectedId, displayField]);

// //   const getDisplayValue = (item) => {
// //     if (!item) return "";
// //     if (displayField === 'customerName') return item.customerName || "";
// //     if (displayField === 'supplierName') return `${item.supplierName || ''} (${item.supplierCode || ''})`;
// //     if (displayField === 'vehicleNumber') return `${item.vehicleNumber} - ${item.ownerName || ''}`;
// //     const display = item[displayField] || "";
// //     const code = item[codeField] ? `(${item[codeField]})` : "";
// //     return `${display} ${code}`.trim();
// //   };

// //   const handleSearch = (query) => {
// //     setSearchQuery(query);

// //     if (!query.trim()) {
// //       setFilteredItems(items);
// //     } else {
// //       const filtered = items.filter(item => {
// //         if (displayField === 'supplierName') {
// //           return (item.supplierName && item.supplierName.toLowerCase().includes(query.toLowerCase())) ||
// //                  (item.supplierCode && item.supplierCode.toLowerCase().includes(query.toLowerCase()));
// //         }
// //         if (displayField === 'vehicleNumber') {
// //           return (item.vehicleNumber && item.vehicleNumber.toLowerCase().includes(query.toLowerCase())) ||
// //                  (item.ownerName && item.ownerName.toLowerCase().includes(query.toLowerCase())) ||
// //                  (item.rcNumber && item.rcNumber.toLowerCase().includes(query.toLowerCase()));
// //         }
// //         return (item[displayField] && item[displayField].toLowerCase().includes(query.toLowerCase())) ||
// //                (item[codeField] && item[codeField].toLowerCase().includes(query.toLowerCase())) ||
// //                (item.customerName && item.customerName.toLowerCase().includes(query.toLowerCase()));
// //       });
// //       setFilteredItems(filtered);
// //     }

// //     if (selectedItem && query !== getDisplayValue(selectedItem)) {
// //       setSelectedItem(null);
// //       onSelect?.(null);
// //     }
// //   };

// //   const handleSelectItem = (item) => {
// //     setSelectedItem(item);
// //     setSearchQuery(getDisplayValue(item));
// //     setShowDropdown(false);
// //     onSelect?.(item);
// //   };

// //   const handleInputFocus = () => {
// //     if (!showDropdown && !disabled) {
// //       setFilteredItems(items);
// //       setShowDropdown(true);
// //     }
// //   };

// //   const handleInputBlur = () => {
// //     setTimeout(() => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
// //         setShowDropdown(false);
// //         if (selectedItem) {
// //           setSearchQuery(getDisplayValue(selectedItem));
// //         }
// //       }
// //     }, 200);
// //   };

// //   return (
// //     <div className="relative" ref={dropdownRef}>
// //       <input
// //         type="text"
// //         value={searchQuery}
// //         onChange={(e) => handleSearch(e.target.value)}
// //         onFocus={handleInputFocus}
// //         onBlur={handleInputBlur}
// //         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
// //           disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
// //         }`}
// //         placeholder={placeholder}
// //         required={required}
// //         disabled={disabled}
// //         autoComplete="off"
// //       />

// //       {showDropdown && !disabled && (
// //         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //           {filteredItems.length > 0 ? (
// //             filteredItems.map((item) => (
// //               <div
// //                 key={item._id}
// //                 onMouseDown={() => handleSelectItem(item)}
// //                 className={`p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${
// //                   selectedItem?._id === item._id ? 'bg-sky-50' : ''
// //                 }`}
// //               >
// //                 <div className="font-medium text-slate-800">
// //                   {displayField === 'supplierName' ? item.supplierName : 
// //                    displayField === 'vehicleNumber' ? item.vehicleNumber : 
// //                    (item[displayField] || item.customerName)}
// //                 </div>
// //                 <div className="text-xs text-slate-500 mt-1">
// //                   {displayField === 'supplierName' ? (
// //                     <>
// //                       Code: {item.supplierCode} | Status: {item.supplierStatus || 'Active'}
// //                     </>
// //                   ) : displayField === 'vehicleNumber' ? (
// //                     <>
// //                       Owner: {item.ownerName} | RC: {item.rcNumber}
// //                     </>
// //                   ) : (
// //                     item[codeField] && `Code: ${item[codeField]}`
// //                   )}
// //                 </div>
// //               </div>
// //             ))
// //           ) : (
// //             <div className="p-3 text-center text-sm text-slate-500">
// //               {searchQuery.trim() ? 
// //                 `No items found for "${searchQuery}"` : 
// //                 "No items available"
// //               }
// //             </div>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // function SupplierSearchDropdown({ 
// //   value, 
// //   onSelect,
// //   placeholder = "Search supplier...",
// //   readOnly = false
// // }) {
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [showDropdown, setShowDropdown] = useState(false);
// //   const [suppliers, setSuppliers] = useState([]);
// //   const dropdownRef = useRef(null);
// //   const supplierSearch = useSupplierSearch();

// //   useEffect(() => {
// //     supplierSearch.searchSuppliers();
// //   }, []);

// //   useEffect(() => {
// //     if (value) {
// //       setSearchQuery(value);
// //     } else {
// //       setSearchQuery("");
// //     }
// //   }, [value]);

// //   useEffect(() => {
// //     setSuppliers(supplierSearch.suppliers);
// //   }, [supplierSearch.suppliers]);

// //   const handleSearch = (query) => {
// //     if (readOnly) return;
// //     setSearchQuery(query);
// //     if (!showDropdown) {
// //       setShowDropdown(true);
// //     }

// //     if (!query.trim()) {
// //       setSuppliers(supplierSearch.suppliers);
// //     } else {
// //       const filtered = supplierSearch.suppliers.filter(supplier =>
// //         supplier.supplierName?.toLowerCase().includes(query.toLowerCase()) ||
// //         supplier.supplierCode?.toLowerCase().includes(query.toLowerCase())
// //       );
// //       setSuppliers(filtered);
// //     }
// //   };

// //   const handleSelectItem = (supplier) => {
// //     if (readOnly) return;
// //     setSearchQuery(supplier.supplierName);
// //     setShowDropdown(false);
// //     onSelect(supplier);
// //   };

// //   const handleInputFocus = async () => {
// //     if (readOnly) return;
// //     if (supplierSearch.suppliers.length === 0) {
// //       await supplierSearch.searchSuppliers();
// //     }
// //     setSuppliers(supplierSearch.suppliers);
// //     setShowDropdown(true);
// //   };

// //   return (
// //     <div className="relative" ref={dropdownRef}>
// //       <input
// //         type="text"
// //         value={searchQuery}
// //         onChange={(e) => handleSearch(e.target.value)}
// //         onFocus={handleInputFocus}
// //         onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
// //         readOnly={readOnly}
// //         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
// //           readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
// //         }`}
// //         placeholder={placeholder}
// //         autoComplete="off"
// //       />

// //       {showDropdown && !readOnly && (
// //         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //           {supplierSearch.loading ? (
// //             <div className="p-3 text-center text-sm text-slate-500">
// //               <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
// //               <p className="mt-1">Loading suppliers...</p>
// //             </div>
// //           ) : suppliers.length > 0 ? (
// //             suppliers.map((supplier) => (
// //               <div
// //                 key={supplier._id}
// //                 onMouseDown={() => handleSelectItem(supplier)}
// //                 className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
// //               >
// //                 <div className="font-medium text-slate-800">
// //                   {supplier.supplierName}
// //                 </div>
// //                 <div className="text-xs text-slate-500 mt-1">
// //                   Code: {supplier.supplierCode} | Status: {supplier.supplierStatus || 'Active'}
// //                 </div>
// //               </div>
// //             ))
// //           ) : (
// //             <div className="p-3 text-center text-sm text-slate-500">
// //               No suppliers found
// //             </div>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // function MultiSelectOrderPanelDropdown({ 
// //   selectedPanels = [],
// //   onSelect,
// //   placeholder = "Search and select order panels..."
// // }) {
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [showDropdown, setShowDropdown] = useState(false);
// //   const [loading, setLoading] = useState(false);
// //   const [panels, setPanels] = useState([]);
// //   const [allPanels, setAllPanels] = useState([]);
// //   const dropdownRef = useRef(null);
// //   const inputRef = useRef(null);
// //   const orderPanelSearch = useOrderPanelSearch();

// //   useEffect(() => {
// //     if (orderPanelSearch.orderPanels.length > 0) {
// //       setAllPanels(orderPanelSearch.orderPanels);

// //       const selectedIds = selectedPanels.map(p => p._id);
// //       const filtered = orderPanelSearch.orderPanels.filter(
// //         panel => !selectedIds.includes(panel._id)
// //       );
// //       setPanels(filtered);
// //     }
// //   }, [orderPanelSearch.orderPanels, selectedPanels]);

// //   const handleSearch = (query) => {
// //     setSearchQuery(query);

// //     const selectedIds = selectedPanels.map(p => p._id);

// //     if (!query.trim()) {
// //       const filtered = allPanels.filter(panel => !selectedIds.includes(panel._id));
// //       setPanels(filtered);
// //     } else {
// //       const filtered = allPanels.filter(panel => 
// //         !selectedIds.includes(panel._id) && (
// //           panel.orderPanelNo?.toLowerCase().includes(query.toLowerCase()) ||
// //           panel.partyName?.toLowerCase().includes(query.toLowerCase()) ||
// //           panel.customerName?.toLowerCase().includes(query.toLowerCase())
// //         )
// //       );
// //       setPanels(filtered);
// //     }
// //   };

// //   const handleSelectPanel = async (panel) => {
// //     setSearchQuery("");

// //     if (selectedPanels.some(p => p._id === panel._id)) {
// //       alert("This order panel is already selected");
// //       return;
// //     }

// //     setLoading(true);
// //     try {
// //       const fullPanel = await orderPanelSearch.getOrderPanelById(panel._id);
// //       if (fullPanel) {
// //         onSelect(fullPanel);

// //         setPanels(prev => prev.filter(p => p._id !== panel._id));
// //         setSearchQuery("");
// //         setShowDropdown(true);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching order panel details:', error);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleRemovePanel = (panelId) => {
// //     const removedPanel = selectedPanels.find(p => p._id === panelId);
// //     onSelect(null, panelId);

// //     if (removedPanel) {
// //       const panelToAdd = allPanels.find(p => p._id === panelId);
// //       if (panelToAdd) {
// //         setPanels(prev => {
// //           if (!prev.some(p => p._id === panelId)) {
// //             return [...prev, panelToAdd].sort((a, b) => 
// //               (a.orderPanelNo || '').localeCompare(b.orderPanelNo || '')
// //             );
// //           }
// //           return prev;
// //         });
// //       }
// //     }
// //     setShowDropdown(true);
// //   };

// //   const handleInputFocus = async () => {
// //     await orderPanelSearch.searchOrderPanels();

// //     const selectedIds = selectedPanels.map(p => p._id);
// //     const filtered = orderPanelSearch.orderPanels.filter(
// //       panel => !selectedIds.includes(panel._id)
// //     );
// //     setPanels(filtered);
// //     setShowDropdown(true);
// //   };

// //   const handleInputClick = () => {
// //     setShowDropdown(true);
// //   };

// //   const handleInputBlur = () => {};

// //   useEffect(() => {
// //     const handleClickOutside = (event) => {
// //       if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
// //           inputRef.current && !inputRef.current.contains(event.target)) {
// //         setShowDropdown(false);
// //       }
// //     };

// //     document.addEventListener('mousedown', handleClickOutside);
// //     return () => {
// //       document.removeEventListener('mousedown', handleClickOutside);
// //     };
// //   }, []);

// //   return (
// //     <div className="relative" ref={dropdownRef}>
// //       {selectedPanels.length > 0 && (
// //         <div className="flex flex-wrap gap-2 mb-2 p-2 border border-yellow-200 rounded-lg bg-yellow-50">
// //           {selectedPanels.map((panel) => (
// //             <div
// //               key={panel._id}
// //               className="flex items-center gap-1 bg-yellow-100 px-2 py-1 rounded-md text-sm"
// //             >
// //               <span className="font-medium">{panel.orderPanelNo}</span>
// //               {panel.subCompanyName && (
// //                 <span className="text-xs text-gray-500 ml-1">
// //                   ({panel.subCompanyName})
// //                 </span>
// //               )}
// //               <button
// //                 onClick={() => handleRemovePanel(panel._id)}
// //                 className="text-red-500 hover:text-red-700 font-bold ml-1"
// //               >
// //                 ×
// //               </button>
// //             </div>
// //           ))}
// //         </div>
// //       )}

// //       <input
// //         ref={inputRef}
// //         type="text"
// //         value={searchQuery}
// //         onChange={(e) => handleSearch(e.target.value)}
// //         onFocus={handleInputFocus}
// //         onClick={handleInputClick}
// //         onBlur={handleInputBlur}
// //         className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //         placeholder={placeholder}
// //         autoComplete="off"
// //       />

// //       {showDropdown && (
// //         <div 
// //           className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto"
// //         >
// //           {loading || orderPanelSearch.loading ? (
// //             <div className="p-3 text-center text-sm text-slate-500">
// //               <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
// //               <p className="mt-1">Loading available order panels...</p>
// //             </div>
// //           ) : panels.length > 0 ? (
// //             panels.map((panel) => (
// //               <div
// //                 key={panel._id}
// //                 onMouseDown={(e) => {
// //                   e.preventDefault();
// //                   handleSelectPanel(panel);
// //                 }}
// //                 className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
// //               >
// //                 <div className="font-medium text-slate-800">
// //                   {panel.orderPanelNo}
// //                 </div>
// //                 <div className="text-xs text-slate-500 mt-1">
// //                   {panel.partyName || panel.customerName || 'N/A'} | 
// //                   Branch: {panel.branchName || panel.branchCode || 'N/A'} | 
// //                   Weight: {panel.totalWeight || 0}
// //                   {panel.subCompanyName && (
// //                     <span className="ml-2 text-blue-600">
// //                       Sub-Company: {panel.subCompanyName} ({panel.subCompanyCode})
// //                     </span>
// //                   )}
// //                 </div>
// //               </div>
// //             ))
// //           ) : (
// //             <div className="p-3 text-center text-sm text-slate-500">
// //               {searchQuery.trim() ? 
// //                 `No matching order panels found for "${searchQuery}"` : 
// //                 "No order panels available"
// //               }
// //               {selectedPanels.length > 0 && (
// //                 <div className="text-xs text-slate-400 mt-1">
// //                   {selectedPanels.length} panel(s) already selected
// //                 </div>
// //               )}
// //             </div>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // /* =======================
// //   Billing Type Table Component
// // ========================= */
// // function BillingTypeTable({ header, setHeader, billingColumns, selectedOrderPanels, orders }) {
// //   const autoBillingType = selectedOrderPanels.length > 1 ? "Multi - Order" : "Single Order";

// //   return (
// //     <div className="overflow-auto rounded-xl border border-yellow-300">
// //       <table className="min-w-full w-full text-sm">
// //         <thead className="sticky top-0 bg-yellow-400">
// //           <tr>
// //             {billingColumns.map((col) => (
// //               <th
// //                 key={col.key}
// //                 className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
// //               >
// //                 {col.label}
// //               </th>
// //             ))}
// //           </tr>
// //         </thead>

// //         <tbody>
// //           <tr className="hover:bg-yellow-50 even:bg-slate-50">
// //             {billingColumns.map((col) => (
// //               <td key={col.key} className="border border-yellow-300 px-2 py-2">
// //                 {col.key === "billingType" ? (
// //                   <select
// //                     value={autoBillingType}
// //                     className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm outline-none cursor-not-allowed"
// //                     disabled={true}
// //                   >
// //                     <option value="Single Order">Single Order</option>
// //                     <option value="Multi - Order">Multi - Order</option>
// //                   </select>
// //                 ) : col.key === "loadingPoints" || col.key === "dropPoints" ? (
// //                   <input
// //                     type={col.type || "text"}
// //                     value={header[col.key] || ""}
// //                     onChange={(e) => setHeader(prev => ({ ...prev, [col.key]: e.target.value }))}
// //                     readOnly={false}
// //                     className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                     placeholder={`Enter ${col.label}`}
// //                   />
// //                 ) : (
// //                   <input
// //                     type={col.type || "text"}
// //                     value={header[col.key] || ""}
// //                     onChange={(e) => setHeader(prev => ({ ...prev, [col.key]: e.target.value }))}
// //                     readOnly={selectedOrderPanels.length > 0}
// //                     className={`w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
// //                       selectedOrderPanels.length > 0 ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
// //                     }`}
// //                     placeholder={`Enter ${col.label}`}
// //                   />
// //                 )}
// //               </td>
// //             ))}
// //           </tr>
// //         </tbody>
// //       </table>
// //     </div>
// //   );
// // }

// // /* =======================
// //   EDIT PAGE
// // ========================= */
// // function VendorsTable({ rows, onChange, onRemove, onAdd, vendorColumns, suppliers, purchaseTypes }) {
// //     const [selectedSupplierNames, setSelectedSupplierNames] = useState({});

// //     useEffect(() => {
// //       const names = {};
// //       rows.forEach(row => {
// //         if (row.vendorName) {
// //           names[row._id] = row.vendorName;
// //         }
// //       });
// //       setSelectedSupplierNames(names);
// //     }, [rows]);

// //     return (
// //       <div className="overflow-auto rounded-xl border border-yellow-300 max-h-[300px]">
// //         <table className="min-w-full w-full text-sm">
// //           <thead className="sticky top-0 bg-yellow-400">
// //             <tr>
// //               {vendorColumns.map((col) => (
// //                 <th
// //                   key={col.key}
// //                   className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
// //                 >
// //                   {col.label}
// //                 </th>
// //               ))}
// //               <th className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center">
// //                 Actions
// //               </th>
// //             </tr>
// //           </thead>

// //           <tbody>
// //             {rows.map((row, index) => (
// //               <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
// //                 <td className="border border-yellow-300 px-2 py-2">
// //                   <TableSearchableDropdown
// //                     items={suppliers}
// //                     selectedId={selectedSupplierNames[row._id] || row.vendorName}
// //                     onSelect={(supplier) => {
// //                       if (supplier) {
// //                         setSelectedSupplierNames(prev => ({
// //                           ...prev,
// //                           [row._id]: supplier.supplierName
// //                         }));
// //                         onChange(row._id, 'vendorName', supplier.supplierName);
// //                         onChange(row._id, 'vendorCode', supplier.supplierCode || '');
// //                       }
// //                     }}
// //                     placeholder="Select Supplier"
// //                     displayField="supplierName"
// //                     codeField="supplierCode"
// //                     cellId={`supplier-${row._id}`}
// //                   />
// //                 </td>
// //                 <td className="border border-yellow-300 px-2 py-2">
// //                   <input
// //                     type="text"
// //                     value={row.vendorCode || ""}
// //                     readOnly
// //                     className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm outline-none cursor-not-allowed"
// //                     placeholder="Auto-filled"
// //                   />
// //                 </td>
// //                 <td className="border border-yellow-300 px-2 py-2">
// //                   <select
// //                     value={row.purchaseType || ""}
// //                     onChange={(e) => onChange(row._id, 'purchaseType', e.target.value)}
// //                     className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                   >
// //                     <option value="">Select Purchase Type</option>
// //                     {purchaseTypes.length > 0 ? (
// //                       purchaseTypes.map((opt) => (
// //                         <option key={opt} value={opt}>{opt}</option>
// //                       ))
// //                     ) : (
// //                       <option value="" disabled>No purchase types available</option>
// //                     )}
// //                   </select>
// //                 </td>
// //                 <td className="border border-yellow-300 px-2 py-2">
// //                   <input
// //                     type="number"
// //                     value={row.marketRate || ""}
// //                     onChange={(e) => onChange(row._id, 'marketRate', e.target.value)}
// //                     onMouseDown={(e) => e.stopPropagation()}
// //                     onClick={(e) => e.stopPropagation()}
// //                     onFocus={(e) => e.stopPropagation()}
// //                     className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                     placeholder="Enter Market Rate"
// //                   />
// //                 </td>
// //                 <td className="border border-yellow-300 px-2 py-2 text-center">
// //                   {rows.length > 1 && (
// //                     <button
// //                       onClick={() => onRemove(row._id)}
// //                       className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition"
// //                     >
// //                       Remove
// //                     </button>
// //                   )}
// //                 </td>
// //               </tr>
// //             ))}
// //           </tbody>
// //         </table>
// //       </div>
// //     );
// //   };

// //

// export default function EditVehicleNegotiation() {
// //   const router = useRouter();
// //   const params = useParams();
// //   const negotiationId = params.id;

// //   const [branches, setBranches] = useState([]);
// //   const [subCompanies, setSubCompanies] = useState([]);
// //   const [countries, setCountries] = useState([]);
// //   const [plants, setPlants] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [fetchLoading, setFetchLoading] = useState(true);
// //   const [saving, setSaving] = useState(false);
// //   const [saveError, setSaveError] = useState(null);
// //   const [saveSuccess, setSaveSuccess] = useState(false);
// //   const [vnnNumber, setVnnNumber] = useState("");
// //   const [stateData, setStateData] = useState({});
// //   const [districtData, setDistrictData] = useState({});
// //   const [purchaseTypes, setPurchaseTypes] = useState([]);
// //   const [paymentTerms, setPaymentTerms] = useState([]);
// //   const [selectedVehicle, setSelectedVehicle] = useState(null);
// //   const vehicleSearch = useVehicleSearch();
// //   const supplierSearch = useSupplierSearch();

// //   const [customerSearchQuery, setCustomerSearchQuery] = useState("");
// //   const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
// //   const [selectedCustomer, setSelectedCustomer] = useState(null);
// //   const [filteredCustomers, setFilteredCustomers] = useState([]);
// //   const customerSearch = useCustomerSearch();

// //   const [selectedSupplier, setSelectedSupplier] = useState(null);
// //   const [selectedOrderPanels, setSelectedOrderPanels] = useState([]);
// //   const orderPanelSearch = useOrderPanelSearch();

// //   // Fetch Purchase Types from backend
// //   const fetchPurchaseTypes = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/purchase-type', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setPurchaseTypes(data.data.map(item => item.name));
// //       } else {
// //         setPurchaseTypes([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching purchase types:', error.message);
// //       setPurchaseTypes([]);
// //     }
// //   };

// //   // Fetch Payment Terms from backend
// //   const fetchPaymentTerms = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/payment-terms', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setPaymentTerms(data.data.map(item => item.name));
// //       } else {
// //         setPaymentTerms([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching payment terms:', error.message);
// //       setPaymentTerms([]);
// //     }
// //   };

// //   // Fetch Sub Companies
// //   const fetchSubCompanies = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/subcompanies', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setSubCompanies(data.data);
// //       } else {
// //         setSubCompanies([]);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching sub-companies:', error.message);
// //       setSubCompanies([]);
// //     }
// //   };

// //   const [header, setHeader] = useState({
// //     vnnNo: "",
// //     branch: null,
// //     branchName: "",
// //     branchCode: "",
// //     subCompanyId: null,
// //     subCompanyName: "",
// //     subCompanyCode: "",
// //     delivery: "Urgent",
// //     date: new Date().toISOString().split('T')[0],
// //     loadingPoints: "",
// //     dropPoints: "",
// //     collectionCharges: "",
// //     cancellationCharges: "",
// //     loadingCharges: "",
// //     otherCharges: "",
// //     partyName: "",
// //     customerId: null
// //   });

// //   const [orders, setOrders] = useState([]);
// //   const [voiceFileInfo, setVoiceFileInfo] = useState(null);
// //   const [memoFile, setMemoFile] = useState(null);
// //   const audioRef = useRef(null);

// //   const [negotiation, setNegotiation] = useState({
// //     maxRate: "",
// //     targetRate: "",
// //     purchaseType: "",
// //     oldRatePercent: "",
// //     remarks1: "",
// //   });

// //   const [vendors, setVendors] = useState([]);
// //   const [voiceUrl, setVoiceUrl] = useState("");

// //   const [approval, setApproval] = useState({
// //     vendorName: "",
// //     vendorId: null,
// //     vendorCode: "",
// //     vendorStatus: "Active",
// //     rateType: "",
// //     finalPerMT: "",
// //     finalFix: "",
// //     vehicleNo: "",
// //     vehicleId: "",
// //     vehicleData: null,
// //     mobile: "",
// //     purchaseType: "",
// //     paymentTerms: "",
// //     approvalStatus: "",
// //     remarks: "",
// //     memoStatus: "Pending",
// //     memoFile: null
// //   });

// //   // Fetch data from APIs
// //   useEffect(() => {
// //     const fetchData = async () => {
// //       await fetchBranches();
// //       await fetchSubCompanies();
// //       await fetchCountries();
// //       await fetchPlants();
// //       await supplierSearch.searchSuppliers();
// //       await customerSearch.searchCustomers();
// //       await fetchPurchaseTypes();
// //       await fetchPaymentTerms();
// //       await fetchNegotiationData();
// //     };
// //     fetchData();
// //   }, []);

// //   const fetchBranches = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/branches', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setBranches(data.data);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching branches:', error);
// //     }
// //   };

// //   const fetchCountries = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/countries', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setCountries(data.data);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching countries:', error);
// //     }
// //   };

// //   const fetchPlants = async () => {
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/plants', {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();
// //       if (data.success && Array.isArray(data.data)) {
// //         setPlants(data.data);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching plants:', error);
// //     }
// //   };

// //   const fetchNegotiationData = async () => {
// //     setFetchLoading(true);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch(`/api/vehicle-negotiation?id=${negotiationId}`, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
// //       const data = await res.json();

// //       if (!data.success) {
// //         throw new Error(data.message || 'Failed to fetch vehicle negotiation');
// //       }

// //       const vn = data.data;

// //       setVnnNumber(vn.vnnNo || "");

// //       // Set header with sub-company
// //       setHeader({
// //         vnnNo: vn.vnnNo || "",
// //         branch: vn.branch || null,
// //         branchName: vn.branchName || "",
// //         branchCode: vn.branchCode || "",
// //         subCompanyId: vn.subCompanyId || null,
// //         subCompanyName: vn.subCompanyName || "",
// //         subCompanyCode: vn.subCompanyCode || "",
// //         delivery: vn.delivery || "Urgent",
// //         date: vn.date ? new Date(vn.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
// //         loadingPoints: vn.loadingPoints?.toString() || "",
// //         dropPoints: vn.dropPoints?.toString() || "",
// //         collectionCharges: vn.collectionCharges?.toString() || "",
// //         cancellationCharges: vn.cancellationCharges || "",
// //         loadingCharges: vn.loadingCharges || "",
// //         otherCharges: vn.otherCharges || "",
// //         partyName: vn.partyName || vn.customerName || "",
// //         customerId: vn.customerId || null
// //       });

// //       if (vn.customerName) {
// //         setSelectedCustomer({
// //           _id: vn.customerId,
// //           customerName: vn.customerName,
// //           customerCode: vn.customerCode || "",
// //           contactPersonName: vn.contactPerson || ""
// //         });
// //         setCustomerSearchQuery(vn.customerName);
// //       }

// //       // Process orders with sub-company
// //       if (vn.orders && vn.orders.length > 0) {
// //         const processedOrders = vn.orders.map(order => ({
// //           ...order,
// //           _id: order._id || uid(),
// //           weight: order.weight?.toString() || "",
// //           collectionCharges: order.collectionCharges?.toString() || "",
// //           cancellationCharges: order.cancellationCharges || "",
// //           loadingCharges: order.loadingCharges || "",
// //           otherCharges: order.otherCharges?.toString() || "",
// //           fromState: order.fromState || '',
// //           localStatus: order.localStatus || 'unknown',
// //           localStatusLabel: order.localStatusLabel || 'Unknown',
// //           // Preserve sub-company from order or use header's sub-company
// //           subCompanyId: order.subCompanyId || vn.subCompanyId || null,
// //           subCompanyName: order.subCompanyName || vn.subCompanyName || '',
// //           subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
// //         }));
// //         setOrders(processedOrders);
// //       } else {
// //         setOrders([defaultOrderRow()]);
// //       }

// //       // Process selected order panels with sub-company
// //       if (vn.selectedOrderPanels && vn.selectedOrderPanels.length > 0) {
// //         const fullPanels = [];
// //         for (const panel of vn.selectedOrderPanels) {
// //           try {
// //             let fullPanel = await orderPanelSearch.getOrderPanelById(panel._id);
// //             if (fullPanel) {
// //               // Add sub-company from the saved data if not present
// //               if (!fullPanel.subCompanyId && vn.subCompanyId) {
// //                 fullPanel.subCompanyId = vn.subCompanyId;
// //                 fullPanel.subCompanyName = vn.subCompanyName;
// //                 fullPanel.subCompanyCode = vn.subCompanyCode;
// //               }
// //               fullPanels.push(fullPanel);
// //             } else {
// //               // If panel not found, use the saved data
// //               fullPanels.push({
// //                 ...panel,
// //                 subCompanyId: panel.subCompanyId || vn.subCompanyId || null,
// //                 subCompanyName: panel.subCompanyName || vn.subCompanyName || '',
// //                 subCompanyCode: panel.subCompanyCode || vn.subCompanyCode || ''
// //               });
// //             }
// //           } catch (err) {
// //             console.error("Error fetching panel:", err);
// //             fullPanels.push({
// //               ...panel,
// //               subCompanyId: panel.subCompanyId || vn.subCompanyId || null,
// //               subCompanyName: panel.subCompanyName || vn.subCompanyName || '',
// //               subCompanyCode: panel.subCompanyCode || vn.subCompanyCode || ''
// //             });
// //           }
// //         }
// //         setSelectedOrderPanels(fullPanels);
// //       }

// //       if (vn.negotiation) {
// //         setNegotiation({
// //           maxRate: vn.negotiation.maxRate?.toString() || "",
// //           targetRate: vn.negotiation.targetRate?.toString() || "",
// //           purchaseType: vn.negotiation.purchaseType || "",
// //           oldRatePercent: vn.negotiation.oldRatePercent || "",
// //           remarks1: vn.negotiation.remarks1 || "",
// //         });
// //       }

// //       if (vn.vendors && vn.vendors.length > 0) {
// //         const processedVendors = vn.vendors.map(vendor => ({
// //           ...vendor,
// //           _id: vendor._id || uid(),
// //           marketRate: vendor.marketRate?.toString() || "",
// //           purchaseType: vendor.purchaseType || ""
// //         }));
// //         setVendors(processedVendors);
// //       } else {
// //         setVendors([defaultVendorRow()]);
// //       }

// //       if (vn.voiceNote) {
// //         setVoiceUrl(vn.voiceNote);
// //       }
// //       if (vn.voiceNoteFile) {
// //         setVoiceFileInfo(vn.voiceNoteFile);
// //       }

// //       if (vn.approval) {
// //         setApproval({
// //           vendorName: vn.approval.vendorName || "",
// //           vendorId: vn.approval.vendorId || null,
// //           vendorCode: vn.approval.vendorCode || "",
// //           vendorStatus: vn.approval.vendorStatus || "Active",
// //           rateType: vn.approval.rateType || "",
// //           finalPerMT: vn.approval.finalPerMT?.toString() || "",
// //           finalFix: vn.approval.finalFix?.toString() || "",
// //           vehicleNo: vn.approval.vehicleNo || "",
// //           vehicleId: vn.approval.vehicleId || "",
// //           vehicleData: vn.approval.vehicleData || null,
// //           mobile: vn.approval.mobile || "",
// //           purchaseType: vn.approval.purchaseType || "",
// //           paymentTerms: vn.approval.paymentTerms || "",
// //           approvalStatus: vn.approval.approvalStatus || "",
// //           remarks: vn.approval.remarks || "",
// //           memoStatus: vn.approval.memoStatus || "Pending",
// //           memoFile: vn.approval.memoFile || null
// //         });

// //         if (vn.approval.vehicleData) {
// //           setSelectedVehicle(vn.approval.vehicleData);
// //         } else if (vn.approval.vehicleId) {
// //           const vehicle = await vehicleSearch.getVehicleById(vn.approval.vehicleId);
// //           if (vehicle) {
// //             setSelectedVehicle(vehicle);
// //           }
// //         }

// //         if (vn.approval.vendorName && supplierSearch.suppliers.length > 0) {
// //           const supplier = supplierSearch.suppliers.find(s => s.supplierName === vn.approval.vendorName);
// //           if (supplier) {
// //             setSelectedSupplier(supplier);
// //           }
// //         }
// //       }

// //     } catch (error) {
// //       console.error('Error fetching vehicle negotiation:', error);
// //       alert(`Failed to load vehicle negotiation: ${error.message}`);
// //     } finally {
// //       setFetchLoading(false);
// //     }
// //   };

// //   const handleCustomerSearch = (query) => {
// //     setCustomerSearchQuery(query);

// //     if (query.trim() === "") {
// //       setFilteredCustomers(customerSearch.customers);
// //     } else {
// //       const filtered = customerSearch.customers.filter(customer =>
// //         customer.customerName.toLowerCase().includes(query.toLowerCase()) ||
// //         customer.customerCode.toLowerCase().includes(query.toLowerCase()) ||
// //         (customer.contactPersonName && customer.contactPersonName.toLowerCase().includes(query.toLowerCase()))
// //       );
// //       setFilteredCustomers(filtered);
// //     }

// //     if (selectedCustomer && query !== selectedCustomer.customerName) {
// //       setSelectedCustomer(null);
// //     }
// //   };

// //   const handleSelectCustomer = (customer) => {
// //     setSelectedCustomer(customer);
// //     setCustomerSearchQuery(customer.customerName);
// //     setShowCustomerDropdown(false);

// //     setHeader(prev => ({
// //       ...prev,
// //       partyName: customer.customerName,
// //       customerId: customer._id
// //     }));

// //     setOrders(prevOrders => 
// //       prevOrders.map(order => ({
// //         ...order,
// //         partyName: customer.customerName,
// //         customerId: customer._id,
// //         customerCode: customer.customerCode,
// //         contactPerson: customer.contactPersonName || ""
// //       }))
// //     );
// //   };

// //   const handleCustomerInputFocus = async () => {
// //     if (!showCustomerDropdown && selectedOrderPanels.length === 0) {
// //       if (customerSearch.customers.length === 0) {
// //         await customerSearch.searchCustomers();
// //       }
// //       setFilteredCustomers(customerSearch.customers);
// //       setShowCustomerDropdown(true);
// //     }
// //   };

// //   const handleCustomerInputBlur = () => {
// //     setTimeout(() => {
// //       setShowCustomerDropdown(false);
// //     }, 200);
// //   };

// //   useEffect(() => {
// //     if (customerSearch.customers.length > 0) {
// //       setFilteredCustomers(customerSearch.customers);
// //     }
// //   }, [customerSearch.customers]);

// //   const handleSupplierSelect = (supplier) => {
// //     setSelectedSupplier(supplier);
// //     setApproval(prev => ({
// //       ...prev,
// //       vendorName: supplier.supplierName,
// //       vendorId: supplier._id,
// //       vendorCode: supplier.supplierCode,
// //       vendorStatus: supplier.supplierStatus || "Active"
// //     }));
// //   };

// //   const handleOrderPanelSelect = async (fullPanel, removePanelId = null) => {
// //     if (removePanelId) {
// //       const panelToRemove = selectedOrderPanels.find(p => p._id === removePanelId);

// //       setSelectedOrderPanels(prev => prev.filter(p => p._id !== removePanelId));
// //       setOrders(prev => prev.filter(order => order.orderPanelId !== removePanelId));

// //       if (panelToRemove) {
// //         setHeader(prev => ({
// //           ...prev,
// //           collectionCharges: String(Math.max(0, (Number(prev.collectionCharges) || 0) - (Number(panelToRemove.collectionCharges) || 0))),
// //           cancellationCharges: String(Math.max(0, (Number(prev.cancellationCharges) || 0) - (Number(panelToRemove.cancellationCharges) || 0))),
// //           loadingCharges: String(Math.max(0, (Number(prev.loadingCharges) || 0) - (Number(panelToRemove.loadingCharges) || 0))),
// //           otherCharges: String(Math.max(0, (Number(prev.otherCharges) || 0) - (Number(panelToRemove.otherCharges) || 0))),
// //           loadingPoints: String(Math.max(0, (Number(prev.loadingPoints) || 0) - (Number(panelToRemove.loadingPoints) || 0))),
// //           dropPoints: String(Math.max(0, (Number(prev.dropPoints) || 0) - (Number(panelToRemove.dropPoints) || 0)))
// //         }));
// //       }

// //       if (selectedOrderPanels.length === 1) {
// //         setOrders([defaultOrderRow()]);
// //         setHeader(prev => ({
// //           ...prev,
// //           branch: null,
// //           branchName: "",
// //           branchCode: "",
// //           subCompanyId: null,
// //           subCompanyName: "",
// //           subCompanyCode: "",
// //           partyName: "",
// //           customerId: null,
// //           collectionCharges: "",
// //           cancellationCharges: "",
// //           loadingCharges: "",
// //           otherCharges: "",
// //           loadingPoints: "",
// //           dropPoints: ""
// //         }));
// //         setSelectedCustomer(null);
// //         setCustomerSearchQuery("");
// //       }
// //     } else {
// //       if (selectedOrderPanels.some(p => p._id === fullPanel._id)) {
// //         alert("This order panel is already selected");
// //         return;
// //       }

// //       const newSelectedPanels = [...selectedOrderPanels, fullPanel];
// //       setSelectedOrderPanels(newSelectedPanels);

// //       if (fullPanel.plantRows && fullPanel.plantRows.length > 0) {
// //         const newOrders = fullPanel.plantRows.map((row) => {
// //           let plantId = null;
// //           let plantName = '';
// //           let plantCode = '';

// //           if (row.plantCode) {
// //             if (typeof row.plantCode === 'object' && row.plantCode._id) {
// //               plantId = row.plantCode._id;
// //               plantName = row.plantCode.name || '';
// //               plantCode = row.plantCode.code || '';
// //             } else if (typeof row.plantCode === 'string' && isValidObjectId(row.plantCode)) {
// //               plantId = row.plantCode;
// //               plantName = row.plantName || '';
// //               plantCode = row.plantCodeValue || '';
// //             }
// //           }

// //           if (!plantId && row.plantCodeValue) {
// //             const plant = plants.find(p => p.code === row.plantCodeValue);
// //             if (plant) {
// //               plantId = plant._id;
// //               plantName = plant.name;
// //               plantCode = plant.code;
// //             }
// //           }

// //           return {
// //             _id: uid(),
// //             orderNo: fullPanel.orderPanelNo,
// //             orderPanelId: fullPanel._id,
// //             partyName: fullPanel.partyName || fullPanel.customerName || "",
// //             customerId: fullPanel.customerId || null,
// //             customerCode: fullPanel.customerCode || "",
// //             contactPerson: fullPanel.contactPerson || "",
// //             plantCode: plantId,
// //             plantName: plantName || row.plantName || "",
// //             plantCodeValue: plantCode || row.plantCodeValue || "",
// //             orderType: row.orderType || "Sales",
// //             pinCode: row.pinCode || "",
// //             from: row.from || null,
// //             fromName: row.fromName || "",
// //             fromState: row.fromState || "",
// //             to: row.to || null,
// //             toName: row.toName || "",
//             locationRemark: row.locationRemark || "",
// //             taluka: row.taluka || "",
// //             talukaName: row.talukaName || "",
// //             district: row.district || "",
// //             districtName: row.districtName || "",
// //             state: row.state || "",
// //             stateName: row.stateName || "",
// //             country: row.country || "",
// //             countryName: row.countryName || "",
// //             weight: row.weight || "",
// //             status: row.status || "Open",
// //             collectionCharges: fullPanel.collectionCharges?.toString() || "",
// //             cancellationCharges: fullPanel.cancellationCharges?.toString() || "",
// //             loadingCharges: fullPanel.loadingCharges?.toString() || "",
// //             otherCharges: fullPanel.otherCharges?.toString() || "",
// //             localStatus: row.localStatus || "unknown",
// //             localStatusLabel: row.localStatusLabel || "Unknown",
// //             subCompanyId: fullPanel.subCompanyId || header.subCompanyId || null,
// //             subCompanyName: fullPanel.subCompanyName || header.subCompanyName || '',
// //             subCompanyCode: fullPanel.subCompanyCode || header.subCompanyCode || ''
// //           };
// //         });

// //         setOrders(prev => {
// //           const existingOrdersFromPanel = prev.filter(o => o.orderPanelId === fullPanel._id);
// //           if (existingOrdersFromPanel.length > 0) {
// //             const otherOrders = prev.filter(o => o.orderPanelId !== fullPanel._id);
// //             return [...otherOrders, ...newOrders];
// //           }
// //           return [...prev, ...newOrders];
// //         });
// //       }

// //       if (selectedOrderPanels.length === 0) {
// //         setHeader(prev => ({
// //           ...prev,
// //           branch: fullPanel.branch || null,
// //           branchName: fullPanel.branchName || "",
// //           branchCode: fullPanel.branchCode || "",
// //           subCompanyId: fullPanel.subCompanyId || null,
// //           subCompanyName: fullPanel.subCompanyName || "",
// //           subCompanyCode: fullPanel.subCompanyCode || "",
// //           delivery: fullPanel.delivery || "Urgent",
// //           date: fullPanel.date ? new Date(fullPanel.date).toISOString().split('T')[0] : prev.date,
// //           partyName: fullPanel.partyName || fullPanel.customerName || "",
// //           customerId: fullPanel.customerId || null,
// //           collectionCharges: fullPanel.collectionCharges?.toString() || "0",
// //           cancellationCharges: fullPanel.cancellationCharges?.toString() || "0",
// //           loadingCharges: fullPanel.loadingCharges?.toString() || "0",
// //           otherCharges: fullPanel.otherCharges?.toString() || "0",
// //           loadingPoints: fullPanel.loadingPoints?.toString() || "0",
// //           dropPoints: fullPanel.dropPoints?.toString() || "0"
// //         }));
// //       } else {
// //         setHeader(prev => ({
// //           ...prev,
// //           collectionCharges: String((Number(prev.collectionCharges) || 0) + (Number(fullPanel.collectionCharges) || 0)),
// //           cancellationCharges: String((Number(prev.cancellationCharges) || 0) + (Number(fullPanel.cancellationCharges) || 0)),
// //           loadingCharges: String((Number(prev.loadingCharges) || 0) + (Number(fullPanel.loadingCharges) || 0)),
// //           otherCharges: String((Number(prev.otherCharges) || 0) + (Number(fullPanel.otherCharges) || 0)),
// //           loadingPoints: String((Number(prev.loadingPoints) || 0) + (Number(fullPanel.loadingPoints) || 0)),
// //           dropPoints: String((Number(prev.dropPoints) || 0) + (Number(fullPanel.dropPoints) || 0))
// //         }));
// //       }

// //       if (selectedOrderPanels.length === 0 && fullPanel.customerId) {
// //         const customer = customerSearch.customers.find(c => c._id === fullPanel.customerId);
// //         if (customer) {
// //           setSelectedCustomer(customer);
// //           setCustomerSearchQuery(customer.customerName);
// //         }
// //       }
// //     }
// //   };

// //   const updateOrder = (id, key, value) => {
// //     setOrders((prev) => prev.map((r) => (r._id === id ? { ...r, [key]: value } : r)));
// //   };

// //   const removeOrder = (id) => {
// //     if (orders.length > 1) {
// //       const orderToRemove = orders.find(o => o._id === id);
// //       if (orderToRemove && orderToRemove.orderPanelId) {
// //         const otherOrdersFromSamePanel = orders.filter(o => 
// //           o.orderPanelId === orderToRemove.orderPanelId && o._id !== id
// //         );

// //         if (otherOrdersFromSamePanel.length === 0) {
// //           setSelectedOrderPanels(prev => 
// //             prev.filter(p => p._id !== orderToRemove.orderPanelId)
// //           );
// //         }
// //       }

// //       setOrders((prev) => prev.filter((x) => x._id !== id));
// //     } else {
// //       alert("At least one order row is required");
// //     }
// //   };

// //   const totalWeight = useMemo(() => {
// //     return orders.reduce((acc, r) => acc + num(r.weight), 0);
// //   }, [orders]);

// //   const addVendor = () => setVendors((p) => [...p, defaultVendorRow()]);
// //   const removeVendor = (id) => {
// //     if (vendors.length > 1) {
// //       setVendors((p) => p.filter((x) => x._id !== id));
// //     } else {
// //       alert("At least one vendor row is required");
// //     }
// //   };
// //   const updateVendor = (id, key, value) =>
// //     setVendors((p) => p.map((v) => (v._id === id ? { ...v, [key]: value } : v)));

// //   const handleMemoUpload = async (e) => {
// //     const file = e.target.files?.[0];
// //     if (!file) return;

// //     const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
// //     if (!allowedTypes.includes(file.type)) {
// //       alert("❌ Please upload only PDF or image files (JPEG, PNG)");
// //       return;
// //     }

// //     if (file.size > 5 * 1024 * 1024) {
// //       alert("❌ File size should be less than 5MB");
// //       return;
// //     }

// //     setMemoFile(file);

// //     const formData = new FormData();
// //     formData.append('file', file);

// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/upload/excel', {
// //         method: 'POST',
// //         headers: {
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: formData,
// //       });

// //       const data = await res.json();

// //       if (data.success) {
// //         setApproval((p) => ({ 
// //           ...p, 
// //           memoStatus: "Uploaded",
// //           memoFile: {
// //             filePath: data.filePath,
// //             fullPath: data.fullPath,
// //             filename: data.filename,
// //             originalName: file.name,
// //             size: file.size,
// //             mimeType: file.type
// //           }
// //         }));
// //         alert("✅ Memo uploaded successfully!");
// //       } else {
// //         throw new Error(data.error || "Upload failed");
// //       }
// //     } catch (error) {
// //       console.error("Error uploading memo:", error);
// //       alert("❌ Failed to upload memo. Please try again.");
// //     }
// //   };

// //   const handleVoiceUpload = async (e) => {
// //     const file = e.target.files?.[0];
// //     if (!file) return;

// //     const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/m4a', 'audio/webm'];
// //     if (!allowedTypes.includes(file.type)) {
// //       alert("❌ Please upload only audio files (MP3, WAV, M4A)");
// //       return;
// //     }

// //     if (file.size > 10 * 1024 * 1024) {
// //       alert("❌ Audio file size should be less than 10MB");
// //       return;
// //     }

// //     const formData = new FormData();
// //     formData.append('file', file);

// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch('/api/upload', {
// //         method: 'POST',
// //         headers: {
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: formData,
// //       });

// //       const data = await res.json();

// //       if (data.success) {
// //         let audioUrl;
// //         if (process.env.NODE_ENV === 'development' && data.filePath) {
// //           audioUrl = data.filePath;
// //         } else {
// //           audioUrl = URL.createObjectURL(file);
// //         }

// //         setVoiceUrl(audioUrl);

// //         setVoiceFileInfo({
// //           filePath: data.filePath,
// //           fullPath: data.fullPath,
// //           filename: data.filename,
// //           originalName: file.name,
// //           size: file.size,
// //           mimeType: file.type
// //         });

// //         alert("✅ Voice note uploaded successfully!");
// //       } else {
// //         throw new Error(data.error || "Upload failed");
// //       }
// //     } catch (error) {
// //       console.error("Error uploading voice note:", error);
// //       alert("❌ Failed to upload voice note. Please try again.");
// //     }
// //   };

// //   const handleCreateVehicle = () => {
// //     router.push('/admin/vehicle2');
// //   };

// //   const handleUpdate = async () => {
// //     if (!header.branch) {
// //       alert("Please select a branch");
// //       return;
// //     }

// //     if (orders.length === 0) {
// //       alert("Please add at least one order");
// //       return;
// //     }

// //     const hasInvalidOrders = orders.some(order => !order.plantCode);
// //     if (hasInvalidOrders) {
// //       const invalidCount = orders.filter(order => !order.plantCode).length;
// //       alert(`Please select plant for all order rows. ${invalidCount} row(s) missing plant code.`);
// //       return;
// //     }

// //     setSaving(true);
// //     setSaveError(null);
// //     setSaveSuccess(false);

// //     try {
// //       const token = localStorage.getItem('token');
// //       if (!token) {
// //         throw new Error("No authentication token found. Please login again.");
// //       }

// //       const payload = {
// //         id: negotiationId,
// //         header: {
// //           ...header,
// //           customerName: selectedCustomer?.customerName || '',
// //           customerCode: selectedCustomer?.customerCode || '',
// //           contactPerson: selectedCustomer?.contactPersonName || '',
// //           customerId: selectedCustomer?._id || null
// //         },
// //         selectedOrderPanels: selectedOrderPanels.map(panel => ({
// //           _id: panel._id,
// //           orderPanelNo: panel.orderPanelNo,
// //           subCompanyId: panel.subCompanyId || header.subCompanyId || null,
// //           subCompanyName: panel.subCompanyName || header.subCompanyName || '',
// //           subCompanyCode: panel.subCompanyCode || header.subCompanyCode || ''
// //         })),
// //         orders: orders.map(order => ({
// //           _id: order._id,
// //           orderNo: order.orderNo,
// //           orderPanelId: order.orderPanelId,
// //           partyName: order.partyName,
// //           customerId: order.customerId || null,
// //           customerCode: order.customerCode,
// //           contactPerson: order.contactPerson,
// //           plantCode: order.plantCode || null,
// //           plantName: order.plantName,
// //           plantCodeValue: order.plantCodeValue,
// //           orderType: order.orderType,
// //           pinCode: order.pinCode,
// //           from: order.from || null,
// //           fromName: order.fromName,
// //           fromState: order.fromState || '',
// //           to: order.to || null,
// //           toName: order.toName,
// //           locationRemark: order.locationRemark || "",
// //           taluka: order.taluka,
// //           talukaName: order.talukaName,
// //           district: order.district,
// //           districtName: order.districtName,
// //           state: order.state,
// //           stateName: order.stateName,
// //           country: order.country,
// //           countryName: order.countryName,
// //           weight: num(order.weight),
// //           status: order.status,
// //           collectionCharges: num(order.collectionCharges) || 0,
// //           cancellationCharges: order.cancellationCharges || 'Nil',
// //           loadingCharges: order.loadingCharges || 'Nil',
// //           otherCharges: num(order.otherCharges) || 0,
// //           localStatus: order.localStatus || 'unknown',
// //           localStatusLabel: order.localStatusLabel || 'Unknown',
// //           subCompanyId: order.subCompanyId || header.subCompanyId || null,
// //           subCompanyName: order.subCompanyName || header.subCompanyName || '',
// //           subCompanyCode: order.subCompanyCode || header.subCompanyCode || ''
// //         })),
// //         totalWeight,
// //         negotiation: {
// //           maxRate: num(negotiation.maxRate),
// //           targetRate: num(negotiation.targetRate),
// //           purchaseType: negotiation.purchaseType,
// //           oldRatePercent: negotiation.oldRatePercent,
// //           remarks1: negotiation.remarks1,
// //         },
// //         vendors: vendors.map(vendor => ({
// //           _id: vendor._id,
// //           vendorName: vendor.vendorName,
// //           vendorCode: vendor.vendorCode || '',
// //           marketRate: num(vendor.marketRate),
// //           purchaseType: vendor.purchaseType || ''
// //         })),
// //         voiceUrl: voiceUrl || '',
// //         voiceFileInfo: voiceFileInfo,
// //         approval: {
// //           vendorName: approval.vendorName,
// //           vendorId: approval.vendorId,
// //           vendorCode: approval.vendorCode,
// //           vendorStatus: approval.vendorStatus,
// //           rateType: approval.rateType,
// //           finalPerMT: num(approval.finalPerMT),
// //           finalFix: num(approval.finalFix),
// //           vehicleNo: approval.vehicleNo,
// //           vehicleId: approval.vehicleId,
// //           vehicleData: approval.vehicleData,
// //           mobile: approval.mobile,
// //           purchaseType: approval.purchaseType,
// //           paymentTerms: approval.paymentTerms,
// //           approvalStatus: approval.approvalStatus,
// //           remarks: approval.remarks,
// //           memoStatus: approval.memoStatus,
// //           memoFile: approval.memoFile
// //         }
// //       };

// //       const res = await fetch('/api/vehicle-negotiation', {
// //         method: 'PUT',
// //         headers: {
// //           'Content-Type': 'application/json',
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: JSON.stringify(payload),
// //       });

// //       const data = await res.json();

// //       if (!res.ok) {
// //         throw new Error(data.message || `Failed to update vehicle negotiation: ${res.status}`);
// //       }

// //       setSaveSuccess(true);

// //       alert(`✅ Vehicle negotiation updated successfully!\nVNN Number: ${header.vnnNo}`);

// //       setTimeout(() => {
// //         router.push('/admin/vehicle-negotiation');
// //       }, 2000);

// //     } catch (error) {
// //       console.error('Error updating vehicle negotiation:', error);
// //       setSaveError(error.message || 'Failed to update vehicle negotiation');
// //       alert(`❌ Error: ${error.message}`);
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const purchaseAmount = useMemo(() => {
// //     if (approval.rateType === "Per MT") {
// //       return num(approval.finalPerMT) * totalWeight;
// //     }
// //     return num(approval.finalFix);
// //   }, [approval.rateType, approval.finalPerMT, approval.finalFix, totalWeight]);

// //   const reportRows = useMemo(() => {
// //     return orders.map((o) => ({
// //       _id: o._id,
// //       date: header.date,
// //       vnn: header.vnnNo,
// //       order: o.orderNo,
// //       partyName: o.partyName || "-",
// //       plantCode: o.plantName || "-",
// //       orderType: o.orderType,
// //       pinCode: o.pinCode || "-",
// //       from: o.fromName || "-",
// //       to: o.toName || "-",
// //       taluka: o.talukaName || "-",
// //       district: o.districtName || "-",
// //       state: o.stateName || "-",
// //       country: o.countryName || "-",
// //       weight: o.weight,
// //       orderStatus: o.status,
// //       approval: approval.approvalStatus || "Pending",
// //       memo: approval.memoStatus || "Pending",
// //     }));
// //   }, [orders, header.date, header.vnnNo, approval.approvalStatus, approval.memoStatus]);

// //   const ordersColumns = [
// //     { key: "orderNo", label: "Order No" },
// //     { key: "partyName", label: "Party Name" },
// //     { key: "plantCode", label: "Plant Code *" },
// //     { key: "plantName", label: "Plant Name" },
// //     { key: "orderType", label: "Order Type" },
// //     { key: "pinCode", label: "Pin Code" },
// //     { key: "from", label: "From" },
// //     { key: "to", label: "To" },
// //     { key: "taluka", label: "Taluka" },
// //     { key: "district", label: "District" },
// //     { key: "state", label: "State" },
// //     { key: "localStatus", label: "Local/Not Local" },
// //     { key: "country", label: "Country" },
// //     { key: "weight", label: "Weight" },
// //     { key: "status", label: "Status" },
// //     { key: "collectionCharges", label: "Collection Charges" },
// //     { key: "cancellationCharges", label: "Cancellation Charges" },
// //     { key: "loadingCharges", label: "Loading Charges" },
// //     { key: "otherCharges", label: "Other Charges" },
// //     { key: "subCompanyName", label: "Sub-Company" },
// //   ];

// //   const vendorColumns = [
// //     { key: "vendorName", label: "Supplier Name" },
// //     { key: "vendorCode", label: "Supplier Code" },
// //     { key: "purchaseType", label: "Purchase - Type", options: PURCHASE_TYPES },
// //     { key: "marketRate", label: "Market Rates", type: "number" },
// //   ];

// //   const billingColumns = [
// //     { key: "billingType", label: "Billing Type", options: BILLING_TYPES },
// //     { key: "loadingPoints", label: "No. of Loading Points", type: "number" },
// //     { key: "dropPoints", label: "No. of Droping Point", type: "number" },
// //   ];

// //   const OrdersTable = ({ rows, onChange, onRemove, readOnly = false }) => {
// //     const columns = ordersColumns;
// //     const isReadOnly = readOnly;

// //     return (
// //       <div className="overflow-auto rounded-xl border border-yellow-300 max-h-[500px]">
// //         <table className="min-w-max w-full text-sm">
// //           <thead className="sticky top-0 bg-yellow-400 z-10">
// //             <tr>
// //               {columns.map((col) => (
// //                 <th
// //                   key={col.key}
// //                   className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
// //                   style={{ minWidth: col.key === "orderNo" ? "120px" : col.key === "partyName" ? "150px" : "120px" }}
// //                 >
// //                   {col.label}
// //                 </th>
// //               ))}
// //               <th className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center">
// //                 Actions
// //               </th>
// //             </tr>
// //           </thead>

// //           <tbody>
// //             {rows.length > 0 ? (
// //               rows.map((row) => {
// //                 return (
// //                   <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.orderNo || ""}
// //                         onChange={(e) => onChange(row._id, 'orderNo', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Order No"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.partyName || ""}
// //                         onChange={(e) => onChange(row._id, 'partyName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Party Name"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.plantCode || ""}
// //                         onChange={(e) => onChange(row._id, 'plantCode', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Plant Code"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.plantName || ""}
// //                         onChange={(e) => onChange(row._id, 'plantName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Plant Name"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <select
// //                         value={row.orderType || ""}
// //                         onChange={(e) => onChange(row._id, 'orderType', e.target.value)}
// //                         disabled={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                       >
// //                         <option value="">Select Order Type</option>
// //                         {ORDER_TYPES.map((opt) => (
// //                           <option key={opt} value={opt}>{opt}</option>
// //                         ))}
// //                       </select>
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.pinCode || ""}
// //                         onChange={(e) => onChange(row._id, 'pinCode', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Pin Code"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.fromName || ""}
// //                         onChange={(e) => onChange(row._id, 'fromName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="From"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.toName || ""}
// //                         onChange={(e) => onChange(row._id, 'toName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="To"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.talukaName || row.taluka || ""}
// //                         onChange={(e) => onChange(row._id, 'talukaName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Taluka"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.districtName || row.district || ""}
// //                         onChange={(e) => onChange(row._id, 'districtName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="District"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.stateName || row.state || ""}
// //                         onChange={(e) => onChange(row._id, 'stateName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="State"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2 text-center">
// //                       {row.fromState && row.stateName ? (
// //                         <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${
// //                           row.fromState.trim().toUpperCase() === row.stateName.trim().toUpperCase()
// //                             ? 'bg-green-100 text-green-800 border border-green-300'
// //                             : 'bg-red-100 text-red-800 border border-red-300'
// //                         }`}>
// //                           {row.fromState.trim().toUpperCase() === row.stateName.trim().toUpperCase() ? '✅ Local' : '❌ Not Local'}
// //                         </span>
// //                       ) : (
// //                         <span className="text-xs text-gray-400">-</span>
// //                       )}
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.countryName || row.country || ""}
// //                         onChange={(e) => onChange(row._id, 'countryName', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Country"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         type="number"
// //                         value={row.weight || ""}
// //                         onChange={(e) => onChange(row._id, 'weight', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Weight"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <select
// //                         value={row.status || ""}
// //                         onChange={(e) => onChange(row._id, 'status', e.target.value)}
// //                         disabled={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                       >
// //                         <option value="">Select Status</option>
// //                         {STATUSES.map((opt) => (
// //                           <option key={opt} value={opt}>{opt}</option>
// //                         ))}
// //                       </select>
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         type="number"
// //                         value={row.collectionCharges || ""}
// //                         onChange={(e) => onChange(row._id, 'collectionCharges', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Collection Charges"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.cancellationCharges || ""}
// //                         onChange={(e) => onChange(row._id, 'cancellationCharges', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Cancellation Charges"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         value={row.loadingCharges || ""}
// //                         onChange={(e) => onChange(row._id, 'loadingCharges', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Loading Charges"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <input
// //                         type="number"
// //                         value={row.otherCharges || ""}
// //                         onChange={(e) => onChange(row._id, 'otherCharges', e.target.value)}
// //                         readOnly={isReadOnly}
// //                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //                         placeholder="Other Charges"
// //                       />
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2">
// //                       <div className="text-sm">
// //                         <span className="font-medium">{row.subCompanyName || '-'}</span>
// //                         {row.subCompanyCode && (
// //                           <span className="text-xs text-gray-500 ml-1">({row.subCompanyCode})</span>
// //                         )}
// //                       </div>
// //                     </td>
// //                     <td className="border border-yellow-300 px-2 py-2 text-center">
// //                       {!isReadOnly && (
// //                         <button
// //                           onClick={() => onRemove(row._id)}
// //                           className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition"
// //                         >
// //                           Remove
// //                         </button>
// //                       )}
// //                       {isReadOnly && (
// //                         <span className="text-xs text-slate-400">Read Only</span>
// //                       )}
// //                     </td>
// //                   </tr>
// //                 );
// //               })
// //             ) : (
// //               <tr>
// //                 <td colSpan={columns.length + 1} className="border border-yellow-300 px-4 py-8 text-center text-slate-400">
// //                   No orders added. Select order panels above to add orders.
// //                 </td>
// //               </tr>
// //             )}
// //           </tbody>
// //         </table>
// //       </div>
// //     );
// //   };

// //   if (fetchLoading) {
// //     return (
// //       <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white p-6">
// //         <div className="flex items-center justify-center h-64">
// //           <div className="text-center">
// //             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
// //             <p className="mt-4 text-slate-600">Loading vehicle negotiation...</p>
// //           </div>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
// //       <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
// //         <div className="mx-auto max-w-full px-4 py-3 flex items-center justify-between">
// //           <div>
// //             <div className="flex items-center gap-3">
// //               <button
// //                 onClick={() => router.push('/admin/vehicle-negotiation')}
// //                 className="text-yellow-600 hover:text-yellow-800 font-medium text-sm flex items-center gap-1"
// //               >
// //                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
// //                 </svg>
// //                 Back to List
// //               </button>
// //               <div className="text-lg font-extrabold text-slate-900">
// //                 Edit Vehicle Negotiation: {header.vnnNo}
// //               </div>
// //             </div>
// //             {saveSuccess && (
// //               <div className="text-sm text-green-600 font-medium mt-1">
// //                 ✅ Vehicle negotiation updated successfully! Redirecting to list...
// //               </div>
// //             )}
// //             {saveError && (
// //               <div className="text-sm text-red-600 font-medium mt-1">
// //                 ❌ {saveError}
// //               </div>
// //             )}
// //           </div>

// //           <div className="flex items-center gap-3">            
// //             <button
// //               onClick={handleUpdate}
// //               disabled={saving}
// //               className={`rounded-xl px-5 py-2 text-sm font-bold text-white transition ${
// //                 saving 
// //                   ? 'bg-gray-400 cursor-not-allowed' 
// //                   : 'bg-yellow-600 hover:bg-yellow-700'
// //               }`}
// //             >
// //               {saving ? (
// //                 <span className="flex items-center gap-2">
// //                   <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
// //                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
// //                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
// //                   </svg>
// //                   Updating...
// //                 </span>
// //               ) : 'Update Negotiation'}
// //             </button>
// //           </div>
// //         </div>
// //       </div>

// //       <div className="mx-auto max-w-full p-4 space-y-4">
// //         {/* PART 1: VEHICLE NEGOTIATION - PART 1 */}
// //         <Card title="Vehicle Negotiation - Panel - Part -1">
// //           <div className="grid grid-cols-12 gap-3 mb-4">
// //             <div className="col-span-12 md:col-span-3">
// //               <label className="text-xs font-bold text-slate-600">Vehicle Negotiation No</label>
// //               <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500">
// //                 {header.vnnNo || "Auto-generated on save"}
// //               </div>
// //             </div>

// //             <div className="col-span-12 md:col-span-6">
// //               <label className="text-xs font-bold text-slate-600">Select Order Panels (Multi-Select)</label>
// //               <MultiSelectOrderPanelDropdown
// //                 selectedPanels={selectedOrderPanels}
// //                 onSelect={handleOrderPanelSelect}
// //                 placeholder="Search and select order panels..."
// //               />
// //               {selectedOrderPanels.length > 0 && (
// //                 <div className="text-xs text-slate-500 mt-1">
// //                   {selectedOrderPanels.length} order panel(s) selected • {orders.length} total order row(s)
// //                 </div>
// //               )}
// //             </div>

// //             <div className="col-span-12 md:col-span-3">
// //               <label className="text-xs font-bold text-slate-600">Branch *</label>
// //               <SearchableDropdown
// //                 items={branches}
// //                 selectedId={header.branch}
// //                 onSelect={(branch) => setHeader(p => ({ ...p, branch: branch?._id || null, branchName: branch?.name || '', branchCode: branch?.code || '' }))}
// //                 placeholder="Search branch... *"
// //                 required={true}
// //                 displayField="name"
// //                 codeField="code"
// //                 disabled={selectedOrderPanels.length > 0}
// //               />
// //             </div>

// //             {/* Sub-Company Dropdown */}
// //             <div className="col-span-12 md:col-span-3">
// //               <label className="text-xs font-bold text-slate-600">Sub-Company</label>
// //               {selectedOrderPanels.length > 0 && selectedOrderPanels[0].subCompanyName ? (
// //                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
// //                   {selectedOrderPanels[0].subCompanyName} ({selectedOrderPanels[0].subCompanyCode})
// //                   <span className="ml-2 text-xs text-gray-500">(Locked - {selectedOrderPanels.length} order(s))</span>
// //                 </div>
// //               ) : header.subCompanyName ? (
// //                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
// //                   {header.subCompanyName} ({header.subCompanyCode})
// //                   <span className="ml-2 text-xs text-gray-500">(Saved)</span>
// //                 </div>
// //               ) : (
// //                 <select
// //                   value={header.subCompanyId || ''}
// //                   onChange={(e) => {
// //                     const subCompanyId = e.target.value;
// //                     const selected = subCompanies.find(sc => sc._id === subCompanyId);
// //                     setHeader(prev => ({
// //                       ...prev,
// //                       subCompanyId: subCompanyId,
// //                       subCompanyName: selected?.name || '',
// //                       subCompanyCode: selected?.code || ''
// //                     }));
// //                     setOrders(prevOrders => 
// //                       prevOrders.map(order => ({
// //                         ...order,
// //                         subCompanyId: subCompanyId,
// //                         subCompanyName: selected?.name || '',
// //                         subCompanyCode: selected?.code || ''
// //                       }))
// //                     );
// //                   }}
// //                   disabled={selectedOrderPanels.length > 0}
// //                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:bg-slate-50 disabled:cursor-not-allowed"
// //                 >
// //                   <option value="">Select Sub-Company</option>
// //                   {subCompanies.map((sc) => (
// //                     <option key={sc._id} value={sc._id}>
// //                       {sc.name} ({sc.code})
// //                     </option>
// //                   ))}
// //                 </select>
// //               )}
// //               {selectedOrderPanels.length > 0 && selectedOrderPanels[0].subCompanyName && (
// //                 <div className="text-xs text-green-600 mt-1">
// //                   ✅ All orders from same sub-company: {selectedOrderPanels[0].subCompanyName}
// //                 </div>
// //               )}
// //             </div>

// //             <Select col="col-span-12 md:col-span-3" label="Delivery" value={header.delivery} onChange={(v) => setHeader((p) => ({ ...p, delivery: v }))} options={["Urgent", "Normal", "Express", "Scheduled"]} readOnly={selectedOrderPanels.length > 0} />
// //             <Input type="date" col="col-span-12 md:col-span-3" label="Date" value={header.date} onChange={(v) => setHeader((p) => ({ ...p, date: v }))} readOnly={selectedOrderPanels.length > 0} />

// //             <div className="col-span-12 md:col-span-3 relative">
// //               <label className="text-xs font-bold text-slate-600">Party Name</label>
// //               <input
// //                 type="text"
// //                 value={selectedCustomer ? selectedCustomer.customerName : header.partyName}
// //                 onChange={(e) => handleCustomerSearch(e.target.value)}
// //                 onFocus={handleCustomerInputFocus}
// //                 onBlur={handleCustomerInputBlur}
// //                 readOnly={selectedOrderPanels.length > 0}
// //                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${selectedOrderPanels.length > 0 ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'}`}
// //                 placeholder="Search customer by name..."
// //                 autoComplete="off"
// //               />
// //               {showCustomerDropdown && selectedOrderPanels.length === 0 && (
// //                 <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
// //                   {customerSearch.loading ? (
// //                     <div className="p-3 text-center text-sm text-slate-500">
// //                       <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
// //                       <p className="mt-1">Loading customers...</p>
// //                     </div>
// //                   ) : filteredCustomers.length > 0 ? (
// //                     filteredCustomers.map((customer) => (
// //                       <div key={customer._id} onMouseDown={() => handleSelectCustomer(customer)} className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0">
// //                         <div className="font-medium text-slate-800">{customer.customerName}</div>
// //                         <div className="text-xs text-slate-500 mt-1">Code: {customer.customerCode}</div>
// //                       </div>
// //                     ))
// //                   ) : (
// //                     <div className="p-3 text-center text-sm text-slate-500">No customers found</div>
// //                   )}
// //                 </div>
// //               )}
// //             </div>
// //           </div>

// //           <div className="mb-4">
// //             <div className="text-sm font-bold text-slate-700 mb-2">Billing Type / Charges</div>
// //             <BillingTypeTable header={header} setHeader={setHeader} billingColumns={billingColumns} selectedOrderPanels={selectedOrderPanels} orders={orders} />
// //           </div>

// //           {/* Orders Table */}
// //           <div>
// //             <div className="flex items-center justify-between mb-4">
// //               <div className="text-sm font-bold text-slate-700">
// //                 Orders (Part-1) - {selectedOrderPanels.length > 0 ? "Multi - Order" : "Single Order"} - {orders.length} row{orders.length !== 1 ? 's' : ''}
// //               </div>
// //             </div>
// //             <OrdersTable 
// //               rows={orders} 
// //               onChange={updateOrder} 
// //               onRemove={removeOrder} 
// //               readOnly={selectedOrderPanels.length > 0}
// //             />
// //           </div>

// //           <div className="flex justify-end mt-4">
// //             <div className="flex items-center gap-3 border border-yellow-300 px-6 py-3 bg-yellow-50 rounded-xl">
// //               <div className="text-sm font-extrabold text-slate-900">Total Weight:</div>
// //               <div className="text-xl font-extrabold text-emerald-700">{totalWeight}</div>
// //             </div>
// //           </div>

// //           {/* Suppliers / Market Rates Section - Added at bottom of Part 1 */}
// //           <div className="mt-6">
// //             <div className="flex items-center justify-between mb-4">
// //               <div className="text-sm font-bold text-slate-700">Suppliers / Market Rates</div>
// //               <button
// //                 onClick={addVendor}
// //                 className="rounded-xl bg-yellow-600 px-4 py-2 text-sm font-bold text-white hover:bg-yellow-700"
// //               >
// //                 + Add Supplier
// //               </button>
// //             </div>
// //             <VendorsTable rows={vendors} onChange={updateVendor} onRemove={removeVendor} onAdd={addVendor} vendorColumns={vendorColumns} suppliers={supplierSearch?.suppliers || []} purchaseTypes={purchaseTypes} />
// //           </div>
// //         </Card>

// //         {/* PART 2: VEHICLE NEGOTIATION - PART 2 */}
// //         <Card title="Vehicle - Negotiation - Part - 2">
// //           <div className="grid grid-cols-12 gap-3 mb-4">
// //             <Input col="col-span-12 md:col-span-3" label="Max Rate" value={negotiation.maxRate} onChange={(v) => setNegotiation((p) => ({ ...p, maxRate: v }))} />
// //             <Input col="col-span-12 md:col-span-3" label="Target Rate" value={negotiation.targetRate} onChange={(v) => setNegotiation((p) => ({ ...p, targetRate: v }))} />
// //             <Input col="col-span-12 md:col-span-3" label="Old Rate %" value={negotiation.oldRatePercent} onChange={(v) => setNegotiation((p) => ({ ...p, oldRatePercent: v }))} />
// //           </div>

// //           {/* Remarks & Voice Note */}
// //           <div className="grid grid-cols-12 gap-4">
// //             <div className="col-span-12 md:col-span-7">
// //               <div className="rounded-xl border border-slate-200 p-4">
// //                 <div className="text-sm font-extrabold text-slate-900 mb-3">Remarks</div>
// //                 <textarea
// //                   value={negotiation.remarks1}
// //                   onChange={(e) => setNegotiation((p) => ({ ...p, remarks1: e.target.value }))}
// //                   className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none cursor-not-allowed"
// //                   rows={2}
// //                   placeholder="Enter remarks..."
// //                   readOnly={true}
// //                 />
// //               </div>
// //             </div>
// //             <div className="col-span-12 md:col-span-5">
// //               <div className="rounded-xl border border-slate-200 p-4">
// //                 <div className="text-sm font-extrabold text-slate-900 mb-3">Voice Note</div>
// //                 <input type="file" accept="audio/*" onChange={handleVoiceUpload} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200" />
// //                 {voiceUrl && (
// //                   <div className="mt-3">
// //                     <audio ref={audioRef} src={voiceUrl} controls className="w-full" />
// //                     {voiceFileInfo?.filePath && process.env.NODE_ENV === 'development' && (
// //                       <div className="mt-2 text-xs text-slate-500">File: {voiceFileInfo.originalName}</div>
// //                     )}
// //                   </div>
// //                 )}
// //               </div>
// //             </div>
// //           </div>
// //         </Card>

// //         {/* PART 3: VEHICLE APPROVAL - PART 3 */}
// //         <Card title="Vehicle - Approval - Part - 3">
// //           <div className="grid grid-cols-12 gap-3 mb-4">
// //             <div className="col-span-12 md:col-span-4">
// //               <label className="text-xs font-bold text-slate-600">Supplier Name</label>
// //               <SupplierSearchDropdown value={selectedSupplier ? selectedSupplier.supplierName : approval.vendorName} onSelect={handleSupplierSelect} placeholder="Search supplier..." readOnly={false} />
// //             </div>
// //             <Select col="col-span-12 md:col-span-4" label="Supplier (Status)" value={approval.vendorStatus} onChange={(v) => setApproval((p) => ({ ...p, vendorStatus: v }))} options={VENDOR_STATUS} readOnly={true} />
// //             <Select 
// //               col="col-span-12 md:col-span-4" 
// //               label="Rate - Type" 
// //               value={approval.rateType} 
// //               onChange={(v) => {
// //                 setApproval((p) => ({ ...p, rateType: v }));
// //                 if (v === "Per MT") {
// //                   setApproval((p) => ({ ...p, finalFix: "" }));
// //                 } else if (v === "Fixed") {
// //                   setApproval((p) => ({ ...p, finalPerMT: "" }));
// //                 }
// //               }} 
// //               options={RATE_TYPES} 
// //               readOnly={false} 
// //             />
// //           </div>

// //           <div className="grid grid-cols-12 gap-3 mb-4">
// //             <Input 
// //               col="col-span-12 md:col-span-4" 
// //               label="Final - Per MT (A)" 
// //               value={approval.finalPerMT} 
// //               onChange={(v) => setApproval((p) => ({ ...p, finalPerMT: v }))} 
// //               readOnly={approval.rateType === "Fixed"} 
// //             />
// //             <div className="col-span-12 md:col-span-4 mt-2">
// //               <div className="flex flex-col">
// //                 <label className="text-xs font-bold text-slate-600">Weight (B)</label>
// //                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-slate-900">{totalWeight}</div>
// //               </div>
// //             </div>
// //             <div className="col-span-12 md:col-span-4 mt-2">
// //               <div className="flex flex-col">
// //                 <label className="text-xs font-bold text-slate-600">Purchase Amount (A x B)</label>
// //                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-emerald-700">{purchaseAmount}</div>
// //               </div>
// //             </div>
// //           </div>

// //           <div className="grid grid-cols-12 gap-3 mb-4">
// //             <Input 
// //               col="col-span-12 md:col-span-4" 
// //               label="Final - Fix" 
// //               value={approval.finalFix} 
// //               onChange={(v) => setApproval((p) => ({ ...p, finalFix: v }))} 
// //               readOnly={approval.rateType === "Per MT"} 
// //             />
// //             <div className="col-span-12 md:col-span-4">
// //               <label className="text-xs font-bold text-slate-600">Vehicle Number</label>
// //               <input type="text" value={approval.vehicleNo || ""} onChange={(e) => setApproval((p) => ({ ...p, vehicleNo: e.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200" placeholder="Enter vehicle number..." />
// //             </div>
// //             <Input col="col-span-12 md:col-span-4" label="Mobile" value={approval.mobile} onChange={(v) => setApproval((p) => ({ ...p, mobile: v }))} readOnly={false} />
// //           </div>

// //           <div className="grid grid-cols-12 gap-3 mb-4">
// //             <Select 
// //               col="col-span-12 md:col-span-4" 
// //               label="Purchase - Type" 
// //               value={approval.purchaseType} 
// //               onChange={(v) => setApproval((p) => ({ ...p, purchaseType: v }))} 
// //               options={purchaseTypes.length > 0 ? purchaseTypes : PURCHASE_TYPES}
// //               readOnly={false} 
// //             />
// //             <Select 
// //               col="col-span-12 md:col-span-4" 
// //               label="Payment - Terms" 
// //               value={approval.paymentTerms} 
// //               onChange={(v) => setApproval((p) => ({ ...p, paymentTerms: v }))} 
// //               options={paymentTerms.length > 0 ? paymentTerms : PAYMENT_TERMS}
// //               readOnly={false} 
// //             />
// //             <Select col="col-span-12 md:col-span-4" label="Approval" value={approval.approvalStatus} onChange={(v) => setApproval((p) => ({ ...p, approvalStatus: v }))} options={APPROVALS} readOnly={true} />
// //           </div>

// //           <div>
// //             <div className="text-sm font-extrabold text-slate-900 mb-3">Remarks</div>
// //             <textarea
// //               value={approval.remarks}
// //               onChange={(e) => setApproval((p) => ({ ...p, remarks: e.target.value }))}
// //               className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //               rows={2}
// //               placeholder="Enter approval remarks..."
// //               readOnly={false}
// //             />
// //           </div>
// //         </Card>

// //         {/* MEMO UPLOAD with Approval Dropdown */}
// //         <Card title="Memo - Upload">
// //           <div className="rounded-xl border border-slate-200 p-4">
// //             <div className="text-sm font-extrabold text-slate-900 mb-3">Memo Upload</div>
// //             <input
// //               type="file"
// //               accept=".pdf,.png,.jpg,.jpeg"
// //               onChange={handleMemoUpload}
// //               className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
// //             />
// //             <div className="mt-3 text-sm">
// //               Status:{" "}
// //               <span className={`font-extrabold ${approval.memoStatus === "Uploaded" ? "text-green-700" : "text-yellow-700"}`}>
// //                 {approval.memoStatus || "Pending"}
// //               </span>
// //             </div>
// //             <div className="mt-3">
// //               <label className="text-xs font-bold text-slate-600">Memo Approval</label>
// //               <select
// //                 value={approval.approvalStatus || ""}
// //                 onChange={(e) => setApproval((p) => ({ ...p, approvalStatus: e.target.value }))}
// //                 className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none cursor-not-allowed"
// //                 disabled={true}
// //               >
// //                 <option value="">Select Approval</option>
// //                 {APPROVALS.map((opt) => (
// //                   <option key={opt} value={opt}>{opt}</option>
// //                 ))}
// //               </select>
// //             </div>
// //             {approval.memoFile && (
// //               <div className="mt-2 text-xs text-slate-600">
// //                 File: {approval.memoFile.originalName}
// //                 {approval.memoFile.filePath && process.env.NODE_ENV === 'development' && (
// //                   <a href={approval.memoFile.filePath} target="_blank" rel="noopener noreferrer" className="ml-2 text-sky-600 hover:underline">View</a>
// //                 )}
// //               </div>
// //             )}
// //           </div>
// //         </Card>
// //       </div>
// //     </div>
// //   );
// // }

// "use client";

// import { useMemo, useRef, useState, useEffect } from "react";
// import { useRouter, useParams } from "next/navigation";
// import mongoose from 'mongoose';

// /* =======================
//   HELPERS / CONSTANTS
// ======================= */
// const ORDER_TYPES = ["Sales", "STO Order", "Export", "Import"];
// const STATUSES = ["Open", "Hold", "Cancelled"];
// const BILLING_TYPES = ["Multi - Order", "Single Order"];

// const PURCHASE_TYPES = ["Loading & Unloading", "Unloading Only", "Safi Vehicle"];
// const VENDOR_STATUS = ["Active", "Blacklisted"];
// const RATE_TYPES = ["Per MT", "Fixed"];
// const PAYMENT_TERMS = [
//   "80 % Advance",
//   "90 % Advance",
//   "Rs.10,000/- Balance Only",
//   "Rs. 5000/- Balance Only",
//   "Full Payment after Delivery",
// ];
// const APPROVALS = ["Approved", "Reject", "Pending"];

// function uid() {
//   return Math.random().toString(36).slice(2, 10);
// }

// function num(v) {
//   const n = Number(v);
//   return Number.isFinite(n) ? n : 0;
// }

// function isValidObjectId(id) {
//   return id && mongoose.Types.ObjectId.isValid(id);
// }

// /* =======================
//   Supplier Search Hook
// ========================= */
// function useSupplierSearch() {
//   const [suppliers, setSuppliers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const searchSuppliers = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/suppliers', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setSuppliers(data.data);
//       } else {
//         setSuppliers([]);
//       }
//     } catch (err) {
//       console.error('Error fetching suppliers:', err);
//       setSuppliers([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return { suppliers, loading, error, searchSuppliers };
// }

// /* =======================
//   Customer Search Hook
// ========================= */
// function useCustomerSearch() {
//   const [customers, setCustomers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const searchCustomers = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/customers', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setCustomers(data.data);
//       } else {
//         setCustomers([]);
//       }
//     } catch (err) {
//       console.error('Error fetching customers:', err);
//       setCustomers([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return { customers, loading, error, searchCustomers };
// }

// /* =======================
//   Vehicle Search Hook
// ========================= */
// function useVehicleSearch() {
//   const [vehicles, setVehicles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const searchVehicles = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/vehicles', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setVehicles(data.data);
//       } else {
//         setVehicles([]);
//       }
//     } catch (err) {
//       console.error('Error fetching vehicles:', err);
//       setVehicles([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getVehicleById = async (id) => {
//     setLoading(true);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch(`/api/vehicles?id=${id}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && data.data) {
//         return data.data;
//       }
//       return null;
//     } catch (err) {
//       console.error('Error fetching vehicle:', err);
//       return null;
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     searchVehicles();
//   }, []);

//   return { vehicles, loading, error, searchVehicles, getVehicleById };
// }

// /* =======================
//   Order Panel Search Hook
// ========================= */
// function useOrderPanelSearch() {
//   const [orderPanels, setOrderPanels] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const searchOrderPanels = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/order-panel', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setOrderPanels(data.data);
//       } else {
//         setOrderPanels([]);
//       }
//     } catch (err) {
//       console.error('Error fetching order panels:', err);
//       setOrderPanels([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getOrderPanelById = async (id) => {
//     setLoading(true);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch(`/api/order-panel?id=${id}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && data.data) {
//         return data.data;
//       }
//       return null;
//     } catch (err) {
//       console.error('Error fetching order panel:', err);
//       return null;
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     searchOrderPanels();
//   }, []);

//   return { orderPanels, loading, error, searchOrderPanels, getOrderPanelById };
// }

// /* =======================
//   DEFAULT ROWS
// ======================= */
// function defaultOrderRow() {
//   return {
//     _id: uid(),
//     orderNo: "",
//     orderPanelId: "",
//     partyName: "",
//     customerId: null,
//     customerCode: "",
//     contactPerson: "",
//     plantCode: null,
//     plantName: "",
//     plantCodeValue: "",
//     orderType: "Sales",
//     pinCode: "",
//     from: null,
//     fromName: "",
//     fromState: "",
//     to: null,
//     toName: "",
//     taluka: "",
//     talukaName: "",
//     district: "",
//     districtName: "",
//     state: "",
//     stateName: "",
//     country: "",
//     countryName: "",
//     weight: "",
//     status: "Open",
//     collectionCharges: "",
//     cancellationCharges: "",
//     loadingCharges: "",
//     otherCharges: "",
//     localStatus: "unknown",
//     localStatusLabel: "Unknown",
//     subCompanyId: null,
//     subCompanyName: "",
//     subCompanyCode: ""
//   };
// }

// function defaultVendorRow() {
//   return {
//     _id: uid(),
//     vendorName: "",
//     vendorCode: "", 
//     marketRate: "",
//     purchaseType: "",
//   };
// }

// /* =======================
//   UI COMPONENTS
// ========================= */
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

// function Input({ label, value, onChange, col = "", type = "text", readOnly = false }) {
//   return (
//     <div className={col}>
//       <label className="text-xs font-bold text-slate-600">{label}</label>
//       <input
//         type={type}
//         value={value || ""}
//         onChange={(e) => onChange?.(e.target.value)}
//         readOnly={readOnly}
//         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
//           readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
//         }`}
//       />
//     </div>
//   );
// }

// function Select({ label, value, onChange, options = [], col = "", readOnly = false }) {
//   return (
//     <div className={col}>
//       <label className="text-xs font-bold text-slate-600">{label}</label>
//       <select
//         value={value || ""}
//         onChange={(e) => onChange?.(e.target.value)}
//         disabled={readOnly}
//         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
//           readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
//         }`}
//       >
//         <option value="">Select {label}</option>
//         {options.map((o) => (
//           <option key={o} value={o}>{o}</option>
//         ))}
//       </select>
//     </div>
//   );
// }

// function TableSearchableDropdown({ 
//   items, 
//   selectedId, 
//   onSelect, 
//   placeholder = "Search...",
//   required = false,
//   displayField = 'name',
//   codeField = 'code',
//   disabled = false,
//   showCode = true,
//   cellId = ""
// }) {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filteredItems, setFilteredItems] = useState([]);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [selectedItem, setSelectedItem] = useState(null);
//   const inputRef = useRef(null);
//   const dropdownRef = useRef(null);
//   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
//   const isUpdatingRef = useRef(false);

//   useEffect(() => {
//     if (isUpdatingRef.current) return;

//     if (selectedId && typeof selectedId === 'string') {
//       const item = items.find(i => i._id === selectedId || i.code === selectedId || i.supplierName === selectedId);
//       if (item) {
//         setSelectedItem(item);
//         setSearchQuery(getDisplayValue(item));
//       } else {
//         setSelectedItem(null);
//         setSearchQuery("");
//       }
//     } else {
//       setSelectedItem(null);
//       setSearchQuery("");
//     }
//   }, [items, selectedId, displayField, codeField]);

//   useEffect(() => {
//     setFilteredItems(items);
//   }, [items]);

//   const getDisplayValue = (item) => {
//     if (!item) return "";
//     const display = item[displayField] || "";
//     const code = item[codeField] && showCode ? ` (${item[codeField]})` : "";
//     return `${display}${code}`;
//   };

//   const handleSearch = (query) => {
//     setSearchQuery(query);

//     if (!query.trim()) {
//       setFilteredItems(items);
//     } else {
//       const filtered = items.filter(item => {
//         const display = (item[displayField] || '').toLowerCase();
//         const code = (item[codeField] || '').toLowerCase();
//         const searchLower = query.toLowerCase();
//         return display.includes(searchLower) || code.includes(searchLower);
//       });
//       setFilteredItems(filtered);
//     }

//     if (selectedItem && query !== getDisplayValue(selectedItem)) {
//       setSelectedItem(null);
//       isUpdatingRef.current = true;
//       onSelect?.(null);
//       setTimeout(() => { isUpdatingRef.current = false; }, 100);
//     }
//   };

//   const handleSelectItem = (item) => {
//     setSelectedItem(item);
//     setSearchQuery(getDisplayValue(item));
//     setShowDropdown(false);
//     isUpdatingRef.current = true;
//     onSelect?.(item);
//     setTimeout(() => { isUpdatingRef.current = false; }, 100);
//   };

//   const handleInputFocus = () => {
//     if (disabled) return;

//     if (inputRef.current) {
//       const rect = inputRef.current.getBoundingClientRect();
//       setDropdownPosition({
//         top: rect.bottom + window.scrollY,
//         left: rect.left + window.scrollX,
//         width: rect.width
//       });
//     }

//     setFilteredItems(items);
//     setShowDropdown(true);
//   };

//   const handleInputBlur = () => {
//     setTimeout(() => {
//       if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
//         setShowDropdown(false);
//       }
//     }, 200);
//   };

//   useEffect(() => {
//     const handleScroll = () => {
//       if (showDropdown && inputRef.current) {
//         const rect = inputRef.current.getBoundingClientRect();
//         setDropdownPosition({
//           top: rect.bottom + window.scrollY,
//           left: rect.left + window.scrollX,
//           width: rect.width
//         });
//       }
//     };

//     window.addEventListener('scroll', handleScroll, true);
//     window.addEventListener('resize', handleScroll);

//     return () => {
//       window.removeEventListener('scroll', handleScroll, true);
//       window.removeEventListener('resize', handleScroll);
//     };
//   }, [showDropdown]);

//   return (
//     <div className="relative w-full">
//       <input
//         ref={inputRef}
//         type="text"
//         value={searchQuery}
//         onChange={(e) => handleSearch(e.target.value)}
//         onFocus={handleInputFocus}
//         onBlur={handleInputBlur}
//         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:opacity-50"
//         placeholder={placeholder}
//         required={required}
//         disabled={disabled}
//         autoComplete="off"
//       />

//       {showDropdown && !disabled && (
//         <div 
//           ref={dropdownRef}
//           style={{
//             position: 'fixed',
//             top: dropdownPosition.top,
//             left: dropdownPosition.left,
//             width: dropdownPosition.width,
//             zIndex: 9999
//           }}
//           className="bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
//         >
//           {filteredItems.length > 0 ? (
//             filteredItems.map((item) => (
//               <div
//                 key={item._id}
//                 onMouseDown={(e) => {
//                   e.preventDefault();
//                   handleSelectItem(item);
//                 }}
//                 className={`p-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${
//                   selectedItem?._id === item._id ? 'bg-sky-50' : ''
//                 }`}
//               >
//                 <div className="font-medium text-slate-800 text-sm">
//                   {item[displayField]}
//                 </div>
//                 {item[codeField] && showCode && (
//                   <div className="text-xs text-slate-500 mt-0.5">
//                     Code: {item[codeField]}
//                   </div>
//                 )}
//               </div>
//             ))
//           ) : (
//             <div className="p-2 text-center text-sm text-slate-500">
//               {searchQuery.trim() ? 
//                 `No items found for "${searchQuery}"` : 
//                 "No items available"
//               }
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// function SearchableDropdown({ 
//   items, 
//   selectedId, 
//   onSelect, 
//   placeholder = "Search...",
//   required = false,
//   displayField = 'name',
//   codeField = 'code',
//   disabled = false
// }) {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filteredItems, setFilteredItems] = useState([]);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [selectedItem, setSelectedItem] = useState(null);
//   const dropdownRef = useRef(null);

//   useEffect(() => {
//     setFilteredItems(items);
//     if (selectedId) {
//       const item = items.find(i => i._id === selectedId || i.code === selectedId);
//       setSelectedItem(item);
//       if (item) {
//         setSearchQuery(getDisplayValue(item));
//       }
//     } else {
//       setSelectedItem(null);
//       setSearchQuery("");
//     }
//   }, [items, selectedId, displayField]);

//   const getDisplayValue = (item) => {
//     if (!item) return "";
//     if (displayField === 'customerName') return item.customerName || "";
//     if (displayField === 'supplierName') return `${item.supplierName || ''} (${item.supplierCode || ''})`;
//     if (displayField === 'vehicleNumber') return `${item.vehicleNumber} - ${item.ownerName || ''}`;
//     const display = item[displayField] || "";
//     const code = item[codeField] ? `(${item[codeField]})` : "";
//     return `${display} ${code}`.trim();
//   };

//   const handleSearch = (query) => {
//     setSearchQuery(query);

//     if (!query.trim()) {
//       setFilteredItems(items);
//     } else {
//       const filtered = items.filter(item => {
//         if (displayField === 'supplierName') {
//           return (item.supplierName && item.supplierName.toLowerCase().includes(query.toLowerCase())) ||
//                  (item.supplierCode && item.supplierCode.toLowerCase().includes(query.toLowerCase()));
//         }
//         if (displayField === 'vehicleNumber') {
//           return (item.vehicleNumber && item.vehicleNumber.toLowerCase().includes(query.toLowerCase())) ||
//                  (item.ownerName && item.ownerName.toLowerCase().includes(query.toLowerCase())) ||
//                  (item.rcNumber && item.rcNumber.toLowerCase().includes(query.toLowerCase()));
//         }
//         return (item[displayField] && item[displayField].toLowerCase().includes(query.toLowerCase())) ||
//                (item[codeField] && item[codeField].toLowerCase().includes(query.toLowerCase())) ||
//                (item.customerName && item.customerName.toLowerCase().includes(query.toLowerCase()));
//       });
//       setFilteredItems(filtered);
//     }

//     if (selectedItem && query !== getDisplayValue(selectedItem)) {
//       setSelectedItem(null);
//       onSelect?.(null);
//     }
//   };

//   const handleSelectItem = (item) => {
//     setSelectedItem(item);
//     setSearchQuery(getDisplayValue(item));
//     setShowDropdown(false);
//     onSelect?.(item);
//   };

//   const handleInputFocus = () => {
//     if (!showDropdown && !disabled) {
//       setFilteredItems(items);
//       setShowDropdown(true);
//     }
//   };

//   const handleInputBlur = () => {
//     setTimeout(() => {
//       if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
//         setShowDropdown(false);
//         if (selectedItem) {
//           setSearchQuery(getDisplayValue(selectedItem));
//         }
//       }
//     }, 200);
//   };

//   return (
//     <div className="relative" ref={dropdownRef}>
//       <input
//         type="text"
//         value={searchQuery}
//         onChange={(e) => handleSearch(e.target.value)}
//         onFocus={handleInputFocus}
//         onBlur={handleInputBlur}
//         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
//           disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
//         }`}
//         placeholder={placeholder}
//         required={required}
//         disabled={disabled}
//         autoComplete="off"
//       />

//       {showDropdown && !disabled && (
//         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//           {filteredItems.length > 0 ? (
//             filteredItems.map((item) => (
//               <div
//                 key={item._id}
//                 onMouseDown={() => handleSelectItem(item)}
//                 className={`p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${
//                   selectedItem?._id === item._id ? 'bg-sky-50' : ''
//                 }`}
//               >
//                 <div className="font-medium text-slate-800">
//                   {displayField === 'supplierName' ? item.supplierName : 
//                    displayField === 'vehicleNumber' ? item.vehicleNumber : 
//                    (item[displayField] || item.customerName)}
//                 </div>
//                 <div className="text-xs text-slate-500 mt-1">
//                   {displayField === 'supplierName' ? (
//                     <>
//                       Code: {item.supplierCode} | Status: {item.supplierStatus || 'Active'}
//                     </>
//                   ) : displayField === 'vehicleNumber' ? (
//                     <>
//                       Owner: {item.ownerName} | RC: {item.rcNumber}
//                     </>
//                   ) : (
//                     item[codeField] && `Code: ${item[codeField]}`
//                   )}
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="p-3 text-center text-sm text-slate-500">
//               {searchQuery.trim() ? 
//                 `No items found for "${searchQuery}"` : 
//                 "No items available"
//               }
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// function SupplierSearchDropdown({ 
//   value, 
//   onSelect,
//   placeholder = "Search supplier...",
//   readOnly = false
// }) {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [suppliers, setSuppliers] = useState([]);
//   const dropdownRef = useRef(null);
//   const supplierSearch = useSupplierSearch();

//   useEffect(() => {
//     supplierSearch.searchSuppliers();
//   }, []);

//   useEffect(() => {
//     if (value) {
//       setSearchQuery(value);
//     } else {
//       setSearchQuery("");
//     }
//   }, [value]);

//   useEffect(() => {
//     setSuppliers(supplierSearch.suppliers);
//   }, [supplierSearch.suppliers]);

//   const handleSearch = (query) => {
//     if (readOnly) return;
//     setSearchQuery(query);
//     if (!showDropdown) {
//       setShowDropdown(true);
//     }

//     if (!query.trim()) {
//       setSuppliers(supplierSearch.suppliers);
//     } else {
//       const filtered = supplierSearch.suppliers.filter(supplier =>
//         supplier.supplierName?.toLowerCase().includes(query.toLowerCase()) ||
//         supplier.supplierCode?.toLowerCase().includes(query.toLowerCase())
//       );
//       setSuppliers(filtered);
//     }
//   };

//   const handleSelectItem = (supplier) => {
//     if (readOnly) return;
//     setSearchQuery(supplier.supplierName);
//     setShowDropdown(false);
//     onSelect(supplier);
//   };

//   const handleInputFocus = async () => {
//     if (readOnly) return;
//     if (supplierSearch.suppliers.length === 0) {
//       await supplierSearch.searchSuppliers();
//     }
//     setSuppliers(supplierSearch.suppliers);
//     setShowDropdown(true);
//   };

//   return (
//     <div className="relative" ref={dropdownRef}>
//       <input
//         type="text"
//         value={searchQuery}
//         onChange={(e) => handleSearch(e.target.value)}
//         onFocus={handleInputFocus}
//         onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
//         readOnly={readOnly}
//         className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
//           readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
//         }`}
//         placeholder={placeholder}
//         autoComplete="off"
//       />

//       {showDropdown && !readOnly && (
//         <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//           {supplierSearch.loading ? (
//             <div className="p-3 text-center text-sm text-slate-500">
//               <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
//               <p className="mt-1">Loading suppliers...</p>
//             </div>
//           ) : suppliers.length > 0 ? (
//             suppliers.map((supplier) => (
//               <div
//                 key={supplier._id}
//                 onMouseDown={() => handleSelectItem(supplier)}
//                 className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
//               >
//                 <div className="font-medium text-slate-800">
//                   {supplier.supplierName}
//                 </div>
//                 <div className="text-xs text-slate-500 mt-1">
//                   Code: {supplier.supplierCode} | Status: {supplier.supplierStatus || 'Active'}
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="p-3 text-center text-sm text-slate-500">
//               No suppliers found
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// function MultiSelectOrderPanelDropdown({ 
//   selectedPanels = [],
//   onSelect,
//   placeholder = "Search and select order panels..."
// }) {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [panels, setPanels] = useState([]);
//   const [allPanels, setAllPanels] = useState([]);
//   const dropdownRef = useRef(null);
//   const inputRef = useRef(null);
//   const orderPanelSearch = useOrderPanelSearch();

//   useEffect(() => {
//     if (orderPanelSearch.orderPanels.length > 0) {
//       setAllPanels(orderPanelSearch.orderPanels);

//       const selectedIds = selectedPanels.map(p => p._id);
//       const filtered = orderPanelSearch.orderPanels.filter(
//         panel => !selectedIds.includes(panel._id)
//       );
//       setPanels(filtered);
//     }
//   }, [orderPanelSearch.orderPanels, selectedPanels]);

//   const handleSearch = (query) => {
//     setSearchQuery(query);

//     const selectedIds = selectedPanels.map(p => p._id);

//     if (!query.trim()) {
//       const filtered = allPanels.filter(panel => !selectedIds.includes(panel._id));
//       setPanels(filtered);
//     } else {
//       const filtered = allPanels.filter(panel => 
//         !selectedIds.includes(panel._id) && (
//           panel.orderPanelNo?.toLowerCase().includes(query.toLowerCase()) ||
//           panel.partyName?.toLowerCase().includes(query.toLowerCase()) ||
//           panel.customerName?.toLowerCase().includes(query.toLowerCase())
//         )
//       );
//       setPanels(filtered);
//     }
//   };

//   const handleSelectPanel = async (panel) => {
//     setSearchQuery("");

//     if (selectedPanels.some(p => p._id === panel._id)) {
//       alert("This order panel is already selected");
//       return;
//     }

//     setLoading(true);
//     try {
//       const fullPanel = await orderPanelSearch.getOrderPanelById(panel._id);
//       if (fullPanel) {
//         onSelect(fullPanel);

//         setPanels(prev => prev.filter(p => p._id !== panel._id));
//         setSearchQuery("");
//         setShowDropdown(true);
//       }
//     } catch (error) {
//       console.error('Error fetching order panel details:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRemovePanel = (panelId) => {
//     const removedPanel = selectedPanels.find(p => p._id === panelId);
//     onSelect(null, panelId);

//     if (removedPanel) {
//       const panelToAdd = allPanels.find(p => p._id === panelId);
//       if (panelToAdd) {
//         setPanels(prev => {
//           if (!prev.some(p => p._id === panelId)) {
//             return [...prev, panelToAdd].sort((a, b) => 
//               (a.orderPanelNo || '').localeCompare(b.orderPanelNo || '')
//             );
//           }
//           return prev;
//         });
//       }
//     }
//     setShowDropdown(true);
//   };

//   const handleInputFocus = async () => {
//     await orderPanelSearch.searchOrderPanels();

//     const selectedIds = selectedPanels.map(p => p._id);
//     const filtered = orderPanelSearch.orderPanels.filter(
//       panel => !selectedIds.includes(panel._id)
//     );
//     setPanels(filtered);
//     setShowDropdown(true);
//   };

//   const handleInputClick = () => {
//     setShowDropdown(true);
//   };

//   const handleInputBlur = () => {};

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
//           inputRef.current && !inputRef.current.contains(event.target)) {
//         setShowDropdown(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   return (
//     <div className="relative" ref={dropdownRef}>
//       {selectedPanels.length > 0 && (
//         <div className="flex flex-wrap gap-2 mb-2 p-2 border border-yellow-200 rounded-lg bg-yellow-50">
//           {selectedPanels.map((panel) => (
//             <div
//               key={panel._id}
//               className="flex items-center gap-1 bg-yellow-100 px-2 py-1 rounded-md text-sm"
//             >
//               <span className="font-medium">{panel.orderPanelNo}</span>
//               {panel.subCompanyName && (
//                 <span className="text-xs text-gray-500 ml-1">
//                   ({panel.subCompanyName})
//                 </span>
//               )}
//               <button
//                 onClick={() => handleRemovePanel(panel._id)}
//                 className="text-red-500 hover:text-red-700 font-bold ml-1"
//               >
//                 ×
//               </button>
//             </div>
//           ))}
//         </div>
//       )}

//       <input
//         ref={inputRef}
//         type="text"
//         value={searchQuery}
//         onChange={(e) => handleSearch(e.target.value)}
//         onFocus={handleInputFocus}
//         onClick={handleInputClick}
//         onBlur={handleInputBlur}
//         className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//         placeholder={placeholder}
//         autoComplete="off"
//       />

//       {showDropdown && (
//         <div 
//           className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto"
//         >
//           {loading || orderPanelSearch.loading ? (
//             <div className="p-3 text-center text-sm text-slate-500">
//               <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
//               <p className="mt-1">Loading available order panels...</p>
//             </div>
//           ) : panels.length > 0 ? (
//             panels.map((panel) => (
//               <div
//                 key={panel._id}
//                 onMouseDown={(e) => {
//                   e.preventDefault();
//                   handleSelectPanel(panel);
//                 }}
//                 className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
//               >
//                 <div className="font-medium text-slate-800">
//                   {panel.orderPanelNo}
//                 </div>
//                 <div className="text-xs text-slate-500 mt-1">
//                   {panel.partyName || panel.customerName || 'N/A'} | 
//                   Branch: {panel.branchName || panel.branchCode || 'N/A'} | 
//                   Weight: {panel.totalWeight || 0}
//                   {panel.subCompanyName && (
//                     <span className="ml-2 text-blue-600">
//                       Sub-Company: {panel.subCompanyName} ({panel.subCompanyCode})
//                     </span>
//                   )}
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="p-3 text-center text-sm text-slate-500">
//               {searchQuery.trim() ? 
//                 `No matching order panels found for "${searchQuery}"` : 
//                 "No order panels available"
//               }
//               {selectedPanels.length > 0 && (
//                 <div className="text-xs text-slate-400 mt-1">
//                   {selectedPanels.length} panel(s) already selected
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// /* =======================
//   Billing Type Table Component
// ========================= */
// function BillingTypeTable({ header, setHeader, billingColumns, selectedOrderPanels, orders }) {
//   const autoBillingType = selectedOrderPanels.length > 1 ? "Multi - Order" : "Single Order";

//   return (
//     <div className="overflow-auto rounded-xl border border-yellow-300">
//       <table className="min-w-full w-full text-sm">
//         <thead className="sticky top-0 bg-yellow-400">
//           <tr>
//             {billingColumns.map((col) => (
//               <th
//                 key={col.key}
//                 className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
//               >
//                 {col.label}
//               </th>
//             ))}
//           </tr>
//         </thead>

//         <tbody>
//           <tr className="hover:bg-yellow-50 even:bg-slate-50">
//             {billingColumns.map((col) => (
//               <td key={col.key} className="border border-yellow-300 px-2 py-2">
//                 {col.key === "billingType" ? (
//                   <select
//                     value={autoBillingType}
//                     className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm outline-none cursor-not-allowed"
//                     disabled={true}
//                   >
//                     <option value="Single Order">Single Order</option>
//                     <option value="Multi - Order">Multi - Order</option>
//                   </select>
//                 ) : col.key === "loadingPoints" || col.key === "dropPoints" ? (
//                   <input
//                     type={col.type || "text"}
//                     value={header[col.key] || ""}
//                     onChange={(e) => setHeader(prev => ({ ...prev, [col.key]: e.target.value }))}
//                     readOnly={false}
//                     className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                     placeholder={`Enter ${col.label}`}
//                   />
//                 ) : (
//                   <input
//                     type={col.type || "text"}
//                     value={header[col.key] || ""}
//                     onChange={(e) => setHeader(prev => ({ ...prev, [col.key]: e.target.value }))}
//                     readOnly={selectedOrderPanels.length > 0}
//                     className={`w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${
//                       selectedOrderPanels.length > 0 ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
//                     }`}
//                     placeholder={`Enter ${col.label}`}
//                   />
//                 )}
//               </td>
//             ))}
//           </tr>
//         </tbody>
//       </table>
//     </div>
//   );
// }

// /* =======================
//   EDIT PAGE
// ========================= */
// export default function EditVehicleNegotiation() {
//   const router = useRouter();
//   const params = useParams();
//   const negotiationId = params.id;

//   const [branches, setBranches] = useState([]);
//   const [subCompanies, setSubCompanies] = useState([]);
//   const [countries, setCountries] = useState([]);
//   const [plants, setPlants] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [fetchLoading, setFetchLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [saveError, setSaveError] = useState(null);
//   const [saveSuccess, setSaveSuccess] = useState(false);
//   const [vnnNumber, setVnnNumber] = useState("");
//   const [stateData, setStateData] = useState({});
//   const [districtData, setDistrictData] = useState({});
//   const [purchaseTypes, setPurchaseTypes] = useState([]);
//   const [paymentTerms, setPaymentTerms] = useState([]);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const vehicleSearch = useVehicleSearch();
//   const supplierSearch = useSupplierSearch();

//   const [customerSearchQuery, setCustomerSearchQuery] = useState("");
//   const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
//   const [selectedCustomer, setSelectedCustomer] = useState(null);
//   const [filteredCustomers, setFilteredCustomers] = useState([]);
//   const customerSearch = useCustomerSearch();

//   const [selectedSupplier, setSelectedSupplier] = useState(null);
//   const [selectedOrderPanels, setSelectedOrderPanels] = useState([]);
//   const orderPanelSearch = useOrderPanelSearch();

//   // Fetch Purchase Types from backend
//   const fetchPurchaseTypes = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/purchase-type', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setPurchaseTypes(data.data.map(item => item.name));
//       } else {
//         setPurchaseTypes([]);
//       }
//     } catch (error) {
//       console.error('Error fetching purchase types:', error.message);
//       setPurchaseTypes([]);
//     }
//   };

//   // Fetch Payment Terms from backend
//   const fetchPaymentTerms = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/payment-terms', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setPaymentTerms(data.data.map(item => item.name));
//       } else {
//         setPaymentTerms([]);
//       }
//     } catch (error) {
//       console.error('Error fetching payment terms:', error.message);
//       setPaymentTerms([]);
//     }
//   };

//   // Fetch Sub Companies
//   const fetchSubCompanies = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/subcompanies', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setSubCompanies(data.data);
//       } else {
//         setSubCompanies([]);
//       }
//     } catch (error) {
//       console.error('Error fetching sub-companies:', error.message);
//       setSubCompanies([]);
//     }
//   };

//   const [header, setHeader] = useState({
//     vnnNo: "",
//     branch: null,
//     branchName: "",
//     branchCode: "",
//     subCompanyId: null,
//     subCompanyName: "",
//     subCompanyCode: "",
//     delivery: "Urgent",
//     date: new Date().toISOString().split('T')[0],
//     loadingPoints: "",
//     dropPoints: "",
//     collectionCharges: "",
//     cancellationCharges: "",
//     loadingCharges: "",
//     otherCharges: "",
//     partyName: "",
//     customerId: null
//   });

//   const [orders, setOrders] = useState([]);
//   const [voiceFileInfo, setVoiceFileInfo] = useState(null);
//   const [memoFile, setMemoFile] = useState(null);
//   const audioRef = useRef(null);

//   const [negotiation, setNegotiation] = useState({
//     maxRate: "",
//     targetRate: "",
//     purchaseType: "",
//     oldRatePercent: "",
//     remarks1: "",
//   });

//   const [vendors, setVendors] = useState([]);
//   const [voiceUrl, setVoiceUrl] = useState("");

//   const [approval, setApproval] = useState({
//     vendorName: "",
//     vendorId: null,
//     vendorCode: "",
//     vendorStatus: "Active",
//     rateType: "",
//     finalPerMT: "",
//     finalFix: "",
//     vehicleNo: "",
//     vehicleId: "",
//     vehicleData: null,
//     mobile: "",
//     purchaseType: "",
//     paymentTerms: "",
//     approvalStatus: "",
//     remarks: "",
//     memoStatus: "Pending",
//     memoFile: null
//   });

//   // Compute editability based on approval status
//   const isPart1Approved = approval.approvalStatus === 'Approved';
//   const isPart2Approved = approval.approvalStatus === 'Approved';

//   // Fetch data from APIs
//   useEffect(() => {
//     const fetchData = async () => {
//       await fetchBranches();
//       await fetchSubCompanies();
//       await fetchCountries();
//       await fetchPlants();
//       await supplierSearch.searchSuppliers();
//       await customerSearch.searchCustomers();
//       await fetchPurchaseTypes();
//       await fetchPaymentTerms();
//       await fetchNegotiationData();
//     };
//     fetchData();
//   }, []);

//   const fetchBranches = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/branches', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setBranches(data.data);
//       }
//     } catch (error) {
//       console.error('Error fetching branches:', error);
//     }
//   };

//   const fetchCountries = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/countries', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setCountries(data.data);
//       }
//     } catch (error) {
//       console.error('Error fetching countries:', error);
//     }
//   };

//   const fetchPlants = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/plants', {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success && Array.isArray(data.data)) {
//         setPlants(data.data);
//       }
//     } catch (error) {
//       console.error('Error fetching plants:', error);
//     }
//   };

//   const fetchNegotiationData = async () => {
//     setFetchLoading(true);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch(`/api/vehicle-negotiation?id=${negotiationId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();

//       if (!data.success) {
//         throw new Error(data.message || 'Failed to fetch vehicle negotiation');
//       }

//       const vn = data.data;

//       setVnnNumber(vn.vnnNo || "");

//       // Set header with sub-company
//       setHeader({
//         vnnNo: vn.vnnNo || "",
//         branch: vn.branch || null,
//         branchName: vn.branchName || "",
//         branchCode: vn.branchCode || "",
//         subCompanyId: vn.subCompanyId || null,
//         subCompanyName: vn.subCompanyName || "",
//         subCompanyCode: vn.subCompanyCode || "",
//         delivery: vn.delivery || "Urgent",
//         date: vn.date ? new Date(vn.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
//         loadingPoints: vn.loadingPoints?.toString() || "",
//         dropPoints: vn.dropPoints?.toString() || "",
//         collectionCharges: vn.collectionCharges?.toString() || "",
//         cancellationCharges: vn.cancellationCharges || "",
//         loadingCharges: vn.loadingCharges || "",
//         otherCharges: vn.otherCharges || "",
//         partyName: vn.partyName || vn.customerName || "",
//         customerId: vn.customerId || null
//       });

//       if (vn.customerName) {
//         setSelectedCustomer({
//           _id: vn.customerId,
//           customerName: vn.customerName,
//           customerCode: vn.customerCode || "",
//           contactPersonName: vn.contactPerson || ""
//         });
//         setCustomerSearchQuery(vn.customerName);
//       }

//       // Process orders with sub-company
//       if (vn.orders && vn.orders.length > 0) {
//         const processedOrders = vn.orders.map(order => ({
//           ...order,
//           _id: order._id || uid(),
//           weight: order.weight?.toString() || "",
//           collectionCharges: order.collectionCharges?.toString() || "",
//           cancellationCharges: order.cancellationCharges || "",
//           loadingCharges: order.loadingCharges || "",
//           otherCharges: order.otherCharges?.toString() || "",
//           fromState: order.fromState || '',
//           localStatus: order.localStatus || 'unknown',
//           localStatusLabel: order.localStatusLabel || 'Unknown',
//           // Preserve sub-company from order or use header's sub-company
//           subCompanyId: order.subCompanyId || vn.subCompanyId || null,
//           subCompanyName: order.subCompanyName || vn.subCompanyName || '',
//           subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
//         }));
//         setOrders(processedOrders);
//       } else {
//         setOrders([defaultOrderRow()]);
//       }

//       // Process selected order panels with sub-company
//       if (vn.selectedOrderPanels && vn.selectedOrderPanels.length > 0) {
//         const fullPanels = [];
//         for (const panel of vn.selectedOrderPanels) {
//           try {
//             let fullPanel = await orderPanelSearch.getOrderPanelById(panel._id);
//             if (fullPanel) {
//               // Add sub-company from the saved data if not present
//               if (!fullPanel.subCompanyId && vn.subCompanyId) {
//                 fullPanel.subCompanyId = vn.subCompanyId;
//                 fullPanel.subCompanyName = vn.subCompanyName;
//                 fullPanel.subCompanyCode = vn.subCompanyCode;
//               }
//               fullPanels.push(fullPanel);
//             } else {
//               // If panel not found, use the saved data
//               fullPanels.push({
//                 ...panel,
//                 subCompanyId: panel.subCompanyId || vn.subCompanyId || null,
//                 subCompanyName: panel.subCompanyName || vn.subCompanyName || '',
//                 subCompanyCode: panel.subCompanyCode || vn.subCompanyCode || ''
//               });
//             }
//           } catch (err) {
//             console.error("Error fetching panel:", err);
//             fullPanels.push({
//               ...panel,
//               subCompanyId: panel.subCompanyId || vn.subCompanyId || null,
//               subCompanyName: panel.subCompanyName || vn.subCompanyName || '',
//               subCompanyCode: panel.subCompanyCode || vn.subCompanyCode || ''
//             });
//           }
//         }
//         setSelectedOrderPanels(fullPanels);
//       }

//       if (vn.negotiation) {
//         setNegotiation({
//           maxRate: vn.negotiation.maxRate?.toString() || "",
//           targetRate: vn.negotiation.targetRate?.toString() || "",
//           purchaseType: vn.negotiation.purchaseType || "",
//           oldRatePercent: vn.negotiation.oldRatePercent || "",
//           remarks1: vn.negotiation.remarks1 || "",
//         });
//       }

//       if (vn.vendors && vn.vendors.length > 0) {
//         const processedVendors = vn.vendors.map(vendor => ({
//           ...vendor,
//           _id: vendor._id || uid(),
//           marketRate: vendor.marketRate?.toString() || "",
//           purchaseType: vendor.purchaseType || ""
//         }));
//         setVendors(processedVendors);
//       } else {
//         setVendors([defaultVendorRow()]);
//       }

//       if (vn.voiceNote) {
//         setVoiceUrl(vn.voiceNote);
//       }
//       if (vn.voiceNoteFile) {
//         setVoiceFileInfo(vn.voiceNoteFile);
//       }

//       if (vn.approval) {
//         setApproval({
//           vendorName: vn.approval.vendorName || "",
//           vendorId: vn.approval.vendorId || null,
//           vendorCode: vn.approval.vendorCode || "",
//           vendorStatus: vn.approval.vendorStatus || "Active",
//           rateType: vn.approval.rateType || "",
//           finalPerMT: vn.approval.finalPerMT?.toString() || "",
//           finalFix: vn.approval.finalFix?.toString() || "",
//           vehicleNo: vn.approval.vehicleNo || "",
//           vehicleId: vn.approval.vehicleId || "",
//           vehicleData: vn.approval.vehicleData || null,
//           mobile: vn.approval.mobile || "",
//           purchaseType: vn.approval.purchaseType || "",
//           paymentTerms: vn.approval.paymentTerms || "",
//           approvalStatus: vn.approval.approvalStatus || "",
//           remarks: vn.approval.remarks || "",
//           memoStatus: vn.approval.memoStatus || "Pending",
//           memoFile: vn.approval.memoFile || null
//         });

//         if (vn.approval.vehicleData) {
//           setSelectedVehicle(vn.approval.vehicleData);
//         } else if (vn.approval.vehicleId) {
//           const vehicle = await vehicleSearch.getVehicleById(vn.approval.vehicleId);
//           if (vehicle) {
//             setSelectedVehicle(vehicle);
//           }
//         }

//         if (vn.approval.vendorName && supplierSearch.suppliers.length > 0) {
//           const supplier = supplierSearch.suppliers.find(s => s.supplierName === vn.approval.vendorName);
//           if (supplier) {
//             setSelectedSupplier(supplier);
//           }
//         }
//       }

//     } catch (error) {
//       console.error('Error fetching vehicle negotiation:', error);
//       alert(`Failed to load vehicle negotiation: ${error.message}`);
//     } finally {
//       setFetchLoading(false);
//     }
//   };

//   const handleCustomerSearch = (query) => {
//     setCustomerSearchQuery(query);

//     if (query.trim() === "") {
//       setFilteredCustomers(customerSearch.customers);
//     } else {
//       const filtered = customerSearch.customers.filter(customer =>
//         customer.customerName.toLowerCase().includes(query.toLowerCase()) ||
//         customer.customerCode.toLowerCase().includes(query.toLowerCase()) ||
//         (customer.contactPersonName && customer.contactPersonName.toLowerCase().includes(query.toLowerCase()))
//       );
//       setFilteredCustomers(filtered);
//     }

//     if (selectedCustomer && query !== selectedCustomer.customerName) {
//       setSelectedCustomer(null);
//     }
//   };

//   const handleSelectCustomer = (customer) => {
//     setSelectedCustomer(customer);
//     setCustomerSearchQuery(customer.customerName);
//     setShowCustomerDropdown(false);

//     setHeader(prev => ({
//       ...prev,
//       partyName: customer.customerName,
//       customerId: customer._id
//     }));

//     setOrders(prevOrders => 
//       prevOrders.map(order => ({
//         ...order,
//         partyName: customer.customerName,
//         customerId: customer._id,
//         customerCode: customer.customerCode,
//         contactPerson: customer.contactPersonName || ""
//       }))
//     );
//   };

//   const handleCustomerInputFocus = async () => {
//     if (!showCustomerDropdown && selectedOrderPanels.length === 0) {
//       if (customerSearch.customers.length === 0) {
//         await customerSearch.searchCustomers();
//       }
//       setFilteredCustomers(customerSearch.customers);
//       setShowCustomerDropdown(true);
//     }
//   };

//   const handleCustomerInputBlur = () => {
//     setTimeout(() => {
//       setShowCustomerDropdown(false);
//     }, 200);
//   };

//   useEffect(() => {
//     if (customerSearch.customers.length > 0) {
//       setFilteredCustomers(customerSearch.customers);
//     }
//   }, [customerSearch.customers]);

//   const handleSupplierSelect = (supplier) => {
//     setSelectedSupplier(supplier);
//     setApproval(prev => ({
//       ...prev,
//       vendorName: supplier.supplierName,
//       vendorId: supplier._id,
//       vendorCode: supplier.supplierCode,
//       vendorStatus: supplier.supplierStatus || "Active"
//     }));
//   };

//   const handleOrderPanelSelect = async (fullPanel, removePanelId = null) => {
//     if (removePanelId) {
//       const panelToRemove = selectedOrderPanels.find(p => p._id === removePanelId);

//       setSelectedOrderPanels(prev => prev.filter(p => p._id !== removePanelId));
//       setOrders(prev => prev.filter(order => order.orderPanelId !== removePanelId));

//       if (panelToRemove) {
//         setHeader(prev => ({
//           ...prev,
//           collectionCharges: String(Math.max(0, (Number(prev.collectionCharges) || 0) - (Number(panelToRemove.collectionCharges) || 0))),
//           cancellationCharges: String(Math.max(0, (Number(prev.cancellationCharges) || 0) - (Number(panelToRemove.cancellationCharges) || 0))),
//           loadingCharges: String(Math.max(0, (Number(prev.loadingCharges) || 0) - (Number(panelToRemove.loadingCharges) || 0))),
//           otherCharges: String(Math.max(0, (Number(prev.otherCharges) || 0) - (Number(panelToRemove.otherCharges) || 0))),
//           loadingPoints: String(Math.max(0, (Number(prev.loadingPoints) || 0) - (Number(panelToRemove.loadingPoints) || 0))),
//           dropPoints: String(Math.max(0, (Number(prev.dropPoints) || 0) - (Number(panelToRemove.dropPoints) || 0)))
//         }));
//       }

//       if (selectedOrderPanels.length === 1) {
//         setOrders([defaultOrderRow()]);
//         setHeader(prev => ({
//           ...prev,
//           branch: null,
//           branchName: "",
//           branchCode: "",
//           subCompanyId: null,
//           subCompanyName: "",
//           subCompanyCode: "",
//           partyName: "",
//           customerId: null,
//           collectionCharges: "",
//           cancellationCharges: "",
//           loadingCharges: "",
//           otherCharges: "",
//           loadingPoints: "",
//           dropPoints: ""
//         }));
//         setSelectedCustomer(null);
//         setCustomerSearchQuery("");
//       }
//     } else {
//       if (selectedOrderPanels.some(p => p._id === fullPanel._id)) {
//         alert("This order panel is already selected");
//         return;
//       }

//       const newSelectedPanels = [...selectedOrderPanels, fullPanel];
//       setSelectedOrderPanels(newSelectedPanels);

//       if (fullPanel.plantRows && fullPanel.plantRows.length > 0) {
//         const newOrders = fullPanel.plantRows.map((row) => {
//           let plantId = null;
//           let plantName = '';
//           let plantCode = '';

//           if (row.plantCode) {
//             if (typeof row.plantCode === 'object' && row.plantCode._id) {
//               plantId = row.plantCode._id;
//               plantName = row.plantCode.name || '';
//               plantCode = row.plantCode.code || '';
//             } else if (typeof row.plantCode === 'string' && isValidObjectId(row.plantCode)) {
//               plantId = row.plantCode;
//               plantName = row.plantName || '';
//               plantCode = row.plantCodeValue || '';
//             }
//           }

//           if (!plantId && row.plantCodeValue) {
//             const plant = plants.find(p => p.code === row.plantCodeValue);
//             if (plant) {
//               plantId = plant._id;
//               plantName = plant.name;
//               plantCode = plant.code;
//             }
//           }

//           return {
//             _id: uid(),
//             orderNo: fullPanel.orderPanelNo,
//             orderPanelId: fullPanel._id,
//             partyName: fullPanel.partyName || fullPanel.customerName || "",
//             customerId: fullPanel.customerId || null,
//             customerCode: fullPanel.customerCode || "",
//             contactPerson: fullPanel.contactPerson || "",
//             plantCode: plantId,
//             plantName: plantName || row.plantName || "",
//             plantCodeValue: plantCode || row.plantCodeValue || "",
//             orderType: row.orderType || "Sales",
//             pinCode: row.pinCode || "",
//             from: row.from || null,
//             fromName: row.fromName || "",
//             fromState: row.fromState || "",
//             to: row.to || null,
//             toName: row.toName || "",
//             locationRemark: row.locationRemark || "",
//             taluka: row.taluka || "",
//             talukaName: row.talukaName || "",
//             district: row.district || "",
//             districtName: row.districtName || "",
//             state: row.state || "",
//             stateName: row.stateName || "",
//             country: row.country || "",
//             countryName: row.countryName || "",
//             weight: row.weight || "",
//             status: row.status || "Open",
//             collectionCharges: fullPanel.collectionCharges?.toString() || "",
//             cancellationCharges: fullPanel.cancellationCharges?.toString() || "",
//             loadingCharges: fullPanel.loadingCharges?.toString() || "",
//             otherCharges: fullPanel.otherCharges?.toString() || "",
//             localStatus: row.localStatus || "unknown",
//             localStatusLabel: row.localStatusLabel || "Unknown",
//             subCompanyId: fullPanel.subCompanyId || header.subCompanyId || null,
//             subCompanyName: fullPanel.subCompanyName || header.subCompanyName || '',
//             subCompanyCode: fullPanel.subCompanyCode || header.subCompanyCode || ''
//           };
//         });

//         setOrders(prev => {
//           const existingOrdersFromPanel = prev.filter(o => o.orderPanelId === fullPanel._id);
//           if (existingOrdersFromPanel.length > 0) {
//             const otherOrders = prev.filter(o => o.orderPanelId !== fullPanel._id);
//             return [...otherOrders, ...newOrders];
//           }
//           return [...prev, ...newOrders];
//         });
//       }

//       if (selectedOrderPanels.length === 0) {
//         setHeader(prev => ({
//           ...prev,
//           branch: fullPanel.branch || null,
//           branchName: fullPanel.branchName || "",
//           branchCode: fullPanel.branchCode || "",
//           subCompanyId: fullPanel.subCompanyId || null,
//           subCompanyName: fullPanel.subCompanyName || "",
//           subCompanyCode: fullPanel.subCompanyCode || "",
//           delivery: fullPanel.delivery || "Urgent",
//           date: fullPanel.date ? new Date(fullPanel.date).toISOString().split('T')[0] : prev.date,
//           partyName: fullPanel.partyName || fullPanel.customerName || "",
//           customerId: fullPanel.customerId || null,
//           collectionCharges: fullPanel.collectionCharges?.toString() || "0",
//           cancellationCharges: fullPanel.cancellationCharges?.toString() || "0",
//           loadingCharges: fullPanel.loadingCharges?.toString() || "0",
//           otherCharges: fullPanel.otherCharges?.toString() || "0",
//           loadingPoints: fullPanel.loadingPoints?.toString() || "0",
//           dropPoints: fullPanel.dropPoints?.toString() || "0"
//         }));
//       } else {
//         setHeader(prev => ({
//           ...prev,
//           collectionCharges: String((Number(prev.collectionCharges) || 0) + (Number(fullPanel.collectionCharges) || 0)),
//           cancellationCharges: String((Number(prev.cancellationCharges) || 0) + (Number(fullPanel.cancellationCharges) || 0)),
//           loadingCharges: String((Number(prev.loadingCharges) || 0) + (Number(fullPanel.loadingCharges) || 0)),
//           otherCharges: String((Number(prev.otherCharges) || 0) + (Number(fullPanel.otherCharges) || 0)),
//           loadingPoints: String((Number(prev.loadingPoints) || 0) + (Number(fullPanel.loadingPoints) || 0)),
//           dropPoints: String((Number(prev.dropPoints) || 0) + (Number(fullPanel.dropPoints) || 0))
//         }));
//       }

//       if (selectedOrderPanels.length === 0 && fullPanel.customerId) {
//         const customer = customerSearch.customers.find(c => c._id === fullPanel.customerId);
//         if (customer) {
//           setSelectedCustomer(customer);
//           setCustomerSearchQuery(customer.customerName);
//         }
//       }
//     }
//   };

//   const updateOrder = (id, key, value) => {
//     setOrders((prev) => prev.map((r) => (r._id === id ? { ...r, [key]: value } : r)));
//   };

//   const removeOrder = (id) => {
//     if (orders.length > 1) {
//       const orderToRemove = orders.find(o => o._id === id);
//       if (orderToRemove && orderToRemove.orderPanelId) {
//         const otherOrdersFromSamePanel = orders.filter(o => 
//           o.orderPanelId === orderToRemove.orderPanelId && o._id !== id
//         );

//         if (otherOrdersFromSamePanel.length === 0) {
//           setSelectedOrderPanels(prev => 
//             prev.filter(p => p._id !== orderToRemove.orderPanelId)
//           );
//         }
//       }

//       setOrders((prev) => prev.filter((x) => x._id !== id));
//     } else {
//       alert("At least one order row is required");
//     }
//   };

//   const totalWeight = useMemo(() => {
//     return orders.reduce((acc, r) => acc + num(r.weight), 0);
//   }, [orders]);

//   const addVendor = () => setVendors((p) => [...p, defaultVendorRow()]);
//   const removeVendor = (id) => {
//     if (vendors.length > 1) {
//       setVendors((p) => p.filter((x) => x._id !== id));
//     } else {
//       alert("At least one vendor row is required");
//     }
//   };
//   const updateVendor = (id, key, value) =>
//     setVendors((p) => p.map((v) => (v._id === id ? { ...v, [key]: value } : v)));

//   const handleMemoUpload = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
//     if (!allowedTypes.includes(file.type)) {
//       alert("❌ Please upload only PDF or image files (JPEG, PNG)");
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       alert("❌ File size should be less than 5MB");
//       return;
//     }

//     setMemoFile(file);

//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/upload/excel', {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: formData,
//       });

//       const data = await res.json();

//       if (data.success) {
//         setApproval((p) => ({ 
//           ...p, 
//           memoStatus: "Uploaded",
//           memoFile: {
//             filePath: data.filePath,
//             fullPath: data.fullPath,
//             filename: data.filename,
//             originalName: file.name,
//             size: file.size,
//             mimeType: file.type
//           }
//         }));
//         alert("✅ Memo uploaded successfully!");
//       } else {
//         throw new Error(data.error || "Upload failed");
//       }
//     } catch (error) {
//       console.error("Error uploading memo:", error);
//       alert("❌ Failed to upload memo. Please try again.");
//     }
//   };

//   const handleVoiceUpload = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/m4a', 'audio/webm'];
//     if (!allowedTypes.includes(file.type)) {
//       alert("❌ Please upload only audio files (MP3, WAV, M4A)");
//       return;
//     }

//     if (file.size > 10 * 1024 * 1024) {
//       alert("❌ Audio file size should be less than 10MB");
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch('/api/upload', {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: formData,
//       });

//       const data = await res.json();

//       if (data.success) {
//         let audioUrl;
//         if (process.env.NODE_ENV === 'development' && data.filePath) {
//           audioUrl = data.filePath;
//         } else {
//           audioUrl = URL.createObjectURL(file);
//         }

//         setVoiceUrl(audioUrl);

//         setVoiceFileInfo({
//           filePath: data.filePath,
//           fullPath: data.fullPath,
//           filename: data.filename,
//           originalName: file.name,
//           size: file.size,
//           mimeType: file.type
//         });

//         alert("✅ Voice note uploaded successfully!");
//       } else {
//         throw new Error(data.error || "Upload failed");
//       }
//     } catch (error) {
//       console.error("Error uploading voice note:", error);
//       alert("❌ Failed to upload voice note. Please try again.");
//     }
//   };

//   const handleCreateVehicle = () => {
//     router.push('/admin/vehicle2');
//   };

//   const handleUpdate = async () => {
//     if (!header.branch) {
//       alert("Please select a branch");
//       return;
//     }

//     if (orders.length === 0) {
//       alert("Please add at least one order");
//       return;
//     }

//     const hasInvalidOrders = orders.some(order => !order.plantCode);
//     if (hasInvalidOrders) {
//       const invalidCount = orders.filter(order => !order.plantCode).length;
//       alert(`Please select plant for all order rows. ${invalidCount} row(s) missing plant code.`);
//       return;
//     }

//     setSaving(true);
//     setSaveError(null);
//     setSaveSuccess(false);

//     try {
//       const token = localStorage.getItem('token');
//       if (!token) {
//         throw new Error("No authentication token found. Please login again.");
//       }

//       const payload = {
//         id: negotiationId,
//         header: {
//           ...header,
//           customerName: selectedCustomer?.customerName || '',
//           customerCode: selectedCustomer?.customerCode || '',
//           contactPerson: selectedCustomer?.contactPersonName || '',
//           customerId: selectedCustomer?._id || null
//         },
//         selectedOrderPanels: selectedOrderPanels.map(panel => ({
//           _id: panel._id,
//           orderPanelNo: panel.orderPanelNo,
//           subCompanyId: panel.subCompanyId || header.subCompanyId || null,
//           subCompanyName: panel.subCompanyName || header.subCompanyName || '',
//           subCompanyCode: panel.subCompanyCode || header.subCompanyCode || ''
//         })),
//         orders: orders.map(order => ({
//           _id: order._id,
//           orderNo: order.orderNo,
//           orderPanelId: order.orderPanelId,
//           partyName: order.partyName,
//           customerId: order.customerId || null,
//           customerCode: order.customerCode,
//           contactPerson: order.contactPerson,
//           plantCode: order.plantCode || null,
//           plantName: order.plantName,
//           plantCodeValue: order.plantCodeValue,
//           orderType: order.orderType,
//           pinCode: order.pinCode,
//           from: order.from || null,
//           fromName: order.fromName,
//           fromState: order.fromState || '',
//           to: order.to || null,
//           toName: order.toName,
//           locationRemark: order.locationRemark || "",
//           taluka: order.taluka,
//           talukaName: order.talukaName,
//           district: order.district,
//           districtName: order.districtName,
//           state: order.state,
//           stateName: order.stateName,
//           country: order.country,
//           countryName: order.countryName,
//           weight: num(order.weight),
//           status: order.status,
//           collectionCharges: num(order.collectionCharges) || 0,
//           cancellationCharges: order.cancellationCharges || 'Nil',
//           loadingCharges: order.loadingCharges || 'Nil',
//           otherCharges: num(order.otherCharges) || 0,
//           localStatus: order.localStatus || 'unknown',
//           localStatusLabel: order.localStatusLabel || 'Unknown',
//           subCompanyId: order.subCompanyId || header.subCompanyId || null,
//           subCompanyName: order.subCompanyName || header.subCompanyName || '',
//           subCompanyCode: order.subCompanyCode || header.subCompanyCode || ''
//         })),
//         totalWeight,
//         negotiation: {
//           maxRate: num(negotiation.maxRate),
//           targetRate: num(negotiation.targetRate),
//           purchaseType: negotiation.purchaseType,
//           oldRatePercent: negotiation.oldRatePercent,
//           remarks1: negotiation.remarks1,
//         },
//         vendors: vendors.map(vendor => ({
//           _id: vendor._id,
//           vendorName: vendor.vendorName,
//           vendorCode: vendor.vendorCode || '',
//           marketRate: num(vendor.marketRate),
//           purchaseType: vendor.purchaseType || ''
//         })),
//         voiceUrl: voiceUrl || '',
//         voiceFileInfo: voiceFileInfo,
//         approval: {
//           vendorName: approval.vendorName,
//           vendorId: approval.vendorId,
//           vendorCode: approval.vendorCode,
//           vendorStatus: approval.vendorStatus,
//           rateType: approval.rateType,
//           finalPerMT: num(approval.finalPerMT),
//           finalFix: num(approval.finalFix),
//           vehicleNo: approval.vehicleNo,
//           vehicleId: approval.vehicleId,
//           vehicleData: approval.vehicleData,
//           mobile: approval.mobile,
//           purchaseType: approval.purchaseType,
//           paymentTerms: approval.paymentTerms,
//           approvalStatus: approval.approvalStatus,
//           remarks: approval.remarks,
//           memoStatus: approval.memoStatus,
//           memoFile: approval.memoFile
//         }
//       };

//       const res = await fetch('/api/vehicle-negotiation', {
//         method: 'PUT',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(payload),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.message || `Failed to update vehicle negotiation: ${res.status}`);
//       }

//       setSaveSuccess(true);

//       alert(`✅ Vehicle negotiation updated successfully!\nVNN Number: ${header.vnnNo}`);

//       setTimeout(() => {
//         router.push('/admin/vehicle-negotiation');
//       }, 2000);

//     } catch (error) {
//       console.error('Error updating vehicle negotiation:', error);
//       setSaveError(error.message || 'Failed to update vehicle negotiation');
//       alert(`❌ Error: ${error.message}`);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const purchaseAmount = useMemo(() => {
//     if (approval.rateType === "Per MT") {
//       return num(approval.finalPerMT) * totalWeight;
//     }
//     return num(approval.finalFix);
//   }, [approval.rateType, approval.finalPerMT, approval.finalFix, totalWeight]);

//   const reportRows = useMemo(() => {
//     return orders.map((o) => ({
//       _id: o._id,
//       date: header.date,
//       vnn: header.vnnNo,
//       order: o.orderNo,
//       partyName: o.partyName || "-",
//       plantCode: o.plantName || "-",
//       orderType: o.orderType,
//       pinCode: o.pinCode || "-",
//       from: o.fromName || "-",
//       to: o.toName || "-",
//       taluka: o.talukaName || "-",
//       district: o.districtName || "-",
//       state: o.stateName || "-",
//       country: o.countryName || "-",
//       weight: o.weight,
//       orderStatus: o.status,
//       approval: approval.approvalStatus || "Pending",
//       memo: approval.memoStatus || "Pending",
//     }));
//   }, [orders, header.date, header.vnnNo, approval.approvalStatus, approval.memoStatus]);

//   const ordersColumns = [
//     { key: "orderNo", label: "Order No" },
//     { key: "partyName", label: "Party Name" },
//     { key: "plantCode", label: "Plant Code *" },
//     { key: "plantName", label: "Plant Name" },
//     { key: "orderType", label: "Order Type" },
//     { key: "pinCode", label: "Pin Code" },
//     { key: "from", label: "From" },
//     { key: "to", label: "To" },
//     { key: "taluka", label: "Taluka" },
//     { key: "district", label: "District" },
//     { key: "state", label: "State" },
//     { key: "localStatus", label: "Local/Not Local" },
//     { key: "country", label: "Country" },
//     { key: "weight", label: "Weight" },
//     { key: "status", label: "Status" },
//     { key: "collectionCharges", label: "Collection Charges" },
//     { key: "cancellationCharges", label: "Cancellation Charges" },
//     { key: "loadingCharges", label: "Loading Charges" },
//     { key: "otherCharges", label: "Other Charges" },
//     { key: "subCompanyName", label: "Sub-Company" },
//   ];

//   const vendorColumns = [
//     { key: "vendorName", label: "Supplier Name" },
//     { key: "vendorCode", label: "Supplier Code" },
//     { key: "purchaseType", label: "Purchase - Type", options: PURCHASE_TYPES },
//     { key: "marketRate", label: "Market Rates", type: "number" },
//   ];

//   const billingColumns = [
//     { key: "billingType", label: "Billing Type", options: BILLING_TYPES },
//     { key: "loadingPoints", label: "No. of Loading Points", type: "number" },
//     { key: "dropPoints", label: "No. of Droping Point", type: "number" },
//   ];

//   const OrdersTable = ({ rows, onChange, onRemove, readOnly = false }) => {
//     const columns = ordersColumns;
//     const isReadOnly = readOnly;

//     return (
//       <div className="overflow-auto rounded-xl border border-yellow-300 max-h-[500px]">
//         <table className="min-w-max w-full text-sm">
//           <thead className="sticky top-0 bg-yellow-400 z-10">
//             <tr>
//               {columns.map((col) => (
//                 <th
//                   key={col.key}
//                   className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
//                   style={{ minWidth: col.key === "orderNo" ? "120px" : col.key === "partyName" ? "150px" : "120px" }}
//                 >
//                   {col.label}
//                 </th>
//               ))}
//               <th className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center">
//                 Actions
//               </th>
//             </tr>
//           </thead>

//           <tbody>
//             {rows.length > 0 ? (
//               rows.map((row) => {
//                 return (
//                   <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.orderNo || ""}
//                         onChange={(e) => onChange(row._id, 'orderNo', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Order No"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.partyName || ""}
//                         onChange={(e) => onChange(row._id, 'partyName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Party Name"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.plantCode || ""}
//                         onChange={(e) => onChange(row._id, 'plantCode', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Plant Code"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.plantName || ""}
//                         onChange={(e) => onChange(row._id, 'plantName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Plant Name"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <select
//                         value={row.orderType || ""}
//                         onChange={(e) => onChange(row._id, 'orderType', e.target.value)}
//                         disabled={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                       >
//                         <option value="">Select Order Type</option>
//                         {ORDER_TYPES.map((opt) => (
//                           <option key={opt} value={opt}>{opt}</option>
//                         ))}
//                       </select>
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.pinCode || ""}
//                         onChange={(e) => onChange(row._id, 'pinCode', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Pin Code"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.fromName || ""}
//                         onChange={(e) => onChange(row._id, 'fromName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="From"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.toName || ""}
//                         onChange={(e) => onChange(row._id, 'toName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="To"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.talukaName || row.taluka || ""}
//                         onChange={(e) => onChange(row._id, 'talukaName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Taluka"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.districtName || row.district || ""}
//                         onChange={(e) => onChange(row._id, 'districtName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="District"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.stateName || row.state || ""}
//                         onChange={(e) => onChange(row._id, 'stateName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="State"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2 text-center">
//                       {row.fromState && row.stateName ? (
//                         <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${
//                           row.fromState.trim().toUpperCase() === row.stateName.trim().toUpperCase()
//                             ? 'bg-green-100 text-green-800 border border-green-300'
//                             : 'bg-red-100 text-red-800 border border-red-300'
//                         }`}>
//                           {row.fromState.trim().toUpperCase() === row.stateName.trim().toUpperCase() ? '✅ Local' : '❌ Not Local'}
//                         </span>
//                       ) : (
//                         <span className="text-xs text-gray-400">-</span>
//                       )}
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.countryName || row.country || ""}
//                         onChange={(e) => onChange(row._id, 'countryName', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Country"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         type="number"
//                         value={row.weight || ""}
//                         onChange={(e) => onChange(row._id, 'weight', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Weight"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <select
//                         value={row.status || ""}
//                         onChange={(e) => onChange(row._id, 'status', e.target.value)}
//                         disabled={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                       >
//                         <option value="">Select Status</option>
//                         {STATUSES.map((opt) => (
//                           <option key={opt} value={opt}>{opt}</option>
//                         ))}
//                       </select>
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         type="number"
//                         value={row.collectionCharges || ""}
//                         onChange={(e) => onChange(row._id, 'collectionCharges', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Collection Charges"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.cancellationCharges || ""}
//                         onChange={(e) => onChange(row._id, 'cancellationCharges', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Cancellation Charges"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         value={row.loadingCharges || ""}
//                         onChange={(e) => onChange(row._id, 'loadingCharges', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Loading Charges"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <input
//                         type="number"
//                         value={row.otherCharges || ""}
//                         onChange={(e) => onChange(row._id, 'otherCharges', e.target.value)}
//                         readOnly={isReadOnly}
//                         className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                         placeholder="Other Charges"
//                       />
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2">
//                       <div className="text-sm">
//                         <span className="font-medium">{row.subCompanyName || '-'}</span>
//                         {row.subCompanyCode && (
//                           <span className="text-xs text-gray-500 ml-1">({row.subCompanyCode})</span>
//                         )}
//                       </div>
//                     </td>
//                     <td className="border border-yellow-300 px-2 py-2 text-center">
//                       {!isReadOnly && (
//                         <button
//                           onClick={() => onRemove(row._id)}
//                           className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition"
//                         >
//                           Remove
//                         </button>
//                       )}
//                       {isReadOnly && (
//                         <span className="text-xs text-slate-400">Read Only</span>
//                       )}
//                     </td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan={columns.length + 1} className="border border-yellow-300 px-4 py-8 text-center text-slate-400">
//                   No orders added. Select order panels above to add orders.
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   const VendorsTable = ({ rows, onChange, onRemove, onAdd }) => {
//     const [selectedSupplierNames, setSelectedSupplierNames] = useState({});

//     useEffect(() => {
//       const names = {};
//       rows.forEach(row => {
//         if (row.vendorName) {
//           names[row._id] = row.vendorName;
//         }
//       });
//       setSelectedSupplierNames(names);
//     }, [rows]);

//     return (
//       <div className="overflow-auto rounded-xl border border-yellow-300 max-h-[300px]">
//         <table className="min-w-full w-full text-sm">
//           <thead className="sticky top-0 bg-yellow-400">
//             <tr>
//               {vendorColumns.map((col) => (
//                 <th
//                   key={col.key}
//                   className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
//                 >
//                   {col.label}
//                 </th>
//               ))}
//               <th className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center">
//                 Actions
//               </th>
//             </tr>
//           </thead>

//           <tbody>
//             {rows.map((row, index) => (
//               <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
//                 <td className="border border-yellow-300 px-2 py-2">
//                   <TableSearchableDropdown
//                     items={supplierSearch?.suppliers || []}
//                     selectedId={selectedSupplierNames[row._id] || row.vendorName}
//                     onSelect={(supplier) => {
//                       if (supplier) {
//                         setSelectedSupplierNames(prev => ({
//                           ...prev,
//                           [row._id]: supplier.supplierName
//                         }));
//                         updateVendor(row._id, 'vendorName', supplier.supplierName);
//                         updateVendor(row._id, 'vendorCode', supplier.supplierCode || '');
//                       }
//                     }}
//                     placeholder="Select Supplier"
//                     displayField="supplierName"
//                     codeField="supplierCode"
//                     cellId={`supplier-${row._id}`}
//                   />
//                 </td>
//                 <td className="border border-yellow-300 px-2 py-2">
//                   <input
//                     type="text"
//                     value={row.vendorCode || ""}
//                     readOnly
//                     className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm outline-none cursor-not-allowed"
//                     placeholder="Auto-filled"
//                   />
//                 </td>
//                 <td className="border border-yellow-300 px-2 py-2">
//                   <select
//                     value={row.purchaseType || ""}
//                     onChange={(e) => updateVendor(row._id, 'purchaseType', e.target.value)}
//                     className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                   >
//                     <option value="">Select Purchase Type</option>
//                     {purchaseTypes.length > 0 ? (
//                       purchaseTypes.map((opt) => (
//                         <option key={opt} value={opt}>{opt}</option>
//                       ))
//                     ) : (
//                       <option value="" disabled>No purchase types available</option>
//                     )}
//                   </select>
//                 </td>
//                 <td className="border border-yellow-300 px-2 py-2">
//                   <input
//                     type="number"
//                     value={row.marketRate || ""}
//                     onChange={(e) => updateVendor(row._id, 'marketRate', e.target.value)}
//                     onMouseDown={(e) => e.stopPropagation()}
//                     onClick={(e) => e.stopPropagation()}
//                     onFocus={(e) => e.stopPropagation()}
//                     className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                     placeholder="Enter Market Rate"
//                   />
//                 </td>
//                 <td className="border border-yellow-300 px-2 py-2 text-center">
//                   {rows.length > 1 && (
//                     <button
//                       onClick={() => onRemove(row._id)}
//                       className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition"
//                     >
//                       Remove
//                     </button>
//                   )}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   if (fetchLoading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white p-6">
//         <div className="flex items-center justify-center h-64">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
//             <p className="mt-4 text-slate-600">Loading vehicle negotiation...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
//       <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
//         <div className="mx-auto max-w-full px-4 py-3 flex items-center justify-between">
//           <div>
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={() => router.push('/admin/vehicle-negotiation')}
//                 className="text-yellow-600 hover:text-yellow-800 font-medium text-sm flex items-center gap-1"
//               >
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
//                 </svg>
//                 Back to List
//               </button>
//               <div className="text-lg font-extrabold text-slate-900">
//                 Edit Vehicle Negotiation: {header.vnnNo}
//               </div>
//             </div>
//             {saveSuccess && (
//               <div className="text-sm text-green-600 font-medium mt-1">
//                 ✅ Vehicle negotiation updated successfully! Redirecting to list...
//               </div>
//             )}
//             {saveError && (
//               <div className="text-sm text-red-600 font-medium mt-1">
//                 ❌ {saveError}
//               </div>
//             )}
//             <div className="text-xs text-blue-600 mt-1">
//               ⓘ Part 2 editable only when Part 1 is Approved • Part 3 editable only when Part 2 is Approved
//             </div>
//           </div>

//           <div className="flex items-center gap-3">            
//             <button
//               onClick={handleUpdate}
//               disabled={saving}
//               className={`rounded-xl px-5 py-2 text-sm font-bold text-white transition ${
//                 saving 
//                   ? 'bg-gray-400 cursor-not-allowed' 
//                   : 'bg-yellow-600 hover:bg-yellow-700'
//               }`}
//             >
//               {saving ? (
//                 <span className="flex items-center gap-2">
//                   <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Updating...
//                 </span>
//               ) : 'Update Negotiation'}
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="mx-auto max-w-full p-4 space-y-4">
//         {/* PART 1: VEHICLE NEGOTIATION - PART 1 */}
//         <Card title="Vehicle Negotiation - Panel - Part -1">
//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <div className="col-span-12 md:col-span-3">
//               <label className="text-xs font-bold text-slate-600">Vehicle Negotiation No</label>
//               <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500">
//                 {header.vnnNo || "Auto-generated on save"}
//               </div>
//             </div>

//             <div className="col-span-12 md:col-span-6">
//               <label className="text-xs font-bold text-slate-600">Select Order Panels (Multi-Select)</label>
//               <MultiSelectOrderPanelDropdown
//                 selectedPanels={selectedOrderPanels}
//                 onSelect={handleOrderPanelSelect}
//                 placeholder="Search and select order panels..."
//               />
//               {selectedOrderPanels.length > 0 && (
//                 <div className="text-xs text-slate-500 mt-1">
//                   {selectedOrderPanels.length} order panel(s) selected • {orders.length} total order row(s)
//                 </div>
//               )}
//             </div>

//             <div className="col-span-12 md:col-span-3">
//               <label className="text-xs font-bold text-slate-600">Branch *</label>
//               <SearchableDropdown
//                 items={branches}
//                 selectedId={header.branch}
//                 onSelect={(branch) => setHeader(p => ({ ...p, branch: branch?._id || null, branchName: branch?.name || '', branchCode: branch?.code || '' }))}
//                 placeholder="Search branch... *"
//                 required={true}
//                 displayField="name"
//                 codeField="code"
//                 disabled={selectedOrderPanels.length > 0}
//               />
//             </div>

//             {/* Sub-Company Dropdown */}
//             <div className="col-span-12 md:col-span-3">
//               <label className="text-xs font-bold text-slate-600">Sub-Company</label>
//               {selectedOrderPanels.length > 0 && selectedOrderPanels[0].subCompanyName ? (
//                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
//                   {selectedOrderPanels[0].subCompanyName} ({selectedOrderPanels[0].subCompanyCode})
//                   <span className="ml-2 text-xs text-gray-500">(Locked - {selectedOrderPanels.length} order(s))</span>
//                 </div>
//               ) : header.subCompanyName ? (
//                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
//                   {header.subCompanyName} ({header.subCompanyCode})
//                   <span className="ml-2 text-xs text-gray-500">(Saved)</span>
//                 </div>
//               ) : (
//                 <select
//                   value={header.subCompanyId || ''}
//                   onChange={(e) => {
//                     const subCompanyId = e.target.value;
//                     const selected = subCompanies.find(sc => sc._id === subCompanyId);
//                     setHeader(prev => ({
//                       ...prev,
//                       subCompanyId: subCompanyId,
//                       subCompanyName: selected?.name || '',
//                       subCompanyCode: selected?.code || ''
//                     }));
//                     setOrders(prevOrders => 
//                       prevOrders.map(order => ({
//                         ...order,
//                         subCompanyId: subCompanyId,
//                         subCompanyName: selected?.name || '',
//                         subCompanyCode: selected?.code || ''
//                       }))
//                     );
//                   }}
//                   disabled={selectedOrderPanels.length > 0}
//                   className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:bg-slate-50 disabled:cursor-not-allowed"
//                 >
//                   <option value="">Select Sub-Company</option>
//                   {subCompanies.map((sc) => (
//                     <option key={sc._id} value={sc._id}>
//                       {sc.name} ({sc.code})
//                     </option>
//                   ))}
//                 </select>
//               )}
//               {selectedOrderPanels.length > 0 && selectedOrderPanels[0].subCompanyName && (
//                 <div className="text-xs text-green-600 mt-1">
//                   ✅ All orders from same sub-company: {selectedOrderPanels[0].subCompanyName}
//                 </div>
//               )}
//             </div>

//             <Select col="col-span-12 md:col-span-3" label="Delivery" value={header.delivery} onChange={(v) => setHeader((p) => ({ ...p, delivery: v }))} options={["Urgent", "Normal", "Express", "Scheduled"]} readOnly={selectedOrderPanels.length > 0} />
//             <Input type="date" col="col-span-12 md:col-span-3" label="Date" value={header.date} onChange={(v) => setHeader((p) => ({ ...p, date: v }))} readOnly={selectedOrderPanels.length > 0} />

//             <div className="col-span-12 md:col-span-3 relative">
//               <label className="text-xs font-bold text-slate-600">Party Name</label>
//               <input
//                 type="text"
//                 value={selectedCustomer ? selectedCustomer.customerName : header.partyName}
//                 onChange={(e) => handleCustomerSearch(e.target.value)}
//                 onFocus={handleCustomerInputFocus}
//                 onBlur={handleCustomerInputBlur}
//                 readOnly={selectedOrderPanels.length > 0}
//                 className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${selectedOrderPanels.length > 0 ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'}`}
//                 placeholder="Search customer by name..."
//                 autoComplete="off"
//               />
//               {showCustomerDropdown && selectedOrderPanels.length === 0 && (
//                 <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
//                   {customerSearch.loading ? (
//                     <div className="p-3 text-center text-sm text-slate-500">
//                       <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
//                       <p className="mt-1">Loading customers...</p>
//                     </div>
//                   ) : filteredCustomers.length > 0 ? (
//                     filteredCustomers.map((customer) => (
//                       <div key={customer._id} onMouseDown={() => handleSelectCustomer(customer)} className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0">
//                         <div className="font-medium text-slate-800">{customer.customerName}</div>
//                         <div className="text-xs text-slate-500 mt-1">Code: {customer.customerCode}</div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="p-3 text-center text-sm text-slate-500">No customers found</div>
//                   )}
//                 </div>
//               )}
//             </div>

//             {/* APPROVAL STATUS - PART 1 */}
//             <Select 
//               col="col-span-12 md:col-span-3" 
//               label="Approval Status (Part 1)" 
//               value={approval.approvalStatus} 
//               onChange={(v) => setApproval((p) => ({ ...p, approvalStatus: v }))} 
//               options={APPROVALS} 
//               readOnly={false} 
//             />

//             {/* APPROVAL REMARKS - PART 1 */}
//             <div className="col-span-12 md:col-span-3">
//               <label className="text-xs font-bold text-slate-600">Approval Remarks</label>
//               <textarea
//                 value={approval.remarks}
//                 onChange={(e) => setApproval((p) => ({ ...p, remarks: e.target.value }))}
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                 rows={1}
//                 placeholder="Enter remarks..."
//                 readOnly={false}
//               />
//             </div>
//           </div>

//           <div className="mb-4">
//             <div className="text-sm font-bold text-slate-700 mb-2">Billing Type / Charges</div>
//             <BillingTypeTable header={header} setHeader={setHeader} billingColumns={billingColumns} selectedOrderPanels={selectedOrderPanels} orders={orders} />
//           </div>

//           {/* Orders Table */}
//           <div>
//             <div className="flex items-center justify-between mb-4">
//               <div className="text-sm font-bold text-slate-700">
//                 Orders (Part-1) - {selectedOrderPanels.length > 0 ? "Multi - Order" : "Single Order"} - {orders.length} row{orders.length !== 1 ? 's' : ''}
//               </div>
//             </div>
//             <OrdersTable 
//               rows={orders} 
//               onChange={updateOrder} 
//               onRemove={removeOrder} 
//               readOnly={selectedOrderPanels.length > 0}
//             />
//           </div>

//           <div className="flex justify-end mt-4">
//             <div className="flex items-center gap-3 border border-yellow-300 px-6 py-3 bg-yellow-50 rounded-xl">
//               <div className="text-sm font-extrabold text-slate-900">Total Weight:</div>
//               <div className="text-xl font-extrabold text-emerald-700">{totalWeight}</div>
//             </div>
//           </div>

//           {/* Suppliers / Market Rates Section - Added at bottom of Part 1 */}
//           <div className="mt-6">
//             <div className="flex items-center justify-between mb-4">
//               <div className="text-sm font-bold text-slate-700">Suppliers / Market Rates</div>
//               <button
//                 onClick={addVendor}
//                 className="rounded-xl bg-yellow-600 px-4 py-2 text-sm font-bold text-white hover:bg-yellow-700"
//               >
//                 + Add Supplier
//               </button>
//             </div>
//             <VendorsTable rows={vendors} onChange={updateVendor} onRemove={removeVendor} onAdd={addVendor} vendorColumns={vendorColumns} suppliers={supplierSearch?.suppliers || []} purchaseTypes={purchaseTypes} />
//           </div>
//         </Card>

//         {/* PART 2: VEHICLE NEGOTIATION - PART 2 - Editable only if Part 1 is Approved */}
//         <Card title="Vehicle - Negotiation - Part - 2 (Rate-Target)">
//           {!isPart1Approved && (
//             <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
//               ⚠️ Part 2 is locked. Please set Part 1 Approval Status to "Approved" to edit this section.
//             </div>
//           )}
//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <Input 
//               col="col-span-12 md:col-span-3" 
//               label="Max Rate" 
//               value={negotiation.maxRate} 
//               onChange={(v) => setNegotiation((p) => ({ ...p, maxRate: v }))} 
//               readOnly={!isPart1Approved}
//             />
//             <Input 
//               col="col-span-12 md:col-span-3" 
//               label="Target Rate" 
//               value={negotiation.targetRate} 
//               onChange={(v) => setNegotiation((p) => ({ ...p, targetRate: v }))} 
//               readOnly={!isPart1Approved}
//             />
//             <Input 
//               col="col-span-12 md:col-span-3" 
//               label="Old Rate %" 
//               value={negotiation.oldRatePercent} 
//               onChange={(v) => setNegotiation((p) => ({ ...p, oldRatePercent: v }))} 
//               readOnly={!isPart1Approved}
//             />

//             {/* APPROVAL STATUS - PART 2 */}
//             <Select 
//               col="col-span-12 md:col-span-3" 
//               label="Approval Status (Part 2)" 
//               value={approval.approvalStatus} 
//               onChange={(v) => setApproval((p) => ({ ...p, approvalStatus: v }))} 
//               options={APPROVALS} 
//               readOnly={!isPart1Approved}
//             />
//           </div>

//           {/* APPROVAL REMARKS - PART 2 */}
//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <div className="col-span-12 md:col-span-6">
//               <label className="text-xs font-bold text-slate-600">Approval Remarks</label>
//               <textarea
//                 value={approval.remarks}
//                 onChange={(e) => setApproval((p) => ({ ...p, remarks: e.target.value }))}
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//                 rows={1}
//                 placeholder="Enter remarks..."
//                 readOnly={!isPart1Approved}
//               />
//             </div>
//           </div>

//           {/* Remarks & Voice Note */}
//           <div className="grid grid-cols-12 gap-4">
//             <div className="col-span-12 md:col-span-7">
//               <div className="rounded-xl border border-slate-200 p-4">
//                 <div className="text-sm font-extrabold text-slate-900 mb-3">Remarks</div>
//                 <textarea
//                   value={negotiation.remarks1}
//                   onChange={(e) => setNegotiation((p) => ({ ...p, remarks1: e.target.value }))}
//                   className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none cursor-not-allowed"
//                   rows={2}
//                   placeholder="Enter remarks..."
//                   readOnly={true}
//                 />
//               </div>
//             </div>
//             <div className="col-span-12 md:col-span-5">
//               <div className="rounded-xl border border-slate-200 p-4">
//                 <div className="text-sm font-extrabold text-slate-900 mb-3">Voice Note</div>
//                 <input type="file" accept="audio/*" onChange={handleVoiceUpload} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200" />
//                 {voiceUrl && (
//                   <div className="mt-3">
//                     <audio ref={audioRef} src={voiceUrl} controls className="w-full" />
//                     {voiceFileInfo?.filePath && process.env.NODE_ENV === 'development' && (
//                       <div className="mt-2 text-xs text-slate-500">File: {voiceFileInfo.originalName}</div>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </Card>

//         {/* PART 3: VEHICLE APPROVAL - PART 3 - Editable only if Part 2 is Approved */}
//         <Card title="Vehicle - Approval - Part - 3">
//           {!isPart2Approved && (
//             <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
//               ⚠️ Part 3 is locked. Please set Part 2 Approval Status to "Approved" to edit this section.
//             </div>
//           )}
//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <div className="col-span-12 md:col-span-4">
//               <label className="text-xs font-bold text-slate-600">Supplier Name</label>
//               <SupplierSearchDropdown 
//                 value={selectedSupplier ? selectedSupplier.supplierName : approval.vendorName} 
//                 onSelect={handleSupplierSelect} 
//                 placeholder="Search supplier..." 
//                 readOnly={!isPart2Approved}
//               />
//             </div>
//             <Select 
//               col="col-span-12 md:col-span-4" 
//               label="Supplier (Status)" 
//               value={approval.vendorStatus} 
//               onChange={(v) => setApproval((p) => ({ ...p, vendorStatus: v }))} 
//               options={VENDOR_STATUS} 
//               readOnly={!isPart2Approved}
//             />
//             <Select 
//               col="col-span-12 md:col-span-4" 
//               label="Rate - Type" 
//               value={approval.rateType} 
//               onChange={(v) => {
//                 setApproval((p) => ({ ...p, rateType: v }));
//                 if (v === "Per MT") {
//                   setApproval((p) => ({ ...p, finalFix: "" }));
//                 } else if (v === "Fixed") {
//                   setApproval((p) => ({ ...p, finalPerMT: "" }));
//                 }
//               }} 
//               options={RATE_TYPES} 
//               readOnly={!isPart2Approved}
//             />
//           </div>

//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <Input 
//               col="col-span-12 md:col-span-4" 
//               label="Final - Per MT (A)" 
//               value={approval.finalPerMT} 
//               onChange={(v) => setApproval((p) => ({ ...p, finalPerMT: v }))} 
//               readOnly={!isPart2Approved || approval.rateType === "Fixed"} 
//             />
//             <div className="col-span-12 md:col-span-4 mt-2">
//               <div className="flex flex-col">
//                 <label className="text-xs font-bold text-slate-600">Weight (B)</label>
//                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-slate-900">{totalWeight}</div>
//               </div>
//             </div>
//             <div className="col-span-12 md:col-span-4 mt-2">
//               <div className="flex flex-col">
//                 <label className="text-xs font-bold text-slate-600">Purchase Amount (A x B)</label>
//                 <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-emerald-700">{purchaseAmount}</div>
//               </div>
//             </div>
//           </div>

//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <Input 
//               col="col-span-12 md:col-span-4" 
//               label="Final - Fix" 
//               value={approval.finalFix} 
//               onChange={(v) => setApproval((p) => ({ ...p, finalFix: v }))} 
//               readOnly={!isPart2Approved || approval.rateType === "Per MT"} 
//             />
//             <div className="col-span-12 md:col-span-4">
//               <label className="text-xs font-bold text-slate-600">Vehicle Number</label>
//               <input 
//                 type="text" 
//                 value={approval.vehicleNo || ""} 
//                 onChange={(e) => setApproval((p) => ({ ...p, vehicleNo: e.target.value }))} 
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200" 
//                 placeholder="Enter vehicle number..." 
//                 readOnly={!isPart2Approved}
//               />
//             </div>
//             <Input 
//               col="col-span-12 md:col-span-4" 
//               label="Mobile" 
//               value={approval.mobile} 
//               onChange={(v) => setApproval((p) => ({ ...p, mobile: v }))} 
//               readOnly={!isPart2Approved} 
//             />
//           </div>

//           <div className="grid grid-cols-12 gap-3 mb-4">
//             <Select 
//               col="col-span-12 md:col-span-4" 
//               label="Purchase - Type" 
//               value={approval.purchaseType} 
//               onChange={(v) => setApproval((p) => ({ ...p, purchaseType: v }))} 
//               options={purchaseTypes.length > 0 ? purchaseTypes : PURCHASE_TYPES}
//               readOnly={!isPart2Approved} 
//             />
//             <Select 
//               col="col-span-12 md:col-span-4" 
//               label="Payment - Terms" 
//               value={approval.paymentTerms} 
//               onChange={(v) => setApproval((p) => ({ ...p, paymentTerms: v }))} 
//               options={paymentTerms.length > 0 ? paymentTerms : PAYMENT_TERMS}
//               readOnly={!isPart2Approved} 
//             />
//             <Select 
//               col="col-span-12 md:col-span-4" 
//               label="Approval" 
//               value={approval.approvalStatus} 
//               onChange={(v) => setApproval((p) => ({ ...p, approvalStatus: v }))} 
//               options={APPROVALS} 
//               readOnly={!isPart2Approved} 
//             />
//           </div>

//           <div>
//             <div className="text-sm font-extrabold text-slate-900 mb-3">Remarks</div>
//             <textarea
//               value={approval.remarks}
//               onChange={(e) => setApproval((p) => ({ ...p, remarks: e.target.value }))}
//               className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//               rows={2}
//               placeholder="Enter approval remarks..."
//               readOnly={!isPart2Approved}
//             />
//           </div>
//         </Card>

//         {/* MEMO UPLOAD with Approval Dropdown */}
//         <Card title="Memo - Upload">
//           <div className="rounded-xl border border-slate-200 p-4">
//             <div className="text-sm font-extrabold text-slate-900 mb-3">Memo Upload</div>
//             <input
//               type="file"
//               accept=".pdf,.png,.jpg,.jpeg"
//               onChange={handleMemoUpload}
//               className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
//             />
//             <div className="mt-3 text-sm">
//               Status:{" "}
//               <span className={`font-extrabold ${approval.memoStatus === "Uploaded" ? "text-green-700" : "text-yellow-700"}`}>
//                 {approval.memoStatus || "Pending"}
//               </span>
//             </div>
//             <div className="mt-3">
//               <label className="text-xs font-bold text-slate-600">Memo Approval</label>
//               <select
//                 value={approval.approvalStatus || ""}
//                 onChange={(e) => setApproval((p) => ({ ...p, approvalStatus: e.target.value }))}
//                 className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none cursor-not-allowed"
//                 disabled={true}
//               >
//                 <option value="">Select Approval</option>
//                 {APPROVALS.map((opt) => (
//                   <option key={opt} value={opt}>{opt}</option>
//                 ))}
//               </select>
//             </div>
//             {approval.memoFile && (
//               <div className="mt-2 text-xs text-slate-600">
//                 File: {approval.memoFile.originalName}
//                 {approval.memoFile.filePath && process.env.NODE_ENV === 'development' && (
//                   <a href={approval.memoFile.filePath} target="_blank" rel="noopener noreferrer" className="ml-2 text-sky-600 hover:underline">View</a>
//                 )}
//               </div>
//             )}
//           </div>
//         </Card>
//       </div>
//     </div>
//   );
// }
"use client";

import { destinationLabel } from '@/lib/destination.mjs';
import {INVALID_VNN_FIXED_RATE, parseVnnFixedRate, vnnPurchaseType} from '@/lib/vnnPart3.mjs';
import { useMemo, useRef, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import mongoose from 'mongoose';
import TransactionFormKeyboardNavigation, { TransactionKeyboardTable, useKeyboardDropdown } from "@/components/TransactionFormKeyboardNavigation";
import { usePermission } from "../../hooks/usePermission";
import { isVnnCorrectionOpen } from '@/lib/vnn-correction.mjs';
import { isVnnPlacementEditable, vnnPlacementInputError } from '@/lib/vnn-placement.mjs';
import { LPT_1000_BALANCE_ONLY } from "@/lib/purchasePaymentTerms.mjs";

/* =======================
  HELPERS / CONSTANTS
======================= */
const ORDER_TYPES = ["Sales", "STO Order", "Export", "Import"];
const STATUSES = ["Open", "Hold", "Cancelled"];
const BILLING_TYPES = ["Multi - Order", "Single Order"];

const PURCHASE_TYPES = ["Loading & Unloading", "Unloading Only", "Safi Vehicle"];
const VENDOR_STATUS = ["Active", "Blacklisted"];
const RATE_TYPES = ["Per MT", "Fixed"];
const PAYMENT_TERMS = [
  "80 % Advance",
  "90 % Advance",
  "Rs.10,000/- Balance Only",
  "Rs. 5000/- Balance Only",
  "Full Payment after Delivery",
];
const APPROVALS = ["Approved", "Reject", "Pending"];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function isValidObjectId(id) {
  return id && mongoose.Types.ObjectId.isValid(id);
}

/* =======================
  Supplier Search Hook
========================= */
function useSupplierSearch() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchSuppliers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/suppliers', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setSuppliers(data.data);
      } else {
        setSuppliers([]);
      }
    } catch (err) {
      console.error('Error fetching suppliers:', err);
      setSuppliers([]);
    } finally {
      setLoading(false);
    }
  };

  return { suppliers, loading, error, searchSuppliers };
}

/* =======================
  Customer Search Hook
========================= */
function useCustomerSearch() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/customers?lookup=options', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setCustomers(data.data);
      } else {
        setCustomers([]);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  return { customers, loading, error, searchCustomers };
}

/* =======================
  Vehicle Search Hook
========================= */
function useVehicleSearch() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/vehicles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setVehicles(data.data);
      } else {
        setVehicles([]);
      }
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  const getVehicleById = async (id) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/vehicles?id=${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.data) {
        return data.data;
      }
      return null;
    } catch (err) {
      console.error('Error fetching vehicle:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchVehicles();
  }, []);

  return { vehicles, loading, error, searchVehicles, getVehicleById };
}

/* =======================
  Order Panel Search Hook
========================= */
function useOrderPanelSearch(excludeVnnId = '') {
  const [orderPanels, setOrderPanels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchOrderPanels = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [orderRes, vehicleRes] = await Promise.all([
        fetch('/api/order-panel?openOnly=true', { headers, cache: 'no-store' }),
        fetch(`/api/vehicle-negotiation?lookup=usedOrderPanels&excludeVnnId=${encodeURIComponent(excludeVnnId)}`, { headers, cache: 'no-store' }),
      ]);
      const [data, vehicleData] = await Promise.all([orderRes.json(), vehicleRes.json()]);
      if (!orderRes.ok || !vehicleRes.ok || !vehicleData.success) throw new Error('Failed to load eligible orders');
      const usedOrderNos = new Set((vehicleData.data?.usedOrderNos || [])
        .map((orderNo) => String(orderNo).trim().toLocaleLowerCase()));
      setOrderPanels((data.success && Array.isArray(data.data) ? data.data : []).filter((panel) => panel.panelStatus === 'Approved'
        && !usedOrderNos.has(String(panel.orderPanelNo || '').trim().toLocaleLowerCase())));
    } catch (err) {
      console.error('Error fetching order panels:', err);
      setOrderPanels([]);
    } finally {
      setLoading(false);
    }
  };

  const getOrderPanelById = async (id) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/order-panel?id=${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.data) return data.data;
      return null;
    } catch (err) {
      console.error('Error fetching order panel:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchOrderPanels();
  }, []);

  return { orderPanels, loading, error, searchOrderPanels, getOrderPanelById };
}

/* =======================
  DEFAULT ROWS
======================= */
function defaultOrderRow() {
  return {
    _id: uid(),
    orderNo: "",
    orderPanelId: "",
    partyName: "",
    customerId: null,
    customerCode: "",
    contactPerson: "",
    plantCode: null,
    plantName: "",
    plantCodeValue: "",
    orderType: "Sales",
    pinCode: "",
    from: null,
    fromName: "",
    fromState: "",
    to: null,
    toName: "",
    taluka: "",
    talukaName: "",
    district: "",
    districtName: "",
    state: "",
    stateName: "",
    country: "",
    countryName: "",
    weight: "",
    status: "Open",
    collectionCharges: "",
    cancellationCharges: "",
    loadingCharges: "",
    otherCharges: "",
    localStatus: "unknown",
    localStatusLabel: "Unknown",
    subCompanyId: null,
    subCompanyName: "",
    subCompanyCode: ""
  };
}

function defaultVendorRow() {
  return {
    _id: uid(),
    vendorName: "",
    vendorCode: "",
    marketRate: "",
    purchaseType: "",
  };
}

/* =======================
  UI COMPONENTS
========================= */
function Card({ title, right, children }) {
  return (
    <div className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm mb-4">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="text-sm font-extrabold text-slate-900">{title}</div>
        {right || null}
      </div>
      <div className="min-w-0 p-4">{children}</div>
    </div>
  );
}

function Input({ label, value, onChange, col = "", type = "text", readOnly = false, disabled = false, maxLength, inputMode }) {
  return (
    <div className={col}>
      <label className="text-xs font-bold text-slate-600">{label}</label>
      <input
        type={type}
        maxLength={maxLength}
        inputMode={inputMode}
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        disabled={disabled}
        className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${readOnly || disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
          }`}
      />
    </div>
  );
}

function Select({ label, value, onChange, options = [], col = "", readOnly = false }) {
  return (
    <div className={col}>
      <label className="text-xs font-bold text-slate-600">{label}</label>
      <select
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={readOnly}
        className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
          }`}
      >
        <option value="">Select {label}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function TableSearchableDropdown({
  items,
  selectedId,
  onSelect,
  placeholder = "Search...",
  required = false,
  displayField = 'name',
  codeField = 'code',
  disabled = false,
  showCode = true,
  cellId = ""
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const listboxId = `${cellId || "table-dropdown"}-options`;
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const isUpdatingRef = useRef(false);

  useEffect(() => {
    if (isUpdatingRef.current) return;

    if (selectedId && typeof selectedId === 'string') {
      const item = items.find(i => i._id === selectedId || i.code === selectedId || i.supplierName === selectedId);
      if (item) {
        setSelectedItem(item);
        setSearchQuery(getDisplayValue(item));
      } else {
        setSelectedItem(null);
        setSearchQuery(displayField === 'supplierName' ? selectedId : "");
      }
    } else {
      setSelectedItem(null);
      setSearchQuery("");
    }
  }, [items, selectedId, displayField, codeField]);

  useEffect(() => {
    setFilteredItems(items);
  }, [items]);

  const getDisplayValue = (item) => {
    if (!item) return "";
    const display = item[displayField] || "";
    if (displayField === 'supplierName') return `${display}${showCode && item[codeField] ? ` (${item[codeField]})` : ''} · PAN: ${item.pan || 'Not provided'}`;
    const code = item[codeField] && showCode ? ` (${item[codeField]})` : "";
    return `${display}${code}`;
  };

  const handleSearch = (query) => {
    setSearchQuery(query);

    if (!query.trim()) {
      setFilteredItems(items);
    } else {
      const filtered = items.filter(item => {
        const display = (item[displayField] || '').toLowerCase();
        const code = (item[codeField] || '').toLowerCase();
        const pan = (item.pan || '').toLowerCase();
        const searchLower = query.toLowerCase();
        return display.includes(searchLower) || code.includes(searchLower) || (displayField === 'supplierName' && pan.includes(searchLower));
      });
      setFilteredItems(filtered);
    }

  };

  const clearSelection = () => {
    if (disabled) return;
    setSelectedItem(null);
    setSearchQuery("");
    setFilteredItems(items);
    isUpdatingRef.current = true;
    onSelect?.(null);
    setTimeout(() => { isUpdatingRef.current = false; }, 100);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    setSearchQuery(getDisplayValue(item));
    setShowDropdown(false);
    setHighlightedIndex(-1);
    isUpdatingRef.current = true;
    onSelect?.(item);
    setTimeout(() => { isUpdatingRef.current = false; }, 100);
  };

  const handleInputFocus = () => {
    if (disabled || selectedItem) return;

    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }

    setFilteredItems(items);
    setHighlightedIndex(-1);
    setShowDropdown(true);
  };

  const handleKeyboardNavigation = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      const options = showDropdown ? filteredItems : items;
      if (!showDropdown) handleInputFocus();
      if (options.length) {
        setHighlightedIndex((index) => event.key === "ArrowDown"
          ? (index + 1) % options.length
          : (index <= 0 ? options.length - 1 : index - 1));
      }
      return;
    }

    if (event.key === "Enter" && showDropdown && filteredItems.length) {
      event.preventDefault();
      event.stopPropagation();
      handleSelectItem(filteredItems[highlightedIndex >= 0 ? highlightedIndex : 0]);
      return;
    }

    if (event.key === "Escape" && showDropdown) {
      event.preventDefault();
      event.stopPropagation();
      setShowDropdown(false);
      setHighlightedIndex(-1);
    }
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
        setShowDropdown(false);
      }
    }, 200);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (showDropdown && inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.bottom + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width
        });
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [showDropdown]);

  return (
    <div className="relative w-full" data-keyboard-dropdown>
      <input
        ref={inputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        onKeyDown={handleKeyboardNavigation}
        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:opacity-50"
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        readOnly={Boolean(selectedItem)}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={highlightedIndex >= 0 ? `${listboxId}-${highlightedIndex}` : undefined}
      />
      {selectedItem && !disabled && <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={clearSelection} className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800" aria-label="Clear selected value" title="Clear selection to choose another value">×</button>}

      {showDropdown && !disabled && (
        <div
          ref={dropdownRef}
          style={{
            position: 'fixed',
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            width: dropdownPosition.width,
            zIndex: 9999
          }}
          className="bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          role="listbox"
          id={listboxId}
        >
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div
                key={item._id}
                id={`${listboxId}-${filteredItems.indexOf(item)}`}
                data-keyboard-option
                role="option"
                aria-selected={highlightedIndex === filteredItems.indexOf(item)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelectItem(item);
                }}
                className={`p-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${selectedItem?._id === item._id || highlightedIndex === filteredItems.indexOf(item) ? 'bg-sky-50' : ''
                  }`}
              >
                <div className="font-medium text-slate-800 text-sm">
                  {item[displayField]}
                </div>
                {displayField === 'supplierName' ? (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {showCode && item[codeField] && <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700">Code: {item[codeField]}</span>}
                    <span className="text-[11px] text-slate-500">PAN No: <span className="font-medium text-slate-600">{item.pan || 'Not provided'}</span></span>
                  </div>
                ) : item[codeField] && showCode && (
                  <div className="text-xs text-slate-500 mt-0.5">
                    Code: {item[codeField]}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-2 text-center text-sm text-slate-500">
              {searchQuery.trim() ?
                `No items found for "${searchQuery}"` :
                "No items available"
              }
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SearchableDropdown({
  items,
  selectedId,
  onSelect,
  placeholder = "Search...",
  required = false,
  displayField = 'name',
  codeField = 'code',
  disabled = false
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setFilteredItems(items);
    if (selectedId) {
      const item = items.find(i => i._id === selectedId || i.code === selectedId
        || (displayField === 'supplierName' && i.supplierName === selectedId));
      setSelectedItem(item);
      if (item) {
        setSearchQuery(getDisplayValue(item));
      } else if (displayField === 'supplierName') {
        setSearchQuery(selectedId);
      }
    } else {
      setSelectedItem(null);
      setSearchQuery("");
    }
  }, [items, selectedId, displayField]);

  const getDisplayValue = (item) => {
    if (!item) return "";
    if (displayField === 'customerName') return item.customerName || "";
    if (displayField === 'supplierName') return `${item.supplierName || ''} (${item.supplierCode || ''}) · PAN: ${item.pan || 'Not provided'}`;
    if (displayField === 'vehicleNumber') return `${item.vehicleNumber} - ${item.ownerName || ''}`;
    const display = item[displayField] || "";
    const code = item[codeField] ? `(${item[codeField]})` : "";
    return `${display} ${code}`.trim();
  };

  const handleSearch = (query) => {
    setSearchQuery(query);

    if (!query.trim()) {
      setFilteredItems(items);
    } else {
      const filtered = items.filter(item => {
        if (displayField === 'supplierName') {
          return (item.supplierName && item.supplierName.toLowerCase().includes(query.toLowerCase())) ||
            (item.supplierCode && item.supplierCode.toLowerCase().includes(query.toLowerCase())) ||
            (item.pan && item.pan.toLowerCase().includes(query.toLowerCase()));
        }
        if (displayField === 'vehicleNumber') {
          return (item.vehicleNumber && item.vehicleNumber.toLowerCase().includes(query.toLowerCase())) ||
            (item.ownerName && item.ownerName.toLowerCase().includes(query.toLowerCase())) ||
            (item.rcNumber && item.rcNumber.toLowerCase().includes(query.toLowerCase()));
        }
        return (item[displayField] && item[displayField].toLowerCase().includes(query.toLowerCase())) ||
          (item[codeField] && item[codeField].toLowerCase().includes(query.toLowerCase())) ||
          (item.customerName && item.customerName.toLowerCase().includes(query.toLowerCase()));
      });
      setFilteredItems(filtered);
    }

  };

  const clearSelection = () => {
    if (disabled) return;
    setSelectedItem(null);
    setSearchQuery("");
    setFilteredItems(items);
    onSelect?.(null);
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    setSearchQuery(getDisplayValue(item));
    setShowDropdown(false);
    onSelect?.(item);
  };

  const handleInputFocus = () => {
    if (!showDropdown && !disabled && !selectedItem) {
      setFilteredItems(items);
      setShowDropdown(true);
    }
  };

  const handleInputBlur = () => {
    setTimeout(() => {
      if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
        setShowDropdown(false);
        if (selectedItem) {
          setSearchQuery(getDisplayValue(selectedItem));
        }
      }
    }, 200);
  };

  const { highlightedIndex, handleKeyDown: handleDropdownKeyDown } = useKeyboardDropdown({
    isOpen: showDropdown,
    options: filteredItems,
    open: handleInputFocus,
    close: () => setShowDropdown(false),
    onSelect: handleSelectItem,
  });

  return (
    <div className="relative" ref={dropdownRef} data-keyboard-dropdown data-managed-keyboard-dropdown>
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        onKeyDown={handleDropdownKeyDown}
        className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
          }`}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        readOnly={Boolean(selectedItem)}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-haspopup="listbox"
      />
      {selectedItem && !disabled && <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={clearSelection} className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800" aria-label="Clear selected value" title="Clear selection to choose another value">×</button>}

      {showDropdown && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto" role="listbox">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div
                key={item._id}
                data-keyboard-option
                role="option"
                onMouseDown={() => handleSelectItem(item)}
                className={`p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${selectedItem?._id === item._id || highlightedIndex === filteredItems.indexOf(item) ? 'bg-sky-50' : ''
                  }`}
              >
                <div className="font-medium text-slate-800">
                  {displayField === 'supplierName' ? item.supplierName :
                    displayField === 'vehicleNumber' ? item.vehicleNumber :
                      (item[displayField] || item.customerName)}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {displayField === 'supplierName' ? (
                    <span>Code: {item.supplierCode} <span className="mx-1">·</span> PAN No: <span className="font-medium text-slate-600">{item.pan || 'Not provided'}</span> <span className="mx-1">·</span> Status: {item.supplierStatus || 'Active'}</span>
                  ) : displayField === 'vehicleNumber' ? (
                    <>
                      Owner: {item.ownerName} | RC: {item.rcNumber}
                    </>
                  ) : (
                    item[codeField] && `Code: ${item[codeField]}`
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-3 text-center text-sm text-slate-500">
              {searchQuery.trim() ?
                `No items found for "${searchQuery}"` :
                "No items available"
              }
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SupplierSearchDropdown({
  value,
  onSelect,
  placeholder = "Search supplier...",
  readOnly = false
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const dropdownRef = useRef(null);
  const supplierSearch = useSupplierSearch();

  useEffect(() => {
    supplierSearch.searchSuppliers();
  }, []);

  useEffect(() => {
    if (value) {
      setSearchQuery(value);
    } else {
      setSearchQuery("");
    }
  }, [value]);

  useEffect(() => {
    setSuppliers(supplierSearch.suppliers);
  }, [supplierSearch.suppliers]);

  const handleSearch = (query) => {
    if (readOnly) return;
    setSearchQuery(query);
    if (!showDropdown) {
      setShowDropdown(true);
    }

    if (!query.trim()) {
      setSuppliers(supplierSearch.suppliers);
    } else {
      const filtered = supplierSearch.suppliers.filter(supplier =>
        supplier.supplierName?.toLowerCase().includes(query.toLowerCase()) ||
        supplier.supplierCode?.toLowerCase().includes(query.toLowerCase()) ||
        supplier.pan?.toLowerCase().includes(query.toLowerCase())
      );
      setSuppliers(filtered);
    }
  };

  const handleSelectItem = (supplier) => {
    if (readOnly) return;
    setSearchQuery(supplier.supplierName);
    setShowDropdown(false);
    onSelect(supplier);
  };

  const handleInputFocus = async () => {
    if (readOnly || value) return;
    if (supplierSearch.suppliers.length === 0) {
      await supplierSearch.searchSuppliers();
    }
    setSuppliers(supplierSearch.suppliers);
    setShowDropdown(true);
  };

  const { highlightedIndex, handleKeyDown: handleDropdownKeyDown } = useKeyboardDropdown({
    isOpen: showDropdown,
    options: suppliers,
    open: handleInputFocus,
    close: () => setShowDropdown(false),
    onSelect: handleSelectItem,
  });

  return (
    <div className="relative" ref={dropdownRef} data-keyboard-dropdown data-managed-keyboard-dropdown>
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={handleInputFocus}
        onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
        onKeyDown={handleDropdownKeyDown}
        readOnly={readOnly || Boolean(value)}
        className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
          }`}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-haspopup="listbox"
      />
      {value && !readOnly && <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { onSelect(null); setSearchQuery(''); setShowDropdown(true); }} className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800" aria-label="Clear selected supplier" title="Clear selection to choose another supplier">×</button>}

      {showDropdown && !readOnly && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto" role="listbox">
          {supplierSearch.loading ? (
            <div className="p-3 text-center text-sm text-slate-500">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
              <p className="mt-1">Loading suppliers...</p>
            </div>
          ) : suppliers.length > 0 ? (
            suppliers.map((supplier) => (
              <div
                key={supplier._id}
                data-keyboard-option
                role="option"
                onMouseDown={() => handleSelectItem(supplier)}
                className={`p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${highlightedIndex === suppliers.indexOf(supplier) ? 'bg-sky-50' : ''}`}
              >
                <div className="font-medium text-slate-800">
                  {supplier.supplierName}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700">Code: {supplier.supplierCode}</span>
                  <span className="text-[11px] text-slate-500">PAN No: <span className="font-medium text-slate-600">{supplier.pan || 'Not provided'}</span></span>
                  <span className="text-xs text-slate-500">Status: {supplier.supplierStatus || 'Active'}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-3 text-center text-sm text-slate-500">
              No suppliers found
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MultiSelectOrderPanelDropdown({
  selectedPanels = [],
  onSelect,
  currentVnnId,
  placeholder = "Search and select order panels..."
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [panels, setPanels] = useState([]);
  const [allPanels, setAllPanels] = useState([]);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const selectionInProgressRef = useRef(false);
  const orderPanelSearch = useOrderPanelSearch(currentVnnId);
  const normalizeOrderNo = (value) => String(value || '').trim().toLocaleLowerCase();
  const selectedOrderNos = new Set(selectedPanels.map((panel) => normalizeOrderNo(panel.orderPanelNo)).filter(Boolean));

  const panelStatusCounts = (panel) => (panel.plantRows || []).reduce((counts, row) => {
    const status = String(row.status || 'Open').trim().toLowerCase();
    if (status === 'cancelled' || status === 'canceled') counts.cancelled += 1;
    if (status === 'hold' || status === 'on hold' || status === 'partially on hold') counts.hold += 1;
    return counts;
  }, { cancelled: 0, hold: 0 });

  useEffect(() => {
    if (orderPanelSearch.orderPanels.length > 0) {
      setAllPanels(orderPanelSearch.orderPanels);

      const selectedIds = selectedPanels.map(p => p._id);
      const filtered = orderPanelSearch.orderPanels.filter(
        panel => !selectedIds.includes(panel._id) && !selectedOrderNos.has(normalizeOrderNo(panel.orderPanelNo))
      );
      setPanels(filtered);
    }
  }, [orderPanelSearch.orderPanels, selectedPanels]);

  const handleSearch = (query) => {
    setSearchQuery(query);

    const selectedIds = selectedPanels.map(p => p._id);

    if (!query.trim()) {
      const filtered = allPanels.filter(panel => !selectedIds.includes(panel._id) && !selectedOrderNos.has(normalizeOrderNo(panel.orderPanelNo)));
      setPanels(filtered);
    } else {
      const filtered = allPanels.filter(panel =>
        !selectedIds.includes(panel._id) && !selectedOrderNos.has(normalizeOrderNo(panel.orderPanelNo)) && (
          panel.orderPanelNo?.toLowerCase().includes(query.toLowerCase()) ||
          panel.partyName?.toLowerCase().includes(query.toLowerCase()) ||
          panel.customerName?.toLowerCase().includes(query.toLowerCase())
        )
      );
      setPanels(filtered);
    }
  };

  const handleSelectPanel = async (panel) => {
    setSearchQuery("");

    if (selectionInProgressRef.current) return;

    if (selectedOrderNos.has(normalizeOrderNo(panel.orderPanelNo))) {
      alert(`Order ${panel.orderPanelNo} is already included in this VNN.`);
      return;
    }

    if (selectedPanels.some(p => p._id === panel._id)) {
      alert("This order panel is already selected");
      return;
    }

    selectionInProgressRef.current = true;
    setLoading(true);
    try {
      const fullPanel = await orderPanelSearch.getOrderPanelById(panel._id);
      if (fullPanel) {
        onSelect(fullPanel);

        setPanels(prev => prev.filter(p => p._id !== panel._id));
        setSearchQuery("");
        setShowDropdown(true);
      }
    } catch (error) {
      console.error('Error fetching order panel details:', error);
    } finally {
      selectionInProgressRef.current = false;
      setLoading(false);
    }
  };

  const handleRemovePanel = (panelId) => {
    const removedPanel = selectedPanels.find(p => p._id === panelId);
    onSelect(null, panelId);

    if (removedPanel) {
      const panelToAdd = allPanels.find(p => p._id === panelId);
      if (panelToAdd) {
        setPanels(prev => {
          if (!prev.some(p => p._id === panelId)) {
            return [...prev, panelToAdd].sort((a, b) =>
              (a.orderPanelNo || '').localeCompare(b.orderPanelNo || '')
            );
          }
          return prev;
        });
      }
    }
    setShowDropdown(true);
  };

  const handleInputFocus = async () => {
    await orderPanelSearch.searchOrderPanels();

    const selectedIds = selectedPanels.map(p => p._id);
    const filtered = orderPanelSearch.orderPanels.filter(
      panel => !selectedIds.includes(panel._id) && !selectedOrderNos.has(normalizeOrderNo(panel.orderPanelNo))
    );
    setPanels(filtered);
    setShowDropdown(true);
  };

  const handleInputClick = () => {
    setShowDropdown(true);
  };

  const handleInputBlur = () => { };

  const { highlightedIndex, handleKeyDown: handleDropdownKeyDown } = useKeyboardDropdown({
    isOpen: showDropdown,
    options: panels,
    open: handleInputFocus,
    close: () => setShowDropdown(false),
    onSelect: handleSelectPanel,
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef} data-keyboard-dropdown data-managed-keyboard-dropdown>
      {selectedPanels.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 p-2 border border-yellow-200 rounded-lg bg-yellow-50">
          {selectedPanels.map((panel) => (
            <div key={panel._id} className="flex flex-wrap items-center gap-1.5 bg-yellow-100 px-2 py-1 rounded-md text-sm">
              <span className="font-medium">{panel.orderPanelNo}</span>
              {panel.subCompanyName && <span className="text-xs text-gray-500">({panel.subCompanyName})</span>}
              {panelStatusCounts(panel).cancelled > 0 && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                  Cancelled{panelStatusCounts(panel).cancelled > 1 ? ` · ${panelStatusCounts(panel).cancelled} rows` : ''}
                </span>
              )}
              {panelStatusCounts(panel).hold > 0 && (
                <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  On hold{panelStatusCounts(panel).hold > 1 ? ` · ${panelStatusCounts(panel).hold} rows` : ''}
                </span>
              )}
              <button onClick={() => handleRemovePanel(panel._id)} className="text-red-500 hover:text-red-700 font-bold ml-1" aria-label={`Remove ${panel.orderPanelNo} from this VNN`}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={handleInputFocus}
        onClick={handleInputClick}
        onBlur={handleInputBlur}
        onKeyDown={handleDropdownKeyDown}
        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-haspopup="listbox"
      />

      {showDropdown && (
        <div
          className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto"
          role="listbox"
        >
          {loading || orderPanelSearch.loading ? (
            <div className="p-3 text-center text-sm text-slate-500">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
              <p className="mt-1">Loading available order panels...</p>
            </div>
          ) : panels.length > 0 ? (
            panels.map((panel) => (
              <div
                key={panel._id}
                data-keyboard-option
                role="option"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelectPanel(panel);
                }}
                className={`p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors ${highlightedIndex === panels.indexOf(panel) ? 'bg-sky-50' : ''}`}
              >
                <div className="font-medium text-slate-800">
                  {panel.orderPanelNo}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {panel.partyName || panel.customerName || 'N/A'} |
                  Branch: {panel.branchName || panel.branchCode || 'N/A'} |
                  Weight: {panel.totalWeight || 0}
                  {panel.subCompanyName && (
                    <span className="ml-2 text-blue-600">
                      Sub-Company: {panel.subCompanyName} ({panel.subCompanyCode})
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-3 text-center text-sm text-slate-500">
              {searchQuery.trim() ?
                `No matching order panels found for "${searchQuery}"` :
                "No order panels available"
              }
              {selectedPanels.length > 0 && (
                <div className="text-xs text-slate-400 mt-1">
                  {selectedPanels.length} panel(s) already selected
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =======================
  Billing Type Table Component
========================= */
function BillingTypeTable({ header, setHeader, billingColumns, selectedOrderPanels, orders }) {
  const autoBillingType = selectedOrderPanels.length > 1 ? "Multi - Order" : "Single Order";

  return (
    <div className="w-full min-w-0 overflow-x-auto overflow-y-hidden rounded-xl border border-yellow-300">
      <TransactionKeyboardTable className="min-w-full w-full text-sm">
        <thead className="sticky top-0 bg-yellow-400">
          <tr>
            {billingColumns.map((col) => (
              <th
                key={col.key}
                className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          <tr className="hover:bg-yellow-50 even:bg-slate-50">
            {billingColumns.map((col) => (
              <td key={col.key} className="border border-yellow-300 px-2 py-2">
                {col.key === "billingType" ? (
                  <select
                    value={autoBillingType}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm outline-none cursor-not-allowed"
                    disabled={true}
                  >
                    <option value="Single Order">Single Order</option>
                    <option value="Multi - Order">Multi - Order</option>
                  </select>
                ) : col.key === "loadingPoints" || col.key === "dropPoints" ? (
                  <input
                    type={col.type || "text"}
                    value={header[col.key] || ""}
                    onChange={(e) => setHeader(prev => ({ ...prev, [col.key]: e.target.value }))}
                    readOnly={false}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                    placeholder={`Enter ${col.label}`}
                  />
                ) : (
                  <input
                    type={col.type || "text"}
                    value={header[col.key] || ""}
                    onChange={(e) => setHeader(prev => ({ ...prev, [col.key]: e.target.value }))}
                    readOnly={selectedOrderPanels.length > 0}
                    className={`w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${selectedOrderPanels.length > 0 ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
                      }`}
                    placeholder={`Enter ${col.label}`}
                  />
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </TransactionKeyboardTable>
    </div>
  );
}

/* =======================
  EDIT PAGE
========================= */
function VendorsTable({ rows, onChange, onRemove, onAdd, vendorColumns, suppliers, purchaseTypes }) {
  const [selectedSupplierNames, setSelectedSupplierNames] = useState({});

  useEffect(() => {
    const names = {};
    rows.forEach(row => {
      if (row.vendorName) {
        names[row._id] = row.vendorName;
      }
    });
    setSelectedSupplierNames(names);
  }, [rows]);

  return (
    <div className="w-full min-w-0 overflow-x-auto overflow-y-auto rounded-xl border border-yellow-300 max-h-[300px]">
      <TransactionKeyboardTable className="min-w-full w-full text-sm">
        <thead className="sticky top-0 bg-yellow-400">
          <tr>
            {vendorColumns.map((col) => (
              <th
                key={col.key}
                className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
              >
                {col.label}
              </th>
            ))}
            <th className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center">
              Actions
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
              <td className="border border-yellow-300 px-2 py-2">
                <TableSearchableDropdown
                  items={suppliers}
                  selectedId={selectedSupplierNames[row._id] || row.vendorName}
                  onSelect={(supplier) => {
                    if (supplier) {
                      setSelectedSupplierNames(prev => ({
                        ...prev,
                        [row._id]: supplier.supplierName
                      }));
                      onChange(row._id, 'vendorName', supplier.supplierName);
                      onChange(row._id, 'vendorCode', supplier.supplierCode || '');
                    } else {
                      setSelectedSupplierNames(prev => {
                        const next = { ...prev };
                        delete next[row._id];
                        return next;
                      });
                      onChange(row._id, 'vendorName', '');
                      onChange(row._id, 'vendorCode', '');
                    }
                  }}
                  placeholder="Select Supplier"
                  displayField="supplierName"
                  codeField="supplierCode"
                  cellId={`supplier-${row._id}`}
                />
              </td>
              <td className="border border-yellow-300 px-2 py-2">
                <input
                  type="text"
                  value={row.vendorCode || ""}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm outline-none cursor-not-allowed"
                  placeholder="Auto-filled"
                />
              </td>
              <td className="border border-yellow-300 px-2 py-2">
                <select
                  value={row.purchaseType || ""}
                  onChange={(e) => onChange(row._id, 'purchaseType', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                >
                  <option value="">Select Purchase Type</option>
                  {row.purchaseType && !purchaseTypes.includes(row.purchaseType) && <option value={row.purchaseType}>{row.purchaseType}</option>}
                  {purchaseTypes.length > 0 ? (
                    purchaseTypes.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))
                  ) : (
                    <option value="" disabled>No purchase types available</option>
                  )}
                </select>
              </td>
              <td className="border border-yellow-300 px-2 py-2">
                <input
                  type="number"
                  value={row.marketRate || ""}
                  onChange={(e) => onChange(row._id, 'marketRate', e.target.value)}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => e.stopPropagation()}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  placeholder="Enter Market Rate"
                />
              </td>
              <td className="border border-yellow-300 px-2 py-2 text-center">
                {rows.length > 1 && (
                  <button
                    onClick={() => onRemove(row._id)}
                    className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition"
                  >
                    Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </TransactionKeyboardTable>
    </div>
  );
}

export default function EditVehicleNegotiation() {
  const router = useRouter();
  const params = useParams();
  const negotiationId = params.id;
  const { canEdit } = usePermission();

  const [branches, setBranches] = useState([]);
  const [subCompanies, setSubCompanies] = useState([]);
  const [countries, setCountries] = useState([]);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [vnnNumber, setVnnNumber] = useState("");
  const [stateData, setStateData] = useState({});
  const [districtData, setDistrictData] = useState({});
  const [purchaseTypes, setPurchaseTypes] = useState([]);
  const [paymentTerms, setPaymentTerms] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const vehicleSearch = useVehicleSearch();
  const supplierSearch = useSupplierSearch();

  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const customerSearch = useCustomerSearch();

  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedOrderPanels, setSelectedOrderPanels] = useState([]);
  const orderPanelSearch = useOrderPanelSearch();

  // Fetch Purchase Types from backend
  const fetchPurchaseTypes = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/purchase-type?lookup=options', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPurchaseTypes(data.data.map(item => item.name));
      } else {
        setPurchaseTypes([]);
      }
    } catch (error) {
      console.error('Error fetching purchase types:', error.message);
      setPurchaseTypes([]);
    }
  };

  // Fetch Payment Terms from backend
  const fetchPaymentTerms = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/payment-terms', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPaymentTerms(data.data.map(item => item.name));
      } else {
        setPaymentTerms([]);
      }
    } catch (error) {
      console.error('Error fetching payment terms:', error.message);
      setPaymentTerms([]);
    }
  };

  // Fetch Sub Companies
  const fetchSubCompanies = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/subcompanies', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setSubCompanies(data.data);
      } else {
        setSubCompanies([]);
      }
    } catch (error) {
      console.error('Error fetching sub-companies:', error.message);
      setSubCompanies([]);
    }
  };

  const [header, setHeader] = useState({
    vnnNo: "",
    branch: null,
    branchName: "",
    branchCode: "",
    subCompanyId: null,
    subCompanyName: "",
    subCompanyCode: "",
    delivery: "Urgent",
    date: new Date().toISOString().split('T')[0],
    loadingPoints: "",
    dropPoints: "",
    collectionCharges: "",
    cancellationCharges: "",
    loadingCharges: "",
    otherCharges: "",
    partyName: "",
    customerId: null
  });

  const [orders, setOrders] = useState([]);
  const [voiceFileInfo, setVoiceFileInfo] = useState(null);
  const audioRef = useRef(null);

  const [negotiation, setNegotiation] = useState({
    maxRate: "",
    targetRate: "",
    purchaseType: "",
    oldRatePercent: "",
    remarks1: "",
  });

  const [vendors, setVendors] = useState([]);
  const [voiceUrl, setVoiceUrl] = useState("");
  const [workflow, setWorkflow] = useState({ part1Locked: false, amendmentCount: 0 });
  const [vnnReviewState, setVnnReviewState] = useState('none');
  const [vnnLifecycle, setVnnLifecycle] = useState({});
  const [savedPlacement, setSavedPlacement] = useState({});
  const [replacementMode, setReplacementMode] = useState(false);
  const [replacementPanels, setReplacementPanels] = useState([]);
  // const [reapprovalState, setReapprovalState] = useState('none');

  const [approval, setApproval] = useState({
    vendorName: "",
    vendorId: null,
    vendorCode: "",
    vendorStatus: "Active",
    rateType: "",
    finalPerMT: "",
    finalFix: "",
    vehicleNo: "",
    vehicleId: "",
    vehicleData: null,
    mobile: "",
    driverName: "",
    drivingLicense: "",
    purchaseType: "",
    paymentTerms: "",
    advance: "",
    part1Status: "Pending",
    part1Remarks: "",
    part3Status: "Pending",
    part3Remarks: "",
    approvalStatus: "",
    commercialRemarks: "",
    remarks: ""
  });
  const resolvedPurchaseType=vnnPurchaseType(vendors,approval);


  const correctionOpen = isVnnCorrectionOpen({...vnnLifecycle,reapprovalState:vnnReviewState,workflow});
  const isPart1Locked = Boolean(workflow.part1Locked) && !correctionOpen;
  const isPart3Finalized = approval.part3Status === 'Approved' && !correctionOpen;
  const canEditVnn = canEdit('Vehicle Negotiation');
  const canEditPart3 = canEditVnn && !isPart1Locked && !isPart3Finalized;
  const canEditPlacement = canEdit('Vehicle Negotiation Placement') && isVnnPlacementEditable({ ...vnnLifecycle, reapprovalState: vnnReviewState, workflow, approval });
  const retryingCancelledReplacement = workflow.cancelledOrderReplacementOnly && approval.part3Status === 'Reject' && vnnReviewState === 'unlocked';
  const cancelledRows = retryingCancelledReplacement ? workflow.cancelledOrderReplacementRows || [] : orders.filter(row => ['cancelled', 'canceled'].includes(String(row.sourceOrderStatus || '').trim().toLowerCase()));
  const canReplaceCancelledOrders = canEditVnn && isPart1Locked && cancelledRows.length > 0 && (isPart3Finalized && vnnReviewState === 'none' || retryingCancelledReplacement);
  const replacementRows = replacementPanels.flatMap(panel => (panel.plantRows || [])
    .filter(row => (row.status || 'Open') === 'Open' && !row.statusRequest?.action)
    .map(row => ({ orderPanelId: String(row._sourceOrderPanelId || panel._id), orderRowId: String(row._id) })));
  const affectedOrderStatuses = orders.reduce((grouped, order) => {
    const status = String(order.sourceOrderStatus || '').trim();
    if (!['Hold', 'On Hold', 'Partially on hold', 'Cancelled', 'Canceled'].includes(status)) return grouped;
    const orderNo = order.orderNo || 'Unknown order';
    if (!grouped.has(orderNo)) grouped.set(orderNo, { hold: 0, cancelled: 0 });
    const counts = grouped.get(orderNo);
    if (status === 'Cancelled' || status === 'Canceled') counts.cancelled += 1;
    else counts.hold += 1;
    return grouped;
  }, new Map());

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      await fetchBranches();
      await fetchSubCompanies();
      await fetchCountries();
      await fetchPlants();
      await supplierSearch.searchSuppliers();
      await customerSearch.searchCustomers();
      await fetchPurchaseTypes();
      await fetchPaymentTerms();
      await fetchNegotiationData();
    };
    fetchData();
  }, []);

  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/branches', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setBranches(data.data);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/countries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setCountries(data.data);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
    }
  };

  const fetchPlants = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/plants', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPlants(data.data);
      }
    } catch (error) {
      console.error('Error fetching plants:', error);
    }
  };

  const fetchNegotiationData = async () => {
    setFetchLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/vehicle-negotiation?id=${negotiationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch vehicle negotiation');
      }

      const vn = data.data;
      setWorkflow(vn.workflow || { part1Locked: false, amendmentCount: 0 });
      setVnnReviewState(vn.reapprovalState || 'none');
      setVnnLifecycle({ upstreamPending: vn.upstreamPending, cancellation: vn.cancellation, panelStatus: vn.panelStatus });
      setSavedPlacement({ vehicleNo: vn.approval?.vehicleNo, mobile: vn.approval?.mobile });
      // setReapprovalState(vn.reapprovalState || 'none');

      setVnnNumber(vn.vnnNo || "");

      // Set header with sub-company
      setHeader({
        vnnNo: vn.vnnNo || "",
        branch: vn.branch || null,
        branchName: vn.branchName || "",
        branchCode: vn.branchCode || "",
        subCompanyId: vn.subCompanyId || null,
        subCompanyName: vn.subCompanyName || "",
        subCompanyCode: vn.subCompanyCode || "",
        delivery: vn.delivery || "Urgent",
        date: vn.date ? new Date(vn.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        loadingPoints: vn.loadingPoints?.toString() || "",
        dropPoints: vn.dropPoints?.toString() || "",
        collectionCharges: vn.collectionCharges?.toString() || "",
        cancellationCharges: vn.cancellationCharges || "",
        loadingCharges: vn.loadingCharges || "",
        otherCharges: vn.otherCharges || "",
        partyName: vn.partyName || vn.customerName || "",
        customerId: vn.customerId || null
      });

      if (vn.customerName) {
        setSelectedCustomer({
          _id: vn.customerId,
          customerName: vn.customerName,
          customerCode: vn.customerCode || "",
          contactPersonName: vn.contactPerson || ""
        });
        setCustomerSearchQuery(vn.customerName);
      }

      // Process orders with sub-company
      if (vn.orders && vn.orders.length > 0) {
        const processedOrders = vn.orders.map(order => ({
          ...order,
          _id: order._id || uid(),
          weight: order.weight?.toString() || "",
          collectionCharges: order.collectionCharges?.toString() || "",
          cancellationCharges: order.cancellationCharges || "",
          loadingCharges: order.loadingCharges || "",
          otherCharges: order.otherCharges?.toString() || "",
          fromState: order.fromState || '',
          localStatus: order.localStatus || 'unknown',
          localStatusLabel: order.localStatusLabel || 'Unknown',
          // Preserve sub-company from order or use header's sub-company
          subCompanyId: order.subCompanyId || vn.subCompanyId || null,
          subCompanyName: order.subCompanyName || vn.subCompanyName || '',
          subCompanyCode: order.subCompanyCode || vn.subCompanyCode || ''
        }));
        setOrders(processedOrders);
      } else {
        setOrders([defaultOrderRow()]);
      }

      // Process selected order panels with sub-company
      if (vn.selectedOrderPanels && vn.selectedOrderPanels.length > 0) {
        const fullPanels = [];
        for (const panel of vn.selectedOrderPanels) {
          try {
            let fullPanel = await orderPanelSearch.getOrderPanelById(panel._id);
            if (fullPanel) {
              // Add sub-company from the saved data if not present
              if (!fullPanel.subCompanyId && vn.subCompanyId) {
                fullPanel.subCompanyId = vn.subCompanyId;
                fullPanel.subCompanyName = vn.subCompanyName;
                fullPanel.subCompanyCode = vn.subCompanyCode;
              }
              fullPanels.push(fullPanel);
            } else {
              // If panel not found, use the saved data
              fullPanels.push({
                ...panel,
                subCompanyId: panel.subCompanyId || vn.subCompanyId || null,
                subCompanyName: panel.subCompanyName || vn.subCompanyName || '',
                subCompanyCode: panel.subCompanyCode || vn.subCompanyCode || ''
              });
            }
          } catch (err) {
            console.error("Error fetching panel:", err);
            fullPanels.push({
              ...panel,
              subCompanyId: panel.subCompanyId || vn.subCompanyId || null,
              subCompanyName: panel.subCompanyName || vn.subCompanyName || '',
              subCompanyCode: panel.subCompanyCode || vn.subCompanyCode || ''
            });
          }
        }
        setSelectedOrderPanels(fullPanels);
      }

      if (vn.negotiation) {
        setNegotiation({
          maxRate: vn.negotiation.maxRate?.toString() || "",
          targetRate: vn.negotiation.targetRate?.toString() || "",
          purchaseType: vn.negotiation.purchaseType || "",
          oldRatePercent: vn.negotiation.oldRatePercent || "",
          remarks1: vn.negotiation.remarks1 || "",
        });
      }

      if (vn.vendors && vn.vendors.length > 0) {
        const processedVendors = vn.vendors.map(vendor => ({
          ...vendor,
          _id: vendor._id || uid(),
          marketRate: vendor.marketRate?.toString() || "",
          purchaseType: vendor.purchaseType || ""
        }));
        setVendors(processedVendors);
      } else {
        setVendors([defaultVendorRow()]);
      }

      if (vn.voiceNote) {
        setVoiceUrl(vn.voiceNote);
      }
      if (vn.voiceNoteFile) {
        setVoiceFileInfo(vn.voiceNoteFile);
      }

      if (vn.approval) {
        setApproval({
          vendorName: vn.approval.vendorName || "",
          vendorId: vn.approval.vendorId || null,
          vendorCode: vn.approval.vendorCode || "",
          vendorStatus: vn.approval.vendorStatus || "Active",
          rateType: vn.approval.rateType || "",
          finalPerMT: vn.approval.finalPerMT?.toString() || "",
          finalFix: vn.approval.finalFix?.toString() || "",
          vehicleNo: vn.approval.vehicleNo || "",
          vehicleId: vn.approval.vehicleId || "",
          vehicleData: vn.approval.vehicleData || null,
          mobile: vn.approval.mobile || "",
          driverName: vn.approval.driverName || "",
          drivingLicense: vn.approval.drivingLicense || "",
          purchaseType: vn.approval.purchaseType || "",
          paymentTerms: vn.approval.paymentTerms || "",
          advance: vn.approval.advance?.toString() || "",
          part1Status: vn.approval.part1Status || "Pending",
          part1Remarks: vn.approval.part1Remarks || "",
          part3Status: vn.approval.part3Status || "Pending",
          part3Remarks: vn.approval.part3Remarks || "",
          approvalStatus: vn.approval.approvalStatus || "",
          commercialRemarks: vn.approval.commercialRemarks || "",
          remarks: vn.approval.remarks || ""
        });

        if (vn.approval.vehicleData) {
          setSelectedVehicle(vn.approval.vehicleData);
        } else if (vn.approval.vehicleId) {
          const vehicle = await vehicleSearch.getVehicleById(vn.approval.vehicleId);
          if (vehicle) {
            setSelectedVehicle(vehicle);
          }
        }

        if (vn.approval.vendorName && supplierSearch.suppliers.length > 0) {
          const supplier = supplierSearch.suppliers.find(s => s.supplierName === vn.approval.vendorName);
          if (supplier) {
            setSelectedSupplier(supplier);
          }
        }
      }

    } catch (error) {
      console.error('Error fetching vehicle negotiation:', error);
      alert(`Failed to load vehicle negotiation: ${error.message}`);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleCustomerSearch = (query) => {
    setCustomerSearchQuery(query);

    if (query.trim() === "") {
      setFilteredCustomers(customerSearch.customers);
    } else {
      const filtered = customerSearch.customers.filter(customer =>
        customer.customerName.toLowerCase().includes(query.toLowerCase()) ||
        customer.customerCode.toLowerCase().includes(query.toLowerCase()) ||
        (customer.contactPersonName && customer.contactPersonName.toLowerCase().includes(query.toLowerCase()))
      );
      setFilteredCustomers(filtered);
    }

    if (selectedCustomer && query !== selectedCustomer.customerName) {
      setSelectedCustomer(null);
    }
  };

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearchQuery(customer.customerName);
    setShowCustomerDropdown(false);

    setHeader(prev => ({
      ...prev,
      partyName: customer.customerName,
      customerId: customer._id
    }));

    setOrders(prevOrders =>
      prevOrders.map(order => ({
        ...order,
        partyName: customer.customerName,
        customerId: customer._id,
        customerCode: customer.customerCode,
        contactPerson: customer.contactPersonName || ""
      }))
    );
  };

  const handleCustomerInputFocus = async () => {
    if (!showCustomerDropdown && selectedOrderPanels.length === 0) {
      if (customerSearch.customers.length === 0) {
        await customerSearch.searchCustomers();
      }
      setFilteredCustomers(customerSearch.customers);
      setShowCustomerDropdown(true);
    }
  };

  const handleCustomerInputBlur = () => {
    setTimeout(() => {
      setShowCustomerDropdown(false);
    }, 200);
  };

  useEffect(() => {
    if (customerSearch.customers.length > 0) {
      setFilteredCustomers(customerSearch.customers);
    }
  }, [customerSearch.customers]);

  const handleSupplierSelect = (supplier) => {
    setSelectedSupplier(supplier || null);
    setApproval(prev => supplier ? ({
      ...prev,
      vendorName: supplier.supplierName,
      vendorId: supplier._id,
      vendorCode: supplier.supplierCode,
      vendorStatus: supplier.supplierStatus || "Active"
    }) : ({ ...prev, vendorName: '', vendorId: '', vendorCode: '', vendorStatus: 'Active' }));
  };

  const handleOrderPanelSelect = async (fullPanel, removePanelId = null) => {
    if (removePanelId) {
      const panelToRemove = selectedOrderPanels.find(p => p._id === removePanelId);

      setSelectedOrderPanels(prev => prev.filter(p => p._id !== removePanelId));
      const removedPanelIds = new Set((panelToRemove?.sourcePanelIds || [removePanelId]).map(String));
      setOrders(prev => prev.filter(order => !removedPanelIds.has(String(order.orderPanelId))));

      if (panelToRemove) {
        setHeader(prev => ({
          ...prev,
          collectionCharges: String(Math.max(0, (Number(prev.collectionCharges) || 0) - (Number(panelToRemove.collectionCharges) || 0))),
          cancellationCharges: String(Math.max(0, (Number(prev.cancellationCharges) || 0) - (Number(panelToRemove.cancellationCharges) || 0))),
          loadingCharges: String(Math.max(0, (Number(prev.loadingCharges) || 0) - (Number(panelToRemove.loadingCharges) || 0))),
          otherCharges: String(Math.max(0, (Number(prev.otherCharges) || 0) - (Number(panelToRemove.otherCharges) || 0))),
          loadingPoints: String(Math.max(0, (Number(prev.loadingPoints) || 0) - (Number(panelToRemove.loadingPoints) || 0))),
          dropPoints: String(Math.max(0, (Number(prev.dropPoints) || 0) - (Number(panelToRemove.dropPoints) || 0)))
        }));
      }

      if (selectedOrderPanels.length === 1) {
        setOrders([defaultOrderRow()]);
        setHeader(prev => ({
          ...prev,
          branch: null,
          branchName: "",
          branchCode: "",
          subCompanyId: null,
          subCompanyName: "",
          subCompanyCode: "",
          partyName: "",
          customerId: null,
          collectionCharges: "",
          cancellationCharges: "",
          loadingCharges: "",
          otherCharges: "",
          loadingPoints: "",
          dropPoints: ""
        }));
        setSelectedCustomer(null);
        setCustomerSearchQuery("");
      }
    } else {
      if (selectedOrderPanels.some(p => p._id === fullPanel._id)) {
        alert("This order panel is already selected");
        return;
      }
      const normalizedOrderNo = String(fullPanel.orderPanelNo || '').trim().toLowerCase();
      if (normalizedOrderNo && selectedOrderPanels.some((panel) => String(panel.orderPanelNo || '').trim().toLowerCase() === normalizedOrderNo)) {
        alert(`Order ${fullPanel.orderPanelNo} is already included in this VNN.`);
        return;
      }

      const availableRows = (fullPanel.plantRows || []).filter((row) => (row.status || 'Open') === 'Open');
      if (!availableRows.length) {
        alert('This order panel has no open rows available to add to the VNN.');
        return;
      }
      const newSelectedPanels = [...selectedOrderPanels, fullPanel];
      setSelectedOrderPanels(newSelectedPanels);

      if (availableRows.length > 0) {
        const newOrders = availableRows.map((row) => {
          let plantId = null;
          let plantName = '';
          let plantCode = '';

          if (row.plantCode) {
            if (typeof row.plantCode === 'object' && row.plantCode._id) {
              plantId = row.plantCode._id;
              plantName = row.plantCode.name || '';
              plantCode = row.plantCode.code || '';
            } else if (typeof row.plantCode === 'string' && isValidObjectId(row.plantCode)) {
              plantId = row.plantCode;
              plantName = row.plantName || '';
              plantCode = row.plantCodeValue || '';
            }
          }

          if (!plantId && row.plantCodeValue) {
            const plant = plants.find(p => p.code === row.plantCodeValue);
            if (plant) {
              plantId = plant._id;
              plantName = plant.name;
              plantCode = plant.code;
            }
          }

          return {
            _id: uid(),
            orderNo: fullPanel.orderPanelNo,
            orderPanelId: row._sourceOrderPanelId || fullPanel._id,
            partyName: fullPanel.partyName || fullPanel.customerName || "",
            customerId: fullPanel.customerId || null,
            customerCode: fullPanel.customerCode || "",
            contactPerson: fullPanel.contactPerson || "",
            plantCode: plantId,
            plantName: plantName || row.plantName || "",
            plantCodeValue: plantCode || row.plantCodeValue || "",
            orderType: row.orderType || "Sales",
            pinCode: row.pinCode || "",
            from: row.from || null,
            fromName: row.fromName || "",
            fromState: row.fromState || "",
            to: row.to || null,
            toName: row.toName || "",
            locationRemark: row.locationRemark || "",
            taluka: row.taluka || "",
            talukaName: row.talukaName || "",
            district: row.district || "",
            districtName: row.districtName || "",
            state: row.state || "",
            stateName: row.stateName || "",
            country: row.country || "",
            countryName: row.countryName || "",
            weight: row.weight || "",
            status: row.status || "Open",
            sourceOrderStatus: row.status || 'Open',
            collectionCharges: fullPanel.collectionCharges?.toString() || "",
            cancellationCharges: fullPanel.cancellationCharges?.toString() || "",
            loadingCharges: fullPanel.loadingCharges?.toString() || "",
            otherCharges: fullPanel.otherCharges?.toString() || "",
            localStatus: row.localStatus || "unknown",
            localStatusLabel: row.localStatusLabel || "Unknown",
            subCompanyId: fullPanel.subCompanyId || header.subCompanyId || null,
            subCompanyName: fullPanel.subCompanyName || header.subCompanyName || '',
            subCompanyCode: fullPanel.subCompanyCode || header.subCompanyCode || ''
          };
        });

        setOrders(prev => {
          const sourcePanelIds = new Set((fullPanel.sourcePanelIds || [fullPanel._id]).map(String));
          const existingOrdersFromPanel = prev.filter(o => sourcePanelIds.has(String(o.orderPanelId)));
          if (existingOrdersFromPanel.length > 0) {
            const otherOrders = prev.filter(o => !sourcePanelIds.has(String(o.orderPanelId)));
            return [...otherOrders, ...newOrders];
          }
          return [...prev, ...newOrders];
        });
      }

      if (selectedOrderPanels.length === 0) {
        setHeader(prev => ({
          ...prev,
          branch: fullPanel.branch || null,
          branchName: fullPanel.branchName || "",
          branchCode: fullPanel.branchCode || "",
          subCompanyId: fullPanel.subCompanyId || null,
          subCompanyName: fullPanel.subCompanyName || "",
          subCompanyCode: fullPanel.subCompanyCode || "",
          delivery: fullPanel.delivery || "Urgent",
          date: fullPanel.date ? new Date(fullPanel.date).toISOString().split('T')[0] : prev.date,
          partyName: fullPanel.partyName || fullPanel.customerName || "",
          customerId: fullPanel.customerId || null,
          collectionCharges: fullPanel.collectionCharges?.toString() || "0",
          cancellationCharges: fullPanel.cancellationCharges?.toString() || "0",
          loadingCharges: fullPanel.loadingCharges?.toString() || "0",
          otherCharges: fullPanel.otherCharges?.toString() || "0",
          loadingPoints: fullPanel.loadingPoints?.toString() || "0",
          dropPoints: fullPanel.dropPoints?.toString() || "0"
        }));
      } else {
        setHeader(prev => ({
          ...prev,
          collectionCharges: String((Number(prev.collectionCharges) || 0) + (Number(fullPanel.collectionCharges) || 0)),
          cancellationCharges: String((Number(prev.cancellationCharges) || 0) + (Number(fullPanel.cancellationCharges) || 0)),
          loadingCharges: String((Number(prev.loadingCharges) || 0) + (Number(fullPanel.loadingCharges) || 0)),
          otherCharges: String((Number(prev.otherCharges) || 0) + (Number(fullPanel.otherCharges) || 0)),
          loadingPoints: String((Number(prev.loadingPoints) || 0) + (Number(fullPanel.loadingPoints) || 0)),
          dropPoints: String((Number(prev.dropPoints) || 0) + (Number(fullPanel.dropPoints) || 0))
        }));
      }

      if (selectedOrderPanels.length === 0 && fullPanel.customerId) {
        const customer = customerSearch.customers.find(c => c._id === fullPanel.customerId);
        if (customer) {
          setSelectedCustomer(customer);
          setCustomerSearchQuery(customer.customerName);
        }
      }
    }
  };

  const updateOrder = (id, key, value) => {
    setOrders((prev) => prev.map((r) => (r._id === id ? { ...r, [key]: value } : r)));
  };

  const removeOrder = (id) => {
    if (orders.length > 1) {
      const orderToRemove = orders.find(o => o._id === id);
      if (orderToRemove && orderToRemove.orderPanelId) {
        const otherOrdersFromSamePanel = orders.filter(o =>
          o.orderPanelId === orderToRemove.orderPanelId && o._id !== id
        );

        if (otherOrdersFromSamePanel.length === 0) {
          setSelectedOrderPanels(prev =>
            prev.filter(p => p._id !== orderToRemove.orderPanelId)
          );
        }
      }

      setOrders((prev) => prev.filter((x) => x._id !== id));
    } else {
      alert("At least one order row is required");
    }
  };

  const totalWeight = useMemo(() => {
    return orders.reduce((acc, r) => acc + num(r.weight), 0);
  }, [orders]);

  const addVendor = () => setVendors((p) => [...p, defaultVendorRow()]);
  const removeVendor = (id) => {
    if (vendors.length > 1) {
      setVendors((p) => p.filter((x) => x._id !== id));
    } else {
      alert("At least one vendor row is required");
    }
  };
  const updateVendor = (id, key, value) =>
    setVendors((p) => p.map((v) => (v._id === id ? { ...v, [key]: value } : v)));

  const handleVoiceUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/m4a', 'audio/webm'];
    if (!allowedTypes.includes(file.type)) {
      alert("❌ Please upload only audio files (MP3, WAV, M4A)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("❌ Audio file size should be less than 10MB");
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        let audioUrl;
        if (process.env.NODE_ENV === 'development' && data.filePath) {
          audioUrl = data.filePath;
        } else {
          audioUrl = URL.createObjectURL(file);
        }

        setVoiceUrl(audioUrl);

        setVoiceFileInfo({
          filePath: data.filePath,
          fullPath: data.fullPath,
          filename: data.filename,
          originalName: file.name,
          size: file.size,
          mimeType: file.type
        });

        alert("✅ Voice note uploaded successfully!");
      } else {
        throw new Error(data.error || "Upload failed");
      }
    } catch (error) {
      console.error("Error uploading voice note:", error);
      alert("❌ Failed to upload voice note. Please try again.");
    }
  };

  const handleCreateVehicle = () => {
    router.push('/admin/vehicle2');
  };

  const handleWorkflowAction = async (action) => {
    if (action === 'amend-part1' && canReplaceCancelledOrders) {
      setReplacementMode(true); setReplacementPanels([]); setSaveError(null);
      return;
    }
    const reason = action === 'amend-part1' ? window.prompt('Enter the amendment reason:') : '';
    if (action === 'amend-part1' && !reason?.trim()) return;
    if (action === 'amend-part1' && approval.part3Status === 'Approved' && vnnReviewState !== 'unlocked') {
      const response = await fetch(`/api/reapproval/vnn/${negotiationId}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify({ action: 'requestUnlock', reason }) });
      const result = await response.json();
      alert(result.message || (response.ok ? 'Unlock request sent to approvers and admins.' : 'Could not request unlock.'));
      window.dispatchEvent(new Event('reapproval:refresh'));
      return;
    }
    if (action === 'lock-part1') {
      if (!window.confirm('Save and submit Parts 1 and 3 together for VNN approval? Both parts will be locked until an amendment is opened.')) return;
      await handleUpdate({ redirect: false, submit: true });
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/vehicle-negotiation/${negotiationId}/workflow`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action, reason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Workflow update failed.');
      if (action === 'amend-part1') {
        await fetchNegotiationData();
        alert('VNN amendment opened. Parts 1 and 3 are both editable. Submit them together for approval when ready.');
      } else {
        setWorkflow(data.data.workflow);
        alert('Parts 1 and 3 submitted together for VNN approval.');
      }
    } catch (error) {
      setSaveError(error.message);
      alert(`Error: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const submitCancelledReplacements = async () => {
    if (!canReplaceCancelledOrders || !replacementRows.length) return;
    setSaving(true); setSaveError(null);
    try {
      const response = await fetch(`/api/vehicle-negotiation/${negotiationId}/workflow`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ action: 'replace-cancelled-orders', replacementRows }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not replace cancelled orders.');
      setReplacementMode(false); setReplacementPanels([]);
      await fetchNegotiationData();
      window.dispatchEvent(new Event('reapproval:refresh'));
      alert('Cancelled orders replaced. The VNN is submitted for approval. Other orders and commercial terms were preserved.');
    } catch (error) { setSaveError(error.message); }
    finally { setSaving(false); }
  };

  // const handleUpdate = async ({ redirect = true, submit = false } = {}) => {
  //   const submitForApproval = submit || reapprovalState === 'unlocked';
  const handleUpdate = async ({ redirect = true, submit = false } = {}) => {
    const isPlacementSave = (isPart1Locked && isPart3Finalized) || (correctionOpen && !canEditVnn && canEditPlacement);
    const finalFix = parseVnnFixedRate(approval.finalFix);
    if (!isPlacementSave && finalFix === null) {
      setSaveError(INVALID_VNN_FIXED_RATE);
      return false;
    }
    if (!canEditVnn && !canEditPlacement) {
      alert('You do not have permission to edit this Vehicle Negotiation stage.');
      return false;
    }
    if (isPart1Locked && !canEditPart3 && !canEditPlacement) {
      alert('Parts 1 and 3 are locked. Use Amend to edit both parts. Vehicle placement opens after VNN approval.');
      return false;
    }
    if (!isPlacementSave && !header.branch) {
      alert("Please select a branch");
      return false;
    }

    if (!isPlacementSave && orders.length === 0) {
      alert("Please add at least one order");
      return false;
    }

    const hasInvalidOrders = orders.some(order => !order.plantCode);
    if (!isPlacementSave && hasInvalidOrders) {
      const invalidCount = orders.filter(order => !order.plantCode).length;
      alert(`Please select plant for all order rows. ${invalidCount} row(s) missing plant code.`);
      return false;
    }

    const placement = { vehicleNo: approval.vehicleNo, mobile: approval.mobile };
    const savingCorrectionPlacement = correctionOpen && canEditPlacement &&
      [approval.vehicleNo, approval.mobile, savedPlacement.vehicleNo, savedPlacement.mobile].some(value => String(value || '').trim());
    const placementError = (isPlacementSave || savingCorrectionPlacement) && vnnPlacementInputError(placement);
    if (placementError) {
      alert(placementError);
      return false;
    }

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error("No authentication token found. Please login again.");
      }

      const payload = {
        id: negotiationId,
        ...(submit ? { submitVnn: true } : {}),
        ...(savingCorrectionPlacement ? { placement } : {}),
        header: {
          ...header,
          customerName: selectedCustomer?.customerName || '',
          customerCode: selectedCustomer?.customerCode || '',
          contactPerson: selectedCustomer?.contactPersonName || '',
          customerId: selectedCustomer?._id || null
        },
        selectedOrderPanels: selectedOrderPanels.map(panel => ({
          _id: panel._id,
          orderPanelNo: panel.orderPanelNo,
          subCompanyId: panel.subCompanyId || header.subCompanyId || null,
          subCompanyName: panel.subCompanyName || header.subCompanyName || '',
          subCompanyCode: panel.subCompanyCode || header.subCompanyCode || ''
        })),
        orders: orders.map(order => ({
          _id: order._id,
          orderNo: order.orderNo,
          orderPanelId: order.orderPanelId,
          orderRowId: order.orderRowId || '',
          partyName: order.partyName,
          customerId: order.customerId || null,
          customerCode: order.customerCode,
          contactPerson: order.contactPerson,
          plantCode: order.plantCode || null,
          plantName: order.plantName,
          plantCodeValue: order.plantCodeValue,
          orderType: order.orderType,
          pinCode: order.pinCode,
          from: order.from || null,
          fromName: order.fromName,
          fromState: order.fromState || '',
          to: order.to || null,
          toName: order.toName,
          locationRemark: order.locationRemark || "",
          taluka: order.taluka,
          talukaName: order.talukaName,
          district: order.district,
          districtName: order.districtName,
          state: order.state,
          stateName: order.stateName,
          country: order.country,
          countryName: order.countryName,
          weight: num(order.weight),
          status: order.status,
          collectionCharges: num(order.collectionCharges) || 0,
          cancellationCharges: order.cancellationCharges || 'Nil',
          loadingCharges: order.loadingCharges || 'Nil',
          otherCharges: num(order.otherCharges) || 0,
          localStatus: order.localStatus || 'unknown',
          localStatusLabel: order.localStatusLabel || 'Unknown',
          subCompanyId: order.subCompanyId || header.subCompanyId || null,
          subCompanyName: order.subCompanyName || header.subCompanyName || '',
          subCompanyCode: order.subCompanyCode || header.subCompanyCode || ''
        })),
        totalWeight,
        negotiation: {
          maxRate: num(negotiation.maxRate),
          targetRate: num(negotiation.targetRate),
          purchaseType: negotiation.purchaseType,
          oldRatePercent: negotiation.oldRatePercent,
          remarks1: negotiation.remarks1,
        },
        vendors: vendors.map(vendor => ({
          _id: vendor._id,
          vendorName: vendor.vendorName,
          vendorCode: vendor.vendorCode || '',
          marketRate: num(vendor.marketRate),
          purchaseType: vendor.purchaseType || ''
        })),
        voiceUrl: voiceUrl || '',
        voiceFileInfo: voiceFileInfo,
        approval: {
          vendorName: approval.vendorName,
          vendorId: approval.vendorId,
          vendorCode: approval.vendorCode,
          vendorStatus: approval.vendorStatus,
          rateType: approval.rateType,
          finalPerMT: num(approval.finalPerMT),
          finalFix,
          vehicleNo: approval.vehicleNo,
          vehicleId: approval.vehicleId,
          vehicleData: approval.vehicleData,
          driverName: approval.driverName,
          drivingLicense: approval.drivingLicense,
          mobile: approval.mobile,
          purchaseType: resolvedPurchaseType,
          paymentTerms: approval.paymentTerms,
          advance: num(approval.advance),
          approvalStatus: approval.approvalStatus,
          commercialRemarks: approval.commercialRemarks,
          remarks: approval.remarks
        }
      };

      const endpoint = isPlacementSave
        ? `/api/vehicle-negotiation/${negotiationId}/placement`
        : isPart1Locked
          ? `/api/vehicle-negotiation/${negotiationId}/part3`
          : '/api/vehicle-negotiation';
      const res = await fetch(endpoint, {
        method: isPlacementSave || isPart1Locked ? 'PATCH' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(isPlacementSave ? {
          approval: { vehicleNo: approval.vehicleNo, mobile: approval.mobile }
        } : payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `Failed to update vehicle negotiation: ${res.status}`);
      }

      await fetchNegotiationData();
      setSaveSuccess(true);
      alert(`✅ ${submit ? 'Parts 1 and 3 submitted for VNN approval' : isPlacementSave ? 'Vehicle placement saved' : 'Vehicle negotiation updated'} successfully!\nVNN Number: ${header.vnnNo}`);
      // alert(`✅ ${isPlacementSave ? 'Vehicle placement saved' : submitForApproval ? 'Vehicle negotiation submitted for combined approval' : 'Vehicle negotiation updated'} successfully!\nVNN Number: ${header.vnnNo}`);

      if (redirect) {
        setTimeout(() => {
          router.push('/admin/vehicle-negotiation');
        }, 2000);
      }
      return true;

    } catch (error) {
      console.error('Error updating vehicle negotiation:', error);
      setSaveError(error.message || 'Failed to update vehicle negotiation');
      alert(`❌ Error: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const purchaseAmount = useMemo(() => {
    if (approval.rateType === "Per MT") {
      return num(approval.finalPerMT) * totalWeight;
    }
    return parseVnnFixedRate(approval.finalFix) ?? 0;
  }, [approval.rateType, approval.finalPerMT, approval.finalFix, totalWeight]);

  const reportRows = useMemo(() => {
    return orders.map((o) => ({
      _id: o._id,
      date: header.date,
      vnn: header.vnnNo,
      order: o.orderNo,
      partyName: o.partyName || "-",
      plantCode: o.plantCodeValue ? `${o.plantName || "-"} (${o.plantCodeValue})` : (o.plantName || "-"),
      orderType: o.orderType,
      pinCode: o.pinCode || "-",
      from: o.fromName || "-",
      to: o.toName || "-",
      taluka: o.talukaName || "-",
      district: o.districtName || "-",
      state: o.stateName || "-",
      country: o.countryName || "-",
      weight: o.weight,
      orderStatus: o.status,
      approval: approval.part3Status || "Pending",
    }));
  }, [orders, header.date, header.vnnNo, approval.part3Status]);

  const ordersColumns = [
    { key: "orderNo", label: "Order No" },
    { key: "partyName", label: "Party Name" },
    { key: "plantCode", label: "Plant Code *" },
    { key: "plantName", label: "Plant Name" },
    { key: "orderType", label: "Order Type" },
    { key: "pinCode", label: "Pin Code" },
    { key: "from", label: "From" },
    { key: "to", label: "To" },
    { key: "locationRemark", label: "Location Remark", readOnly: true },
    { key: "taluka", label: "Taluka" },
    { key: "district", label: "District" },
    { key: "state", label: "State" },
    { key: "localStatus", label: "Local/Not Local" },
    { key: "country", label: "Country" },
    { key: "weight", label: "Weight" },
    { key: "status", label: "VNN Row Status" },
    { key: "sourceOrderStatus", label: "Order Panel Status" },
    { key: "collectionCharges", label: "Collection Charges" },
    { key: "cancellationCharges", label: "Cancellation Charges" },
    { key: "loadingCharges", label: "Loading Charges" },
    { key: "otherCharges", label: "Other Charges" },
    { key: "subCompanyName", label: "Sub-Company" },
  ];

  const vendorColumns = [
    { key: "vendorName", label: "Supplier Name" },
    { key: "vendorCode", label: "Supplier Code" },
    { key: "purchaseType", label: "Purchase - Type", options: PURCHASE_TYPES },
    { key: "marketRate", label: "Market Rates", type: "number" },
  ];

  const billingColumns = [
    { key: "billingType", label: "Billing Type", options: BILLING_TYPES },
    { key: "loadingPoints", label: "No. of Loading Points", type: "number" },
    { key: "dropPoints", label: "No. of Droping Point", type: "number" },
  ];

  const OrdersTable = ({ rows, onChange, onRemove, readOnly = false }) => {
    const columns = ordersColumns;
    const isReadOnly = readOnly;

    return (
      <div className="w-full min-w-0 overflow-x-auto overflow-y-auto rounded-xl border border-yellow-300 max-h-[500px]">
        <TransactionKeyboardTable className="min-w-max w-full text-sm">
          <thead className="sticky top-0 bg-yellow-400 z-10">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center"
                  style={{ minWidth: col.key === "orderNo" ? "120px" : col.key === "partyName" ? "150px" : "120px" }}
                >
                  {col.label}
                </th>
              ))}
              <th className="border border-yellow-500 px-3 py-3 text-xs font-extrabold text-slate-900 text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.length > 0 ? (
              rows.map((row) => {
                return (
                  <tr key={row._id} className="hover:bg-yellow-50 even:bg-slate-50">
                    <td className="border border-yellow-300 px-2 py-2">
                      <div className="min-w-[120px] space-y-1">
                        <input
                          value={row.orderNo || ""}
                          onChange={(e) => onChange(row._id, 'orderNo', e.target.value)}
                          readOnly={isReadOnly}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                          placeholder="Order No"
                        />
                        {['Hold', 'On Hold', 'Partially on hold', 'Cancelled', 'Canceled'].includes(row.sourceOrderStatus) && (
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${row.sourceOrderStatus === 'Cancelled' || row.sourceOrderStatus === 'Canceled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-900'}`}>
                            Order {row.sourceOrderStatus === 'Hold' ? 'On Hold' : row.sourceOrderStatus}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.partyName || ""}
                        onChange={(e) => onChange(row._id, 'partyName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Party Name"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.plantCodeValue ? `${row.plantName || ''} (${row.plantCodeValue})` : (row.plantName || '')}
                        readOnly
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Plant Code"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.plantName || ""}
                        onChange={(e) => onChange(row._id, 'plantName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Plant Name"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <select
                        value={row.orderType || ""}
                        onChange={(e) => onChange(row._id, 'orderType', e.target.value)}
                        disabled={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                      >
                        <option value="">Select Order Type</option>
                        {ORDER_TYPES.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.pinCode || ""}
                        onChange={(e) => onChange(row._id, 'pinCode', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Pin Code"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.fromName || ""}
                        onChange={(e) => onChange(row._id, 'fromName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="From"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={destinationLabel(row, row.toName || "")}
                        onChange={(e) => onChange(row._id, 'toName', e.target.value)}
                        readOnly={(isReadOnly) || !!String(row.locationRemark || '').trim()}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="To"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2 text-slate-700">
                      <span>{row.locationRemark || "-"}</span>
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.talukaName || row.taluka || ""}
                        onChange={(e) => onChange(row._id, 'talukaName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Taluka"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.districtName || row.district || ""}
                        onChange={(e) => onChange(row._id, 'districtName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="District"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.stateName || row.state || ""}
                        onChange={(e) => onChange(row._id, 'stateName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="State"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2 text-center">
                      {row.fromState && row.stateName ? (
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${row.fromState.trim().toUpperCase() === row.stateName.trim().toUpperCase()
                          ? 'bg-green-100 text-green-800 border border-green-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                          }`}>
                          {row.fromState.trim().toUpperCase() === row.stateName.trim().toUpperCase() ? '✅ Local' : '❌ Not Local'}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.countryName || row.country || ""}
                        onChange={(e) => onChange(row._id, 'countryName', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Country"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        type="number"
                        value={row.weight || ""}
                        onChange={(e) => onChange(row._id, 'weight', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Weight"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <select
                        value={row.status || ""}
                        onChange={(e) => onChange(row._id, 'status', e.target.value)}
                        disabled={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                      >
                        <option value="">Select Status</option>
                        {STATUSES.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </td>
                    <td className="border border-yellow-300 px-2 py-2 text-center">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${row.sourceOrderStatus === 'Cancelled' ? 'bg-rose-100 text-rose-800' : row.sourceOrderStatus === 'Hold' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {row.sourceOrderStatus || 'Open'}
                      </span>
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        type="number"
                        value={row.collectionCharges || ""}
                        onChange={(e) => onChange(row._id, 'collectionCharges', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Collection Charges"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.cancellationCharges || ""}
                        onChange={(e) => onChange(row._id, 'cancellationCharges', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Cancellation Charges"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        value={row.loadingCharges || ""}
                        onChange={(e) => onChange(row._id, 'loadingCharges', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Loading Charges"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <input
                        type="number"
                        value={row.otherCharges || ""}
                        onChange={(e) => onChange(row._id, 'otherCharges', e.target.value)}
                        readOnly={isReadOnly}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        placeholder="Other Charges"
                      />
                    </td>
                    <td className="border border-yellow-300 px-2 py-2">
                      <div className="text-sm">
                        <span className="font-medium">{row.subCompanyName || '-'}</span>
                        {row.subCompanyCode && (
                          <span className="text-xs text-gray-500 ml-1">({row.subCompanyCode})</span>
                        )}
                      </div>
                    </td>
                    <td className="border border-yellow-300 px-2 py-2 text-center">
                      {!isReadOnly && (
                        <button
                          onClick={() => onRemove(row._id)}
                          className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition"
                        >
                          Remove
                        </button>
                      )}
                      {isReadOnly && (
                        <span className="text-xs text-slate-400">Read Only</span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className="border border-yellow-300 px-4 py-8 text-center text-slate-400">
                  No orders added. Select order panels above to add orders.
                </td>
              </tr>
            )}
          </tbody>
        </TransactionKeyboardTable>
      </div>
    );
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading vehicle negotiation...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TransactionFormKeyboardNavigation>
      <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-slate-50 to-white">
        <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
          <div className="mx-auto max-w-full px-4 py-3 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.push('/admin/vehicle-negotiation')}
                  className="text-yellow-600 hover:text-yellow-800 font-medium text-sm flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to List
                </button>
                <div className="text-lg font-extrabold text-slate-900">
                  Edit Vehicle Negotiation: {header.vnnNo}
                </div>
              </div>
              {saveSuccess && (
                <div className="text-sm text-green-600 font-medium mt-1">
                  ✅ Vehicle negotiation updated successfully! Redirecting to list...
                </div>
              )}
              {saveError && (
                <div className="text-sm text-red-600 font-medium mt-1">
                  ❌ {saveError}
                </div>
              )}
              <div className="text-xs text-blue-600 mt-1">
                {canReplaceCancelledOrders ? 'Replace cancelled order rows without an admin unlock. Other amendments still require the correction workflow.' : workflow.cancelledOrderReplacementOnly ? 'Cancelled-order replacements are awaiting review. Other VNN fields remain locked.' : 'ⓘ Edit Parts 1 and 3 together and submit one VNN approval. Amend reopens both parts. Vehicle placement opens after approval.'}
                {/* ⓘ Edit Part 1 and Commercial Part 3 together, then submit one VNN approval. Vehicle placement remains available after approval. */}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isPart1Locked && !isPart3Finalized ? <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2"><p className="text-sm font-semibold text-amber-800">{approval.part3Status==='Reject'?'Returned for correction':'Submitted for approval'}</p><p className="mt-0.5 text-xs text-amber-700">{approval.part3Status==='Reject'?'Use Amend VNN to correct and resubmit.':'Parts 1 & 3 are locked until review or amendment.'}</p></div> : <button
                onClick={handleUpdate}
                disabled={saving || replacementMode || (!canEditVnn && !canEditPlacement) || (isPart1Locked && !canEditPart3 && !canEditPlacement)}
                className={`rounded-xl px-5 py-2 text-sm font-bold text-white transition ${saving
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-yellow-600 hover:bg-yellow-700'
                  }`}
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating...
                  </span>
                ) : (isPart1Locked || !canEditVnn && canEditPlacement ? 'Save Vehicle Placement' : 'Save VNN')}
              </button>}
              {!isPart1Locked && canEditVnn ? (
                <button onClick={() => handleWorkflowAction('lock-part1')} disabled={saving} className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:bg-slate-400">
                  {correctionOpen ? 'Submit VNN for Reapproval' : 'Submit VNN for Approval'}
                </button>
              ) : (isPart1Locked && canEditVnn && (
                <button onClick={() => handleWorkflowAction('amend-part1')} disabled={saving || (workflow.cancelledOrderReplacementOnly && !retryingCancelledReplacement)} className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-bold text-white hover:bg-amber-700 disabled:bg-slate-400">
                  {canReplaceCancelledOrders ? 'Replace cancelled orders' : workflow.cancelledOrderReplacementOnly ? 'Awaiting replacement approval' : 'Amend VNN (Parts 1 & 3)'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto w-full min-w-0 max-w-full p-4 space-y-4">
          {replacementMode && canReplaceCancelledOrders && <Card title="Replace cancelled orders only">
            <p className="mb-3 text-sm text-slate-600">{cancelledRows.length} cancelled row(s) will be removed. Select open replacement orders from the same branch and company. Unaffected orders, rates, vendors and placement details stay unchanged.</p>
            <div className="mb-4 flex flex-wrap gap-2">{cancelledRows.map(row => <span key={row._id || `${row.orderNo}:${row.orderRowId}`} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">{row.orderNo} · {row.plantName || row.toName || 'Cancelled row'}</span>)}</div>
            <MultiSelectOrderPanelDropdown selectedPanels={replacementPanels} currentVnnId={negotiationId}
              placeholder="Select open replacement orders..."
              onSelect={(panel, removeId = null) => {
                if (removeId) { setReplacementPanels(items => items.filter(item => item._id !== removeId)); return; }
                if (panel) setReplacementPanels(items => items.some(item => item._id === panel._id) ? items : [...items, panel]);
              }} />
            <p className="mt-2 text-xs text-slate-500">{replacementRows.length} open replacement row(s) selected. Both VNN approvals will return to Pending when submitted.</p>
            {saveError && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{saveError}</p>}
            <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={saving || !replacementRows.length} onClick={submitCancelledReplacements} className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Submitting...' : 'Submit replacements for approval'}</button><button type="button" disabled={saving} onClick={() => { setReplacementMode(false); setReplacementPanels([]); setSaveError(null); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Cancel</button></div>
          </Card>}
          {/* PART 1: VEHICLE NEGOTIATION - PART 1 */}
          <Card title="Vehicle Negotiation - Panel - Part -1">
            <fieldset disabled={isPart1Locked || !canEditVnn} className="w-full min-w-0 disabled:opacity-70">
              <div className="grid grid-cols-12 gap-3 mb-4">
                <div className="col-span-12 md:col-span-3">
                  <label className="text-xs font-bold text-slate-600">Vehicle Negotiation No</label>
                  <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500">
                    {header.vnnNo || "Auto-generated on save"}
                  </div>
                </div>

                <div className="col-span-12 md:col-span-6">
                  <label className="text-xs font-bold text-slate-600">Select Order Panels (Multi-Select)</label>
                  <MultiSelectOrderPanelDropdown
                    selectedPanels={selectedOrderPanels}
                    onSelect={handleOrderPanelSelect}
                    currentVnnId={negotiationId}
                    placeholder="Search and select order panels..."
                  />
                  {selectedOrderPanels.length > 0 && (
                    <div className="text-xs text-slate-500 mt-1">
                      {selectedOrderPanels.length} order panel(s) selected • {orders.length} total order row(s)
                    </div>
                  )}
                </div>

                <div className="col-span-12 md:col-span-3">
                  <label className="text-xs font-bold text-slate-600">Branch *</label>
                  <SearchableDropdown
                    items={branches}
                    selectedId={header.branch}
                    onSelect={(branch) => setHeader(p => ({ ...p, branch: branch?._id || null, branchName: branch?.name || '', branchCode: branch?.code || '' }))}
                    placeholder="Search branch... *"
                    required={true}
                    displayField="name"
                    codeField="code"
                    readOnly={true}

                    disabled={true}
                  />
                </div>

                {/* Sub-Company Dropdown */}
                <div className="col-span-12 md:col-span-3">
                  <label className="text-xs font-bold text-slate-600">Sub-Company</label>
                  {selectedOrderPanels.length > 0 && selectedOrderPanels[0].subCompanyName ? (
                    <div className="mt-1 w-full rounded-xl border border-slate-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
                      {selectedOrderPanels[0].subCompanyName} ({selectedOrderPanels[0].subCompanyCode})
                      <span className="ml-2 text-xs text-gray-500">(Locked - {selectedOrderPanels.length} order(s))</span>
                    </div>
                  ) : header.subCompanyName ? (
                    <div className="mt-1 w-full rounded-xl border border-slate-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
                      {header.subCompanyName} ({header.subCompanyCode})
                      <span className="ml-2 text-xs text-gray-500">(Saved)</span>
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
                        setOrders(prevOrders =>
                          prevOrders.map(order => ({
                            ...order,
                            subCompanyId: subCompanyId,
                            subCompanyName: selected?.name || '',
                            subCompanyCode: selected?.code || ''
                          }))
                        );
                      }}
                      disabled={selectedOrderPanels.length > 0}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:bg-slate-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Select Sub-Company</option>
                      {subCompanies.map((sc) => (
                        <option key={sc._id} value={sc._id}>
                          {sc.name} ({sc.code})
                        </option>
                      ))}
                    </select>
                  )}
                  {selectedOrderPanels.length > 0 && selectedOrderPanels[0].subCompanyName && (
                    <div className="text-xs text-green-600 mt-1">
                      ✅ All orders from same sub-company: {selectedOrderPanels[0].subCompanyName}
                    </div>
                  )}
                </div>

                <Select col="col-span-12 md:col-span-3" label="Delivery" value={header.delivery} onChange={(v) => setHeader((p) => ({ ...p, delivery: v }))} options={["Urgent", "Normal", "Express", "Scheduled"]} readOnly={selectedOrderPanels.length > 0} />
                <Input type="date" col="col-span-12 md:col-span-3" label="Date" value={header.date} onChange={(v) => setHeader((p) => ({ ...p, date: v }))} readOnly={selectedOrderPanels.length > 0} />

                <div className="col-span-12 md:col-span-3 relative" data-keyboard-dropdown>
                  <label className="text-xs font-bold text-slate-600">Party Name</label>
                  <input
                    type="text"
                    value={selectedCustomer ? selectedCustomer.customerName : header.partyName}
                    onChange={(e) => handleCustomerSearch(e.target.value)}
                    onFocus={handleCustomerInputFocus}
                    onBlur={handleCustomerInputBlur}
                    readOnly={selectedOrderPanels.length > 0}
                    className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 ${selectedOrderPanels.length > 0 ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'}`}
                    placeholder="Search customer by name..."
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={showCustomerDropdown}
                    aria-haspopup="listbox"
                  />
                  {showCustomerDropdown && selectedOrderPanels.length === 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto" role="listbox">
                      {customerSearch.loading ? (
                        <div className="p-3 text-center text-sm text-slate-500">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500 mx-auto"></div>
                          <p className="mt-1">Loading customers...</p>
                        </div>
                      ) : filteredCustomers.length > 0 ? (
                        filteredCustomers.map((customer) => (
                          <div key={customer._id} data-keyboard-option role="option" onMouseDown={() => handleSelectCustomer(customer)} className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-b-0">
                            <div className="font-medium text-slate-800">{customer.customerName}</div>
                            <div className="text-xs text-slate-500 mt-1">Code: {customer.customerCode}</div>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-center text-sm text-slate-500">No customers found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* APPROVAL STATUS - PART 1 - READONLY */}
                <Select
                  col="col-span-12 md:col-span-3"
                  label="Approval Status (Part 1)"
                  value={approval.part1Status}
                  options={APPROVALS}
                  readOnly={true}
                />

                {/* APPROVAL REMARKS - PART 1 - READONLY */}
                <div className="col-span-12 md:col-span-3">
                  <label className="text-xs font-bold text-slate-600">Approval Remarks</label>
                  <textarea
                    value={approval.part1Remarks}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm outline-none cursor-not-allowed"
                    rows={1}
                    placeholder="Enter remarks..."
                    readOnly={true}
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="text-sm font-bold text-slate-700 mb-2">Billing Type / Charges</div>
                <BillingTypeTable header={header} setHeader={setHeader} billingColumns={billingColumns} selectedOrderPanels={selectedOrderPanels} orders={orders} />
              </div>

              {/* Orders Table */}
              <div>
                {affectedOrderStatuses.size > 0 && (
                  <div className="mb-4 grid w-full min-w-0 gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4" role="status">
                    <div className="min-w-0">
                      <div className="font-bold text-amber-900">Some orders linked to this VNN are on hold or cancelled</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {[...affectedOrderStatuses.entries()].map(([orderNo, counts]) => (
                          <span key={orderNo} className="inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-amber-200">
                            <span>{orderNo}</span>
                            {counts.cancelled > 0 && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-800">Cancelled{counts.cancelled > 1 ? ` · ${counts.cancelled} rows` : ''}</span>}
                            {counts.hold > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">On hold{counts.hold > 1 ? ` · ${counts.hold} rows` : ''}</span>}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-amber-800">{canReplaceCancelledOrders ? 'Use Replace cancelled orders at the top of this page. Only cancelled rows can be replaced without an admin unlock; all other terms remain locked.' : isPart1Locked ? 'Use Amend VNN at the top of this page to open the correction workflow. Approved records require an admin unlock for general changes.' : 'Remove the affected order and add an open replacement order before submitting for approval again.'}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm font-bold text-slate-700">
                    Orders (Part-1) - {selectedOrderPanels.length > 0 ? "Multi - Order" : "Single Order"} - {orders.length} row{orders.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <OrdersTable
                  rows={orders}
                  onChange={updateOrder}
                  onRemove={removeOrder}
                  readOnly={selectedOrderPanels.length > 0}
                />
              </div>

              <div className="flex justify-end mt-4">
                <div className="flex items-center gap-3 border border-yellow-300 px-6 py-3 bg-yellow-50 rounded-xl">
                  <div className="text-sm font-extrabold text-slate-900">Total Weight:</div>
                  <div className="text-xl font-extrabold text-emerald-700">{totalWeight}</div>
                </div>
              </div>

              {/* Suppliers / Market Rates Section - Added at bottom of Part 1 */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm font-bold text-slate-700">Suppliers / Market Rates</div>
                  <button
                    onClick={addVendor}
                    className="rounded-xl bg-yellow-600 px-4 py-2 text-sm font-bold text-white hover:bg-yellow-700"
                  >
                    + Add Supplier
                  </button>
                </div>
                <VendorsTable rows={vendors} onChange={updateVendor} onRemove={removeVendor} onAdd={addVendor} vendorColumns={vendorColumns} suppliers={supplierSearch?.suppliers || []} purchaseTypes={purchaseTypes} />
              </div>
            </fieldset>
          </Card>

          {/* Rate Target has moved to its dedicated workspace. */}
          {false && <Card title="Vehicle - Negotiation - Part - 2 (Rate-Target)">
            {!isPart1Approved && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
                ⚠️ Part 2 is locked. Please set Part 1 Approval Status to "Approved" to edit this section.
              </div>
            )}
            <div className="grid grid-cols-12 gap-3 mb-4">
              <Input
                col="col-span-12 md:col-span-3"
                label="Max Rate"
                value={negotiation.maxRate}
                onChange={(v) => setNegotiation((p) => ({ ...p, maxRate: v }))}
                readOnly={!isPart1Approved}
              />
              <Input
                col="col-span-12 md:col-span-3"
                label="Target Rate"
                value={negotiation.targetRate}
                onChange={(v) => setNegotiation((p) => ({ ...p, targetRate: v }))}
                readOnly={!isPart1Approved}
              />
              <Input
                col="col-span-12 md:col-span-3"
                label="Old Rate %"
                value={negotiation.oldRatePercent}
                onChange={(v) => setNegotiation((p) => ({ ...p, oldRatePercent: v }))}
                readOnly={!isPart1Approved}
              />

              {/* APPROVAL STATUS - PART 2 - READONLY */}
              <Select
                col="col-span-12 md:col-span-3"
                label="Approval Status (Part 2)"
                value={approval.approvalStatus}
                options={APPROVALS}
                readOnly={true}
              />
            </div>

            {/* APPROVAL REMARKS - PART 2 - READONLY */}
            <div className="grid grid-cols-12 gap-3 mb-4">
              <div className="col-span-12 md:col-span-6">
                <label className="text-xs font-bold text-slate-600">Approval Remarks</label>
                <textarea
                  value={approval.remarks}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm outline-none cursor-not-allowed"
                  rows={1}
                  placeholder="Enter remarks..."
                  readOnly={true}
                />
              </div>
            </div>

            {/* Remarks & Voice Note */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-7">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="text-sm font-extrabold text-slate-900 mb-3">Remarks</div>
                  <textarea
                    value={negotiation.remarks1}
                    onChange={(e) => setNegotiation((p) => ({ ...p, remarks1: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none cursor-not-allowed"
                    rows={2}
                    placeholder="Enter remarks..."
                    readOnly={true}
                  />
                </div>
              </div>
              <div className="col-span-12 md:col-span-5">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="text-sm font-extrabold text-slate-900 mb-3">Voice Note</div>
                  <input type="file" accept="audio/*" onChange={handleVoiceUpload} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200" />
                  {voiceUrl && (
                    <div className="mt-3">
                      <audio ref={audioRef} src={voiceUrl} controls className="w-full" />
                      {voiceFileInfo?.filePath && process.env.NODE_ENV === 'development' && (
                        <div className="mt-2 text-xs text-slate-500">File: {voiceFileInfo.originalName}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>}

          {/* PART 3: VNN commercial details; approved together with Part 1 */}
          <Card title="Vehicle Negotiation - Panel - Part -3">
            <div className="mb-4"><label className="text-xs font-bold text-slate-600">Part 3 Remarks</label><textarea value={approval.commercialRemarks || ''} onChange={event=>setApproval(previous=>({...previous,commercialRemarks:event.target.value}))} readOnly={!canEditPart3} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm read-only:bg-slate-50" /></div>
            {!canEditPart3 && !canEditPlacement && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
                {isPart3Finalized
                  ? 'Vehicle placement requires Vehicle Negotiation Placement edit permission.'
                  : 'Parts 1 and 3 are locked together. Use Amend to edit both, then submit one VNN approval.'}
              </div>
            )}
            <div className="grid grid-cols-12 gap-3 mb-4">
              <div className="col-span-12 md:col-span-4">
                <label className="text-xs font-bold text-slate-600">Supplier Name</label>
                <SupplierSearchDropdown
                  value={selectedSupplier ? `${selectedSupplier.supplierName} · PAN: ${selectedSupplier.pan || 'Not provided'}` : approval.vendorName}
                  onSelect={handleSupplierSelect}
                  placeholder="Search supplier..."
                  readOnly={!canEditPart3}
                />
              </div>
              <Select
                col="col-span-12 md:col-span-4"
                label="Supplier (Status)"
                value={approval.vendorStatus}
                onChange={(v) => setApproval((p) => ({ ...p, vendorStatus: v }))}
                options={VENDOR_STATUS}
                readOnly={!canEditPart3}
              />
              <Select
                col="col-span-12 md:col-span-4"
                label="Rate - Type"
                value={approval.rateType}
                onChange={(v) => {
                  setApproval((p) => ({ ...p, rateType: v }));
                  if (v === "Per MT") {
                    setApproval((p) => ({ ...p, finalFix: "" }));
                  } else if (v === "Fixed") {
                    setApproval((p) => ({ ...p, finalPerMT: "" }));
                  }
                }}
                options={RATE_TYPES}
                readOnly={!canEditPart3}
              />
            </div>

            <div className="grid grid-cols-12 gap-3 mb-4">
              <Input
                col="col-span-12 md:col-span-4"
                label="Final - Per MT (A)"
                value={approval.finalPerMT}
                onChange={(v) => setApproval((p) => ({ ...p, finalPerMT: v }))}
                disabled={approval.rateType === "Fixed"}
                readOnly={!canEditPart3}
              />
              <div className="col-span-12 md:col-span-4 mt-2">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-600">Weight (B)</label>
                  <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-slate-900">{totalWeight}</div>
                </div>
              </div>
              <div className="col-span-12 md:col-span-4 mt-2">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-600">{approval.rateType === "Fixed" ? "Purchase Amount (Fixed)" : "Purchase Amount (A x B)"}</label>
                  <div className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold text-emerald-700">{purchaseAmount}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-3 mb-4">
              <Input
                col="col-span-12 md:col-span-4"
                label="Final - Fix"
                value={approval.finalFix}
                onChange={(v) => setApproval((p) => ({ ...p, finalFix: v }))}
                disabled={approval.rateType === "Per MT"}
                readOnly={!canEditPart3}
              />
              <Select
                col="col-span-12 md:col-span-4"
                label="Payment - Terms"
                value={approval.paymentTerms}
                onChange={(v) => setApproval((p) => ({ ...p, paymentTerms: v }))}
                options={[...new Set([...(paymentTerms.length > 0 ? paymentTerms : PAYMENT_TERMS), LPT_1000_BALANCE_ONLY, "Custom / Manual"])]}
                readOnly={!canEditPart3}
              />
              {approval.paymentTerms === "Custom / Manual" && (
                <Input
                  col="col-span-12 md:col-span-4"
                  label="Manual Advance (₹)"
                  value={approval.advance}
                  onChange={(v) => setApproval((p) => ({ ...p, advance: v }))}
                  type="number"
                  readOnly={!canEditPart3}
                  disabled={!canEditPart3}
                />
              )}
            </div>

            <div className="grid grid-cols-12 gap-3 mb-4">
              <div className="col-span-12 md:col-span-4">
                <label className="text-xs font-bold text-slate-600">Vehicle Number</label>
                <input
                  type="text"
                  value={approval.vehicleNo || ""}
                  onChange={(e) => setApproval((p) => ({ ...p, vehicleNo: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  placeholder="Enter vehicle number..."
                  readOnly={!canEditPlacement}
                  disabled={!canEditPlacement}
                />
              </div>
              {/* <Input
                col="col-span-12 md:col-span-4"
                label="Driver Name"
                value={approval.driverName || ""}
                onChange={(v) => setApproval((p) => ({ ...p, driverName: v }))}
                readOnly={!canEditPlacement}
                disabled={!canEditPlacement}
              /> */}
              {/* <Input
                col="col-span-12 md:col-span-4"
                label="Driving Licence Number"
                value={approval.drivingLicense || ""}
                onChange={(v) => setApproval((p) => ({ ...p, drivingLicense: v.toUpperCase() }))}
                readOnly={!canEditPlacement}
                disabled={!canEditPlacement}
              /> */}
              <Input
                col="col-span-12 md:col-span-4"
                label="Mobile (10 digits)"
                value={approval.mobile}
                onChange={(v) => setApproval((p) => ({ ...p, mobile: v.replace(/\D/g, "").slice(0, 10) }))}
                maxLength={10}
                inputMode="numeric"
                readOnly={!canEditPlacement}
                disabled={!canEditPlacement}
              />
            </div>

            <div className="grid grid-cols-12 gap-3 mb-4">
              <Input
                col="col-span-12 md:col-span-4"
                label="Purchase - Type"
                value={resolvedPurchaseType || (!canEditPart3 ? approval.purchaseType : "")}
                readOnly={true}
              />
            </div>
          </Card>

        </div>
      </div>
    </TransactionFormKeyboardNavigation>
  );
}
