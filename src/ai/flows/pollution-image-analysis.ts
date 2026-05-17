
'use server';
/**
 * @fileOverview EcoLens AI: Pollution Image Analysis using Gemini 1.5 Flash.
 *
 * - analyzePollutionImage - Analyzes environmental incidents and returns structured JSON diagnostics.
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
    .enum(['air', 'water', 'land'])
    .describe('The primary domain of the identified pollution.'),
  severity: z
    .enum(['Low', 'Medium', 'High', 'Severe'])
    .describe('The assessed severity of the incident.'),
  detectedMaterials: z
    .array(z.string())
    .describe('List of specific pollutants or materials detected (e.g., plastic bottles, industrial sludge).'),
  summary: z
    .string()
    .describe('A short 2-sentence description of what is seen on the ground.'),
  remediation: z
    .string()
    .describe('Immediate recommended actionable step for local citizens or authorities.'),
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
  prompt: `Analyze this image for environmental pollution. Act as an environmental expert.
Analyze the provided image and return your findings as a JSON object.

Include:
- pollutionType: 'air', 'water', or 'land'
- severity: 'Low', 'Medium', 'High', or 'Severe'
- detectedMaterials: An array of specific materials identified (e.g., "plastic bottles", "industrial sludge")
- summary: A short 2-sentence description of what you see on the ground
- remediation: An immediate recommended actionable step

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
