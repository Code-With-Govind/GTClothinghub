import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import SEO from '../../components/common/SEO';
import { useSettings } from '../../context/SettingsContext';
import api from '../../services/api';

const DEFAULT_ADDRESS = {
  street: 'Online Store (No Walk-in Outlet), Sector 2, Airoli',
  city: 'Navi Mumbai',
  state: 'Maharashtra',
  pincode: '400708',
  country: 'India',
};

export default function WebsiteSettingsPage() {
  const { settings, refreshSettings } = useSettings();
  const [formData, setFormData] = useState({
    storeName: '',
    brandName: '',
    proprietorName: '',
    supportEmail: '',
    supportPhone: '',
    address: { ...DEFAULT_ADDRESS },
    businessMode: 'PRE_REGISTRATION',
    gstin: '',
    gstRatePercentage: 5,
    shippingFee: 0,
    freeShippingThreshold: 0,
    codEnabled: true,
    codExtraFee: 49,
    termsConditions: '',
    privacyPolicy: '',
    shippingPolicy: '',
    returnPolicy: '',
    customDesignEnabled: false,
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (settings) {
      setFormData({
        storeName: settings.storeName || '',
        brandName: settings.brandName || '',
        proprietorName: settings.proprietorName || '',
        supportEmail: settings.supportEmail || '',
        supportPhone: settings.supportPhone || '',
        address: {
          street: settings.address?.street || DEFAULT_ADDRESS.street,
          city: settings.address?.city || DEFAULT_ADDRESS.city,
          state: settings.address?.state || DEFAULT_ADDRESS.state,
          pincode: settings.address?.pincode || DEFAULT_ADDRESS.pincode,
          country: settings.address?.country || DEFAULT_ADDRESS.country,
        },
        businessMode: settings.businessMode || 'PRE_REGISTRATION',
        gstin: settings.gstin || '',
        gstRatePercentage: settings.gstRatePercentage ?? 5,
        shippingFee: settings.shippingFee ?? 0,
        freeShippingThreshold: settings.freeShippingThreshold ?? 0,
        codEnabled: settings.codEnabled !== false,
        codExtraFee: settings.codExtraFee ?? 49,
        termsConditions: settings.termsConditions || '',
        privacyPolicy: settings.privacyPolicy || '',
        shippingPolicy: settings.shippingPolicy || '',
        returnPolicy: settings.returnPolicy || '',
        customDesignEnabled: Boolean(settings.customDesignEnabled),
      });
    }
  }, [settings]);

  const updateAddress = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.put('/settings', formData);
      await refreshSettings();
      setMessage('Settings updated successfully');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F5F0]">
      <SEO title="Website Settings" />
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto max-w-4xl">
        <div className="border-b border-neutral-200 pb-6">
          <span className="text-xs font-bold text-[#C8A96B] tracking-widest uppercase font-mono">Store Configuration</span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] uppercase font-display tracking-tight">Store Settings & Business Compliance</h1>
        </div>

        {message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-bold">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-6">
          {/* 1. Business Compliance Section */}
          <div className="space-y-4 border-b border-neutral-200 pb-6">
            <h3 className="font-bold text-sm text-[#171717] uppercase font-display">1. Tax Compliance & Business Mode</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Business Compliance Mode</label>
                <select
                  value={formData.businessMode}
                  onChange={(e) => setFormData({ ...formData, businessMode: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                >
                  <option value="PRE_REGISTRATION">PRE_REGISTRATION (Pre-GST Bill of Sale)</option>
                  <option value="GST_REGISTERED">GST_REGISTERED (GST Tax Invoices)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">GSTIN (Optional until registered)</label>
                <input
                  type="text"
                  value={formData.gstin}
                  onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                  placeholder="27AAAAA0000A1Z5"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] uppercase font-mono focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>

          {/* 2. Store Brand & Contact Details */}
          <div className="space-y-4 border-b border-neutral-200 pb-6">
            <h3 className="font-bold text-sm text-[#171717] uppercase font-display">2. Storefront Identity & Contact</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Brand Name</label>
                <input
                  type="text"
                  value={formData.brandName}
                  onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Proprietor / Owner Name</label>
                <input
                  type="text"
                  value={formData.proprietorName}
                  onChange={(e) => setFormData({ ...formData, proprietorName: e.target.value })}
                  placeholder="Your Full Name"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Support Email</label>
                <input
                  type="email"
                  value={formData.supportEmail}
                  onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
                  placeholder="businessgt2014@gmail.com"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Support Phone Number</label>
                <input
                  type="tel"
                  value={formData.supportPhone}
                  onChange={(e) => setFormData({ ...formData, supportPhone: e.target.value })}
                  placeholder="+91 XXXXXXXXXX"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] font-mono focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>

          {/* 3. Operating / Contact Address */}
          <div className="space-y-4 border-b border-neutral-200 pb-6">
            <h3 className="font-bold text-sm text-[#171717] uppercase font-display">3. Store / Operating Address</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Locality / Area / Address Line</label>
                <input
                  type="text"
                  value={formData.address.street}
                  onChange={(e) => updateAddress('street', e.target.value)}
                  placeholder="Online Store, Sector 2, Airoli"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#171717] uppercase mb-1">City</label>
                  <input
                    type="text"
                    value={formData.address.city}
                    onChange={(e) => updateAddress('city', e.target.value)}
                    placeholder="Navi Mumbai"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] uppercase mb-1">State</label>
                  <input
                    type="text"
                    value={formData.address.state}
                    onChange={(e) => updateAddress('state', e.target.value)}
                    placeholder="Maharashtra"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] uppercase mb-1">PIN Code</label>
                  <input
                    type="text"
                    value={formData.address.pincode}
                    onChange={(e) => updateAddress('pincode', e.target.value)}
                    placeholder="400708"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] font-mono focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Shipping & COD Controls */}
          <div className="space-y-4 border-b border-neutral-200 pb-6">
            <h3 className="font-bold text-sm text-[#171717] uppercase font-display">4. Shipping & Payment Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Base Shipping Fee (₹)</label>
                <input
                  type="number"
                  value={formData.shippingFee}
                  onChange={(e) => setFormData({ ...formData, shippingFee: Number(e.target.value) })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Free Shipping Threshold (₹)</label>
                <input
                  type="number"
                  value={formData.freeShippingThreshold}
                  onChange={(e) => setFormData({ ...formData, freeShippingThreshold: Number(e.target.value) })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">COD Enabled</label>
                <select
                  value={formData.codEnabled ? 'true' : 'false'}
                  onChange={(e) => setFormData({ ...formData, codEnabled: e.target.value === 'true' })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                >
                  <option value="true">Enabled</option>
                  <option value="false">Disabled</option>
                </select>
              </div>
            </div>
          </div>

          {/* 5. Legal & Store Policies */}
          <div className="space-y-4 border-b border-neutral-200 pb-6">
            <h3 className="font-bold text-sm text-[#171717] uppercase font-display">5. Legal & Store Policies</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Terms & Conditions</label>
                <textarea
                  rows={3}
                  value={formData.termsConditions}
                  onChange={(e) => setFormData({ ...formData, termsConditions: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Privacy Policy</label>
                <textarea
                  rows={3}
                  value={formData.privacyPolicy}
                  onChange={(e) => setFormData({ ...formData, privacyPolicy: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Shipping Policy</label>
                <textarea
                  rows={2}
                  value={formData.shippingPolicy}
                  onChange={(e) => setFormData({ ...formData, shippingPolicy: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1">Return & Refund Policy</label>
                <textarea
                  rows={2}
                  value={formData.returnPolicy}
                  onChange={(e) => setFormData({ ...formData, returnPolicy: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>

          {/* 6. Feature Controls */}
          <div className="space-y-4 border-b border-neutral-200 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-bold text-sm text-[#171717] uppercase font-display">6. Custom Design Studio (Feature Control)</h3>
              <Link
                to="/custom-design"
                className="text-[11px] font-mono font-bold uppercase text-[#6F7358] hover:text-[#111111] underline"
              >
                Preview Custom Studio →
              </Link>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl p-4">
              <div>
                <p className="text-xs font-bold text-[#171717]">Show &ldquo;Add Your Custom Designs&rdquo; to Customers</p>
                <p className="text-[11px] text-[#666666] mt-0.5">
                  When disabled, customers see &ldquo;Coming Soon&rdquo; and the filter button stays hidden. Admins can always preview &amp; test it.
                </p>
              </div>
              <select
                value={formData.customDesignEnabled ? 'true' : 'false'}
                onChange={(e) => setFormData({ ...formData, customDesignEnabled: e.target.value === 'true' })}
                className="bg-white border border-neutral-200 rounded-xl px-4 py-2.5 text-xs font-bold text-[#171717] focus:outline-none focus:border-[#111111] shrink-0"
              >
                <option value="false">Paused (Hidden from Users)</option>
                <option value="true">Enabled (Live for Users)</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="w-full py-4 bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold uppercase rounded-xl transition-all shadow-sm">
            {saving ? 'Saving...' : 'Save All Website Settings'}
          </button>
        </form>
      </main>
    </div>
  );
}
