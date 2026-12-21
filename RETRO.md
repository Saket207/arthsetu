# Retro

## 1. The hardest bug I hit, and how I found it

On Day 2 I pasted a long description into the form, pressed "Fill in the form for me", and nothing happened. There was no error and no filled form.

**What I suspected first:** that I was on the wrong page. I had a design mockup open on one port and the real site on another, and the button in the mockup does nothing. That was partly true, but the real site had the problem too.

**What we tried:** we timed the real requests to Google. Earlier the answers came in about 2 seconds. That night they needed around 10 seconds, and my code stopped waiting after 8. So the AI was working, but we hung up before it answered.

Then there was a second bug on top of the first. When the AI failed, the page scrolled down to the empty form, so the error message was off the screen. The app was telling me what was wrong, and I couldn't see it.

**What worked:** the app now waits up to 20 seconds and tries again when Google is busy. The page stays where it is and shows the message in a yellow box. The same long text, with six jobs in it, then filled in correctly two times out of two.

What I took from it is that a hidden error message is worse than the error. The timeout took minutes to fix. Not seeing the message is what made it hard.

## 2. A decision I reversed

I started with Gemini 3.8 Flash for reading the user's text. It was the stronger model, and I thought a stronger model would mean fewer mistakes.

On Day 1 it didn't work at all. Google kept answering "503, high demand". We tested both models at the same time: 3.8 Flash worked 0 times out of 12, and the smaller 3.5 Flash-Lite worked 4 times out of 5 and took about 2 seconds.

I was worried that the small model would be less accurate, and at first it was. It got 82 of 94 fields right in our test. But most of the errors were about numbers it had to calculate or guess. When we took that work away from the AI and gave it to normal code, it got 94 of 94 on the same texts and 93 of 94 on new ones.

So I changed my mind for two reasons. A good model that doesn't answer is no use to a visitor who tries the tool once. And the job was only reading, so it didn't need a strong model. It also became cheaper: the most one request can cost went from about $0.025 to $0.007.

It's a bit funny, because this is exactly what my own tool tells people. I had picked a bigger model than the job needed.

## 3. How my intake prompt evolved

The first version asked the AI to return the final form, with requests per month already worked out. This input broke it:

> Humara chatbot GPT-4o mini pe chalta hai, roz 1000 conversations hoti hain, system prompt short hai. Cost sabse important hai.

It means: our chatbot runs on GPT-4o mini, we get 1,000 conversations a day, the system prompt is short, and cost matters most. The right number is 1,000 chats × 30 days × 4 calls in each chat = 120,000 calls a month. The AI returned 12,000, both times we ran it. It understood the Hinglish perfectly. It just got the multiplication wrong by ten times, and that makes the whole report wrong by ten times.

**Second version:** the prompt says "do not multiply or convert, our code does that". The AI returns the count, the period and the unit as three separate fields, for example 1000, day, conversation. The code multiplies them.

**Third version:** the AI was still filling in missing things, like how much of the text repeats, and its guesses were different each time. Now it must return null for anything the user didn't say. The code fills the gap with a fixed value and marks it "Our guess". If the user gives no volume at all, the box stays empty and asks them to fill it in.

So the prompt moved from "work this out" to "copy what you see". The full text is in [PROMPTS.md](PROMPTS.md).

## 4. How I used AI coding tools

I used **Claude Code** for most of this project, and I want to be clear about how much. It wrote most of the code, the tests and the first drafts of the documents, including this file and the build log, from our chat history and the git log. I also used design tools connected to it for ideas (21st.dev and a UI skill), and ElevenLabs for the voice in the demo video.

My part was deciding what to build and what to reject, trying everything myself in the browser, setting up Supabase, Gemini, Resend and Vercel, and pushing back when something looked wrong.

**What I didn't trust it with:** the maths inside the product. No AI calculates any money in Arthsetu. I also didn't accept prices from its memory. Every price has an official link, and all of them were compared with those pages on 18 and 21 December.

**One time it was wrong and I caught it:** on Day 1 I tested a clothing store example and the report said "cut your bill by 96%". Claude Code told me the report was correct, because its own check gave the same totals. I still didn't believe it and asked for a full accuracy check. That check found that we were selling people a discount they already had. OpenAI and three other providers cache repeated text automatically, so it belongs in today's bill. The saving went from $8,498 to $5,461 a month. The maths had been right the whole time, but the assumption under it was wrong.

## 5. Self-rating

| Area | Score | Why |
|---|:---:|---|
| Discipline | 6 | I pushed work on every day from Day 1 to Day 4, but I worked late at night in big blocks and left the customer calls too late. |
| Code quality | 7 | It is strict TypeScript with 49 tests and a clean split between the maths and the pages, but the report page still loads too much code for a phone. |
| Design sense | 8 | I rejected three designs before this one, and I think the retro calculator makes people remember the site. |
| Problem-solving | 7 | I noticed when results looked wrong and kept asking until we found the reason, but I needed AI help to find the exact cause in the code. |
| Product thinking | 7 | The Waiting Clock and the easy English come from thinking about who reads the report, but I built most of it before I had spoken to a single real customer. |

The last point is the one I would change. If I did this week again, I would send the 46 emails on Day 1, before writing any code. The one team that said no told me that their AI costs are private, and that is useful to know before you design a report people are supposed to share. I was lucky that the report already hid the email and the company name.

I would also start with a smaller report. I kept adding charts because each one looked useful, and the page became slower on phones: the report scores about 78 for speed on mobile, while the home page scores 85 to 90. I would rather have fewer charts and a faster page.
