const imageColumns = `i.id, i.category_id, c.name AS category_name, i.ititle, i.image,
  i.created_at, i.updated_at`;

export function createGalleryModel() {
  return {
    async list(connection, { limit, offset, search, categoryId }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('i.ititle LIKE ?');
        const pattern = `%${search}%`;
        values.push(pattern);
      }
      if (categoryId) {
        conditions.push('i.category_id = ?');
        values.push(categoryId);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${imageColumns} FROM image_gallery i
         INNER JOIN gallery_categories c ON c.id = i.category_id
         ${where} ORDER BY i.created_at DESC, i.id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM image_gallery i
         INNER JOIN gallery_categories c ON c.id = i.category_id ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id, { forUpdate = false } = {}) {
      if (forUpdate) {
        const [lockedRows] = await connection.execute(
          `SELECT id, category_id, ititle, image, created_at, updated_at
           FROM image_gallery WHERE id = ? LIMIT 1 FOR UPDATE`,
          [id],
        );
        return lockedRows[0] ?? null;
      }
      const [rows] = await connection.execute(
        `SELECT ${imageColumns} FROM image_gallery i
         INNER JOIN gallery_categories c ON c.id = i.category_id
         WHERE i.id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async create(connection, { categoryId, title, image }) {
      const [result] = await connection.execute(
        'INSERT INTO image_gallery (category_id, ititle, image) VALUES (?, ?, ?)',
        [categoryId, title, image],
      );
      return this.findById(connection, result.insertId);
    },

    async update(connection, id, fields) {
      const entries = Object.entries(fields);
      if (entries.length > 0) {
        const columns = { categoryId: 'category_id', title: 'ititle', image: 'image' };
        const set = entries.map(([key]) => `${columns[key]} = ?`).join(', ');
        await connection.execute(
          `UPDATE image_gallery SET ${set} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute('DELETE FROM image_gallery WHERE id = ?', [id]);
      return result.affectedRows > 0;
    },
  };
}
