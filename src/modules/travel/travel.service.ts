import { Injectable } from '@nestjs/common';
import { AiAgentsService } from '../ai-agents/ai-agents.service.js';
import { ChatTripDto, PlanTripDto } from './dto/plan-trip.dto.js';

@Injectable()
export class TravelService {
  constructor(private readonly aiAgentsService: AiAgentsService) { }

  planTrip(trip: PlanTripDto): Promise<object> {
    return this.aiAgentsService.planTrip(trip);
  }

  chat(input: ChatTripDto) {//: Promise<object> {
    return this.aiAgentsService.chat(input);
  }

}
