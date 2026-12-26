/** What the database driver throws. */
export class DriverError extends Error {
	override name = "DriverError";
	readonly code: "UNIQUE_VIOLATION" | "CONNECTION_LOST";

	constructor(code: DriverError["code"], message: string) {
		super(message);
		this.code = code;
	}
}

export interface AccountRow {
	email: string;
	createdAt: number;
}

export interface Driver {
	insertAccount(row: AccountRow): Promise<void>;
}
