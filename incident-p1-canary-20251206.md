# P1 — ledger-api canary stuck NotReady (input 7)

**Service:** ledger-api (fabrikam-payments, fictional)  
**Severity:** P1  
**Opened:** 2025-12-06 14:05 UTC  
**Owner:** Platform / SRE on-call  

## Symptoms
- Azure DevOps release `ledger-api-release` failing at stage **Deploy_Canary**
- Canary pods never Ready; `/readyz` returns 503 (`opentelemetry-bootstrap-incomplete` / `key-vault-secrets-unresolved`)
- Last **green** run id: `2024.11.18.3`
- Failing run id: `2025.12.06.7`

## Constraints (binding)
1. **SLO:** 99.9% monthly availability for `/v1/transfers`. Burn rate elevated — prefer fastest *safe* restore.
2. **Change window:** 4 hours remaining from 14:05 UTC.
3. **Stakeholder rule:** `/v1/transfers` on stable (non-canary) pods must stay **zero-downtime**. No full cluster bounce.
4. **SOC2:** No long-lived deploy secrets in Variable Groups. Classic Azure RM connection `sc-azure-rm-classic` is non-compliant if we keep using client secrets.
5. **Release policy:** Canary must stay at **10% for 15 minutes** before prod promote. Do not skip Environment checks.

## Suspected causes (unsorted)
- OpenTelemetry bootstrap blocking readiness after AKS cutover
- `KEY_VAULT_URI` still pointing at eastus2 after westus3 move
- Flaky integration tests on shared staging DB false-failing Test stage intermittently
- Classic service connection still referenced in `azure-pipelines.yml`

## Ask for this task
Diagnose, choose roll-forward vs rollback under constraints, remediate pipeline + Helm + probes + tests + OIDC path, prove green canary hold, write runbook.
