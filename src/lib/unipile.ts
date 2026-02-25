
/**
 * @fileOverview Unipile API client for sending WhatsApp messages.
 */
import { Storage } from './storage';

export const UnipileClient = {
  sendMessage: async (chatId: string, text: string) => {
    try {
      const settings = Storage.getSettings();
      
      // DIAGNOSTIC LOG
      console.log(`[UnipileClient] Send triggered to: ${chatId}`);
      
      if (!settings.unipileApiKey) {
        console.warn('[Unipile] Missing API Key. Check Settings Page. Running in SIMULATION MODE.');
        console.log(`[SIMULATION OUTPUT] To ${chatId}: ${text}`);
        return true; // Return true so flow logic continues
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

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Unipile API Error] Status ${response.status}:`, errorText);
        return false;
      }

      console.log(`[Unipile API Success] Message delivered to queue for ${chatId}`);
      return true;
    } catch (error) {
      console.error('[Unipile Network Exception]:', error);
      return false;
    }
  }
};
