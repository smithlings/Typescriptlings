# Predict before you run

Read payments.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Take three events of one order: failed, paid, refunded. In which orders can they arrive, and what must the page say after each step? Write down two of the orders that worry you.

All six, and each event can come once more at any later point. "refunded, paid" must
say refunded twice, and "paid, failed" must say paid twice. The dead end is to
look for the newest event. By arrival it is the wrong one, and by `createdAt` it
often is too: a payment and its refund, or a refused card and the second try, can
fall into the same second. The examples all fit a rule without time: "refunded"
as soon as any refund was seen, otherwise "paid", otherwise "failed". A refund
proves that there was a payment, even if nobody has told us yet.

## What do you do with an event that you cannot use yet, and what does the provider do if you refuse it?

Keep it. A refund without a payment and an event without an order are both
true, only early. An error would be an honest answer, but the provider stops
after ten of them, and then nobody ever tells us again. So write it down in a
place that does not need the order, and let the page find it later.

## What must a second delivery of the same event change, and what if the first one broke off halfway?

Nothing, and the id is the only thing that tells a second delivery from a second
refund (18_http_server/09). The first delivery that broke off is the harder case:
"seen" is written, the sum is not, and the repeat is ignored. Either both are
written in one transaction (exercise 05), or there is only one thing to write.
If you store the events themselves and work out the page from them, one INSERT
does it all, and the order of arrival is gone from the problem.

## Ready? Write yes below once your answers are final.

yes
