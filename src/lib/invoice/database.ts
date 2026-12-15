import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { Pool, type PoolClient } from "pg";
import type { Invoice } from "@/types/invoice";

let pool: Pool | undefined;
const active = new AsyncLocalStorage<PoolClient>();
let ready: Promise<void> | undefined;
let tail = Promise.resolve();

export function databaseEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

async function connection() {
  if (active.getStore()) return active.getStore()!;
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 5000 });
  const db = pool;
  ready ??= db.query(`
    CREATE TABLE IF NOT EXISTS jm_invoices (
      id text PRIMARY KEY, order_id text NOT NULL UNIQUE, number text NOT NULL UNIQUE,
      order_number text NOT NULL, data jsonb NOT NULL
    );
    CREATE TABLE IF NOT EXISTS jm_invoice_audit (
      id bigserial PRIMARY KEY, event jsonb NOT NULL
    );
    CREATE TABLE IF NOT EXISTS jm_sheet_delivery (order_id text PRIMARY KEY, claimed timestamptz NOT NULL, sent boolean NOT NULL DEFAULT false);
    CREATE TABLE IF NOT EXISTS jm_invoice_counters (
      prefix text PRIMARY KEY, n integer NOT NULL
    );
  `).then(() => undefined).catch(error => { ready = undefined; throw error; });
  await ready;
  return db;
}

// Serialize the entire check, numbering and write, including duplicate webhook deliveries.
export async function invoiceTransaction<T>(work: () => Promise<T>): Promise<T> {
  if (!databaseEnabled()) {
    const task = tail.then(work);
    tail = task.then(() => undefined, () => undefined);
    return task;
  }
  if (active.getStore()) return work();
  await connection();
  const client = await pool!.connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE jm_invoices IN SHARE ROW EXCLUSIVE MODE");
    const result = await active.run(client, work);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function queryInvoices(column?: "id" | "order_id" | "number" | "order_number", value?: string): Promise<Invoice[]> {
  const db = await connection();
  const { rows } = await db.query(column ? `SELECT data FROM jm_invoices WHERE ${column} = $1` :
    "SELECT data FROM jm_invoices ORDER BY data->>'issueDate' DESC", column ? [value] : []);
  return rows.map(row => row.data as Invoice);
}

export async function persistInvoice(invoice: Invoice) {
  await (await connection()).query(
    `INSERT INTO jm_invoices (id,order_id,number,order_number,data) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (id) DO UPDATE SET data=excluded.data`,
    [invoice.id, invoice.shopifyOrderId, invoice.invoiceNumber.toUpperCase(), invoice.shopifyOrderNumber.replace(/^#/, ""), invoice]);
}

export async function persistAudit(event: unknown) {
  await (await connection()).query("INSERT INTO jm_invoice_audit(event) VALUES ($1)", [event]);
}

export async function allocateNumber(prefix: string, start: number, digits: number) {
  const { rows } = await (await connection()).query(
    `INSERT INTO jm_invoice_counters(prefix,n) VALUES ($1,$2)
     ON CONFLICT(prefix) DO UPDATE SET n=jm_invoice_counters.n+1 RETURNING n`, [prefix, start]);
  return prefix + String(rows[0].n).padStart(digits, "0");
}

// A unique claim prevents concurrent deliveries. Expired leases recover after a process crash.
export async function deliverOnce(orderId: string, send: () => Promise<void>) {
  const db = await connection();
  const claim = await db.query(`INSERT INTO jm_sheet_delivery(order_id,claimed) VALUES($1,now())
    ON CONFLICT(order_id) DO UPDATE SET claimed=now()
    WHERE NOT jm_sheet_delivery.sent AND jm_sheet_delivery.claimed < now()-interval '30 seconds'
    RETURNING order_id`, [orderId]);
  if (!claim.rows.length) {
    const prior = await db.query("SELECT sent FROM jm_sheet_delivery WHERE order_id=$1", [orderId]);
    if (!prior.rows[0]?.sent) throw new Error("Delivery is in progress");
    return;
  }
  try {
    await send();
    await db.query("UPDATE jm_sheet_delivery SET sent=true WHERE order_id=$1", [orderId]);
  } catch (error) {
    await db.query("DELETE FROM jm_sheet_delivery WHERE order_id=$1 AND NOT sent", [orderId]);
    throw error;
  }
}
