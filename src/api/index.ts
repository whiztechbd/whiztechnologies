import { Router } from "express";
import { db } from "../db/index.js";
import { iptvPackages } from "../db/schema.js";
import { servicesRouter } from "./services.js";
import { portfolioRouter, clientsRouter } from "./portfolio.js";
import { blogRouter } from "./blog.js";
import { shopRouter } from "./shop.js";
import { iptvRouter } from "./iptv.js";
import { ordersRouter } from "./orders.js";
import { customOrdersRouter } from "./custom-orders.js";
import { uploadRouter } from "./upload.js";
import { userRouter } from "./user.js";
import { settingsRouter } from "./settings.js";
import { notificationsRouter } from "./notifications.js";
import { contactRouter } from "./contact.js";
import { supermarketRouter } from "./supermarket.js";
import { couponsRouter } from "./coupons.js";
import { consultationsRouter } from "./consultations.js";
import { referralsRouter } from "./referrals.js";

export const apiRouter = Router();

apiRouter.use("/services", servicesRouter);
apiRouter.use("/portfolio", portfolioRouter);
apiRouter.use("/clients", clientsRouter);
apiRouter.use("/blog", blogRouter);
apiRouter.use("/shop", shopRouter);
apiRouter.use("/iptv", iptvRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/custom-orders", customOrdersRouter);
apiRouter.use("/upload", uploadRouter);
apiRouter.use("/user", userRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/contact", contactRouter);
apiRouter.use("/supermarket", supermarketRouter);
apiRouter.use("/coupons", couponsRouter);
apiRouter.use("/consultations", consultationsRouter);
apiRouter.use("/referrals", referralsRouter);

apiRouter.get("/iptv-packages", async (req, res) => {
  try {
    const packages = await db.select().from(iptvPackages);
    res.json(packages);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch IPTV packages" });
  }
});
