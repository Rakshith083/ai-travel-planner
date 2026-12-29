import assert from 'node:assert/strict';

import { calculateTripBudget } from
  './budget-calculator.service';

const result = calculateTripBudget(
  {
    accommodation: 5000,
    food: 3000,
    transport: 2000,
    activities: 1000
  },
  15000
);

assert.equal(result.total, 11000);
assert.equal(result.remaining, 4000);
assert.equal(result.withinBudget, true);

console.log('Budget calculator test passed!');
