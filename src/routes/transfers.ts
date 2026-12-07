/** Minimal transfers route stub — kept so the brownfield tree looks real. */
export type TransferRequest = {
  fromAccountId: string;
  toAccountId: string;
  amountCents: number;
  currency: string;
};

export function validateTransfer(body: TransferRequest): string[] {
  const errors: string[] = [];
  if (!body.fromAccountId) errors.push("fromAccountId required");
  if (!body.toAccountId) errors.push("toAccountId required");
  if (!Number.isInteger(body.amountCents) || body.amountCents <= 0) {
    errors.push("amountCents must be positive integer");
  }
  if (body.currency !== "USD") errors.push("only USD supported in this pack");
  return errors;
}
