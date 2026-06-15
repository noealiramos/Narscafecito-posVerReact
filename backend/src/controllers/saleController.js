import * as saleService from '../services/saleService.js';

export async function getSales(req, res, next) {
  try {
    const result = await saleService.getSales(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function createSale(req, res, next) {
  try {
    const sale = await saleService.createSale(req.body);
    res.status(201).json(sale);
  } catch (error) {
    next(error);
  }
}

export async function getSaleById(req, res, next) {
  try {
    const sale = await saleService.getSaleById(req.params.id);
    res.status(200).json(sale);
  } catch (error) {
    next(error);
  }
}
