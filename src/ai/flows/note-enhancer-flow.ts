'use server';
/**
 * @fileOverview An AI agent for enhancing notes.
 *
 * - enhanceNote - A function that handles summarizing or rewriting note content.
 */

import { ai } from '@/ai/genkit';
import {
  NoteEnhancerInputSchema,
  type NoteEnhancerInput,
  NoteEnhancerOutputSchema,
  type NoteEnhancerOutput,
} from '@/ai/schemas/note-enhancer-schema';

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
