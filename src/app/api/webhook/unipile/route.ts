
import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Unipile Webhook Handler
 * This endpoint processes real-time events from Unipile, specifically new incoming messages.
 */

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    
    // Log the incoming event for debugging in the developer console
    console.log('[Webhook] Received Unipile event:', payload.event_type);

    // Unipile event structure validation
    // The main event we care about is 'message.created'
    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      // sender_id is the unique ID of the person messaging you
      // text is the content of their message
      const senderId = messageData.sender_id; 
      const content = messageData.text;

      if (senderId && content) {
        // Pass to the hybrid AI engine for processing
        await FlowEngine.handleInbound(senderId, content);
      }
    }

    // Always return 200 OK to Unipile so they don't retry the delivery
    return NextResponse.json({ status: 'ok', received: true });
  } catch (error) {
    console.error('[Webhook Error] Failed to process Unipile payload:', error);
    // Return 500 only on serious failures
    return NextResponse.json({ status: 'error', message: 'Internal Server Error' }, { status: 500 });
  }
}
