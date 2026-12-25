# Key

## mails.ts:51

kind: problem
also: 50, 52, 53, 54, 56, 57, 58, 59
cue: swallowed-error
`Promise.all` rejects as soon as one promise does. The mails that are still under way go on,
and nobody waits for them or hears what became of them. With two wrong addresses among the 340, the report
names one, the office phones one person, and `sent` counts only the mails that had
arrived by then. After that the function returns, and the script ends the process while the
rest is still going out.

The catch looks the same as before, but it used to stand inside the loop, once
for each address, and now it stands around all of them. `Promise.allSettled`, or a try inside
the callback, gives every address its own result again. `Promise.all` with one catch is right
when a single failure makes the whole useless.

## mails.ts:61

kind: problem
also: 60, 62
cue: floating-promise
The `await` in front of `log.save` is gone. It is one word in a line that otherwise did not
change. The function now resolves while the line is still being saved, and the comment at
the top of the file says what comes next: the script ends the process. The page "What we sent"
then has no line for May, and somebody may send the newsletter a second time.

If `save` fails, nobody hears of that either. The test did not notice, because its log has the line as soon as `save` is
called. In a server that keeps running, a log that nobody waits for can be a fair choice,
as long as a `catch` hears about the failure.

## mails.ts:71

kind: problem
also: 65, 66, 72, 73, 74
cue: floating-promise
`forEach` throws away what its callback returns, and an async callback returns a promise.
So the loop is over before the first mail has gone, line 74 writes "12 guests reminded",
and the process ends. The log is wrong in the worst way, because it says that all went well while
the guests heard nothing.

An `await` inside the callback only makes the callback wait. To wait for all of them, use
`map` and hand the promises to `Promise.allSettled`, which also tells who was refused.
`forEach` is fine when the callback does its work without waiting, such as adding up numbers.

## mails.ts:67-69

kind: fine
cue: sequential-awaits
Three awaits in a row look like time to save, above all in a change that is about speed. But
each call needs the answer before it: the tour knows its group, the group knows its members,
and the members have addresses. There is nothing to start early.

The quick test is to look at the arguments. If line 69 took `tourId`, it could begin
together with line 67. In real code such a chain often means three trips to a database that one
query with a join could do. That would be a remark about the store and not about the
order of these lines.

## mails.ts:48

kind: fine
cue: sequential-awaits
This is a `Promise.all` whose first failure ends everything, and here that is what you want.
Without the text there is nothing to send, and without the addresses there is nobody to send it
to. The error goes to the caller, and no mail has left yet.

The two calls do not need each other, only the issue, so starting them together saves
time and changes nothing else. The question for each `Promise.all` is what one failure means for the
others. Two reads that are both needed can fail together. Hundreds of mails to different
people cannot.

## mails.ts:70

kind: style
The text of the reminder stands in the code, while the newsletter gets its text from the store. The
museum may want to change the words one day, or write to guests in another language. Nobody
has asked for that yet, and the line does what the description says. It is worth a word
when a second text like it appears. In a review with three problems that keep mails from
people, a remark about wording draws the eye away from them.

## mails.test.ts:41-46

kind: extra
also: 21, 22, 23, 24, 34, 35, 36, 37
cue: weak-test
The mailer in the tests has sent a mail in the moment it is called, and the log saves just as fast. So
work that nobody waits for is done anyway when the test looks. A mail service that takes
a little time, even a single turn of the event loop, would turn the test for the
reminder red. The test for refused addresses has only one of them, and it stands last in the list,
which is the one place where nothing is lost.

When a change is about doing things at the same time, ask for a fake that answers late, and for
two failures instead of one.
