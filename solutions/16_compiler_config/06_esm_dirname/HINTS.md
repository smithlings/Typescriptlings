Hints for this exercise, from far to near. Take one at a time.

## Read the error

__dirname is not defined here. This file is an ES module, and that name
belongs to CommonJS.

## Where ES modules keep their location

import.meta holds this module's URL and path. The header shows two of its
fields; there is a third for the folder.

## Swap the folder

Keep the join, and replace __dirname with the import.meta field for the
directory this file is in.
