# Beyond REST: other ways for programs to talk

Up to here, a client sent a request to an address and got JSON back. People call
that REST, and for most programs it is the right choice. This chapter is a first
look at three other ways, and at the question when they are worth their price. Eleven
small exercises do not teach you GraphQL or gRPC. They show the idea, and a few
mistakes that are easy to make.

It has four parts. Each can be done without the others, except that 10 needs 01
and 11 needs 05:

| Exercises | Part                                                            |
| --------- | --------------------------------------------------------------- |
| 01 to 04  | GraphQL: the client writes down which fields it wants           |
| 05 to 07  | gRPC: the client calls a method, and a contract gives the types |
| 08        | Server-sent events: the server sends news to a browser          |
| 09, 10    | Which one for which case, and a puzzle in GraphQL               |
| 11        | gRPC again: a stream of answers, and a client that leaves       |

They need chapter 12 (promises), 13 (`AbortSignal`) and 18 (Hono).
[18_http_server](../18_http_server/README.md) has REST itself.

## The words

GraphQL:

- **Schema**: the list of types and fields that can be asked for. In a schema,
  `String!` is a text and never null, and `[Talk!]!` is a list of talks. An `ID` is a
  text that stands for one thing.
- **Document**: what `parse` makes of the text of a query. It has the query and its
  fragments as objects.
- **Query**: a question that reads. It names the fields it wants, and the answer
  has the same shape. A client sends it as a text, usually with a POST.
- **Mutation**: a question that changes something. In the schema its fields stand
  in `type Mutation`, and it has resolvers like a query.
- **Subscription**: a question whose answer goes on. The server sends a new result
  each time something happens, often over a WebSocket or server-sent events.
- **Resolver**: the function on the server that finds the value of one field.
- **Fragment**: a named group of fields that a query can use in several places.
- **Alias**: another name for a field in the answer, as in `a: person(id: "1")`.

gRPC:

- **RPC**, remote procedure call: calling a function that runs in another program.
- **Contract**: a `.proto` file with the messages and methods. The language is
  called Protocol Buffers, or protobuf. A program makes code from it for
  TypeScript, Go and other languages.
- **Transport**: the client's way to the server, with its address and protocol.
- **Router**: the part of the server that takes your methods and hands calls to them.
- **Unary call**: one request, one answer.
- **Server stream**: one request, and many answers, each sent when it is known. gRPC can also
  stream from the client, or in both directions. This chapter has only the first kind.
- **Deadline**: the time after which the client does not wait any more.
- **Code**: how a call ended, such as `NOT_FOUND`. It takes the place of the HTTP
  status.

## Which one?

| Way        | Good at                                                        | What it costs                                                                             | Browsers                           |
| ---------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------- |
| REST, JSON | anybody can call it, and HTTP caches understand it             | a client gets the fields that the server chose, and may need several requests             | yes                                |
| GraphQL    | many clients that each want other parts of the same data       | a cost limit, batching, checks at each field; a shared cache keeps nothing of a POST      | yes                                |
| gRPC       | many calls between programs of one owner; small typed messages | code is generated, and the messages cannot be read without the contract                   | gRPC itself only with a translator |
| SSE        | news from the server to a browser, which reconnects by itself  | one direction, text only; over HTTP/1.1 a browser opens at most 6 connections to a server | yes, `EventSource`                 |
| WebSocket  | both sides send at any moment                                  | you write the reconnecting and what was missed; each connection stays on one server       | yes, `WebSocket`                   |
| Webhook    | telling a server of somebody else that something has happened  | the receiver needs a public address, checks a signature and expects the same event twice  | no, a browser is not a server      |

Start with REST. Ask who writes the two ends, and who has the news. Take something
else when you can name the fact that REST is bad at. Several of them can live in one
program: an online shop may have REST for partners, webhooks for payments and gRPC
between its own services.

In this chapter gRPC means gRPC itself. The servers of Connect, the library used here,
also speak a protocol of their own over plain HTTP, and browsers can use that one
without a translator.

18_http_server/11_build_payment_webhook has the receiving side of a webhook.

## What to know besides the exercises

- **GraphQL and the status.** An answer with `data` in it has a 2xx status, even
  if some fields failed. Most servers send 200. The current draft of
  [GraphQL over HTTP](https://github.com/graphql/graphql-over-http) recommends 294
  if there are errors as well. `res.ok` is true for both.
- **Batching.** Exercise 03 writes a batch by hand, so that you can see it. In a
  real program, use [DataLoader](https://github.com/graphql/dataloader): it does the
  same, and is also made anew for each request.
- **A limit is not everything.** The cost limit of exercise 04 runs after `parse`. A text
  that is nested thousands of levels deep is too much for `parse` itself: that request
  ends with a 500, and the server goes on. A real server also limits the size of a request.
- **Deadlines and writes.** `DEADLINE_EXCEEDED` says that the client stopped
  waiting. It does not say whether the server did the work. Before you call again
  after a write, think of the idempotency keys in 18_http_server.
- **Names in JSON.** In protobuf's own bytes only the numbers count, so a field can get
  a new name. Protobuf also has a JSON form, and that one uses the names. A new
  name breaks readers of the JSON form.

## What this chapter leaves out

- **WebSocket** has no exercise, because Node has only the client built in. A server
  needs a package such as [ws](https://github.com/websockets/ws).
- **Subscriptions in GraphQL**, and gRPC streams that the client sends, are only words in the
  list above.
- **GraphQL clients**, which keep answers and share them between parts of a page, and
  the tools that make TypeScript types from a schema.
- **A client that reads slowly.** In `11_grpc_stream` the gusts that it has not read yet wait
  in a queue inside `on`, and nothing limits how long that queue gets.
- **gRPC in production**: encryption, load balancing, calling again after a failure.

The guides of [GraphQL](https://graphql.org/learn/) and [gRPC](https://grpc.io/docs/)
go on from here.

## The generated code

Exercises 05, 06 and 11 have a `.proto` file and next to it a `*_pb.ts` file that was
made from it. You need no extra program for the exercises. If you change a `.proto`
file, this makes the TypeScript again. Run it in the directory of the exercise; it
downloads the two tools:

```sh
npx --package=@bufbuild/buf@1 --package=@bufbuild/protoc-gen-es@2.17.0 -- \
  buf generate --template ../_kit/buf.gen.yaml
```

Never change a `*_pb.ts` file by hand: the next run overwrites it. The checks of this repo
want it formatted, which `npx biome check --write` does.

The gRPC library is [Connect](https://github.com/connectrpc/connect-es), with
[Protobuf-ES](https://github.com/bufbuild/protobuf-es) for the messages. It speaks
real gRPC, so servers and clients in other languages understand it, and it gives
TypeScript the types of the contract. The other common choice,
[@grpc/grpc-js](https://github.com/grpc/grpc-node), works as well and brings many more
packages.

## How the exercises work

Exercise 02 has a `PREDICT.md`: write your answers under its questions before the
runner will test them. In 09 there is no code to write, only choices to make, each with
its reason. Exercise 10 is a puzzle: it says what must hold, and the design is yours.
`_kit` has the servers that the exercises share. You do not have to read it.
