# Predict before you run

Read orders.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Say the four types are perfect. Which of these does the compiler refuse: sending a cart, paying the same placed order twice, sending an order that readOrder has just returned?

The first and the third. A cart is not a paid order. An order from readOrder can be in any
of the four states, so somebody has to look at its state first. Paying twice
compiles: pay() returns a new object, and the variable with the old one still holds a
placed order. A type describes a value. It does not know that the value was used
before, so the till has to remember it while the program runs. A Set in memory is enough for this
exercise only: it forgets everything after a restart, and two servers do not share it. A real shop
lets the database refuse the second payment.

## A row says that its state is "paid", and its receipt is null. Who should notice that, and when?

readOrder, at the moment when the row is read. The compiler cannot, because it never
sees the row. If readOrder lets it through, for example with an empty receipt, then
every type after that is wrong, and send() accepts an order that nobody paid for.

## Is it worth it to have four types? Say what one `Order` with optional fields would cost here, and when you would choose it. The three questions in the README of this chapter help.

Here it is. Three parcels went out without payment, and the plain version needs a check at the
start of every step, and in every new step that somebody adds. The types refuse the call
before anything runs. To `send(placed, "TRK-9")` the compiler says "Property 'receipt' is missing in type
'Placed'", so a colleague sees at once that somebody has to pay first.

The price is that every row has to be read with care, and that a list of orders needs a look at
the `state` before you can do anything with one. We would choose the plain `Order` for a page
that only shows orders, or while the shop still changes its states every week. A check in
`send` that throws is then enough, and easier to change.

## Ready? Write yes below once your answers are final.

yes
