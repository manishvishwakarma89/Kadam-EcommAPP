import mongoose from "mongoose";
const { Schema, model } = mongoose;
export const Product = model("Product", new Schema({
  name: { type: String, required: true }, category: { type: String, index: true },
  price: { type: Number, required: true }, unit: { type: String, default: "250g" },
  image: String, images: [String], bestseller: { type: Boolean, default: false }, description: String, inStock: { type: Boolean, default: true },
}, { timestamps: true }));
export const User = model("User", new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: "" }, address: { type: String, default: "" },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));
export const Order = model("Order", new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  customer: { name: String, phone: String, email: String, address: String },
  items: [{ product: { type: Schema.Types.ObjectId, ref: "Product" }, name: String, price: Number, qty: Number }],
  total: Number, status: { type: String, default: "pending" },
}, { timestamps: true }));
export const Category = model("Category", new Schema({ name: String, slug: String, image: String, order: Number }));
