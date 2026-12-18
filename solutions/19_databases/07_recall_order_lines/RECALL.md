05_arrays/01_references

saveOrder named the caller's lines array `lines` and pushed the shipping
line into it. The database rows were right on the first save, but the
caller's order now carried shipping, so the retry counted it as a product
line and stored it twice. Building a new array keeps the order as it was.
