
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * Genkit initialization for EcoLens AI.
 * Uses Gemini 2.0 Flash for rapid environmental image analysis.
 * Note: The API key is managed via the GOOGLE_GENAI_API_KEY environment variable.
 */
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.0-flash',
});
