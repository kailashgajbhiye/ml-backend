import { Pool } from 'pg';



 const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'ML',  
  password: process.env.DB_PASSWORD || '12345',      
  port: parseInt(process.env.DB_PORT ?? '5432'),
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});


export async function bulkInsert(
  table: string,
  columns: string[],
  rows: any[][],
) {
  if (!rows.length) return;

  const values: any[] = [];

  const placeholders = rows.map((row, i) => {
    const base = i * columns.length;

    const params = row.map((_, j) => `$${base + j + 1}`);
    values.push(...row);

    return `(${params.join(',')})`;
  });

  const query = `
    INSERT INTO ${table} (${columns.join(',')})
    VALUES ${placeholders.join(',')}
  `;

  await pool.query(query, values);
}