import { Router } from "express";
import { getDb } from "../mongo";
import {
  CartDB,
  CartItemDB,
  ProductDB,
  AddToCartBody,
  JwtPayload
} from "../types";
import { AuthRequest, verifyToken } from "../middleware/verifyToken";
import { ObjectId } from "mongodb";

const router = Router();

const coleccionCarts = () => getDb().collection<CartDB>("carts");
const coleccionProducts = () => getDb().collection<ProductDB>("products");

//GET  ruta: /api/cart
router.get("/", verifyToken, async (req: AuthRequest, res) => {
  try {
    const payload = req.user as JwtPayload | undefined;

    if (!payload || !payload.id) {
      return res.status(401).json({ message: "Token invaldio" });
    }

    const userId = new ObjectId(payload.id);

    const cart = await coleccionCarts().findOne({ userId });

    if (!cart) {
      return res.status(200).json({ items: [] });
    }

    res.status(200).json(cart);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

//PUT  rutoa: /api/cart/add
router.put("/add", verifyToken, async (req: AuthRequest, res) => {
  try {
    const payload = req.user as JwtPayload | undefined;

    if (!payload || !payload.id) {
      return res.status(401).json({ message: "Token invalido" });
    }

    const { productId, quantity } = req.body as AddToCartBody;

    if (!productId || quantity === undefined) {
      return res
        .status(400)
        .json({ message: "Error: intoroduzca productId y quantity" });
    }

    if (!ObjectId.isValid(productId)) {
      return res.status(404).json({ message: "product not found" });
    }

    if (typeof quantity !== "number" || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "Error: quantity no puede valer 0" });
    }

    const prodId = new ObjectId(productId);

    const product = await coleccionProducts().findOne({ _id: prodId });
    if (!product) {
      return res.status(404).json({ message: "product not found" });
    }

    const userId = new ObjectId(payload.id);

    let cart: CartDB | null = await coleccionCarts().findOne({ userId });

    if (!cart) {
      cart = {
        userId,
        items: []
      } as CartDB;
    }

    const items: CartItemDB[] = [...(cart?.items || [])];

    const existingItem = items.find(
      (item: CartItemDB) => item.productId.toString() === prodId.toString()
    );

    const currentQty = existingItem ? existingItem.quantity : 0;
    const totalQty = currentQty + quantity;

    if (totalQty > product.stock) {
      return res.status(400).json({ message: "Invalid stock" });
    }

    if (existingItem) {
      existingItem.quantity = totalQty;
    } else {
      items.push({
        productId: prodId,
        quantity
      });
    }

    await coleccionCarts().updateOne(
      { userId },
      { $set: { items } },
      { upsert: true }
    );

    const updatedCart = await coleccionCarts().findOne({ userId });

    res.status(200).json(updatedCart);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
