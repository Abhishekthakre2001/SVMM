export function createRefreshTokenModel() {
  return {
    async create(connection, userId, familyId, tokenHash, expiresAt) {
      const [result] = await connection.execute(
        'INSERT INTO refresh_tokens (user_id, family_id, token_hash, expires_at) VALUES (?, ?, ?, ?)',
        [userId, familyId, tokenHash, expiresAt],
      );
      return result.insertId;
    },

    async findByHashForUpdate(connection, tokenHash) {
      const [rows] = await connection.execute(
        `SELECT id, user_id, family_id, expires_at, revoked_at
         FROM refresh_tokens WHERE token_hash = ? LIMIT 1 FOR UPDATE`,
        [tokenHash],
      );
      return rows[0] ?? null;
    },

    async revoke(connection, id, replacedBy = null) {
      await connection.execute(
        'UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP, replaced_by = ? WHERE id = ? AND revoked_at IS NULL',
        [replacedBy, id],
      );
    },

    async revokeOneByHash(connection, tokenHash) {
      await connection.execute(
        'UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = ? AND revoked_at IS NULL',
        [tokenHash],
      );
    },

    async revokeFamily(connection, userId, familyId) {
      await connection.execute(
        'UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND family_id = ? AND revoked_at IS NULL',
        [userId, familyId],
      );
    },

    async revokeAllForUser(connection, userId) {
      await connection.execute(
        'UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND revoked_at IS NULL',
        [userId],
      );
    },
  };
}
