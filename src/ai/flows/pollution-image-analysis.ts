
'use server';
/**
 * @fileOverview EcoLens AI: Pollution Image Analysis based on Indian Environmental Standards.
 *
 * - analyzePollutionImage - Analyzes environmental incidents using CPCB (Central Pollution Control Board) context.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PollutionImageAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a pollution incident in India, as a data URI."
    ),
});
export type PollutionImageAnalysisInput = z.infer<
  typeof PollutionImageAnalysisInputSchema
>;

const PollutionImageAnalysisOutputSchema = z.object({
  pollutionType: z
    .string()
    .describe('Specific classification (e.g., Stubble Burning Smoke, Yamuna Chemical Froth).'),
  severity: z
    .enum(['Low', 'Medium', 'High'])
    .describe('Assessed severity based on potential health impact.'),
  description: z
    .string()
    .describe('Detailed visual analysis of the incident.'),
  remediationSuggestion: z
    .string()
    .describe('Suggested action aligned with Indian environmental guidelines (e.g., CPCB protocols).'),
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
  prompt: `You are EcoLens AI, a specialized environmental intelligence agent for India.
  
  Analyze the provided image for pollution or environmental degradation.
  
  Identify the specific type of pollution common in the Indian context:
  - Air: Smog, Construction Dust, Industrial Stack emissions, Stubble burning.
  - Water: Industrial dye discharge, Plastic clogging, Sewage froth, Algal bloom.
  - Land: Illegal dumping, Landfill fires, Topsoil erosion.
  
  Provide a severity assessment and a remediation suggestion that a local citizen or municipality could realistically implement following Indian standards.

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
