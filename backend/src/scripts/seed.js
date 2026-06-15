import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { connectDB } from '../config/db.js';
import { Customer } from '../models/Customer.js';
import { Product } from '../models/Product.js';

dotenv.config();

const products = [
  { name: 'Café Americano', price: 5.0, stock: 20 },
  { name: 'Café con Leche', price: 6.5, stock: 15 },
  { name: 'Capuchino', price: 7.0, stock: 12 },
  { name: 'Espresso', price: 4.5, stock: 18 },
  { name: 'Croissant', price: 3.5, stock: 10 },
  { name: 'Pan de chocolate', price: 4.0, stock: 8 },
  { name: 'Galleta de avena', price: 2.5, stock: 25 },
  { name: 'Sandwich de jamón', price: 8.5, stock: 6 },
];

const customers = [
  { name: 'Juan García', phoneOrEmail: 'juan@example.com', purchasesCount: 4 },
  { name: 'María López', phoneOrEmail: 'maria@example.com', purchasesCount: 8 },
  { name: 'Carlos Ruiz', phoneOrEmail: '+525512345678', purchasesCount: 2 },
  { name: 'Ana Torres', phoneOrEmail: 'ana@example.com', purchasesCount: 0 },
];

function normalizeSearchText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

async function seedDatabase() {
  try {
    await connectDB();

    await Product.deleteMany({});
    await Customer.deleteMany({});

    await Product.insertMany(
      products.map((product) => ({
        ...product,
        searchName: normalizeSearchText(product.name),
      }))
    );

    await Customer.insertMany(
      customers.map((customer) => ({
        ...customer,
        searchName: normalizeSearchText(customer.name),
        searchPhoneOrEmail: normalizeSearchText(customer.phoneOrEmail),
      }))
    );

    console.log(`Seed completed: ${products.length} products inserted`);
    console.log(`Seed completed: ${customers.length} customers inserted`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
