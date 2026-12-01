import { Pool, QueryResult, QueryResultRow } from 'pg';

const useSSL =
  process.env.DB_SSL === 'true' || process.env.NODE_ENV === 'production';

export const dbPool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'market_literacy',
  password: process.env.DB_PASSWORD,

  port: parseInt(process.env.DB_PORT ?? '5433', 10),
  max: parseInt(process.env.DB_MAX_CONNECTIONS ?? '20', 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

// Test connection & error handling
dbPool.on('connect', () => {
  // Connected
});

dbPool.on('error', (err) => {
  console.error('Unexpected error on idle database client:', err);
});

export async function queryDb<R extends QueryResultRow = any>(
  text: string,
  params?: any[],
): Promise<QueryResult<R>> {
  try {
    return await dbPool.query<R>(text, params);
  } catch (err) {
    console.error(`Database Query Error [SQL: ${text.slice(0, 100)}...]:`, err);
    throw err;
  }
}
