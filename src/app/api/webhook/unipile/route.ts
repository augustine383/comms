
import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Unipile Webhook Handler
 */

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    
    // Unipile event structure validation
    // event_type should be message.created or similar
    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      const senderId = messageData.sender_id; // Typically the phone number or chat ID
      const content = messageData.text;

      if (senderId && content) {
        await FlowEngine.handleInbound(senderId, content);
      }
    }

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
