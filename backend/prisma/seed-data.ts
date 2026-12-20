export const SEED_SERVICES = [
  {
    slug: 'checkout-api',
    name: 'Checkout API',
    tier: 'TIER_1' as const,
    ownerTeam: 'Commerce Core',
    status: 'DEGRADED' as const,
    description: 'Order orchestration, cart validation, and checkout completion.',
  },
  {
    slug: 'payments-gateway',
    name: 'Payments Gateway',
    tier: 'TIER_1' as const,
    ownerTeam: 'Payments Platform',
    status: 'PARTIAL_OUTAGE' as const,
    description: 'Card tokenization, 3DS verification, and PSP settlement.',
  },
  {
    slug: 'auth-core',
    name: 'Identity & Auth Core',
    tier: 'TIER_1' as const,
    ownerTeam: 'Platform Security',
    status: 'OPERATIONAL' as const,
    description: 'OAuth2 token issuer, session verification, and SSO broker.',
  },
  {
    slug: 'event-ingest',
    name: 'Telemetry Event Ingest',
    tier: 'TIER_2' as const,
    ownerTeam: 'Observability',
    status: 'OPERATIONAL' as const,
    description: 'High-throughput webhook and metric ingestion pipeline.',
  },
  {
    slug: 'search-index',
    name: 'Catalog Search Index',
    tier: 'TIER_2' as const,
    ownerTeam: 'Discovery',
    status: 'OPERATIONAL' as const,
    description: 'Distributed full-text and facet search cluster.',
  },
];

export const SEED_RUNBOOKS = [
  {
    slug: 'psp-failover-drain',
    title: 'PSP Primary Gateway Failover & Drain',
    summary: 'Shift payment authorization traffic to secondary PSP when error rate exceeds 5%.',
    serviceSlug: 'payments-gateway',
    severityFilter: 'SEV1' as const,
    steps: [
      {
        id: 'step-1',
        title: 'Verify PSP upstream 5xx surge in edge metrics',
        command: 'kubectl logs -n payments deploy/psp-proxy --tail=200 | grep 502',
        expectedOutcome: 'Confirm elevated upstream 502/504 errors from primary PSP.',
      },
      {
        id: 'step-2',
        title: 'Toggle weighted routing to secondary PSP (80/20)',
        command: 'curl -X PATCH https://mesh.internal/routes/psp -d \'{"secondaryWeight":80}\'',
        expectedOutcome: 'Checkout error rate drops below 1% within 90 seconds.',
      },
      {
        id: 'step-3',
        title: 'Publish customer status advisory',
        expectedOutcome: 'Status page updated with mitigation progress.',
      },
    ],
  },
  {
    slug: 'pg-pool-exhaustion',
    title: 'PostgreSQL Connection Pool Saturation',
    summary: 'Diagnose and relieve PgBouncer wait queues on Checkout API.',
    serviceSlug: 'checkout-api',
    severityFilter: 'SEV2' as const,
    steps: [
      {
        id: 'step-1',
        title: 'Inspect active vs waiting client connections',
        command: 'psql -h pgbouncer.internal -p 6432 -U admin pgbouncer -c "SHOW POOLS;"',
        expectedOutcome: 'Identify cl_waiting > 0 on checkout_prod pool.',
      },
      {
        id: 'step-2',
        title: 'Terminate idle-in-transaction sessions older than 120s',
        command: 'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = \'idle in transaction\';',
        expectedOutcome: 'Active connection count returns below 75% pool capacity.',
      },
    ],
  },
];
