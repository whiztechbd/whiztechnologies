import { db } from "./src/db/index.js";
import { users } from "./src/db/schema.js";
import bcrypt from "bcryptjs";

async function seed() {
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({
    name: "Admin",
    email: "admin@whiztechbd.com",
    password: hashedPassword,
    role: "admin"
  });
  console.log("Admin created!");
  process.exit(0);
}
seed();
