// To run this script, use: npx tsx scripts/seed.ts
import { collection, writeBatch, doc } from "firebase/firestore";
import { db } from "../src/lib/firebase";
import { products as initialProducts } from "../src/lib/products";

async function seedDatabase() {
  const productsCollection = collection(db, "products");
  const batch = writeBatch(db);

  initialProducts.forEach((product) => {
    // Use the product name as the document ID for simplicity and predictability
    const docRef = doc(productsCollection, product.name);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...productData } = product;
    batch.set(docRef, productData);
  });

  try {
    await batch.commit();
    console.log("🌱 Database seeded successfully with product data.");
  } catch (error) {
    console.error("🔥 Error seeding database:", error);
  }
}

seedDatabase().then(() => {
    // process.exit() is commented out to allow the script to finish writing to Firestore.
    // In some environments, you might need to re-enable it.
    // process.exit(0); 
});
