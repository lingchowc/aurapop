---
name: aurapop
description: Social media monitoring with AI-powered synthetic focus groups. Scrapes X/Twitter and TikTok, analyzes sentiment, then runs 10 persona agents to predict real-world product reception.
version: 1.0.0
metadata:
  openclaw:
    requires:
      env:
        - APIFY_TOKEN
        - FRIENDLI_TOKEN
      bins:
        - node
        - npm
    primaryEnv: APIFY_TOKEN
    emoji: "🧠"
    homepage: https://github.com/youruser/aurapop
---

# AuraPop — Social Media Intelligence with Synthetic Focus Groups

Monitor what people are saying about any product across X/Twitter and TikTok. Then run 10 AI persona agents — each with a unique background and perspective — to evaluate the product and predict real-world reception.

## What Makes This Different

Traditional social monitoring gives you sentiment scores. AuraPop gives you a **synthetic focus group**: 10 diverse AI personas (Gen Z creator, enterprise CTO, indie hacker, suburban mom, etc.) each give their independent verdict on your product based on real social data.

## Usage

```
aurapop scrape <brand>             # Scrape X + TikTok for a brand
aurapop report                     # Generate insight report
aurapop focus-group <brand>        # Run 10 persona agents
aurapop dashboard                  # Launch the dashboard UI
```
