import "dotenv/config";
import mongoose from "mongoose";
import { Product, Category } from "./models.js";
// Images are hotlinked from the live store for development. Re-host them before launch.
const CDN = "https://chhedadryfruits.com/cdn/shop/files/";
const cats = [["Dry Fruits", "dry-fruits", "DRY_FRUITS_1.jpg?v=1718011806"], ["Mithai", "mithai", "MITHAI_6551288f-c1bd-4834-939a-4be737a76fca.jpg?v=1718011860"], ["Dry Snacks", "dry-snacks", "DRY_SNACKS_f17567cd-5cb6-4c7b-bea6-0e71f7e92568.jpg?v=1718011889"], ["Khakra", "khakra", "KHAKHRAS.jpg?v=1718011346"], ["Fresh Farsan", "fresh-farsan", "IMG_5582_1.jpg?v=1718081463"], ["Bakery & Cookies", "chikki", "BAKERY_COOKIES.jpg?v=1718012031"], ["Chocolates", "hm-chocolate", "CANDIES_CHOCOLATES.jpg?v=1718012061"], ["Mukhwas", "mukhwas", "AYURVEDIC_PAN_MUKHAWAS_OPEN1.jpg?v=1717655109"], ["Pickles & Chutneys", "pickles", "PICKLES_CHUTNEYS.jpg?v=1718012129"], ["Fresh Dips", "fresh-dips", "FRESH_DIPS_1.jpg?v=1718278828"], ["Travel Essentials", "travel-essentials", "ChhedaDryFruits_FavIcon.png?v=1752671265"]];
const prods = [["Fresh Farsan", "Dhokla White", 180, "IMG_5582_1.jpg?v=1718081463"], ["Mithai", "Badam Puri", 300, "Badam_Puri_1_20be93f0-bf59-4415-bd47-95353cecd737.jpg?v=1719561996"], ["Khakra", "Bhakri Plain", 80, "Bhakri1_63473115-f897-4f02-9d67-b0d0fbec71fa.jpg?v=1719924487"], ["Dry Snacks", "Almond Chips", 425, "Almond_Chips1.jpg?v=1720412467"], ["Mithai", "3 in 1 Bar (Papad)", 140, "3_in_1_Aam_Papad_Open3.jpg?v=1720158504"], ["Dry Fruits", "Dry Fruit Mix (Full)", 450, "Mixed_Dry_Fruits_97aa9f43-ad35-4e82-a8d6-39eb8353eb72.jpg?v=1746703206"], ["Dry Fruits", "Brazil Nuts", 1050, "Brazil_Nuts.jpg?v=1719576840"], ["Dry Fruits", "Pecan Nuts", 700, "Pecan_Nuts_Open.jpg?v=1719576794"], ["Dry Fruits", "Macadamia Nuts", 900, "Macadamia_Nuts.jpg?v=1719493377"], ["Dry Fruits", "Dry Fruit Royal Mix", 1100, "Royal_Dry_Fruits_Mixture_Open.jpg?v=1719575596"], ["Dry Fruits", "Hazelnuts", 800, "Hazel_Nuts.jpg?v=1745391449"]];
try {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
} catch (e) {
  console.error(`\nCould not connect to MongoDB at ${process.env.MONGO_URI}\n${e.message}`);
  process.exit(1);
}
await Promise.all([Product.deleteMany(), Category.deleteMany()]);
await Category.insertMany(cats.map(([name, slug, img], order) => ({ name, slug, order, image: CDN + img + "&width=550" })));
const BEST = new Set(["Dhokla White", "Badam Puri", "Almond Chips", "Dry Fruit Mix (Full)", "Dry Fruit Royal Mix", "Bhakri Plain"]);
await Product.insertMany(prods.map(([category, name, price, img]) => ({
  category, name, price, unit: "pack", bestseller: BEST.has(name),
  image: CDN + img + "&width=720", images: [CDN + img + "&width=720"],
  description: `${name} from Kadam Store. Fresh, quality-checked and packed to order.`,
})));
console.log(`Seeded ${await Category.countDocuments()} categories and ${await Product.countDocuments()} products into ${mongoose.connection.name}`); process.exit();
