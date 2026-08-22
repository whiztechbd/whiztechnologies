import { db } from "../db/index.js";
import { settings } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const sendTelegramNotification = async (message: string) => {
  try {
    const tokenRecord = await db.select().from(settings).where(eq(settings.key, 'telegramBotToken'));
    const chatIdRecord = await db.select().from(settings).where(eq(settings.key, 'telegramChatId'));
    
    const botToken = tokenRecord.length > 0 ? tokenRecord[0].value : null;
    const chatId = chatIdRecord.length > 0 ? chatIdRecord[0].value : null;
    
    if (!botToken || !chatId) {
      console.log("Telegram notification skipped: Bot token or Chat ID not configured.");
      return;
    }

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML'
      })
    });

    if (!response.ok) {
      console.error(`Telegram API error: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Failed to send Telegram notification", error);
  }
};
