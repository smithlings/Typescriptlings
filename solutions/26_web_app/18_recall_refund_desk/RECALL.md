09_types/04_branded_types

CustomerId and OrderId were only other names for string, so the compiler saw
two strings in the place of two strings. A brand makes them two types. That
helps most where a web app is full of plain strings: in URL parameters, form
fields and database rows.
