// I AM NOT DONE

// Configuration is input too, and the same rule applies: parse it once, at
// startup, into a typed and frozen object, and pass that object in.
//
//	// main.ts
//	const config = loadConfig(process.env); // a typo in .env stops boot here
//	const resets = new ResetService(config);
//
// The smell is process.env read inside a service. A missing variable then
// passes startup and breaks the first request that needs it, and every
// value is a string someone forgot to convert. Tests have to mutate the
// global environment to change it.
//
// TODO:
//  1. Give ResetService a constructor that takes the Config, and read the
//     URL and lifetime from it instead of process.env.
export class ResetService {
	/** The link mailed to the user, and when it stops working. */
	link(token: string, issuedAt: number): { url: string; expiresAt: number } {
		const url = new URL("/reset", process.env["APP_URL"]);
		url.searchParams.set("token", token);
		return { url: url.href, expiresAt: issuedAt + Number(process.env["RESET_TTL_MIN"]) * 60_000 };
	}
}
