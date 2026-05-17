"use strict";

const http = require("node:http");

const port = Number(process.env.PORT || 3001);

const baseResponse = {
  project: "MetalChain",
  mode: "simulation",
  generatedAt: "2026-05-17T10:00:00Z"
};

const data = {
  lessons: [
    {
      id: "lesson-gold-basics",
      title: "Gold basics for cautious beginners",
      difficulty: "beginner",
      durationMinutes: 6,
      tags: ["gold", "risk", "education"]
    },
    {
      id: "lesson-silver-demand",
      title: "Silver demand and why it moves differently",
      difficulty: "beginner",
      durationMinutes: 8,
      tags: ["silver", "industrial-demand"]
    },
    {
      id: "lesson-volatility",
      title: "Responding to price volatility without panic",
      difficulty: "beginner",
      durationMinutes: 5,
      tags: ["volatility", "behavior"]
    }
  ],
  marketSnapshot: {
    asOf: "2026-05-17T10:00:00Z",
    assets: [
      {
        symbol: "XAU",
        name: "Gold",
        unit: "USD/oz",
        price: 2364.4,
        dayChangePct: 0.82
      },
      {
        symbol: "XAG",
        name: "Silver",
        unit: "USD/oz",
        price: 31.27,
        dayChangePct: -0.41
      }
    ]
  },
  portfolio: {
    cashUsd: 8200,
    totalValueUsd: 12480.55,
    pnlPct: 3.14,
    positions: [
      { symbol: "XAU", quantityOz: 1.8, valueUsd: 4255.92, allocationPct: 34.1 },
      { symbol: "XAG", quantityOz: 75, valueUsd: 2345.25, allocationPct: 18.8 }
    ],
    queuedActions: [
      {
        id: "queued-buy-gold",
        type: "buy",
        asset: "XAU",
        quantityOz: 0.15,
        status: "queued_offline"
      },
      {
        id: "queued-note-rebalance",
        type: "note",
        asset: "portfolio",
        status: "awaiting_sync"
      }
    ]
  }
};

function json(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload, null, 2));
}

function notFound(res) {
  json(res, 404, {
    ...baseResponse,
    error: "Route not found"
  });
}

function safeInsightSummary(portfolio, marketSnapshot) {
  const silverAllocation = portfolio.positions.find((position) => position.symbol === "XAG");
  const goldChange = marketSnapshot.assets.find((asset) => asset.symbol === "XAU");
  const silverChange = marketSnapshot.assets.find((asset) => asset.symbol === "XAG");

  return {
    summary:
      "This AI-style summary is educational only. Gold remains the stabilizing position, while silver adds more short-term volatility to the simulated portfolio.",
    observations: [
      `Gold moved ${goldChange.dayChangePct}% today and continues to act as the defensive anchor.`,
      `Silver moved ${silverChange.dayChangePct}% today and now represents ${silverAllocation.allocationPct}% of portfolio allocation.`,
      "A beginner-safe next step is reviewing allocation lessons before increasing exposure."
    ],
    guardrails: [
      "No real-money execution",
      "No personalized financial advice",
      "Simulation and education only"
    ]
  };
}

function route(req, res) {
  if (!req.url) {
    return notFound(res);
  }

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS") {
    return json(res, 200, { ok: true });
  }

  if (req.method === "GET" && url.pathname === "/health") {
    return json(res, 200, {
      ...baseResponse,
      ok: true
    });
  }

  if (req.method === "GET" && url.pathname === "/api/lessons") {
    return json(res, 200, {
      ...baseResponse,
      lessons: data.lessons
    });
  }

  if (req.method === "GET" && url.pathname === "/api/market") {
    return json(res, 200, {
      ...baseResponse,
      marketSnapshot: data.marketSnapshot
    });
  }

  if (req.method === "GET" && url.pathname === "/api/portfolio") {
    return json(res, 200, {
      ...baseResponse,
      portfolio: data.portfolio
    });
  }

  if (req.method === "GET" && url.pathname === "/api/ai/insights") {
    return json(res, 200, {
      ...baseResponse,
      insight: safeInsightSummary(data.portfolio, data.marketSnapshot)
    });
  }

  return notFound(res);
}

const server = http.createServer(route);

server.listen(port, () => {
  process.stdout.write(`MetalChain backend listening on http://localhost:${port}\n`);
});
