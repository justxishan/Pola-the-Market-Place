// src/components/farm/FarmGallerySection.jsx
import React from 'react';
import { Upload, Image as ImageIcon, Trash2, Eye } from 'lucide-react';

// Batch 3 (Frontend Wiring Plan) — File Uploads. Left on mock data
// deliberately, per the plan's own instruction: "confirm which model it
// actually targets before wiring... if there's no farm-gallery endpoint,
// leave this on local state and flag the gap rather than silently wiring
// it to the wrong endpoint."
//
// This component lives inside FarmHub.jsx's multi-farm dashboard, powered
// by useFarmLogic.js's local mock `farms` array (id, name, district,
// rating, totalOrders, etc.) — none of that exists on the backend. The
// only real backend models here are a single Farmer profile per user
// (models/Farmer.js, one document, no per-farm sub-entities) and
// Product.images (per-listing photos, already wired in Batch 3 via
// ProductFormModal.jsx / ProductGridView.jsx / ProductDetailModal.jsx).
// There is no Farm model, no multi-farm support, and no farm-gallery
// upload endpoint — wiring uploadProductImages/uploadVerificationDocument
// in here would silently attach farm "media" to nothing.
//
// If this multi-farm gallery concept becomes real, it needs its own
// backend batch (a Farm/FarmMedia model + upload route) before this
// component can move off local state.
export const FarmGallerySection = () => {
  const images = [
    { id: 1, title: "Green Chili Harvest Ready", category: "Crop Yield", date: "2026-07-28" },
    { id: 2, title: "Dambulla Route Prep Yard", category: "Facility", date: "2026-07-15" },
    { id: 3, title: "Organic Carrot Cultivation Zone", category: "Fields", date: "2026-06-30" },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Media Gallery & Verification Photos</h2>
          <p className="text-xs text-slate-400">Upload high-res crop quality photos for wholesalers</p>
        </div>
        <button className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl transition">
          <Upload className="w-3.5 h-3.5" />
          Add Media
        </button>
      </div>

      <div className="border-2 border-dashed border-slate-800 hover:border-emerald-500/50 rounded-xl p-8 text-center bg-slate-950/50 transition cursor-pointer group">
        <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400 group-hover:text-emerald-400 transition">
          <ImageIcon className="w-6 h-6" />
        </div>
        <p className="text-xs font-semibold text-slate-200">Drag and drop crop images or logistics pre-pack shots</p>
        <p className="text-[11px] text-slate-500 mt-1">PNG, JPG or WEBP up to 10MB each</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
        {images.map((img) => (
          <div key={img.id} className="relative group bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
            <div className="h-32 bg-slate-800 flex items-center justify-center text-slate-600">
              <ImageIcon className="w-10 h-10 opacity-40" />
            </div>
            <div className="p-3">
              <h4 className="text-xs font-medium text-slate-200 truncate">{img.title}</h4>
              <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1">
                <span>{img.category}</span>
                <span>{img.date}</span>
              </div>
            </div>
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
              <button className="p-2 bg-slate-800 rounded-lg text-slate-200 hover:text-emerald-400">
                <Eye className="w-4 h-4" />
              </button>
              <button className="p-2 bg-slate-800 rounded-lg text-slate-200 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
