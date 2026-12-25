// Wrong: one store for all calls, so each test finds the bookings of the ones before it
// Caught by: every test begins with an empty hall
import { DatabaseSync } from "node:sqlite";
import { SqliteStore, type Store } from "./store.ts";

const store = new SqliteStore(new DatabaseSync(":memory:"));

export const testStore = (): Store => store;
