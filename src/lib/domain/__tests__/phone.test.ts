import assert from "node:assert/strict";
import { isValidHaitianPhone, normalizeHaitianPhone } from "../phone";

describe("Haitian phone normalization", () => {
  it("normalizes valid 8-digit local numbers", () => {
    assert.equal(normalizeHaitianPhone("3412 3456"), "+50934123456");
    assert.equal(normalizeHaitianPhone("+509 34 12 34 56"), "+50934123456");
  });

  it("accepts permitted first digits", () => {
    for (const phone of ["2 123 4567", "3 123 4567", "4 123 4567", "8 123 4567", "9 123 4567"]) {
      assert.equal(isValidHaitianPhone(phone), true);
    }
  });

  it("rejects invalid lengths and prefixes", () => {
    assert.equal(normalizeHaitianPhone("345678"), null);
    assert.equal(normalizeHaitianPhone("51234567"), null);
    assert.equal(normalizeHaitianPhone("+50911234567"), null);
  });
});
