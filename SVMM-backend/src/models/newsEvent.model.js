export function createNewsEventModel({ table, dateColumn, imageTable, foreignKey }) {
  const columns = `id, title, description, ${dateColumn} AS date, created_at, updated_at`;

  async function addImages(connection, itemId, images) {
    for (const [index, imageUrl] of images.entries()) {
      await connection.execute(
        `INSERT INTO ${imageTable} (${foreignKey}, image_url, sort_order) VALUES (?, ?, ?)`,
        [itemId, imageUrl, index],
      );
    }
  }

  async function attachImages(connection, records) {
    if (!records.length) return records;
    const placeholders = records.map(() => '?').join(', ');
    const ids = records.map((record) => record.id);
    const [imageRows] = await connection.execute(
      `SELECT ${foreignKey} AS item_id, image_url FROM ${imageTable}
       WHERE ${foreignKey} IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
      ids,
    );
    const imagesByItem = new Map(ids.map((id) => [String(id), []]));
    for (const imageRow of imageRows) {
      imagesByItem.get(String(imageRow.item_id))?.push(imageRow.image_url);
    }
    return records.map((record) => ({
      ...record,
      images: imagesByItem.get(String(record.id)) ?? [],
    }));
  }

  return {
    async create(connection, { title, description, date, images }) {
      const [result] = await connection.execute(
        `INSERT INTO ${table} (title, description, ${dateColumn}) VALUES (?, ?, ?)`,
        [title, description, date],
      );
      await addImages(connection, result.insertId, images);
      return this.findById(connection, result.insertId);
    },

    async list(connection, { limit, offset, search }) {
      const where = search ? 'WHERE title LIKE ? OR description LIKE ?' : '';
      const values = search ? [`%${search}%`, `%${search}%`] : [];
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM ${table} ${where}
         ORDER BY ${dateColumn} DESC, id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await connection.execute(
        `SELECT COUNT(*) AS total FROM ${table} ${where}`,
        values,
      );
      return {
        rows: await attachImages(connection, rows),
        total: Number(countRows[0].total),
      };
    },

    async findById(connection, id, { forUpdate = false } = {}) {
      const [rows] = await connection.execute(
        `SELECT ${columns} FROM ${table} WHERE id = ? LIMIT 1${forUpdate ? ' FOR UPDATE' : ''}`,
        [id],
      );
      return (await attachImages(connection, rows))[0] ?? null;
    },

    async update(connection, id, fields) {
      const mappedColumns = { title: 'title', description: 'description', date: dateColumn };
      const entries = Object.entries(fields).filter(([key]) => Object.hasOwn(mappedColumns, key));
      if (entries.length) {
        const set = entries.map(([key]) => `${mappedColumns[key]} = ?`).join(', ');
        await connection.execute(
          `UPDATE ${table} SET ${set} WHERE id = ?`,
          [...entries.map(([, value]) => value), id],
        );
      }
      if (Object.hasOwn(fields, 'images')) {
        await connection.execute(`DELETE FROM ${imageTable} WHERE ${foreignKey} = ?`, [id]);
        await addImages(connection, id, fields.images);
      }
      return this.findById(connection, id);
    },

    async delete(connection, id) {
      const [result] = await connection.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
      return result.affectedRows > 0;
    },
  };
}

export const newsModel = createNewsEventModel({
  table: 'news_items',
  dateColumn: 'news_date',
  imageTable: 'news_images',
  foreignKey: 'news_id',
});

export const eventModel = createNewsEventModel({
  table: 'events',
  dateColumn: 'event_date',
  imageTable: 'event_images',
  foreignKey: 'event_id',
});
