import React, { useState, useMemo } from 'react';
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
import { adminCategories, adminProducts, adminPromotions, adminAdvertisements } from '../../../data/adminMockData';

export default function MarketplaceHub() {
  const [activeTab, setActiveTab] = useState('categories');
  const { logAction } = useAuditLog();

  const [categories, setCategories] = useState(adminCategories);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  const [products, setProducts] = useState(adminProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [removingProduct, setRemovingProduct] = useState(null);

  const [promotions, setPromotions] = useState(adminPromotions);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [showPromotionForm, setShowPromotionForm] = useState(false);

  const [ads, setAds] = useState(adminAdvertisements);
  const [editingAd, setEditingAd] = useState(null);
  const [showAdForm, setShowAdForm] = useState(false);

  const filteredProducts = useMemo(() => products.filter(p => {
    const matchesSearch = `${p.name} ${p.farmer}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  }), [products, searchQuery, selectedStatus]);

  const saveCategory = (cat) => {
    setCategories(prev => prev.some(c => c.id === cat.id) ? prev.map(c => c.id === cat.id ? cat : c) : [...prev, cat]);
    logAction('SAVE_CATEGORY', `Category #${cat.id}`);
    setShowCategoryForm(false); setEditingCategory(null);
  };
  const deleteCategory = (cat) => {
    setCategories(prev => prev.filter(c => c.id !== cat.id));
    logAction('DELETE_CATEGORY', `Category #${cat.id}`);
  };

  const confirmRemoveProduct = (product, reason) => {
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: 'Removed' } : p));
    logAction('REMOVE_PRODUCT', `Product #${product.id} — ${reason}`);
    setRemovingProduct(null);
  };
  const restoreProduct = (product) => {
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: 'Active' } : p));
    logAction('RESTORE_PRODUCT', `Product #${product.id}`);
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
        <CategoryTableView
          categories={categories}
          onAdd={() => { setEditingCategory(null); setShowCategoryForm(true); }}
          onEdit={(c) => { setEditingCategory(c); setShowCategoryForm(true); }}
          onDelete={deleteCategory}
        />
      )}

      {activeTab === 'products' && (
        <>
          <ProductOversightKpis products={products} />
          <ProductOversightFilterBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus} />
          <ProductOversightTableView products={filteredProducts} onRemove={setRemovingProduct} onRestore={restoreProduct} />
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