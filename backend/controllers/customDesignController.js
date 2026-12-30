const CustomDesign = require('../models/CustomDesign');
const Settings = require('../models/Settings');
const { optimizeProductImages } = require('../utils/cloudinaryUpload');

const GARMENTS = {
  REGULAR_180: { id: 'REGULAR_180', name: 'Regular Fit — 180 GSM Combed Cotton', basePrice: 499, fit: 'regular' },
  CREW_220: { id: 'CREW_220', name: 'Classic Crewneck — 220 GSM Super Combed', basePrice: 599, fit: 'regular' },
  OVERSIZED_240: { id: 'OVERSIZED_240', name: 'Oversized Drop-Shoulder — 240 GSM Heavyweight', basePrice: 749, fit: 'oversized' },
};

const PLACEMENTS = {
  FRONT: { id: 'FRONT', label: 'Front Center', extraPrice: 0, defaultView: 'FRONT' },
  BACK: { id: 'BACK', label: 'Back Center', extraPrice: 50, defaultView: 'BACK' },
  LEFT_CHEST: { id: 'LEFT_CHEST', label: 'Left Chest Pocket', extraPrice: 0, defaultView: 'FRONT' },
  FRONT_BACK: { id: 'FRONT_BACK', label: 'Front + Back Print', extraPrice: 220, defaultView: 'FRONT' },
};

const DESIGN_SIZES = {
  SMALL: { id: 'SMALL', label: 'Small (4" × 4")', extraPrice: 0, defaultScale: 55 },
  MEDIUM: { id: 'MEDIUM', label: 'Medium (8" × 8")', extraPrice: 50, defaultScale: 80 },
  LARGE: { id: 'LARGE', label: 'Large (11" × 11")', extraPrice: 100, defaultScale: 105 },
  XL: { id: 'XL', label: 'XL Oversized (14" × 14")', extraPrice: 160, defaultScale: 125 },
};

const COLORS = [
  { name: 'Pitch Black', hex: '#141414' },
  { name: 'Pure White', hex: '#F7F7F5' },
  { name: 'Navy Blue', hex: '#1B263B' },
  { name: 'Charcoal Grey', hex: '#43464B' },
  { name: 'Olive Green', hex: '#585F47' },
  { name: 'Beige / Sand', hex: '#D8C7B2' },
  { name: 'Maroon', hex: '#6B1D2F' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const computePrice = (garmentType, placement, designSize) => {
  const g = GARMENTS[garmentType];
  const p = PLACEMENTS[placement];
  const d = DESIGN_SIZES[designSize];
  if (!g || !p || !d) return null;
  return g.basePrice + p.extraPrice + d.extraPrice;
};

// @desc    Get Custom Design Studio config & feature flag
// @route   GET /api/custom-designs/config
// @access  Public
exports.getConfig = async (req, res) => {
  try {
    const settings = await Settings.findOne().select('customDesignEnabled').lean();
    res.json({
      success: true,
      enabled: Boolean(settings?.customDesignEnabled),
      garments: Object.values(GARMENTS),
      placements: Object.values(PLACEMENTS),
      designSizes: Object.values(DESIGN_SIZES),
      colors: COLORS,
      sizes: SIZES,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit a custom design request (Admin allowed in preview mode)
// @route   POST /api/custom-designs
// @access  Private
exports.createCustomDesign = async (req, res) => {
  try {
    const settings = await Settings.findOne().select('customDesignEnabled').lean();
    const isAdmin = req.user && req.user.role === 'ADMIN';

    if (!settings?.customDesignEnabled && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Custom Design Studio is currently coming soon and not yet open for orders.',
      });
    }

    const {
      designImageUrl,
      designFileName,
      garmentType,
      color,
      colorHex,
      size,
      placement,
      designSize,
      position,
      notes,
      quantity,
    } = req.body;

    if (!designImageUrl || typeof designImageUrl !== 'string') {
      return res.status(400).json({ success: false, message: 'Please upload your custom design image.' });
    }

    const isHttp = /^https?:\/\//i.test(designImageUrl);
    const isImageData = /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(designImageUrl);
    if (!isHttp && !isImageData) {
      return res.status(400).json({ success: false, message: 'Invalid design file format. Use PNG, JPG, or WebP.' });
    }

    if (isImageData && designImageUrl.length > 6 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Design image is too large. Please keep it under 4 MB.' });
    }

    const unitPrice = computePrice(garmentType, placement, designSize);
    if (unitPrice === null) {
      return res.status(400).json({ success: false, message: 'Invalid garment, placement, or design size selected.' });
    }

    if (!SIZES.includes(size)) {
      return res.status(400).json({ success: false, message: 'Invalid garment size selected.' });
    }

    const qty = Math.max(1, Math.min(50, Math.floor(Number(quantity) || 1)));
    const totalPrice = unitPrice * qty;

    // Auto-upload to Cloudinary when configured
    const [optimized] = await optimizeProductImages(
      [{ url: designImageUrl, altText: designFileName || 'Custom Design' }],
      'gt-clothing-hub/custom-designs'
    );

    const requestNumber = `CD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const safePosition = {
      scale: Math.max(30, Math.min(150, Number(position?.scale) || 100)),
      offsetX: Math.max(-40, Math.min(40, Number(position?.offsetX) || 0)),
      offsetY: Math.max(-40, Math.min(40, Number(position?.offsetY) || 0)),
    };

    const record = await CustomDesign.create({
      requestNumber,
      user: req.user._id,
      customerEmail: req.user.email,
      customerName: req.user.name || '',
      designImageUrl: optimized?.url || designImageUrl,
      designFileName: String(designFileName || 'custom-design.png').slice(0, 120),
      garmentType,
      garmentName: GARMENTS[garmentType].name,
      color: String(color || 'Pitch Black').slice(0, 50),
      colorHex: String(colorHex || '#141414').slice(0, 20),
      size,
      placement,
      designSize,
      position: safePosition,
      notes: String(notes || '').trim().slice(0, 500),
      quantity: qty,
      unitPrice,
      totalPrice,
      status: 'REQUESTED',
    });

    res.status(201).json({
      success: true,
      message: 'Custom design request submitted successfully!',
      customDesign: record,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's custom design requests
// @route   GET /api/custom-designs/my
// @access  Private
exports.getMyCustomDesigns = async (req, res) => {
  try {
    const designs = await CustomDesign.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: designs.length, customDesigns: designs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all custom design requests (Admin)
// @route   GET /api/custom-designs
// @access  Private/Admin
exports.getAllCustomDesigns = async (req, res) => {
  try {
    const designs = await CustomDesign.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: designs.length, customDesigns: designs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update custom design status (Admin)
// @route   PATCH /api/custom-designs/:id/status
// @access  Private/Admin
exports.updateCustomDesignStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['REQUESTED', 'APPROVED', 'IN_PRODUCTION', 'CANCELLED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const updated = await CustomDesign.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Custom design request not found' });
    }

    res.json({ success: true, customDesign: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
