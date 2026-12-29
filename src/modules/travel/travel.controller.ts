import { Body, Controller, Post } from '@nestjs/common';
import { PlanTripDto } from './dto/plan-trip.dto.js';
import { TravelService } from './travel.service.js';

@Controller('trips')
export class TravelController {
  constructor(private readonly travelService: TravelService) {}

  @Post('plan')
  planTrip(@Body() trip: PlanTripDto) {
    return this.travelService.planTrip(trip);
  }
}
