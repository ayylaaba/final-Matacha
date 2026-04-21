import pkg from "pg";

const { Pool } = pkg;

export const pool = new Pool({
  connectionString: `${process.env.POSTGRES_PROTOCOL}://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.POSTGRES_HOST}:${process.env.POSTGRES_PORT}/${process.env.POSTGRES_DB}`,
});

export function AutoField({ primaryKey = false } = {}) {
  return primaryKey ? "SERIAL PRIMARY KEY" : "SERIAL";
}

export function ArrayField({ unique = false } = {}) {
  return `TEXT[]${unique ? " UNIQUE" : ""}`;
}

export function CharField({ maxLength = 255, unique = false } = {}) {
  return `VARCHAR(${maxLength})${unique ? " UNIQUE" : ""}`;
}

export function TextField() {
  return `TEXT NOT NULL`;
}

export function EmailField({ unique = true } = {}) {
  return `VARCHAR(255)${unique ? " UNIQUE" : ""}`;
}

export function IntegerField({ defaultValue = null } = {}) {
  return defaultValue !== null ? `INTEGER DEFAULT ${defaultValue}` : "INTEGER";
}

export function NumericField({ precision = 9, scale = 6 } = {}) {
  return `NUMERIC(${precision}, ${scale})`;
}

export function BooleanField({ defaultValue = false } = {}) {
  return `BOOLEAN DEFAULT ${defaultValue}`;
}

export function DateTimeField({ autoNow = false } = {}) {
  return autoNow ? "TIMESTAMP DEFAULT NOW()" : "TIMESTAMP";
}

export function ForeignField(toModelName, toFieldName, onDelete = "CASCADE") {
  return `INT REFERENCES ${toModelName.toLowerCase()}s(${toFieldName}) ON DELETE ${onDelete}`;
}

class Model {
  constructor(name, fields = {}) {
    // Object.assign(this, fields);
    this.fields = fields;
    this.table_name = name.toLowerCase() + "s";
  }

  // async migrate() {
  //     // Create table if not exists
  //     const createQuery = `
  //     CREATE TABLE IF NOT EXISTS ${this.table_name} (
  //         ${Object.entries(this.fields)
  //         .map(([col, type]) => `${col} ${type}`)
  //         .join(",\n        ")}
  //     );
  //     `;
  //     await pool.query(createQuery);
  //     console.log(`✅ table ${this.table_name} Created`);

  //     // Get existing columns
  //     const result = await pool.query(`
  //         SELECT column_name
  //         FROM information_schema.columns
  //         WHERE table_name = '${this.table_name}';
  //     `);
  //     const existingCols = result.rows.map(r => r.column_name);
  //     // console.log('existingcols::::::::::::::::', existingCols);

  //     // Add missing columns
  //     // for (const [col, type] of Object.entries(this.fields)) {
  //     //     if (!existingCols.includes(col)) {
  //     //         const alterAdd = `ALTER TABLE ${this.table_name} ADD COLUMN ${col} ${type};`;
  //     //         await pool.query(alterAdd);
  //     //         console.log(`✅ ALTER ${col} to ${this.table_name}`);
  //     //     }
  //     // }

  //     //  Drop extra columns
  //     // for (const col of existingCols) {
  //     //     if (!this.fields[col]) {
  //     //         const alterDrop = `ALTER TABLE ${this.table_name} DROP COLUMN ${col} CASCADE;`;
  //     //         await pool.query(alterDrop);
  //     //         console.log(`✅ DROP ${col} from ${this.table_name}`);
  //     //     }
  //     // }
  // }
  async migrate() {
    // Create table if not exists with current schema
    const createQuery = `
        CREATE TABLE IF NOT EXISTS ${this.table_name} (
            ${Object.entries(this.fields)
              .map(([col, type]) => `${col} ${type}`)
              .join(",\n        ")}
        );
        `;
    await pool.query(createQuery);
    console.log(`✅ table ${this.table_name} Created`);

    // Simple: Always check and add missing columns
    for (const [col, type] of Object.entries(this.fields)) {
      try {
        const alterAdd = `ALTER TABLE ${this.table_name} ADD COLUMN ${col} ${type};`;
        await pool.query(alterAdd);
        console.log(`✅ Added column ${col} to ${this.table_name}`);
      } catch (error) {
        // Column already exists - ignore the error
        if (!error.message.includes("already exists")) {
          console.error(`Error adding column ${col}:`, error.message);
        }
      }
    }
  }
  async create(attrs = {}) {
    const keys = Object.keys(attrs);
    const values = Object.values(attrs);

    // Generate placeholders dynamically: $1, $2, ...
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(", ");

    const query = `
            INSERT INTO ${this.table_name} (${keys.join(", ")})
            VALUES (${placeholders})
            RETURNING *;
        `;

    const res = await pool.query(query, values);

    return res.rows[0];
  }

  async all() {
    const res = await pool.query(`SELECT * FROM ${this.table_name}`);
    return res.rows;
  }

  async findById(id) {
    const res = await pool.query(
      `SELECT * FROM ${this.table_name} WHERE id = $1`,
      [id]
    );
    return res.rows[0];
  }

  async filter(where = {}, order_by = null, order = "ASC") {
    const res = await pool.query(
      `SELECT * FROM ${this.table_name} WHERE ${Object.entries(where)
        .map(([key, value]) => `${key} = '${value}'`)
        .join(" AND ")} ${order_by ? `ORDER BY ${order_by} ${order}` : ""}`
    );
    return res.rows;
  }

  async query(rawQuery, params = []) {
    const res = await pool.query(rawQuery, params);
    return res.rows;
  }

  async filterWithOperation(where = {}, order_by = null, order = "ASC") {
    const res = await pool.query(
      `SELECT * FROM ${this.table_name} WHERE ${Object.entries(where)
        .map(([key, { value, operation }]) => `${key} ${operation} '${value}'`)
        .join(" AND ")} ${order_by ? `ORDER BY ${order_by} ${order}` : ""}`
    );
    return res.rows;
  }

  async filterOr(OR = []) {
    if (!OR.length) return [];

    const conditions = OR.map((obj) =>
      Object.entries(obj)
        .map(([key, value]) => `${key} = '${value}'`)
        .join(" AND ")
    );

    const query = `SELECT * FROM ${this.table_name}
            WHERE ${conditions.join(" OR ")}
            ORDER BY created_at ASC
        `;
    // console.log("query:::::::::::::::::::", query);
    const res = await pool.query(query);
    return res.rows;
  }

  async deleteById(id) {
    await pool.query(`DELETE FROM ${this.table_name} WHERE id = $1`, [id]);
  }

  async updateById(id, fields) {
    const setString = Object.keys(fields)
      .map((key, idx) => `${key} = $${idx + 2}`)
      .join(", ");
    const values = [id, ...Object.values(fields)];
    const res = await pool.query(
      `UPDATE ${this.table_name} SET ${setString} WHERE id = $1 RETURNING *`,
      values
    );
    // console.log(`✅ Updated ${this.table_name} with id ${id}:`, res.rows[0]);
    return res.rows[0];
  }

  async updateMany({ where, fields }) {
    const setString = Object.entries(fields)
      .map(([key, value]) => `${key} = '${value}'`)
      .join(", ");
    const whereString = Object.entries(where)
      .map(([key, value]) => `${key} = '${value}'`)
      .join(" AND ");
    // const values = [Object.values(fields)];
    const query = `UPDATE ${this.table_name} SET ${setString} WHERE ${whereString} RETURNING *`;
    const res = await pool.query(query);
    return res.rows[0];
  }

  async count() {
    const res = await pool.query(`SELECT COUNT(*) FROM ${this.table_name}`);
    return parseInt(res.rows[0].count, 10);
  }
}

export default Model;
