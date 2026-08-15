import React, { useState, useEffect, useMemo } from 'react';
import ProductKpis from '../components/products/ProductKpis';
import ProductFilterBar from '../components/products/ProductFilterBar';
import ProductTableView from '../components/products/ProductTableView';
import ProductGridView from '../components/products/ProductGridView';
import ProductFormModal from '../components/products/ProductFormModal';
import ProductDetailModal from '../components/products/ProductDetailModal';
import ProductDeleteModal from '../components/products/ProductDeleteModal';
import InventorySyncLedger from '../components/products/InventorySyncLedger';
import { Plus, Sprout, Boxes } from 'lucide-react';
import { fetchMyProducts, createProduct, updateProduct, fetchCategories, deleteProduct } from '../../../../api/products';

// Maps a backend Product doc to the flat shape this page's UI already expects
const toUiShape = (p) => ({
  id: p._id,
  name: p.productName,
  category: p.categoryId?.categoryName || '',
  pricePerKg: p.unitPrice,
  quantityKg: p.quantityAvailable,
  harvestDate: p.harvestDate ? p.harvestDate.slice(0, 10) : '',
  // Batch 2 (frontend Inventory batch): now Low-Stock-aware — previously
  // this only ever produced 'Available'/'Out of Stock', so ProductFilterBar's
  // "Low Stock" status option and InventorySyncLedger's per-row status were
  // unreachable. Threshold comes from the product itself (backend defaults
  // it to 10 if the farmer never set one).
  status: p.status === 'Active'
    ? (p.quantityAvailable === 0
        ? 'Out of Stock'
        : p.quantityAvailable <= (p.lowStockThreshold ?? 10)
          ? 'Low Stock'
          : 'Available')
    : p.status,
  lowStockThreshold: p.lowStockThreshold ?? 10,
  location: '', // not modeled on Product yet — see ERD note
  // Batch 3 (frontend Wiring Plan) / File Uploads. Product.images is just
  // an array of '/uploads/products/...' URL strings (models/Product.js) —
  // resolved to absolute URLs at render time in ProductGridView /
  // ProductDetailModal, not here, so this stays a plain pass-through.
  images: p.images || [],
});

export default function ProductsCatalog() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [viewMode, setViewMode] = useState('table');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [deleteError, setDeleteError] = useState('');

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
  // Phase 2 / Step 2.2 (Product delete): the product pending confirmation,
  // not yet deleted — separate from selectedProduct (Quick View) so the two
  // modals can never fight over the same piece of state.
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchStatus = selectedStatus === 'All' || p.status === selectedStatus;
      return matchSearch && matchCat && matchStatus;
    });
  }, [products, searchQuery, selectedCategory, selectedStatus]);

  // Shared between create and edit — both send the same field shape to the
  // backend (createProductSchema / updateProductSchema, the latter just a
  // partial of the former). Returns null if the category name typed/selected
  // in the form doesn't match a seeded Category (same guard the create path
  // already had).
  const buildProductPayload = (data) => {
    const category = categories.find((c) => c.categoryName === data.category);
    if (!category) return null;
    return {
      categoryId: category._id,
      productName: data.name,
      unitPrice: data.pricePerKg,
      unit: 'kg',
      quantityAvailable: data.quantityKg,
      harvestDate: data.harvestDate,
      // Batch 2 (frontend Inventory batch) / plan step 3: round-trips the
      // threshold through the form instead of only ever existing
      // server-side with its schema default. Left undefined (dropped by
      // JSON.stringify) when the farmer leaves it blank, so the backend's
      // default of 10 applies on create and the existing value is left
      // alone on edit.
      lowStockThreshold: data.lowStockThreshold,
    };
  };

  const handleSaveProduct = (data) => {
    setSaveError('');

    const payload = buildProductPayload(data);
    if (!payload) {
      setSaveError(`Category "${data.category}" not found — has backend/seedCategories.js been run?`);
      return;
    }

    if (editingProduct) {
      // Batch 2 (frontend Inventory batch) / plan step 1: this used to only
      // patch local state. updateProduct already existed in api/products.js
      // and was already imported — just unused for this path.
      updateProduct(editingProduct.id, payload)
        .then((updated) => {
          setProducts(products.map(p => p.id === editingProduct.id ? toUiShape(updated) : p));
          setIsFormOpen(false);
        })
        .catch((err) => {
          setSaveError(err.response?.data?.message || 'Failed to update product');
        });
      return;
    }

    createProduct(payload)
      .then((created) => {
        setProducts([toUiShape(created), ...products]);
        setIsFormOpen(false);
      })
      .catch((err) => {
        setSaveError(err.response?.data?.message || 'Failed to save product');
      });
  };

  // Batch 3 (frontend Wiring Plan) / File Uploads. ProductFormModal owns the
  // upload/delete network calls itself (so it can show per-file progress and
  // errors inline) and reports back through this callback instead of the
  // parent re-fetching the whole product list after every image change.
  // addProductImage/deleteProductImage both return the FULL updated Product
  // doc, but it's not populated (no categoryId.categoryName) — running it
  // back through toUiShape here would blank out the category column, so
  // this only patches the one field that actually changed.
  const handleProductImagesUpdated = (productId, images) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, images } : p)));
  };

  // Opens the confirm modal rather than deleting immediately — matches the
  // existing FarmDeleteModal.jsx confirm-before-destroy convention elsewhere
  // in the farmer portal.
  const handleRequestDelete = (id) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setDeleteError('');
    setDeleteTarget(product);
  };

  const handleConfirmDelete = (id) => {
    setDeleteError('');
    deleteProduct(id)
      .then((result) => {
        if (result.hardDeleted) {
          setProducts((prev) => prev.filter((p) => p.id !== id));
        } else {
          // Had order history — backend deactivated it instead of removing
          // it. Reflect that locally rather than pretending it's gone.
          setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Inactive' } : p)));
        }
        setDeleteTarget(null);
      })
      .catch((err) => {
        setDeleteError(err.response?.data?.message || 'Failed to delete product');
        setDeleteTarget(null);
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
      {deleteError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {deleteError}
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
              onDelete={handleRequestDelete}
            />
          ) : (
            <ProductGridView
              products={filteredProducts}
              onView={setSelectedProduct}
              onEdit={(p) => { setEditingProduct(p); setSaveError(''); setIsFormOpen(true); }}
              onDelete={handleRequestDelete}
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
            onImagesUpdated={handleProductImagesUpdated}
          />
        </div>
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {deleteTarget && (
        <ProductDeleteModal
          product={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
