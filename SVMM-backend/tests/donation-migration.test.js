import { describe, expect, it, jest } from '@jest/globals';
import { up } from '../database/migrations/020_add_razorpay_webhook_and_order_intents.js';

describe('Razorpay webhook and donation intent migration', () => {
  it('adds order reconciliation and webhook deduplication without dropping existing data', async () => {
    const connection = { query: jest.fn().mockResolvedValue(undefined) };

    await up(connection);

    expect(connection.query).toHaveBeenCalledTimes(2);
    const migrationSql = connection.query.mock.calls.map(([sql]) => sql).join('\n');
    expect(migrationSql).toContain('MODIFY razorpay_order_id VARCHAR(64) NULL');
    expect(migrationSql).toContain('ADD COLUMN order_receipt VARCHAR(40) NULL');
    expect(migrationSql).toContain('idempotency_key_hash');
    expect(migrationSql).toContain('CREATE TABLE razorpay_webhook_events');
    expect(migrationSql).toContain('UNIQUE KEY uq_razorpay_webhook_event_id');
    expect(migrationSql).not.toMatch(/\bDROP\s+TABLE\b/i);
  });
});
