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
