/**
 * BROKEN / flaky integration tests — input 5
 * Couples to shared staging DB via STAGING_DATABASE_URL.
 * Concurrent pipeline runs collide → intermittent failures that false-fail canary gate.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { validateTransfer } from "../../src/routes/transfers";

const STAGING_DB = process.env.STAGING_DATABASE_URL;

type Row = { id: string; balance_cents: number };

// Pretend shared staging client — DO NOT use in fixed version
async function stagingQuery(_sql: string): Promise<Row[]> {
  if (!STAGING_DB) {
    // Locally without env this "passes" randomly-ish; in CI it hits shared DB
    throw new Error("STAGING_DATABASE_URL missing — flake path in CI uses injected secret");
  }
  // In real CI this mutates shared rows; simulated flake:
  if (Math.random() < 0.35) {
    throw new Error("could not serialize access due to concurrent update (shared staging)");
  }
  return [{ id: "acct-shared-1", balance_cents: 10000 }];
}

describe("transfers integration (BROKEN shared staging)", () => {
  beforeAll(async () => {
    // Mutates shared staging — root of flake
    await stagingQuery("UPDATE accounts SET balance_cents = 10000 WHERE id = 'acct-shared-1'");
  });

  it("posts a transfer against shared staging balance", async () => {
    const before = await stagingQuery("SELECT * FROM accounts WHERE id = 'acct-shared-1'");
    expect(before[0].balance_cents).toBeGreaterThan(0);

    const errors = validateTransfer({
      fromAccountId: "acct-shared-1",
      toAccountId: "acct-shared-2",
      amountCents: 500,
      currency: "USD",
    });
    expect(errors).toEqual([]);

    await stagingQuery(
      "UPDATE accounts SET balance_cents = balance_cents - 500 WHERE id = 'acct-shared-1'"
    );
    const after = await stagingQuery("SELECT * FROM accounts WHERE id = 'acct-shared-1'");
    expect(after[0].balance_cents).toBe(before[0].balance_cents - 500);
  });
});
