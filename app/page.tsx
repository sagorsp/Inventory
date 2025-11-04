"use client";

import React, { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import Link from 'next/link'; // Import Link
import {
  Plus, Edit, Trash2, X, Loader2, Smartphone,
  History, ShoppingCart, Info, LayoutDashboard, Search,
  Package, ClipboardList, FileText, ShoppingBag // New Icon
} from 'lucide-react';

// Import all our components
import { Modal } from '@/components/Modal';
import { ProfitCard } from '@/components/ProfitCard';
import { PhoneFormFields } from '@/components/PhoneFormFields';
import { formatCurrency, formatDate } from '@/lib/utils';

// SWR Fetcher
const fetcher = (url: string) => fetch(url).then((res) => res.json());

// --- Main App Component ---
export default function App() {
  // App state
  const [currentTab, setCurrentTab] = useState('dashboard'); // 'dashboard', 'inventory', 'sales', 'purchase'
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [isAddFormVisible, setIsAddFormVisible] = useState(false);

  // Editing state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentPhone, setCurrentPhone] = useState<any>(null);

  // Sale state
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [phoneToSell, setPhoneToSell] = useState<any>(null);
  const [editableSalePrice, setEditableSalePrice] = useState(0);
  const [editableCostPrice, setEditableCostPrice] = useState(0);
  
  // SWR global mutation hook
  const { mutate } = useSWRConfig();

  // --- Data Fetching ---
  const { data: dashboardData, isLoading: isLoadingDashboard } = useSWR('/api/dashboard', fetcher);
  const { data: inventoryData, isLoading: isLoadingInventory } = useSWR('/api/products', fetcher);
  const { data: salesData, isLoading: isLoadingSales } = useSWR('/api/sales', fetcher);
  const { data: purchaseData, isLoading: isLoadingPurchases } = useSWR('/api/purchases', fetcher); // <-- NEW

  // Get data from SWR cache
  const inventory = inventoryData?.data || [];
  const sales = salesData?.data || [];
  const purchases = purchaseData?.data || []; // <-- NEW
  const dashboardStats = dashboardData?.data || {};

  // --- Helper Functions ---
  const clearError = () => setError(null);

  const refetchAll = () => {
    // Tell SWR to refetch all data
    mutate('/api/dashboard');
    mutate('/api/products');
    mutate('/api/sales');
    mutate('/api/purchases'); // <-- NEW
  }

  // --- CRUD Handlers (Inventory) ---

  const handleAddPhone = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    const formData = new FormData(e.currentTarget);
    const newPhone = {
      imei: formData.get('imei'),
      model: formData.get('model'),
      storage: formData.get('storage'),
      color: formData.get('color'),
      costPrice: Number(formData.get('costPrice')),
      sellingPrice: Number(formData.get('sellingPrice')),
      vendorName: formData.get('vendorName'), // <-- NEW
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPhone),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      
      setIsAddFormVisible(false);
      refetchAll(); // Refetch all data
      
    } catch (e: any) {
      setError(`Failed to add phone: ${e.message}`);
    }
  };

  const openEditModal = (phone: any) => {
    setCurrentPhone(phone);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setCurrentPhone(null);
    setIsEditModalOpen(false);
  };

  const handleEditPhone = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    if (!currentPhone) return;

    const formData = new FormData(e.currentTarget);
    const updatedPhone = {
      model: formData.get('model'),
      storage: formData.get('storage'),
      color: formData.get('color'),
      costPrice: Number(formData.get('costPrice')),
      sellingPrice: Number(formData.get('sellingPrice')),
      vendorName: formData.get('vendorName'), // <-- NEW
    };

    try {
      const res = await fetch(`/api/products/${currentPhone._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPhone),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);

      closeEditModal();
      refetchAll();

    } catch (e: any) {
      setError(`Failed to update phone: ${e.message}`);
    }
  };

  const handleDeletePhone = async (id: string) => {
    clearError();
    if (!confirm("Are you sure you want to delete this phone?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error);

      refetchAll();
      
    } catch (e: any) {
      setError(`Failed to delete phone: ${e.message}`);
    }
  };

  // --- Sale Handlers ---

  const openSaleModal = (phone: any) => {
    setPhoneToSell(phone);
    setEditableSalePrice(phone.sellingPrice);
    setEditableCostPrice(phone.costPrice);
    setIsSaleModalOpen(true);
  };

  const closeSaleModal = () => {
    setPhoneToSell(null);
    setIsSaleModalOpen(false);
  };

  const handleConfirmSale = async () => {
    clearError();
    if (!phoneToSell) return;

    const profit = editableSalePrice - editableCostPrice;

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: phoneToSell._id,
          imei: phoneToSell.imei,
          model: phoneToSell.model,
          storage: phoneToSell.storage,
          color: phoneToSell.color,
          costPrice: editableCostPrice,
          sellingPrice: editableSalePrice,
          profit: profit,
        }),
      });
      
      const result = await res.json();
      if (!result.success) throw new Error(result.error);

      closeSaleModal();
      refetchAll();
      
    } catch (e: any) {
      setError(`Failed to process sale: ${e.message}`);
    }
  };
  
  // --- Filtered Inventory for Search ---
  const filteredInventory = inventory.filter((phone: any) => 
    phone.imei?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    phone.model?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 font-inter text-gray-900">
      {/* --- Header --- */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Smartphone className="mr-3 text-blue-600" size={28} />
            Phone Shop Inventory
          </h1>
        </div>
        {/* --- Tabs --- */}
        <nav className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8">
              <TabButton
                icon={<LayoutDashboard size={18} />}
                label="Dashboard"
                isActive={currentTab === 'dashboard'}
                onClick={() => setCurrentTab('dashboard')}
              />
              <TabButton
                icon={<Package size={18} />}
                label="Inventory"
                isActive={currentTab === 'inventory'}
                onClick={() => setCurrentTab('inventory')}
              />
              <TabButton
                icon={<History size={18} />}
                label="Sales History"
                isActive={currentTab === 'sales'}
                onClick={() => setCurrentTab('sales')}
              />
              {/* --- NEW PURCHASE TAB --- */}
              <TabButton
                icon={<ShoppingBag size={18} />}
                label="Purchase History"
                isActive={currentTab === 'purchase'}
                onClick={() => setCurrentTab('purchase')}
              />
            </div>
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* --- Error Display --- */}
        {error && (
          <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md relative" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
            <button 
              onClick={clearError} 
              className="absolute top-0 bottom-0 right-0 px-4 py-3"
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}
        
        {/* --- Add Phone Form --- */}
        {isAddFormVisible && (
          <div className="mb-6 p-6 bg-white rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Add New Phone</h2>
            <form onSubmit={handleAddPhone} className="space-y-4">
              <PhoneFormFields />
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAddFormVisible(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Add Phone
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- DASHBOARD TAB --- */}
        {currentTab === 'dashboard' && !isAddFormVisible && (
          <div className="space-y-6">
            {isLoadingDashboard ? <Loader2 className="animate-spin" /> : (
              <>
                {/* Quick Actions */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <DashboardButton
                      icon={<Plus size={24} />}
                      label="Add Product"
                      onClick={() => setIsAddFormVisible(true)}
                    />
                    <DashboardButton
                      icon={<ClipboardList size={24} />}
                      label="Stock Report"
                      onClick={() => setCurrentTab('inventory')}
                    />
                    <DashboardButton
                      icon={<FileText size={24} />}
                      label="Sales Report"
                      onClick={() => setCurrentTab('sales')}
                    />
                    <DashboardButton
                      icon={<ShoppingBag size={24} />}
                      label="Purchase Report"
                      onClick={() => setCurrentTab('purchase')}
                    />
                  </div>
                </div>

                {/* Today's Report */}
                {/* ... (this section is unchanged) ... */}
                 <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Today's Report</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ProfitCard title="Today's Sales" value={formatCurrency(dashboardStats.todaysRevenue)} color="blue" />
                    <ProfitCard title="Today's Profit" value={formatCurrency(dashboardStats.todaysProfit)} color="green" />
                    <ProfitCard title="Units Sold Today" value={dashboardStats.todaysSalesCount} color="yellow" />
                  </div>
                </div>
                {/* Account Summary */}
                {/* ... (this section is unchanged) ... */}
                 <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Account Summary (All Time)</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ProfitCard title="Total Revenue" value={formatCurrency(dashboardStats.totalRevenue)} color="blue" />
                    <ProfitCard title="Total Cost of Goods" value={formatCurrency(dashboardStats.totalCost)} color="yellow" />
                    <ProfitCard title="Total Profit" value={formatCurrency(dashboardStats.totalProfit)} color="green" />
                  </div>
                </div>
                {/* Stock Summary */}
                {/* ... (this section is unchanged) ... */}
                 <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Stock Summary</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ProfitCard title="Total Items in Stock" value={dashboardStats.totalStockItems} color="blue" />
                    <ProfitCard title="Total Stock Value (Cost)" value={formatCurrency(dashboardStats.totalStockValue)} color="yellow" />
                    <ProfitCard title="Distinct Product Lines" value={dashboardStats.distinctProductLines} color="green" />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* --- INVENTORY TAB --- */}
        {currentTab === 'inventory' && !isAddFormVisible && (
          <div>
            {/* Search Bar */}
            <div className="mb-4">
            {/* ... (this section is unchanged) ... */}
             <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Search by IMEI or Model</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  name="search"
                  id="search"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter IMEI or model name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Inventory List */}
            <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 p-6 border-b border-gray-200">
                Current Inventory ({filteredInventory.length} {filteredInventory.length === 1 ? 'item' : 'items'})
              </h2>
              
              {isLoadingInventory ? <Loader2 className="animate-spin m-6" /> : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Vendor</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Cost Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Selling Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredInventory.map((phone: any) => (
                        <tr key={phone._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{phone.model}</div>
                            <div className="text-sm text-gray-500">IMEI: {phone.imei}</div>
                            <div className="text-sm text-gray-500">{phone.storage} / {phone.color}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">{phone.vendorName}</td>
                          <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell text-sm text-red-600">{formatCurrency(phone.costPrice)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">{formatCurrency(phone.sellingPrice)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() => openSaleModal(phone)}
                                className="text-green-600 hover:text-green-900"
                                aria-label="Sell item"
                              >
                                <ShoppingCart size={18} />
                              </button>
                              <button
                                onClick={() => openEditModal(phone)}
                                className="text-blue-600 hover:text-blue-900"
                                aria-label="Edit item"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => handleDeletePhone(phone._id)}
                                className="text-red-600 hover:text-red-900"
                                aria-label="Delete item"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- SALES HISTORY TAB --- */}
        {currentTab === 'sales' && !isAddFormVisible && (
           <div>
            {/* ... (this section is unchanged) ... */}
             <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 p-6 border-b border-gray-200">
                Sales History ({sales.length} {sales.length === 1 ? 'sale' : 'sales'})
              </h2>
              
              {isLoadingSales ? <Loader2 className="animate-spin m-6" /> : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Selling Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Cost Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {sales.map((sale: any) => (
                        <tr key={sale._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(sale.saleDate)}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{sale.model}</div>
                            <div className="text-sm text-gray-500">IMEI: {sale.imei}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{formatCurrency(sale.sellingPrice)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 hidden sm:table-cell">{formatCurrency(sale.costPrice)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-bold">{formatCurrency(sale.profit)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                            <Link
                              href={`/sales/${sale._id}`}
                              target="_blank"
                              className="text-blue-600 hover:text-blue-900"
                              title="View Invoice"
                            >
                              <FileText size={18} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- NEW PURCHASE HISTORY TAB --- */}
        {currentTab === 'purchase' && !isAddFormVisible && (
          <div>
            <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 p-6 border-b border-gray-200">
                Purchase History ({purchases.length} {purchases.length === 1 ? 'item' : 'items'})
              </h2>
              
              {isLoadingPurchases ? <Loader2 className="animate-spin m-6" /> : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchase Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost Price</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {purchases.map((item: any) => (
                        <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(item.purchaseDate)}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{item.model}</div>
                            <div className="text-sm text-gray-500">IMEI: {item.imei}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.vendorName}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{formatCurrency(item.costPrice)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

      </main>
      
      {/* --- Edit Modal --- */}
      <Modal isOpen={isEditModalOpen} onClose={closeEditModal} size="lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Edit Phone</h3>
        {currentPhone && (
          <form onSubmit={handleEditPhone} className="space-y-4">
            {/* This component no longer has 'quantity' */}
            <PhoneFormFields defaultValues={currentPhone} /> 
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={closeEditModal}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>
      
      {/* --- Confirm Sale Modal --- */}
      <Modal isOpen={isSaleModalOpen} onClose={closeSaleModal} size="sm">
        {/* ... (this modal's code is unchanged) ... */}
         <h3 className="text-xl font-semibold mb-4 text-gray-800">Confirm Sale</h3>
          {phoneToSell && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Are you sure you want to sell <strong>{phoneToSell.model}</strong>?
              </p>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Selling Price (BDT)</label>
                <input
                  type="number"
                  value={editableSalePrice}
                  onChange={(e) => setEditableSalePrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-green-600 font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Cost Price (BDT)</label>
                <input
                  type="number"
                  value={editableCostPrice}
                  onChange={(e) => setEditableCostPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-red-600"
                />
              </div>
              
              <div className="p-3 bg-gray-50 rounded-md border border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">Profit:</span>
                  <span className="font-bold text-blue-600">
                    {formatCurrency(editableSalePrice - editableCostPrice)}
                  </span>
                </div>
              </div>
              
              <p className="text-sm text-gray-500 flex">
                <Info size={16} className="mr-2 flex-shrink-0 mt-0.5" />
                This will **permanently remove** the item from inventory and create a new sale record.
              </p>
                <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeSaleModal}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSale}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                >
                  Confirm Sale
                </button>
              </div>
            </div>
          )}
      </Modal>
    </div>
  );
}

// --- Helper TabButton Component ---
// ... (this component is unchanged) ...
const TabButton = ({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-1 py-4 text-sm font-medium border-b-2 transition-colors ${
      isActive
        ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

// --- Helper DashboardButton Component ---
// ... (this component is unchanged) ...
const DashboardButton = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center justify-center p-6 bg-white rounded-lg shadow-md border border-gray-200 text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-all duration-200"
  >
    <div className="mb-2 p-3 rounded-full bg-blue-100 text-blue-600">
      {icon}
    </div>
    <span className="text-sm font-medium">{label}</span>
  </button>
);