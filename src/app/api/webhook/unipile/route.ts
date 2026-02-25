
import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Unipile Webhook Handler
 * Enhanced with deep logging to debug why "nothing happens".
 */

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    
    console.log('--- [WEBHOOK EVENT START] ---');
    console.log('Type:', payload.event_type);
    console.log('Full Payload:', JSON.stringify(payload, null, 2));

    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      const senderId = messageData.sender_id; 
      const content = messageData.text || messageData.content; // Support variations in payload
      const isInbound = messageData.is_inbound;
      const chatId = messageData.chat_id;

      console.log(`[DEBUG] Inbound: ${isInbound}, Sender: ${senderId}, Content: "${content?.substring(0, 20)}..."`);

      // CRITICAL: We only process messages FROM the customer.
      // However, if you are messaging yourself for testing, we log it clearly.
      if (isInbound === false) {
        console.log('[Webhook] Ignoring outbound message (this is a reply from the bot/account itself).');
        return NextResponse.json({ status: 'ok' });
      }

      if (content) {
        const identifier = chatId || senderId;
        console.log(`[Webhook] Triggering Flow Engine for identifier: ${identifier}`);
        
        // Use a background promise so we can return 200 OK to Unipile immediately
        FlowEngine.handleInbound(identifier, content).catch(err => {
          console.error('[FlowEngine Error]', err);
        });
      } else {
        console.warn('[Webhook] No content found in message data.');
      }
    }

    console.log('--- [WEBHOOK EVENT END] ---');
    return NextResponse.json({ status: 'ok' });

  } catch (error: any) {
    console.error('[Webhook Error] CRITICAL FAILURE:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
