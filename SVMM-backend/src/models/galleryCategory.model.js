const columns = 'id, name, created_at, updated_at';

export function createGalleryCategoryModel() {
  return {
    async list(connection, { limit, offset, search }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('name LIKE ?');
        values.push(`%${search}%`);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM gallery_categories ${where}
         ORDER BY name ASC, id ASC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM gallery_categories ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id, { forUpdate = false } = {}) {
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM gallery_categories WHERE id = ? LIMIT 1${forUpdate ? ' FOR UPDATE' : ''}`,
        [id],
      );
      return rows[0] ?? null;
    },

    async create(connection, name) {
      const [result] = await connection.execute(
        'INSERT INTO gallery_categories (name) VALUES (?)',
        [name],
      );
      return this.findById(connection, result.insertId);
    },

    async update(connection, id, name) {
      await connection.execute('UPDATE gallery_categories SET name = ? WHERE id = ?', [name, id]);
      return this.findById(connection, id);
    },

    async hasImages(connection, categoryId) {
      const [rows] = await connection.execute(
        'SELECT id FROM image_gallery WHERE category_id = ? LIMIT 1 FOR UPDATE',
        [categoryId],
      );
      return rows.length > 0;
    },

    async delete(connection, id) {
      const [result] = await connection.execute(
        'DELETE FROM gallery_categories WHERE id = ?',
        [id],
      );
      return result.affectedRows > 0;
    },
  };
}
