import { Injectable } from "@nestjs/common";

export interface AIModelConfig {
    connector:
    | 'native-gemini'
    | 'native-vertex'
    | 'openai-compatible'
    | 'ai-gateway';

    provider: string;
    model: string;
    baseURL?: string;
    apiKey?: string;
    project?: string;
    location?: string;
}

function isAIConnector(value: string): value is AIModelConfig['connector'] {
    return (
        value === 'native-gemini' ||
        value === 'native-vertex' ||
        value === 'openai-compatible' ||
        value === 'ai-gateway'
    );
}

@Injectable()
export class AiConfigService {
    private activeConfig: AIModelConfig = this.loadFromEnvironment();

    private loadFromEnvironment(): AIModelConfig {
        const connector = process.env.AI_CONNECTOR?.trim() || 'native-gemini';
        const provider = process.env.AI_PROVIDER?.trim() || 'google';
        const model = process.env.AI_MODEL?.trim() || 'gemini-3.5-flash-lite';
        if (!isAIConnector(connector)) {
            throw new Error(`Unsupported AI connector: ${connector}`);
        }

        return {
            connector,
            provider,
            model,
            baseURL: process.env.PROVIDER_BASE_URL?.trim() || undefined,
            apiKey:
                process.env.AI_API_KEY?.trim() ||
                process.env[`${provider.toUpperCase()}_API_KEY`]?.trim(),
            project: process.env.GOOGLE_CLOUD_PROJECT?.trim() || undefined,
            location: process.env.GOOGLE_CLOUD_LOCATION?.trim() || undefined,
        };
    }

    getConfig(): AIModelConfig {
        return { ...this.activeConfig };
    }

    setConfig(config: AIModelConfig): void {
        this.activeConfig = { ...config };
    }
}
