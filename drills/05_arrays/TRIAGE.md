# Drill: arrays

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. The latest version

A small tool tells its users when there is something newer. `published` holds every version that has
come out so far, in no particular order. All of them have the form `1.4.2`. Every release raises the
middle number, and there have been about sixty.

```ts
function latest(published: readonly string[]): string | undefined {
	return published.toSorted().at(-1);
}
```

## 2. A voucher in the basket

A shop shows a confirmation when a customer uses a voucher. `recalculate` adds up the prices
again. It also sets `basket.voucher` to `null` if the sum is now below the minimum of the voucher,
which happens in about one of thirty baskets.

```ts
interface Basket {
	prices: number[];
	voucher: { code: string; minimumCents: number } | null;
}

function confirm(basket: Basket, recalculate: (basket: Basket) => number): string {
	if (basket.voucher === null) return "No voucher used";
	const cents = recalculate(basket);
	return `Voucher ${basket.voucher.code} used, new total ${cents} cents`;
}
```

## 3. Which years are in the cellar?

A wine merchant shows the years of the bottles that are in stock, the oldest first. The oldest
bottle is from 1947, and `year` is the year in which the grapes were picked.

```ts
interface Bottle {
	name: string;
	year: number;
}

function yearsInStock(bottles: readonly Bottle[]): number[] {
	return bottles
		.map((bottle) => bottle.year)
		.filter((year, i, all) => all.indexOf(year) === i)
		.toSorted();
}
```

## 4. The last ten songs

The website of a radio station shows the last ten songs, newest first. `history` is a function from
another file, and it returns the songs of the day in the order in which they were played. The same
process builds the page again for each visitor.

```ts
function lastTen(history: () => string[]): string[] {
	return history().reverse().slice(0, 10);
}
```

## 5. Is a seat missing in the row?

A theatre keeps its seating plan as lists of seat numbers. A row is correct if its numbers follow
one another without a gap, wherever they start. The plan is typed by hand, so the numbers can be
in any order. A row has up to 40 seats.

```ts
function isUnbroken(seats: readonly number[]): boolean {
	const sorted = seats.toSorted();
	return sorted.every((seat, i) => i === 0 || seat === sorted[i - 1]! + 1);
}
```

## 6. The same lottery ticket

In a lottery people pick six different numbers from 1 to 49, and the order does not count. The shop
warns a customer who is about to buy the same ticket twice. That happens about once an hour.

```ts
function isSameTicket(a: readonly number[], b: readonly number[]): boolean {
	return a.toSorted().join(" ") === b.toSorted().join(" ");
}
```

## 7. The highest bid

At a charity auction, guests write their bids in euros on paper slips, such as 12.30. Someone
types them in, in the order in which they came. The highest bid wins, and of two equal bids the
earlier one. That happens a few times every evening.

```ts
interface Bid {
	guest: string;
	euros: number;
}

function winner(bids: readonly Bid[]): string | undefined {
	let best: Bid | undefined;
	for (const bid of bids) {
		if (best === undefined || bid.euros > best.euros) best = bid;
	}
	return best?.guest;
}
```

## 8. Stickers for the flea market

A flea market prints a sheet with one sticker for each price between two limits. Both limits
belong on the sheet. The volunteers use it for small ranges, such as from 1.10 to 1.30 in steps
of 0.10.

```ts
function stickers(from: number, to: number, step: number): string[] {
	const sheet: string[] = [];
	for (let price = from; price <= to; price += step) {
		sheet.push(`${price.toFixed(2)} €`);
	}
	return sheet;
}
```

## 9. The screen at the door

A cheese dairy has a screen at the door of each room, with the last temperature that was measured
there. `degrees` holds the readings of one room since midnight, in whole degrees Celsius. Until the
first one arrives the list is empty, and the screen has to say so.

```ts
function screen(degrees: readonly number[]): string {
	const last = degrees.at(-1);
	return last ? `${last} °C` : "no reading yet";
}
```
