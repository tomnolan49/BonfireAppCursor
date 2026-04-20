/** Bonfire / Stripe processing fees for dues and in-app payments (USD). */

export const BONFIRE_CARD_FEE_RATE = 0.032;
export const BONFIRE_CARD_FEE_FIXED_USD = 0.5;
export const BONFIRE_ACH_FEE_RATE = 0.015;

export function bonfireCardProcessingFeeUsd(amount: number): number {
  return Math.round((amount * BONFIRE_CARD_FEE_RATE + BONFIRE_CARD_FEE_FIXED_USD) * 100) / 100;
}

export function bonfireAchProcessingFeeUsd(amount: number): number {
  return Math.round(amount * BONFIRE_ACH_FEE_RATE * 100) / 100;
}

/** Full disclosure for callouts, settings, and help text */
export const BONFIRE_IN_APP_PAYMENT_FEES_COPY =
  "Payments collected through Bonfire are processed with Stripe: credit and debit card transactions are 3.2% + $0.50 each; ACH bank transfers are 1.5%. Your community can build these transaction fees into what residents pay or add them on top of dues and assessments.";

/** Shorter line for tight UI (e.g. panel lead-in) */
export const BONFIRE_IN_APP_PAYMENT_FEES_COPY_SHORT =
  "Cards: 3.2% + $0.50 per charge. ACH: 1.5%. Choose below whether fees are included in the billed amount or added on top.";
