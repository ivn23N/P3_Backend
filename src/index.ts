import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import { connectMongoDB } from "./mongo";
import rutasAuth from "./routes/auth";
import rutasProducts from "./routes/products";
import rutasCart from "./routes/cart";

dotenv.config();

connectMongoDB();

const app = express();
app.use(express.json());

app.use(
  (
    err: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ message: "Invalid JSON body" });
      return;
    }
    next(err);
  }
);

//paths
app.use("/api/auth", rutasAuth);
app.use("/api/products", rutasProducts);
app.use("/api/cart", rutasCart);

//path que no exista
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Not found" });
});

app.listen(3000, () => console.log("API funconando en el puerto 3000"));
