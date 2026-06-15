import mongoose from 'mongoose';

import { Customer } from '../models/Customer.js';
import { AppError } from '../utils/AppError.js';
import { formatCustomer } from '../utils/formatters.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function normalizeSearchText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizePhoneOrEmail(value) {
  const trimmed = value.trim();
  return trimmed.includes('@') ? trimmed.toLowerCase() : trimmed;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  return /^\+\d+$/.test(value);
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
    throw new AppError('Invalid customer id', 400, [
      { field: 'id', message: 'id must be a valid MongoDB ObjectId' },
    ]);
  }
}

function validateCustomerInput(input) {
  const details = [];
  const payload = {};

  if (typeof input.name !== 'string' || input.name.trim().length === 0) {
    details.push({ field: 'name', message: 'name is required' });
  } else if (input.name.trim().length < 2 || input.name.trim().length > 100) {
    details.push({ field: 'name', message: 'name must be between 2 and 100 characters' });
  } else {
    payload.name = input.name.trim();
    payload.searchName = normalizeSearchText(payload.name);
  }

  const rawPhoneOrEmail = input.phone_or_email;

  if (typeof rawPhoneOrEmail !== 'string' || rawPhoneOrEmail.trim().length === 0) {
    details.push({ field: 'phone_or_email', message: 'phone_or_email is required' });
  } else {
    const phoneOrEmail = normalizePhoneOrEmail(rawPhoneOrEmail);

    if (!isValidEmail(phoneOrEmail) && !isValidPhone(phoneOrEmail)) {
      details.push({
        field: 'phone_or_email',
        message: 'phone_or_email must be a valid email or phone number starting with +',
      });
    } else {
      payload.phoneOrEmail = phoneOrEmail;
      payload.searchPhoneOrEmail = normalizeSearchText(phoneOrEmail);
    }
  }

  if (details.length > 0) {
    throw new AppError('Customer validation failed', 422, details);
  }

  return payload;
}

export async function getCustomers(queryParams = {}) {
  const page = validatePaginationValue(queryParams.page, 'page') || DEFAULT_PAGE;
  const limit = validatePaginationValue(queryParams.limit, 'limit') || DEFAULT_LIMIT;
  const q = typeof queryParams.q === 'string' ? queryParams.q.trim() : '';

  const filter = q
    ? {
        $or: [
          { searchName: { $regex: normalizeSearchText(q), $options: 'i' } },
          { searchPhoneOrEmail: { $regex: normalizeSearchText(q), $options: 'i' } },
        ],
      }
    : {};
  const skip = (page - 1) * limit;

  const [customers, total] = await Promise.all([
    Customer.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Customer.countDocuments(filter),
  ]);

  return {
    data: customers.map(formatCustomer),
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

export async function getCustomerById(id) {
  validateObjectId(id);

  const customer = await Customer.findById(id);

  if (!customer) {
    throw new AppError(`Customer with id ${id} not found`, 404);
  }

  return formatCustomer(customer);
}

export async function createCustomer(input) {
  const payload = validateCustomerInput(input);
  const duplicate = await Customer.findOne({ phoneOrEmail: payload.phoneOrEmail });

  if (duplicate) {
    throw new AppError('phone_or_email already exists', 409, [
      { field: 'phone_or_email', message: 'phone_or_email must be unique' },
    ]);
  }

  try {
    const customer = await Customer.create({
      ...payload,
      purchasesCount: 0,
    });

    return formatCustomer(customer);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('phone_or_email already exists', 409, [
        { field: 'phone_or_email', message: 'phone_or_email must be unique' },
      ]);
    }

    throw error;
  }
}
