import { describe, expect, it } from '@jest/globals';
import { comparePassword, hashPassword } from '../src/utils/password.js';
import { ApiError } from '../src/utils/ApiError.js';
import { parsePagination } from '../src/utils/pagination.js';

describe('security and pagination utilities', () => {
  it('hashes passwords and verifies them without storing plaintext', async () => {
    const password = 'Unit!TestPassword123';
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    expect(await comparePassword(password, hash)).toBe(true);
    expect(await comparePassword('Wrong!Password123', hash)).toBe(false);
  });

  it('rejects pagination outside the supported range', () => {
    expect(parsePagination({ page: '2', limit: '25' })).toMatchObject({
      page: 2,
      limit: 25,
      offset: 25,
    });
    expect(() => parsePagination({ page: '0' })).toThrow(ApiError);
    expect(() => parsePagination({ limit: '101' })).toThrow(ApiError);
  });
});
