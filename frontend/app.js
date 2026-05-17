const demoPayload = {
  portfolioInsight:
    "Your simulated portfolio is still defensive. Gold is cushioning volatility, but silver now makes up a larger share of your paper holdings than your recent lesson plan recommends for beginners.",
  marketSnapshot: {
    asOf: "2026-05-17T10:00:00Z",
    assets: [
      { symbol: "XAU", name: "Gold", price: 2364.4, changePct: 0.82 },
      { symbol: "XAG", name: "Silver", price: 31.27, changePct: -0.41 }
    ]
  },
  lessons: [
    {
      title: "What makes gold a defensive asset?",
      detail: "6 min read · Beginner · Recommended after recent volatility"
    },
    {
      title: "How silver differs from gold in industrial demand",
      detail: "8 min read · Intermediate · Builds allocation context"
    },
    {
      title: "Reading spot prices without panic",
      detail: "5 min lesson · AI glossary recap available"
    }
  ],
  queuedActions: [
    {
      title: "Buy 0.15 oz gold",
      detail: "Queued offline · waiting for sync confirmation"
    },
    {
      title: "Rebalance portfolio note",
      detail: "AI suggestion saved locally for review"
    },
    {
      title: "Lesson completion sync",
      detail: "2 quiz answers pending upload"
    }
  ],
  learningPath: [
    {
      step: "01",
      title: "Understand safe-haven behavior",
      detail: "Start with why gold behaves differently from growth assets during uncertainty."
    },
    {
      step: "02",
      title: "Compare gold and silver roles",
      detail: "Learn how industrial demand can make silver more reactive than beginner portfolios expect."
    },
    {
      step: "03",
      title: "Practice simulated allocation decisions",
      detail: "Use paper trades to test balance and risk before trusting your instincts."
    }
  ],
  guardrails: [
    {
      title: "Explain before suggesting",
      detail: "The interface shows reasoning and context before any AI-generated next step."
    },
    {
      title: "Simulation stays visible",
      detail: "Every portfolio insight is framed as educational support, not live financial advice."
    },
    {
      title: "Low-connectivity friendly",
      detail: "Important learning surfaces remain readable even when data refresh is delayed."
    }
  ]
};

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
}

function formatTimestamp(iso) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(iso));
}

function renderMarketCards(assets) {
  const container = document.getElementById("market-cards");
  container.innerHTML = "";

  for (const asset of assets) {
    const card = document.createElement("article");
    card.className = "market-card";

    const changeDirection = asset.changePct >= 0 ? "up" : "down";
    const changePrefix = asset.changePct >= 0 ? "+" : "";

    card.innerHTML = `
      <strong>${asset.name} <span class="muted">(${asset.symbol})</span></strong>
      <span class="market-price">${formatPrice(asset.price)}</span>
      <div class="market-change ${changeDirection}">
        ${changePrefix}${asset.changePct.toFixed(2)}% today
      </div>
    `;

    container.appendChild(card);
  }
}

function renderStackList(targetId, entries) {
  const container = document.getElementById(targetId);
  container.innerHTML = "";

  for (const entry of entries) {
    const item = document.createElement("article");
    item.className = "stack-item";
    item.innerHTML = `<strong>${entry.title}</strong><p>${entry.detail}</p>`;
    container.appendChild(item);
  }
}

function renderLearningPath(entries) {
  const container = document.getElementById("learning-path");
  container.innerHTML = "";

  for (const entry of entries) {
    const item = document.createElement("article");
    item.className = "timeline-item";
    item.innerHTML = `
      <span class="timeline-step">${entry.step}</span>
      <div class="timeline-copy">
        <strong>${entry.title}</strong>
        <p>${entry.detail}</p>
      </div>
    `;
    container.appendChild(item);
  }
}

function renderGuardrails(entries) {
  const container = document.getElementById("guardrail-list");
  container.innerHTML = "";

  for (const entry of entries) {
    const item = document.createElement("article");
    item.className = "guardrail-card";
    item.innerHTML = `<strong>${entry.title}</strong><p>${entry.detail}</p>`;
    container.appendChild(item);
  }
}

function boot() {
  document.getElementById("ai-summary").textContent = demoPayload.portfolioInsight;
  document.getElementById("market-timestamp").textContent = formatTimestamp(
    demoPayload.marketSnapshot.asOf
  );

  renderMarketCards(demoPayload.marketSnapshot.assets);
  renderStackList("lesson-list", demoPayload.lessons);
  renderStackList("queued-actions", demoPayload.queuedActions);
  renderLearningPath(demoPayload.learningPath);
  renderGuardrails(demoPayload.guardrails);
}

boot();
