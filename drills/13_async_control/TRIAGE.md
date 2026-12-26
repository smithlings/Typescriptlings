# Drill: async control

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. Checksums for the archive

A newspaper moves its photo archive to a new disk and wants a checksum of each picture first. The
folder holds 40,000 pictures of about 8 MB. The script runs at night on a machine with 16 GB of
memory, where nothing else is going on, and it may take until the morning. `read` loads one whole
file.

```ts
type Read = (path: string) => Promise<Uint8Array>;

async function checksums(paths: readonly string[], read: Read): Promise<Map<string, string>> {
	const entries = await Promise.all(
		paths.map(async (path) => {
			const picture = await read(path);
			return [path, createHash("sha256").update(picture).digest("hex")] as const;
		}),
	);
	return new Map(entries);
}
```

## 2. The same news for everyone

A town's website shows the headlines of the local paper. `load` fetches them in half a second and
only reads. The paper allows a few hundred requests an hour. After a start, several visitors often
arrive before the first answer is there. The headlines may be up to an hour old, and the process is
restarted every hour.

```ts
function headlines(load: () => Promise<readonly string[]>): () => Promise<readonly string[]> {
	let kept: readonly string[] | undefined;
	return async () => {
		if (kept === undefined) {
			kept = await load();
		}
		return kept;
	};
}
```

## 3. The menu of the week

A canteen shows the menu for the whole week on one page. The kitchen's service returns the menu of
one day. Each client may have ten requests open at once. All clients together send about 2,000 a
day. The page is kept for an hour, so this never runs twice at the same time. If a day fails, the
page shows an error.

```ts
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

type Day = (typeof DAYS)[number];

async function weekMenu(load: (day: Day) => Promise<string>): Promise<string[]> {
	const dishes = await Promise.all(DAYS.map((day) => load(day)));
	return DAYS.map((day, i) => `${day}: ${dishes[i]}`);
}
```

## 4. Small pictures

This function makes a small grey version of a product photo, which takes about 900 ms. The
repository of the shop holds two programs. One is the website, a single process whose pages must
be there within half a second. The other goes through the new photos at night, one after the
other, and serves nobody.

```ts
interface Picture {
	width: number;
	height: number;
	grey: Uint8Array;
}

function shrink(photo: Picture, factor: number): Picture {
	const width = Math.floor(photo.width / factor);
	const height = Math.floor(photo.height / factor);
	const grey = new Uint8Array(width * height);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			grey[y * width + x] = photo.grey[y * factor * photo.width + x * factor]!;
		}
	}
	return { width, height, grey };
}
```

## 5. Taking a breath

An online museum recalculates the similarity of all its pictures when an editor asks for it, a few
times a day. That takes 20 seconds of calculation in the process that also serves the visitors.
Visitors are meant to get their turn after every hundredth picture.

```ts
async function rateAll(pictures: readonly string[], rate: (picture: string) => number): Promise<number[]> {
	const ratings: number[] = [];
	for (const [i, picture] of pictures.entries()) {
		ratings.push(rate(picture));
		if (i % 100 === 99) await Promise.resolve();
	}
	return ratings;
}
```

## 6. Counting a discussion

A forum shows how many comments a discussion has. Each comment knows the ids of the direct answers
to it, usually fewer than five. The longest discussions have 8,000 comments, and in those, hundreds
of comments are on the same level. The comments come from a service that allows 100 open requests
and refuses more.

```ts
interface Comment {
	text: string;
	answers: string[];
}

async function count(id: string, load: (id: string) => Promise<Comment>): Promise<number> {
	const comment = await load(id);
	const below = await Promise.all(comment.answers.map((answer) => count(answer, load)));
	return below.reduce((sum, n) => sum + n, 1);
}
```

## 7. A page about a house

An estate agent shows a house with its photos and the schools nearby. Each of the two calls takes
about 700 ms, and the page must be ready within a second. When a service fails, which happens on
most days, `load` resolves to an empty list. It never rejects.

```ts
type Load = (kind: "photos" | "schools", house: string) => Promise<string[]>;

async function housePage(load: Load, house: string): Promise<string> {
	const photosLoading = load("photos", house);
	const schoolsLoading = load("schools", house);
	const photos = await photosLoading;
	const schools = await schoolsLoading;
	return `${photos.length} photos, schools nearby: ${schools.join(", ") || "none found"}`;
}
```

## 8. A shared shopping list

A family edits one shopping list on several phones. Two of them add something in the same second
several times a week, and nothing may get lost. When `save` rejects, the app loads the list again
and repeats the change. `version` is a number that comes with the list. The `save` function is from
another team.

```ts
interface List {
	id: string;
	version: number;
	items: string[];
}

interface Lists {
	load(id: string): Promise<List>;
	save(list: List): Promise<void>;
}

async function addItem(lists: Lists, id: string, item: string): Promise<void> {
	const list = await lists.load(id);
	await lists.save({ ...list, items: [...list.items, item] });
}
```
