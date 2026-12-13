// any turns the type checker off: you can call, index and pass it anywhere,
// and mistakes surface at runtime. unknown is the safe "could be anything":
// you must narrow it before you use it.
//
//	function size(x: unknown) {
//		if (Array.isArray(x)) return x.length;
//		return 0;
//	}
//
// Type things you do not control (parsed JSON, catch variables, messages
// from a worker) as unknown. any belongs nowhere in new code.
//
// TODO:
//  1. Change the parameter to unknown and narrow it. Return 0 for anything
//     that is not a finite number.
/** A gauge value reported by a third-party agent. */
export function gauge(reported: unknown): number {
	return typeof reported === "number" && Number.isFinite(reported) ? reported : 0;
}
