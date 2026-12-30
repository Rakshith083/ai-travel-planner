import { randomUUID } from 'node:crypto';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InMemoryRunner, isFinalResponse } from '@google/adk';
import { createItineraryLoopWorkflow } from './agents/workflows/itinerary-loop.workflow.js';
import { AiConfigService, type AIModelConfig } from './ai-config.service.js';

interface TripPlanInput {
  destination: string;
  budget: number;
  days: number;
  travelers: number;
}

@Injectable()
export class AiAgentsService {
  private readonly logger = new Logger(AiAgentsService.name);
  private itineraryWorkflow:
    | ReturnType<typeof createItineraryLoopWorkflow>
    | undefined;

  constructor(private readonly aiConfigService: AiConfigService) {}

  updateConfig(config: AIModelConfig): void {
    const workflow = createItineraryLoopWorkflow(config);
    this.aiConfigService.setConfig(config);
    this.itineraryWorkflow = workflow;
    this.logger.log(
      `AI workflow cache refreshed: connector=${config.connector}, provider=${config.provider}, model=${config.model}`,
    );
  }

  async planTrip(trip: TripPlanInput): Promise<object> {
    const config = this.aiConfigService.getConfig();
    this.logger.log(
      `Using AI model: connector=${config.connector}, provider=${config.provider}, model=${config.model}`,
    );

    const appName = 'ai_travel_planner';
    const userId = randomUUID();
    const runner = new InMemoryRunner({
      agent: this.getItineraryWorkflow(),
      appName,
    });

    try {
      const session = await runner.sessionService.createSession({
        userId,
        appName,
        state: {
          ...trip,
          attempts: 0,
        },
      });

      let result: unknown;
      let receivedFinalResponse = false;
      const events = runner.runAsync({
        sessionId: session.id,
        userId,
        newMessage: {
          role: 'user',
          parts: [
            {
              text: `Plan a ${trip.days}-day ${trip.destination} trip for ${trip.travelers} travelers under ₹${trip.budget}.`,
            },
          ],
        },
      });

      for await (const event of events) {
        if (!isFinalResponse(event)) {
          continue;
        }

        receivedFinalResponse = true;
        if (event.content?.parts?.length) {
          result = event.content.parts
            .map((part) => part.text ?? '')
            .join('\n');
        } else if (event.output !== undefined) {
          result = event.output;
        }
      }

      if (!receivedFinalResponse || result === undefined) {
        throw new InternalServerErrorException(
          'Travel workflow did not return a final response.',
        );
      }

      if (typeof result === 'string') {
        try {
          result = JSON.parse(result) as unknown;
        } catch (error) {
          if (error instanceof SyntaxError) {
            throw new InternalServerErrorException(
              'Travel workflow returned invalid JSON.',
            );
          }
          throw error;
        }
      }

      if (typeof result !== 'object' || result === null || Array.isArray(result)) {
        throw new InternalServerErrorException(
          'Travel workflow did not return a JSON object.',
        );
      }

      if (
        typeof result === 'object' &&
        result !== null &&
        'status' in result &&
        result.status === 'max_attempts_reached'
      ) {
        throw new UnprocessableEntityException(result);
      }

      return result;
    } catch (error) {
      if (error instanceof UnprocessableEntityException) {
        throw error;
      }

      this.logger.error(
        'Travel planning workflow failed.',
        error instanceof Error ? error.stack : String(error),
      );
      throw new InternalServerErrorException(
        'An error occurred while generating the travel plan.',
        { cause: error },
      );
    } finally {
      try {
        await runner.close();
      } catch (error) {
        this.logger.error(
          'Failed to close the travel planning workflow.',
          error instanceof Error ? error.stack : String(error),
        );
        throw new InternalServerErrorException(
          'An error occurred while closing the travel planning workflow.',
          { cause: error },
        );
      }
    }
  }

  private getItineraryWorkflow(): ReturnType<typeof createItineraryLoopWorkflow> {
    if (!this.itineraryWorkflow) {
      this.itineraryWorkflow = createItineraryLoopWorkflow(
        this.aiConfigService.getConfig(),
      );
    }

    return this.itineraryWorkflow;
  }
}
