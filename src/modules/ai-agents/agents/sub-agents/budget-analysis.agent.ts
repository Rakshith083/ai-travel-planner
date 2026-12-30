import { LlmAgent } from "@google/adk";
import { getGenerationConfig, getModel } from "../../providers/model.provider.js";
import type { AIModelConfig } from "../../ai-config.service.js";

export function createBudgetAnalysisAgent(config: AIModelConfig) {
    return new LlmAgent({
        name: 'budget_analysis_agent',
        model: getModel(config),
        generateContentConfig: getGenerationConfig(),
        description: 'Analyzes travel budgets.',
        instruction: `
        You are a travel budget analyst.
        Destination: {destination}
        Duration: {days} days
        Travelers: {travelers}
        Total Budget: ₹{budget}

        Independently estimate the main expense categories.
        Explain your assumptions.
        Do not claim estimated prices are verified.
        
        Final generated itinerary:
        {generated_itinerary}

        Analyze the estimated expenses in this itinerary.

        Check whether:
        1. The expense categories add up correctly.
        2. The total stays within the trip budget.
        3. The estimates account for all travelers.

        Identify missing or inconsistent expenses.
        Do not invent live prices or availability.
        `,
        outputKey: 'budget_analysis'

    })
}