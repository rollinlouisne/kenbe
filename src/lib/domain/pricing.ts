export const PLATFORM_FEE_RATE = 0.07;
export const PLATFORM_FEE_CENTS = 100;
export const MINIMUM_AMOUNT_CENTS = 5000;
export const MAXIMUM_AMOUNT_CENTS = 500000;

export interface FeeBreakdown {
  subtotal: number;
  fee: number;
  total: number;
}

export function calculateFee(amountCents: number): FeeBreakdown {
  if (!Number.isSafeInteger(amountCents) || amountCents < 0) {
    throw new RangeError("Amount must be a non-negative integer number of cents.");
  }

  const fee = Math.round(amountCents * PLATFORM_FEE_RATE) + PLATFORM_FEE_CENTS;
  return {
    subtotal: amountCents,
    fee,
    total: amountCents + fee,
  };
}
