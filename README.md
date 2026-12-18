# Swiggy Campus

> **Making Every College Break Count.**  
> *Independent student innovation challenge prototype — not officially affiliated with or connected to Swiggy's production systems.*

**Live Prototype:** [https://ais-pre-2e2mdzrfnglohb4uq3xvon-573527162332.asia-northeast1.run.app](https://ais-pre-2e2mdzrfnglohb4uq3xvon-573527162332.asia-northeast1.run.app)

---

## The Problem

1. **Missed Break Windows:** Students often remember to order food only after a short 10–15 minute break starts, leaving too little time for prep and pickup before the next lecture.
2. **Decision Fatigue on Budget & Time:** Picking an affordable dish that actually finishes prepping and walking within a tight break window takes too much trial and error.
3. **Uncoordinated Individual Demand:** Hundreds of students order independently from the same campus cafes without benefiting from collective demand—while coordinating group orders slows everyone down.

---

## 3-Line Solution

- **Smart Breaks:** Syncs with a student's voluntary weekly timetable and fires a non-intrusive break reminder 15 minutes ahead—never auto-ordering.
- **SmartPick:** Transparent rules-based engine filtering by mutually exclusive budget tiers (`₹0–₹50`, `₹51–₹70`, `₹71–₹100`, `₹101–₹150`), total prep + walk time, and dietary preferences.
- **Campus Collective:** Aggregates individual campus orders on eligible dishes in the background; individual orders proceed immediately, and once the goal is hit, every eligible student ID receives a wallet credit.

---

## Product Preview

![Swiggy Campus Food Spread](src/assets/images/campus_food_hero_1797529871432.jpg)

The app includes three synchronized role views accessible from the top switcher:

1. **Student App** — Smart Break countdown & timetable editor, SmartPick decision engine, Explore Cafes, Campus Collective deals, Cart & Checkout with FIFO wallet credits, Live Order Tracking, and Notification Centre.
2. **Cafe Partner Dashboard** — Live order queue progression (`Order placed` → `Cafe accepted` → `Preparing food` → `Ready for pickup` → `Out for delivery` → `Completed`), menu CRUD & stock toggles, Collective campaign launch/tracking, and break-peak analytics.
3. **Campus Kiosk Mode** — Shared touch-first campus kiosk for quick discovery, Collective progress display, and QR/session handoff to mobile.

| Veg Roll & Wraps | Crispy Campus Snacks | Fresh Meals & Bowls |
| :---: | :---: | :---: |
| ![Veg Roll](src/assets/images/food_kathi_roll_1797529871942.jpg) | ![Samosa](src/assets/images/food_samosa_snacks_1797529872351.jpg) | ![Mini Meals](src/assets/images/food_mini_meals_1797529872385.jpg) |

---

## Run Locally

**Prerequisites:** Node.js 18+ and npm

```bash
git clone <your-repo-url>
cd swiggy-campus
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Additional scripts:

```bash
npm run lint   # TypeScript type-check (tsc --noEmit)
npm run build  # Production bundle output to dist/
```

---

## What's Simulated vs Real

| Area | What's Real (Working Client-Side Logic) | What's Simulated (Demo Prototype Data) |
| :--- | :--- | :--- |
| **State & Persistence** | Full React + TypeScript state persisted across refreshes in `localStorage` across Student, Cafe Partner, and Kiosk views | No external backend server or production database |
| **SmartPick Engine** | Deterministic filtering by mutually exclusive budget ranges, dietary/category rules, `prepMinutes + walkMinutes <= breakDuration`, and duplicate-free ranking | Menu catalog, cafe ratings, and static prep/walk estimates |
| **Smart Breaks** | Live & Demo clock simulation (`Mon–Sun`), timetable slot CRUD, dynamic `mm:ss` break countdown, and reminder rules | Timetable slots and campus bell schedule are sample demo data |
| **Campus Collective** | Item/category eligibility validation, per-student duplicate credit prevention, retroactive credit distribution on unlock, and FIFO partial wallet credit deduction | Pre-seeded campus order counts (`9/10`, etc.) and automated simulated reward credits |
| **Checkout & Tracking** | Full cart/subtotal/tax/wallet-credit math, unique demo order IDs, ISO timestamps, and real-time Student ↔ Cafe status updates | UPI / COD demo payment methods, delivery progression, and kiosk QR handoff |
