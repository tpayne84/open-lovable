import { createGroq } from '@ai-sdk/groq';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI, OpenAIProvider } from '@ai-sdk/openai';
import { GroqProvider } from '@ai-sdk/groq';
import { AnthropicProvider } from '@ai-sdk/anthropic';

// Environment variables
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_BASE_URL = process.env.ANTHROPIC_BASE_URL;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_APP_URL = process.env.OPENROUTER_APP_URL;
const OPENROUTER_APP_NAME = process.env.OPENROUTER_APP_NAME;

// Groq Client
export const groq = createGroq({
  apiKey: GROQ_API_KEY,
});

// Anthropic Client
export const anthropic = createAnthropic({
  apiKey: ANTHROPIC_API_KEY,
  baseURL: ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1',
});

// OpenAI / OpenRouter Client
// Decide which key to use. OpenRouter key takes precedence.
const apiKey = OPENROUTER_API_KEY ?? OPENAI_API_KEY;

// If OPENAI_BASE_URL is provided, use it. Otherwise, SDK defaults to OpenAI.
const baseURL = OPENAI_BASE_URL || undefined;

// Optional OpenRouter attribution headers. These are ignored by OpenAI.
const defaultHeaders: Record<string, string> = {};
if (OPENROUTER_APP_URL) defaultHeaders['HTTP-Referer'] = OPENROUTER_APP_URL;
if (OPENROUTER_APP_NAME) defaultHeaders['X-Title'] = OPENROUTER_APP_NAME;

export const openai = createOpenAI({
  apiKey,
  baseURL,
  defaultHeaders,
});

// --- Provider Selection Logic ---

/**
 * Selects the appropriate AI model provider and model ID based on the model string.
 * This logic is based on the existing implementation in the API routes.
 * @param model - The model ID string (e.g., 'openai/gpt-4o', 'anthropic/claude-3-opus').
 * @returns An object containing the provider instance and the cleaned model name.
 */
export function selectProvider(model: string): { provider: OpenAIProvider | GroqProvider | AnthropicProvider, modelName: string } {
  if (model.startsWith('anthropic/')) {
    return { provider: anthropic, modelName: model.replace('anthropic/', '') };
  }

  if (model.startsWith('openai/')) {
    // Some OpenAI-prefixed models are actually served by Groq
    if (model.includes('gemma') || model.includes('llama') || model.includes('mixtral') || model.includes('gpt-oss')) {
      // Only use Groq if the API key is present
      if (GROQ_API_KEY) {
        return { provider: groq, modelName: model };
      }
    }
    // Default to OpenAI provider for other openai/ models
    return { provider: openai, modelName: model.replace('openai/', '') };
  }

  // Default to Groq for any other case or for their specific models
  // This is the historical behavior of the application
  return { provider: groq, modelName: model };
}

/**
 * A simpler provider selector for the generate-ai-code-stream route.
 */
export function selectStreamingProvider(model: string) {
    const isAnthropic = model.startsWith('anthropic/');
    const isOpenAI = model.startsWith('openai/');

    const modelProvider = isAnthropic ? anthropic : (isOpenAI ? openai : groq);

    const actualModel = isAnthropic
      ? model.replace('anthropic/', '')
      : (isOpenAI ? model.replace('openai/','') : model);

    return modelProvider(actualModel);
}
