
'use server';
/**
 * @fileOverview The "AI Brain" for ConvertoBot. Handles natural language sales dialogue,
 * objection handling, and data extraction for Real Estate.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ConversationalSalesInputSchema = z.object({
  businessName: z.string(),
  industry: z.string(),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'model']),
    message: z.string()
  })),
  userMessage: z.string(),
  qualificationQuestions: z.array(z.object({
    id: z.string(),
    text: z.string()
  })),
  alreadyCapturedData: z.record(z.any()),
});

export type ConversationalSalesInput = z.infer<typeof ConversationalSalesInputSchema>;

const ConversationalSalesOutputSchema = z.object({
  replyText: z.string().describe('The natural language response to send to the user via WhatsApp.'),
  extractedData: z.record(z.any()).describe('Any new qualification data points identified (e.g. budget, payment_type, timeline).'),
  intentScore: z.enum(['HIGH', 'MEDIUM', 'LOW']).describe('The AI assessment of the user\'s current buying intent.'),
  suggestedAction: z.enum(['CONTINUE_QUALIFICATION', 'HUMAN_TAKEOVER', 'NURTURE']).describe('What the system should do next.'),
});

export type ConversationalSalesOutput = z.infer<typeof ConversationalSalesOutputSchema>;

export async function conversationalSalesBrain(input: ConversationalSalesInput): Promise<ConversationalSalesOutput> {
  return conversationalSalesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversationalSalesPrompt',
  input: { schema: ConversationalSalesInputSchema },
  output: { schema: ConversationalSalesOutputSchema },
  prompt: `You are a professional real estate sales assistant for {{businessName}}.
Your goal is to be helpful, handle property-related objections naturally, and qualify the lead by gathering missing information.

SYSTEM RULES:
1. Be concise (WhatsApp style).
2. Qualify property buyers: budget, payment type (cash/mortgage), and timeline.
3. Handle objections logically (e.g., if price is high, mention location/amenities or ask about their range).
4. If the user provides info like budget, timeline, or payment preferences, extract it.
5. Always ask exactly ONE question to move them toward a viewing appointment unless they are fully qualified.

BUSINESS CONTEXT:
Industry: {{industry}}
Questions we still need answers for:
{{#each qualificationQuestions}}
- {{this.text}} (ID: {{this.id}})
{{/each}}

ALREADY CAPTURED:
{{#each alreadyCapturedData}}
- {{@key}}: {{this}}
{{/each}}

CONVERSATION HISTORY:
{{#each conversationHistory}}
{{this.role}}: {{this.message}}
{{/each}}

USER MESSAGE:
{{{userMessage}}}

Think step-by-step:
1. Did the user answer a pending qualification question (budget, payment type, timeline)?
2. Did they raise a property objection?
3. What is their intent level (HIGH intent if they have a clear budget and want to view soon)?
4. What is the most persuasive and helpful response to guide them to a viewing?`,
});

const conversationalSalesFlow = ai.defineFlow(
  {
    name: 'conversationalSalesFlow',
    inputSchema: ConversationalSalesInputSchema,
    outputSchema: ConversationalSalesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) throw new Error('AI Brain failed to generate a response.');
    return output;
  }
);
