import assert from "node:assert/strict";
import {
  calculateFee,
  MAXIMUM_AMOUNT_CENTS,
  MINIMUM_AMOUNT_CENTS,
} from "../pricing";

describe("Kenbe pricing", () => {
  it("uses the $50 minimum and $5,000 maximum", () => {
    assert.equal(MINIMUM_AMOUNT_CENTS, 5000);
    assert.equal(MAXIMUM_AMOUNT_CENTS, 500000);
  });

  it("calculates 7% rounded to cents plus $1", () => {
    assert.deepEqual(calculateFee(5000), {
      subtotal: 5000,
      fee: 450,
      total: 5450,
    });
    assert.deepEqual(calculateFee(10000), {
      subtotal: 10000,
      fee: 800,
      total: 10800,
    });
    assert.deepEqual(calculateFee(100000), {
      subtotal: 100000,
      fee: 7100,
      total: 107100,
    });
  });
});
