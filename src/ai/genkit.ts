
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * Genkit initialization for EcoLens AI.
 * Uses Gemini 1.5 Flash for environmental image analysis.
 * The API key is sourced from GOOGLE_GENAI_API_KEY environment variable.
 */
export const ai = genkit({
  plugins: [googleAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })],
  model: 'googleai/gemini-1.5-flash',
});
