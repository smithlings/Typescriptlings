type Status = "packed" | "sent" | "delivered" | "returned";

function statusOf(events: readonly { status: Status; at: number }[]): Status | undefined {
	return events.toSorted((a, b) => b.at - a.at)[0]?.status;
}

export { statusOf, type Status };
