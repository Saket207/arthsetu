# Unit economics

Meterline is fictional, so every number here is an assumption, written down so it can be changed.

## What one customer is worth to Meterline

**Assumptions**

- A typical customer from this tool spends **$8,000 a month** at list prices. That is the middle of the $2,000 to $30,000 group in [GTM.md](GTM.md).
- Meterline gives **20% off list price** (the brief says to assume this). The customer pays $6,400 a month.
- Meterline buys committed capacity from the providers at about **32% off list**. So its cost is $5,440 a month.
- Contract: **12 months**. **75%** of customers renew for a second year.

**The math**

| | Per month | Per year |
|---|---|---|
| Customer pays Meterline | $6,400 | $76,800 |
| Meterline pays providers | $5,440 | $65,280 |
| **Gross profit** | **$960** | **$11,520** |

Gross margin: $960 / $6,400 = **15%**.

Value over two years: $11,520 + (75% × $11,520) = **about $20,000 of gross profit per customer.**

## Customer acquisition cost for each channel

The tool is free, so the main cost is time. I count time at **$40 an hour**. Customer numbers use the funnel below: **1 paying customer per 333 reports**.

| Channel (from GTM.md) | Cost to run | Reports | Customers | CAC |
|---|---|---|---|---|
| Show HN and Product Hunt launch | 10 hours = $400 | 400 | 1.2 | **$330** |
| Answering Reddit and HN threads | 5 hours a week for a month = $800 | 200 | 0.6 | **$1,330** |
| Price-change posts | 3 hours a month = $120 | 100 | 0.3 | **$400** |
| Blogger widget | 15 hours to reach 20 bloggers = $600 | 150 a month, and it keeps going | 0.45 a month | **$1,330 the first month, less after** |
| Meterline gateway data posts | 8 hours a month = $320 | 300 | 0.9 | **$360** |
| Meterline sales team sends a report | 1 hour per prospect = $40 | 1 | 0.2 (a warmer lead) | **$200** |

Sales calls cost extra: about 2 hours of a sales person per call, at $60 an hour, is $120 a call. With 5 calls per customer, that adds **$600** per customer.

So the full CAC is roughly **$800 to $1,900**. Against $11,520 of gross profit in year one ($960 a month), a customer pays back their CAC in **1 to 2 months**.

## The conversion rates needed

The funnel: **report → savings over $1,000 a month → call booked → paying customer.**

| Step | Rate I assume |
|---|---|
| Reports with savings over $1,000 a month | 15% |
| Of those, call booked | 10% |
| Of those calls, paying customer | 20% |

So 1,000 reports give 150 big-savings reports, 15 calls and **3 customers**. That is 1 customer per 333 reports.

**Break-even:** on average, one report costs about $1.64 of time (the first five channels together: $1,640 for 1,000 reports). For a call-to-customer rate *r*:

- reports per customer = 1,000 / (150 × 10% × *r*) = 66.7 / *r*
- marketing cost per customer = $1.64 × 66.7 / *r* = $109 / *r*
- sales cost per customer = $120 / *r*
- full CAC = **$229 / *r***

At *r* = 20%, CAC is $1,145. CAC only reaches one year of gross profit ($11,520) when *r* falls to **2%, or 1 call in 50**. So the tool makes money for Meterline as long as at least 1 call in 50 becomes a customer.

## What must be true for $1M ARR in 18 months

ARR here means what customers pay Meterline in a year.

- $1,000,000 / $76,800 per customer = **13 paying customers** at the typical size.
- With 75% renewal and some losses, aim for **16 customers signed**.
- At 3 customers per 1,000 reports, that needs **about 5,300 reports in 18 months**, so **about 300 reports a month**.

What has to be true:

1. **Traffic:** about 300 reports a month, every month, which needs a new launch or price change to post about most months.
2. **Customer size:** at $3,000 a month instead of $8,000, Meterline needs **35** customers and about 12,000 reports.
3. **Trust:** 10% of big-savings users must book a call, so the numbers must hold up when an engineer checks them.
4. **Sales:** 1 in 5 calls must close. At 1 in 10, the reports needed double.

The weakest point is number 2. A free tool attracts many small users, and Meterline needs the few big ones.
