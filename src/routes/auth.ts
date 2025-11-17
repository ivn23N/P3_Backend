import { Router } from "express";
import { getDb } from "../mongo";
import { UserDB, JwtPayload, RegisterBody, LoginBody } from "../types";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

const router = Router();

dotenv.config();

const SECRET = process.env.SECRET;

const coleccionUsers = () => getDb().collection<UserDB>("users");

//verificar formato email
const isValidEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

router.get("/", (_req, res) => {
  res.send("Ruta auth OK");
});

//POST, ruta: /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body as RegisterBody;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "username, email y password son obligatorios" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "email no tiene formato válido" });
    }

    const users = coleccionUsers();

    const exists = await users.findOne({
      $or: [{ email }, { username }]
    });

    if (exists) {
      return res
        .status(409)
        .json({ message: "Usuario o email ya registrado" });
    }

    const passHash = await bcrypt.hash(password, 10);

    const newUser: UserDB = {
      username,
      email,
      passwordHash: passHash,
      createdAt: new Date()
    };

    await users.insertOne(newUser);

    //Usuario creado
    res.status(201).json({ message: "User created" });
  } catch (err) {
  console.error("Error en /api/auth/register:", err);
  res
    .status(500)
    .json({ message: "Internal server error", error: (err as Error).message });
}

});

//POST  ruta: /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = (req.body || {}) as LoginBody;

    //Si el body no es JSON o esta vacio
    if (!req.body) {
      return res.status(400).json({ message: "Invalid JSON body" });
    }

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email y password son obligatorios" });
    }

    const users = coleccionUsers();

    const user = await users.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const validPass = await bcrypt.compare(password, user.passwordHash);

    if (!validPass) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    //Por si el Secret no esta definido en el .env
    if (!SECRET) {
      console.error("SECRET no está definido en .env");
      return res.status(500).json({ message: "Internal server error" });
    }

    const token = jwt.sign(
      {
        id: user._id?.toString(),
        email: user.email,
        username: user.username
      } as JwtPayload,
      SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({ token });
  } catch (err) {
    console.error("Error en /api/auth/login:", err);
    res
      .status(500)
      .json({ message: "Internal server error", error: (err as Error).message });
  }
});


export default router;
