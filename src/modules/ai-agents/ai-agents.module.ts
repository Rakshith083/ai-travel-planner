import { Module } from '@nestjs/common';
import { AiAgentsService } from './ai-agents.service.js';

@Module({
  providers: [AiAgentsService],
  exports: [AiAgentsService],
})
export class AiAgentsModule {}
