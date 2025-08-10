import { createGroq, GroqProvider } from '@ai-sdk/groq';
import { createAnthropic, AnthropicProvider } from '@ai-sdk/anthropic';
import { createOpenAI, OpenAIProvider } from '@ai-sdk/openai';

// Environment variables
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_BASE_URL = process.env.ANTHROPIC_BASE_URL;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_APP_URL = process.env.OPENROUTER_APP_URL;
const OPENROUTER_APP_NAME = process.env.OPENROUTER_APP_NAME;

// --- Client Definitions ---

// Groq Client
const groq = createGroq({
  apiKey: GROQ_API_KEY,
});

// Anthropic Client
const anthropic = createAnthropic({
  apiKey: ANTHROPIC_API_KEY,
  baseURL: ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1',
});

// This client is used for both OpenAI and OpenRouter.
// The configuration determines which service it points to.
const openAIClient = createOpenAI({
  apiKey: OPENROUTER_API_KEY ?? OPENAI_API_KEY,
  baseURL: OPENAI_BASE_URL || undefined,
  defaultHeaders: OPENROUTER_API_KEY ? {
    'HTTP-Referer': OPENROUTER_APP_URL,
    'X-Title': OPENROUTER_APP_NAME,
  } : undefined,
});

// --- Provider Selection Logic ---

// Determine if OpenRouter is the intended provider.
const isOpenRouterActive = !!OPENROUTER_API_KEY;

/**
 * Selects the appropriate AI provider and model name for a given model string.
 * This function centralizes the complex routing logic of the application.
 *
 * @param model The model string, e.g., "openai/gpt-4o" or "anthropic/claude-3-opus".
 * @returns An object containing the provider instance and the cleaned model name.
 */
export function getProviderForModel(model: string): {
  provider: OpenAIProvider | GroqProvider | AnthropicProvider;
  modelName: string;
} {
  // If OpenRouter is active, route all traffic through the configured OpenAI client.
  // OpenRouter can handle different model vendor prefixes in the model name.
  if (isOpenRouterActive) {
    console.log(`[llm-client] OpenRouter is active. Routing model '${model}' through OpenAI-compatible client.`);
    return { provider: openAIClient, modelName: model };
  }

  // --- Original application logic when OpenRouter is not active ---

  // Anthropic models are routed to the Anthropic provider.
  if (model.startsWith('anthropic/')) {
    console.log(`[llm-client] Routing model '${model}' to Anthropic.`);
    return { provider: anthropic, modelName: model.replace('anthropic/', '') };
  }

  // OpenAI-prefixed models require special handling as some are served by Groq.
  if (model.startsWith('openai/')) {
    // These specific models are hardcoded to use the Groq provider.
    if (model.includes('gemma') || model.includes('llama') || model.includes('mixtral') || model.includes('gpt-oss')) {
      console.log(`[llm-client] Routing model '${model}' to Groq.`);
      return { provider: groq, modelName: model };
    }
    // All other 'openai/' models use the OpenAI provider.
    console.log(`[llm-client] Routing model '${model}' to OpenAI.`);
    return { provider: openAIClient, modelName: model.replace('openai/', '') };
  }

  // For any other model format, default to the Groq provider.
  console.log(`[llm-client] Defaulting model '${model}' to Groq.`);
  return { provider: groq, modelName: model };
}
