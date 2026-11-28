import { Router } from 'express';
import { db } from '../db/index.js';
import { contactMessages } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { sendTelegramNotification } from "./telegram.js";

const contactRouter = Router();

// Public: Submit a contact message
contactRouter.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }
    
    const result = await db.insert(contactMessages).values({
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
      isRead: false
    }).returning();
    
    // Send Telegram Notification
    const tgMessage = `💬 <b>New Contact Message!</b>\n\n<b>Name:</b> ${name}\n<b>Email:</b> ${email}\n<b>Subject:</b> ${subject || "No Subject"}\n\n<a href="https://yourwebsite.com/admin/messages">View Message</a>`;
    await sendTelegramNotification(tgMessage);

    res.status(201).json(result[0]);
  } catch (error: any) {
    console.error('Contact submission error:', error);
    res.status(500).json({ error: 'Failed to submit message' });
  }
});

// Admin: Get all messages
contactRouter.get('/admin', authenticateToken, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const messages = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Admin: Mark as read
contactRouter.patch('/admin/:id/read', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await db.update(contactMessages)
      .set({ isRead: true })
      .where(eq(contactMessages.id, parseInt(req.params.id, 10)));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update message' });
  }
});

// Admin: Delete message
contactRouter.delete('/admin/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await db.delete(contactMessages).where(eq(contactMessages.id, parseInt(req.params.id, 10)));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

export { contactRouter };
