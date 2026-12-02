import { describe, expect, it, jest } from '@jest/globals';
import { up } from '../database/migrations/005_rename_contacts_to_enquiries.js';

describe('contact inquiries table migration', () => {
  it('renames contacts to enquiries, preserving existing records', async () => {
    const connection = {
      query: jest.fn()
        .mockResolvedValueOnce([[{ TABLE_NAME: 'contacts' }], []])
        .mockResolvedValueOnce([{}, []]),
    };

    await up(connection);

    expect(connection.query).toHaveBeenLastCalledWith('RENAME TABLE contacts TO enquiries');
  });

  it('does not alter a database where the enquiries table already exists', async () => {
    const connection = {
      query: jest.fn().mockResolvedValueOnce([[{ TABLE_NAME: 'enquiries' }], []]),
    };

    await up(connection);

    expect(connection.query).toHaveBeenCalledTimes(1);
  });

  it('creates enquiries when neither table exists', async () => {
    const connection = {
      query: jest.fn()
        .mockResolvedValueOnce([[], []])
        .mockResolvedValueOnce([{}, []]),
    };

    await up(connection);

    expect(connection.query).toHaveBeenLastCalledWith(expect.stringContaining('CREATE TABLE enquiries'));
  });

  it('fails rather than discard data when both table names exist', async () => {
    const connection = {
      query: jest.fn().mockResolvedValueOnce([[
        { TABLE_NAME: 'contacts' },
        { TABLE_NAME: 'enquiries' },
      ], []]),
    };

    await expect(up(connection)).rejects.toThrow('Both contacts and enquiries tables exist');
    expect(connection.query).toHaveBeenCalledTimes(1);
  });
});
