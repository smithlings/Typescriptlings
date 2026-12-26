Hints for this exercise, from far to near. Take one at a time.

## Two descriptions of one product

The file has a schema and an interface with the same name. Compare them
field by field: one type is different and one field is missing.

## The schema can give you the type

Every arktype type has an `infer` property that exists only for the
compiler. `typeof` of it is the type the schema produces.

## One definition, two meanings

Delete the interface and declare a type alias named Product whose value is
the inferred type of the Product schema.
