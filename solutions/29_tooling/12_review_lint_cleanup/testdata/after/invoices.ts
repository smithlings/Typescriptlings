import { route } from "./routes.ts";

export const PREFIX = "CAMP-";

route("/invoice", async (booking) => ({ status: 200, text: `Invoice ${PREFIX}${booking}` }));
