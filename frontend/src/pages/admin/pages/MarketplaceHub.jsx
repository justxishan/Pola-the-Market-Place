
import React, { useState, useEffect, useCallback } from 'react';
import MarketplaceNavTabs from '../components/marketplace/MarketplaceNavTabs';
import CategoryTableView from '../components/marketplace/CategoryTableView';
import CategoryFormModal from '../components/marketplace/CategoryFormModal';
import ProductOversightKpis from '../components/marketplace/ProductOversightKpis';
import ProductOversightFilterBar from '../components/marketplace/ProductOversightFilterBar';
import ProductOversightTableView from '../components/marketplace/ProductOversightTableView';
import ProductRemovalModal from '../components/marketplace/ProductRemovalModal';
import PromotionTableView from '../components/marketplace/PromotionTableView';
import PromotionFormModal from '../components/marketplace/PromotionFormModal';
import AdCampaignTableView from '../components/marketplace/AdCampaignTableView';
import AdCampaignFormModal from '../components/marketplace/AdCampaignFormModal';
import useAuditLog from '../hooks/useAuditLog';
import { adminPromotions, adminAdvertisements } from '../../../data/adminMockData';
import * as adminApi from '../../../api/admin';

// Admin Portal Batch 7 — Marketplace Management, wired to the real
// GET/POST/PUT/DELETE /api/admin/categories and GET/PATCH
// /api/admin/products endpoints. Same normalize-at-the-page-level pattern
// Batch 6's UserManagementHub used: fetch once, translate the API shape
// into the field names CategoryTableView / CategoryFormModal /
// ProductOversightTableView / ProductOversightKpis / ProductRemovalModal
// were already built against, so none of those components need to change.
//
// Promotions and Advertisements stay on mock data, unwired — no
// Promotion/AdCampaign backend model exists (see the batch plan: scoped
// out deliberately as a separate future feature, same as the Farmer plan
// treated Marketing).
export default function MarketplaceHub() {
  const [activeTab, setActiveTab] = useState('categories');
  const { logAction } = useAuditLog();

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [categoryActionError, setCategoryActionError] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [productActionError, setProductActionError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [removingProduct, setRemovingProduct] = useState(null);

  const [promotions, setPromotions] = useState(adminPromotions);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [showPromotionForm, setShowPromotionForm] = useState(false);

  const [ads, setAds] = useState(adminAdvertisements);
  const [editingAd, setEditingAd] = useState(null);
  const [showAdForm, setShowAdForm] = useState(false);

  // adminApi.listCategories() already returns each category's live
  // productCount (computed server-side via aggregation) — see
  // adminService.listCategories.
  const normalizeCategory = (c) => ({
    id: c._id,
    name: c.categoryName,
    description: c.description || '',
    productCount: c.productCount || 0,
  });

  // Product oversight has no moderation-flag feature backing it yet, so
  // `flagged` — a field the mock data + table/KPI views already render —
  // stays false for every real product until that feature exists.
  // Backend status 'Inactive' is what admin removal produces; the table
  // view's mock data called that state 'Removed', so map it here rather
  // than touch the table/KPI components' status strings.
  const normalizeProduct = (p) => ({
    id: p._id,
    name: p.productName,
    farmer: p.farmerId?.userId ? `${p.farmerId.userId.firstName} ${p.farmerId.userId.lastName}` : (p.farmerId?.farmName || '—'),
    category: p.categoryId?.categoryName || '—',
    price: p.unitPrice,
    status: p.status === 'Inactive' ? 'Removed' : p.status,
    flagged: false,
  });

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError('');
    try {
      const result = await adminApi.listCategories();
      setCategories(result.map(normalizeCategory));
    } catch (err) {
      setCategoriesError(err.response?.data?.message || 'Failed to load categories.');
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      // Fetched unfiltered — ProductOversightKpis needs true overall
      // counts, and search/status filtering happens client-side over this
      // same list (same as the mock-data version this replaces), so one
      // fetch serves both the KPI strip and the table.
      const result = await adminApi.listAllProducts({ limit: 200 });
      setProducts(result.items.map(normalizeProduct));
    } catch (err) {
      setProductsError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => { loadCategories(); }, [loadCategories]);
  useEffect(() => { loadProducts(); }, [loadProducts]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = `${p.name} ${p.farmer}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const saveCategory = async (form) => {
    setCategoryActionError('');
    try {
      if (editingCategory) {
        await adminApi.updateCategory(editingCategory.id, { categoryName: form.name, description: form.description });
        logAction('SAVE_CATEGORY', `Category #${editingCategory.id}`);
      } else {
        const created = await adminApi.createCategory({ categoryName: form.name, description: form.description });
        logAction('SAVE_CATEGORY', `Category #${created._id}`);
      }
      setShowCategoryForm(false);
      setEditingCategory(null);
      await loadCategories();
    } catch (err) {
      setCategoryActionError(err.response?.data?.message || 'Failed to save this category.');
    }
  };

  const deleteCategory = async (cat) => {
    setCategoryActionError('');
    try {
      await adminApi.deleteCategory(cat.id);
      logAction('DELETE_CATEGORY', `Category #${cat.id}`);
      await loadCategories();
    } catch (err) {
      // Most likely a 409 — category still has products assigned to it.
      setCategoryActionError(err.response?.data?.message || 'Failed to delete this category.');
    }
  };

  const confirmRemoveProduct = async (product, reason) => {
    setProductActionError('');
    try {
      await adminApi.removeProduct(product.id, reason);
      logAction('REMOVE_PRODUCT', `Product #${product.id} — ${reason}`);
      setRemovingProduct(null);
      await loadProducts();
    } catch (err) {
      setProductActionError(err.response?.data?.message || 'Failed to remove this listing.');
    }
  };

  const restoreProduct = async (product) => {
    setProductActionError('');
    try {
      await adminApi.restoreProduct(product.id);
      logAction('RESTORE_PRODUCT', `Product #${product.id}`);
      await loadProducts();
    } catch (err) {
      setProductActionError(err.response?.data?.message || 'Failed to restore this listing.');
    }
  };

  const savePromotion = (promo) => {
    setPromotions(prev => prev.some(p => p.id === promo.id) ? prev.map(p => p.id === promo.id ? promo : p) : [...prev, promo]);
    logAction('SAVE_PROMOTION', `Promotion #${promo.id}`);
    setShowPromotionForm(false); setEditingPromotion(null);
  };
  const deletePromotion = (promo) => {
    setPromotions(prev => prev.filter(p => p.id !== promo.id));
    logAction('DELETE_PROMOTION', `Promotion #${promo.id}`);
  };

  const saveAd = (ad) => {
    setAds(prev => prev.some(a => a.id === ad.id) ? prev.map(a => a.id === ad.id ? ad : a) : [...prev, ad]);
    logAction('SAVE_AD', `Ad #${ad.id}`);
    setShowAdForm(false); setEditingAd(null);
  };
  const deleteAd = (ad) => {
    setAds(prev => prev.filter(a => a.id !== ad.id));
    logAction('DELETE_AD', `Ad #${ad.id}`);
  };

  return (
    <div className="space-y-6">
      <MarketplaceNavTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'categories' && (
        <>
          {(categoriesError || categoryActionError) && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">
              {categoriesError || categoryActionError}
            </div>
          )}
          {categoriesLoading && categories.length === 0 ? (
            <div className="text-xs text-slate-500 font-medium p-4">Loading categories…</div>
          ) : (
            <CategoryTableView
              categories={categories}
              onAdd={() => { setCategoryActionError(''); setEditingCategory(null); setShowCategoryForm(true); }}
              onEdit={(c) => { setCategoryActionError(''); setEditingCategory(c); setShowCategoryForm(true); }}
              onDelete={deleteCategory}
            />
          )}
        </>
      )}

      {activeTab === 'products' && (
        <>
          {(productsError || productActionError) && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 font-medium">
              {productsError || productActionError}
            </div>
          )}
          <ProductOversightKpis products={products} />
          <ProductOversightFilterBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus} />
          {productsLoading && products.length === 0 ? (
            <div className="text-xs text-slate-500 font-medium p-4">Loading products…</div>
          ) : (
            <ProductOversightTableView products={filteredProducts} onRemove={setRemovingProduct} onRestore={restoreProduct} />
          )}
        </>
      )}

      {activeTab === 'promotions' && (
        <PromotionTableView
          promotions={promotions}
          onAdd={() => { setEditingPromotion(null); setShowPromotionForm(true); }}
          onEdit={(p) => { setEditingPromotion(p); setShowPromotionForm(true); }}
          onDelete={deletePromotion}
        />
      )}

      {activeTab === 'ads' && (
        <AdCampaignTableView
          ads={ads}
          onAdd={() => { setEditingAd(null); setShowAdForm(true); }}
          onEdit={(a) => { setEditingAd(a); setShowAdForm(true); }}
          onDelete={deleteAd}
        />
      )}

      {showCategoryForm && <CategoryFormModal category={editingCategory} onClose={() => setShowCategoryForm(false)} onSave={saveCategory} />}
      {removingProduct && <ProductRemovalModal product={removingProduct} onClose={() => setRemovingProduct(null)} onConfirm={confirmRemoveProduct} />}
      {showPromotionForm && <PromotionFormModal promotion={editingPromotion} onClose={() => setShowPromotionForm(false)} onSave={savePromotion} />}
      {showAdForm && <AdCampaignFormModal ad={editingAd} onClose={() => setShowAdForm(false)} onSave={saveAd} />}
    </div>
  );
}
