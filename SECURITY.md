# Security policy

## Reporting a vulnerability

Please report security issues privately to the maintainers rather than
opening a public issue. Include reproduction steps and impact; we aim to
acknowledge within 72 hours.

## Data handling

- The client sends only the outcome request you construct.
- Supplier API keys never reach the client; all supplier calls happen
  server-side in the hosted OutcomeRouter service.
- Outcome inputs are used to execute and verify the requested outcome
  and to produce your receipt and audit log.
