const columns = 'id, title, description, pdf_file_url, created_at, updated_at';

export function createBulletinModel() {
  return {
    async create(connection, { title, description, pdfFileUrl }) {
      const [result] = await connection.execute(
        'INSERT INTO bulletins (title, description, pdf_file_url) VALUES (?, ?, ?)',
        [title, description, pdfFileUrl],
      );
      return this.findById(connection, result.insertId);
    },

    async list(connection, { limit, offset, search }) {
      const where = search ? 'WHERE title LIKE ? OR description LIKE ?' : '';
      const values = search ? [`%${search}%`, `%${search}%`] : [];
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM bulletins ${where}
         ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM bulletins ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id, { forUpdate = false } = {}) {
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM bulletins WHERE id = ? LIMIT 1${forUpdate ? ' FOR UPDATE' : ''}`,
        [id],
      );
      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const mappedColumns = { title: 'title', description: 'description', pdfFileUrl: 'pdf_file_url' };
      const entries = Object.entries(fields).filter(([key]) => Object.hasOwn(mappedColumns, key));
      if (entries.length) {
        const set = entries.map(([key]) => `${mappedColumns[key]} = ?`).join(', ');
        await connection.execute(
          `UPDATE bulletins SET ${set} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute('DELETE FROM bulletins WHERE id = ?', [id]);
      return result.affectedRows > 0;
    },
  };
}

export const bulletinModel = createBulletinModel();
