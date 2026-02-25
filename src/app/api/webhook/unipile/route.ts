
import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Unipile Webhook Handler
 * This endpoint processes real-time events from Unipile.
 * We added a critical check for 'is_inbound' to prevent the bot from responding to itself.
 */

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    
    console.log('--------------------------------------------------');
    console.log('[Webhook] Event Received:', payload.event_type);

    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      // sender_id is the customer's ID
      // chat_id is the unique conversation ID
      const senderId = messageData.sender_id; 
      const content = messageData.text;
      const isInbound = messageData.is_inbound;

      // CRITICAL: Only process messages coming FROM the customer.
      // If we don't check this, the AI will respond to its own messages in a loop.
      if (isInbound === false) {
        console.log('[Webhook] Ignoring outbound message (bot reply).');
        return NextResponse.json({ status: 'ok' });
      }

      if (senderId && content) {
        console.log(`[Webhook] Processing inbound from ${senderId}: "${content.substring(0, 30)}..."`);
        
        // Use chat_id as the primary identifier if available, fallback to sender_id
        const identifier = messageData.chat_id || senderId;
        
        // Pass to the hybrid AI engine
        await FlowEngine.handleInbound(identifier, content);
      }
    }

    console.log('[Webhook] Event processed successfully.');
    console.log('--------------------------------------------------');

    return NextResponse.json({ 
      status: 'ok', 
      message: 'Event received and processed' 
    });

  } catch (error: any) {
    console.error('[Webhook Error] CRITICAL FAILURE:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
