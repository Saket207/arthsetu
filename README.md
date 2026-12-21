<div align="center">

<a href="https://arthsetu-seven.vercel.app"><img src="docs/images/banner.svg" alt="Arthsetu: stop paying too much for AI. A gold coin rolls over a bridge, and an example bill goes from $4,554 to $562 a month." width="100%"></a>

<br><br>

[![Live website](https://img.shields.io/website?url=https%3A%2F%2Farthsetu-seven.vercel.app&up_message=online&down_message=offline&up_color=1f3c88&down_color=b8402a&label=live%20website&style=for-the-badge&labelColor=1a1a1d)](https://arthsetu-seven.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/Saket207/arthsetu/ci.yml?branch=main&label=checks&style=for-the-badge&labelColor=1a1a1d)](https://github.com/Saket207/arthsetu/actions/workflows/ci.yml)
[![49 tests](https://img.shields.io/badge/tests-49-e2a11b?style=for-the-badge&labelColor=1a1a1d)](TESTS.md)

**[Open the website](https://arthsetu-seven.vercel.app)** &nbsp;·&nbsp; **[See an example report](https://arthsetu-seven.vercel.app/r/mKQJc4al4a8)** &nbsp;·&nbsp; **[Watch the demo](#-demo-video)** &nbsp;·&nbsp; **[Run it yourself](#-run-it-on-your-computer)**

</div>

<br>

**Arthsetu is a free website that shows companies how much money they waste on AI, and how to stop.** You describe how you use AI in your own words. It compares 19 AI models from six companies and gives you a clear report: what you pay today, what you could pay, and what to change first. It is made for founders and engineers whose AI bill keeps growing, and it also finds customers for Meterline, a fictional company that sells AI access at a discount.

<br>

## 📖 Contents

| Understand it | See it | Use it |
|---|---|---|
| [What the name means](#-what-the-name-means) | [Demo video](#-demo-video) | [Is the live link working?](#-is-the-live-link-working) |
| [The problem](#-the-problem) | [Screenshots](#-screenshots) | [Run it on your computer](#-run-it-on-your-computer) |
| [How it works](#-how-it-works) | [Every chart, explained](#-every-chart-explained) | [Put it online](#-put-it-online) |
| [How the savings are calculated](#-how-the-savings-are-calculated) | [All features](#-all-features) | [Use it in your own project](#-use-it-in-your-own-project) |
| [Architecture](#-architecture) | [Extra features](#-extra-features-nobody-asked-for) | [Known limits](#-known-limits) |

<br>

## 🌉 What the name means

**Arthsetu** comes from two Hindi words:

| Word | Say it | Meaning |
|:---:|:---:|:---:|
| **अर्थ** | *arth* | money |
| **सेतु** | *setu* | bridge |

Arthsetu is **a bridge to a smaller AI bill**. That is why the logo is a gold coin on a bridge.

<br>

## 💸 The problem

Many teams choose one strong AI model when they launch, and they never look at that choice again. Then they pay the highest price for every job, even for simple work like sorting emails. They also miss discounts that AI companies already offer.

| What teams do | What it costs them |
|---|---|
| Use one expensive model for everything | Easy work costs as much as hard work |
| Send the same long instructions every time | They miss the discount for repeated text |
| Ask for every answer right now | They miss the half price for work that can wait |
| Never check prices again | Newer and cheaper models pass them by |

Arthsetu finds this waste in about one minute. There is no login.

<br>

## 🎬 Demo video

<div align="center">

<a href="https://cdn.jsdelivr.net/gh/Saket207/arthsetu@main/docs/arthsetu-demo.mp4"><img src="docs/images/demo-poster.webp" alt="Play the Arthsetu demo video" width="85%"></a>

*Press the picture to play it. 5 minutes 41 seconds, with voice and captions. [Download the video](docs/arthsetu-demo.mp4)*

</div>

<br>

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/home.webp" alt="Home page with a retro calculator that prints an AI bill"><br><b>Home page.</b> The calculator really works. Press its keys.</td>
    <td width="50%" valign="top"><img src="docs/images/form.webp" alt="The form, with a text box for the AI helper and the new bill on the right"><br><b>The form.</b> Write in your own words, then check the numbers. The new bill changes while you type.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/report.webp" alt="Top of a report: You could pay 88 percent less for AI"><br><b>The report.</b> It starts with one clear sentence and a short film.</td>
    <td width="50%" valign="top"><img src="docs/images/share.webp" alt="Share section with a ready LinkedIn text and a preview picture"><br><b>Sharing.</b> The text and the picture are ready to post.</td>
  </tr>
</table>

**On a phone:**

<div align="center"><img src="docs/images/phone.webp" alt="Four phone screens: home page, report, dashboard and the 12-month chart" width="90%"></div>

<br>

## 🔧 How it works

```mermaid
flowchart LR
  A["✍️ You write how<br/>you use AI"] --> B["🤖 AI fills in<br/>the form"]
  B --> C["👀 You check<br/>the numbers"]
  C --> D["🧮 Plain code<br/>does the maths"]
  D --> E["📊 You get<br/>a report"]
  E --> F["🔗 You share it<br/>with your team"]
```

1. **Tell us how you use AI.** For example: *"Our support chatbot uses GPT-4o and handles 2,000 chats a day."* You can also fill in the form yourself, or add a usage file from OpenAI or Anthropic.
2. **The AI helper fills in the form.** It copies what you wrote. If something is missing, we use a normal value and mark it **"Our guess"**.
3. **You check the numbers.** Nothing is saved or sent as a report until you say so.
4. **Our code works out your savings.** The AI does not do any maths. The same numbers always give the same answer.
5. **You get a report with its own link.** Anyone with the link can open it. It never shows your email or your company name.

> [!NOTE]
> If the AI helper is off or slow, the website still works. You fill in the form by hand and get the same report.

<br>

## 📊 Every chart, explained

These pictures use one example company with four AI jobs. It pays **$4,554** a month and could pay **$562**. You can [open this report](https://arthsetu-seven.vercel.app/r/mKQJc4al4a8) and click everything yourself.

### The short film

Your bill as a 24-second story: the problem, where the money goes, the fix, and the result. It is drawn from your own numbers, and you can save it as a video file.

<div align="center"><img src="docs/images/story-film.webp" alt="A short film that shows the bill, the most expensive job, the four changes and the money kept in one year" width="80%"></div>

### The live dashboard

Choose a topic, and the number, the story and the chart change together. Every view tells you three things: **the problem**, **the fix**, and **what to do next**.

<div align="center"><img src="docs/images/dashboard-live.webp" alt="The dashboard moving between charts" width="90%"></div>

<br>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/chart-steps.webp" alt="Step chart from $4,554 to $562"><br>
      <b>1. Step by step</b><br>
      <b>Question:</b> How does the bill get smaller?<br>
      Read it from left to right. The red block is today's bill. Each block in the middle is one change that takes money off. The last block is your new bill.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/chart-best-jobs.webp" alt="Bar chart of savings for each job"><br>
      <b>2. Best jobs to fix</b><br>
      <b>Question:</b> What should we change first?<br>
      The longest bar gives the most money back. Start at the top and go down.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/chart-cost.webp" alt="Ring chart with the cost of each job"><br>
      <b>3. Cost of each job</b><br>
      <b>Question:</b> Where does the money go?<br>
      Each piece of the ring is one job. A small change in a big piece saves more than a big change in a small piece.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/chart-today-after.webp" alt="Bars that compare the price of each job today and after the changes"><br>
      <b>4. Today and after</b><br>
      <b>Question:</b> How much does each job change?<br>
      The striped bar is today's price. The blue bar is the new price. A long striped bar with a short blue bar is a big win.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/chart-reading-writing.webp" alt="Ring chart that compares text the AI reads with text it writes"><br>
      <b>5. Reading or writing</b><br>
      <b>Question:</b> Do we send too much text, or get answers that are too long?<br>
      AI companies charge for both. This ring shows which one costs you more.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/chart-companies.webp" alt="Bars that compare six AI companies"><br>
      <b>6. Company by company</b><br>
      <b>Question:</b> What if we use only one AI company?<br>
      Blue bars can do all your jobs. Grey bars look cheap, but they can't do every job, and we say so.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/chart-models.webp" alt="Bars that compare single AI models"><br>
      <b>7. Model by model</b><br>
      <b>Question:</b> What if we use one model for everything?<br>
      It is simple, but you pay the high price for easy work too. This chart shows how much that costs.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/chart-one-job.webp" alt="Bars with the model used today and cheaper choices for one job"><br>
      <b>8. One job, up close</b><br>
      <b>Question:</b> What should change in this job?<br>
      Red is the model you use today. Gold is our choice. Every job has its own view.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/year.webp" alt="Line chart for 12 months with two sliders"><br>
      <b>9. The next 12 months</b><br>
      <b>Question:</b> What happens if we do nothing?<br>
      The red line is spending with no change. The blue line is spending after the changes. The gold space is the money you keep. Move the sliders to see what happens if you use more AI.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/every-job.webp" alt="Table that compares every job today and after"><br>
      <b>10. Every job, side by side</b><br>
      <b>Question:</b> Why is this model better?<br>
      Press <b>Why?</b> to see the reason in one sentence, and the three cheapest models that are good enough.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/plan.webp" alt="A to-do list with savings for each change"><br>
      <b>11. Your plan</b><br>
      <b>Question:</b> What do we do this week?<br>
      A to-do list, with the biggest saving first. Remove a job, and the new bill changes at once.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/waiting-clock.webp" alt="A counter that shows the money lost by waiting"><br>
      <b>12. The Waiting Clock</b><br>
      <b>Question:</b> What does waiting cost us?<br>
      It counts the money lost since the report was made. This picture shows the clock after three days.
    </td>
  </tr>
</table>

**One colour, one meaning.** Red is today's bill, blue is the new bill, and gold is money you keep. Every bar also has its name and number, so you never need to see colour to understand a chart. Most charts also have a small **"i" button** that explains them in easy words.

<br>

## ✅ All features

### What the project had to do

This project started as a take-home assignment for a web development internship. These six features were required, and all six are done.

| Required feature | How Arthsetu does it |
|---|---|
| Describe your AI use | A form with up to 10 jobs. It remembers your numbers if you close the page. |
| Plain-English input with AI | Google Gemini reads your text and fills in the form. Guesses are marked. |
| Cost engine | Tested TypeScript code with four ways to save, and no double counting. |
| Results page | Big numbers, reasons, three choices for each job, and charts. |
| Email, storage and protection | Supabase database, report by email, request limits and a daily spending limit. |
| Shareable link | Every report has its own link and its own preview picture. |

### Bonus features

The assignment also had five optional ideas. Four are done.

| Bonus idea | Status |
|---|---|
| Fill in the form from an OpenAI or Anthropic usage file | ✅ Done. The file is read in your browser and is never uploaded. |
| Email people when a price change affects their savings | ✅ Done. It checks once a week, and every email has a link to stop. |
| A small calculator for other websites | ✅ Done. It is one line of code. |
| A launch post | ✅ Done. See [LAUNCH_POST.md](LAUNCH_POST.md). |
| Try your own prompt on two models, side by side | ❌ Left out on purpose. [Here is why](#what-we-left-out-and-why). |

<br>

## ✨ Extra features nobody asked for

These were **not in the assignment**. I added them because they make the report easier to understand and harder to ignore.

| Extra feature | What it does | Why it helps |
|---|---|---|
| ⏳ **The Waiting Clock** | Counts the money lost since the report was made. Press **"We fixed it"**, and it counts the money you keep. Everyone with the link sees the same clock. | Many reports are read once and forgotten. A running clock gives the team a reason to act today. |
| 🎞️ **A film of your own bill** | Turns your numbers into a short story that you can save as a video. | A manager can understand it in 24 seconds. |
| 🎚️ **"What if" sliders** | Change how much AI you use, and the whole report changes with it. | You can plan for growth, not only for today. |
| 🗓️ **12-month view** | Shows spending with the changes and without them. | Small monthly numbers become easy to understand. |
| 🏢 **Company and model comparison** | Shows the cost of using only one company or only one model. | It answers the next question every team asks. |
| ☑️ **A plan you can tick** | Puts the changes in order and says how much work each one is. | Engineers know where to start. |
| 🔢 **A calculator that works** | The calculator on the home page does real sums. | It is fun, and it shows what the site is about. |
| 📣 **Ready texts for five places** | LinkedIn, X, WhatsApp, email, and Slack or Teams, each with a preview. | You don't have to write the post yourself. |
| ℹ️ **"i" buttons** | Explain the fields and charts in easy words. | You don't need to be an engineer. |
| 🛟 **Works when things break** | If the database is down, the report still opens in your browser. | You never lose your result. |
| ♿ **Made for everyone** | Works with a keyboard and on small phones, and stops moving if your device asks for less motion. | More people can use it. |

<br>

## 🧮 How the savings are calculated

There are **four ways to save**. We always use them in the same order, and each one works only on the money that is left. So nothing is counted twice.

| Step | What changes | In the example |
|:---:|---|---:|
| | **Today's bill** | **$4,554** |
| 1 | **Use a cheaper model** that is still good enough for the job | −$3,792 |
| 2 | **Send easy work to a small model** and keep hard work on the better one | −$60 |
| 3 | **Pay less for repeated text**, such as instructions that never change (*prompt caching*) | −$95 |
| 4 | **Run work later** at a lower price when nobody is waiting (*batch*) | −$45 |
| | **New bill** | **$562** |

**The rules we follow:**

- **Official prices only.** Every price has a link to the company's own page in [PRICING_SOURCES.md](PRICING_SOURCES.md).
- **Quality comes first.** You choose the quality you need. We never suggest a model below that level. The levels come from public tests, listed in [MODEL_TIERS.md](MODEL_TIERS.md).
- **No invented savings.** If your setup is already good, the report says so.
- **Meterline is separate.** Its 20% discount is shown on its own and never mixed into your savings.

> [!IMPORTANT]
> The results are estimates, not promises. Test a new model on your own work before you change it.

<br>

## 🏗 Architecture

The website, the backend and the report pages are one Next.js app.

```mermaid
flowchart TB
  subgraph Browser["🖥️ Your browser"]
    Form["Form and<br/>usage file reader"]
    Report["Report, charts<br/>and film"]
  end

  subgraph App["▲ Next.js on Vercel"]
    Intake["/api/intake<br/>text → form"]
    Reports["/api/reports<br/>calculate and save"]
    Leads["/api/leads<br/>send the report"]
    Alerts["/api/price-alerts<br/>once a week"]
    Engine["🧮 Cost engine<br/>and price list"]
  end

  Gemini["🤖 Google Gemini"]
  DB[("🗄️ Supabase<br/>Postgres")]
  Mail["✉️ Resend"]

  Form -->|your text| Intake --> Gemini
  Intake -->|limits and budget| DB
  Form -->|your numbers| Reports
  Reports --> Engine
  Reports --> DB
  DB --> Report
  Report -->|email address| Leads
  Leads --> DB
  Leads --> Mail
  Alerts --> Engine
  Alerts --> DB
  Alerts --> Mail
```

### What each tool does

| Tool | Job | Why this one |
|---|---|---|
| **Next.js 16 + React 19** | Website and backend | One project for pages, API and preview pictures |
| **TypeScript** (strict) | Language | Finds mistakes before the code runs |
| **Tailwind CSS 4** | Design | Small and fast, with no UI library |
| **Zod 4** | Checks all data | Nothing enters the app without a check, not even the AI's answer |
| **Supabase** (Postgres) | Database | Safe counting for limits and the daily budget |
| **Google Gemini** | Reads your text | Cheap, fast, and answers in a fixed format |
| **Resend** | Sends email | One simple request, no extra library |
| **Vitest 5** | Tests | Fast, with no real API calls |
| **Vercel** | Hosting | Runs the site and the weekly price check |

There is no chart library, animation library or 3D library. The charts are HTML, CSS and SVG, and the film is drawn on a canvas.

### Safety

- **Keys stay on the server.** They are never sent to the browser.
- **The AI budget has a hard limit.** The app can't spend more than $5 a day on AI. When the limit is reached, the form still works by hand.
- **Request limits** stop people from overloading the site. We save a scrambled code, never the real IP address.
- **Private data stays private.** Emails are in a separate table that report pages never read.

### Folders

```text
arthsetu/
├── src/
│   ├── app/                 Pages and API routes
│   │   ├── page.tsx         Home page
│   │   ├── r/[id]/          Report page and its preview picture
│   │   ├── embed/           The small calculator for other websites
│   │   └── api/             intake, reports, leads, price-alerts
│   ├── components/
│   │   ├── home/            Parts of the home page
│   │   ├── form/            The form and the usage file reader
│   │   ├── report/          Charts, film, clock, plan and sharing
│   │   └── ui/              Small shared parts, such as the "i" button
│   └── lib/
│       ├── engine.ts        The cost engine: all the maths is here
│       ├── catalog.ts       All models, prices and quality levels
│       ├── story.ts         The text and numbers for each chart
│       ├── waiting.ts       The Waiting Clock
│       ├── *.test.ts        Tests, next to the code they check
│       └── server/          Database, email and AI. Never in the browser
├── supabase/migrations/     Two SQL files that create the database
├── public/widget.js         The one-line widget
└── docs/images/             Pictures in this README
```

The full story, step by step, is in **[ARCHITECTURE.md](ARCHITECTURE.md)**.

<br>

## 🟢 Is the live link working?

**Yes: [arthsetu-seven.vercel.app](https://arthsetu-seven.vercel.app)**

The "live website" badge at the top of this page checks the site by itself. The main parts were also tested on the live site on **20 December 2026**:

| Part | Result |
|---|:---:|
| Home page opens, with no login | ✅ |
| AI helper fills in the form (about 5 seconds) | ✅ |
| A report is created, saved and opens with its own link | ✅ |
| Preview picture shows the right numbers | ✅ |
| "We fixed it" stops the clock, and undo starts it again | ✅ |
| Report email is sent | ✅ to test addresses ([see limits](#-known-limits)) |
| Phone screen, with no sideways scrolling | ✅ |

<br>

## 🚀 Run it on your computer

**You need:** [Node.js](https://nodejs.org) 22 or newer, and [Git](https://git-scm.com).

### Step 1: Copy the project

```bash
git clone https://github.com/Saket207/arthsetu.git
cd arthsetu
```

### Step 2: Install

```bash
npm install
```

### Step 3: Start

```bash
npm run dev
```

Open **http://localhost:3000**. That's it!

> [!TIP]
> You don't need any keys to start. The form, the charts and the maths all work. Without keys, the AI helper is off, and reports open on the page but are not saved.

### Step 4: Turn on every feature (optional)

Make your own settings file:

```bash
cp .env.example .env.local
```

Then add the services you want. All three have a free plan.

| Service | Turns on | What to do |
|---|---|---|
| [Supabase](https://supabase.com) | Saved reports and links | Create a project. In the **SQL editor**, run [`0001_init.sql`](supabase/migrations/0001_init.sql), then [`0002_waiting_clock.sql`](supabase/migrations/0002_waiting_clock.sql). Copy the project URL and the **service role** key. |
| [Google AI Studio](https://aistudio.google.com) | The AI helper | Create an API key. It also needs Supabase, because the daily budget is stored there. |
| [Resend](https://resend.com) | Emails | Create an API key. To email other people, verify your own domain. |

Restart `npm run dev` after you change this file.

<details>
<summary><b>All settings, explained</b></summary>

<br>

| Setting | When you need it | What it does |
|---|---|---|
| `SUPABASE_URL` | To save reports | Address of your Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | To save reports | Secret database key. Only the server uses it |
| `GEMINI_API_KEY` | For the AI helper | Key from Google AI Studio |
| `GEMINI_MODEL` | Optional | Default is `gemini-3.5-flash-lite`. It must be in our price list |
| `AI_INTAKE_ENABLED` | Optional | Write `false` to turn the AI helper off |
| `LLM_DAILY_BUDGET_USD` | Optional | Most money the AI may cost in a day. Default 4, never more than 5 |
| `RESEND_API_KEY` | For emails | Key from Resend. Without it, we save the address but send no email |
| `EMAIL_FROM` | For emails | Sender, such as `Arthsetu <reports@yourdomain.com>` |
| `RATE_LIMIT_SALT` | On a live site | Random text (16+ letters) that scrambles IP addresses |
| `CRON_SECRET` | For price-change emails | Random text (16+ letters) that protects the weekly check |
| `SITE_URL` | Optional | Address of your site. Vercel finds it by itself |

Make a random secret with this command:

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
```

Never put `.env.local` on GitHub. This project already ignores it.

</details>

### Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site while you work |
| `npm test` | Run all 49 tests |
| `npm run lint` | Look for code problems |
| `npm run typecheck` | Check the types |
| `npm run build` then `npm start` | Build and run the final version |

<br>

## 🌍 Put it online

1. **Fork** this project on GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import your fork. Vercel finds Next.js by itself.
3. Add your settings under **Environment Variables**. Leave out `SITE_URL`, and use new random text for `RATE_LIMIT_SALT` and `CRON_SECRET`.
4. Press **Deploy**.

[`vercel.json`](vercel.json) starts the weekly price check. After this, every push to `main` updates your site. GitHub also runs the lint, type and test checks on each push.

<br>

## 🤝 Use it in your own project

**Arthsetu is open for everyone.** People and companies may use, change and share this code for free. A link back to this project is welcome.

### Add the calculator to your website

Put this line where you want the calculator:

```html
<script src="https://arthsetu-seven.vercel.app/widget.js" async></script>
```

### Make it your own

| I want to… | Change this file |
|---|---|
| Add a model or update a price | [`src/lib/catalog.ts`](src/lib/catalog.ts), and write the source in [PRICING_SOURCES.md](PRICING_SOURCES.md) |
| Change how savings work | [`src/lib/engine.ts`](src/lib/engine.ts) |
| Change names and labels | [`src/lib/labels.ts`](src/lib/labels.ts) |
| Change the "i" button texts | [`src/lib/help.ts`](src/lib/help.ts) |
| Change the colours | [`src/app/globals.css`](src/app/globals.css) |

### Help to make it better

1. Fork the project and make a branch: `git checkout -b feat/my-idea`
2. Make your change.
3. Check it: `npm run lint`, `npm run typecheck` and `npm test`
4. Use a clear message, such as `fix: show the right price for batch work`
5. Open a pull request and say what you changed and why.

Found a wrong price or a bug? Please [open an issue](https://github.com/Saket207/arthsetu/issues). For a price, add the link to the official page.

<br>

## 🧠 Decisions

Five choices I made, and what each one costs.

**1. The AI only fills in the form. Plain code does all the maths.**
An AI could guess the savings directly, but nobody trusts a number that changes each time you ask. Our code always gives the same answer, and tests check it. *The cost:* the AI can't answer "what if" questions, so the report has sliders for that.

**2. The four ways to save always run in the same order.**
Each one works on the money left by the one before, so the parts always add up. *The cost:* the total looks smaller than adding up every best case. In a few rare cases, a different order could save a little more.

**3. When we are not sure, we show the smaller saving.**
We use the price changes that Google announced for January 2027, and DeepSeek's higher busy-hour price. If a company already gives you a discount by itself, we count it in today's bill and don't sell it back to you. *The cost:* the savings look less exciting. But a promise that is too big loses trust.

**4. Model quality comes from one public index.**
The Artificial Analysis Intelligence Index scores models from all six companies on one scale. We compared it with Arena, another public ranking. *The cost:* where "good" starts for each type of work is our own judgment. [MODEL_TIERS.md](MODEL_TIERS.md) explains each choice.

**5. Saved reports always use the newest prices.**
We save your numbers and work out the report again when someone opens it. So a shared link never shows old prices. *The cost:* an old screenshot and the live page can be different after a price change.

### What we left out, and why

**Trying your own prompt on two models.** With a free Gemini key, the stronger models refused the calls or needed up to 50 seconds. A feature that fails for most visitors loses trust, so the report asks you to test a new model on your own work instead.

<br>

## 📌 Known limits

- **Email on the live demo.** It uses Resend's free test sender, which can deliver only to the project owner. With your own domain, it can send to everyone.
- **Usage files.** OpenAI and Anthropic don't publish the exact format. If we can't read your file, the site tells you and does not guess.
- **Quality levels are general.** A public index can't know your work, so always test first.
- **Prices change.** They were last checked on 21 December 2026.
- **The report page is heavy on phones.** On 21 December the home page scored 85 to 90 for mobile speed in Lighthouse, and the report page scored 78 to 79. Both scored 100 for accessibility and best practices.
- **The clock is open.** There are no accounts, so anyone with the link can press "We fixed it". Anyone can also undo it.

<br>

## 📚 More documents

| Document | What is inside |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | How every part works, and how it could grow |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price and where it comes from |
| [MODEL_TIERS.md](MODEL_TIERS.md) | How we decide that a model is good enough |
| [PROMPTS.md](PROMPTS.md) | The exact instructions we give the AI |
| [TESTS.md](TESTS.md) | All 49 tests and what they prove |
| [LANDING_COPY.md](LANDING_COPY.md) | The words on the home page |
| [LAUNCH_POST.md](LAUNCH_POST.md) | The launch post |
| [GTM.md](GTM.md) | Who it is for and how it gets its first 100 users |
| [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) | What a customer is worth to Meterline, with the math |
| [METRICS.md](METRICS.md) | The numbers we would watch |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Who we contacted and what they said |
| [BUILD_LOG.md](BUILD_LOG.md) | What happened on each day |
| [RETRO.md](RETRO.md) | The hardest bug, a changed decision, and how AI tools were used |

<br>

## 🙏 Credits

Made by **[Saket](https://github.com/Saket207)**.

Photos on the home page are from [Pexels](https://www.pexels.com/license/). The people in them are not our customers. Meterline is a fictional company. The names and logos of AI companies belong to their owners, and this project is not connected to them.

<div align="center">

<br>

**[Find out what you could save →](https://arthsetu-seven.vercel.app)**

<sub>अर्थ + सेतु &nbsp;·&nbsp; a bridge to a smaller AI bill</sub>

</div>
