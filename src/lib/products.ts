import type { Product } from '@/types';
import { PlaceHolderImages } from './placeholder-images';

const imageMap = PlaceHolderImages.reduce((acc, img) => {
  acc[img.id] = { url: img.imageUrl, hint: img.imageHint };
  return acc;
}, {} as Record<string, { url: string; hint: string }>);


// This data is based on the Java Swing application's sample data.
// It is used by the `scripts/seed.ts` to populate Firestore.
export const products: (Omit<Product, 'id' | 'imageUrl' | 'imageHint'> & { id: string, imageUrl: string, imageHint: string })[] = [
  { id: "Milk", name: "Milk", price: 40, category: "Grocery", stock: 50, imageUrl: imageMap['milk'].url, imageHint: imageMap['milk'].hint },
  { id: "Bread", name: "Bread", price: 30, category: "Grocery", stock: 40, imageUrl: imageMap['bread'].url, imageHint: imageMap['bread'].hint },
  { id: "Rice", name: "Rice", price: 60, category: "Grocery", stock: 100, imageUrl: imageMap['rice'].url, imageHint: imageMap['rice'].hint },
  { id: "Oil", name: "Oil", price: 120, category: "Grocery", stock: 30, imageUrl: imageMap['oil'].url, imageHint: imageMap['oil'].hint },
  { id: "Soap", name: "Soap", price: 25, category: "Personal", stock: 80, imageUrl: imageMap['soap'].url, imageHint: imageMap['soap'].hint },
  { id: "Shampoo", name: "Shampoo", price: 150, category: "Personal", stock: 25, imageUrl: imageMap['shampoo'].url, imageHint: imageMap['shampoo'].hint },
];
