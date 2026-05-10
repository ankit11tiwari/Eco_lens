
'use server';
/**
 * @fileOverview A Genkit flow for analyzing pollution images.
 *
 * - analyzePollutionImage - A function that handles the pollution image analysis process.
 * - PollutionImageAnalysisInput - The input type for the analyzePollutionImage function.
 * - PollutionImageAnalysisOutput - The return type for the analyzePollutionImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PollutionImageAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a pollution incident, as a data URI that must include a MIME type and use Base64 encoding."
    ),
});
export type PollutionImageAnalysisInput = z.infer<
  typeof PollutionImageAnalysisInputSchema
>;

const PollutionImageAnalysisOutputSchema = z.object({
  pollutionType: z
    .string()
    .describe('The classified type of pollution (e.g., Plastic Waste, Oil Spill, Smog, Chemical Leak).'),
  severity: z
    .enum(['Low', 'Medium', 'High'])
    .describe('The assessed severity of the pollution.'),
  description: z
    .string()
    .describe('A detailed description of the observed pollution.'),
  remediationSuggestion: z
    .string()
    .describe('A suggestion on how to address or mitigate this specific pollution.'),
});
export type PollutionImageAnalysisOutput = z.infer<
  typeof PollutionImageAnalysisOutputSchema
>;

export async function analyzePollutionImage(
  input: PollutionImageAnalysisInput
): Promise<PollutionImageAnalysisOutput> {
  return pollutionImageAnalysisFlow(input);
}

const pollutionImageAnalysisPrompt = ai.definePrompt({
  name: 'pollutionImageAnalysisPrompt',
  input: {schema: PollutionImageAnalysisInputSchema},
  output: {schema: PollutionImageAnalysisOutputSchema},
  prompt: `You are an environmental intelligence AI. Analyze this image for pollution.
  
  Provide:
  1. Pollution Type
  2. Severity (Low, Medium, High)
  3. Detailed Description
  4. Remediation Suggestion based on Indian environmental guidelines.

  Image: {{media url=photoDataUri}}`,
});

const pollutionImageAnalysisFlow = ai.defineFlow(
  {
    name: 'pollutionImageAnalysisFlow',
    inputSchema: PollutionImageAnalysisInputSchema,
    outputSchema: PollutionImageAnalysisOutputSchema,
  },
  async input => {
    const {output} = await pollutionImageAnalysisPrompt(input);
    return output!;
  }
);
