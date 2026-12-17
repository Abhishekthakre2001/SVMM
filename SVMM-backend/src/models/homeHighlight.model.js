const columns = 'id, title, description, image_key, image_url, created_at, updated_at';

export function createHomeHighlightModel() {
  return {
    async create(connection, { title, description, image_url }) {
      const [result] = await connection.execute(
        'INSERT INTO home_highlights (title, description, image_url) VALUES (?, ?, ?)',
        [title, description, image_url],
      );
      return this.findById(connection, result.insertId);
    },

    async list(connection, { limit, offset, search }) {
      const where = search ? 'WHERE title LIKE ? OR description LIKE ?' : '';
      const values = search ? [`%${search}%`, `%${search}%`] : [];
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM home_highlights ${where}
         ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM home_highlights ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM home_highlights WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const entries = Object.entries(fields).filter(([key]) =>
        ['title', 'description', 'image_url'].includes(key));
      if (entries.length) {
        const set = entries.map(([key]) => `${key} = ?`).join(', ');
        await connection.execute(
          `UPDATE home_highlights SET ${set} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute(
        'DELETE FROM home_highlights WHERE id = ?',
        [id],
      );
      return result.affectedRows > 0;
    },
  };
}
