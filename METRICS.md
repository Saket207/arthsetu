# Metrics

People use Arthsetu a few times a year, when a bill jumps or a new model launches, so daily users is the wrong number. What matters is whether the right teams find real savings and talk to Meterline.

## North Star metric

**Qualified reports per week: reports that show savings of $1,000 a month or more, where the person saved the report with their email.**

Why this one:

- It only counts teams big enough to matter to Meterline. A report showing $12 of savings is useful to that person, but it is not a lead.
- The saved email shows the person trusted the numbers enough to keep them.
- It moves with both product quality and distribution. Page views move with distribution only.

## 3 input metrics that drive it

1. **Report completion rate**: of people who start the form or the plain-English box, how many reach a report. If the intake is confusing, this drops.
2. **Share of reports with big savings**: of all reports, how many show over $1,000 a month. This tells us if we reach the right teams, the ones in [GTM.md](GTM.md).
3. **Save rate on big-savings reports**: of reports over $1,000 a month, how many people save them with their email. This tells us if they trust the numbers.

North Star = reports started × completion rate × big-savings share × save rate.

## What I would track first

In this order, with simple events and no personal data:

1. **Funnel events:** home page opened, form or AI box started, report created, email saved, "talk to Meterline" clicked. Without these, nothing else can be measured.
2. **Savings band of each report** (under $50, $50 to $1,000, over $1,000), so the big-savings share can be counted.
3. **Intake result:** AI worked, AI failed and the form was shown, or AI never used. If the AI fails often, users see the fallback and some leave.
4. **Where the visitor came from** (HN, Reddit, widget, shared link), so each channel in GTM.md can be judged.
5. **Shared report opened by someone new**, for the growth loop.

## Numbers that would make me change direction

- **Under 5% of reports show big savings after 1,000 reports.** Then the tool reaches hobby users, not teams. I would change where it is posted and what the launch post says.
- **Under 3% of big-savings reports are saved.** Then people do not trust the numbers. I would make the sources and the step-by-step math more visible before doing any more marketing.
- **Under 2% of big-savings reports lead to a booked call.** Then the report helps people but does not create leads. I would test a stronger offer, for example "Meterline checks your numbers for free in 15 minutes".
- **More than 30% of AI intakes fail** and fall back to the form. Then I would fix the prompt or the model before anything else, because the plain-English box is the easiest way in.
