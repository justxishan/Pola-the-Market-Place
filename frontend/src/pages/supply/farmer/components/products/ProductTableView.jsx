import React from 'react';
import { Sprout, Edit3, Trash2, Eye, CheckCircle, AlertCircle, AlertTriangle, MapPin, Ban } from 'lucide-react';

export default function ProductTableView({ products, onView, onEdit, onDelete }) {
  const getStatusBadge = (qty, status) => {
    // Phase 2 / Step 2.2: a soft-deleted product comes back from the
    // backend with status 'Inactive' — without this case it fell through
    // to the final branch and was mislabeled "Available".
    if (status === 'Inactive') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-600 inline-flex items-center gap-1">
          <Ban size={12} /> Inactive
        </span>
      );
    }
    if (qty === 0 || status === 'Out of Stock') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 inline-flex items-center gap-1">
          <AlertCircle size={12} /> Out of Stock
        </span>
      );
    }
    if (qty < 200 || status === 'Low Stock') {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 inline-flex items-center gap-1">
          <AlertTriangle size={12} /> Low Stock
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
        <CheckCircle size={12} /> Available
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
              <th className="p-3.5">Crop Name</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Price / kg</th>
              <th className="p-3.5">Stock Quantity</th>
              <th className="p-3.5">Harvest Date</th>
              <th className="p-3.5">Location</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {products.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-8 text-center text-slate-400">
                  No crop listings found matching your criteria.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                    <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg shrink-0">
                      <Sprout size={16} />
                    </div>
                    <div>
                      <span>{p.name}</span>
                      <span className="block text-[10px] text-slate-400 font-normal">ID: #{p.id}</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-slate-600 font-semibold">{p.category}</td>
                  <td className="p-3.5 font-extrabold text-emerald-800">LKR {p.pricePerKg}</td>
                  <td className="p-3.5 font-bold">{p.quantityKg.toLocaleString()} kg</td>
                  <td className="p-3.5 text-slate-500">{p.harvestDate || 'N/A'}</td>
                  <td className="p-3.5 text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} className="text-slate-400" /> {p.location || 'Dambulla'}
                    </span>
                  </td>
                  <td className="p-3.5">{getStatusBadge(p.quantityKg, p.status)}</td>
                  <td className="p-3.5 text-right space-x-1">
                    <button
                      onClick={() => onView(p)}
                      className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                      title="View Details"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      onClick={() => onEdit(p)}
                      className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition"
                      title="Edit Crop"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      onClick={() => onDelete(p.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                      title="Delete Listing"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
