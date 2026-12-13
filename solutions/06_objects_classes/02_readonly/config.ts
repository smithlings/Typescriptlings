// readonly on a field, and Readonly<T> or readonly T[] on a type, make the
// compiler refuse writes. Use it on anything that should not change after it
// is built, such as config loaded at startup, so a stray assignment in a
// request handler cannot change it for every later request.
//
// It is compile-time only. Object.freeze stops writes at runtime too, one
// level deep.
//
// TODO:
//  1. Return a new config instead of writing to the readonly one.
export interface AppConfig {
	readonly port: number;
	readonly allowedOrigins: readonly string[];
}

export function withOrigin(config: AppConfig, origin: string): AppConfig {
	return { ...config, allowedOrigins: [...config.allowedOrigins, origin] };
}
