# First move: signed in, and then not

A message from the secretary of a photo club. The club has 240 members and its own website, where they
show pictures and sign up for trips. A member signs in once, and the server keeps the session, that is, who
belongs to which session cookie. The program is started again about twice a week, for a new version.

> Members keep telling me that the website throws them out. They sign in, look at some pictures,
> and a while later the page asks for the password again. Nobody can say when it happens. They tell me
> on club evenings, and I never wrote down who it was. I am on the site all day and have never had it. They sign in
> again, and it works, until the next time. It began some time in autumn. Can you find out what it is?

You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. From last week's server log, which is already there: every request with an unknown session, with its time and with the member who signs in next from the same browser. (10 minutes)
b. Call a member, and look at the cookies in the browser together. (20 minutes for each member that you call)
c. Let the server write down the number of its sessions every minute, and watch it for a day. (an hour of work, and a day)
d. Let a session live for a year and not for 30 days. (5 minutes)
e. Delete all sessions, and ask all members to sign in again. (5 minutes for you, one for each of 240 members)

Causes:

1. Two copies of the server are running, and each knows only its own sessions.
2. The server forgets its sessions when it is started again.
3. Another program on a neighbouring address sets a cookie with the same name.
4. A session ends when a member has not clicked for a while.
5. The server signs its cookies with a secret, and each start makes a new one.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: members are thrown out in groups, right after the program was started again
Check: a

## Move 2

Expect: the browser of a member who has the trouble holds something that others do not have
Check: b

## Move 3

Expect:
Check:

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 3

## Next time
