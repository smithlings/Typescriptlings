Hints for this exercise, from far to near. Take one at a time.

## Read what the test prints

Each line of the failure is either a team problem Biome missed or a line
Biome flagged that the team allows. The rule name in brackets tells you
which Biome rule fired. Biome's docs list every rule by group.

## Off, on, and options

A rule in the defaults can be switched off in lint.json under its group,
and a rule outside the defaults switched on. Some rules take options as
well as a level: `{ "level": "error", "options": { ... } }`.

## The console rule

Biome has a rule for console calls that is not in the defaults: `noConsole`,
in the group `suspicious`. Its option `allow` is a list with the names of the
console methods that are allowed.
