import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const products = [
  {
    name: "Classic Chronograph Silver",
    description: "Precision engineered silver chronograph with sapphire crystal and genuine leather strap.",
    price: 45000,
    category: "Men",
    subcategory: "Watches",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=2099",
    stock: 15
  },
  {
    name: "Midnight Stealth Diver",
    description: "Water-resistant to 200m, this matte black dive watch is the ultimate professional tool.",
    price: 75000,
    category: "Men",
    subcategory: "Watches",
    image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=1974",
    stock: 8
  },
  {
    name: "Rose Gold Elite",
    description: "Elegant rose gold finish with a minimalist face. Perfect for formal occasions.",
    price: 125000,
    category: "Women",
    subcategory: "Watches",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=1976",
    stock: 20
  },
  {
    name: "Slim Fit Wool Blazer",
    description: "Tailored from 100% Italian wool, providing a sharp silhouette and unmatched comfort.",
    price: 18500,
    category: "Men",
    subcategory: "Shirts",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=1974",
    stock: 25
  },
  {
    name: "Calvin Formal Pants",
    description: "Handcrafted charcoal grey trousers with a sharp crease and premium wool blend.",
    price: 8500,
    category: "Men",
    subcategory: "Pants",
    image: "https://images.unsplash.com/photo-1624371414361-e6e8ea30245b?q=80&w=1974",
    stock: 12
  },
  {
    name: "Diamond Jubilee Edition",
    description: "Exquisite craftsmanship featuring real diamond accents and an automatic movement.",
    price: 450000,
    category: "Women",
    subcategory: "Watches",
    image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=1974",
    stock: 3
  },
  {
    name: "Junior Explorer Watch",
    description: "Durable, waterproof, and stylish watch built for the next generation of adventurers.",
    price: 4500,
    category: "Kids",
    subcategory: "Watches",
    image: "https://images.unsplash.com/photo-1510017803434-a899398421b3?q=80&w=1974",
    stock: 30
  }
];

async function seed() {
  console.log("Starting seed...");
  try {
    const batch = writeBatch(db);
    for (const p of products) {
      const id = p.name.toLowerCase().replace(/\s+/g, '-');
      const ref = doc(collection(db, 'products'), id);
      batch.set(ref, {
        ...p,
        id,
        createdAt: new Date().toISOString()
      });
    }
    await batch.commit();
    console.log("Seed successful!");
  } catch (error) {
    console.error("Seed failed:", error);
  }
}

seed();
