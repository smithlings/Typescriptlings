# How your code runs

This guide is for you if you have finished 12_promises and 13_async_control and wonder why it all
works the way it does. Each question stands alone, so read one at a time. It comes with a small
program and an answer. Write down what the program prints before you open the answer. To run one,
save it as a `.ts` file and start it with `node order.ts`.

TypeScript runs in more than one place. The first part holds in Node, in a browser and in Bun. The
second part says where they differ. The course needs only Node, and so do you. Programs that import
something from `node:` run in Node and Bun, but what they show is true in a browser as well.

Each answer keeps two things apart. **Guaranteed** is what a specification promises. You can build
on it. **Today** is what the programs did when we ran them, or what the documentation of one of them
says. It may change with the next version. We used Node 26.15, Bun 1.5.0 and Chromium 159 on Linux,
in December 2026. Other browsers and systems were not tried.

## What is the same everywhere

### What runs next?

```ts
// order.ts
setTimeout(() => console.log("timer"), 0);

async function load(): Promise<void> {
	console.log("load begins");
	await null; // nothing to wait for
	console.log("load goes on");
}

load();
Promise.resolve().then(() => console.log("then"));
console.log("last line");
```

<details><summary>Answer</summary>

```text
load begins
last line
load goes on
then
timer
```

`load()` is an ordinary call, so its first line runs at once. An async function runs like any other
until its first `await`. There it pauses, even when there is nothing to wait for, and the caller
goes on. What is left of it waits in a queue, together with the callback of `then`. This is the
queue of microtasks. The timer waits in another one. When the program has reached its last line, all
microtasks run, and only then the timer.

So `setTimeout(f, 0)` does not mean "next". And an `await` does not always let a timer or a request
have its turn: when the value is there already, the function goes on from the microtask queue,
before all of them.

</details>

- Guaranteed by the language: one piece of code runs at a time, and it runs to its end before the
  next one starts. Callbacks of promises run in the order in which they were queued.
- Not guaranteed by the language: that they run before timers. The HTML standard demands it of
  browsers, Node describes it in its documentation, and in Bun we saw the same.
- Practise: 13_async_control/08_starved_event_loop, later 28_instinct/01_predict_event_loop.
- Read: MDN,
  [Run-to-completion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model#run-to-completion).
  The rule itself is in ECMAScript, [Jobs](https://tc39.es/ecma262/#sec-jobs).

### There is only one thread. How can two calls get in each other's way?

```ts
// seats.ts
let seats = 1;
const pay = async (): Promise<void> => {};

async function book(guest: string): Promise<void> {
	if (seats === 0) return console.log(`${guest}: sold out`);
	await pay();
	seats--;
	console.log(`${guest}: booked, ${seats} left`);
}

book("Ada");
book("Ben");
```

<details><summary>Answer</summary>

```text
Ada: booked, 0 left
Ben: booked, -1 left
```

Nobody can interrupt a line of your code. But an `await` is a gap: the function stands still, and
any other code may run until it goes on. Ben's call checks `seats` while Ada's call is in the gap.
What you knew before an `await` may be wrong after it. This is called a race condition.

Move `seats--` above the `await`, and Ben reads "sold out". The check and the change are then one
piece, and nothing can come between them. No lock is needed. The same reason makes `next++` safe
when several loops take from one list.

This helps only inside one process. When the seats are in a database, reading and writing them are
two requests with a gap in between, and the database has to join them.

</details>

- Guaranteed: between two awaits, no other code of the same thread runs.
- Practise: go back to 13_async_control/03_bounded_concurrency and find the two steps that must stay
  together. Later 19_databases/08_lost_updates has the same problem in a database.

### What stands still while I compute?

Open [page.html](how-your-code-runs/page.html) in a browser: download it or find it in your copy of
the course, then double-click it. A box moves, and there is a field to type in. Three buttons do the
same work in three ways. Before you press each one, say what the box will do.

<details><summary>Answer</summary>

- In one go: everything stops. The box, the field and the buttons need the thread that is computing.
  The function is `async`, and that changes nothing, because it never waits.
- In pieces: the box moves again, perhaps not quite smoothly. After about 10 ms of work the page
  gets a turn. The work itself takes longer.
- In a worker: the box moves as if nothing happened, and the work takes about as long as in one go.

On a server, it is not a box that stops. No request is read, no timer fires and no signal aborts,
for any visitor.

</details>

- Guaranteed: while a piece of code runs, no other one runs on its thread. The rule that keeps your
  code safe between two awaits is the same one that freezes the page.
- Practise: 13_async_control/08_starved_event_loop does the work in pieces,
  13_async_control/14_staged_flood_map in a worker.
- Read: Node,
  [Don't block the event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop), which holds for
  the other two as well.

### When does a worker help, and what does it cost?

A worker is a second thread with an event loop and variables of its own. It helps when your own code
computes for a long time and somebody else is waiting. It does not make that code faster: one job
takes as long as before, and the start is extra. You gain time only if you can cut the job into
parts, for several workers on several processor cores. For waiting, a worker is no help at all. A
thousand requests can wait on one thread.

What goes to a worker is copied, unless you say otherwise. You can see that without a worker,
because `structuredClone` makes the same copy:

```ts
// copy.ts
const photo = new Uint8Array(4);

const copy = structuredClone(photo);
copy[0] = 9;
console.log(photo.length, photo[0]);

const moved = structuredClone(photo, { transfer: [photo.buffer] });
console.log(photo.length, moved.length);

const file = new Uint8Array(100);
const page = file.subarray(0, 10); // a window on the first ten bytes of the file
console.log(page.length, structuredClone(page).buffer.byteLength);
```

<details><summary>Answer</summary>

```text
4 0
0 4
10 100
```

- Line 1: the copy has memory of its own, so the 9 is only there.
- Line 2: `transfer` moves the memory and copies nothing. Two threads must not use the same memory
  by accident, so the sender loses it. Its array is empty now.
- Line 3 surprises most people. `page` is only a window, and what gets copied is all the memory
  behind it. If you transferred `page.buffer`, the whole file would be gone. `file.slice(0, 10)`
  makes a small array with its own memory. Be careful with a `Buffer` in Node: small ones often
  share memory with others.

Functions cannot be copied, and an object of a class arrives as a plain object without its methods.
A worker cannot call you, and you cannot call it. You send each other data.

The price on one old laptop (4 cores, busy with other work, Node 26.15): about 45 ms to start an
empty worker and see it end, about 165 ms to copy 100 MB, about 3 ms to move them. Both sides work
on the copy: the sender packs it, and stands still meanwhile, and the worker unpacks it. So a job of
5 ms is better done where you are, and a server that needs workers all the time keeps a few of them
ready.

</details>

- Guaranteed by the HTML standard, which Node follows here: what is copied, what moves, and that the
  sender loses what has moved.
- Today: the times. Measure your own.
- Watch the end: a worker can fail, or stop without an answer. Listen for "message", "error" and
  "exit", and stop a worker that nobody needs any more.
- Practise: 13_async_control/14_staged_flood_map.
- Read: Node, [worker_threads](https://nodejs.org/api/worker_threads.html), above all
  `port.postMessage`.

### Can two threads use the same memory?

Yes, with a `SharedArrayBuffer`. This file starts itself twice as a worker. Both workers add 1 to
the same two numbers, a million times each:

```ts
// count.ts
import { once } from "node:events";
import { isMainThread, Worker, workerData } from "node:worker_threads";

if (isMainThread) {
	const counts = new Int32Array(new SharedArrayBuffer(8)); // two whole numbers
	const workers = [1, 2].map(() => new Worker(new URL(import.meta.url), { workerData: counts })); // this file again
	await Promise.all(workers.map((worker) => once(worker, "exit")));
	console.log("plain:  ", counts[0]);
	console.log("Atomics:", counts[1]);
} else {
	const counts: Int32Array = workerData;
	for (let i = 0; i < 1_000_000; i++) {
		counts[0]!++;
		Atomics.add(counts, 1, 1);
	}
}
```

<details><summary>Answer</summary>

The second number is 2000000 every time. The first one is different in each run: 1976716, 1893860,
1993081. Now and then it is 2000000 as well.

`counts[0]++` is three steps: read, add, write. The other worker can write between the first and the
third, and then its addition is lost. Up to here this guide could say that nothing comes between two
lines of your code. With shared memory that is no longer true. `Atomics.add` does the three steps as
one.

A run that ends with 2000000 proves nothing. In Bun 1.4.3 most of our runs ended with it, and in
1.5.0 none of eight did. The program was the same.

</details>

- Guaranteed: the results of `Atomics` add up, and all threads see these operations in one common
  order. For plain reads and writes that meet in the same place there is no order that you could
  rely on. These rules are called the memory model.
- Everything else in JavaScript belongs to one thread, so the memory model says nothing new about
  ordinary objects. The specification itself advises to write programs in which such meetings are
  impossible. For nearly every program the way to do that is not to share memory: send messages, and
  move what is too big to copy.
- The course has no exercise on this.
- Read: MDN,
  [Atomics](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics),
  then the first note in ECMAScript,
  [Shared Memory Guidelines](https://tc39.es/ecma262/#sec-shared-memory-guidelines).

### What stays in memory, and who holds it?

Two visitors have opened a page with a big picture, and both have left. Only Ben's page took its
listener off.

```ts
// held.ts
import { EventEmitter } from "node:events";
import { setImmediate } from "node:timers/promises";

const sales = new EventEmitter(); // lives as long as the server
const pages: WeakRef<{ name: string }>[] = []; // a WeakRef does not keep its object in memory

function visit(name: string, tidy: boolean): void {
	const page = { name, picture: new Uint8Array(50_000_000) };
	const onSale = (): void => console.log(page.name);
	sales.on("sale", onSale);
	if (tidy) sales.off("sale", onSale);
	pages.push(new WeakRef(page));
}

visit("Ada", false);
visit("Ben", true);
await setImmediate();
globalThis.gc?.(); // clears the memory now, if node was started with --expose-gc
console.log(pages.map((page) => page.deref()?.name ?? "gone"));
```

Start it once with `node --expose-gc held.ts` and once with `node held.ts`.

<details><summary>Answer</summary>

With `--expose-gc` it prints `[ 'Ada', 'gone' ]`, and without it `[ 'Ada', 'Ben' ]`.

The garbage collector may remove an object when no path leads to it any more, starting from what the
program can still reach. To Ada's page there is a path: `sales` holds the listener, and the listener
uses `page`. So the page stays, with its 50 MB, although nobody will look at it again. To Ben's page
there is none.

The second run shows that "may" is meant. Ben's page could go, but nobody has cleared up yet. So
memory that grows for a while is no proof of a leak. Memory that still grows after hours, with the
same number of visitors, is a reason to search. Ask which thing lives longest, and what it holds: a
list of listeners, a `Map`, a timer, a signal that never aborts.

</details>

- Guaranteed: what your code can still reach stays. When the rest is removed, or whether it is, the
  specification leaves open.
- Practise: 13_async_control/09_listener_leak.
- Read: MDN,
  [Garbage collection](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management#garbage_collection).

## Node

### Is it all one thread, then?

Your JavaScript is, unless you start a worker. Reading a file or computing the hash of a password
happens elsewhere. (A server keeps the hash of a password and not the password. It is slow to
compute, so that nobody can try out millions.) This program starts four hashes that each take a
second or so, then a file, then a connection:

```ts
// pool.ts
import { pbkdf2 } from "node:crypto";
import { readFile } from "node:fs";
import { connect, createServer } from "node:net";

let hashes = 0;
for (let i = 0; i < 4; i++) {
	pbkdf2("a password", "salt", 1_000_000, 64, "sha512", () => {
		if (++hashes === 1) console.log("first password");
	});
}
readFile(import.meta.filename, () => console.log("file"));

const server = createServer((socket) => socket.end("hello"));
server.listen(0, "127.0.0.1", () => {
	const { port } = server.address() as { port: number };
	connect(port, "127.0.0.1").on("data", () => {
		console.log("network");
		server.close();
	});
});
console.log("last line");
```

<details><summary>Answer</summary>

```text
last line
network
first password
file
```

A tiny file has to wait for a password. Node hands both to the same few helper threads, the thread
pool. It has four, and all of them are busy with passwords. The network does not use the pool. There
the operating system watches all connections at once and tells Node which one has something new, so
thousands of them can wait without a thread.

If a server that checks many passwords gets slow at reading files, this is why. The variable
`UV_THREADPOOL_SIZE`, set before the start, changes the number: with 8, the file came first here.
More threads than processor cores do not compute faster, though. Looking up the address of a host by
its name often uses the pool as well (`dns.lookup`).

</details>

- Today, says the documentation of Node 26 and of libuv, the library with the loop: the pool has
  four threads and does the asynchronous work of `fs`, `zlib`, parts of `crypto`, and `dns.lookup`.
  All workers of a process share it.
- Read: Node, [`UV_THREADPOOL_SIZE`](https://nodejs.org/api/cli.html#uv_threadpool_sizesize).

### `setTimeout(f, 0)` or `setImmediate(f)`, which one is first?

Nobody knows, if you call both from your main file. In 25 runs here, the timer came first 8 times.
Inside the callback of `readFile`, the order is fixed: `setImmediate` first. The documentation says
so, and it was so in all 15 runs. If your program needs an order, do not get it from two timers. Do
the second thing at the end of the first.

`setImmediate` means "after this round of the loop". That is why it lets waiting requests have their
turn, and why 13_async_control/08_starved_event_loop needs it.

- Read: Node,
  [The Node.js event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick). It has the
  phases of the loop, which you need only when you work on something close to it.

## The browser

- It also has to draw. The page is drawn between two pieces of your code, on the same thread. If you
  write "please wait" into the page and then compute for two seconds, the text appears after the two
  seconds. Awaiting promises that are already fulfilled does not help either: in a trial of 300 ms
  no picture was drawn. A timer does help. `requestAnimationFrame(f)` calls `f` before the next
  picture, and is the place for things that move.
- Timers have a lower limit. `setImmediate` does not exist there. When timers start each other with
  0 ms, the HTML standard demands 4 ms between them after the first few. That is why page.html works
  for about 10 ms before each pause: with a pause after every thousand numbers it would mostly wait.
- An error that nobody handles does not end anything. A rejected promise without a `catch` ends a
  Node or Bun process. A page writes it to the console and goes on, perhaps half broken.
- It protects its user from your code. There are no files and no `process`. With `fetch` a page may
  read answers from its own server, and from another one only if that server allows it. This is
  called CORS. The same `fetch` in Node or Bun reads any answer, so a test there does not show the
  problem.
- A page from the disk may do even less. Chromium refused to load a worker or a module from a second
  file for a page that was opened with a double click. So page.html has everything in one file, and
  builds its worker from a text. In a real project the files come from a web server, also on your
  own machine.
- `SharedArrayBuffer` is missing unless the server sends two special headers.

Practise: 24_architecture/16_same_code_in_the_page has code that works in Node and has to work in the
browser too. It needs neither a browser nor Bun.

Read: MDN,
[Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) and
[CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS). The order of tasks,
microtasks and drawing is in the HTML standard,
[Event loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model).

## Bun

Bun does the same job as Node: it runs JavaScript and TypeScript outside a browser. It is another
program, built on the engine of Safari instead of the one of Chrome. It brings its own test runner,
type checker, package manager and bundler, and it also has most of Node's modules.

All programs in this guide run in Bun without a change. So do the tests of chapters 12 and 13 with
`bun test`, except one file. That one fails because `Error.isError(new DOMException("late"))` is
`false` in Bun and `true` in Node. The differences that we met were like this one: small, and in
places where you do not expect any. What else you would notice:

- An `enum` runs in Bun. Node refuses it, because it only removes types. Neither of them checks your
  types when it runs a file. That is a command of its own: `tsc`, or `bun check`.
- `pool.ts` prints another order: the file did not wait for the passwords. Four threads in one pool
  is how Node does it.
- `setImmediate` came before the timer in all 25 runs. That is no promise either.
- `Worker` is there without an import, as in a browser, and so is `node:worker_threads`. Bun's
  documentation still calls its workers experimental.

Node is what this course needs. If you compare the two for something of your own, these are
questions that you can answer yourself:

- Does it have what you use? Bun keeps a list of the parts of Node that it lacks, linked below.
- Do your tests pass on it, and do your packages work? Run them on both.
- How long does a version get repairs? Node publishes that in its
  [list of releases](https://nodejs.org/en/about/previous-releases).

Read: Bun's list of [what it has of Node](https://bun.com/docs/runtime/nodejs-compat), before you
move a project, and its page on [workers](https://bun.com/docs/runtime/workers).

## What is missing here

`process.nextTick`, the phases of the loop, streams, several processes (`node:cluster`),
`Atomics.wait`, and how the garbage collector works inside. You can write good programs for a long
time without them. The sources above lead to all of them.
