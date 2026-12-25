// Wrong: the pattern wants a first digit from 1 to 9, so 020 is refused
// Caught by: zeros in front of a quantity do no harm
import { z } from "zod";
const Whole = z.number().int().min(1).max(500);
const Quantity = z.union([Whole, z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(Whole)]);
const Line = z.object({ sku: z.string().min(1), quantity: Quantity });
export type Line = z.infer<typeof Line>;
export const readLine = (body: unknown): Line | undefined => Line.safeParse(body).data;
