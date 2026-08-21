import { db } from "./src/db/index.js";
import { users } from "./src/db/schema.js";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function run() {
  const email = "whiztechbd@gmail.com";
  const password = await bcrypt.hash("admin123", 10);
  
  const existingUser = await db.select().from(users).where(eq(users.email, email));
  if (existingUser.length > 0) {
    await db.update(users).set({ password, role: "super_admin" }).where(eq(users.email, email));
    console.log("Admin user updated!");
  } else {
    await db.insert(users).values({
      name: "Super Admin",
      email: email,
      password: password,
      role: "super_admin"
    });
    console.log("Admin user created!");
  }
}
run().catch(console.error);
