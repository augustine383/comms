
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
    console.log('Time:', new Date().toISOString());
    console.log('Event Type:', payload.event_type);
    console.log('Payload:', JSON.stringify(payload, null, 2));

    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      // Unipile payloads can vary: sender_id vs sender_name vs chat_id
      const senderId = messageData.sender_id || messageData.contact_id; 
      const content = messageData.text || messageData.content;
      const isInbound = messageData.is_inbound === true;
      const chatId = messageData.chat_id;

      const identifier = chatId || senderId;

      console.log(`[Webhook] Inbound: ${isInbound}, Identifier: ${identifier}, Content: "${content}"`);

      // CRITICAL: We only process messages FROM the customer.
      if (!isInbound) {
        console.log('[Webhook] Ignoring outbound message (this is a reply from the bot itself).');
        return NextResponse.json({ status: 'ok', message: 'Ignored outbound' });
      }

      if (content && identifier) {
        console.log(`[Webhook] Triggering Flow Engine for: ${identifier}`);
        
        // Use background processing to respond to Unipile 200 OK immediately
        FlowEngine.handleInbound(identifier, content).catch(err => {
          console.error('[FlowEngine Runtime Error]', err);
        });
      } else {
        console.warn('[Webhook] Missing content or identifier in data:', { content, identifier });
      }
    } else {
      console.log(`[Webhook] Unhandled event type: ${payload.event_type}`);
    }

    console.log('--- [WEBHOOK EVENT END] ---');
    return NextResponse.json({ status: 'ok' });

  } catch (error: any) {
    console.error('[Webhook Critical Error]:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
