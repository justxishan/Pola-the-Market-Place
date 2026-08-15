import React from 'react';
import { X, Sprout, MapPin, Calendar, Tag, ShieldCheck, DollarSign, Package, ImageOff } from 'lucide-react';
import { resolveAssetUrl } from '../../../../../api/axios';

export default function ProductDetailModal({ product, onClose }) {
  if (!product) return null;

  const totalValuation = (Number(product.pricePerKg) || 0) * (Number(product.quantityKg) || 0);
  // Batch 3 (frontend Wiring Plan) — File Uploads. product.images is the
  // same pass-through array set up in ProductsCatalog's toUiShape.
  const images = product.images || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 space-y-5">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl">
              <Sprout size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{product.name}</h3>
              <span className="text-xs text-slate-400 font-semibold">SKU / ID: #{product.id}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X size={18} />
          </button>
        </div>

        {images.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {images.map((imageUrl) => (
              <div key={imageUrl} className="aspect-square rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                <img src={resolveAssetUrl(imageUrl)} alt={product.name} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-400">
            <ImageOff size={14} /> No photos uploaded for this listing yet.
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
              <Tag size={10} /> Category
            </span>
            <span className="font-bold text-slate-800 block">{product.category}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
              <ShieldCheck size={10} /> Status
            </span>
            <span className="font-bold text-emerald-800 block">{product.status || 'Active'}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
              <DollarSign size={10} /> Unit Price
            </span>
            <span className="font-bold text-slate-800 block">LKR {product.pricePerKg} / kg</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
              <Package size={10} /> Live Stock
            </span>
            <span className="font-bold text-slate-800 block">{product.quantityKg.toLocaleString()} kg</span>
          </div>
        </div>

        <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-100 space-y-2 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Location:</span>
            <span className="font-bold text-slate-800 flex items-center gap-1">
              <MapPin size={12} /> {product.location || 'Dambulla'}
            </span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Harvest Date:</span>
            <span className="font-bold text-slate-800 flex items-center gap-1">
              <Calendar size={12} /> {product.harvestDate || 'N/A'}
            </span>
          </div>
          <div className="flex justify-between text-slate-600 pt-2 border-t border-emerald-200/60">
            <span className="font-semibold text-slate-700">Total Lot Valuation:</span>
            <span className="font-extrabold text-emerald-800">LKR {totalValuation.toLocaleString()}</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition"
        >
          Close Window
        </button>
      </div>
    </div>
  );
}
