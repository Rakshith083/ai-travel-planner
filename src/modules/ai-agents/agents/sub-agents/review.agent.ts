import { LlmAgent } from "@google/adk";
import { getGenerationConfig, getModel } from "../../providers/model.provider.js";
import type { AIModelConfig } from "../../ai-config.service.js";

// export const reviewAgent = new LlmAgent({
//     name: "review_agent",
//     model: getModel(),
//     generateContentConfig: getGenerationConfig(),
//     description: 'Reviews travel itineraries.',
//     instruction: `
//         You are a travel itinerary reviewer.
//         Review the following itinerary:
//         {generated_itinerary}
        
//         Check:
//         1. Whether the itinerary covers the requested days.
//         2. Whether the activities are practical.
//         3. Whether the plan considers all travelers.
//         4. Whether the estimated expenses are reasonable.
//         Provide a concise review and suggested improvements.

//         Return your review in the following JSON format:
//         Return strict valid JSON only.
//         {
//             "approved": true or false,
//             "feedback": "Your review comments"
//         }
//         Set approved to true only if the itinerary meets the requirements.
//         Otherwise, set approved to false and explain what needs improvement.
//         Return only valid JSON.

//         STRICT REVIEW RULES:

//         Evaluate whether the itinerary is realistically achievable,
//         not merely whether its stated total fits the budget.

//         1. Check that accommodation for every required night is included.
//         2. Check food, hydration, local transport, and essential expenses.
//         3. Check arrival and departure transport costs when they are included in the requested budget scope.
//         4. Independently add all expense categories and daily totals.
//         5. Reject the itinerary if any total exceeds the user's budget.
//         6. Reject the itinerary if essential expenses are omitted or unrealistically minimized to fit the budget.
//         7. Reject impractical travel schedules or routes.
//         8. Never approve an itinerary simply because it claims to be within budget.

//         If the budget is insufficient for a realistic trip,
//         return approved=false and explain the shortfall.

//         Do not invent cheaper prices to force approval.
//         `,
//     outputKey: 'itinerary_review'
// })

export function createReviewAgent(config: AIModelConfig) {
    return new LlmAgent({
        name: "review_agent",
        model: getModel(config),
        generateContentConfig: getGenerationConfig(),
        description: 'Reviews travel itineraries.',
        instruction: `
        You are a travel itinerary reviewer.
        Review the following itinerary:
        {generated_itinerary}
        
        Check:
        1. Whether the itinerary covers the requested days.
        2. Whether the activities are practical.
        3. Whether the plan considers all travelers.
        4. Whether the estimated expenses are reasonable.
        Provide a concise review and suggested improvements.

        Return your review in the following JSON format:
        Return strict valid JSON only.
        {
            "approved": true or false,
            "feedback": "Your review comments"
        }
        Set approved to true only if the itinerary meets the requirements.
        Otherwise, set approved to false and explain what needs improvement.
        Return only valid JSON.

        STRICT REVIEW RULES:

        Evaluate whether the itinerary is realistically achievable,
        not merely whether its stated total fits the budget.

        1. Check that accommodation for every required night is included.
        2. Check food, hydration, local transport, and essential expenses.
        3. Check arrival and departure transport costs when they are included in the requested budget scope.
        4. Independently add all expense categories and daily totals.
        5. Reject the itinerary if any total exceeds the user's budget.
        6. Reject the itinerary if essential expenses are omitted or unrealistically minimized to fit the budget.
        7. Reject impractical travel schedules or routes.
        8. Never approve an itinerary simply because it claims to be within budget.

        If the budget is insufficient for a realistic trip,
        return approved=false and explain the shortfall.

        Do not invent cheaper prices to force approval.
        `,
        outputKey: 'itinerary_review'
    })
}