
import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Unipile Webhook Handler
 * This endpoint processes real-time events from Unipile, specifically new incoming messages.
 */

export async function POST(req: NextRequest) {
  try {
    // 1. Get the payload
    const payload = await req.json();
    
    // 2. Log exactly what we received (useful for user to check in logs)
    console.log('--------------------------------------------------');
    console.log('[Webhook] New Event Received:', payload.event_type);
    console.log('[Webhook] Payload Data:', JSON.stringify(payload.data, null, 2));

    // 3. Check for message events
    // Unipile sends 'message.created' when a new message is received or sent
    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      // sender_id is usually the phone number or internal Unipile ID of the customer
      // text is the actual message content
      const senderId = messageData.sender_id; 
      const content = messageData.text;

      // We only want to process messages that have content and a sender
      if (senderId && content) {
        console.log(`[Webhook] Processing message from ${senderId}: "${content.substring(0, 30)}..."`);
        
        // Pass to the hybrid AI engine for processing
        // Note: This is an async call but we don't necessarily need to await it
        // if we want to return a 200 to Unipile quickly, but for reliability we await.
        await FlowEngine.handleInbound(senderId, content);
      }
    }

    console.log('[Webhook] Event processed successfully.');
    console.log('--------------------------------------------------');

    // 4. Always return 200 OK to Unipile
    return NextResponse.json({ 
      status: 'ok', 
      message: 'Event received and processed' 
    });

  } catch (error: any) {
    console.error('[Webhook Error] CRITICAL FAILURE:', error.message);
    // Even on error, we usually want to return a 200 to stop Unipile from retrying 
    // infinitely if it's a code-level crash, unless we want the retry.
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
