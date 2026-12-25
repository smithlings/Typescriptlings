# Triage: the tests of a pharmacy

Nine pieces from the tests of a pharmacy's stock program. They run with `node --test` on Node 26, and
they are all green today. The text above each one says what the code under test promises and what
the test is for. For each one decide:

- **fine**: it does its job,
- **broken**: it stays green when it should turn red, or turns red when nothing is wrong,
- **depends**: a fact that is not given here decides it. Name that fact.

Judge the test, not the code under it. Some of these are fine, and some of the fine ones look wrong.
Give yourself about a minute each and do not run anything. Write the verdict, then why, then
how sure you are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the
runner explains that case before you go on to the next.

## 1. The order list

`toOrder(stock)` gives every medicine that has fewer pieces than its minimum. The evening order
is made from that list. The test has to turn red when a medicine is missing from it.

```ts
test("medicines below their minimum are ordered", () => {
	const stock = [
		{ medicine: "Ibuprofen 400", pieces: 12, minimum: 40 },
		{ medicine: "Salbutamol spray", pieces: 9, minimum: 5 },
		{ medicine: "Insulin pens", pieces: 0, minimum: 10 },
	];
	for (const line of toOrder(stock)) {
		assert.ok(line.pieces < line.minimum, `${line.medicine} is not needed`);
	}
});
```

Verdict: broken
Why: an empty list runs no assertion, so a missing medicine is never noticed
Sure: 90%

## 2. The last day

A pack may be sold up to and including the day that is printed on it. `sellable` gets the packs and a
clock, and asks nothing else for the date. The test was written in March 2026, nobody has
touched it since, and it runs on every change.

```ts
test("a pack can be sold until the day printed on it", () => {
	const count = (today: string) => {
		const packs = [{ id: "p1", until: "2026-03-31" }];
		return sellable(packs, () => Temporal.PlainDate.from(today)).length;
	};
	assert.equal(count("2026-03-31"), 1);
	assert.equal(count("2026-04-01"), 0);
});
```

Verdict: fine
Why: the clock comes from the test, so the old dates are as good as on the first day
Sure: 85%

## 3. The page for the shelf

`t.assert.snapshot(value)` compares a value with the copy that an earlier run saved in a file, and
fails when they differ. A run with the option `--test-update-snapshots` does not compare. It saves
the new value instead. The page holds nothing that changes from run to run. On the build
server `npm test` has to turn red when a change to the program changes this page. The
`package.json` is not shown here.

```ts
test("the page for one shelf", (t) => {
	const page = shelfPage("B3", [
		{ medicine: "Ibuprofen 400", pieces: 12 },
		{ medicine: "Salbutamol spray", pieces: 9 },
	]);
	t.assert.snapshot(page);
});
```

Verdict: depends
Why: whether `npm test` runs with --test-update-snapshots
Sure: 80%

## 4. Kept for Mrs Demir

A pack can be kept for a customer. The test has to turn red when `reserve` forgets to save that.

```ts
interface Desk {
	reserve(pack: string, customer: string): Promise<void>;
	isReserved(pack: string): Promise<boolean>;
}

test("a pack that is kept for a customer is reserved", async () => {
	const desk: Desk = openDesk();
	await desk.reserve("p7", "Mrs Demir");
	assert.ok(desk.isReserved("p7"), "the pack is free for everybody");
});
```

Verdict: broken
Why: isReserved gives a promise, and a promise is always truthy
Sure: 90%

## 5. A delivery

`receive(shelf, delivery)` gives the shelf as it is after a delivery. The amounts are in cents. All six values
below have to be right each time, and the test has to turn red when one of them is not.

```ts
test("a delivery is on the shelf afterwards", () => {
	const shelf = { medicine: "Ibuprofen 400", pieces: 12, cents: 36_00, batches: ["K12"], until: "2027-02-28", deliveries: 3 };
	const after = receive(shelf, { pieces: 40, cents: 124_00, batch: "L77", until: "2027-11-30" });
	assert.equal(after.medicine, "Ibuprofen 400");
	assert.equal(after.pieces, 52);
	assert.equal(after.cents, 160_00);
	assert.deepEqual(after.batches, ["K12", "L77"]);
	assert.equal(after.until, "2027-02-28", "the pack that runs out first counts");
	assert.equal(after.deliveries, 4);
});
```

Verdict: fine
Why: one event with one result, and each value was worked out by hand
Sure: 80%

## 6. The answer of the wholesaler

The wholesaler's service answers with JSON such as `{"medicine": "Ibuprofen 400", "pieces": "40"}`, and all numbers in
it are texts. `stockAfter(pieces, id, wholesaler)` adds what a delivery brings to the pieces on the shelf. The test
has to turn red when that sum is wrong for a real delivery.

```ts
interface Delivery {
	medicine: string;
	pieces: number;
}

const wholesaler = {
	delivery: async (_id: string): Promise<Delivery> => ({ medicine: "Ibuprofen 400", pieces: 40 }),
};

test("a delivery is added to the shelf", async () => {
	assert.equal(await stockAfter(12, "d-901", wholesaler), 52);
});
```

Verdict: broken
Why: the fake sends a number, the real service sends a text, and 12 + "40" is "1240"
Sure: 85%

## 7. Packs that run out

`runningOut(packs, today)` gives the packs whose last day is within the next 30 days, counted from today. It
promises which packs, without the ones that have run out already, and says that they come in any order. The test has to turn red when a pack is missing or
too many are there.

```ts
test("the packs of the next 30 days are found", () => {
	const packs = [
		{ id: "p1", until: "2026-04-01" },
		{ id: "p2", until: "2026-03-31" },
		{ id: "p3", until: "2026-03-01" },
		{ id: "p4", until: "2026-02-28" },
	];
	const found = runningOut(packs, "2026-03-01").map((pack) => pack.id);
	assert.deepEqual(found.toSorted(), ["p2", "p3"]);
});
```

Verdict: fine
Why: the order is not promised, and sorting takes only the order out of the comparison
Sure: 85%

## 8. A moment for the sale

`sell(store, pack)` returns at once, so that the till can go on, and saves the sale after that. The test has to turn
red when a sale is not saved, and only then. It runs on a build server that often has much to do. `testStore`
comes from another file.

```ts
test("a sale is saved", async () => {
	const store = testStore();
	sell(store, "p3");
	await new Promise((resolve) => setTimeout(resolve, 5));
	assert.deepEqual(await store.sales(), ["p3"]);
});
```

Verdict: depends
Why: whether the store of the test answers from memory or needs real time
Sure: 75%

## 9. Forty in, three out

The team often runs only the test that somebody is working on, by its name. A test has to give the same answer then as in a
run of the whole file.

```ts
const shelf = new Shelf();

test("a delivery raises the number of pieces", () => {
	shelf.receive("Ibuprofen 400", 40);
	assert.equal(shelf.pieces("Ibuprofen 400"), 40);
});

test("a sale lowers the number of pieces", () => {
	shelf.sell("Ibuprofen 400", 3);
	assert.equal(shelf.pieces("Ibuprofen 400"), 37);
});
```

Verdict: broken
Why: the second test needs the 40 pieces of the first one
Sure: 90%

## Next time
