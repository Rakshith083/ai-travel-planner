import { FunctionTool } from "@google/adk";
import z from "zod";

export const getLastBudgetTool = new FunctionTool(
    {
        name: 'get_latest_budget',
        description: 'Retrieves the most recently calculated trip budget from session state.',
        parameters: z.object({}),
        execute: async (_args, toolContext) => {
            const lastBudget = toolContext?.state.get('latestBudget');
            if (!lastBudget) {
                return {
                    success: false,
                    message: 'No previous budget calculation found.'
                };
            }
            return {
                success: true,
                budgetResult: lastBudget
            };
        }
    }
)