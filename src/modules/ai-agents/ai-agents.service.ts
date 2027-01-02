import { randomUUID } from 'node:crypto';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DatabaseSessionService, InMemoryRunner, isFinalResponse, Runner } from '@google/adk';
import { createItineraryLoopWorkflow } from './agents/workflows/itinerary-loop.workflow.js';
import { AiConfigService, type AIModelConfig } from './ai-config.service.js';
import { ChatTripDto } from '../travel/dto/plan-trip.dto.js';


interface TripPlanInput {
  userId: string;
  sessionId: string;
  destination: string;
  budget: number;
  days: number;
  travelers: number;
}

@Injectable()
export class AiAgentsService {
  private readonly logger = new Logger(AiAgentsService.name);
  private readonly sessionService: DatabaseSessionService;
  private runner: Runner | undefined;
  private appName = 'ai_travel_planner';
  private itineraryWorkflow:
    | ReturnType<typeof createItineraryLoopWorkflow>
    | undefined;

  constructor(private readonly aiConfigService: AiConfigService) {
    const databaseUrl = process.env.ADK_DATABASE_URL;

    if (!databaseUrl) {
      throw new Error('ADK_DATABASE_URL is not configured');
    }
    this.sessionService = new DatabaseSessionService(databaseUrl);
  }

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

    const appName = this.appName;
    // const userId = randomUUID();
    const { userId, sessionId } = trip;
    // const runner = new InMemoryRunner({
    //   agent: this.getItineraryWorkflow(),
    //   appName,
    // });
    const runner = this.getRunner();

    try {
      // const session = await runner.sessionService.createSession({
      //   userId,
      //   appName,
      //   state: {
      //     ...trip,
      //     attempts: 0,
      //   },
      // });

      // const existingSession = await this.sessionService.getSession({
      //   appName,
      //   userId,
      //   sessionId,
      // });

      // console.log(
      //   'Existing session found:',
      //   existingSession !== undefined && existingSession !== null,
      // );

      const session = await runner.sessionService.getOrCreateSession({
        userId,
        sessionId,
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
    }
    // finally {
    //   try {
    //     await runner.close();
    //   } catch (error) {
    //     this.logger.error(
    //       'Failed to close the travel planning workflow.',
    //       error instanceof Error ? error.stack : String(error),
    //     );
    //     throw new InternalServerErrorException(
    //       'An error occurred while closing the travel planning workflow.',
    //       { cause: error },
    //     );
    //   }
    // }
  }

  async chat(input: ChatTripDto) {
    const runner = this.getRunner();
    const session = await runner.sessionService.getOrCreateSession({
      userId: input.userId,
      sessionId: input.sessionId,
      appName: this.appName,
      state: {
        attempts: 0,
      },
    });
    const events = runner.runAsync({
      userId: input.userId,
      sessionId: session.id,
      newMessage: {
        role: 'user',
        parts: [
          { text: input.message }
        ]
      }
    })

    let response = '';
    for await (const event of events) {
      if (!isFinalResponse(event)) {
        continue;
      }
      response = event.content?.parts
        ?.map((part) => part.text ?? '')
        .join('\n') ?? '';
    }


    return response;
  }

  private getItineraryWorkflow(): ReturnType<typeof createItineraryLoopWorkflow> {
    if (!this.itineraryWorkflow) {
      this.itineraryWorkflow = createItineraryLoopWorkflow(
        this.aiConfigService.getConfig(),
      );
    }

    return this.itineraryWorkflow;
  }

  private getRunner(): Runner {
    if (!this.runner) {
      this.runner = new Runner({
        agent: this.getItineraryWorkflow(),
        appName: 'ai_travel_planner',
        sessionService: this.sessionService,
      });
    }

    return this.runner;
  }
}
