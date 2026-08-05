// src/components/farm/useFarmLogic.js
import { useState, useMemo } from 'react';

const initialFarms = [
  {
    id: 'farm-1',
    name: 'Green Valley Organic Agro',
    registrationNumber: 'DEC-DBL-2024-8842',
    farmerName: 'Sunil Bandara',
    district: 'Matale',
    province: 'Central Province',
    hubDistance: '14 km from Dambulla DEC',
    farmingType: 'Organic / GAP Certified',
    establishedYear: '2015',
    phone: '+94 77 123 4567',
    email: 'sunil.bandara@greenvalley.lk',
    address: 'No. 42, A9 Main Road, Dambulla',
    bio: 'Supplying top-quality wholesale vegetables directly to Dambulla DEC. Specializing in high-grade Bell Peppers, Carrots, and Green Chilies with full physical dispatch tracking.',
    completionPercentage: 85,
    isVerified: true,
    rating: 4.85,
    totalOrders: 1420,
    totalCrops: 12,
  },
  {
    id: 'farm-2',
    name: 'Dambulla Highland Crops',
    registrationNumber: 'DEC-DBL-2025-1092',
    farmerName: 'Kavinda Perera',
    district: 'Dambulla',
    province: 'Central Province',
    hubDistance: '5 km from Dambulla DEC',
    farmingType: 'Conventional Commercial',
    establishedYear: '2019',
    phone: '+94 71 987 6543',
    email: 'kavinda@highlandcrops.lk',
    address: 'Lot 18, Dambulla Market Road',
    bio: 'High-volume wholesale cultivator for Red Onions and Fresh Potato yields.',
    completionPercentage: 70,
    isVerified: true,
    rating: 4.60,
    totalOrders: 680,
    totalCrops: 6,
  }
];

export const useFarmLogic = () => {
  const [farms, setFarms] = useState(initialFarms);
  const [selectedFarmId, setSelectedFarmId] = useState(initialFarms[0]?.id || null);
  
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const [farmToDelete, setFarmToDelete] = useState(null);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Active Selected Farm object
  const activeFarm = useMemo(() => {
    return farms.find((f) => f.id === selectedFarmId) || farms[0] || null;
  }, [farms, selectedFarmId]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ADD NEW FARM
  const handleCreateFarm = (newFarmData) => {
    setIsSaving(true);
    setTimeout(() => {
      const generatedId = `farm-${Date.now()}`;
      const createdFarm = {
        ...newFarmData,
        id: generatedId,
        registrationNumber: `DEC-DBL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        completionPercentage: 60,
        isVerified: false,
        rating: 5.0,
        totalOrders: 0,
        totalCrops: 0,
      };

      setFarms((prev) => [createdFarm, ...prev]);
      setSelectedFarmId(generatedId);
      setIsSaving(false);
      setIsCreateDrawerOpen(false);
      showToast(`Farm "${createdFarm.name}" added successfully!`);
    }, 500);
  };

  // UPDATE ACTIVE FARM
  const handleSaveProfile = (updatedData) => {
    setIsSaving(true);
    setTimeout(() => {
      setFarms((prev) =>
        prev.map((f) => (f.id === selectedFarmId ? { ...f, ...updatedData } : f))
      );
      setIsSaving(false);
      setIsEditDrawerOpen(false);
      showToast('Farm profile updated successfully!');
    }, 500);
  };

  // DELETE FARM
  const handleDeleteFarm = (idToDelete) => {
    const farmName = farms.find((f) => f.id === idToDelete)?.name;
    const remaining = farms.filter((f) => f.id !== idToDelete);
    
    setFarms(remaining);
    setFarmToDelete(null);

    if (remaining.length > 0) {
      setSelectedFarmId(remaining[0].id);
    } else {
      setSelectedFarmId(null);
    }

    showToast(`Farm "${farmName}" removed successfully.`);
  };

  return {
    farms,
    activeFarm,
    selectedFarmId,
    setSelectedFarmId,
    isEditDrawerOpen,
    setIsEditDrawerOpen,
    isCreateDrawerOpen,
    setIsCreateDrawerOpen,
    farmToDelete,
    setFarmToDelete,
    activeTab,
    setActiveTab,
    isSaving,
    toastMessage,
    handleCreateFarm,
    handleSaveProfile,
    handleDeleteFarm,
  };
};