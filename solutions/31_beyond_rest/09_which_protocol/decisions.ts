// There are many ways to let two programs talk, and most of them would work somehow in
// most cases. The question is who is at the two ends, who has the news, and what a
// change costs. The README of this chapter has a table for that. REST stands for plain
// HTTP with addresses and JSON here, and gRPC for gRPC itself.
//
// Two rules help. Take the simplest one that serves the case: a tool has to be better at
// something that this case needs. And look at the facts of the case, not at what is
// new. Somebody has decided the seven cases below too quickly.
//
// Done when: each `Decision` in `decisions` has a `Protocol` and a `Reason` that fit the case.
//  - The reason is the fact that decides this case. Some reasons sound good, and are no
//    fact of any case here.

export type Protocol = "REST" | "GraphQL" | "gRPC" | "SSE" | "WebSocket" | "webhook";

export type Reason =
	| "it is the fastest"
	| "many strangers ask for the same thing again and again"
	| "the news comes at times that nobody knows, and the reader has nothing to say"
	| "the messages have types, so there are fewer mistakes"
	| "the questions differ from client to client, and change often"
	| "the receiver can be called itself, and does not have to wait on the line"
	| "the data is always fresh"
	| "one client asks a few plain questions, and nothing else has to be solved"
	| "everybody causes news and waits for the news of the others"
	| "it can do the most, so it still fits when the program grows"
	| "one owner has both ends, and the cost of every message counts";

export interface Decision {
	protocol: Protocol;
	because: Reason;
}

export const decisions = {
	// A city publishes the timetable of its buses. Developers whom nobody knows use it, in
	// all languages, and some only have curl. It changes once a day and is read a million times.
	timetable: { protocol: "REST", because: "many strangers ask for the same thing again and again" },

	// A travel company has an app for the phone, a website and a screen in the hotel, made
	// by three teams. Each shows other parts of trips, hotels and guests, and changes them
	// every week. Today a page needs six requests, and most of what arrives is thrown away.
	travel: { protocol: "GraphQL", because: "the questions differ from client to client, and change often" },

	// The order service of a shop asks its stock service 20,000 times in a second, inside
	// one data centre. The company writes both, one in TypeScript and one in Go. Reading and
	// writing JSON takes more time there than the work itself.
	stock: { protocol: "gRPC", because: "one owner has both ends, and the cost of every message counts" },

	// A customer keeps a page open that shows where the parcel is. The position changes a
	// few times a day, at times that nobody knows. The customer only looks, and wants to
	// see each change at once.
	parcel: { protocol: "SSE", because: "the news comes at times that nobody knows, and the reader has nothing to say" },

	// Five people draw on the same board in their browsers. Everybody sees every line while
	// it is drawn, and the pointers of the others.
	whiteboard: { protocol: "WebSocket", because: "everybody causes news and waits for the news of the others" },

	// An online shop has its own server and uses your service for invoices. Customers pay
	// after days or weeks, and then the shop wants to send the goods.
	invoice: { protocol: "webhook", because: "the receiver can be called itself, and does not have to wait on the line" },

	// Three people in the office enter the opening hours of the shops, on a page with one
	// list and one form. The team that writes the page writes the server as well.
	openingHours: { protocol: "REST", because: "one client asks a few plain questions, and nothing else has to be solved" },
} satisfies Record<string, Decision>;
