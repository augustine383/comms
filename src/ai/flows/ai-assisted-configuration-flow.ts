'use server';
/**
 * @fileOverview This file implements an AI-assisted tool for administrators to generate and customize industry-specific qualification questions and lead scoring rules.
 *
 * - aiAssistedConfiguration - A function that handles the AI-assisted configuration generation process.
 * - AiAssistedConfigurationInput - The input type for the aiAssistedConfiguration function.
 * - AiAssistedConfigurationOutput - The return type for the aiAssistedConfiguration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiAssistedConfigurationInputSchema = z.object({
  businessName: z
    .string()
    .describe('The name of the business for which the configuration is being generated.'),
  industryDescription: z
    .string()
    .describe(
      'A high-level description of the industry and desired qualification questions and lead scoring rules. Provide context like target audience, typical products/services, and key information to gather.'
    ),
});
export type AiAssistedConfigurationInput = z.infer<
  typeof AiAssistedConfigurationInputSchema
>;

const AiAssistedConfigurationOutputSchema = z.object({
  industry: z.string().describe('The name of the industry deduced from the description.'),
  questions: z
    .array(
      z.object({
        id: z.string().describe('A unique identifier for the question (e.g., budget, transmission, timeline).'),
        questionText: z.string().describe('The actual question to be asked to the lead.'),
        type: z
          .enum(['text', 'multiple-choice'])
          .describe('The type of question (e.g., text input, multiple-choice).'),
        options: z
          .array(z.string())
          .optional()
          .describe('Optional: A list of predefined options for multiple-choice questions.'),
      })
    )
    .describe('A structured list of qualification questions for the industry.'),
  leadScoringRules: z
    .array(
      z.object({
        ruleId: z.string().describe('A unique identifier for the scoring rule.'),
        description: z.string().describe('A human-readable description of the rule.'),
        condition: z
          .string()
          .describe(
            'A logical condition based on question IDs and their answers (e.g., "budget >= 80000 AND timeline == \"This week\""). Use standard logical operators (AND, OR) and comparison operators (==, !=, <, >, <=, >=). For multiple-choice questions, compare the selected option string directly. For numeric comparisons, ensure the value is treated as a number.'
          ),
        score: z.enum(['HIGH', 'MEDIUM', 'LOW']).describe('The lead score assigned if the condition is met.'),
      })
    )
    .describe('A list of rules for assigning a lead score based on answers.'),
  followUpMessages: z
    .array(
      z.object({
        stage: z.number().describe('The follow-up stage (e.g., 1 for 24 hours, 2 for 72 hours, 3 for 7 days).'),
        delayHours: z.number().describe('The delay in hours after which this follow-up message should be sent if no reply.'),
        message: z.string().describe('The text of the follow-up message.'),
      })
    )
    .describe('A list of automated follow-up messages.'),
  confirmationMessage: z
    .string()
    .describe('A general confirmation message to be sent to the user after qualification.'),
});
export type AiAssistedConfigurationOutput = z.infer<
  typeof AiAssistedConfigurationOutputSchema
>;

export async function aiAssistedConfiguration(
  input: AiAssistedConfigurationInput
): Promise<AiAssistedConfigurationOutput> {
  return aiAssistedConfigurationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAssistedConfigurationPrompt',
  input: {schema: AiAssistedConfigurationInputSchema},
  output: {schema: AiAssistedConfigurationOutputSchema},
  prompt: `You are an AI assistant specialized in creating lead qualification flows for various industries. Your task is to generate a structured JSON configuration based on the provided business name and industry description.

The output should include:
- 'industry': A concise name for the industry.
- 'questions': An array of objects, each describing a question with an 'id', 'questionText', 'type' (either 'text' or 'multiple-choice'), and optionally 'options' for multiple-choice questions.
- 'leadScoringRules': An array of objects, each describing a rule with a 'ruleId', 'description', 'condition', and 'score' (HIGH, MEDIUM, or LOW). The 'condition' should be a string that can be evaluated programmatically, using question 'id's as variables (e.g., "budget >= 80000 AND timeline == \"This week\"").
- 'followUpMessages': An array of objects, each describing a follow-up message with a 'stage' (1, 2, 3, etc.), 'delayHours', and 'message' text.
- 'confirmationMessage': A final message to be sent to the user after qualification.

Ensure that the 'id' for questions is unique and descriptive (e.g., 'budget', 'transmission', 'timeline').
For lead scoring conditions, assume that question answers are stored as strings or numbers. For example, if a question has ID 'budget' and options like 'Under 50k', '50k-80k', '80k-120k', 'Above 120k', and the user selects '80k-120k', you might interpret this for scoring as 'budget >= 80000'. If it's a direct numeric input, use the number. For 'multiple-choice' questions, the condition should compare the selected option string directly.

Business Name: {{{businessName}}}
Industry Description: {{{industryDescription}}}

Generate the JSON configuration now:`,
});

const aiAssistedConfigurationFlow = ai.defineFlow(
  {
    name: 'aiAssistedConfigurationFlow',
    inputSchema: AiAssistedConfigurationInputSchema,
    outputSchema: AiAssistedConfigurationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate AI-assisted configuration.');
    }
    return output;
  }
);
