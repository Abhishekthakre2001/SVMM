const columns = `
  id, fullname, email, contact, city, country,
  comment, status, remark, created_at, updated_at
`;

export function createJivBhaveJeevanSevaModel() {
  return {
    async create(connection, fields) {
      const [result] = await connection.execute(
        `INSERT INTO jiv_bhave_jeevan_seva
        (fullname, email, contact, city, country, comment)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          fields.fullname,
          fields.email,
          fields.contact,
          fields.city,
          fields.country,
          fields.comment,
        ],
      );

      const [rows] = await connection.execute(
        `SELECT ${columns}
         FROM jiv_bhave_jeevan_seva
         WHERE id = ? LIMIT 1`,
        [result.insertId],
      );

      return rows[0];
    },

    async list(connection, { limit, offset, search, status }) {
      const conditions = [];
      const values = [];

      if (search) {
        conditions.push(`(
          fullname LIKE ? OR
          email LIKE ? OR
          contact LIKE ? OR
          city LIKE ? OR
          country LIKE ? OR
          comment LIKE ?
        )`);

        const pattern = `%${search}%`;
        values.push(
          pattern, pattern, pattern,
          pattern, pattern, pattern,
        );
      }

      if (status) {
        conditions.push('status = ?');
        values.push(status);
      }

      const where = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

      const [rows] = await connection.execute(
        `SELECT ${columns}
         FROM jiv_bhave_jeevan_seva
         ${where}
         ORDER BY created_at DESC, id DESC
         LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );

      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total
         FROM jiv_bhave_jeevan_seva
         ${where}`,
        values,
      );

      return {
        rows,
        total: Number(countRows[0].total),
      };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${columns}
         FROM jiv_bhave_jeevan_seva
         WHERE id = ? LIMIT 1`,
        [id],
      );

      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const entries = Object.entries(fields).filter(
        ([key]) => ['status', 'remark'].includes(key),
      );

      if (!entries.length) {
        return this.findById(connection, id);
      }

      const set = entries
        .map(([key]) => `${key} = ?`)
        .join(', ');

      await connection.execute(
        `UPDATE jiv_bhave_jeevan_seva
         SET ${set}
         WHERE id = ?`,
        [...entries.map(([, value]) => value), id],
      );

      return this.findById(connection, id);
    },
  };
}

export const jivBhaveJeevanSevaModel =
  createJivBhaveJeevanSevaModel();