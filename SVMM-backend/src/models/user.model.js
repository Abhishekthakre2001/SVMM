const publicColumns = 'id, name, email, phone, role, status, created_at, updated_at';

export function createUserModel() {
  return {
    async create(connection, user) {
      const [result] = await connection.execute(
        'INSERT INTO users (name, email, password, phone, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [user.name, user.email, user.password, user.phone, user.role ?? 'user', user.status ?? 'active'],
      );
      return result.insertId;
    },

    async findByEmail(connection, email) {
      const [rows] = await connection.execute(
        `SELECT ${publicColumns}, password FROM users WHERE email = ? LIMIT 1`,
        [email],
      );
      return rows[0] ?? null;
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${publicColumns} FROM users WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async findByIdForAuth(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${publicColumns}, password FROM users WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async list(connection, { limit, offset, search, sortBy, sortOrder, role, status }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
        const pattern = `%${search}%`;
        values.push(pattern, pattern, pattern);
      }
      if (role) {
        conditions.push('role = ?');
        values.push(role);
      }
      if (status) {
        conditions.push('status = ?');
        values.push(status);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const orderBy = ['name', 'email', 'role', 'status', 'created_at'].includes(sortBy)
        ? sortBy
        : 'created_at';
      const direction = sortOrder === 'asc' ? 'ASC' : 'DESC';
      const [rows] = await connection.execute(
        `SELECT ${publicColumns} FROM users ${where} ORDER BY ${orderBy} ${direction} LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM users ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async update(connection, id, fields) {
      const allowed = ['name', 'email', 'phone', 'role', 'status'];
      const entries = Object.entries(fields).filter(([key]) => allowed.includes(key));
      if (entries.length === 0) return this.findById(connection, id);
      const set = entries.map(([key]) => `${key} = ?`).join(', ');
      await connection.execute(`UPDATE users SET ${set} WHERE id = ?`, [
        ...entries.map(([, value]) => value),
        id,
      ]);
      return this.findById(connection, id);
    },

    async updatePassword(connection, id, passwordHash) {
      await connection.execute('UPDATE users SET password = ? WHERE id = ?', [passwordHash, id]);
    },

    async deactivate(connection, id) {
      await connection.execute("UPDATE users SET status = 'inactive' WHERE id = ?", [id]);
    },
  };
}
