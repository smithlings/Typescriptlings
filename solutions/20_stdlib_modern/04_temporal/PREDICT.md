# Predict before you run

Read schedule.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, what does nextOccurrence return for a stand-up on Saturday 2026-03-28 at 09:00 in Europe/Berlin?

Sunday 2026-03-29 at 10:00, not 09:00. The clocks go forward that night,
so the day is 23 hours long, and 24 hours later is an hour past the
meeting.

## As shipped, what does renewsOn return for a subscription started on 2026-01-31, one month on?

2026-03-03. Date sets the month to February 31, which does not exist, and
rolls the extra three days into March.

## Ready? Write yes below once your answers are final.

yes
