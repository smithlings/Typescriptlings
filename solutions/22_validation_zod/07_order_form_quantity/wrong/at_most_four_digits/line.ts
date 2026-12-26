// Wrong: counts the digits to keep big numbers out, and refuses 0000000020 with them
// Caught by: zeros in front of a quantity do no harm
import { z } from "zod";
/** "00020" is made of digits only, and it is refused. */
const Whole = z.number().int().min(1).max(500);
const Quantity = z.union([Whole, z.string().regex(/^\d{1,4}$/).transform(Number).pipe(Whole)]);
const Line = z.object({ sku: z.string().min(1), quantity: Quantity });
export type Line = z.infer<typeof Line>;
export const readLine = (body: unknown): Line | undefined => Line.safeParse(body).data;
