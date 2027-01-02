import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ChatTripDto, PlanTripDto } from './dto/plan-trip.dto.js';
import { TravelService } from './travel.service.js';

@Controller('trips')
export class TravelController {
  constructor(private readonly travelService: TravelService) { }

  @HttpCode(HttpStatus.OK)
  @Post('plan')
  planTrip(@Body() trip: PlanTripDto) {
    return this.travelService.planTrip(trip);
  }

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(@Body() body: ChatTripDto) {
    return this.travelService.chat(body);
  }
}
