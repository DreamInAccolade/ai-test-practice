# Boundary values by type

| Rule                   | Accepted                   | Refused                                      |
| ---------------------- | -------------------------- | -------------------------------------------- |
| Required text          | 1 character                | missing, empty, spaces only                  |
| Max length n           | n characters               | n + 1 characters                             |
| Number range min..max  | min, max                   | min - step, max + step                       |
| Money, 2 decimals      | 0.00, 0.01, large value    | negative, 3 decimals                         |
| Quantity (at least 1)  | 1, large value             | 0, -1, 1.5, text                             |
| Percent 0..100         | 0, 100, 5.5                | -0.01, 100.01                                |
| Email                  | `a@b.example`              | no @, no domain, spaces                      |
| Pattern (SKU, VAT)     | shortest and longest valid | too short, too long, forbidden character     |
| Date pair (issue, due) | same day, due after issue  | due one day before issue                     |
| Unique field           | new value                  | value that already exists, other letter case |
| Enum (status)          | each allowed value         | unknown value, wrong case                    |

Rounding cases for tax: choose prices where the tax ends in exactly half a cent (24.50 at 5.5% = 1.3475)
and just under it (12.49 x 3 at 20% = 7.494).
