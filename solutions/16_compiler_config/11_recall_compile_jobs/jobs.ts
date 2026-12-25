// The CI pipeline of a monorepo runs the TypeScript compiler in three jobs.
// The check job type-checks the whole repo and writes nothing. The dev job
// watches the app and rebuilds it on every save, reusing the previous
// build's information. The release job compiles the app's build config once,
// reusing what it can, and exits so the next step can publish dist/.
//
// The release job hangs: its compile step never exits, and the pipeline is
// killed after an hour.
//
// Done when: `checkJob`, `devJob` and `releaseJob` each return the tsc
// arguments for their job, in the order `tscArgs` writes them, and `tscArgs`
// takes its flags as one object.
export interface TscOptions {
	noEmit?: boolean;
	watch?: boolean;
	incremental?: boolean;
}

export function tscArgs(project: string, { noEmit = false, watch = false, incremental = false }: TscOptions = {}): string[] {
	const args = ["tsc", "--project", project];
	if (noEmit) args.push("--noEmit");
	if (watch) args.push("--watch");
	if (incremental) args.push("--incremental");
	return args;
}

export function checkJob(): string[] {
	return tscArgs("tsconfig.json", { noEmit: true });
}

export function devJob(): string[] {
	return tscArgs("apps/web/tsconfig.json", { watch: true, incremental: true });
}

export function releaseJob(): string[] {
	return tscArgs("apps/web/tsconfig.build.json", { incremental: true });
}
