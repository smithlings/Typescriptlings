// Each layer speaks its own language. The driver throws DriverError with a
// code; the rest of the app should not know which database it runs on. The
// repository is the one place that knows both, so it translates:
//
//	repository  DriverError UNIQUE_VIOLATION -> ConflictError (cause kept)
//	service     lets it pass; it has nothing to add
//	onError     ConflictError -> 409; anything else -> log once, 500
//
// The smell is a driver's error code ("23505", "SQLITE_CONSTRAINT") checked
// in a service or a handler, or a duplicate signup answered with a 500.
//
// TODO:
//  1. In insert, turn a UNIQUE_VIOLATION into a ConflictError naming the
//     slug, keeping the driver error as its cause. Rethrow anything else
//     untouched.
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
