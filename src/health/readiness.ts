/**
 * BROKEN readiness handler — input 4
 * Blocks /readyz until OpenTelemetry bootstrap fully finishes.
 * During canary, OT exporter handshake (~8-12s) causes 503 → pod Never Ready.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { otelState } from "../otel/bootstrap";

export function readinessHandler(_req: IncomingMessage, res: ServerResponse): void {
  // PROBLEM: hard dependency on OT ready — traffic readiness != telemetry ready
  if (!otelState.isReady) {
    res.writeHead(503, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        status: "not-ready",
        reason: "opentelemetry-bootstrap-incomplete",
        otel: otelState,
      })
    );
    return;
  }

  // Also fails when Key Vault URI is wrong (secret resolve throws / stays null)
  if (!otelState.secretsResolved) {
    res.writeHead(503, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        status: "not-ready",
        reason: "key-vault-secrets-unresolved",
        keyVaultUri: process.env.KEY_VAULT_URI,
      })
    );
    return;
  }

  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ status: "ready" }));
}

export function livenessHandler(_req: IncomingMessage, res: ServerResponse): void {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ status: "alive" }));
}
