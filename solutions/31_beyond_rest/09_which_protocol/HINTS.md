Hints for this exercise, from far to near. Take one at a time.

## Begin with the two ends

Write down for each case who asks and who answers. Is one of them a browser? Is one of them
written by people whom you do not know? Those two questions rule out several choices.

## Then: who has the news?

If one side asks and gets an answer, it is a question of REST, GraphQL or gRPC. If something
happens and the other side has to hear of it, it is one of the other three. Those differ in
who listens: a browser that only listens, a browser that also sends, or a server that belongs to
somebody else.

## Three ways to ask

REST is the one to begin with. What does the case need that REST is bad at? For GraphQL that
is many clients that want different parts. For gRPC it is many small calls between programs
that you own. If you find neither in the case, stay with REST. There are two cases like that,
and they have different reasons.
