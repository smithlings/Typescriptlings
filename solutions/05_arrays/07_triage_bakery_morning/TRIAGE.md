# Triage: the bakery

Nine pieces of code from the software of a village bakery. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. The list by the oven

The shop is open from 6:30 to 18:00, and the till writes the times exactly like that.
The list by the oven starts with the earliest pick-up. Orders for the same time may
come in any order.

```ts
interface Order {
	name: string;
	pickUp: string;
}

function ovenList(orders: readonly Order[]): string[] {
	return orders.map((order) => `${order.pickUp} ${order.name}`).toSorted();
}
```

Verdict: broken
Why: as text, 10:15 comes before 6:30
Sure: 90%

## 2. The screen above the counter

`queue` holds the tickets that are still waiting, in order, and each ticket is in it
once. The screen asks only about tickets that are in the queue, and tells each customer
how many people are ahead.

```ts
function onScreen(queue: readonly string[], ticket: string): string {
	const ahead = queue.indexOf(ticket);
	return ahead ? `${ahead} before you` : "Your turn";
}
```

Verdict: fine
Why: 0 is the only falsy result here, and it means that nobody is ahead
Sure: 90%

## 3. Who hears about the special

Some days have a special bread, made from one grain. Everybody on the mailing list hears
about it, except the customers who avoid that grain. On a day without a special nobody
gets a mail. (`x!` tells the compiler that x is not null or undefined, without a check.)

```ts
interface Day {
	special: { name: string; grain: string } | null;
}

interface Customer {
	email: string;
	avoids: string[];
}

function toMail(day: Day, customers: readonly Customer[]): string[] {
	if (day.special === null) return [];
	return customers.filter((c) => !c.avoids.includes(day.special!.grain)).map((c) => c.email);
}
```

Verdict: fine
Why: filter runs its callback right away, so special cannot change after the check
Sure: 90%

## 4. The plan for the week

`weekday` is a whole number from 0 for Monday to 6 for Sunday. The plan has one list for
each day, and a day without orders gets an empty one.

```ts
interface Order {
	bread: string;
	weekday: number;
}

function weekPlan(orders: readonly Order[]): Order[][] {
	const days = new Array<Order[]>(7).fill([]);
	for (const order of orders) {
		days[order.weekday]?.push(order);
	}
	return days;
}
```

Verdict: broken
Why: fill puts the same array into all seven days
Sure: 90%

## 5. Dough for an order

Customers order up to four weeks ahead, and only breads that are on the list that day. On
the morning of the pick-up this works out the dough, with the list as it is then. The office
decides when a bread may leave the list. Ids are never used twice.

```ts
interface Bread {
	id: number;
	name: string;
	grams: number;
}

interface Order {
	breadId: number;
	count: number;
}

function gramsOfDough(order: Order, breads: readonly Bread[]): number {
	return breads.find((bread) => bread.id === order.breadId)!.grams * order.count;
}
```

Verdict: depends
Why: whether a bread can leave the list while there are still orders for it
Sure: 90%

## 6. Labels for the bags

Every bag gets a label with the bread and the name of the shop.

```ts
const printer = {
	shop: "Lenz Bakery",
	label(bread: string): string {
		return `${bread}, ${this.shop}`;
	},
};

function labels(breads: readonly string[]): string[] {
	return breads.map(printer.label);
}
```

Verdict: broken
Why: map calls label without the printer, so this is undefined
Sure: 90%

## 7. The three best sellers

`sales` is in the order of the shelf. The report prints the three breads that sold best,
and below them all of `sales`, still in the order of the shelf. Breads that nobody
bought are never among the three.

```ts
interface Sale {
	bread: string;
	count: number;
}

function bestSellers(sales: readonly Sale[]): Sale[] {
	return sales
		.filter((sale) => sale.count > 0)
		.sort((a, b) => b.count - a.count)
		.slice(0, 3);
}
```

Verdict: fine
Why: filter has made a new array, so sort changes nothing that others hold
Sure: 90%

## 8. Words on a cake

The icing printer writes up to 20 characters on a cake, counted the way a person counts
them. Customers type the text on their phones. The form shows what will fit, and
anything after that is cut off.

```ts
function onTheCake(text: string): string {
	return text.trim().slice(0, 20);
}
```

Verdict: broken
Why: slice counts UTF-16 units, so an emoji takes two or more places or is cut in half
Sure: 90%

## 9. Flour for the month

The scale weighs each sack in kilos with one decimal, such as 12.3. A bakery uses a few
hundred sacks a month at most. The slip hangs on the wall, and nobody calculates with it.

```ts
function flourSlip(sacks: readonly number[]): string {
	const kilos = sacks.reduce((sum, sack) => sum + sack, 0);
	return `${kilos.toFixed(1)} kg of flour`;
}
```

Verdict: fine
Why: the tiny error of the sum disappears when it is shown with one decimal
Sure: 90%

## Next time
