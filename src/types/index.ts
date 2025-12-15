import type { Timestamp } from 'firebase/firestore';

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Bill = {
  id: string;
  customerId: string;
  customerName: string;
  customerType: 'Regular' | 'Premium';
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
  subtotal: number;
  discountAmount: number;
  festivalDiscountAmount: number;
  total: number;
  createdAt: Timestamp;
  paymentMethod: 'Cash';
};
