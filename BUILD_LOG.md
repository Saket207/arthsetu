# Build log

One entry per day. I worked with Claude Code, an AI coding tool, on every day of this project. [RETRO.md](RETRO.md) says what I used it for and where it was wrong. Hours are rounded.

## Day 1 -- 2026-12-18
**Hours worked:** 4
**Shipped today:** The whole backend: the price list for six providers, the cost engine, the Supabase tables, the reports API, the AI intake, the leads API and the report email, plus lint, type check and tests on every push. 8 commits. I also had a first version of the website running on my computer, but I didn't push it because I wanted to redesign it.
**Learned:** An AI model can read a sentence well and still get simple multiplication wrong. So now the AI only copies the numbers and our code does the maths. I also learned that OpenAI, Google, DeepSeek and Groq already give a discount for repeated text by themselves. We were counting that as a saving, which was wrong.
**Stuck on:** Gemini 3.8 Flash was overloaded and failed 12 times out of 12, so I moved to Gemini 3.5 Flash-Lite. Then my test report said a shop could save 96%, and I didn't believe it. After the fix, the same shop saves $5,461 a month and not $8,498.
**Tomorrow:** Redesign the home page and the report, then push the frontend.
**Assumptions:** One chat is about 4 AI calls and one agent task is about 10. Anything the user didn't tell us gets a normal value and is marked as our guess.

## Day 2 -- 2026-12-19
**Hours worked:** 3.5
**Shipped today:** The full frontend in 9 commits: the retro home page, the form, the report page with charts and a short film, share texts and preview pictures, usage file import, price change emails, the small widget, and the Waiting Clock, which counts the money lost since the report was made. Also the first README and ARCHITECTURE.
**Learned:** I know what I like only when I see it. A design with a sunset looked nice, but it was too childish for a tool about company money. I also learned that a report which is read once gets forgotten. That's why I added the Waiting Clock.
**Stuck on:** I pressed "Fill in the form for me" and nothing happened. Google needed about 10 seconds that night and my code gave up after 8. The error message was also hidden, because the page jumped away from it.
**Tomorrow:** Deploy, rewrite the README, and find people to talk to.
**Assumptions:** The reader may be a finance person, not only an engineer, so every number and chart is explained in easy English.

## Day 3 -- 2026-12-20
**Hours worked:** 5
**Shipped today:** The site went live on Vercel. New README with every chart explained (1 commit). I sent 46 emails to founders who had launched AI products on Hacker News. I also made the demo video. The voice in it is an AI voice.
**Learned:** Things that work on my computer can still be wrong on the internet. The buttons in my report email opened localhost, and I saw it only when I sent a report to myself and clicked them.
**Stuck on:** Resend's free plan sends email only to my own address until I own a domain. I didn't want to pay for a domain, so I kept the free plan and wrote this limit in the README.
**Tomorrow:** Write the business documents and read the email replies.
**Assumptions:** Teams that just launched an AI product on Hacker News are close to the real customer, so I wrote to them first.

## Day 4 -- 2026-12-21
**Hours worked:** 1
**Shipped today:** GTM, UNIT_ECONOMICS, METRICS, the customer outreach log, the demo video in the README, and the license, in 4 commits. Later in the day: this log, RETRO, and a second check of every price against the official pages. No price had changed since Day 1.
**Learned:** Cold email is slow. Out of 46 emails, 3 people answered: two said yes and one said they keep their AI costs private.
**Stuck on:** The customer conversations. I need three and none is finished yet. The first call is fixed for tomorrow. I should have started looking for people on Day 1, not Day 3.
**Tomorrow:** Take the call and add my notes to CUSTOMER_CONVERSATIONS.
**Assumptions:** The public quality index changed its scores between 18 and 21 December. I kept the 18 December scores, because the order of our models is almost the same. The details are in [MODEL_TIERS.md](MODEL_TIERS.md).
