import { Structure } from "gruber";
import { _parseBoolean } from "gruber/config/parsers.js";
import postgres from "postgres";

//
// Postgres client
//

export class PostgresEscaped {
  value;
  constructor(value: any) {
    this.value = value;
  }
}

export class PostgresJson {
  json;
  constructor(json: any) {
    this.json = json;
  }
}

export class PostgresClause {
  strings;
  values;
  constructor(strings: TemplateStringsArray, values: PostgresValue[]) {
    this.strings = strings;
    this.values = values;
  }
}

export type PostgresValue =
  | string
  | number
  | boolean
  | Date
  | URL
  | null
  | undefined
  | PostgresEscaped
  | PostgresJson
  | PostgresClause;

export const Postgres = {
  escape: (value: any) => new PostgresEscaped(value),
  json: (value: any) => new PostgresJson(value),
  clause: (s: TemplateStringsArray, ...v: any[]) => new PostgresClause(s, v),
};

export interface PostgresClient extends AsyncDisposable {
  execute<T>(
    strings: TemplateStringsArray,
    ...values: PostgresValue[]
  ): Promise<T[]>;

  transaction(): Promise<PostgresClient>;

  dispose(): Promise<void>;
}

function _unwrap(input: PostgresValue, sql: postgres.Sql<any>): any {
  if (input instanceof PostgresEscaped) return sql(input.value);
  if (input instanceof PostgresJson) return sql.json(input.json);
  if (input instanceof PostgresClause) {
    return sql(input.strings, ...input.values);
  }
  if (input === undefined) return Postgres.clause``;

  return input;
}

function _client(
  sql: postgres.Sql,
  dispose: () => void | Promise<void>,
): PostgresClient {
  return {
    execute(strings, ...values) {
      if ("runQuery" in strings) return strings.runQuery(this);

      const processed = values.map((v) => _unwrap(v as any, sql));
      return sql(strings, ...processed) as Promise<any[]>;
    },
    transaction() {
      return new Promise<PostgresClient>(async (resolve1, reject1) => {
        sql
          .begin((trx) => {
            return new Promise<void>((resolve2) => {
              const client = _client(trx as any, () => resolve2());
              resolve1(client);
            });
          })
          .catch((error) => reject1(error));
      });
    },
    async dispose() {
      await dispose();
    },
    async [Symbol.asyncDispose]() {
      await dispose();
    },
  };
}

export function getPostgres(url: URL): PostgresClient {
  const sql = postgres(url.toString());
  return _client(sql, () => sql.end());
}

//
// Tables …
//

export interface PostgresQuery<T> {
  runQuery(sql: PostgresClient): Promise<T>;
}

export interface PostgresClient {
  execute<T>(query: PostgresQuery<T>): Promise<T>;
}

export interface PostgresOrdering<T> {
  column: T;
  direction: "ASC" | "DESC";
}

function _orderBy(ordering?: PostgresOrdering<any>) {
  return ordering
    ? Postgres.clause`
      ORDER BY 
        ${Postgres.escape(ordering.column)}
        ${Postgres.escape(ordering.direction)}
    `
    : Postgres.clause``;
}

function _where(clause?: PostgresClause) {
  return clause ? Postgres.clause`WHERE ${clause}` : Postgres.clause``;
}

async function _first<T>(promise: Promise<T[]>) {
  const [result = undefined] = await promise;
  return result;
}

function _returning(columns?: any[]) {
  return columns && columns.length > 0
    ? Postgres.clause`RETURNING ${Postgres.escape(columns)}`
    : Postgres.clause``;
}

export class SelectQuery<T> {
  tableName;
  columns;
  constructor(tableName: string, columns: (keyof T)[]) {
    this.tableName = tableName;
    this.columns = columns;
  }

  clause?: PostgresClause;
  where(strings: TemplateStringsArray, ...values: PostgresValue[]) {
    this.clause = new PostgresClause(strings, values);
    return this;
  }

  ordering?: PostgresOrdering<keyof T>;
  orderBy(column: keyof T, direction: "ASC" | "DESC") {
    this.ordering = { column, direction };
    return this;
  }

  // runQuery(sql: PostgresClient): Promise<T> {
  //   throw new TypeError("TODO: …");
  // }
}

export class SelectOne<T>
  extends SelectQuery<T>
  implements PostgresQuery<T | undefined>
{
  async runQuery(sql: PostgresClient): Promise<T | undefined> {
    const [value = undefined] = await sql.execute<T>`
      SELECT ${Postgres.escape(this.columns)}
      FROM ${Postgres.escape(this.tableName)}
      ${_where(this.clause)}
      ${_orderBy(this.ordering)}
      LIMIT 1
    `;
    return value;
  }
}

export class SelectMany<T>
  extends SelectQuery<T>
  implements PostgresQuery<T[]>
{
  runQuery(sql: PostgresClient): Promise<T[]> {
    return sql.execute`
      SELECT ${Postgres.escape(this.columns)}
      FROM ${Postgres.escape(this.tableName)}
      ${_where(this.clause)}
      ${_orderBy(this.ordering)}
    `;
  }
}

export class UpdateQuery<T, K extends keyof T> {
  tableName;
  constructor(tableName: string) {
    this.tableName = tableName;
  }

  clause?: PostgresClause;
  where(strings: TemplateStringsArray, ...values: PostgresValue[]) {
    this.clause = new PostgresClause(strings, values);
    return this;
  }

  values: Partial<T> = {};
  set(values: Partial<T>) {
    Object.assign(this.values, values);
    return this;
  }

  // TODO: this needs to re-type the UpdateQuery
  columns: K[] = [];
  returning<L extends keyof T>(columns: L[]) {
    const newThis = this as any as UpdateQuery<T, L>;
    newThis.columns = columns;
    return newThis;
  }

  //
  // Postgres doesn't support this (I think?)
  //
  // ordering?: PostgresOrdering<keyof T>;
  // orderBy(column: keyof T, direction: "ASC" | "DESC") {
  //   this.ordering = { column, direction };
  //   return this;
  // }

  _query(sql: PostgresClient) {
    if (!this.clause) throw new TypeError("no clause");

    const returning = this.columns
      ? Postgres.clause`RETURNING ${Postgres.escape(this.columns)}`
      : Postgres.clause``;

    return sql.execute<Pick<T, K>>`
      UPDATE ${Postgres.escape(this.tableName)}
      SET ${Postgres.escape(this.values)}
      ${_where(this.clause)}
      ${_returning(this.columns)}
    `;
  }
}

// This updates all that matches but only returns the first
export class UpdateOne<T, K extends keyof T = keyof T>
  extends UpdateQuery<T, K>
  implements PostgresQuery<Pick<T, K> | undefined>
{
  async runQuery(sql: PostgresClient): Promise<Pick<T, K> | undefined> {
    const [result = undefined] = await this._query(sql);
    return result;
  }
}

export class UpdateMany<T, K extends keyof T = keyof T>
  extends UpdateQuery<T, K>
  implements PostgresQuery<Pick<T, K>[]>
{
  async runQuery(sql: PostgresClient): Promise<Pick<T, K>[]> {
    return this._query(sql);
  }
}

// export class UpdateMany<
//   T,
//   K extends keyof T = keyof T,
// > implements PostgresQuery<Pick<T, K>[]> {
//   query;
//   constructor(tableName: string) {
//     this.query = new UpdateQuery<T, K>(tableName);
//   }

//   get set () {
//     return this.query.set
//   }

//   runQuery(sql: PostgresClient): Promise<Pick<T, K>[]> {}
// }

export class InsertQuery<T, K extends keyof T> {
  tableName;
  constructor(tableName: string) {
    this.tableName = tableName;
  }

  #values: Partial<T>[] = [];
  values(records: Partial<T> | Partial<T>[]) {
    this.#values = Array.isArray(records) ? records : [records];
    return this;
  }

  columns: K[] = [];
  returning<L extends keyof T>(columns: L[]) {
    const newThis = this as any as InsertQuery<T, L>;
    newThis.columns = columns;
    return newThis;
  }

  _query(sql: PostgresClient) {
    return sql.execute<Pick<T, K>>`
      INSERT INTO ${Postgres.escape(this.tableName)}
      VALUES ${Postgres.escape(this.#values)}
      ${_returning(this.columns)}
    `;
  }
}

export class InsertOne<T, K extends keyof T = keyof T>
  extends InsertQuery<T, K>
  implements PostgresQuery<Pick<T, K>>
{
  async runQuery(sql: PostgresClient): Promise<Pick<T, K>> {
    const [value] = await this._query(sql);
    if (!value) throw new Error("insert failed");
    return value;
  }
}

export class InsertMany<T, K extends keyof T = keyof T>
  extends InsertQuery<T, K>
  implements PostgresQuery<Pick<T, K>[]>
{
  async runQuery(sql: PostgresClient): Promise<Pick<T, K>[]> {
    return this._query(sql);
  }
}

export class DeleteQuery<T, K extends keyof T> {
  tableName;
  constructor(tableName: string) {
    this.tableName = tableName;
  }

  clause?: PostgresClause;
  where(strings: TemplateStringsArray, ...values: PostgresValue[]) {
    this.clause = new PostgresClause(strings, values);
    return this;
  }

  columns: K[] = [];
  returning<L extends keyof T>(columns: L[]) {
    const newThis = this as any as DeleteQuery<T, L>;
    newThis.columns = columns;
    return newThis;
  }

  _query(sql: PostgresClient) {
    if (!this.clause) throw new TypeError("no clause");

    return sql.execute<Pick<T, K>>`
      DELETE FROM ${Postgres.escape(this.tableName)}
      WHERE ${this.clause}
    `;
  }
}

// Just returns the first deleted record
export class DeleteOne<T, K extends keyof T = keyof T>
  extends DeleteQuery<T, K>
  implements PostgresQuery<Pick<T, K> | undefined>
{
  async runQuery(sql: PostgresClient): Promise<Pick<T, K> | undefined> {
    const [record = undefined] = await this._query(sql);
    return record;
  }
}

export class DeleteMany<T, K extends keyof T = keyof T>
  extends DeleteQuery<T, K>
  implements PostgresQuery<Pick<T, K>[]>
{
  runQuery(sql: PostgresClient): Promise<Pick<T, K>[]> {
    return this._query(sql);
  }
}

type TableColumns<T> = { [K in keyof T]: Structure<T[K]> };

export class Table<T> {
  name;
  columns;
  constructor(name: string, columns: TableColumns<T>) {
    this.name = name;
    this.columns = columns;
  }

  static define<T>(name: string, columns: TableColumns<T>) {
    return new Table(name, columns);
  }

  get columnNames(): (keyof T)[] {
    return Object.keys(this.columns) as any;
  }

  selectOne(): SelectOne<T>;
  selectOne<K extends keyof T = keyof T>(columns?: K[]): SelectOne<Pick<T, K>>;
  selectOne(columns?: any[]): SelectOne<any> {
    return new SelectOne(this.name, columns ?? this.columnNames);
  }

  select(): SelectMany<T>;
  select<K extends keyof T = keyof T>(columns?: K[]): SelectMany<Pick<T, K>>;
  select(columns?: any[]): SelectMany<any> {
    return new SelectMany(this.name, columns ?? this.columnNames);
  }

  updateOne(): UpdateOne<T> {
    return new UpdateOne(this.name);
  }

  update(): UpdateMany<T> {
    return new UpdateMany(this.name);
  }

  insertOne(): InsertOne<T> {
    return new InsertOne(this.name);
  }

  insert(): InsertMany<T> {
    return new InsertMany(this.name);
  }

  deleteOne(): DeleteOne<T> {
    return new DeleteOne(this.name);
  }

  delete(): DeleteMany<T> {
    return new DeleteMany(this.name);
  }
}

const UsersTable = Table.define("users", {
  id: Structure.number(),
  created_at: Structure.date(),
  name: Structure.string(),
});

// prettier-ignore
const query1 = UsersTable
  .selectOne(["id", "created_at", "name"])
  .where` id = 42 `;

// prettier-ignore
const query2 = UsersTable.select(["id", "created_at", "name"])
  .where` id = 42 `
  .orderBy("id", "DESC");

// prettier-ignore
const query3 = UsersTable.updateOne()
  .set({ name: 'Geoff Testington' })
  .where` id = 42 `
  .returning(['id', 'name', 'created_at'])

// prettier-ignore
const query4 = UsersTable.update()
  .set({ created_at: new Date() })
  .where` id > 42 `
  .returning(['id'])

// NOTES:
// - retyping "this" doesn't work from a superclass
