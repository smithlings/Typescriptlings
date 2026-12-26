# Drill: promises

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. The orders of a customer

Someone at the help desk of a furniture shop types in a customer number and sees the latest
orders. Both calls go to the same service and take about 200 ms. The page has a second to answer.
The service knows orders only by the id of the account, which is not the customer number.

```ts
interface Shop {
	account(customerNumber: string): Promise<{ id: string; name: string }>;
	orders(accountId: string): Promise<string[]>;
}

async function helpDesk(shop: Shop, customerNumber: string): Promise<string> {
	const account = await shop.account(customerNumber);
	const orders = await shop.orders(account.id);
	return `${account.name}: ${orders.length} orders`;
}
```

## 2. Orders to the kitchen

A restaurant sends its orders to the kitchen one at a time. `send` takes one or two seconds. Waiters
add orders at the end of `queue`, and an order for a child goes to the front with `unshift`. That
happens several times a day. Each order has to be cooked once.

```ts
interface Order {
	table: number;
	dish: string;
}

async function sendNext(queue: Order[], send: (order: Order) => Promise<void>): Promise<boolean> {
	if (queue[0] === undefined) return false;
	await send(queue[0]);
	console.log(`table ${queue[0].table}: ${queue[0].dish} is in the kitchen`);
	queue.shift();
	return true;
}
```

## 3. The start page of a ski resort

The start page shows the weather, the open lifts and the depth of the snow. The three come from
different services, and each takes about 600 ms to answer. The page must be ready within a second,
which is why the function uses `Promise.all`. If one of the services fails, an error page is what
the resort wants.

```ts
interface Resort {
	weather(): Promise<string>;
	lifts(): Promise<string[]>;
	snow(): Promise<number>;
}

async function startPage(resort: Resort): Promise<string> {
	const [weather, lifts, snow] = await Promise.all([await resort.weather(), await resort.lifts(), await resort.snow()]);
	return `${weather}, ${lifts.length} lifts open, ${snow} cm of snow`;
}
```

## 4. A walk through the warehouse

In a warehouse every place has a code such as `B03-12`: one capital letter for the hall, two
digits for the aisle and two for the shelf. The codes are printed on the shelves, and the scanner
accepts only this form. Whoever collects an order walks from A to Z and, within a hall, from low
numbers to high ones.

```ts
interface Item {
	place: string;
	pieces: number;
}

function route(items: readonly Item[]): string[] {
	return items.map((item) => `${item.place} x${item.pieces}`).toSorted();
}
```

## 5. Invoices overnight

A power company starts this at 2:00, once a month, for about 1,500 invoices. `render` takes four
seconds for each and could easily work on ten at once. The files may be written in any order. A
program of the printing house picks up the whole folder once, at a fixed time. Nothing else runs on
this machine.

```ts
interface Invoice {
	id: string;
}

async function writeAll(invoices: readonly Invoice[], render: (invoice: Invoice) => Promise<void>): Promise<void> {
	for (const invoice of invoices) {
		await render(invoice);
	}
}
```

## 6. A letter to the tenant

A housing association sends a letter to a flat and then tells the office who the contact person is.
A flat without one gets no letter. Contact persons change often, and one may change while a letter
is being printed. `fetchFlat` makes a request and builds a new object from each answer, and it keeps
nothing. `print` takes a few seconds.

```ts
interface Flat {
	address: string;
	contact: { name: string; phone: string } | null;
}

async function letter(id: string, fetchFlat: (id: string) => Promise<Flat>, print: (text: string) => Promise<void>): Promise<string> {
	const flat = await fetchFlat(id);
	if (flat.contact === null) return "no contact person";
	await print(`To the tenants of ${flat.address}`);
	return `sent, ask ${flat.contact.name} on ${flat.contact.phone}`;
}
```

## 7. Changing the tables

When a new version of a booking program starts, it brings its database up to date. Each step is
one change, such as "create the table rooms" or "add a column to rooms", and the list has them in
the order in which they were written. `run` sends one step to the database server over a
connection of its own. New installations run all 30 steps.

```ts
interface Step {
	name: string;
	sql: string;
}

async function migrate(steps: readonly Step[], run: (sql: string) => Promise<void>): Promise<string[]> {
	await Promise.all(steps.map((step) => run(step.sql)));
	return steps.map((step) => step.name);
}
```

## 8. Counting the visits

The website of a museum counts how often each picture is looked at. `count` is a function from another
file. It sends the visit to a statistics server, which is down for some minutes every week. A visitor
must not wait for it, and a visit that is not counted does not matter. One Node process serves all
visitors.

```ts
async function picturePage(id: string, load: (id: string) => Promise<string>, count: (id: string) => Promise<void>): Promise<string> {
	const page = await load(id);
	void count(id);
	return page;
}
```
