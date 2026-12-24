export interface TripExpenses {
    accommodation: number;
    food: number;
    transport: number;
    activities: number;
}

export interface BudgetResult {
    total: number;
    budget: number;
    remaining: number;
    withinBudget: boolean;
}

export function calculateTripBudget(expenses: TripExpenses, budget: number) {
    const total =
        expenses.accommodation +
        expenses.food +
        expenses.transport +
        expenses.activities;

    const remaining = budget - total;
    return {
        total,
        budget,
        remaining,
        withinBudget: total <= budget
    };
}

