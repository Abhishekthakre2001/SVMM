const doctorColumns = `
  doctors.id, doctors.department_id, departments.department,
  doctors.doctorname, doctors.degree, doctors.profile_image,
  doctors.is_active, doctors.created_at, doctors.updated_at
`;

export function createDoctorModel() {
  return {
    async create(connection, fields) {
      const [result] = await connection.execute(
        `INSERT INTO doctors
          (department_id, doctorname, degree, profile_image)
         VALUES (?, ?, ?, ?)`,
        [fields.department_id, fields.doctorname, fields.degree, fields.profile_image],
      );
      return this.findById(connection, result.insertId);
    },

    async list(connection, { limit, offset, search, departmentId, isActive, activeOnly = false }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('(doctors.doctorname LIKE ? OR doctors.degree LIKE ?)');
        values.push(`%${search}%`, `%${search}%`);
      }
      if (departmentId) {
        conditions.push('doctors.department_id = ?');
        values.push(departmentId);
      }
      if (isActive !== undefined) {
        conditions.push('doctors.is_active = ?');
        values.push(isActive);
      }
      if (activeOnly) conditions.push('doctors.is_active = 1 AND departments.is_active = 1');
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${doctorColumns} FROM doctors
         INNER JOIN departments ON departments.id = doctors.department_id
         ${where} ORDER BY doctors.doctorname ASC, doctors.id ASC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM doctors
         INNER JOIN departments ON departments.id = doctors.department_id ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${doctorColumns} FROM doctors
         INNER JOIN departments ON departments.id = doctors.department_id
         WHERE doctors.id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async findActiveDepartment(connection, id) {
      const [rows] = await connection.execute(
        'SELECT id FROM departments WHERE id = ? AND is_active = 1 LIMIT 1',
        [id],
      );
      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const entries = Object.entries(fields).filter(([key]) =>
        ['department_id', 'doctorname', 'degree', 'profile_image', 'is_active'].includes(key));
      if (!entries.length) return this.findById(connection, id);
      const set = entries.map(([key]) => `${key} = ?`).join(', ');
      await connection.execute(
        `UPDATE doctors SET ${set} WHERE id = ?`,
        [...entries.map(([, value]) => value), id],
      );
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      await connection.execute('DELETE FROM doctors WHERE id = ?', [id]);
    },
  };
}
