import { NextRequest, NextResponse } from 'next/server';
import { Storage } from '@/lib/storage';
import { UnipileClient } from '@/lib/unipile';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ phoneNumber: string }> }
) {
  try {
    const { phoneNumber } = await params;
    const messages = Storage.getMessages(phoneNumber);
    return NextResponse.json(messages);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ phoneNumber: string }> }
) {
  try {
    const { phoneNumber } = await params;
    const { content } = await req.json();
    if (!content) return NextResponse.json({ error: 'Message required' }, { status: 400 });

    // Send via Unipile
    await UnipileClient.sendMessage(phoneNumber, content);

    // Save to history
    const msg = Storage.saveMessage({
      phone_number: phoneNumber,
      role: 'model',
      content: content
    });

    // Mark as Human Takeover if not already
    Storage.saveConversation({
      phone_number: phoneNumber,
      current_state: 'HUMAN_TAKEOVER',
      last_updated: new Date().toISOString()
    });

    return NextResponse.json(msg);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
