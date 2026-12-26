# Key

## a

cost: 5 minutes
Visits doubled on the evening of the report, twelve days ago, and have stayed level since: between
8,000 and 8,600 a day, Mondays and Sundays alike. There are never more than 70 open connections.

The processor is at 5% on Monday and at 90% on Sunday evening. Memory stands at 180 MB on
Monday at 6:00 and climbs from then on, slowly at night and faster by day, and never falls. It
passed 900 MB this morning. Last Sunday it reached 1.7 GB at 20:10, dropped to nothing, and
began again at 180 MB.

## b

cost: 4 days and 90 euros
The weekend goes well. The larger server is quick on Saturday and a little slow on Sunday
evening, and nobody complains. You have paid for some days, and you know as much about the cause
as before.

## c

cost: an hour and a half
The snapshots count the objects of each kind. Three of the numbers:

    object            at 10:00   at 11:00
    Picture                640        640
    ServerResponse      26,410     26,912
    (closure) onBid     26,402     26,904

Nearly every `ServerResponse` is held by an `onBid`, and every `onBid` by the list of listeners
of one `EventEmitter` with the name `bids`.

## d

cost: 3 days
The query for a lot takes 2 ms today and 2 ms on Saturday morning. On Saturday evening some
queries seem to take 300 ms, and they are different ones each time.

## e

cost: 2 days
You write down seven places that could have to do with it: a query without an index, the
store for the pictures, the page that follows a sale, two loops in the search, a timer, and
a log that keeps its lines in a list. Each of them could be the one, and you cannot say
which.

## cause 1

verdict: wrong
Too many visitors at once make a site slow while they are there, and it recovers when they
leave. This one gets worse from day to day and is well again after a restart, which sends
nobody away for long. So ask when the visits rose and when the trouble rises: do the two
follow each other through the week?

## cause 2

verdict: wrong
A longer table does make a query slower, if no index helps. But the bids are in the database,
and starting the website again does not make the table any shorter. Ask what
is different on Monday at 6:01 from Monday at 5:59, and where that thing is kept. Would a slow
query be quick again after a restart?

## cause 3

verdict: wrong
A store that never throws anything out does grow, and a restart empties it, so this fits the
message well. It has a natural end, though: when each picture has been looked at once, nothing new comes
in. Ask what the memory is full of.

## cause 4

verdict: right
The page that follows a sale keeps a connection open, with a listener on the server:

    app.get("/sales/live", (req, res) => {
      res.writeHead(200, { "content-type": "text/event-stream" });
      const onBid = (bid: Bid) => res.write(`data: ${JSON.stringify(bid)}\n\n`);
      bids.on("bid", onBid);
    });

Nothing takes it away when the visitor leaves. `bids` lives as long as the server, so it keeps every
`onBid`, and each `onBid` keeps its response. By Sunday every bid is written to tens of thousands
of closed connections, and the process spends its time looking for memory to free.

The repair is one line: `res.on("close", () => bids.off("bid", onBid))`. The report did play a part.
Twice as many visits leave twice as much behind, so the server no longer lasts until Monday.
More memory only moves the day.

## order

moves: a, c
cue: leftover-listener
The message has an explanation in it already, and an offer to pay for it. Before you take either, ask
for the numbers that exist. Five minutes with the graphs show visits that stay level and memory
that does not, so it is not the crowd, and it is something inside the process, not in the
table. Two causes are left, pictures and visits, and both would fill the memory.

The snapshots tell them apart, because they show what is there and who holds it: 26,912 responses with at
most 70 connections open. On a quiet morning a pause of some seconds is a fair price. With
the graphs flat and the site slow all the same, check d would have been next.
