// // "use client";

// // import { useState, useEffect } from "react";
// // import { useRouter } from "next/navigation";
// // import Link from "next/link";

// // export default function LoadingPanelList() {
// //   const router = useRouter();
// //   const [panels, setPanels] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);
// //   const [deleteLoading, setDeleteLoading] = useState(null);
// //   const [stats, setStats] = useState({
// //     totalRecords: 0,
// //     totalWeight: 0,
// //     vbpCompleted: 0,
// //     vftCompleted: 0,
// //     votCompleted: 0,
// //     vlCompleted: 0,
// //     underLoading: 0,
// //     cancelled: 0
// //   });
// //   const [filters, setFilters] = useState({
// //     search: "",
// //     fromDate: "",
// //     toDate: ""
// //   });

// //   useEffect(() => {
// //     fetchPanels();
// //   }, []);

// //   const fetchPanels = async () => {
// //     setLoading(true);
// //     try {
// //       const token = localStorage.getItem('token');

// //       const params = new URLSearchParams({ format: 'table' });
// //       if (filters.search) params.append('search', filters.search);
// //       if (filters.fromDate) params.append('fromDate', filters.fromDate);
// //       if (filters.toDate) params.append('toDate', filters.toDate);

// //       const res = await fetch(`/api/loading-panel?${params.toString()}`, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       const data = await res.json();

// //       if (data.success) {
// //         setPanels(data.data || []);
// //         if (data.stats) {
// //           setStats(data.stats);
// //         }
// //       } else {
// //         setError(data.message || 'Failed to fetch loading panels');
// //       }
// //     } catch (err) {
// //       console.error('Error fetching loading panels:', err);
// //       setError('Failed to load loading panels');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleFilterChange = (key, value) => {
// //     setFilters(prev => ({ ...prev, [key]: value }));
// //   };

// //   const applyFilters = () => {
// //     fetchPanels();
// //   };

// //   const clearFilters = () => {
// //     setFilters({
// //       search: "",
// //       fromDate: "",
// //       toDate: ""
// //     });
// //     setTimeout(() => fetchPanels(), 100);
// //   };

// //   const handleDelete = async (panelId, vehicleArrivalNo) => {
// //     if (!confirm(`Are you sure you want to delete Loading Panel ${vehicleArrivalNo}?`)) {
// //       return;
// //     }

// //     setDeleteLoading(panelId);
// //     try {
// //       const token = localStorage.getItem('token');
// //       const res = await fetch(`/api/loading-panel?id=${panelId}`, {
// //         method: 'DELETE',
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       const data = await res.json();

// //       if (data.success) {
// //         setPanels(panels.filter(item => item._id !== panelId));
// //         alert('✅ Loading Panel deleted successfully!');
// //       } else {
// //         alert(data.message || 'Failed to delete loading panel');
// //       }
// //     } catch (err) {
// //       console.error('Error deleting loading panel:', err);
// //       alert(`❌ Error: ${err.message}`);
// //     } finally {
// //       setDeleteLoading(null);
// //     }
// //   };

// //   const handleEdit = (panelId) => {
// //     router.push(`/admin/Loading-Info/${panelId}`);  
// //   };

// //   const handleApprove = (panelId) => {
// //     router.push(`/admin/Loading-Info/approve/${panelId}`);
// //   };

// //   const handleCreateNew = () => {
// //     router.push('/admin/Loading-Info/create');
// //   };

// //   const getStatusColor = (status) => {
// //     switch(status) {
// //       case 'Approved': return 'bg-green-100 text-green-800';
// //       case 'Rejected': return 'bg-red-100 text-red-800';
// //       case 'Completed': return 'bg-blue-100 text-blue-800';
// //       default: return 'bg-yellow-100 text-yellow-800';
// //     }
// //   };

// //   if (loading) {
// //     return (
// //       <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white p-6">
// //         <div className="flex items-center justify-center h-64">
// //           <div className="text-center">
// //             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
// //             <p className="mt-4 text-slate-600">Loading loading panels...</p>
// //           </div>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
// //       {/* Top Bar */}
// //       <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
// //         <div className="mx-auto max-w-full px-6 py-4 flex items-center justify-between">
// //           <div>
// //             <h1 className="text-2xl font-extrabold text-slate-900">
// //               Loading Panel Management
// //             </h1>
// //             <p className="text-sm text-slate-600 mt-1">
// //               Manage all vehicle loading entries in one place
// //             </p>
// //           </div>

// //           <button
// //             onClick={handleCreateNew}
// //             className="rounded-xl bg-yellow-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-yellow-700 transition flex items-center gap-2"
// //           >
// //             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
// //             </svg>
// //             Create New Loading Entry
// //           </button>
// //         </div>
// //       </div>

// //       {/* Main Content */}
// //       <div className="mx-auto max-w-full p-6">
// //         {error && (
// //           <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700">
// //             {error}
// //           </div>
// //         )}

// //         {/* Filters */}
// //         <div className="mb-6 bg-white rounded-xl border border-slate-200 p-4">
// //           <h2 className="text-sm font-bold text-slate-700 mb-3">Filter Loading Entries</h2>
// //           <div className="grid grid-cols-12 gap-3">
// //             <div className="col-span-12 md:col-span-4">
// //               <input
// //                 type="text"
// //                 placeholder="Search by Vehicle No, Driver, Arrival No..."
// //                 value={filters.search}
// //                 onChange={(e) => handleFilterChange('search', e.target.value)}
// //                 className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
// //               />
// //             </div>
// //             <div className="col-span-12 md:col-span-3">
// //               <input
// //                 type="date"
// //                 value={filters.fromDate}
// //                 onChange={(e) => handleFilterChange('fromDate', e.target.value)}
// //                 className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
// //                 placeholder="From Date"
// //               />
// //             </div>
// //             <div className="col-span-12 md:col-span-3">
// //               <input
// //                 type="date"
// //                 value={filters.toDate}
// //                 onChange={(e) => handleFilterChange('toDate', e.target.value)}
// //                 className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
// //                 placeholder="To Date"
// //               />
// //             </div>
// //             <div className="col-span-12 md:col-span-2 flex gap-2">
// //               <button
// //                 onClick={applyFilters}
// //                 className="flex-1 rounded-xl bg-yellow-600 px-4 py-2 text-sm font-bold text-white hover:bg-yellow-700 transition"
// //               >
// //                 Filter
// //               </button>
// //               <button
// //                 onClick={clearFilters}
// //                 className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 transition"
// //                 title="Clear Filters"
// //               >
// //                 ✕
// //               </button>
// //             </div>
// //           </div>
// //         </div>

// //         {/* Loading Panels Table */}
// //         <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
// //           <div className="overflow-x-auto">
// //             <table className="w-full text-sm">
// //               <thead className="bg-yellow-400 border-b border-yellow-500">
// //                 <tr>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">S.No</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Date</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Arrival No</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Branch</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Vehicle No</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Driver</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Weight</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VBP</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VFT</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VOT</th>
// //                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VL</th>
// //                   <th className="px-4 py-3 text-center text-xs font-extrabold text-slate-900 uppercase tracking-wider">Actions</th>
// //                 </tr>
// //               </thead>
// //               <tbody className="divide-y divide-slate-200">
// //                 {panels.length > 0 ? (
// //                   panels.map((item, index) => (
// //                     <tr key={item._id} className="hover:bg-yellow-50 transition">
// //                       <td className="px-4 py-3 text-slate-600">{index + 1}</td>
// //                       <td className="px-4 py-3 text-slate-600">{item.date}</td>
// //                       <td className="px-4 py-3 font-medium text-slate-900">{item.vehicleArrivalNo}</td>
// //                       <td className="px-4 py-3">
// //                         <div className="font-medium text-slate-800">{item.branch}</div>
// //                       </td>
// //                       <td className="px-4 py-3 font-medium">{item.vehicleNo}</td>
// //                       <td className="px-4 py-3">
// //                         <div>
// //                           <div className="text-sm text-slate-800">{item.supervisorName}</div>
// //                           <div className="text-xs text-slate-500">{item.driverNo}</div>
// //                         </div>
// //                       </td>
// //                       <td className="px-4 py-3 font-medium">{item.totalWeight} kg</td>
// //                       <td className="px-4 py-3">
// //                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vbpApproval)}`}>
// //                           {item.vbpApproval || 'Pending'}
// //                         </span>
// //                       </td>
// //                       <td className="px-4 py-3">
// //                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vftApproval)}`}>
// //                           {item.vftApproval || 'Pending'}
// //                         </span>
// //                       </td>
// //                       <td className="px-4 py-3">
// //                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.votApproval)}`}>
// //                           {item.votApproval || 'Pending'}
// //                         </span>
// //                       </td>
// //                       <td className="px-4 py-3">
// //                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vlApproval)}`}>
// //                           {item.vlApproval || 'Pending'}
// //                         </span>
// //                       </td>
// //                       <td className="px-4 py-3">
// //                         <div className="flex items-center justify-center gap-2">
// //                           {/* Edit Button */}
// //                           <button
// //                             onClick={() => handleEdit(item._id)}
// //                             className="p-2 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition"
// //                             title="Edit Loading Panel"
// //                           >
// //                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
// //                             </svg>
// //                           </button>

// //                           {/* Approve Button */}
// //                           <button
// //                             onClick={() => handleApprove(item._id)}
// //                             className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
// //                             title="Approve/Review Loading Panel"
// //                           >
// //                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
// //                             </svg>
// //                           </button>

// //                           {/* Delete Button */}
// //                           <button
// //                             onClick={() => handleDelete(item._id, item.vehicleArrivalNo)}
// //                             disabled={deleteLoading === item._id}
// //                             className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50"
// //                             title="Delete Loading Panel"
// //                           >
// //                             {deleteLoading === item._id ? (
// //                               <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-700"></div>
// //                             ) : (
// //                               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
// //                               </svg>
// //                             )}
// //                           </button>
// //                         </div>
// //                       </td>
// //                     </tr>
// //                   ))
// //                 ) : (
// //                   <tr>
// //                     <td colSpan="12" className="px-4 py-12 text-center text-slate-500">
// //                       <div className="flex flex-col items-center">
// //                         <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0v8m0-8l-8 8-4-4-6 6" />
// //                         </svg>
// //                         <p className="text-lg font-medium mb-2">No loading entries found</p>
// //                         <p className="text-sm mb-4">Get started by creating your first loading entry</p>
// //                         <button
// //                           onClick={handleCreateNew}
// //                           className="px-4 py-2 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 transition text-sm font-bold"
// //                         >
// //                           Create New Loading Entry
// //                         </button>
// //                       </div>
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>

// //           {/* Table Footer */}
// //           {panels.length > 0 && (
// //             <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-sm text-slate-600">
// //               Total {panels.length} loading entr{panels.length !== 1 ? 'ies' : 'y'} found
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// "use client";

// import { useState, useEffect, useCallback } from "react";
// import { useRouter } from "next/navigation";
// import { usePermission } from "../hooks/usePermission";
// import Link from "next/link";

// export default function LoadingPanelList() {
//   const router = useRouter();
//   const { canView, canCreate, canEdit, canDelete, canApprove, loading: permissionLoading } = usePermission();
//   const [panels, setPanels] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [deleteLoading, setDeleteLoading] = useState(null);
//   const [stats, setStats] = useState({
//     totalRecords: 0,
//     totalWeight: 0,
//     vbpCompleted: 0,
//     vftCompleted: 0,
//     votCompleted: 0,
//     vlCompleted: 0,
//     underLoading: 0,
//     cancelled: 0
//   });
//   const [filters, setFilters] = useState({
//     search: "",
//     fromDate: "",
//     toDate: ""
//   });

//   const MODULE_NAME = 'Loading Info';

//   // Fetch panels - wrapped in useCallback to prevent infinite re-renders
//   const fetchPanels = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = localStorage.getItem('token');

//       const params = new URLSearchParams({ format: 'table' });
//       if (filters.search) params.append('search', filters.search);
//       if (filters.fromDate) params.append('fromDate', filters.fromDate);
//       if (filters.toDate) params.append('toDate', filters.toDate);

//       const res = await fetch(`/api/loading-panel?${params.toString()}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       const data = await res.json();

//       if (data.success) {
//         setPanels(data.data || []);
//         if (data.stats) {
//           setStats(data.stats);
//         }
//       } else {
//         setError(data.message || 'Failed to fetch loading panels');
//       }
//     } catch (err) {
//       console.error('Error fetching loading panels:', err);
//       setError('Failed to load loading panels');
//     } finally {
//       setLoading(false);
//     }
//   }, [filters]);

//   // Only fetch when permissions are loaded and user has view permission
//   useEffect(() => {
//     if (!permissionLoading) {
//       if (canView(MODULE_NAME)) {
//         fetchPanels();
//       } else {
//         setLoading(false);
//       }
//     }
//   }, [permissionLoading, canView, fetchPanels]);

//   const handleFilterChange = (key, value) => {
//     setFilters(prev => ({ ...prev, [key]: value }));
//   };

//   const applyFilters = () => {
//     fetchPanels();
//   };

//   const clearFilters = () => {
//     setFilters({
//       search: "",
//       fromDate: "",
//       toDate: ""
//     });
//     setTimeout(() => fetchPanels(), 100);
//   };

//   const handleDelete = async (panelId, vehicleArrivalNo) => {
//     if (!canDelete(MODULE_NAME)) {
//       alert('You don\'t have permission to delete loading panels');
//       return;
//     }

//     if (!confirm(`Are you sure you want to delete Loading Panel ${vehicleArrivalNo}?`)) {
//       return;
//     }

//     setDeleteLoading(panelId);
//     try {
//       const token = localStorage.getItem('token');
//       const res = await fetch(`/api/loading-panel?id=${panelId}`, {
//         method: 'DELETE',
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       const data = await res.json();

//       if (data.success) {
//         setPanels(prev => prev.filter(item => item._id !== panelId));
//         alert('✅ Loading Panel deleted successfully!');
//       } else {
//         alert(data.message || 'Failed to delete loading panel');
//       }
//     } catch (err) {
//       console.error('Error deleting loading panel:', err);
//       alert(`❌ Error: ${err.message}`);
//     } finally {
//       setDeleteLoading(null);
//     }
//   };

//   const handleEdit = (panelId) => {
//     if (!canEdit(MODULE_NAME)) {
//       alert('You don\'t have permission to edit loading panels');
//       return;
//     }
//     router.push(`/admin/Loading-Info/${panelId}`);
//   };

//   const handleApprove = (panelId) => {
//     if (!canApprove(MODULE_NAME)) {
//       alert('You don\'t have permission to approve loading panels');
//       return;
//     }
//     router.push(`/admin/Loading-Info/approve/${panelId}`);
//   };

//   const handleCreateNew = () => {
//     if (!canCreate(MODULE_NAME)) {
//       alert('You don\'t have permission to create loading panels');
//       return;
//     }
//     router.push('/admin/Loading-Info/create');
//   };

//   const getStatusColor = (status) => {
//     switch(status) {
//       case 'Approved': return 'bg-green-100 text-green-800';
//       case 'Rejected': return 'bg-red-100 text-red-800';
//       case 'Completed': return 'bg-blue-100 text-blue-800';
//       default: return 'bg-yellow-100 text-yellow-800';
//     }
//   };

//   // Show loading while permissions are being loaded
//   if (permissionLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
//           <p className="mt-4 text-slate-600">Loading permissions...</p>
//         </div>
//       </div>
//     );
//   }

//   // If user doesn't have view permission, show access denied
//   if (!canView(MODULE_NAME)) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg">
//           <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//             <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
//                 d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
//             </svg>
//           </div>
//           <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
//           <p className="text-gray-600 mb-6">
//             You don't have permission to access Loading Info.
//             Please contact your administrator.
//           </p>
//           <Link
//             href="/admin"
//             className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
//           >
//             Return to Dashboard
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
//       {/* Top Bar */}
//       <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
//         <div className="mx-auto max-w-full px-6 py-4 flex flex-wrap items-center justify-between gap-4">
//           <div>
//             <h1 className="text-2xl font-extrabold text-slate-900">
//               Loading Panel Management
//             </h1>
//             <p className="text-sm text-slate-600 mt-1">
//               Manage all vehicle loading entries in one place
//             </p>
//           </div>

//           {canCreate(MODULE_NAME) && (
//             <button
//               onClick={handleCreateNew}
//               className="rounded-xl bg-yellow-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-yellow-700 transition flex items-center gap-2"
//             >
//               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
//               </svg>
//               Create New Loading Entry
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="mx-auto max-w-full p-6">
//         {error && (
//           <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700">
//             {error}
//           </div>
//         )}

//         {/* Filters */}
//         <div className="mb-6 bg-white rounded-xl border border-slate-200 p-4">
//           <h2 className="text-sm font-bold text-slate-700 mb-3">Filter Loading Entries</h2>
//           <div className="grid grid-cols-12 gap-3">
//             <div className="col-span-12 md:col-span-4">
//               <input
//                 type="text"
//                 placeholder="Search by Vehicle No, Driver, Arrival No..."
//                 value={filters.search}
//                 onChange={(e) => handleFilterChange('search', e.target.value)}
//                 className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
//               />
//             </div>
//             <div className="col-span-12 md:col-span-3">
//               <input
//                 type="date"
//                 value={filters.fromDate}
//                 onChange={(e) => handleFilterChange('fromDate', e.target.value)}
//                 className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
//                 placeholder="From Date"
//               />
//             </div>
//             <div className="col-span-12 md:col-span-3">
//               <input
//                 type="date"
//                 value={filters.toDate}
//                 onChange={(e) => handleFilterChange('toDate', e.target.value)}
//                 className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
//                 placeholder="To Date"
//               />
//             </div>
//             <div className="col-span-12 md:col-span-2 flex gap-2">
//               <button
//                 onClick={applyFilters}
//                 className="flex-1 rounded-xl bg-yellow-600 px-4 py-2 text-sm font-bold text-white hover:bg-yellow-700 transition"
//               >
//                 Filter
//               </button>
//               <button
//                 onClick={clearFilters}
//                 className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 transition"
//                 title="Clear Filters"
//               >
//                 ✕
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Loading Panels Table */}
//         <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead className="bg-yellow-400 border-b border-yellow-500">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">S.No</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Date</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Arrival No</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Branch</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Vehicle No</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Driver</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Weight</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VBP</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VFT</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VOT</th>
//                   <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VL</th>
//                   <th className="px-4 py-3 text-center text-xs font-extrabold text-slate-900 uppercase tracking-wider">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-200">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="12" className="px-4 py-12 text-center">
//                       <div className="flex items-center justify-center">
//                         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : panels.length > 0 ? (
//                   panels.map((item, index) => (
//                     <tr key={item._id} className="hover:bg-yellow-50 transition">
//                       <td className="px-4 py-3 text-slate-600">{index + 1}</td>
//                       <td className="px-4 py-3 text-slate-600">{item.date}</td>
//                       <td className="px-4 py-3 font-medium text-slate-900">{item.vehicleArrivalNo}</td>
//                       <td className="px-4 py-3">
//                         <div className="font-medium text-slate-800">{item.branch}</div>
//                       </td>
//                       <td className="px-4 py-3 font-medium">{item.vehicleNo}</td>
//                       <td className="px-4 py-3">
//                         <div>
//                           <div className="text-sm text-slate-800">{item.supervisorName}</div>
//                           <div className="text-xs text-slate-500">{item.driverNo}</div>
//                         </div>
//                       </td>
//                       <td className="px-4 py-3 font-medium">{item.totalWeight} kg</td>
//                       <td className="px-4 py-3">
//                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vbpApproval)}`}>
//                           {item.vbpApproval || 'Pending'}
//                         </span>
//                       </td>
//                       <td className="px-4 py-3">
//                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vftApproval)}`}>
//                           {item.vftApproval || 'Pending'}
//                         </span>
//                       </td>
//                       <td className="px-4 py-3">
//                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.votApproval)}`}>
//                           {item.votApproval || 'Pending'}
//                         </span>
//                       </td>
//                       <td className="px-4 py-3">
//                         <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vlApproval)}`}>
//                           {item.vlApproval || 'Pending'}
//                         </span>
//                       </td>
//                       <td className="px-4 py-3">
//                         <div className="flex items-center justify-center gap-2 flex-wrap">
//                           {/* Edit Button - Only shown if user has edit permission */}
//                           {canEdit(MODULE_NAME) && (
//                             <button
//                               onClick={() => handleEdit(item._id)}
//                               className="p-2 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition"
//                               title="Edit Loading Panel"
//                             >
//                               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                               </svg>
//                             </button>
//                           )}

//                           {/* Approve Button - Only shown if user has approve permission */}
//                           {canApprove(MODULE_NAME) && (
//                             <button
//                               onClick={() => handleApprove(item._id)}
//                               className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
//                               title="Approve/Review Loading Panel"
//                             >
//                               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                               </svg>
//                             </button>
//                           )}

//                           {/* Delete Button - Only shown if user has delete permission */}
//                           {canDelete(MODULE_NAME) && (
//                             <button
//                               onClick={() => handleDelete(item._id, item.vehicleArrivalNo)}
//                               disabled={deleteLoading === item._id}
//                               className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50"
//                               title="Delete Loading Panel"
//                             >
//                               {deleteLoading === item._id ? (
//                                 <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-700"></div>
//                               ) : (
//                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                                 </svg>
//                               )}
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan="12" className="px-4 py-12 text-center text-slate-500">
//                       <div className="flex flex-col items-center">
//                         <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0v8m0-8l-8 8-4-4-6 6" />
//                         </svg>
//                         <p className="text-lg font-medium mb-2">No loading entries found</p>
//                         <p className="text-sm mb-4">Get started by creating your first loading entry</p>
//                         {canCreate(MODULE_NAME) && (
//                           <button
//                             onClick={handleCreateNew}
//                             className="px-4 py-2 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 transition text-sm font-bold"
//                           >
//                             Create New Loading Entry
//                           </button>
//                         )}
//                       </div>
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* Table Footer */}
//           {panels.length > 0 && (
//             <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-sm text-slate-600">
//               Total {panels.length} loading entr{panels.length !== 1 ? 'ies' : 'y'} found
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import DeletedRecordRows from "@/components/DeletedRecordRows";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { usePermission } from "../hooks/usePermission";
import Link from "next/link";
import PendingToCreateChip from "@/components/PendingToCreateChip";
import PendingToCreateTable from "@/components/PendingToCreateTable";
import OrderRowStatusActions from "@/components/OrderRowStatusActions";

const isCancelledLoadingPanel = (item) => item.panelStatus === 'Cancelled' ||
  (item.linkedOrderRows?.length > 0 && item.linkedOrderRows.every((row) => row.status === 'Cancelled'));

export default function LoadingPanelList() {
  const router = useRouter();
  const { canView, canCreate, canEdit, canDelete, canApprove, loading: permissionLoading } = usePermission();
  const [panels, setPanels] = useState([]);
  const [pendingVnns, setPendingVnns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [approveLoading, setApproveLoading] = useState(null);
  const [stats, setStats] = useState({
    totalRecords: 0,
    totalWeight: 0,
    vbpCompleted: 0,
    vftCompleted: 0,
    votCompleted: 0,
    vlCompleted: 0,
    underLoading: 0,
    cancelled: 0
  });
  const [filters, setFilters] = useState({
    search: "",
    fromDate: "",
    toDate: "",
    status: ""
  });

  const MODULE_NAME = 'Loading Info';
  const showDeleted = filters.status === 'Deleted';
  const canManageOrderRows = canCreate('Order Panel') || canEdit('Order Panel') || canApprove('Order Panel');

  // Fetch panels - wrapped in useCallback to prevent infinite re-renders
  const fetchPanels = useCallback(async () => {
    if (filters.status === 'Deleted') {
      setPanels([]);
      setLoading(false);
      setError(null);
      window.dispatchEvent(new CustomEvent('logistics:deleted-refresh'));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');

      const params = new URLSearchParams({ format: 'table' });
      if (filters.search) params.append('search', filters.search);
      if (filters.fromDate) params.append('fromDate', filters.fromDate);
      if (filters.toDate) params.append('toDate', filters.toDate);

      if (filters.status === 'Pending to Create') {
        const pendingParams = new URLSearchParams({ lookup: 'pendingList' });
        const pendingRes = await fetch(`/api/loading-panel/reference-data?${pendingParams.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const pendingData = await pendingRes.json();
        if (pendingData.success) {
          const matches = (pendingData.data?.rows || []).filter((row) => {
            const searchable = [row.vnnNo, row.customerName, row.branchName, row.branch, row.vehicleNo,
              row.driverMobileNo, ...(row.orders || []).map((order) => order.orderNo)].join(' ').toLowerCase();
            if (filters.search && !searchable.includes(filters.search.toLowerCase())) return false;
            if (filters.fromDate && row.date && row.date < filters.fromDate) return false;
            if (filters.toDate && row.date && row.date > filters.toDate) return false;
            return true;
          });
          setPendingVnns(matches);
          setPanels([]);
        } else {
          setError(pendingData.message || 'Failed to fetch pending Loading Info records');
        }
        return;
      }
      setPendingVnns([]);
      if (filters.status) params.append('status', filters.status);

      const res = await fetch(`/api/loading-panel?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.success) {
        setPanels(data.data || []);
        if (data.stats) {
          setStats(data.stats);
        }
      } else {
        setError(data.message || 'Failed to fetch loading panels');
      }
    } catch (err) {
      console.error('Error fetching loading panels:', err);
      setError('Failed to load loading panels');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Only fetch when permissions are loaded and user has view permission
  useEffect(() => {
    if (!permissionLoading) {
      if (canView(MODULE_NAME)) {
        fetchPanels();
      } else {
        setLoading(false);
      }
    }
  }, [permissionLoading, canView, fetchPanels]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    fetchPanels();
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      fromDate: "",
      toDate: "",
      status: ""
    });
  };

  const handleDelete = async (panelId, vehicleArrivalNo) => {
    if (!canDelete(MODULE_NAME)) {
      alert('You don\'t have permission to delete loading panels');
      return;
    }

    window.dispatchEvent(new CustomEvent('logistics:delete-impact', { detail: { type: 'loading', apiPath: '/api/loading-panel', recordId: panelId, recordNo: vehicleArrivalNo, onDeleted: fetchPanels } }));
    return;

    if (!confirm(`Are you sure you want to delete Loading Panel ${vehicleArrivalNo}?`)) {
      return;
    }

    setDeleteLoading(panelId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/loading-panel?id=${panelId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.success) {
        setPanels(prev => prev.filter(item => item._id !== panelId));
        alert('✅ Loading Panel deleted successfully!');
      } else {
        alert(data.message || 'Failed to delete loading panel');
      }
    } catch (err) {
      console.error('Error deleting loading panel:', err);
      alert(`❌ Error: ${err.message}`);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleEdit = (panelId) => {
    if (!canEdit(MODULE_NAME)) {
      alert('You don\'t have permission to edit loading panels');
      return;
    }
    router.push(`/admin/Loading-Info/${panelId}`);
  };

  // ✅ Quick Approve function - approves without going to approve page
  const handleQuickApprove = async (panelId, vehicleArrivalNo) => {
    if (!canApprove(MODULE_NAME)) {
      alert('You don\'t have permission to approve loading panels');
      return;
    }

    if (!confirm(`Are you sure you want to approve Loading Panel ${vehicleArrivalNo}?`)) {
      return;
    }

    setApproveLoading(panelId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/loading-panel?id=${panelId}&action=approve`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        alert('Loading Panel approved successfully!');
        fetchPanels();
      } else {
        alert(data.message || 'Failed to approve');
      }
    } catch (error) {
      console.error('Error approving:', error);
      alert('Failed to approve');
    } finally {
      setApproveLoading(null);
    }
  };

  // ✅ Full Approve with Details - navigates to approve page
  const handleApprove = (panelId) => {
    if (!canApprove(MODULE_NAME)) {
      alert('You don\'t have permission to approve loading panels');
      return;
    }
    // Navigate to the approval page with the panel ID
    router.push(`/admin/Loading-Info/approve/${panelId}`);
  };

  const handleCreateNew = () => {
    if (!canCreate(MODULE_NAME)) {
      alert('You don\'t have permission to create loading panels');
      return;
    }
    router.push('/admin/Loading-Info/create');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  // Show loading while permissions are being loaded
  if (permissionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading permissions...</p>
        </div>
      </div>
    );
  }

  // If user doesn't have view permission, show access denied
  if (!canView(MODULE_NAME)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6">
            You don't have permission to access Loading Info.
            Please contact your administrator.
          </p>
          <Link
            href="/admin"
            className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-full px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Loading Panel Management
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage all vehicle loading entries in one place
            </p>
          </div>

          <PendingToCreateChip canCreate={canCreate(MODULE_NAME)}
            endpoint="/api/loading-panel/reference-data?lookup=pendingCount"
            singular="Loading Info"
            plural="Loading Info records"
            href={canCreate(MODULE_NAME) ? "/admin/Loading-Info/create" : undefined}
            hint="Approved Vehicle Negotiations waiting for a Loading Info"
          />

          {canCreate(MODULE_NAME) && (
            <button
              onClick={handleCreateNew}
              className="rounded-xl bg-yellow-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-yellow-700 transition flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Loading Entry
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-full p-6">
        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 bg-white rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-bold text-slate-700 mb-3">Filter Loading Entries</h2>
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-3">
              <input
                type="text"
                placeholder="Search VNN, order, branch, vehicle..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
              />
            </div>
            <div className="col-span-12 md:col-span-2">
              <input
                type="date"
                value={filters.fromDate}
                onChange={(e) => handleFilterChange('fromDate', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                placeholder="From Date"
              />
            </div>
            <div className="col-span-12 md:col-span-2">
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Pending">Pending for Approval</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Pending to Create">Pending to Create</option>
                <option value="Deleted">Deleted</option>
              </select>
            </div>
            <div className="col-span-12 md:col-span-3">
              <input
                type="date"
                value={filters.toDate}
                onChange={(e) => handleFilterChange('toDate', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                placeholder="To Date"
              />
            </div>
            <div className="col-span-12 md:col-span-2 flex gap-2">
              <button
                onClick={applyFilters}
                className="flex-1 rounded-xl bg-yellow-600 px-4 py-2 text-sm font-bold text-white hover:bg-yellow-700 transition"
              >
                Filter
              </button>
              <button
                onClick={clearFilters}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 transition"
                title="Clear Filters"
              >
                ✕
              </button>
            </div>
          </div>
        </div>

        <PendingToCreateTable canCreate={canCreate(MODULE_NAME)} enabled={!filters.status} endpoint="/api/loading-panel/reference-data?lookup=pendingList" createHref="/admin/Loading-Info/create" createParam="vnnId" title="Vehicle Negotiations Pending to Create Loading Info" displayMode="loading-info" />

        {/* Loading Panels Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="max-h-[calc(100dvh-280px)] min-h-[240px] overflow-auto overscroll-contain">
            <table className="w-full text-sm compact-list-table">
              <thead className="sticky top-0 z-10 bg-yellow-400 border-b border-yellow-500">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">S.No</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Arrival No</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VNNs</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Orders</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Branch</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Vehicle No</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Driver</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">Weight</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VBP</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VFT</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VOT</th>
                  <th className="px-4 py-3 text-left text-xs font-extrabold text-slate-900 uppercase tracking-wider">VL</th>
                  <th className="px-4 py-3 text-center text-xs font-extrabold text-slate-900 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {showDeleted ? (<DeletedRecordRows type="loading" search={filters.search} fromDate={filters.fromDate} toDate={filters.toDate} onRestored={fetchPanels} />) : (<>
                {loading ? (
                  <tr>
                    <td colSpan="14" className="px-4 py-12 text-center">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
                      </div>
                    </td>
                  </tr>
                ) : filters.status === 'Pending to Create' && pendingVnns.length > 0 ? (
                  pendingVnns.map((vnn, index) => {
                    const weight = (vnn.orders || []).reduce((sum, order) => sum + (Number(order.weight) || 0), 0);
                    return (
                      <tr key={vnn._id} className="hover:bg-yellow-50 transition">
                        <td className="px-4 py-3 text-slate-600">{index + 1}</td>
                        <td className="px-4 py-3 text-slate-600">{vnn.date || '—'}</td>
                        <td className="px-4 py-3 text-slate-500">Pending</td>
                        <td className="px-4 py-3"><span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">{vnn.vnnNo}</span></td>
                        <td className="px-4 py-3"><div className="flex max-w-72 flex-wrap gap-1">{(vnn.orders || []).map((order, orderIndex) => <span key={`${order.orderNo}-${orderIndex}`} className="rounded-lg bg-purple-50 px-2 py-1 text-xs font-semibold text-purple-800">{order.orderNo}</span>)}</div></td>
                        <td className="px-4 py-3">{vnn.branchName || vnn.branch || '—'}</td>
                        <td className="px-4 py-3">{vnn.vehicleNo || '—'}</td>
                        <td className="px-4 py-3">{vnn.driverMobileNo || '—'}</td>
                        <td className="px-4 py-3">{weight ? `${weight} MT` : '—'}</td>
                        <td className="px-4 py-3 text-slate-400">—</td>
                        <td className="px-4 py-3 text-slate-400">—</td>
                        <td className="px-4 py-3 text-slate-400">—</td>
                        <td className="px-4 py-3 text-slate-400">—</td>
                        <td className="px-4 py-3 text-center">{canCreate(MODULE_NAME) ? <button onClick={() => router.push(`/admin/Loading-Info/create?vnnId=${encodeURIComponent(vnn._id)}`)} className="rounded-lg bg-yellow-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-yellow-700">Create</button> : <span className="text-slate-400">—</span>}</td>
                      </tr>
                    );
                  })
                ) : panels.length > 0 ? (
                  panels.map((item, index) => (
                    <tr key={item._id} className={item.isDeleted ? "bg-red-50/50 text-slate-500 [&_button]:hidden [&_a]:pointer-events-none [&_input]:hidden" : "hover:bg-yellow-50 transition"}>
                      <td className="px-4 py-3 text-slate-600">{index + 1}</td>
                      <td className="px-4 py-3 text-slate-600">{item.date}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{item.isDeleted ? <span title={`${item.deleteReason || 'Deleted record'}${item.deletedAt ? ' ? ' + new Date(item.deletedAt).toLocaleString('en-IN') : ''}`}>{item.vehicleArrivalNo}<span className="ml-2 inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">Deleted</span></span> : <button onClick={() => router.push(`/admin/Loading-Info/${item._id}/view`)} className="hover:text-indigo-600 hover:underline">{item.vehicleArrivalNo}</button>}{item.displayStatus && !['Approved', 'Completed', 'Submitted', 'Draft'].includes(item.displayStatus) && <span className="ml-2 rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-900">{item.displayStatus}</span>}{item.loadingWorkflow?.version === 2 && <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800">Part {item.loadingWorkflow.currentPart}: {item.loadingWorkflow["part" + item.loadingWorkflow.currentPart + "Status"]}</span>}{item.isDraft && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">Draft</span>}</td>
                      <td className="px-4 py-3">
                        {item.vnnNo ? (
                          <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">{item.vnnNo}</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3"><div className="flex max-w-72 flex-wrap gap-2">{(item.linkedOrderRows?.length ? item.linkedOrderRows : (item.orderNumbers || []).map((orderNo) => ({ orderNo, status: 'Unknown' }))).map((linkedRow, rowIndex) => <div key={`${linkedRow.orderPanelId || linkedRow.orderNo}-${linkedRow.orderRowId || rowIndex}`} className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-purple-50 px-2 py-1 ring-1 ring-inset ring-purple-100"><span className="text-xs font-semibold text-purple-800">{linkedRow.orderNo}</span>{!item.isDeleted && canManageOrderRows && linkedRow.orderPanelId && linkedRow.orderRowId && linkedRow.status !== 'Cancelled' && !linkedRow.statusRequest?.action ? <OrderRowStatusActions orderId={linkedRow.orderPanelId} rowId={linkedRow.orderRowId} orderNo={linkedRow.orderNo} status={linkedRow.status || 'Open'} onUpdated={(updated) => setPanels((current) => current.map((panel) => panel._id !== item._id ? panel : { ...panel, linkedOrderRows: panel.linkedOrderRows.map((entry) => { const updatedRow = updated.plantRows?.find((candidate) => String(candidate._id) === String(entry.orderRowId)); return updatedRow ? { ...entry, status: updatedRow.status, statusReason: updatedRow.statusReason, statusRequest: updatedRow.statusRequest } : entry; }) }))} /> : <><span title={linkedRow.statusReason || linkedRow.status} className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${linkedRow.status === 'Hold' ? 'bg-amber-100 text-amber-800' : linkedRow.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{linkedRow.status || 'Open'}</span>{linkedRow.statusRequest?.action && <span title={linkedRow.statusRequest.reason} className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-800">Approval pending</span>}</>}</div>)}</div></td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{item.branch}</div>
                      </td>
                      <td className="px-4 py-3 font-medium">{item.vehicleNo}</td>
                      <td className="px-4 py-3">
                        <div>
                          <div className="text-sm text-slate-800">{item.supervisorName}</div>
                          <div className="text-xs text-slate-500">{item.driverNo}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium">{item.totalWeight} MT</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vbpApproval)}`}>
                          {item.vbpApproval || 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vftApproval)}`}>
                          {item.vftApproval || 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.votApproval)}`}>
                          {item.votApproval || 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.vlApproval)}`}>
                          {item.vlApproval || 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          {/* Edit Button - Only shown if user has edit permission */}
                          {!isCancelledLoadingPanel(item) && canEdit(MODULE_NAME) && (
                            <button
                              onClick={() => handleEdit(item._id)}
                              className="p-2 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition"
                              title="Edit Loading Panel"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                          )}

                          {/* ✅ Quick Approve Button - Green (with checkmark) - Based ONLY on permission */}
                          {!isCancelledLoadingPanel(item) && canApprove(MODULE_NAME) && (
                            <button
                              onClick={() => item.loadingWorkflow?.version === 2 ? handleApprove(item._id) : handleQuickApprove(item._id, item.vehicleArrivalNo)}
                              disabled={approveLoading === item._id}
                              className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition disabled:opacity-50"
                              title={item.loadingWorkflow?.version === 2 ? "Review current part" : "Quick Approve All"}
                            >
                              {approveLoading === item._id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700"></div>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                          )}

                          {/* ✅ Full Approve Button - Blue (with details) - Based ONLY on permission */}
                          {!isCancelledLoadingPanel(item) && canApprove(MODULE_NAME) && (
                            <button
                              onClick={() => handleApprove(item._id)}
                              className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                              title="Approve with Details"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          )}

                          {/* Delete Button - Only shown if user has delete permission */}
                          {canDelete(MODULE_NAME) && (
                            <button
                              onClick={() => handleDelete(item._id, item.vehicleArrivalNo)}
                              disabled={deleteLoading === item._id}
                              className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50"
                              title="Delete Loading Panel"
                            >
                              {deleteLoading === item._id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-700"></div>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="14" className="px-4 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center">
                        <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                        <p className="text-lg font-medium mb-2">{filters.status === 'Pending to Create' ? 'No pending records found' : 'No loading entries found'}</p>
                        <p className="text-sm mb-4">{filters.status === 'Pending to Create' ? 'All eligible Vehicle Negotiations already have a Loading Info entry.' : 'Get started by creating your first loading entry'}</p>
                        {canCreate(MODULE_NAME) && (
                          <button
                            onClick={handleCreateNew}
                            className="px-4 py-2 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 transition text-sm font-bold"
                          >
                            Create New Loading Entry
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
                </>)}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          {!showDeleted && (filters.status === 'Pending to Create' ? pendingVnns.length : panels.length) > 0 && (
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-sm text-slate-600">
              Total {filters.status === 'Pending to Create' ? pendingVnns.length : panels.length} {filters.status === 'Pending to Create' ? 'pending record' : 'loading entr'}{(filters.status === 'Pending to Create' ? pendingVnns.length : panels.length) !== 1 ? 's' : ''} found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
