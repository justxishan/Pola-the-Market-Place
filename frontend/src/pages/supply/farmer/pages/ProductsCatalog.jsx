import React, { useState, useEffect, useMemo } from 'react';
import ProductKpis from '../components/products/ProductKpis';
import ProductFilterBar from '../components/products/ProductFilterBar';
import ProductTableView from '../components/products/ProductTableView';
import ProductGridView from '../components/products/ProductGridView';
import ProductFormModal from '../components/products/ProductFormModal';
import ProductDetailModal from '../components/products/ProductDetailModal';
import InventorySyncLedger from '../components/products/InventorySyncLedger';
import { Plus, Sprout, Boxes } from 'lucide-react';
import { fetchMyProducts, createProduct, fetchCategories } from '../../../../api/products';

// Maps a backend Product doc to the flat shape this page's UI already expects
const toUiShape = (p) => ({
  id: p._id,
  name: p.productName,
  category: p.categoryId?.categoryName || '',
  pricePerKg: p.unitPrice,
  quantityKg: p.quantityAvailable,
  harvestDate: p.harvestDate ? p.harvestDate.slice(0, 10) : '',
  status: p.status === 'Active'
    ? (p.quantityAvailable === 0 ? 'Out of Stock' : 'Available')
    : p.status,
  location: '', // not modeled on Product yet — see ERD note
});

export default function ProductsCatalog() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [viewMode, setViewMode] = useState('table');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
    fetchMyProducts()
      .then((items) => setProducts(items.map(toUiShape)))
      .catch((err) => setLoadError(err.response?.data?.message || 'Could not load your products'));
  }, []);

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

  const handleSaveProduct = (data) => {
    setSaveError('');

    if (editingProduct) {
      // Editing an existing listing isn't wired to PUT /api/products/:id yet —
      // update local state only for now (see plan step 3/5 notes).
      setProducts(products.map(p => p.id === data.id ? data : p));
      setIsFormOpen(false);
      return;
    }

    const category = categories.find((c) => c.categoryName === data.category);
    if (!category) {
      setSaveError(`Category "${data.category}" not found — has backend/seedCategories.js been run?`);
      return;
    }

    createProduct({
      categoryId: category._id,
      productName: data.name,
      unitPrice: data.pricePerKg,
      unit: 'kg',
      quantityAvailable: data.quantityKg,
      harvestDate: data.harvestDate,
    })
      .then((created) => {
        setProducts([toUiShape(created), ...products]);
        setIsFormOpen(false);
      })
      .catch((err) => {
        setSaveError(err.response?.data?.message || 'Failed to save product');
      });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Crop Catalog Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage listings, live inventory quantities, and direct wholesale buyer pricing.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setEditingProduct(null); setSaveError(''); setIsFormOpen(true); }}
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

      {loadError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {loadError}
        </div>
      )}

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
              onEdit={(p) => { setEditingProduct(p); setSaveError(''); setIsFormOpen(true); }}
              onDelete={(id) => setProducts(products.filter(p => p.id !== id))}
            />
          ) : (
            <ProductGridView
              products={filteredProducts}
              onView={setSelectedProduct}
              onEdit={(p) => { setEditingProduct(p); setSaveError(''); setIsFormOpen(true); }}
            />
          )}
        </>
      ) : (
        <InventorySyncLedger products={products} setProducts={setProducts} />
      )}

      {isFormOpen && (
        <div className="space-y-2">
          {saveError && (
            <div className="fixed top-4 right-4 z-[60] p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium shadow-lg max-w-sm">
              {saveError}
            </div>
          )}
          <ProductFormModal
            initialData={editingProduct}
            onClose={() => setIsFormOpen(false)}
            onSave={handleSaveProduct}
          />
        </div>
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
