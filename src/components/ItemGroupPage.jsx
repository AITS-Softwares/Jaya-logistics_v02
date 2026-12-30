// "use client";

// import { useState, useEffect } from "react";
// import axios from "axios";
// import {
//   FaEdit, FaTrash, FaPlus, FaSearch, FaCheck,
//   FaExclamationCircle, FaArrowLeft, FaTag, FaList
// } from "react-icons/fa";
// import { toast } from "react-toastify";

// export default function ItemGroupPage() {
//   const [view,       setView]       = useState("list");
//   const [itemGroups, setItemGroups] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [loading,    setLoading]    = useState(true);
//   const [saving,     setSaving]     = useState(false);
//   const [editId,     setEditId]     = useState(null);
//   const [name,       setName]       = useState("");
//   const [code,       setCode]       = useState("");
//   const [category,   setCategory]   = useState(""); // NEW: Item Category field
//   const [errs,       setErrs]       = useState({});

//   useEffect(() => { fetchItemGroups(); }, []);

//   const fetchItemGroups = async () => {
//     setLoading(true);
//     try {
//       const token = localStorage.getItem("token");
//       const res   = await axios.get("/api/itemGroups", { headers: { Authorization: `Bearer ${token}` } });
//       if (res.data.success) setItemGroups(res.data.data || []);
//       else toast.error(res.data.message || "Failed to load item groups");
//     } catch { toast.error("Error fetching item groups"); }
//     setLoading(false);
//   };

//   const validate = () => {
//     const e = {};
//     if (!name.trim()) e.name = "Item group name is required";
//     if (!code.trim()) e.code = "Item group code is required";
//     // Category is optional - no validation needed
//     setErrs(e);
//     if (Object.keys(e).length) { toast.error(Object.values(e)[0]); return false; }
//     return true;
//   };

//   const handleSubmit = async () => {
//     if (!validate()) return;
//     setSaving(true);
//     const token = localStorage.getItem("token");
//     try {
//       if (editId) {
//         const res = await axios.put(`/api/itemGroups/${editId}`, { name, code, category }, { headers: { Authorization: `Bearer ${token}` } });
//         if (res.data.success) { setItemGroups(p => p.map(g => g._id === editId ? res.data.data : g)); toast.success("Item Group updated!"); }
//       } else {
//         const res = await axios.post("/api/itemGroups", { name, code, category }, { headers: { Authorization: `Bearer ${token}` } });
//         if (res.data.success) { setItemGroups(p => [...p, res.data.data]); toast.success("Item Group created!"); }
//       }
//       reset();
//     } catch { toast.error("Error saving item group"); }
//     setSaving(false);
//   };

//   const handleEdit = (item) => {
//     setName(item.name);
//     setCode(item.code);
//     setCategory(item.category || ""); // NEW: Set category on edit
//     setEditId(item._id);
//     setErrs({});
//     setView("form");
//   };

//   const handleDelete = async (id) => {
//     if (!confirm("Delete this item group?")) return;
//     try {
//       const token = localStorage.getItem("token");
//       const res   = await axios.delete(`/api/itemGroups/${id}`, { headers: { Authorization: `Bearer ${token}` } });
//       if (res.data.success) { setItemGroups(p => p.filter(g => g._id !== id)); toast.success("Item Group deleted"); }
//     } catch { toast.error("Error deleting item group"); }
//   };

//   const reset = () => { setName(""); setCode(""); setCategory(""); setEditId(null); setErrs({}); setView("list"); };

//   const clearErr = (k) => setErrs(p => { const n = { ...p }; delete n[k]; return n; });

//   const filtered = itemGroups.filter(g =>
//     g.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     g.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     g.category?.toLowerCase().includes(searchTerm.toLowerCase()) // NEW: Search by category
//   );

//   // ── UI helpers ──
//   const Err = ({ k }) => errs[k]
//     ? <p className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium"><FaExclamationCircle className="text-[10px] shrink-0" />{errs[k]}</p>
//     : null;

//   const fi = (k) =>
//     `w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition-all outline-none
//      ${errs[k]
//        ? "border-red-400 ring-2 ring-red-100 bg-red-50 placeholder:text-red-300"
//        : "border-gray-200 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 placeholder:text-gray-300"}`;

//   const Lbl = ({ text, req }) => (
//     <label className="block text-[10.5px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
//       {text}{req && <span className="text-red-500 ml-0.5">*</span>}
//     </label>
//   );

//   // ════════════════════════════════════════
//   // ── LIST VIEW ──
//   // ════════════════════════════════════════
//   if (view === "list") return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">

//         {/* Header */}
//         <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
//           <div>
//             <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Item Groups</h1>
//             <p className="text-sm text-gray-400 mt-0.5">{itemGroups.length} total item groups</p>
//           </div>
//           <button
//             onClick={() => { reset(); setView("form"); }}
//             className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
//             <FaPlus className="text-xs" /> Create Item Group
//           </button>
//         </div>

//         {/* Stat cards */}
//         <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
//           {[
//             { label: "Total Groups",    value: itemGroups.length,                                                                                                      emoji: "🏷️" },
//             { label: "With Code",       value: itemGroups.filter(g => g.code?.trim()).length,                                                                          emoji: "🔖" },
//             { label: "With Category",   value: itemGroups.filter(g => g.category?.trim()).length,                                                                      emoji: "📁" }, // NEW: Stats for category
//           ].map(s => (
//             <div key={s.label} className="bg-white rounded-2xl p-4 flex items-center gap-3 border-2 border-transparent shadow-sm hover:-translate-y-0.5 hover:border-indigo-100 transition-all cursor-default">
//               <span className="text-2xl">{s.emoji}</span>
//               <div>
//                 <p className="text-[10.5px] font-bold uppercase tracking-widest text-gray-400">{s.label}</p>
//                 <p className="text-2xl font-extrabold tracking-tight text-gray-900 leading-none mt-0.5">{s.value}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Table card */}
//         <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

//           {/* Toolbar */}
//           <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
//             <div className="relative flex-1 min-w-[180px] max-w-xs">
//               <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-xs pointer-events-none" />
//               <input
//                 className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all placeholder:text-gray-300"
//                 value={searchTerm}
//                 onChange={e => setSearchTerm(e.target.value)}
//                 placeholder="Search by name, code or category…"
//               />
//             </div>
//             <p className="ml-auto text-xs text-gray-400 font-semibold whitespace-nowrap">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>
//           </div>

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm border-collapse">
//               <thead>
//                 <tr className="bg-gray-50 border-b border-gray-100">
//                   {["", "Group Name", "Code", "Category", "Created", "Actions"].map(h => ( // NEW: Added Category column
//                     <th key={h} className="px-4 py-3 text-left text-[10.5px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap">{h}</th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   Array(4).fill(0).map((_, i) => (
//                     <tr key={i} className="border-b border-gray-50">
//                       {Array(6).fill(0).map((__, j) => ( // Updated array size to 6 for Category column
//                         <td key={j} className="px-4 py-3">
//                           <div className="h-3.5 rounded bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:400%_100%] animate-[shimmer_1.4s_infinite]" />
//                         </td>
//                       ))}
//                     </tr>
//                   ))
//                 ) : filtered.length === 0 ? (
//                   <tr><td colSpan={6} className="text-center py-16"> {/* Updated colSpan to 6 */}
//                     <div className="text-4xl mb-2 opacity-20">🏷️</div>
//                     <p className="text-sm font-medium text-gray-300">
//                       {searchTerm ? "No item groups match your search" : "No item groups yet — create your first one!"}
//                     </p>
//                   </td></tr>
//                 ) : filtered.map(g => (
//                   <tr key={g._id} className="border-b border-gray-50 hover:bg-indigo-50/30 transition-colors">

//                     {/* Avatar */}
//                     <td className="px-4 py-3 w-12">
//                       <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-sm shadow-indigo-100">
//                         {(g.name || "?")[0].toUpperCase()}
//                       </div>
//                     </td>

//                     {/* Name */}
//                     <td className="px-4 py-3">
//                       <p className="font-bold text-gray-900 text-sm">{g.name}</p>
//                     </td>

//                     {/* Code */}
//                     <td className="px-4 py-3">
//                       <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
//                         {g.code || <span className="text-gray-300 font-normal">—</span>}
//                       </span>
//                     </td>

//                     {/* Category - NEW */}
//                     <td className="px-4 py-3">
//                       {g.category ? (
//                         <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
//                           <FaList className="text-[9px]" />
//                           {g.category}
//                         </span>
//                       ) : (
//                         <span className="text-gray-300 text-xs font-medium">—</span>
//                       )}
//                     </td>

//                     {/* Date */}
//                     <td className="px-4 py-3">
//                       <span className="text-xs text-gray-400 font-medium">
//                         {g.createdAt
//                           ? new Date(g.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
//                           : <span className="text-gray-200">—</span>}
//                       </span>
//                     </td>

//                     {/* Actions */}
//                     <td className="px-4 py-3">
//                       <div className="flex gap-1.5">
//                         <button onClick={() => handleEdit(g)}
//                           className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white flex items-center justify-center transition-all">
//                           <FaEdit className="text-xs" />
//                         </button>
//                         <button onClick={() => handleDelete(g._id)}
//                           className="w-7 h-7 rounded-lg bg-red-50 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all">
//                           <FaTrash className="text-xs" />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>

//       <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
//     </div>
//   );

//   // ════════════════════════════════════════
//   // ── FORM VIEW ──
//   // ════════════════════════════════════════
//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="max-w-xl mx-auto px-4 sm:px-6 py-6">

//         {/* Back */}
//         <button onClick={reset} className="flex items-center gap-1.5 text-indigo-600 font-semibold text-sm mb-4 hover:text-indigo-800 transition-colors">
//           <FaArrowLeft className="text-xs" /> Back to Item Groups
//         </button>

//         <h2 className="text-xl font-extrabold tracking-tight text-gray-900 mb-0.5">
//           {editId ? "Edit Item Group" : "New Item Group"}
//         </h2>
//         <p className="text-sm text-gray-400 mb-6">
//           {editId ? "Update the item group details below" : "Fill in the details to create a new item group"}
//         </p>

//         {/* Form card */}
//         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-4">

//           {/* Card header */}
//           <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
//             <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500">
//               <FaTag className="text-base" />
//             </div>
//             <div>
//               <h3 className="text-base font-bold text-gray-900">Item Group Details</h3>
//               <p className="text-xs text-gray-400">Fill in the details below</p>
//             </div>
//           </div>

//           <div className="space-y-5">
//             <div>
//               <Lbl text="Group Name" req />
//               <input
//                 className={fi("name")}
//                 type="text"
//                 value={name}
//                 onChange={e => { setName(e.target.value); clearErr("name"); }}
//                 placeholder="e.g. Electronics, Furniture, Raw Materials"
//               />
//               <Err k="name" />
//             </div>

//             <div>
//               <Lbl text="Group Code" req />
//               <input
//                 className={fi("code")}
//                 type="text"
//                 value={code}
//                 onChange={e => { setCode(e.target.value.toUpperCase()); clearErr("code"); }}
//                 placeholder="e.g. ELEC, FURN, RAWMAT"
//               />
//               <Err k="code" />
//               <p className="text-[11px] text-gray-400 mt-1">Short unique code — auto uppercase</p>
//             </div>

//             {/* NEW: Category Field */}
//             <div>
//               <Lbl text="Item Category" />
//               <input
//                 className={fi("category")}
//                 type="text"
//                 value={category}
//                 onChange={e => { setCategory(e.target.value); clearErr("category"); }}
//                 placeholder="e.g. Raw Material, Finished Goods, Packaging, etc."
//               />
//               <p className="text-[11px] text-gray-400 mt-1">Optional - used for grouping items</p>
//               <Err k="category" />
//             </div>
//           </div>
//         </div>

//         {/* Footer navigation — exact same as Groups/Supplier */}
//         <div className="flex items-center justify-between">
//           <button type="button" onClick={reset}
//             className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-semibold text-sm hover:bg-gray-200 transition-all border border-gray-200">
//             <FaArrowLeft className="text-xs" /> Cancel
//           </button>

//           <button
//             type="button"
//             onClick={handleSubmit}
//             disabled={saving}
//             className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-all shadow-sm shadow-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed">
//             {saving
//               ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</>
//               : <><FaCheck className="text-xs" /> {editId ? "Update Item Group" : "Create Item Group"}</>}
//           </button>
//         </div>
//       </div>

//       <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
//     </div>
//   );
// }
import MasterWorkbook from "@/components/MasterWorkbook";
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaEdit, FaTrash, FaPlus, FaSearch, FaCheck,
  FaExclamationCircle, FaArrowLeft, FaTag, FaList,
  FaFolder, FaFolderOpen, FaPlusCircle, FaMinusCircle, FaCloudUploadAlt
} from "react-icons/fa";
import { toast } from "react-toastify";

export default function ItemGroupPage() {
  const [view, setView] = useState("list");
  const [itemGroups, setItemGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState("");
  const [subgroups, setSubgroups] = useState([]);
  const [newSubgroup, setNewSubgroup] = useState("");
  const [errs, setErrs] = useState({});
  const [expandedGroups, setExpandedGroups] = useState({});
  const [syncingGroupId, setSyncingGroupId] = useState("");

  useEffect(() => { fetchItemGroups(); }, []);

  const fetchItemGroups = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/itemGroups", { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) setItemGroups(res.data.data || []);
      else toast.error(res.data.message || "Failed to load item groups");
    } catch { toast.error("Error fetching item groups"); }
    setLoading(false);
  };

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Item group name is required";
    if (!code.trim()) e.code = "Item group code is required";
    setErrs(e);
    if (Object.keys(e).length) { toast.error(Object.values(e)[0]); return false; }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    const token = localStorage.getItem("token");
    try {
      const payload = { 
        name, 
        code, 
        category, 
        subgroups: subgroups.filter(s => s.trim()) 
      };
      
      if (editId) {
        const res = await axios.put(`/api/itemGroups/${editId}`, payload, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        if (res.data.success) { 
          setItemGroups(p => p.map(g => g._id === editId ? res.data.data : g)); 
          toast.success("Item Group updated!"); 
        }
      } else {
        const res = await axios.post("/api/itemGroups", payload, { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        if (res.data.success) { 
          setItemGroups(p => [...p, res.data.data]); 
          toast.success("Item Group created!"); 
        }
      }
      reset();
    } catch { toast.error("Error saving item group"); }
    setSaving(false);
  };

  const handleEdit = (item) => {
    setName(item.name);
    setCode(item.code);
    setCategory(item.category || "");
    setSubgroups(item.subgroups || []);
    setEditId(item._id);
    setErrs({});
    setView("form");
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this item group?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(`/api/itemGroups/${id}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      if (res.data.success) { 
        setItemGroups(p => p.filter(g => g._id !== id)); 
        toast.success("Item Group deleted"); 
      }
    } catch { toast.error("Error deleting item group"); }
  };

  const syncItemGroup = async (group) => {
    setSyncingGroupId(group._id);
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.post("/api/itemGroups/sync", { itemGroupId: group._id }, { headers: { Authorization: `Bearer ${token}` } });
      if (!data.success) throw new Error(data.message || data.frappeSync?.message || "Item Group sync failed");
      toast.success(`${group.name} synced to ERPNext.`); fetchItemGroups();
    } catch (error) { toast.error(error.response?.data?.message || error.message || "Item Group sync failed"); }
    finally { setSyncingGroupId(""); }
  };

  const reset = () => { 
    setName(""); 
    setCode(""); 
    setCategory(""); 
    setSubgroups([]); 
    setNewSubgroup("");
    setEditId(null); 
    setErrs({}); 
    setView("list"); 
  };

  const clearErr = (k) => setErrs(p => { const n = { ...p }; delete n[k]; return n; });

  // Subgroup handlers
  const addSubgroup = () => {
    if (newSubgroup.trim()) {
      setSubgroups([...subgroups, newSubgroup.trim()]);
      setNewSubgroup("");
    }
  };

  const removeSubgroup = (index) => {
    setSubgroups(subgroups.filter((_, i) => i !== index));
  };

  const toggleExpand = (groupId) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const filtered = itemGroups.filter(g =>
    g.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.subgroups?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // ── UI helpers ──
  const Err = ({ k }) => errs[k]
    ? <p className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium">
        <FaExclamationCircle className="text-[10px] shrink-0" />
        {errs[k]}
      </p>
    : null;

  const fi = (k) =>
    `w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition-all outline-none
     ${errs[k]
       ? "border-red-400 ring-2 ring-red-100 bg-red-50 placeholder:text-red-300"
       : "border-gray-200 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 placeholder:text-gray-300"}`;

  const Lbl = ({ text, req }) => (
    <label className="block text-[10.5px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
      {text}{req && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );

  // ════════════════════════════════════════
  // ── LIST VIEW ──
  // ════════════════════════════════════════
  if (view === "list") return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Item Groups</h1>
            <p className="text-sm text-gray-400 mt-0.5">{itemGroups.length} total item groups</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <MasterWorkbook masterKey="Item Groups" />
            <button
              onClick={() => { reset(); setView("form"); }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
              <FaPlus className="text-xs" /> Create Item Group
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: "Total Groups", value: itemGroups.length, emoji: "🏷️" },
            { label: "With Code", value: itemGroups.filter(g => g.code?.trim()).length, emoji: "🔖" },
            { label: "With Category", value: itemGroups.filter(g => g.category?.trim()).length, emoji: "📁" },
            { label: "With Subgroups", value: itemGroups.filter(g => g.subgroups?.length > 0).length, emoji: "📂" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-4 flex items-center gap-3 border-2 border-transparent shadow-sm hover:-translate-y-0.5 hover:border-indigo-100 transition-all cursor-default">
              <span className="text-2xl">{s.emoji}</span>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-widest text-gray-400">{s.label}</p>
                <p className="text-2xl font-extrabold tracking-tight text-gray-900 leading-none mt-0.5">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

          {/* Toolbar */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-xs pointer-events-none" />
              <input
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all placeholder:text-gray-300"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search by name, code, category or subgroup…"
              />
            </div>
            <p className="ml-auto text-xs text-gray-400 font-semibold whitespace-nowrap">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["", "Group Name", "Code", "Category", "Subgroups", "Created", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10.5px] font-bold uppercase tracking-wider text-gray-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(4).fill(0).map((_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      {Array(7).fill(0).map((__, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-3.5 rounded bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:400%_100%] animate-[shimmer_1.4s_infinite]" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-16">
                    <div className="text-4xl mb-2 opacity-20">🏷️</div>
                    <p className="text-sm font-medium text-gray-300">
                      {searchTerm ? "No item groups match your search" : "No item groups yet — create your first one!"}
                    </p>
                  </td></tr>
                ) : filtered.map(g => {
                  const hasSubgroups = g.subgroups && g.subgroups.length > 0;
                  const isExpanded = expandedGroups[g._id] || false;
                  
                  return (
                    <React.Fragment key={g._id}>
                      <tr className="border-b border-gray-50 hover:bg-indigo-50/30 transition-colors">
                        {/* Avatar */}
                        <td className="px-4 py-3 w-12">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-sm shadow-indigo-100">
                            {(g.name || "?")[0].toUpperCase()}
                          </div>
                        </td>

                        {/* Name */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {hasSubgroups && (
                              <button 
                                onClick={() => toggleExpand(g._id)}
                                className="text-gray-400 hover:text-indigo-600 transition-colors"
                              >
                                {isExpanded ? <FaFolderOpen className="text-xs" /> : <FaFolder className="text-xs" />}
                              </button>
                            )}
                            <p className="font-bold text-gray-900 text-sm">{g.name}</p>
                          </div>
                        </td>

                        {/* Code */}
                        <td className="px-4 py-3">
                          <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                            {g.code || <span className="text-gray-300 font-normal">—</span>}
                          </span>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-3">
                          {g.category ? (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                              <FaList className="text-[9px]" />
                              {g.category}
                            </span>
                          ) : (
                            <span className="text-gray-300 text-xs font-medium">—</span>
                          )}
                        </td>

                        {/* Subgroups count */}
                        <td className="px-4 py-3">
                          {hasSubgroups ? (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                              <FaFolder className="text-[9px]" />
                              {g.subgroups.length} subgroup{g.subgroups.length > 1 ? 's' : ''}
                            </span>
                          ) : (
                            <span className="text-gray-300 text-xs font-medium">—</span>
                          )}
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3">
                          <span className="text-xs text-gray-400 font-medium">
                            {g.createdAt
                              ? new Date(g.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                              : <span className="text-gray-200">—</span>}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button onClick={() => syncItemGroup(g)} disabled={syncingGroupId === g._id} title="Sync this Item Group to ERPNext" className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white disabled:opacity-50 flex items-center justify-center transition-all"><FaCloudUploadAlt className="text-xs" /></button>
                            <button onClick={() => handleEdit(g)}
                              className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-500 hover:bg-indigo-500 hover:text-white flex items-center justify-center transition-all">
                              <FaEdit className="text-xs" />
                            </button>
                            <button onClick={() => handleDelete(g._id)}
                              className="w-7 h-7 rounded-lg bg-red-50 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all">
                              <FaTrash className="text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Subgroups expanded view */}
                      {hasSubgroups && isExpanded && (
                        <tr>
                          <td colSpan={7} className="px-4 py-2 bg-purple-50/30">
                            <div className="ml-12">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-purple-600 mb-2">Subgroups:</p>
                              <div className="flex flex-wrap gap-2">
                                {g.subgroups.map((sg, idx) => (
                                  <span key={idx} 
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-100 px-2.5 py-1 rounded-full"
                                  >
                                    <FaFolder className="text-[8px]" />
                                    {sg}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );

  // ════════════════════════════════════════
  // ── FORM VIEW ──
  // ════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-6">

        {/* Back */}
        <button onClick={reset} className="flex items-center gap-1.5 text-indigo-600 font-semibold text-sm mb-4 hover:text-indigo-800 transition-colors">
          <FaArrowLeft className="text-xs" /> Back to Item Groups
        </button>

        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 mb-0.5">
          {editId ? "Edit Item Group" : "New Item Group"}
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          {editId ? "Update the item group details below" : "Fill in the details to create a new item group"}
        </p>

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-4">

          {/* Card header */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500">
              <FaTag className="text-base" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Item Group Details</h3>
              <p className="text-xs text-gray-400">Fill in the details below</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <Lbl text="Group Name" req />
              <input
                className={fi("name")}
                type="text"
                value={name}
                onChange={e => { setName(e.target.value); clearErr("name"); }}
                placeholder="e.g. Electronics, Furniture, Raw Materials"
              />
              <Err k="name" />
            </div>

            <div>
              <Lbl text="Group Code" req />
              <input
                className={fi("code")}
                type="text"
                value={code}
                onChange={e => { setCode(e.target.value.toUpperCase()); clearErr("code"); }}
                placeholder="e.g. ELEC, FURN, RAWMAT"
              />
              <Err k="code" />
              <p className="text-[11px] text-gray-400 mt-1">Short unique code — auto uppercase</p>
            </div>

            <div>
              <Lbl text="Item Category" />
              <input
                className={fi("category")}
                type="text"
                value={category}
                onChange={e => { setCategory(e.target.value); clearErr("category"); }}
                placeholder="e.g. Raw Material, Finished Goods, Packaging, etc."
              />
              <p className="text-[11px] text-gray-400 mt-1">Optional - used for grouping items</p>
              <Err k="category" />
            </div>

            {/* Subgroups Section */}
            <div>
              <Lbl text="Subgroups" />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSubgroup}
                  onChange={e => setNewSubgroup(e.target.value)}
                  onKeyPress={e => { if (e.key === 'Enter') { e.preventDefault(); addSubgroup(); } }}
                  placeholder="Add subgroup name..."
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-300"
                />
                <button
                  onClick={addSubgroup}
                  className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FaPlusCircle className="text-xs" /> Add
                </button>
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Press Enter or click Add to add a subgroup</p>

              {/* Subgroups list */}
              {subgroups.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {subgroups.map((sg, index) => (
                    <span key={index} 
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200"
                    >
                      <FaFolder className="text-[8px]" />
                      {sg}
                      <button
                        onClick={() => removeSubgroup(index)}
                        className="text-purple-400 hover:text-red-500 transition-colors ml-0.5"
                      >
                        <FaMinusCircle className="text-[10px]" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <Err k="subgroups" />
            </div>
          </div>
        </div>

        {/* Footer navigation */}
        <div className="flex items-center justify-between">
          <button type="button" onClick={reset}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-semibold text-sm hover:bg-gray-200 transition-all border border-gray-200">
            <FaArrowLeft className="text-xs" /> Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-all shadow-sm shadow-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</>
              : <><FaCheck className="text-xs" /> {editId ? "Update Item Group" : "Create Item Group"}</>}
          </button>
        </div>
      </div>

      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}
