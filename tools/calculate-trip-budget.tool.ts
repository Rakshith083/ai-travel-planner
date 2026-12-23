import { FunctionTool } from '@google/adk';
import { z } from 'zod';

const budgetSchema = z.object({
    accommodation: z.number().min(0),
    food: z.number().min(0),
    transport: z.number().min(0),
    activities: z.number().min(0)
});

export const calculateTripBudgetTool = new FunctionTool({
    name: 'calculate_trip_budget',

    description: 'Calculates the total trip cost and compares it with the available budget.',

    parameters: budgetSchema,

    execute: async (args, toolContext) => {

        // 1. Validate tool arguments
        const validation = budgetSchema.safeParse(args);

        const result = budgetSchema.safeParse({
            accommodation: -5000,
            food: 3000,
            transport: 2000,
            activities: 1000
        });

        console.log(result);

        if (!validation.success) {
            return {
                success: false,
                message: 'Invalid expense values.',
                errors: z.treeifyError(validation.error)
            };
        }

        // 2. Read session budget
        const budget = toolContext?.state.get('budget');

        if (
            typeof budget !== 'number' ||
            !Number.isFinite(budget) ||
            budget < 0
        ) {
            return {
                success: false,
                message: 'A valid trip budget is missing from session state.'
            };
        }

        // 3. Extract validated values
        const {
            accommodation,
            food,
            transport,
            activities
        } = validation.data;

        // 4. Calculate total
        const total =
            accommodation +
            food +
            transport +
            activities;

        // 5. Calculate remaining budget
        const remaining = budget - total;

        // 6. Return result
        return {
            success: true,
            total,
            budget,
            remaining,
            withinBudget: total <= budget
        };
    }
});