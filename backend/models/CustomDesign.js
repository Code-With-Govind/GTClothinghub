const mongoose = require('mongoose');

const customDesignSchema = new mongoose.Schema(
  {
    requestNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    customerEmail: {
      type: String,
      required: true,
    },
    customerName: {
      type: String,
      default: '',
    },
    designImageUrl: {
      type: String,
      required: true,
    },
    designFileName: {
      type: String,
      default: 'custom-design.png',
    },
    garmentType: {
      type: String,
      enum: ['REGULAR_180', 'CREW_220', 'OVERSIZED_240'],
      required: true,
    },
    garmentName: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    colorHex: {
      type: String,
      default: '#121212',
    },
    size: {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      required: true,
    },
    placement: {
      type: String,
      enum: ['FRONT', 'BACK', 'LEFT_CHEST', 'FRONT_BACK'],
      required: true,
    },
    designSize: {
      type: String,
      enum: ['SMALL', 'MEDIUM', 'LARGE', 'XL'],
      required: true,
    },
    position: {
      scale: { type: Number, default: 100, min: 30, max: 150 },
      offsetX: { type: Number, default: 0, min: -40, max: 40 },
      offsetY: { type: Number, default: 0, min: -40, max: 40 },
    },
    notes: {
      type: String,
      default: '',
      maxlength: 500,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 50,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['REQUESTED', 'APPROVED', 'IN_PRODUCTION', 'CANCELLED'],
      default: 'REQUESTED',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CustomDesign', customDesignSchema);
