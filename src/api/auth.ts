import { Router } from "express";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sql } from "drizzle-orm";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }
  const normalizedEmail = email.toLowerCase().trim();
  try {
    const existing = await db.select().from(users).where(sql`LOWER(${users.email}) = ${normalizedEmail}`);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.insert(users).values({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });
    res.status(201).json({ message: "User created successfully" });
  } catch (error: any) {
    console.error("[Auth Register Error]", error);
    res.status(500).json({ error: "Registration failed: " + (error?.message || "Internal error") });
  }
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const normalizedEmail = email.toLowerCase().trim();
  try {
    const userResult = await db.select().from(users).where(sql`LOWER(${users.email}) = ${normalizedEmail}`);
    if (userResult.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const user = userResult[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || "whiztech-jwt-secret-key-2026", { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error: any) {
    console.error("[Auth Login Error]", error);
    res.status(500).json({ error: "Login failed: " + (error?.message || "Internal error") });
  }
});
