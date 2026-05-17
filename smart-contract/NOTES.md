# Smart Contract Notes

This starter contract is intentionally narrow:

- it models a simulated precious-metal ledger
- it keeps admin-controlled minting and account freezing explicit
- it marks metadata as `simulation_only` to avoid implying real custody or settlement

Suggested next contract tasks:

- split metadata, balances, and compliance policy into separate modules
- add issuance caps and redemption workflow stubs
- document oracle assumptions before introducing price-aware logic
- add adapter notes for how backend simulation events would map to onchain events later
