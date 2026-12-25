The website moves to two servers that share one database. Two members can now ask for the same court
in the same moment. Both servers look, both see a free court, and both store a booking. In the same way, one member with two
open windows can get a third booking on a day.

So the look and the booking become one step, and the database does it:

    Store.add(booking): "booked" | "too many" | "taken"

`add` stores the booking, or it stores nothing and says which of the two rules was in the way. `book` passes that
answer on. `onCourt` stays, because the website shows the plan
of the day with it. All rules of the hall stay as they are.
