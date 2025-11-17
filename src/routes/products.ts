import { Router } from "express";
import { getDb } from "../mongo";
import { ProductDB, CreateProductBody } from "../types";
import { verifyToken } from "../middleware/verifyToken";

const router = Router();

const coleccionProducts = () => getDb().collection<ProductDB>("products");

// GET /api/products (público)
router.get("/", async (_req, res) => {
  try {
    const products = await coleccionProducts().find().toArray();
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/products (autenticado)
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock } = req.body as CreateProductBody;

    if (name === undefined || price === undefined || stock === undefined) {
      return res
        .status(400)
        .json({ message: "Error: introduzca name, price y stock" });
    }

    if (typeof name !== "string") {
      return res.status(400).json({ message: "Error: name debe ser un string" });
    }

    if (typeof price !== "number" || price <= 0) {
      return res
        .status(400)
        .json({ message: "Error: price debe ser mayor que 0" });
    }

    if (typeof stock !== "number" || stock <= 0) {
      return res
        .status(400)
        .json({ message: "Error: stock debe ser mayor o igual a 0" });
    }

    const product: ProductDB = {
      name,
      description,
      price,
      stock,
      createdAt: new Date()
    };

    const result = await coleccionProducts().insertOne(product);

    const createdProduct = {
      _id: result.insertedId,
      ...product
    };

    res.status(201).json(createdProduct);
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
