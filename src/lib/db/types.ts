export interface QueryResult {
  rowsAffected: number;
  lastInsertId?: number;
}

export interface SqlDatabase {
  execute(query: string, bindValues?: unknown[]): Promise<QueryResult>;
  select<T = unknown>(query: string, bindValues?: unknown[]): Promise<T[]>;
}
