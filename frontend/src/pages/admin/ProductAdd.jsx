import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, Trash2 } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import SEO from '../../components/common/SEO';
import api from '../../services/api';
import { compressImageFile } from '../../utils/imageCompress';

export default function ProductAdd() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(899);
  const [compareAtPrice, setCompareAtPrice] = useState(1499);
  const [category, setCategory] = useState('');
  const [mainSection, setMainSection] = useState('Regular T-Shirts');
  const [subSection, setSubSection] = useState('Printed T-Shirts');

  const [podProductId, setPodProductId] = useState('');
  const [apparelType, setApparelType] = useState('OvHs');

  // Apparel & Color Setup for Qikink
  const ALL_COLORS = [
    { name: 'Pitch Black', code: 'Bk', hex: '#121212' },
    { name: 'Pure White', code: 'Wh', hex: '#FFFFFF' },
    { name: 'Navy Blue', code: 'Nv', hex: '#1B263B' },
    { name: 'Vintage Gray', code: 'Gr', hex: '#4A4E69' },
    { name: 'Bottle Green', code: 'Gn', hex: '#2D6A4F' },
    { name: 'Maroon', code: 'Mr', hex: '#6B1D2F' },
    { name: 'Beige / Sand', code: 'Bg', hex: '#D7C4B7' },
  ];

  const AVAILABLE_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

  const [selectedColors, setSelectedColors] = useState([]);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#F4C2C2');
  const [selectedSizes, setSelectedSizes] = useState(['S', 'M', 'L', 'XL', 'XXL']);

  const toggleColor = (colorObj) => {
    if (selectedColors.some((c) => c.name.toLowerCase() === colorObj.name.toLowerCase())) {
      setSelectedColors(selectedColors.filter((c) => c.name.toLowerCase() !== colorObj.name.toLowerCase()));
    } else {
      setSelectedColors([...selectedColors, colorObj]);
    }
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorName.trim();
    if (!trimmed) return;
    if (selectedColors.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setCustomColorName('');
      return;
    }
    const code = trimmed.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3) || 'Cl';
    setSelectedColors([...selectedColors, { name: trimmed, code, hex: customColorHex }]);
    setCustomColorName('');
  };

  const toggleSize = (size) => {
    if (selectedSizes.includes(size)) {
      if (selectedSizes.length > 1) {
        setSelectedSizes(selectedSizes.filter((s) => s !== size));
      }
    } else {
      setSelectedSizes([...selectedSizes, size]);
    }
  };

  // Multiple Images State
  const [imagesList, setImagesList] = useState([]);
  const [urlInput, setUrlInput] = useState('');

  const [isFeatured, setIsFeatured] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => {
      setCategories(res.categories || []);
      if (res.categories?.length > 0) setCategory(res.categories[0]._id);
    });
  }, []);

  // Multi-File Upload Handler (compressed before upload; backend auto-uploads to Cloudinary when configured)
  const handleMultipleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const compressedResults = await Promise.all(
      files.map(async (file) => {
        const dataUrl = await compressImageFile(file);
        return { url: dataUrl, altText: file.name };
      })
    );
    setImagesList((prev) => [...prev, ...compressedResults]);
    e.target.value = '';
  };

  // Add Direct Web URL
  const handleAddUrl = () => {
    if (urlInput.trim()) {
      setImagesList((prev) => [
        ...prev,
        { url: urlInput.trim(), altText: name || 'Product Photo' },
      ]);
      setUrlInput('');
    }
  };

  // Remove Photo from Gallery
  const handleRemoveImage = (indexToRemove) => {
    setImagesList((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let finalImages = [...imagesList];
    if (urlInput.trim()) {
      finalImages.push({ url: urlInput.trim(), altText: name || 'Product Photo' });
    }
    if (finalImages.length === 0) {
      alert('Please upload or paste at least 1 product photo!');
      return;
    }
    if (selectedSizes.length === 0) {
      alert('Please select at least 1 size!');
      return;
    }
    setLoading(true);

    try {
      // Generate variants: use selected colors if provided, otherwise clean size-only variants
      const generatedVariants = [];
      const prefix = podProductId.trim() || apparelType || name.substring(0, 5).toUpperCase();

      if (selectedColors.length > 0) {
        selectedColors.forEach((color) => {
          selectedSizes.forEach((size) => {
            const variantSku =
              apparelType === 'CUSTOM' || podProductId.trim()
                ? `${prefix}-${color.code}-${size}`
                : `${apparelType}-${color.code}-${size}`;

            generatedVariants.push({
              sku: variantSku,
              color: color.name,
              colorHex: color.hex,
              size,
              price: Number(price),
              podVariantId: variantSku,
            });
          });
        });
      } else {
        selectedSizes.forEach((size) => {
          const variantSku = `${prefix}-${size}`;
          generatedVariants.push({
            sku: variantSku,
            color: 'Default',
            colorHex: '#111111',
            size,
            price: Number(price),
            podVariantId: variantSku,
          });
        });
      }

      await api.post('/products', {
        name,
        description,
        price: Number(price),
        compareAtPrice: Number(compareAtPrice),
        category,
        mainSection,
        subSection,
        podProductId: podProductId.trim() || apparelType,
        images: finalImages,
        colors: selectedColors.map((c) => ({ name: c.name, hex: c.hex })),
        sizes: selectedSizes,
        variants: generatedVariants,
        flags: { isFeatured, isBestSeller, isNewArrival },
      });

      navigate('/admin/products');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F5F0]">
      <SEO title="Add Product Drop" />
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-4xl">
        <div className="border-b border-neutral-200 pb-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#C8A96B] tracking-widest uppercase font-mono">Catalog Control</span>
            <h1 className="text-3xl font-black text-[#171717] uppercase font-display tracking-tight">Add New Product</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-6">
          
          {/* Title & Qikink SKU */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Heavyweight Oversized Cotton Tee"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111] font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5 font-mono">Qikink Product ID / Custom SKU (Optional)</label>
              <input
                type="text"
                value={podProductId}
                onChange={(e) => setPodProductId(e.target.value)}
                placeholder="e.g. 64751292 or Custom Code"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111] font-mono"
              />
            </div>
          </div>

          {/* QIKINK APPAREL & ATTRIBUTES SPECIFICATION */}
          <div className="p-5 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#C8A96B] tracking-widest uppercase font-mono block">POD Printing Specs</span>
                <h3 className="text-xs font-black text-[#171717] uppercase">Garment Apparel Type & Available Colors</h3>
              </div>
              <span className="text-[10px] font-mono bg-white border border-neutral-200 px-2.5 py-1 rounded-md text-neutral-600 font-bold">
                Qikink Catalog Verified
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Base Garment Type *</label>
                <select
                  value={apparelType}
                  onChange={(e) => setApparelType(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111] font-bold"
                >
                  <option value="OvHs">Oversized Heavyweight T-Shirt (240 GSM) - [OvHs]</option>
                  <option value="RnHs">Round Neck Classic T-Shirt (180 GSM) - [RnHs]</option>
                  <option value="HDs">Unisex Pullover Hoodie (350 GSM) - [HDs]</option>
                  <option value="USs">Unisex Crewneck Sweatshirt (320 GSM) - [USs]</option>
                  <option value="CUSTOM">Custom SKU / Specific Product ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Available Sizes</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {AVAILABLE_SIZES.map((s) => {
                    const isSelected = selectedSizes.includes(s);
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => toggleSize(s)}
                        className={`px-3 py-1.5 text-xs font-bold uppercase rounded-lg border transition-all ${
                          isSelected
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Color Multi-Selector (Optional — none auto-selected) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-bold text-[#171717] uppercase">
                  Available Colors (Optional — {selectedColors.length} Selected)
                </label>
                {selectedColors.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedColors([])}
                    className="text-[10px] font-mono font-bold text-rose-600 hover:underline uppercase"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <p className="text-[11px] text-neutral-500">
                Leave empty if the color is already mentioned in the product name/photos (e.g. Light Baby Pink).
              </p>

              <div className="flex flex-wrap gap-2 pt-0.5">
                {ALL_COLORS.map((col) => {
                  const isSelected = selectedColors.some((c) => c.name.toLowerCase() === col.name.toLowerCase());
                  return (
                    <button
                      type="button"
                      key={col.name}
                      onClick={() => toggleColor(col)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
                {selectedColors
                  .filter((c) => !ALL_COLORS.some((preset) => preset.name.toLowerCase() === c.name.toLowerCase()))
                  .map((col) => (
                    <button
                      type="button"
                      key={col.name}
                      onClick={() => toggleColor(col)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-xl border bg-neutral-900 text-white border-neutral-900 shadow-sm"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/40"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name} ×</span>
                    </button>
                  ))}
              </div>

              {/* Add any custom color (e.g. Light Baby Pink, Lavender, Mint) */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
                <input
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-neutral-200 cursor-pointer shrink-0 bg-white p-0.5"
                  title="Pick custom color shade"
                />
                <input
                  type="text"
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomColor();
                    }
                  }}
                  placeholder="Optional custom color name (e.g. Light Baby Pink)"
                  className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomColor}
                  className="px-3.5 py-2 bg-white border border-neutral-300 hover:border-[#111111] text-[#111111] text-xs font-bold uppercase rounded-xl shrink-0"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>

          {/* Classification Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                required
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Main Section (Fit) *</label>
              <select
                value={mainSection}
                onChange={(e) => setMainSection(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111] font-bold"
                required
              >
                <option value="Regular T-Shirts">Regular T-Shirts</option>
                <option value="Oversized T-Shirts">Oversized T-Shirts</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Sub Section (Type) *</label>
              <select
                value={subSection}
                onChange={(e) => setSubSection(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111] font-bold"
                required
              >
                <option value="Plain T-Shirts">Plain T-Shirts</option>
                <option value="Printed T-Shirts">Printed T-Shirts</option>
                <option value="Add Your Custom Designs">Add Your Custom Designs</option>
              </select>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Sale Price (₹) *</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111] font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase mb-1.5">Compare-at Price (₹)</label>
              <input
                type="number"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          {/* MULTIPLE IMAGE UPLOAD SECTION */}
          <div className="space-y-4 p-5 bg-neutral-50 rounded-2xl border border-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-[#171717] uppercase font-mono tracking-wider">
                  Product Photos Gallery (Multiple Images) *
                </label>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Upload photos from computer or paste web image links
                </p>
              </div>
              <span className="px-3 py-1 text-xs font-bold bg-[#111111] text-white rounded-lg font-mono">
                {imagesList.length} Photos
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              {/* File Browser Input */}
              <div className="relative border-2 border-dashed border-neutral-300 hover:border-[#111111] rounded-2xl p-6 bg-white text-center transition-all cursor-pointer group">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleMultipleFiles}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20"
                />
                <div className="flex flex-col items-center gap-2 pointer-events-none">
                  <div className="w-10 h-10 rounded-full bg-neutral-100 text-[#111111] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#171717] uppercase">Browse Computer Images</span>
                  <span className="text-[10px] text-neutral-400 font-mono">Select PNG, JPG, WEBP</span>
                </div>
              </div>

              {/* Add Image URL */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-neutral-500 block uppercase">Or Image URL:</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 bg-white border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={handleAddUrl}
                    className="px-4 py-2.5 bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold uppercase rounded-xl flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
              </div>
            </div>

            {/* Gallery Thumbnail Preview Grid */}
            {imagesList.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-mono font-bold text-neutral-700 uppercase block mb-3">
                  Attached Photos ({imagesList.length}):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {imagesList.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-white border border-neutral-200 group shadow-sm">
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      
                      <span className={`absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                        idx === 0 ? 'bg-[#111111] text-white' : 'bg-black/60 text-white backdrop-blur-sm'
                      }`}>
                        {idx === 0 ? 'MAIN COVER' : `#${idx + 1}`}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-80 hover:opacity-100 transition-opacity"
                        title="Remove Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#171717] uppercase mb-1.5">Product Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="240 GSM Super combed bio-washed heavyweight cotton..."
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs text-[#171717] focus:outline-none focus:border-[#111111]"
            />
          </div>

          {/* Flags */}
          <div className="flex gap-6 text-xs text-[#171717] pt-2">
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-[#111111]" />
              Featured Drop
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} className="accent-[#111111]" />
              Best Seller
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} className="accent-[#111111]" />
              New Drop Flag
            </label>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? 'Creating Product Drop...' : 'Save & Publish Product'}
          </button>
        </form>
      </main>
    </div>
  );
}

