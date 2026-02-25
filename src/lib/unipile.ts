
/**
 * @fileOverview Unipile API client for sending WhatsApp messages.
 */

const UNIPILE_API_KEY = process.env.UNIPILE_API_KEY || 'Zsqk1hir.75x8Pq3rtJH4B73t+8fJqhNABc9HHXeMiHzpcmms8v8=';
const UNIPILE_BASE_URL = 'https://api25.unipile.com:15535/api/v1';

export const UnipileClient = {
  sendMessage: async (chatId: string, text: string) => {
    try {
      // In a real scenario, we'd need the specific account_id connected to Unipile.
      // For the MVP demo, we simulate the request.
      console.log(`[Unipile] Sending to ${chatId}: ${text}`);
      
      const response = await fetch(`${UNIPILE_BASE_URL}/messages`, {
        method: 'POST',
        headers: {
          'X-API-KEY': UNIPILE_API_KEY,
          'Content-Type': 'application/json',
          'accept': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error('[Unipile Error]', err);
      }
      return response.ok;
    } catch (error) {
      console.error('[Unipile Network Error]', error);
      return false;
    }
  }
};
