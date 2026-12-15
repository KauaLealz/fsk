# The first slice

Thin, not shallow: every layer the product has, one real flow, deployed.

| Product shape | First slice usually is |
|---|---|
| Web app with accounts | Sign up and sign in → one record created, listed and edited → deployed with a health check |
| API / backend only | One authenticated endpoint over a real database with its migration → deployed → smoke call |
| Internal tool | The one screen the team needs, on real or realistic seed data, behind the existing login |
| Marketing site | The page with the primary call to action, form wired, analytics decided, deployed |

Proof for the slice: browser journey with screenshots; the migration applied and reverted; the deploy
reached and the health check answered. If one of these cannot be shown, the slice is not done.

Never in the first slice: roles and permissions beyond the one the flow needs, settings screens,
notification systems, anything "for later".
