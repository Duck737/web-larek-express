import { Router } from 'express';
import { validateCreateProduct } from '../middlewares/validatons';
import { createProduct, getProducts } from '../controllers/products';

const router = Router();

router.get('/', getProducts);
router.post('/', validateCreateProduct, createProduct);

export default router;
