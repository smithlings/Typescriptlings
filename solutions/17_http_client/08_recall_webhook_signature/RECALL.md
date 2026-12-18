12_promises/01_forgotten_await

sign is async because Web Crypto is, and the header called it without
await. A template literal accepts any value, so the compiler raised
nothing, and every webhook went out signed "sha256=[object Promise]". The
receiver refused them all with 401.
