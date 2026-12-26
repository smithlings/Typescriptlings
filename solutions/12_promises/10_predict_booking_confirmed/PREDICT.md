# Predict before you run

Read booking.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The bank refuses Mrs Lund's card at once. What does the page show her, and what do her phone and the ferry know a second later?

The page shows "the card is refused" at once. A moment later her phone says "You are booked:
Friday 10:15", and the ferry holds place A12 for her. On Friday she stands at the harbour.

`Promise.all` starts nothing and stops nothing. The three calls had started before it was even
called, because `ferry.reserve(...)` in the list is an ordinary call. The first rejection only ends
the waiting. There is no way to take a promise back, and an SMS even less.

## A colleague says: take `Promise.allSettled`, look at the three results, and throw the first error. What changes for Mrs Lund?

Nothing. Her page shows the refusal a little later, and the SMS and the place are the same as
before. `allSettled` changes when you hear of a failure and how many of them. What has started
has started with both.

## Which of the three steps could still run at the same time as another one? What would you ask about each step to find out?

Here none. For each step ask: if another one fails now, can I undo this? A place can be given back,
so it may go first. Money cannot be given back here, so the card waits until the place is certain, and
the SMS waits for both. If the bank could reserve an amount and release it, place and card could
start together again, and only the SMS would have to wait. The three reads of a dashboard need no such
question, because a read leaves nothing behind.

## Ready? Write yes below once your answers are final.

yes
