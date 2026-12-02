const magazineColumns = `
  id,
  magazine_name,
  pdf_file_url,
  created_at,
  updated_at
`;

export function createMagazineModel() {
  return {
    async create(connection, { magazineName, pdfFileUrl }) {
      const [result] = await connection.execute(
        `INSERT INTO magazines
          (magazine_name, pdf_file_url)
         VALUES (?, ?)`,
        [magazineName, pdfFileUrl],
      );

      return this.findById(connection, result.insertId);
    },

    async list(connection, { limit, offset, search }) {
      const conditions = [];
      const values = [];

      if (search) {
        conditions.push('magazine_name LIKE ?');
        values.push(`%${search}%`);
      }

      const where = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

      const [rows] = await connection.execute(
        `SELECT ${magazineColumns}
         FROM magazines
         ${where}
         ORDER BY created_at DESC, id DESC
         LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );

      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total
         FROM magazines ${where}`,
        values,
      );

      return {
        rows,
        total: Number(countRows[0].total),
      };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${magazineColumns}
         FROM magazines
         WHERE id = ?
         LIMIT 1`,
        [id],
      );

      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const columns = {
        magazineName: 'magazine_name',
        pdfFileUrl: 'pdf_file_url',
      };

      const entries = Object.entries(fields)
        .filter(([key]) => Object.hasOwn(columns, key));

      if (entries.length > 0) {
        const set = entries
          .map(([key]) => `${columns[key]} = ?`)
          .join(', ');

        await connection.execute(
          `UPDATE magazines SET ${set} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }

      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute(
        'DELETE FROM magazines WHERE id = ?',
        [id],
      );

      return result.affectedRows > 0;
    },
  };
}

export const magazineModel = createMagazineModel();