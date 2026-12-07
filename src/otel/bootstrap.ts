/**
 * Supporting file for input 4 — blocking OT bootstrap (messy).
 * Simulates slow exporter connect; marks secrets unresolved on bad vault URI.
 */
export const otelState = {
  isReady: false,
  secretsResolved: false,
  initStartedAt: 0,
  lastError: "" as string,
};

const LEGACY_VAULT = "kv-ledger-prod-eastus2";

export async function bootstrapOtel(): Promise<void> {
  otelState.initStartedAt = Date.now();
  otelState.lastError = "";

  // Simulated slow OTLP handshake (canary readiness dies here)
  await delay(10_000);

  const vault = process.env.KEY_VAULT_URI ?? "";
  if (vault.includes(LEGACY_VAULT)) {
    otelState.secretsResolved = false;
    otelState.lastError = `KeyVaultNotFound: ${vault}`;
    // Leaves isReady false forever in broken config
    return;
  }

  otelState.secretsResolved = true;
  otelState.isReady = true;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
