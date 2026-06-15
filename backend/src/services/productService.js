import mongoose from 'mongoose';

import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { formatProduct } from '../utils/formatters.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function normalizeSearchText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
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

function validateObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product id', 400, [
      { field: 'id', message: 'id must be a valid MongoDB ObjectId' },
    ]);
  }
}

function validateProductInput(input, { partial = false } = {}) {
  const details = [];
  const allowedFields = ['name', 'price', 'stock'];
  const payload = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(input, field)) {
      payload[field] = input[field];
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'name')) {
    if (typeof payload.name !== 'string' || payload.name.trim().length === 0) {
      details.push({ field: 'name', message: 'name is required' });
    } else if (payload.name.trim().length > 100) {
      details.push({ field: 'name', message: 'name must be 100 characters or less' });
    } else {
      payload.name = payload.name.trim();
      payload.searchName = normalizeSearchText(payload.name);
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'price')) {
    const price = Number(payload.price);

    if (payload.price === undefined || !Number.isFinite(price) || price <= 0) {
      details.push({ field: 'price', message: 'price must be greater than 0' });
    } else {
      payload.price = price;
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'stock')) {
    const stock = Number(payload.stock);

    if (payload.stock === undefined || !Number.isInteger(stock) || stock < 0) {
      details.push({ field: 'stock', message: 'stock must be an integer greater than or equal to 0' });
    } else {
      payload.stock = stock;
    }
  }

  if (partial && Object.keys(payload).length === 0) {
    details.push({ field: 'body', message: 'at least one product field is required' });
  }

  if (details.length > 0) {
    throw new AppError('Product validation failed', 422, details);
  }

  return payload;
}

export async function getProducts(queryParams = {}) {
  const page = validatePaginationValue(queryParams.page, 'page') || DEFAULT_PAGE;
  const limit = validatePaginationValue(queryParams.limit, 'limit') || DEFAULT_LIMIT;
  const q = typeof queryParams.q === 'string' ? queryParams.q.trim() : '';

  const filter = q ? { searchName: { $regex: normalizeSearchText(q), $options: 'i' } } : {};
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    data: products.map(formatProduct),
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

export async function getProductById(id) {
  validateObjectId(id);

  const product = await Product.findById(id);

  if (!product) {
    throw new AppError(`Product with id ${id} not found`, 404);
  }

  return formatProduct(product);
}

export async function createProduct(input) {
  const payload = validateProductInput(input);
  const product = await Product.create(payload);

  return formatProduct(product);
}

export async function updateProduct(id, input) {
  validateObjectId(id);

  const payload = validateProductInput(input, { partial: true });
  const product = await Product.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError(`Product with id ${id} not found`, 404);
  }

  return formatProduct(product);
}

export async function deleteProduct(id) {
  validateObjectId(id);

  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    throw new AppError(`Product with id ${id} not found`, 404);
  }

  return formatProduct(product);
}
