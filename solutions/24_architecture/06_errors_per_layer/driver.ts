/** What the database driver throws. Only the repository should know this class exists. */
export class DriverError extends Error {
	override name = "DriverError";
	readonly code: "UNIQUE_VIOLATION" | "CONNECTION_LOST";

	constructor(code: DriverError["code"], message: string) {
		super(message);
		this.code = code;
	}
}

export interface Driver {
	insert(table: string, row: Record<string, string>): Promise<void>;
}
