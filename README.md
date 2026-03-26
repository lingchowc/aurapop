# 🧠 AuraPop — Social Media Intelligence for Product-Market Fit

AuraPop is a **synthetic focus group** platform that turns raw social media sentiment into predictive, qualitative insights. Instead of just looking at "positive" or "negative" scores, AuraPop runs real-world data through 10 diverse AI persona agents to evaluate how different audience demographics will react to your product.

![AuraPop Banner](https://img.shields.io/badge/AuraPop-Synthetic_Focus_Group-orange?style=for-the-badge&logo=openai)

---

## 🚀 The Killer Feature: Synthetic Focus Group
After scraping real social data (X/Twitter & TikTok), AuraPop runs a **10-Persona Agent Panel** simultaneously. Each persona (powered by Llama 3.3 70B via Friendli) has a unique background, mindset, and "evaluation lens":

- **Zara (22):** Gen Z Creator — cares about vibes, aesthetics, and social proof.
- **Marcus (38):** Startup CTO — cares about scalability, DX, and reliability.
- **Linda (45):** SMB Owner — cares about simplicity, price, and support.
- **Raj (29):** Indie Hacker — cares about cost, speed, and no lock-in.
- **... and 6 others.**

Each agent gives a **Verdict (Favorable/Unfavorable)**, reasoning in the first person, and a punchy one-liner reaction.

---

## 🔥 Key Workflows

### 1. Live Data Sourcing
Connects to real-time streams via Apify to pull the latest conversations about your brand. Watch posts flow in on the **Live Data** tab.

### 2. Macro Sentiment Report
Generates a structured **Overall Sentiment Analysis Report** on the **Insights** tab. It summarizes key findings, executive summaries, and risk levels for product teams.

### 3. Agentic Evaluation
The "Killing Point" — click **Focus Group** to see all 10 agents evaluate the data in parallel. It gives you a "Synthetic Favorability Score" that predicts product-market fit faster than real-world focus groups.

---

## 🛠️ Architecture

AuraPop is built as a **monorepo** and designed as an **OpenClaw Skill**:

- **`packages/core`**: The Node.js engine for scraping, analyzing sentiment, and managing the multi-agent focus group logic.
- **`packages/dashboard`**: A sleek Next.js 14 dashboard with a dark, premium aesthetic tailored for executive presentations.
- **`data/`**: Local file-based persistence for scraped posts and generated reports.

---

## ⚡ Quick Start

### 1. Prerequisite Environment
Create a `.env` file in the root with:
```env
APIFY_TOKEN=...       # For social scraping
FRIENDLI_TOKEN=...    # For Llama 3.3 70B (Agents)
OPENAI_API_KEY=...    # For standard report generation
```

### 2. Installation
```bash
npm run setup   # Installs dependencies across the monorepo
```

### 3. Launch
```bash
npm run dev     # Starts the dashboard on http://localhost:3000
```

---

## 🤖 OpenClaw Integration
This project is fully compatible with **OpenClaw**. The [SKILL.md](./SKILL.md) file contains the manifest that defines AuraPop as an AI-powered intelligence skill, exposing functions like `scrape`, `report`, and `focus-group` to the OpenClaw agent ecosystem.

---

## 🛠️ Tech Stack
- **AI Models:** Llama 3.3 70B (via Friendli), GPT-4o-mini
- **Frontend:** Next.js 14, Tailwind CSS (Custom Surface Theme)
- **Backend:** Node.ts, OpenAI SDK
- **Scraping:** Apify (X & TikTok Actors)
- **Persistence:** Local JSON Store

---

Created for the **OpenClaw Hackathon**.
