// I AM NOT DONE

// Chapter 08 ended with a config loader written by hand: a guard per field,
// casts, and an error message per field. Here is the same loader as one
// arktype definition. string.json.parse turns the text into a value, so
// malformed JSON is reported like any other problem.
//
// Compare the two files when you are done: every line of narrowing in 08's
// version is now a few characters of the definition.
//
// TODO:
//  1. Default retries to 3, keeping 0 when it is given (08, 02_narrowing).
//  2. Require databaseUrl to be a URL, not any string (03).
//  3. Keep the throw: a bad config must stop the service at startup (10).
import { type } from "arktype";

const Config = type("string.json.parse").to({
	port: "1 <= number.integer <= 65535",
	databaseUrl: "string",
	retries: "number.integer >= 0",
});
export type Config = typeof Config.infer;

export function loadConfig(text: string): Config {
	return Config.assert(text);
}
