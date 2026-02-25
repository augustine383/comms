/**
 * @fileOverview Unipile API client for sending WhatsApp messages.
 */
import { Storage } from './storage';

export const UnipileClient = {
  sendMessage: async (chatId: string, text: string) => {
    try {
      const settings = Storage.getSettings();
      
      if (!settings.unipileApiKey || !settings.unipileAccountId) {
        console.warn('[Unipile] Missing API credentials. Simulation mode only.');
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
