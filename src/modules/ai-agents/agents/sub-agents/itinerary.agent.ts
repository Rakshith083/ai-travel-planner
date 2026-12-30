import { LlmAgent } from "@google/adk";
import { getGenerationConfig, getModel } from "../../providers/model.provider.js";
import type { AIModelConfig } from "../../ai-config.service.js";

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