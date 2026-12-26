import { DatabaseSync } from "node:sqlite";
import { SqliteStore, type Store } from "./store.ts";

export const testStore = (): Store => new SqliteStore(new DatabaseSync(":memory:"));
