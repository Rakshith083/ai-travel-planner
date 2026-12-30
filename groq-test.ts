import 'dotenv/config';
import { LlmAgent, Runner, InMemorySessionService } from '@google/adk';
import { createUserContent } from '@google/genai';
import { getModel } from './src/modules/ai-agents/providers/model.provider.js';

import { FunctionTool } from '@google/adk';
import { z } from 'zod';

const calculateBudget = new FunctionTool({
    name: 'calculate_budget',
    description: 'Calculates the total travel budget.',
    parameters: z.object({
        accommodation: z.number(),
        food: z.number(),
        transport: z.number(),
    }),
    execute: async ({ accommodation, food, transport }) => {
        console.log('✅ Budget tool executed!');

        return {
            total: accommodation + food + transport,
            currency: 'INR',
        };
    },
});

const agent = new LlmAgent({
    name: 'groq_test_agent',
    model: getModel(),
    instruction: `
    You are a travel budget assistant.
    Always use calculate_budget when calculating expenses.
  `,
    tools: [calculateBudget],
});

const sessionService = new InMemorySessionService();

const runner = new Runner({
    agent,
    appName: 'groq_test',
    sessionService,
});

const session = await sessionService.createSession({
    appName: 'groq_test',
    userId: 'test_user',
});

for await (const event of runner.runAsync({
    userId: 'test_user',
    sessionId: session.id,
    newMessage: createUserContent(
        'Calculate my trip budget: accommodation 5000, food 3000, transport 2000.'
    ),
})) {
    if (event.content?.parts) {
        for (const part of event.content.parts) {
            if (part.text) {
                console.log(part.text);
            }
        }
    }
}