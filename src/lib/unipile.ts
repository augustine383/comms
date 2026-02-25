
/**
 * @fileOverview Unipile API client for sending WhatsApp messages.
 */
import { Storage } from './storage';

export const UnipileClient = {
  sendMessage: async (chatId: string, text: string) => {
    try {
      const settings = Storage.getSettings();
      
      console.log(`[UnipileClient] Attempting to send message to ${chatId}`);
      
      if (!settings.unipileApiKey) {
        console.warn('[Unipile] Missing API Key. Simulation mode.');
        console.log(`[SIMULATION] To ${chatId}: ${text}`);
        return true;
      }

      const response = await fetch(`${settings.unipileBaseUrl}/messages`, {
        method: 'POST',
        headers: {
          'X-API-KEY': settings.unipileApiKey,
          'Content-Type': 'application/json',
          'accept': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          account_id: settings.unipileAccountId
        }),
      });

      const responseData = await response.text();
      
      if (!response.ok) {
        console.error(`[Unipile API Error] Status: ${response.status}`, responseData);
        return false;
      }

      console.log('[Unipile API Success] Message sent:', responseData);
      return true;
    } catch (error) {
      console.error('[Unipile Network Exception]:', error);
      return false;
    }
  }
};
