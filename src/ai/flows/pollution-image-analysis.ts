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
      "A photo of a pollution incident, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PollutionImageAnalysisInput = z.infer<
  typeof PollutionImageAnalysisInputSchema
>;

const PollutionImageAnalysisOutputSchema = z.object({
  typeOfPollution: z
    .string()
    .describe('The classified type of pollution (e.g., plastic, oil, chemical, litter, air, water).'),
  description: z
    .string()
    .describe('A detailed description of the pollution observed in the image.'),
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
  prompt: `You are an AI assistant specialized in identifying and classifying environmental pollution from images.

Analyze the provided image of a pollution incident. Identify the main type of pollution and provide a detailed description of what is visible.

Possible types of pollution include: plastic, oil, chemical, litter, air, water, industrial waste, agricultural runoff, noise, light, etc.
Choose the most accurate and specific type.

Image: {{media url=photoDataUri}}

Focus on extracting precise information to accurately classify and describe the pollution. Your response should strictly follow the JSON output schema provided.`,
});

const pollutionImageAnalysisFlow = ai.defineFlow(
  {
    name: 'pollutionImageAnalysisFlow',
    inputSchema: PollutionImageAnalysisInputSchema,
    outputSchema: PollutionImageAnalysisOutputSchema,
  },
  async input => {
    const {output} = await pollutionImageAnalysisPrompt(input, {
      model: 'googleai/gemini-1.5-flash-latest',
    });
    return output!;
  }
);
