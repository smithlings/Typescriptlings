// The packs of the course, in the order in which `extras` lists them.
import { deploy } from "./deploy.ts";
import type { Pack } from "./pack.ts";
import { postgres } from "./postgres.ts";
import { tracing } from "./tracing.ts";

export const packs: readonly Pack[] = [postgres, tracing, deploy];
