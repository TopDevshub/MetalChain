# Backend

MetalChain now includes a lightweight Node API starter in `src/server.js`.

Available endpoints:

- `GET /health`
- `GET /api/lessons`
- `GET /api/market`
- `GET /api/portfolio`
- `GET /api/ai/insights`

Current design goals:

- keep responses educational and simulation-safe
- mirror the product architecture from `docs/architecture.md`
- make it easy to swap in real data adapters later

Run locally:

```bash
npm run --workspace backend start
```
