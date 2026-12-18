The change is to the report as a whole, and {a} is already one function
that sees the report as a whole.

{a} changes its sort key and adds three lines: keep the filtered list,
sum it, append the total. Everything is in the function a reader opens
first.

{b} split the report into a policy for one invoice and a format for one
line. A total is neither: it needs every invoice at once. So the format
interface grows a second method, the default format implements it, and
the loop in overdueLines starts keeping a count and a sum next to the
lines. Any other LineFormat someone wrote would now fail to compile. The
seams {b} built were in the wrong place for this change.

{b} is the better start when the next change is a second kind of report
over the same rule: a CSV export for the accountants and a Slack message
for collections, or a stricter policy for one customer tier. Then a new
format or policy object is added and overdueLines is not touched, while
{a} would grow flags or be copied.

Neither is wrong. Ask whether the next change adds another kind of thing
the seams were made for, or changes the one report there is.
