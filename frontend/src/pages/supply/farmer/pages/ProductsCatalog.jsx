import React, { useState, useMemo } from 'react';
import ProductKpis from '../components/products/ProductKpis';
import ProductFilterBar from '../components/products/ProductFilterBar';
import ProductTableView from '../components/products/ProductTableView';
import ProductGridView from '../components/products/ProductGridView';
import ProductFormModal from '../components/products/ProductFormModal';
import ProductDetailModal from '../components/products/ProductDetailModal';
import InventorySyncLedger from '../components/products/InventorySyncLedger';
import { Plus, Sprout, Boxes } from 'lucide-react';

export default function ProductsCatalog() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [viewMode, setViewMode] = useState('table');

  const [products, setProducts] = useState([
    { id: '1', name: 'Samba Rice (Grain)', category: 'Grains & Paddy', pricePerKg: 240, quantityKg: 1500, harvestDate: '2026-07-28', status: 'Available', location: 'Polonnaruwa' },
    { id: '2', name: 'Fresh Red Onions', category: 'Vegetables', pricePerKg: 320, quantityKg: 400, harvestDate: '2026-08-01', status: 'Available', location: 'Jaffna' },
    { id: '3', name: 'Nuwara Eliya Carrots', category: 'Vegetables', pricePerKg: 280, quantityKg: 0, harvestDate: '2026-07-20', status: 'Out of Stock', location: 'Nuwara Eliya' },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchStatus = selectedStatus === 'All' || p.status === selectedStatus;
      return matchSearch && matchCat && matchStatus;
    });
  }, [products, searchQuery, selectedCategory, selectedStatus]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Crop Catalog Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage listings, live inventory quantities, and direct wholesale buyer pricing.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
            className="flex items-center gap-2 bg-[#00875A] hover:bg-[#006C48] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            <Plus size={16} /> Add New Crop
          </button>

          <div className="flex bg-slate-200/80 p-1 rounded-xl border border-slate-300/60 text-xs font-bold">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'catalog' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <Sprout size={14} /> Catalog
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'inventory' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'}`}
            >
              <Boxes size={14} /> Inventory
            </button>
          </div>
        </div>
      </div>

      <ProductKpis products={products} />

      {activeTab === 'catalog' ? (
        <>
          <ProductFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />

          {viewMode === 'table' ? (
            <ProductTableView
              products={filteredProducts}
              onView={setSelectedProduct}
              onEdit={(p) => { setEditingProduct(p); setIsFormOpen(true); }}
              onDelete={(id) => setProducts(products.filter(p => p.id !== id))}
            />
          ) : (
            <ProductGridView
              products={filteredProducts}
              onView={setSelectedProduct}
              onEdit={(p) => { setEditingProduct(p); setIsFormOpen(true); }}
            />
          )}
        </>
      ) : (
        <InventorySyncLedger products={products} setProducts={setProducts} />
      )}

      {isFormOpen && (
        <ProductFormModal
          initialData={editingProduct}
          onClose={() => setIsFormOpen(false)}
          onSave={(data) => {
            if (editingProduct) {
              setProducts(products.map(p => p.id === data.id ? data : p));
            } else {
              setProducts([data, ...products]);
            }
            setIsFormOpen(false);
          }}
        />
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}