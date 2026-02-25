
/**
 * @fileOverview Unipile API client for sending WhatsApp messages.
 */
import { Storage } from './storage';

export const UnipileClient = {
  sendMessage: async (chatId: string, text: string) => {
    try {
      const settings = Storage.getSettings();
      
      // Ensure chatId is in the correct format for WhatsApp (number@c.us)
      // Unipile requires this specific format for the chat_id field
      let formattedChatId = chatId;
      if (!chatId.includes('@')) {
        formattedChatId = `${chatId.replace(/\+/g, '')}@c.us`;
      }
      
      console.log(`[UnipileClient] Attempting to send message to: ${formattedChatId}`);
      
      if (!settings.unipileApiKey) {
        console.warn('[Unipile] Missing API Key. Check Settings Page. Running in SIMULATION MODE.');
        console.log(`[SIMULATION OUTPUT] To ${formattedChatId}: ${text}`);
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
          chat_id: formattedChatId,
          text: text,
          account_id: settings.unipileAccountId
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Unipile API Error] Status ${response.status}:`, errorText);
        return false;
      }

      console.log(`[Unipile API Success] Message delivered to queue for ${formattedChatId}`);
      return true;
    } catch (error) {
      console.error('[Unipile Network Exception]:', error);
      return false;
    }
  }
};
