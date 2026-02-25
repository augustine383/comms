'use server';
/**
 * @fileOverview This file defines a Genkit flow for interpreting free-form user messages.
 * The flow determines whether to guide the user back to structured options or to summarize their inquiry for a human agent.
 *
 * - freeTextInquiryInterpretation - The main function to call the AI flow.
 * - FreeTextInquiryInterpretationInput - The input type for the interpretation function.
 * - FreeTextInquiryInterpretationOutput - The return type for the interpretation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FreeTextInquiryInterpretationInputSchema = z.object({
  message: z.string().describe('The free-form message from the user.'),
});
export type FreeTextInquiryInterpretationInput = z.infer<
  typeof FreeTextInquiryInterpretationInputSchema
>;

const FreeTextInquiryInterpretationOutputSchema = z.object({
  action:
    z.enum(['guide_to_options', 'summarize_for_human']).describe(
      'The suggested action: guide user back to options or summarize for a human agent.'
    ),
  responseToUser: z.string().describe('The AI-generated response to the user.'),
  summaryForHuman:
    z.string()
      .optional()
      .describe('A summary of the inquiry for a human agent, if action is summarize_for_human.'),
});
export type FreeTextInquiryInterpretationOutput = z.infer<
  typeof FreeTextInquiryInterpretationOutputSchema
>;

export async function freeTextInquiryInterpretation(
  input: FreeTextInquiryInterpretationInput
): Promise<FreeTextInquiryInterpretationOutput> {
  return freeTextInquiryInterpretationFlow(input);
}

const freeTextInquiryInterpretationPrompt = ai.definePrompt({
  name: 'freeTextInquiryInterpretationPrompt',
  input: {schema: FreeTextInquiryInterpretationInputSchema},
  output: {schema: FreeTextInquiryInterpretationOutputSchema},
  prompt: `You are an AI assistant designed to interpret user messages that deviate from a structured conversation flow.
Your goal is to determine if the user's intent can be addressed by guiding them back to predefined options, or if their inquiry is complex or unique enough to require a human agent's intervention.

Based on the user's message, decide the appropriate 'action':
-   'guide_to_options': If the user's message can be easily re-directed to one of the standard structured options (e.g., 'View options', 'Get pricing', 'Speak to sales'). In this case, provide a 'responseToUser' that politely guides them back to these options.
-   'summarize_for_human': If the user's message expresses a complex, specific, or unclear intent that cannot be handled by the current structured options. In this case, provide a 'responseToUser' indicating that a human agent will assist them, and generate a 'summaryForHuman' of their inquiry.

User's message: {{{message}}}`,
});

const freeTextInquiryInterpretationFlow = ai.defineFlow(
  {
    name: 'freeTextInquiryInterpretationFlow',
    inputSchema: FreeTextInquiryInterpretationInputSchema,
    outputSchema: FreeTextInquiryInterpretationOutputSchema,
  },
  async input => {
    const {output} = await freeTextInquiryInterpretationPrompt(input);
    if (!output) {
      throw new Error('Failed to interpret free-text inquiry.');
    }
    return output;
  }
);
