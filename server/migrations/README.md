# Hub database migrations

Schema migrations are added as ordered SQL files named
`NNN_short_description.sql`. Apply them through a dedicated migration identity,
not the hub's runtime database role.

Migrations must be reviewed, deterministic, and safe to apply once in order.
Do not add sample store records or patient data. Transaction, identity, and
domain schemas belong to the approved Phase 2 design; no operational schema is
created by the Phase 1 hub foundation.
