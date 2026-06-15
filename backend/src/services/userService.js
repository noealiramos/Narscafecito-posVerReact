import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const ROLES = ['seller', 'admin'];

function formatUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    is_active: user.isActive,
    created_at: user.createdAt,
    updated_at: user.updatedAt,
  };
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user id', 400, [
      { field: 'id', message: 'id must be a valid MongoDB ObjectId' },
    ]);
  }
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

function validateUserInput(input, { partial = false } = {}) {
  const details = [];
  const payload = {};

  if (!partial || Object.prototype.hasOwnProperty.call(input, 'name')) {
    if (typeof input.name !== 'string' || input.name.trim().length === 0) {
      details.push({ field: 'name', message: 'name is required' });
    } else if (input.name.trim().length < 2 || input.name.trim().length > 100) {
      details.push({ field: 'name', message: 'name must be between 2 and 100 characters' });
    } else {
      payload.name = input.name.trim();
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(input, 'email')) {
    if (typeof input.email !== 'string' || input.email.trim().length === 0) {
      details.push({ field: 'email', message: 'email is required' });
    } else {
      const email = input.email.trim().toLowerCase();

      if (!isValidEmail(email)) {
        details.push({ field: 'email', message: 'email must be valid' });
      } else {
        payload.email = email;
      }
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(input, 'password')) {
    if (typeof input.password !== 'string' || input.password.length < 6) {
      details.push({ field: 'password', message: 'password must be at least 6 characters' });
    } else {
      payload.password = input.password;
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(input, 'role')) {
    if (!ROLES.includes(input.role)) {
      details.push({ field: 'role', message: 'role must be one of: seller, admin' });
    } else {
      payload.role = input.role;
    }
  }

  if (partial && Object.prototype.hasOwnProperty.call(input, 'is_active')) {
    if (typeof input.is_active !== 'boolean') {
      details.push({ field: 'is_active', message: 'is_active must be a boolean' });
    } else {
      payload.isActive = input.is_active;
    }
  }

  if (partial && Object.prototype.hasOwnProperty.call(input, 'isActive')) {
    if (typeof input.isActive !== 'boolean') {
      details.push({ field: 'isActive', message: 'isActive must be a boolean' });
    } else {
      payload.isActive = input.isActive;
    }
  }

  if (partial && Object.keys(payload).length === 0) {
    details.push({ field: 'body', message: 'at least one user field is required' });
  }

  if (details.length > 0) {
    throw new AppError('User validation failed', 422, details);
  }

  return payload;
}

async function ensureUniqueEmail(email, currentUserId = null) {
  if (!email) {
    return;
  }

  const duplicate = await User.findOne({ email });

  if (duplicate && duplicate._id.toString() !== currentUserId) {
    throw new AppError('email already exists', 409, [
      { field: 'email', message: 'email must be unique' },
    ]);
  }
}

export async function getUsers(queryParams = {}) {
  const page = validatePaginationValue(queryParams.page, 'page') || DEFAULT_PAGE;
  const limit = validatePaginationValue(queryParams.limit, 'limit') || DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find({}).sort({ name: 1 }).skip(skip).limit(limit),
    User.countDocuments({}),
  ]);

  return {
    data: users.map(formatUser),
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

export async function getUserById(id) {
  validateObjectId(id);

  const user = await User.findById(id);

  if (!user) {
    throw new AppError(`User with id ${id} not found`, 404);
  }

  return formatUser(user);
}

export async function createUser(input) {
  const payload = validateUserInput(input);
  await ensureUniqueEmail(payload.email);

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const user = await User.create({
    name: payload.name,
    email: payload.email,
    passwordHash,
    role: payload.role,
    isActive: true,
  });

  return formatUser(user);
}

export async function updateUser(id, input) {
  validateObjectId(id);

  const payload = validateUserInput(input, { partial: true });
  await ensureUniqueEmail(payload.email, id);

  const update = { ...payload };
  delete update.password;

  if (payload.password) {
    update.passwordHash = await bcrypt.hash(payload.password, 10);
  }

  const user = await User.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new AppError(`User with id ${id} not found`, 404);
  }

  return formatUser(user);
}

export async function deactivateUser(id) {
  validateObjectId(id);

  const user = await User.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError(`User with id ${id} not found`, 404);
  }

  return formatUser(user);
}

export { formatUser };
