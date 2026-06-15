import mongoose from 'mongoose';

import { Customer } from '../models/Customer.js';
import { Product } from '../models/Product.js';
import { Sale } from '../models/Sale.js';
import { AppError } from '../utils/AppError.js';
import { calculateDiscount } from '../utils/discount.js';
import { formatSale } from '../utils/formatters.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const PAYMENT_METHODS = ['cash', 'card', 'transfer'];

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validatePaginationValue(value, field) {
  if (value === undefined) {
    return undefined;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new AppError('Invalid pagination parameters', 400, [
      { field, message: `${field} must be a positive integer` },
    ]);
  }

  if (field === 'limit' && parsed > MAX_LIMIT) {
    throw new AppError('Invalid pagination parameters', 400, [
      { field, message: `limit must be less than or equal to ${MAX_LIMIT}` },
    ]);
  }

  return parsed;
}

function validateSaleInput(input) {
  const details = [];
  const paymentMethod = input.payment_method ?? 'cash';

  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    details.push({
      field: 'payment_method',
      message: 'payment_method must be one of: cash, card, transfer',
    });
  }

  if (!Object.prototype.hasOwnProperty.call(input, 'items')) {
    details.push({ field: 'items', message: 'items is required' });
  } else if (!Array.isArray(input.items)) {
    details.push({ field: 'items', message: 'items must be an array' });
  } else if (input.items.length === 0) {
    details.push({ field: 'items', message: 'items cannot be empty' });
  } else {
    input.items.forEach((item, index) => {
      const productId = item?.product_id;
      const quantity = item?.quantity;

      if (!productId) {
        details.push({
          field: `items[${index}].product_id`,
          message: 'product_id is required',
        });
      } else if (!mongoose.Types.ObjectId.isValid(productId)) {
        details.push({
          field: `items[${index}].product_id`,
          message: 'product_id must be a valid MongoDB ObjectId',
        });
      }

      if (quantity === undefined) {
        details.push({
          field: `items[${index}].quantity`,
          message: 'quantity is required',
        });
      } else if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
        details.push({
          field: `items[${index}].quantity`,
          message: 'quantity must be an integer greater than or equal to 1',
        });
      }
    });
  }

  const customerId = input.customer_id ?? null;

  if (customerId !== null && customerId !== '') {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      details.push({
        field: 'customer_id',
        message: 'customer_id must be a valid MongoDB ObjectId',
      });
    }
  }

  if (details.length > 0) {
    throw new AppError('Sale validation failed', 422, details);
  }

  return {
    customerId: customerId || null,
    paymentMethod,
    items: input.items.map((item) => ({
      productId: item.product_id,
      quantity: Number(item.quantity),
    })),
  };
}

async function loadCustomer(customerId) {
  if (!customerId) {
    return null;
  }

  const customer = await Customer.findById(customerId);

  if (!customer) {
    throw new AppError(`Customer with id ${customerId} not found`, 404);
  }

  return customer;
}

async function loadProducts(items) {
  const productIds = [...new Set(items.map((item) => item.productId))];
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));
  const missingProductId = productIds.find((productId) => !productMap.has(productId));

  if (missingProductId) {
    throw new AppError(`Product with id ${missingProductId} not found`, 404);
  }

  return productMap;
}

function validateStock(items, productMap) {
  const requestedByProduct = new Map();

  for (const item of items) {
    requestedByProduct.set(
      item.productId,
      (requestedByProduct.get(item.productId) || 0) + item.quantity
    );
  }

  const details = [];

  for (const [productId, requested] of requestedByProduct.entries()) {
    const product = productMap.get(productId);

    if (product.stock < requested) {
      details.push({
        product_id: productId,
        product_name: product.name,
        available: product.stock,
        requested,
        message: `Only ${product.stock} units available for ${product.name}`,
      });
    }
  }

  if (details.length > 0) {
    throw new AppError('Insufficient stock', 400, details);
  }
}

function buildSaleItems(items, productMap) {
  return items.map((item) => {
    const product = productMap.get(item.productId);
    const lineTotal = roundMoney(product.price * item.quantity);

    return {
      productId: product._id,
      productNameSnapshot: product.name,
      unitPriceSnapshot: roundMoney(product.price),
      quantity: item.quantity,
      lineTotal,
    };
  });
}

function buildRequestedByProduct(items) {
  const requestedByProduct = new Map();

  for (const item of items) {
    requestedByProduct.set(
      item.productId,
      (requestedByProduct.get(item.productId) || 0) + item.quantity
    );
  }

  return requestedByProduct;
}

async function rollbackStock(updates) {
  await Promise.all(
    updates.map(({ productId, quantity }) =>
      Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } }, { runValidators: true })
    )
  );
}

async function decrementStock(items, productMap) {
  const requestedByProduct = buildRequestedByProduct(items);
  const appliedUpdates = [];

  for (const [productId, quantity] of requestedByProduct.entries()) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!product) {
      await rollbackStock(appliedUpdates);

      const originalProduct = productMap.get(productId);
      const available = originalProduct ? originalProduct.stock : 0;

      throw new AppError('Insufficient stock', 400, [
        {
          product_id: productId,
          product_name: originalProduct?.name || 'Unknown product',
          available,
          requested: quantity,
          message: `Only ${available} units available for ${originalProduct?.name || 'Unknown product'}`,
        },
      ]);
    }

    appliedUpdates.push({ productId, quantity });
  }

  return appliedUpdates;
}

async function incrementCustomerPurchases(customer) {
  if (!customer) {
    return;
  }

  await Customer.findByIdAndUpdate(customer._id, { $inc: { purchasesCount: 1 } }, { runValidators: true });
}

export async function getSales(queryParams = {}) {
  const page = validatePaginationValue(queryParams.page, 'page') || DEFAULT_PAGE;
  const limit = validatePaginationValue(queryParams.limit, 'limit') || DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  const [sales, total] = await Promise.all([
    Sale.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Sale.countDocuments({}),
  ]);

  return {
    data: sales.map(formatSale),
    total,
    page,
    limit,
    total_pages: Math.ceil(total / limit),
    pagination: {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    },
  };
}

export async function createSale(input) {
  const payload = validateSaleInput(input);
  const [customer, productMap] = await Promise.all([
    loadCustomer(payload.customerId),
    loadProducts(payload.items),
  ]);

  validateStock(payload.items, productMap);

  const saleItems = buildSaleItems(payload.items, productMap);
  const subtotal = roundMoney(saleItems.reduce((sum, item) => sum + item.lineTotal, 0));
  const discountPercent = customer ? calculateDiscount(customer.purchasesCount) : 0;
  const discountAmount = roundMoney((subtotal * discountPercent) / 100);
  const total = roundMoney(subtotal - discountAmount);

  const sale = await Sale.create({
    customerId: customer?._id || null,
    paymentMethod: payload.paymentMethod,
    items: saleItems,
    subtotal,
    discountPercent,
    discountAmount,
    total,
  });
  let stockUpdates = [];

  try {
    stockUpdates = await decrementStock(payload.items, productMap);
    await incrementCustomerPurchases(customer);
  } catch (error) {
    if (stockUpdates.length > 0) {
      await rollbackStock(stockUpdates);
    }

    await Sale.findByIdAndDelete(sale._id);
    throw error;
  }

  return formatSale(sale);
}

export async function getSaleById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid sale id', 400, [
      { field: 'id', message: 'id must be a valid MongoDB ObjectId' },
    ]);
  }

  const sale = await Sale.findById(id);

  if (!sale) {
    throw new AppError(`Sale with id ${id} not found`, 404);
  }

  return formatSale(sale);
}
