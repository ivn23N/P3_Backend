import { ObjectId } from "mongodb";

export type UserDB = {
  _id?: ObjectId;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

export type ProductDB = {
  _id?: ObjectId;
  name: string;
  description?: string;
  price: number;
  stock: number;
  createdAt: Date;
};

export type CartItemDB = {
  productId: ObjectId;
  quantity: number;
};

export type CartDB = {
  _id?: ObjectId;
  userId: ObjectId;
  items: CartItemDB[];
};

export type JwtPayload = {
  id: string;
  email: string;
  username: string;
};

export type RegisterBody = {
  username: string;
  email: string;
  password: string;
};

export type LoginBody = {
  email: string;
  password: string;
};

export type CreateProductBody = {
  name: string;
  description?: string;
  price: number;
  stock: number;
};

export type AddToCartBody = {
  productId: string;
  quantity: number;
};
