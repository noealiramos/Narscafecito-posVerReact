import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { formatUser } from './userService.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }

  return secret;
}

function getJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN || '8h';
}

export function validateAuthConfig() {
  getJwtSecret();
}

function validateLoginInput(input) {
  const details = [];

  if (typeof input.email !== 'string' || input.email.trim().length === 0) {
    details.push({ field: 'email', message: 'email is required' });
  }

  if (typeof input.password !== 'string' || input.password.length === 0) {
    details.push({ field: 'password', message: 'password is required' });
  }

  if (details.length > 0) {
    throw new AppError('Login validation failed', 422, details);
  }

  return {
    email: input.email.trim().toLowerCase(),
    password: input.password,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: getJwtExpiresIn() }
  );
}

export async function login(input) {
  const payload = validateLoginInput(input);
  const user = await User.findOne({ email: payload.email }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('User is inactive', 403);
  }

  return {
    token: signToken(user),
    user: formatUser(user),
  };
}

export async function getMe(user) {
  return {
    user: formatUser(user),
  };
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch (_error) {
    throw new AppError('Missing or invalid authorization token', 401);
  }
}
