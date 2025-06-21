'use server';
/**
 * @fileOverview An AI agent for enhancing notes.
 *
 * - enhanceNote - A function that handles summarizing or rewriting note content.
 * - NoteEnhancerInput - The input type for the enhanceNote function.
 * - NoteEnhancerOutput - The return type for the enhanceNote function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const NoteEnhancerInputSchema = z.object({
  content: z.string().describe('The content of the note to be enhanced.'),
  action: z
    .enum(['summarize', 'rewrite'])
    .describe("The action to perform on the note: 'summarize' or 'rewrite'."),
});
export type NoteEnhancerInput = z.infer<typeof NoteEnhancerInputSchema>;

export const NoteEnhancerOutputSchema = z.object({
  enhancedContent: z
    .string()
    .describe('The resulting content after enhancement.'),
});
export type NoteEnhancerOutput = z.infer<typeof NoteEnhancerOutputSchema>;

export async function enhanceNote(
  input: NoteEnhancerInput
): Promise<NoteEnhancerOutput> {
  return await noteEnhancerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'noteEnhancerPrompt',
  input: { schema: NoteEnhancerInputSchema },
  output: { schema: NoteEnhancerOutputSchema },
  prompt: `You are an expert writing assistant. The user has provided a note and wants you to perform the following action: '{{action}}'.
Please process the note and return only the modified text in the 'enhancedContent' field. Do not add any commentary or preamble.

Note to process:
---
{{content}}
---`,
});

const noteEnhancerFlow = ai.defineFlow(
  {
    name: 'noteEnhancerFlow',
    inputSchema: NoteEnhancerInputSchema,
    outputSchema: NoteEnhancerOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
