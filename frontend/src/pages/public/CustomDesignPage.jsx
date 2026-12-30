import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Upload,
  Shirt,
  Move,
  Maximize2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import api from '../../services/api';
import { formatPrice } from '../../utils/formatters';

const DEFAULT_GARMENTS = [
  { id: 'REGULAR_180', name: 'Regular Fit — 180 GSM Combed Cotton', basePrice: 499, fit: 'regular' },
  { id: 'CREW_220', name: 'Classic Crewneck — 220 GSM Super Combed', basePrice: 599, fit: 'regular' },
  { id: 'OVERSIZED_240', name: 'Oversized Drop-Shoulder — 240 GSM Heavyweight', basePrice: 749, fit: 'oversized' },
];

const DEFAULT_PLACEMENTS = [
  { id: 'FRONT', label: 'Front Center', extraPrice: 0, defaultView: 'FRONT' },
  { id: 'BACK', label: 'Back Center', extraPrice: 50, defaultView: 'BACK' },
  { id: 'LEFT_CHEST', label: 'Left Chest Pocket', extraPrice: 0, defaultView: 'FRONT' },
  { id: 'FRONT_BACK', label: 'Front + Back Print', extraPrice: 220, defaultView: 'FRONT' },
];

const DEFAULT_DESIGN_SIZES = [
  { id: 'SMALL', label: 'Small (4" × 4")', extraPrice: 0, defaultScale: 55 },
  { id: 'MEDIUM', label: 'Medium (8" × 8")', extraPrice: 50, defaultScale: 80 },
  { id: 'LARGE', label: 'Large (11" × 11")', extraPrice: 100, defaultScale: 105 },
  { id: 'XL', label: 'XL Oversized (14" × 14")', extraPrice: 160, defaultScale: 125 },
];

const DEFAULT_COLORS = [
  { name: 'Pitch Black', hex: '#141414' },
  { name: 'Pure White', hex: '#F7F7F5' },
  { name: 'Navy Blue', hex: '#1B263B' },
  { name: 'Charcoal Grey', hex: '#43464B' },
  { name: 'Olive Green', hex: '#585F47' },
  { name: 'Beige / Sand', hex: '#D8C7B2' },
  { name: 'Maroon', hex: '#6B1D2F' },
];

const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

/**
 * Cleanly loads a custom artwork file preserving PNG transparency.
 * Downscales very large files (> 1600px) so previews & uploads stay fast.
 */
function readDesignFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      const isTransparentType = file.type === 'image/png' || file.type === 'image/webp';
      if (file.size <= 1.5 * 1024 * 1024) {
        resolve(reader.result);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        if (!isTransparentType) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL(isTransparentType ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function TShirtMockup({ colorHex, fit, view }) {
  const isLight = ['#F7F7F5', '#D8C7B2'].includes(colorHex.toUpperCase());
  const strokeColor = isLight ? '#C9C4BA' : 'rgba(255,255,255,0.12)';
  const isOversized = fit === 'oversized';

  // Crisp realistic garment silhouette paths (Regular vs Oversized Drop-Shoulder)
  const bodyPath = isOversized
    ? view === 'FRONT'
      ? 'M122 44 C138 66 182 66 198 44 L244 62 L292 146 L252 174 L232 134 L232 332 L88 332 L88 134 L68 174 L28 146 L76 62 Z'
      : 'M122 44 C138 54 182 54 198 44 L244 62 L292 146 L252 174 L232 134 L232 332 L88 332 L88 134 L68 174 L28 146 L76 62 Z'
    : view === 'FRONT'
      ? 'M128 46 C142 68 178 68 192 46 L234 62 L274 128 L242 150 L226 122 L224 330 L96 330 L94 122 L78 150 L46 128 L86 62 Z'
      : 'M128 46 C142 56 178 56 192 46 L234 62 L274 128 L242 150 L226 122 L224 330 L96 330 L94 122 L78 150 L46 128 L86 62 Z';

  const collarPath =
    view === 'FRONT'
      ? 'M122 44 C138 78 182 78 198 44'
      : 'M122 44 C138 60 182 60 198 44';

  return (
    <svg viewBox="0 0 320 360" className="w-full h-full max-h-[430px] drop-shadow-xl select-none" aria-label={`${view} T-shirt preview`}>
      <defs>
        <linearGradient id="fabricShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(0,0,0,0.12)" />
          <stop offset="22%" stopColor="rgba(255,255,255,0.06)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.0)" />
          <stop offset="78%" stopColor="rgba(255,255,255,0.04)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.16)" />
        </linearGradient>
      </defs>
      <path d={bodyPath} fill={colorHex} stroke={strokeColor} strokeWidth="2" strokeLinejoin="round" />
      <path d={bodyPath} fill="url(#fabricShade)" pointerEvents="none" />
      <path d={collarPath} fill="none" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
      {/* Subtle hem seam */}
      <line x1="90" y1="322" x2="230" y2="322" stroke={strokeColor} strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  );
}

export default function CustomDesignPage() {
  const { user, isAdmin } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [garments, setGarments] = useState(DEFAULT_GARMENTS);
  const [placements, setPlacements] = useState(DEFAULT_PLACEMENTS);
  const [designSizes, setDesignSizes] = useState(DEFAULT_DESIGN_SIZES);
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [sizes, setSizes] = useState(DEFAULT_SIZES);

  const [designImage, setDesignImage] = useState('');
  const [designFileName, setDesignFileName] = useState('');
  const [selectedGarment, setSelectedGarment] = useState('OVERSIZED_240');
  const [selectedColor, setSelectedColor] = useState(DEFAULT_COLORS[0]);
  const [selectedSize, setSelectedSize] = useState('L');
  const [placement, setPlacement] = useState('FRONT');
  const [designSize, setDesignSize] = useState('MEDIUM');
  const [previewView, setPreviewView] = useState('FRONT');
  const [scale, setScale] = useState(80);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRecord, setSuccessRecord] = useState(null);

  const isEnabled = Boolean(settings?.customDesignEnabled);

  useEffect(() => {
    api
      .get('/custom-designs/config')
      .then((res) => {
        if (res.garments?.length) setGarments(res.garments);
        if (res.placements?.length) setPlacements(res.placements);
        if (res.designSizes?.length) setDesignSizes(res.designSizes);
        if (res.colors?.length) {
          setColors(res.colors);
          setSelectedColor(res.colors[0]);
        }
        if (res.sizes?.length) setSizes(res.sizes);
      })
      .catch(() => {
        // Use clean built-in defaults if config fetch fails
      });
  }, []);

  // Show Coming Soon screen to regular customers while feature is paused
  if (!isEnabled && !isAdmin) {
    return (
      <div className="min-h-[70vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-16">
        <SEO title="Custom Design Studio — Coming Soon" path="/custom-design" />
        <div className="max-w-lg w-full bg-white border border-[#E5E2DC] rounded-3xl p-8 sm:p-12 text-center space-y-5 shadow-fashion-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#111111] text-white flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#6F7358]/10 text-[#6F7358] text-[10px] font-mono font-bold uppercase tracking-widest">
            Launching Soon
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold uppercase font-display text-[#111111]">
            Custom Design Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
            Our custom t-shirt designer is currently under final preparation. Soon you&apos;ll be able to upload your own artwork, pick fabric, color, size, and print position live!
          </p>
          <div className="pt-2">
            <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Explore Collection
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeGarment = garments.find((g) => g.id === selectedGarment) || garments[0];
  const activePlacement = placements.find((p) => p.id === placement) || placements[0];
  const activeDesignSize = designSizes.find((d) => d.id === designSize) || designSizes[0];

  const unitPrice = activeGarment.basePrice + activePlacement.extraPrice + activeDesignSize.extraPrice;
  const totalPrice = unitPrice * quantity;

  const isLightTee = ['#F7F7F5', '#D8C7B2'].includes((selectedColor?.hex || '').toUpperCase());

  const handleFileChange = async (file) => {
    setError('');
    if (!file) return;
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image is too large. Please choose a file under 8 MB.');
      return;
    }
    try {
      const dataUrl = await readDesignFile(file);
      setDesignImage(dataUrl);
      setDesignFileName(file.name);
      setSuccessRecord(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePlacementChange = (nextPlacement) => {
    setPlacement(nextPlacement.id);
    setPreviewView(nextPlacement.defaultView || 'FRONT');
    setOffsetX(0);
    setOffsetY(0);
    if (nextPlacement.id === 'LEFT_CHEST') {
      setScale(48);
    } else {
      setScale(activeDesignSize.defaultScale || 80);
    }
  };

  const handleDesignSizeChange = (nextSize) => {
    setDesignSize(nextSize.id);
    if (placement !== 'LEFT_CHEST') {
      setScale(nextSize.defaultScale);
    }
  };

  const handleResetPosition = () => {
    setOffsetX(0);
    setOffsetY(0);
    setScale(placement === 'LEFT_CHEST' ? 48 : activeDesignSize.defaultScale);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login', { state: { from: { pathname: '/custom-design' } } });
      return;
    }

    if (!designImage) {
      setError('Please upload your custom design image before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/custom-designs', {
        designImageUrl: designImage,
        designFileName,
        garmentType: selectedGarment,
        color: selectedColor.name,
        colorHex: selectedColor.hex,
        size: selectedSize,
        placement,
        designSize,
        position: { scale, offsetX, offsetY },
        notes,
        quantity,
      });
      setSuccessRecord(res.customDesign);
    } catch (err) {
      setError(err.message || 'Failed to submit custom design request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Compute safe print zone geometry on the SVG mockup
  const isLeftChest = placement === 'LEFT_CHEST' && previewView === 'FRONT';
  const showPrintOnCurrentView =
    placement === 'FRONT_BACK' ||
    (previewView === 'FRONT' && (placement === 'FRONT' || placement === 'LEFT_CHEST')) ||
    (previewView === 'BACK' && placement === 'BACK');

  const zoneStyle = isLeftChest
    ? { top: '31%', left: '53%', width: '16%', height: '14%' }
    : { top: '28%', left: '34%', width: '32%', height: '38%' };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#111111]">
      <SEO title="Custom Design Studio" path="/custom-design" />

      {/* Admin Preview Warning Ribbon */}
      {!isEnabled && isAdmin && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-900 px-4 py-2.5 text-center text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Admin Preview Mode — Hidden from customers (Enable in Admin → Website Settings)</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DC] pb-5">
          <div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#666666] hover:text-[#111111] uppercase tracking-wider mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Shop
            </Link>
            <h1 className="text-2xl sm:text-4xl font-extrabold uppercase font-display tracking-tight">
              Custom Design Studio
            </h1>
            <p className="text-xs sm:text-sm text-[#666666] mt-1">
              Upload your artwork, pick your garment, color, size, design size, and exact print placement.
            </p>
          </div>
          <div className="bg-white border border-[#E5E2DC] rounded-xl px-4 py-2.5 text-right shrink-0">
            <span className="block text-[10px] font-mono uppercase text-[#666666]">Estimated Total</span>
            <span className="text-xl font-extrabold font-mono text-[#111111]">{formatPrice(totalPrice)}</span>
          </div>
        </div>

        {/* Success Confirmation Card */}
        {successRecord && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-extrabold text-emerald-900">
                  Design Request Submitted! ({successRecord.requestNumber})
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Our team received your artwork ({successRecord.color}, Size {successRecord.size}, {successRecord.placement}, Total {formatPrice(successRecord.totalPrice)}).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSuccessRecord(null)}
              className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold uppercase rounded-lg shrink-0"
            >
              Design Another
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Live Interactive T-Shirt Mockup */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E5E2DC] rounded-3xl p-5 sm:p-7 shadow-fashion-sm space-y-4">
              {/* View Toggle */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl p-1">
                  {['FRONT', 'BACK'].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setPreviewView(v)}
                      className={`px-4 py-1.5 text-[11px] font-mono font-bold uppercase rounded-lg transition-all ${
                        previewView === v ? 'bg-[#111111] text-white' : 'text-[#666666] hover:text-[#111111]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] font-mono font-bold text-[#6F7358] uppercase tracking-wider">
                  {activeGarment.fit === 'oversized' ? '240 GSM Oversized' : activeGarment.id === 'CREW_220' ? '220 GSM Crew' : '180 GSM Regular'}
                </span>
              </div>

              {/* Mockup Canvas */}
              <div className="relative aspect-[320/360] w-full max-w-[380px] mx-auto bg-gradient-to-b from-[#F5F3EE] to-[#EAE6DE] rounded-2xl border border-[#E5E2DC] flex items-center justify-center overflow-hidden p-3">
                <TShirtMockup colorHex={selectedColor.hex} fit={activeGarment.fit} view={previewView} />

                {/* Safe Print Zone & Live Design Overlay */}
                {showPrintOnCurrentView && (
                  <div
                    className={`absolute border border-dashed rounded-md flex items-center justify-center overflow-hidden pointer-events-none transition-all duration-200 ${
                      isLightTee ? 'border-[#111111]/35' : 'border-white/40'
                    }`}
                    style={zoneStyle}
                  >
                    {designImage ? (
                      <img
                        src={designImage}
                        alt="Uploaded custom design preview"
                        className="max-w-full max-h-full object-contain transition-transform duration-150"
                        style={{
                          transform: `translate(${offsetX}%, ${offsetY}%) scale(${scale / 100})`,
                        }}
                      />
                    ) : (
                      <span
                        className={`text-[9px] font-mono uppercase tracking-wider text-center px-1 ${
                          isLightTee ? 'text-[#111111]/45' : 'text-white/55'
                        }`}
                      >
                        {isLeftChest ? 'Pocket' : 'Print Area'}
                      </span>
                    )}
                  </div>
                )}

                {!showPrintOnCurrentView && (
                  <div className="absolute bottom-3 inset-x-3 text-center">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-white/90 border border-[#E5E2DC] text-[10px] font-mono font-bold text-[#666666] uppercase">
                      No print on {previewView.toLowerCase()} (selected: {activePlacement.label})
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-[#666666] border-t border-[#E5E2DC] pt-3">
                <span>Color: <strong className="text-[#111111]">{selectedColor.name}</strong></span>
                <span>Size: <strong className="text-[#111111]">{selectedSize}</strong></span>
                <span>Scale: <strong className="text-[#111111]">{scale}%</strong></span>
              </div>
            </div>
          </div>

          {/* RIGHT: Customization Controls */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. Upload Artwork */}
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold uppercase tracking-widest font-display flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#6F7358]" /> 1. Upload Your Design
                </h2>
                {designImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setDesignImage('');
                      setDesignFileName('');
                    }}
                    className="text-[11px] font-mono text-red-600 hover:text-red-700 flex items-center gap-1 font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileChange(e.dataTransfer.files?.[0]);
                }}
                className="w-full border-2 border-dashed border-[#D6D2C8] hover:border-[#111111] bg-[#F7F5F0]/60 rounded-xl p-6 text-center transition-colors"
              >
                {designImage ? (
                  <div className="flex items-center justify-center gap-4">
                    <img src={designImage} alt="Thumb" className="w-14 h-14 object-contain bg-white border border-[#E5E2DC] rounded-lg p-1" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#111111] truncate max-w-[200px] sm:max-w-[300px]">{designFileName}</p>
                      <p className="text-[11px] text-[#6F7358] font-mono">Click to replace artwork</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Upload className="w-6 h-6 mx-auto text-[#111111]" />
                    <p className="text-xs font-bold text-[#111111]">Click or drag &amp; drop your design here</p>
                    <p className="text-[11px] text-[#666666] font-mono">Transparent PNG recommended • JPG / WebP • Max 8 MB</p>
                  </div>
                )}
              </button>
            </div>

            {/* 2. Garment / Fabric Selection */}
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-widest font-display flex items-center gap-2">
                <Shirt className="w-4 h-4 text-[#6F7358]" /> 2. Choose Fabric &amp; Fit (Kapda)
              </h2>
              <div className="grid grid-cols-1 gap-2.5">
                {garments.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGarment(g.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all ${
                      selectedGarment === g.id
                        ? 'bg-[#111111] border-[#111111] text-white'
                        : 'bg-white border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    <span className="text-xs font-bold">{g.name}</span>
                    <span className="text-xs font-mono font-extrabold shrink-0 ml-2">{formatPrice(g.basePrice)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Color & Garment Size */}
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-widest font-display">3. T-Shirt Color</h2>
                <div className="flex flex-wrap gap-2.5">
                  {colors.map((c) => {
                    const active = selectedColor.name === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        title={c.name}
                        aria-label={`Select color ${c.name}`}
                        className={`w-9 h-9 rounded-full border-2 transition-transform ${
                          active ? 'border-[#111111] scale-110 ring-2 ring-[#111111]/20' : 'border-[#D6D2C8] hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
                <p className="text-[11px] font-mono text-[#666666]">Selected: <strong className="text-[#111111]">{selectedColor.name}</strong></p>
              </div>

              <div className="space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-widest font-display">4. Garment Size</h2>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[44px] px-3 py-2 text-xs font-bold font-mono rounded-lg border transition-all ${
                        selectedSize === sz
                          ? 'bg-[#111111] border-[#111111] text-white'
                          : 'bg-white border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Print Position & Design Size */}
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-widest font-display flex items-center gap-2">
                  <Move className="w-4 h-4 text-[#6F7358]" /> 5. Print Position
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {placements.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePlacementChange(p)}
                      className={`px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                        placement === p.id
                          ? 'bg-[#111111] border-[#111111] text-white'
                          : 'bg-white border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      <span className="block text-xs font-bold">{p.label}</span>
                      <span className={`text-[10px] font-mono ${placement === p.id ? 'text-white/75' : 'text-[#666666]'}`}>
                        {p.extraPrice > 0 ? `+${formatPrice(p.extraPrice)}` : 'Included'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-[#E5E2DC] pt-4">
                <h2 className="text-xs font-extrabold uppercase tracking-widest font-display flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-[#6F7358]" /> 6. Design Size
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {designSizes.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleDesignSizeChange(d)}
                      className={`px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                        designSize === d.id
                          ? 'bg-[#111111] border-[#111111] text-white'
                          : 'bg-white border-[#E5E2DC] text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      <span className="block text-xs font-bold">{d.label}</span>
                      <span className={`text-[10px] font-mono ${designSize === d.id ? 'text-white/75' : 'text-[#666666]'}`}>
                        {d.extraPrice > 0 ? `+${formatPrice(d.extraPrice)}` : 'Included'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Fine-tune Sliders */}
              <div className="space-y-3 border-t border-[#E5E2DC] pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase text-[#666666]">Fine-Tune Position</span>
                  <button
                    type="button"
                    onClick={handleResetPosition}
                    className="text-[11px] font-mono font-bold text-[#111111] hover:text-[#6F7358] inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block text-[11px] font-mono text-[#666666]">
                    Scale ({scale}%)
                    <input
                      type="range"
                      min="35"
                      max="140"
                      value={scale}
                      onChange={(e) => setScale(Number(e.target.value))}
                      className="w-full accent-[#111111] mt-1"
                    />
                  </label>
                  <label className="block text-[11px] font-mono text-[#666666]">
                    Left / Right ({offsetX}%)
                    <input
                      type="range"
                      min="-35"
                      max="35"
                      value={offsetX}
                      onChange={(e) => setOffsetX(Number(e.target.value))}
                      className="w-full accent-[#111111] mt-1"
                    />
                  </label>
                  <label className="block text-[11px] font-mono text-[#666666]">
                    Up / Down ({offsetY}%)
                    <input
                      type="range"
                      min="-35"
                      max="35"
                      value={offsetY}
                      onChange={(e) => setOffsetY(Number(e.target.value))}
                      className="w-full accent-[#111111] mt-1"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* 7. Quantity, Notes & Submit */}
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <span className="block text-[11px] font-mono font-bold uppercase text-[#666666] mb-1.5">Quantity</span>
                  <div className="inline-flex items-center border border-[#E5E2DC] rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 hover:bg-[#F7F5F0]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-xs font-mono font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                      className="p-2.5 hover:bg-[#F7F5F0]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono font-bold uppercase text-[#666666] mb-1.5">
                    Print Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Keep logo crisp, slightly higher on chest"
                    maxLength={500}
                    className="w-full bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="border-t border-[#E5E2DC] pt-4 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-[#666666]">
                  <span>{activeGarment.name}</span>
                  <span>{formatPrice(activeGarment.basePrice)}</span>
                </div>
                <div className="flex justify-between text-[#666666]">
                  <span>Placement: {activePlacement.label}</span>
                  <span>{activePlacement.extraPrice > 0 ? `+${formatPrice(activePlacement.extraPrice)}` : '₹0'}</span>
                </div>
                <div className="flex justify-between text-[#666666]">
                  <span>Design Size: {activeDesignSize.label}</span>
                  <span>{activeDesignSize.extraPrice > 0 ? `+${formatPrice(activeDesignSize.extraPrice)}` : '₹0'}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#111111] border-t border-[#E5E2DC] pt-2">
                  <span>Total ({quantity} × {formatPrice(unitPrice)})</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-sm disabled:opacity-60"
              >
                {submitting
                  ? 'Submitting Design...'
                  : user
                    ? `Submit Custom Design Request — ${formatPrice(totalPrice)}`
                    : 'Login to Submit Custom Design'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
