# Smart Contract

This workspace now contains a Soroban-oriented starter contract in `src/lib.rs`.

Current behavior:

- initializes simulated asset metadata
- supports admin-authorized minting
- supports holder transfers
- supports account freezing
- exposes holder position views

Important constraint:

- the contract is for simulation-oriented architecture work only and does not represent real custody, issuance, or redemption approval

Suggested check:

```bash
cargo test
```
