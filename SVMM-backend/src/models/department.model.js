const departmentColumns = 'id, department, is_active, created_at, updated_at';

export function createDepartmentModel() {
  return {
    async create(connection, name) {
      const [result] = await connection.execute(
        'INSERT INTO departments (department) VALUES (?)',
        [name],
      );
      return this.findById(connection, result.insertId);
    },

    async list(connection, { limit, offset, search, isActive }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('department LIKE ?');
        values.push(`%${search}%`);
      }
      if (isActive !== undefined) {
        conditions.push('is_active = ?');
        values.push(isActive);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${departmentColumns} FROM departments ${where}
         ORDER BY department ASC, id ASC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM departments ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async listActive(connection, { limit, offset }) {
      const [rows] = await connection.execute(
        `SELECT ${departmentColumns} FROM departments WHERE is_active = 1
         ORDER BY department ASC, id ASC LIMIT ? OFFSET ?`,
        [limit, offset],
      );
      const [countRows] = await connection.execute(
        'SELECT COUNT(*) AS total FROM departments WHERE is_active = 1',
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${departmentColumns} FROM departments WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async findByName(connection, name) {
      const [rows] = await connection.execute(
        `SELECT ${departmentColumns} FROM departments WHERE department = ? LIMIT 1`,
        [name],
      );
      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const entries = Object.entries(fields).filter(([key]) =>
        ['department', 'is_active'].includes(key));
      if (!entries.length) return this.findById(connection, id);
      const set = entries.map(([key]) => `${key} = ?`).join(', ');
      await connection.execute(
        `UPDATE departments SET ${set} WHERE id = ?`,
        [...entries.map(([, value]) => value), id],
      );
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      await connection.execute('DELETE FROM departments WHERE id = ?', [id]);
    },
  };
}
