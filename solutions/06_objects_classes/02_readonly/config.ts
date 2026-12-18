// readonly on a field, and Readonly<T> or readonly T[] on a type, make the
// compiler refuse writes. Config loaded at startup should not change, so a
// stray write in one request handler cannot change it for every later request.
//
//	interface Limits { readonly maxBodyBytes: number }
//
// It is checked by the compiler only; Object.freeze is the runtime
// counterpart. Know exactly what each one protects before trusting it.
//
// TODO:
//  1. Make adding an origin leave the caller's config as it was.
//
// Done when: `withOrigin` returns a config with the extra origin, and the
// config passed in still has only its own origins.
export interface AppConfig {
	readonly port: number;
	readonly allowedOrigins: readonly string[];
}

export function withOrigin(config: AppConfig, origin: string): AppConfig {
	return { ...config, allowedOrigins: [...config.allowedOrigins, origin] };
}
