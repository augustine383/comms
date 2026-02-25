
import { NextRequest, NextResponse } from 'next/server';
import { FlowEngine } from '@/lib/flow-engine';

/**
 * @fileOverview Enhanced Unipile Webhook Handler
 * Includes deep diagnostics to troubleshoot connectivity and payload issues.
 */

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    
    console.log('--- [WEBHOOK EVENT RECEIVED] ---');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Event Type:', payload.event_type);
    
    if (payload.event_type === 'message.created') {
      const messageData = payload.data;
      
      // Extract content - Unipile uses 'text' or 'content' depending on message type
      const content = messageData.text || messageData.content || "";
      
      // Robust Inbound Check
      // Unipile might send boolean true, string "true", or number 1
      const isInbound = messageData.is_inbound === true || messageData.is_inbound === "true" || messageData.is_inbound === 1;
      
      // Identifier - 'chat_id' is preferred for replying
      const chatId = messageData.chat_id;
      const senderId = messageData.sender_id || messageData.contact_id;
      const identifier = chatId || senderId;

      console.log(`[Webhook Diagnostic]`, {
        isInbound,
        identifier,
        content: content.substring(0, 20) + (content.length > 20 ? "..." : ""),
        hasChatId: !!chatId,
        hasSenderId: !!senderId
      });

      // CRITICAL: Ignore messages sent BY the bot to avoid infinite loops
      if (!isInbound) {
        console.log('[Webhook] Result: IGNORED (Outbound message detected)');
        return NextResponse.json({ status: 'ignored', reason: 'outbound' });
      }

      if (!identifier) {
        console.error('[Webhook] Result: ERROR (No sender identifier found in payload)');
        return NextResponse.json({ status: 'error', reason: 'missing_identifier' }, { status: 400 });
      }

      // Process in background to prevent Webhook timeouts
      console.log(`[Webhook] Result: HANDLED (Triggering Flow Engine for ${identifier})`);
      FlowEngine.handleInbound(identifier, content).catch(err => {
        console.error('[FlowEngine Async Error]', err);
      });

      return NextResponse.json({ status: 'ok', processed: true });
    }

    console.log(`[Webhook] Result: UNHANDLED_EVENT (${payload.event_type})`);
    return NextResponse.json({ status: 'ok', event: 'unhandled' });

  } catch (error: any) {
    console.error('[Webhook Critical Error]:', error.message);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}

/**
 * GET handler to allow easy ping testing of the webhook endpoint
 */
export async function GET() {
  return NextResponse.json({ 
    status: 'online', 
    service: 'ConvertoBot Webhook',
    endpoint: '/api/webhook/unipile',
    instructions: 'Use POST with Unipile payload to trigger AI Brain.'
  });
}
