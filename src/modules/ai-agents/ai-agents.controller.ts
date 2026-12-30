import { Body, Controller, Get, Put } from '@nestjs/common';
import { AiAgentsService } from './ai-agents.service.js';
import { AiConfigService, type AIModelConfig } from './ai-config.service.js';

@Controller('ai-agents')
export class AiAgentController {
  constructor(
    private readonly aiConfigService: AiConfigService,
    private readonly aiAgentsService: AiAgentsService,
  ) {}

  @Get('configs')
  getAiConfig() {
    const { apiKey, ...config } = this.aiConfigService.getConfig();

    return {
      ...config,
      apiKeyConfigured: Boolean(apiKey),
    };
  }

  @Put('configs')
  updateAiConfig(@Body() config: AIModelConfig) {
    const apiKey =
      process.env[`${config.provider.toUpperCase()}_API_KEY`];

    this.aiAgentsService.updateConfig({
      ...config,
      apiKey,
    });

    return {
      message: 'AI configuration updated',
      provider: config.provider,
      connector: config.connector,
      model: config.model,
    };
  }
}
