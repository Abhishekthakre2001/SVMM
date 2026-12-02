const videoColumns = `v.id, v.category_id, c.name AS category_name, v.title,
  v.description, v.embed_url, v.created_at, v.updated_at`;

export function createVideoGalleryModel() {
  return {
    async list(connection, { limit, offset, search, categoryId }) {
      const conditions = [];
      const values = [];
      if (search) {
        conditions.push('(v.title LIKE ? OR v.description LIKE ?)');
        const pattern = `%${search}%`;
        values.push(pattern, pattern);
      }
      if (categoryId) {
        conditions.push('v.category_id = ?');
        values.push(categoryId);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await connection.execute(
        `SELECT ${videoColumns} FROM video_gallery v
         INNER JOIN gallery_categories c ON c.id = v.category_id
         ${where} ORDER BY v.created_at DESC, v.id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM video_gallery v
         INNER JOIN gallery_categories c ON c.id = v.category_id ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async findById(connection, id, { forUpdate = false } = {}) {
      if (forUpdate) {
        const [rows] = await connection.execute(
          `SELECT id, category_id, title, description, embed_url, created_at, updated_at
           FROM video_gallery WHERE id = ? LIMIT 1 FOR UPDATE`,
          [id],
        );
        return rows[0] ?? null;
      }
      const [rows] = await connection.execute(
        `SELECT ${videoColumns} FROM video_gallery v
         INNER JOIN gallery_categories c ON c.id = v.category_id
         WHERE v.id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async create(connection, { categoryId, title, description, embedUrl }) {
      const [result] = await connection.execute(
        `INSERT INTO video_gallery (category_id, title, description, embed_url)
         VALUES (?, ?, ?, ?)`,
        [categoryId, title, description, embedUrl],
      );
      return this.findById(connection, result.insertId);
    },

    async update(connection, id, fields) {
      const columns = {
        categoryId: 'category_id',
        title: 'title',
        description: 'description',
        embedUrl: 'embed_url',
      };
      const entries = Object.entries(fields);
      if (entries.length > 0) {
        const set = entries.map(([key]) => `${columns[key]} = ?`).join(', ');
        await connection.execute(
          `UPDATE video_gallery SET ${set} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute(
        'DELETE FROM video_gallery WHERE id = ?',
        [id],
      );
      return result.affectedRows > 0;
    },
  };
}
