import { LlmAgent } from "@google/adk";
import { getGenerationConfig, getModel } from "../../providers/model.provider.js";
import type { AIModelConfig } from "../../ai-config.service.js";
import { LlmResponseCache } from "../../cache/llm-response.cache.js";

// export const itineraryAgent = new LlmAgent({
//     name: "itinerary_agent",
//     model: getModel(),
//     generateContentConfig: getGenerationConfig(),
//     description: 'Generates travel itineraries.',
//     instruction: `
//         You are a travel itinerary planner.

//         Destination: {destination}
//         Duration: {days} days
//         Travelers: {travelers}
//         Total Budget: ₹{budget}

//         Generate a practical day-by-day itinerary.
//         Consider the total budget for all travelers.
//         Do not invent live prices or availability.

//         If previous review feedback is available, use it to improve the itinerary.

//         Previous review:
//         {itinerary_review?}
//     `,
//     outputKey: 'generated_itinerary'
// })

export function createItineraryAgent(config: AIModelConfig) {
    return new LlmAgent({
        name: 'itinerary_agent',
        model: getModel(config),
        generateContentConfig: getGenerationConfig(),
        description: 'Generates travel itineraries.',
        beforeModelCallback: ({ context, request }) => {
            console.log('========== BEFORE MODEL ==========');
            console.log('Agent:', context.agentName);
            console.log('Model:', request.model);
            console.log('Generation Config:', request.config);
            console.log('Invocation Id', context.invocationId)

            const cacheKey = JSON.stringify({
                provider: config.provider,
                model: config.model,
                contents: request.contents,
            });
            context.state.set(`temp:cacheKey`, cacheKey);
            const cachedResponse = LlmResponseCache.get(cacheKey);
            if (cachedResponse) {
                console.log('CACHE HIT');
                return structuredClone(cachedResponse);
            } else console.log('CACHE MISS');
            console.log('==================================');

            return undefined;

        },
        afterModelCallback: ({ context, response }) => {
            console.log('========== AFTER MODEL ==========');
            console.log('Agent:', context.agentName);
            console.log('Finish Reason:', response.finishReason);
            console.log('Usage:', response.usageMetadata);
            console.log('Invocation Id', context.invocationId)
            const cacheKey: string = context.state.get(`temp:cacheKey`)!;
            
            LlmResponseCache.set(cacheKey, response);
            console.log('=================================');

            return undefined;
        },
        beforeAgentCallback: (context) => {
            console.log('========== BEFORE AGENT ==========');

            console.log('Agent:', context.agentName);

            console.log('==================================');

            return undefined;
        },
        afterAgentCallback: (context) => {
            console.log('========== AFTER AGENT ==========');

            console.log('Agent:', context.agentName);

            console.log('=================================');

            return undefined;
        },
        instruction: `
        You are a travel itinerary planner.

        Destination: {destination}
        Duration: {days} days
        Travelers: {travelers}
        Total Budget: ₹{budget}

        Generate a practical day-by-day itinerary.
        Consider the total budget for all travelers.
        Do not invent live prices or availability.

        If previous review feedback is available, use it to improve the itinerary.

        Previous review:
        {itinerary_review?}
    `,
        outputKey: 'generated_itinerary'
    });
}