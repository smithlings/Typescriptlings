// I AM NOT DONE

// Chapter 08 ended with a config loader written by hand: a guard per field,
// casts, and an error message per field. Here is the same loader as one
// arktype definition. string.json.parse turns the text into a value, so
// malformed JSON is reported like any other problem, and a bad config stops
// the service at startup (chapter 10).
//
// Two fields accept more or less than the config file format allows.
// Compare the two files when you are done: every line of narrowing in 08's
// version is now a few characters of the definition.
//
// Done when: `loadConfig` returns the config with retries defaulting to 3 and
// an explicit 0 kept, and throws naming port, databaseUrl or retries when
// that field is wrong (databaseUrl must be a URL), or mentioning JSON when
// the text does not parse.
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
