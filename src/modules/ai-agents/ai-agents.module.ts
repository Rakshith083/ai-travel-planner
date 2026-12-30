import { Module } from '@nestjs/common';
import { AiAgentController } from './ai-agents.controller.js';
import { AiAgentsService } from './ai-agents.service.js';
import { AiConfigService } from './ai-config.service.js';

@Module({
  controllers: [AiAgentController],
  providers: [AiAgentsService, AiConfigService],
  exports: [AiAgentsService],
})
export class AiAgentsModule {}
