import fs from 'fs';
let code = fs.readFileSync('src/api/orders.ts', 'utf8');
code = code.replace(
  '// Admin: Update order status',
  `// Admin: Get order details\nordersRouter.get("/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {\n  try {\n    const order = await db.select().from(orders).where(eq(orders.id, Number(req.params.id)));\n    if (!order.length) return res.status(404).json({error: "Order not found"});\n    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, Number(req.params.id)));\n    res.json({...order[0], items});\n  } catch (error) {\n    res.status(500).json({ error: "Failed to fetch order details" });\n  }\n});\n\n// Admin: Update order status`
);
fs.writeFileSync('src/api/orders.ts', code);
