# Key

## 1

verdict: broken
cue: json-round-trip
The line reads `{"parcel":"P1","error":{}}`. The message and the stack of an Error are not
enumerable, and `JSON.stringify` writes only enumerable properties. An error from the file
system adds `errno`, `code`, `syscall` and `path`, and still no message. The reason is lost
at the one place that was made to keep it.

Think about what JSON does with each value you hand to it, and an Error belongs on the same
list as Map and `undefined`. `console.error(err)` prints everything, so the habit from the
terminal misleads you. If the code wrote `err.message`, or the text from
`util.inspect(err)`, this would be fine. In real code you find out during the first outage,
with ten thousand lines that all say `{}`.

## 2

verdict: fine
cue: swallowed-error
A `catch` without a variable and without a log line looks like a hidden outage. But the text
names what should happen for every failure, and it is the same each time: print our logo. A
missing file and a file without read permission need no different answers.

So the question is not whether the error disappears, but whether somebody would have acted
on it. The nightly check does that. Without it, a customer could go for months with the
wrong logo, and this place would need at least a log line. In real code this pattern suits
pictures, avatars and recommendations.

## 3

verdict: broken
cue: silenced-undefined
The compiler asked what should happen without a signature, and the code answered with a story.
The receipt says that a neighbour signed, and the claims team has no reason to look.

`?.` and `??` are so short that they feel like tidying up. Read them aloud: "if there is no
signature, a neighbour signed". Is that true? A fallback is right when missing is
normal and has a meaning, as with a customer who has no company name. Here it is a fault,
so the receipt has to say it, or the function has to throw. In real code
the same reflex gives an unknown price as 0 and an unknown country as "AT", and the wrong
value travels on as if somebody had entered it.

## 4

verdict: broken
cue: swallowed-error
The `catch` was written for one situation, the file that is not there yet. It also catches a
comma too many from last night's edit. Then the function says "no agreements", and every
customer with an agreement gets the wrong invoice.

An empty answer is a statement, and this one is false in all cases but one. Ask which failure
the author had in mind and what else can end up in the same place. Checking `err.code ===
"ENOENT"` and throwing everything else again would make it right. If the file were
written by a program and nobody depended on the content, the loss might be acceptable. In
real code nobody gets an alarm, because as far as the program knows, nothing has failed.

## 5

verdict: fine
cue: lost-this
`desk.note` is passed on without its object, which usually costs a method its `this`. But `note`
is not a method. It is a field with an arrow function in it, made while the desk was being
built, and an arrow function keeps the `this` of the place where it was written.

So the call site alone does not tell you. Look at how the function was defined. If it said
`note(err: Error): void { ... }`, the same call would throw at the first failure. The
price of the field is one function for each desk instead of one for all, which matters
only with very many objects. Real code uses both this and
`(err) => desk.note(err)`, and the second one is safe with either definition.

## 6

verdict: broken
cue: breaking-change
A shop that wrote `parseKilos(text) ?? askAgain()` was right until yesterday. Now the first typing
error throws, and nothing in that shop is ready to catch it. The patch arrives with the
next install, without anyone deciding on it.

The function itself is good, and that draws the eye away from the release. The worst part is
that the compiler stays silent: a `number` fits everywhere where `number | undefined` was
expected. Look at what a caller from last month sees, in types and at run time. As 3.0.0,
with a line about it in the changelog, the same change is fine, and also in a function
that only your own program calls. In real code, new exceptions are the breaking change
that people most often forget to announce.

## 7

verdict: broken
cue: swallowed-error
The `catch` handles one kind of error and says nothing about the others. When the scanner
stops, every parcel after that fails, none of them is in the van, and none is in the list.
`load` returns normally, and the driver leaves with half a load.

It looks careful, because it asks for the exact class. But an `if` in a `catch` needs an answer
for the other branch, and here the answer is silence. `else throw err` would make it right. In real code you find it where a check for "not found" or "already exists"
was added later, and an outage then looks like a quiet day.

## 8

verdict: fine
cue: swallowed-error
The loop goes on after a failure, which is what the text asks for. Nothing is hidden, because each
message comes back with its line number and ends up in front of the person who can
correct it.

The `catch` drops the stack and the type of the error, and that is all right here. A typing
error in a route is not a fault of the program, so nobody will debug it. If `parse` also looked up the street on a
server, an outage would show up as "line 1, line 2, line 3" with nothing wrong in any of them,
and it should stop the loop. In real code, check that the
caller really shows `errors`.
