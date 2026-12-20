import { computeSlaDeadlines, SLA_MINUTES } from './incidents.helper';

describe('computeSlaDeadlines', () => {
  it('computes SEV1 deadlines (5m ack, 60m resolve)', () => {
    const base = new Date('2026-12-20T10:00:00.000Z');
    const result = computeSlaDeadlines('SEV1', base);
    expect(result.ackMinutes).toBe(SLA_MINUTES.SEV1.ack);
    expect(result.slaAckDeadline.toISOString()).toBe('2026-12-20T10:05:00.000Z');
    expect(result.slaResolveDeadline.toISOString()).toBe('2026-12-20T11:00:00.000Z');
  });

  it('computes SEV3 deadlines (60m ack, 480m resolve)', () => {
    const base = new Date('2026-12-20T10:00:00.000Z');
    const result = computeSlaDeadlines('SEV3', base);
    expect(result.ackMinutes).toBe(60);
    expect(result.slaAckDeadline.toISOString()).toBe('2026-12-20T11:00:00.000Z');
    expect(result.slaResolveDeadline.toISOString()).toBe('2026-12-20T18:00:00.000Z');
  });
});
