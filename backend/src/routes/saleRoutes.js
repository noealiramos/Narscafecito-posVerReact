import { Router } from 'express';

import { createSale, getSaleById, getSales } from '../controllers/saleController.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorizeRoles } from '../middlewares/authorizeRoles.js';

const router = Router();

router.get('/', authenticate, authorizeRoles('admin', 'seller'), getSales);
router.post('/', authenticate, authorizeRoles('admin', 'seller'), createSale);
router.get('/:id', authenticate, authorizeRoles('admin', 'seller'), getSaleById);

export default router;
