import { AIGateway, Custom } from 'adk-llm-bridge';
import { Gemini, type BaseLlm } from '@google/adk';
import type { GenerateContentConfig } from '@google/genai';
import type { AIModelConfig } from '../ai-config.service.js';

export function getModel(config: AIModelConfig): string | BaseLlm {
    const {
        connector,
        provider,
        model,
        baseURL,
        apiKey,
        project,
        location,
    } = config;

    if (!model) {
        throw new Error('AI_MODEL is missing');
    }

    if (!provider) {
        throw new Error('AI_PROVIDER is missing');
    }

    switch (connector) {
        case 'native-gemini':
            return new Gemini({
                model,
                apiKey,
            });

        case 'native-vertex':
            if (!project || !location) {
                throw new Error(
                    'GOOGLE_CLOUD_PROJECT and GOOGLE_CLOUD_LOCATION are required'
                );
            }
            return new Gemini({
                model,
                apiKey,
                vertexai: true,
                project,
                location,
            });

        case 'openai-compatible':
            if (!baseURL) {
                throw new Error(
                    'PROVIDER_BASE_URL is required'
                );
            }
            return Custom(model, {
                name: provider,
                baseURL,
                apiKey,
            });

        case 'ai-gateway':
            return AIGateway(model);

        default:
            throw new Error(`Unsupported AI connector: ${connector}`);
    }
}

export function getGenerationConfig(): GenerateContentConfig {
    return {
        temperature: Number(process.env.AI_TEMPERATURE ?? 0.2),
        maxOutputTokens: Number(process.env.AI_MAX_OUTPUT_TOKENS ?? 1000),
        topP: Number(process.env.AI_TOP_P ?? 0.95),
    };
}