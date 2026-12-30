import { LlmAgent } from "@google/adk";
import { calculateTripBudgetTool } from "../tools/calculate-trip-budget.tool.js";
import { getGenerationConfig, getModel } from "../../providers/model.provider.js";
import type { AIModelConfig } from "../../ai-config.service.js";

export function createBudgetAgent(config: AIModelConfig) {
    return new LlmAgent({
        name: 'budget_agent',
        model: getModel(config),
        generateContentConfig: getGenerationConfig(),
        instruction: `
        You are a travel budget specialist.
        Current budget: {budget}
        Travelers: {travelers}
        Use the budget calculation tool when appropriate.
        Explain whether the estimated expenses fit within the total available budget.
    `,
        beforeToolCallback: ({ tool, args, context }) => {
            console.log('========== BEFORE TOOL ==========');

            console.log('Tool:', tool.name);

            console.log('Arguments:', args);

            console.log('=================================');

            return undefined;
        },
        afterToolCallback: ({
            tool,
            args,
            context,
            response,
        }) => {
            console.log('========== AFTER TOOL ==========');

            console.log('Tool:', tool.name);

            console.log('Arguments:', args);

            console.log('Result:', response);

            console.log('================================');

            return undefined;
        },
        tools: [
            calculateTripBudgetTool
        ]
    })
}