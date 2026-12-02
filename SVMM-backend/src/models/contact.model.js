const contactColumns = 'id, name, email, phone, message, status, remark, created_at, updated_at';

export function createContactModel() {
  return {
    async create(connection, contact) {
      const [result] = await connection.execute(
        'INSERT INTO enquiries (name, email, phone, message) VALUES (?, ?, ?, ?)',
        [contact.name, contact.email, contact.phone, contact.message],
      );
      const [rows] = await connection.execute(
        `SELECT ${contactColumns} FROM enquiries WHERE id = ? LIMIT 1`,
        [result.insertId],
      );
      return rows[0];
    },

    async list(connection, { limit, offset, search, status }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR message LIKE ?)');
        const pattern = `%${search}%`;
        values.push(pattern, pattern, pattern, pattern);
      }
      if (status) {
        conditions.push('status = ?');
        values.push(status);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${contactColumns} FROM enquiries ${where}
         ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM enquiries ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${contactColumns} FROM enquiries WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const entries = Object.entries(fields).filter(([key]) => ['status', 'remark'].includes(key));
      if (entries.length === 0) return this.findById(connection, id);
      const set = entries.map(([key]) => `${key} = ?`).join(', ');
      await connection.execute(
        `UPDATE enquiries SET ${set} WHERE id = ?`,
        [...entries.map(([, value]) => value), id],
      );
      return this.findById(connection, id);
    },
  };
}
