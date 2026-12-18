Support staff get a read-only screen. It is a second app, built from the
same store, that never takes posts and has no clock:

- export `createStaffApp({ store })`, whose GET /feedback shows exactly the
  same list markup as the public app, and which has no POST /feedback;
- the staff app's GET /feedback/count answers with the number of messages
  as text.

The public app answers as before.
