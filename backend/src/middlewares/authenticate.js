import { User } from '../models/User.js';
import { verifyToken } from '../services/authService.js';
import { AppError } from '../utils/AppError.js';

export async function authenticate(req, _res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid authorization token', 401);
    }

    const token = authorization.slice('Bearer '.length).trim();

    if (!token) {
      throw new AppError('Missing or invalid authorization token', 401);
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      throw new AppError('Missing or invalid authorization token', 401);
    }

    if (!user.isActive) {
      throw new AppError('User is inactive', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
