import { describe, expect, it, jest } from '@jest/globals';
import { up } from '../database/migrations/021_add_donation_address.js';

describe('donation address migration', () => {
  it('adds donor birth and India address fields without replacing existing donations', async () => {
    const connection = { query: jest.fn().mockResolvedValue(undefined) };

    await up(connection);

    expect(connection.query).toHaveBeenCalledTimes(1);
    const migrationSql = connection.query.mock.calls[0][0];
    expect(migrationSql).toContain('ADD COLUMN date_of_birth DATE NULL');
    expect(migrationSql).toContain('country_id BIGINT UNSIGNED NOT NULL DEFAULT 1');
    expect(migrationSql).toContain('ADD COLUMN state_id BIGINT UNSIGNED NULL');
    expect(migrationSql).toContain('ADD COLUMN district_id BIGINT UNSIGNED NULL');
    expect(migrationSql).toContain('ADD COLUMN street VARCHAR(255) NULL');
    expect(migrationSql).toContain('ADD COLUMN pin_code VARCHAR(10) NULL');
    expect(migrationSql).not.toMatch(/\bDROP\s+TABLE\b/i);
  });
});
