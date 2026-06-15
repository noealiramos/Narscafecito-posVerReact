import { AppError } from '../utils/AppError.js';

export function authorizeRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError('Insufficient permissions', 403));
      return;
    }

    next();
  };
}
