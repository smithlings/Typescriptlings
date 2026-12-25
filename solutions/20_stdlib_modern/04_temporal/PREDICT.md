# Predict before you run

Read schedule.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, what does nextOccurrence return for a stand-up on Saturday 2026-03-28 at 09:00 in Europe/Berlin?

It returns Sunday 2026-03-29 at 10:00, and not at 09:00. In that night the
clocks in Berlin go forward from 02:00 to 03:00, so from 09:00 to 09:00
there are only 23 hours. The code adds 24 hours, which is one hour too many.

## As shipped, what does renewsOn return for a subscription started on 2026-01-31, one month on?

It returns 2026-03-03. Date sets the month to February and keeps day 31.
That day does not exist, and February 2026 has 28 days, so Date counts the
three days that are left over into March.

## Ready? Write yes below once your answers are final.

yes
