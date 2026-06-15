import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer',
      },
    },
    searchName: {
      type: String,
      index: true,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ name: 'text' });

export const Product = mongoose.model('Product', productSchema);
