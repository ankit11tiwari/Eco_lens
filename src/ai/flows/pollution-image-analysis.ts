
'use server';
/**
 * @fileOverview A Genkit flow for analyzing pollution images in India.
 *
 * - analyzePollutionImage - A function that handles the pollution image analysis process.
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
    .describe('A suggestion on how to address or mitigate this specific pollution based on Indian standards.'),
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
  prompt: `You are an expert environmental intelligence AI specializing in India's environmental status (Air, Water, and Land quality).
  
  Analyze the provided image for any environmental incidents or pollution.
  
  Your analysis should align with current Indian environmental guidelines (like those from the CPCB).
  
  Provide:
  1. Pollution Type: Be specific (e.g., "Ganga River Plastic Waste", "Industrial Smog").
  2. Severity: Low, Medium, or High based on the impact on the local ecosystem.
  3. Detailed Description: What exactly is visible?
  4. Remediation Suggestion: What immediate steps can be taken by the citizen or local authorities?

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
