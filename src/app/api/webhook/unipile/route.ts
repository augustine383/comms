import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Enhanced Unipile Webhook Handler
 * Fixed: Awaiting FlowEngine to prevent premature function termination in serverless environments.
 */

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    
    console.log('--- [WEBHOOK EVENT RECEIVED] ---');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Event Type:', payload.event_type);
    
    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      const content = messageData.text || messageData.content || "";
      const isInbound = messageData.is_inbound === true || messageData.is_inbound === "true" || messageData.is_inbound === 1;
      
      // Unipile chat_id is the primary identifier for replies
      const identifier = messageData.chat_id || messageData.sender_id || messageData.contact_id;

      console.log(`[Webhook Diagnostic]`, {
        isInbound,
        identifier,
        content: content.substring(0, 20) + (content.length > 20 ? "..." : "")
      });

      if (!isInbound) {
        console.log('[Webhook] Result: IGNORED (Outbound message)');
        return NextResponse.json({ status: 'ignored', reason: 'outbound' });
      }

      if (!identifier) {
        console.error('[Webhook] Result: ERROR (No identifier)');
        return NextResponse.json({ status: 'error', reason: 'missing_identifier' }, { status: 400 });
      }

      // CRITICAL: We MUST await this in Next.js Server Actions/Routes 
      // otherwise the process may die before the AI responds.
      try {
        await FlowEngine.handleInbound(identifier, content);
        console.log(`[Webhook] Result: SUCCESS (Flow Engine completed for ${identifier})`);
      } catch (err) {
        console.error('[FlowEngine Error]', err);
      }

      return NextResponse.json({ status: 'ok', processed: true });
    }

    return NextResponse.json({ status: 'ok', event: 'unhandled' });

  } catch (error: any) {
    console.error('[Webhook Critical Error]:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ status: 'online' });
}
