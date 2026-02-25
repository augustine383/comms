'use server';
/**
 * @fileOverview A Genkit flow for generating context-aware and personalized follow-up messages.
 *
 * - generateContextualFollowUp - A function that handles the generation of follow-up messages.
 * - ContextualFollowUpInput - The input type for the generateContextualFollowUp function.
 * - ContextualFollowUpOutput - The return type for the generateContextualFollowUp function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ContextualFollowUpInputSchema = z.object({
  businessName: z.string().describe('The name of the business sending the follow-up.'),
  conversationHistory: z.array(
    z.object({
      role: z.enum(['user', 'system']).describe('The role of the message sender.'),
      message: z.string().describe('The content of the message.'),
    })
  ).describe('The historical messages in the conversation.'),
  qualificationStage: z.string().describe('The current stage of the lead qualification (e.g., ASK_BUDGET, QUALIFIED).'),
  leadDetails: z.object({
    budget: z.string().optional().describe('The budget range selected by the lead.'),
    preference: z.string().optional().describe('The preference selected by the lead (e.g., transmission type for cars).'),
    timeline: z.string().optional().describe('The purchase timeline selected by the lead.'),
  }).describe('Details about the lead captured during qualification.'),
  followUpStage: z.number().int().min(1).max(3).describe('The current follow-up stage (1, 2, or 3).'),
});

export type ContextualFollowUpInput = z.infer<typeof ContextualFollowUpInputSchema>;

const ContextualFollowUpOutputSchema = z.string().describe('The generated context-aware follow-up message.');

export type ContextualFollowUpOutput = z.infer<typeof ContextualFollowUpOutputSchema>;

export async function generateContextualFollowUp(
  input: ContextualFollowUpInput
): Promise<ContextualFollowUpOutput> {
  return contextualFollowUpFlow(input);
}

const contextualFollowUpPrompt = ai.definePrompt({
  name: 'contextualFollowUpPrompt',
  input: { schema: ContextualFollowUpInputSchema },
  output: { schema: ContextualFollowUpOutputSchema },
  prompt: `You are an AI assistant for {{businessName}} designed to generate personalized follow-up messages for inactive leads.
The goal is to re-engage the lead based on their previous interaction.

Here is a summary of the conversation history:
{{#each conversationHistory}}
{{this.role}}: {{this.message}}
{{/each}}

The lead is currently in the "{{qualificationStage}}" stage.
Lead details captured so far:
{{#if leadDetails.budget}}Budget: {{leadDetails.budget}}
{{/if}}{{#if leadDetails.preference}}Preference: {{leadDetails.preference}}
{{/if}}{{#if leadDetails.timeline}}Timeline: {{leadDetails.timeline}}
{{/if}}

This is follow-up number {{followUpStage}}.

Generate a concise, engaging, and personalized follow-up message for this lead.
Do not ask for information that has already been provided.
Encourage them to continue the conversation or take the next step.
Keep the message brief and to the point, suitable for a WhatsApp message.`
});

const contextualFollowUpFlow = ai.defineFlow(
  {
    name: 'contextualFollowUpFlow',
    inputSchema: ContextualFollowUpInputSchema,
    outputSchema: ContextualFollowUpOutputSchema,
  },
  async (input) => {
    const { output } = await contextualFollowUpPrompt(input);
    return output!;
  }
);
