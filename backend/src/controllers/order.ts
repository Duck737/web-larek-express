import { NextFunction, Request, Response } from 'express';
import { faker } from '@faker-js/faker';
import Product from '../models/products';
import BadRequestError from '../errors/bad-request-error';

interface OrderRequestBody {
  payment: 'card' | 'online';
  email: string;
  phone: string;
  address: string;
  total: number;
  items: string[];
}
const createOrder = async (
  req: Request<unknown, unknown, OrderRequestBody>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { total, items } = req.body;

    const uniqueItems = [...new Set(items)];
    const products = await Product.find({ _id: { $in: uniqueItems } });

    if (products.length !== uniqueItems.length) {
      return next(new BadRequestError('Один или несколько товаров не найдены'));
    }

    const productsMap = new Map(
      products.map((product) => [String(product._id), product]),
    );

    const prices = items.map((itemId) => {
      const product = productsMap.get(itemId);

      if (!product) {
        throw new BadRequestError('Один или несколько товаров не найдены');
      }

      if (product.price === null || product.price === undefined) {
        throw new BadRequestError('Один или несколько товаров недоступны для покупки');
      }

      return product.price;
    });

    const calculatedTotal = prices.reduce((sum, price) => sum + price, 0);

    if (calculatedTotal !== total) {
      return next(new BadRequestError('Некорректная сумма заказа'));
    }

    return res.status(201).json({
      id: faker.string.uuid(),
      total: calculatedTotal,
    });
  } catch (error) {
    return next(error);
  }
};

export default createOrder;
