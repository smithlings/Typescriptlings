/** A write clashed with existing data. Handlers answer 409. */
export class ConflictError extends Error {
	override name = "ConflictError";
}
