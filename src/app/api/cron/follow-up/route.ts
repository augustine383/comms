import { NextResponse } from 'next/server';
import { Storage } from '@/lib/storage';
import { UnipileClient } from '@/lib/unipile';
import { generateContextualFollowUp } from '@/ai/flows/contextual-follow-up-flow';

/**
 * @fileOverview Simulated Cron Route to process automated follow-ups.
 * In production, this would be hit by a cron service (e.g. Vercel Cron).
 */

export async function GET() {
  try {
    const leads = Storage.getLeads();
    const configs = Storage.getConfigs();
    const config = configs[0];
    
    if (!config) return NextResponse.json({ message: 'No config found' });

    const now = new Date();
    let sentCount = 0;

    for (const lead of leads) {
      if (lead.status !== 'OPEN') continue;

      const lastActive = new Date(lead.last_message_at);
      const hoursSinceLastActive = (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60);

      // Check for follow-up message matching the current stage
      const nextStage = lead.follow_up_stage + 1;
      const followUp = config.followUpMessages.find(f => f.stage === nextStage);

      if (followUp && hoursSinceLastActive >= followUp.delayHours) {
        // Generate contextual message using Gemini
        const message = await generateContextualFollowUp({
          businessName: config.businessName,
          conversationHistory: [], // In prod, pass real history
          qualificationStage: lead.lead_score,
          leadDetails: {
            budget: lead.answers.budget,
            timeline: lead.answers.timeline,
          },
          followUpStage: nextStage
        });

        await UnipileClient.sendMessage(lead.phone_number, message);
        
        // Update lead stage
        lead.follow_up_stage = nextStage;
        lead.last_message_at = now.toISOString();
        Storage.saveLead(lead);
        sentCount++;
      }
    }

    return NextResponse.json({ success: true, followUpsSent: sentCount });
  } catch (error) {
    console.error('Follow-up cron error:', error);
    return NextResponse.json({ error: 'Failed to process follow-ups' }, { status: 500 });
  }
}
