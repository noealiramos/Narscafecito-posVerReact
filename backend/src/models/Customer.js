import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    phoneOrEmail: {
      type: String,
      required: true,
      trim: true,
    },
    purchasesCount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Purchases count must be an integer',
      },
    },
    searchName: {
      type: String,
      index: true,
      select: false,
    },
    searchPhoneOrEmail: {
      type: String,
      index: true,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

customerSchema.index({ phoneOrEmail: 1 }, { unique: true });

export const Customer = mongoose.model('Customer', customerSchema);
