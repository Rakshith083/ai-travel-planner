import { Injectable } from '@nestjs/common';
import { AiAgentsService } from '../modules/ai-agents/ai-agents.service.js';
import { PlanTripDto } from './dto/plan-trip.dto.js';

@Injectable()
export class TravelService {
  constructor(private readonly aiAgentsService: AiAgentsService) {}

  planTrip(trip: PlanTripDto): Promise<object> {
    return this.aiAgentsService.planTrip(trip);
  }
}
