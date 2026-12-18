// Each layer speaks its own language. The driver throws DriverError with a
// code; the rest of the app should not know which database it runs on, and
// the HTTP layer should not care which layer an error came from:
//
//	driver      DriverError { code }
//	service     has nothing to add to an error it cannot fix
//	onError     the one place errors become status codes
//
// The smell is a driver's error code ("23505", "SQLITE_CONSTRAINT") checked
// in a service or a handler, or a duplicate signup answered with a 500.
//
// Done when: `createTeam` answers 201 for a new team and 409 "team acme
// already exists" for a taken slug without logging it; a lost connection is
// a 500 logged once with the driver's own error; and `TeamRepository`
// rejects a taken slug with a `ConflictError` whose cause is the
// `DriverError`. `TeamService`, `Driver` and `Reply` stay as they are.
import { type Driver, DriverError } from "./driver.ts";
import { ConflictError } from "./errors.ts";

export class TeamRepository {
	readonly #driver: Driver;

	constructor(driver: Driver) {
		this.#driver = driver;
	}

	async insert(slug: string): Promise<void> {
		try {
			await this.#driver.insert("teams", { slug });
		} catch (err) {
			if (err instanceof DriverError && err.code === "UNIQUE_VIOLATION") {
				throw new ConflictError(`team ${slug} already exists`, { cause: err });
			}
			throw err;
		}
	}
}
