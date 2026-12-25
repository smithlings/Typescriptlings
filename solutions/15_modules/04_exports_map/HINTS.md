Hints for this exercise, from far to near. Take one at a time.

## Who may import what?

Read "exports" in package.json and list the paths it lets another package
import. Compare that with the two paths the header promises.

## A key is a promise, a value is a file

Each key in "exports" is a path users type, starting with "." for the package
itself. Its value is the file behind it today. Users never see the value, so
you can change it later. A wildcard promises every file you have.

## Two entries, then follow the errors

Replace the wildcard by one entry for the package itself and one for
testing. consumer.ts then stops compiling, because it used paths that are
now private. Both things it needs are behind the two public ones.
