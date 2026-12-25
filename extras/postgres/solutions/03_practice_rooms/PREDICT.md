# Predict before you run

Read rooms.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Room 4 is free all day. Ada books 15:00 to 16:00 and Ben 15:30 to 16:30, at the same moment and on two servers. What do the two SELECTs return, does one INSERT wait for the other, and what is in the table afterwards?

Both SELECTs return no row, which is true at that moment: neither booking is committed. The two INSERTs add
two different rows, so nobody waits. Both commits work, and the room is booked twice. Each
transaction is right when it runs alone. The rule is broken only by the two together, and no single
row shows it. This is called write skew.

## A colleague adds FOR UPDATE to the SELECT, so that it locks what it reads. Does that help here?

No. FOR UPDATE locks the rows that the SELECT returns, and here it returns none. There is no lock on
"no booking at three o'clock". It would help with a row that both have to touch, such as that of the
room in the table rooms. Then the second one waits, and looks only after the first one is ready.

## Ready? Write yes below once your answers are final.

yes
