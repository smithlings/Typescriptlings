Hints for this exercise, from far to near. Take one at a time.

## Where do the values come from?

link reads two process.env variables on every call. The test gives the
service a config instead, and the compiler says that the constructor takes
no arguments.

## The config is already parsed

loadConfig in config.ts returns a frozen Config with appUrl and
resetTtlMinutes, already checked and converted.

## Hand it to the service

Give ResetService a constructor that takes a Config and keeps it in a
private field. Read the URL and the lifetime from that field in link.
