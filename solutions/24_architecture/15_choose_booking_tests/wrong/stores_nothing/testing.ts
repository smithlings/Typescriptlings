// Wrong: always answers that the hall is empty
// Caught by: a free court can be booked
import type { Store } from "./store.ts";

export const testStore = (): Store => ({ onCourt: () => [], ofMember: () => [], add: () => {} });
