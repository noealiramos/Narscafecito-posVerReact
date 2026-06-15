import { Router } from 'express';

import {
  createCustomer,
  getCustomerById,
  getCustomers,
} from '../controllers/customerController.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorizeRoles } from '../middlewares/authorizeRoles.js';

const router = Router();

router.get('/', authenticate, authorizeRoles('admin', 'seller'), getCustomers);
router.post('/', authenticate, authorizeRoles('admin', 'seller'), createCustomer);
router.get('/:id', authenticate, authorizeRoles('admin', 'seller'), getCustomerById);

export default router;
