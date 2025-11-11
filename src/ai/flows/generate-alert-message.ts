'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized alert messages based on greenhouse conditions.
 *
 * It exports:
 * - `generateAlertMessage`: An async function that takes greenhouse conditions and generates an alert message.
 * - `GenerateAlertMessageInput`: The TypeScript type for the input to `generateAlertMessage`.
 * - `GenerateAlertMessageOutput`: The TypeScript type for the output of `generateAlertMessage`.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the alert message generation.
const GenerateAlertMessageInputSchema = z.object({
  parameter: z.string().describe('The greenhouse parameter that is exceeding limits (e.g., temperature, humidity).'),
  value: z.number().describe('The current value of the parameter.'),
  limit: z.number().describe('The threshold limit for the parameter.'),
  recommendation: z.string().describe('A recommended action to address the issue.'),
});

export type GenerateAlertMessageInput = z.infer<typeof GenerateAlertMessageInputSchema>;

// Define the output schema for the generated alert message.
const GenerateAlertMessageOutputSchema = z.object({
  message: z.string().describe('A personalized alert message.'),
});

export type GenerateAlertMessageOutput = z.infer<typeof GenerateAlertMessageOutputSchema>;

// Define the alert message generation flow.
const generateAlertMessageFlow = ai.defineFlow(
  {
    name: 'generateAlertMessageFlow',
    inputSchema: GenerateAlertMessageInputSchema,
    outputSchema: GenerateAlertMessageOutputSchema,
  },
  async input => {
    const {output} = await generateAlertMessagePrompt(input);
    return output!;
  }
);

// Define the prompt for generating the alert message.
const generateAlertMessagePrompt = ai.definePrompt({
  name: 'generateAlertMessagePrompt',
  input: {schema: GenerateAlertMessageInputSchema},
  output: {schema: GenerateAlertMessageOutputSchema},
  prompt: `You are an AI assistant specializing in generating personalized alert messages for greenhouse climate control systems.

  Generate a concise and informative alert message based on the following greenhouse conditions:

  Parameter: {{{parameter}}}
  Value: {{{value}}}
  Limit: {{{limit}}}
  Recommendation: {{{recommendation}}}

  The message should clearly state the issue and provide a recommended action.
  `,
});

/**
 * Generates a personalized alert message based on the provided greenhouse conditions.
 *
 * @param input - The input parameters for generating the alert message.
 * @returns A promise that resolves to the generated alert message.
 */
export async function generateAlertMessage(input: GenerateAlertMessageInput): Promise<GenerateAlertMessageOutput> {
  return generateAlertMessageFlow(input);
}
