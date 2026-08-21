import { db } from "./dist/src/db/index.js";
import { users } from "./dist/src/db/schema.js";
import bcrypt from "bcryptjs";

async function seed() {
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({
    name: "Admin",
    email: "admin@whiztechbd.com",
    password: hashedPassword,
    role: "super_admin"
  });
  console.log("Admin created!");
  process.exit(0);
}
seed();
