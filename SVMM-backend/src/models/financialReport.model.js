const columns = 'id, report_type, title, file_url, created_at, updated_at';

export function createFinancialReportModel() {
  return {
    async create(connection, { reportType, title, fileUrl }) {
      const [result] = await connection.execute(
        'INSERT INTO financial_reports (report_type, title, file_url) VALUES (?, ?, ?)',
        [reportType, title, fileUrl],
      );
      return this.findById(connection, result.insertId);
    },

    async list(connection, { reportType, limit, offset, search }) {
      const conditions = [];
      const values = [];
      if (reportType) {
        conditions.push('report_type = ?');
        values.push(reportType);
      }
      if (search) {
        conditions.push('title LIKE ?');
        values.push(`%${search}%`);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM financial_reports ${where}
         ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM financial_reports ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id) {
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM financial_reports WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async update(connection, id, fields) {
      const allowedColumns = { title: 'title', fileUrl: 'file_url' };
      const entries = Object.entries(fields)
        .filter(([key]) => Object.hasOwn(allowedColumns, key));
      if (entries.length) {
        const assignments = entries.map(([key]) => `${allowedColumns[key]} = ?`).join(', ');
        await connection.execute(
          `UPDATE financial_reports SET ${assignments} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute(
        'DELETE FROM financial_reports WHERE id = ?',
        [id],
      );
      return result.affectedRows > 0;
    },
  };
}

export const financialReportModel = createFinancialReportModel();
