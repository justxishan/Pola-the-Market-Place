import React from 'react';
import { Sprout, MapPin, Calendar, Edit3, Eye, Tag, Trash2, Ban } from 'lucide-react';
import { resolveAssetUrl } from '../../../../../api/axios';

// Phase 2 / Step 2.2 note: `onDelete` was previously only wired up on
// ProductTableView — the grid view had no delete action at all, which is
// exactly the kind of "same action, missing on one of two views" gap §0.8
// asks to be caught while touching the delete feature, not left as a
// separate follow-up.
export default function ProductGridView({ products, onView, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-400 text-xs">
        No crop listings found matching your criteria.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((p) => {
        const isInactive = p.status === 'Inactive';
        const isOutOfStock = !isInactive && (p.quantityKg === 0 || p.status === 'Out of Stock');
        const isLowStock = !isInactive && !isOutOfStock && (p.quantityKg < 200 || p.status === 'Low Stock');
        // Batch 3 (frontend Wiring Plan) — File Uploads. p.images comes
        // straight from ProductsCatalog's toUiShape (Product.images, an
        // array of '/uploads/products/...' URLs). Falls back to the Sprout
        // icon tile below when a product has no photos yet.
        const thumbnailUrl = p.images?.[0] ? resolveAssetUrl(p.images[0]) : null;

        return (
          <div
            key={p.id}
            className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2.5">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt={p.name}
                      className="w-9 h-9 rounded-xl object-cover shrink-0 border border-slate-100"
                    />
                  ) : (
                    <div className="p-2.5 bg-emerald-100/80 text-emerald-800 rounded-xl">
                      <Sprout size={20} />
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm leading-tight">{p.name}</h4>
                    <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mt-0.5">
                      <Tag size={12} /> {p.category}
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md inline-flex items-center gap-1 ${
                  isInactive ? 'bg-slate-200 text-slate-600' :
                  isOutOfStock ? 'bg-rose-100 text-rose-800' :
                  isLowStock ? 'bg-amber-100 text-amber-800' :
                  'bg-emerald-100 text-emerald-800'
                }`}>
                  {isInactive && <Ban size={10} />}
                  {isInactive ? 'Inactive' : isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'Available'}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Wholesale Price</span>
                  <span className="font-black text-emerald-800 text-sm">LKR {p.pricePerKg} <span className="text-[10px] font-normal text-slate-500">/kg</span></span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Available Stock</span>
                  <span className="font-extrabold text-slate-800">{p.quantityKg.toLocaleString()} kg</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-[11px] text-slate-500 bg-slate-50 p-2 rounded-xl border border-slate-100">
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> {p.location || 'Dambulla'}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} /> {p.harvestDate || 'N/A'}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onView(p)}
                  className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Eye size={14} /> Quick View
                </button>
                <button
                  onClick={() => onEdit(p)}
                  className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  onClick={() => onDelete(p.id)}
                  className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                  title="Delete Listing"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
