import { Module } from '@nestjs/common';
import { AiAgentsModule } from '../modules/ai-agents/ai-agents.module.js';
import { TravelController } from './travel.controller.js';
import { TravelService } from './travel.service.js';

@Module({
  imports: [AiAgentsModule],
  controllers: [TravelController],
  providers: [TravelService],
})
export class TravelModule {}
