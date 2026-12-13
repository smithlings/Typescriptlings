import { ConflictError } from "./errors.ts";
import type { TeamService } from "./service.ts";

export interface Logger {
	error(msg: string, err: unknown): void;
}

export interface Reply {
	status: number;
	body: unknown;
}

export async function createTeam(service: TeamService, log: Logger, slug: string): Promise<Reply> {
	try {
		return { status: 201, body: await service.create(slug) };
	} catch (err) {
		return onError(log, err);
	}
}

/** The one place errors become responses. Known errors map to a status; only unknown ones are logged. */
export function onError(log: Logger, err: unknown): Reply {
	if (err instanceof ConflictError) return { status: 409, body: { error: err.message } };
	log.error("unhandled error", err);
	return { status: 500, body: { error: "internal error" } };
}
