import { Estimator } from "@/components/form/Estimator";
import { BridgeEnd } from "@/components/home/BridgeEnd";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { People } from "@/components/home/People";
import { PriceBoard } from "@/components/home/PriceBoard";
import { ReportSection } from "@/components/home/ReportSection";
import { WordKeys } from "@/components/home/WordKeys";
import { ProviderLogo, ProviderLogoShapes } from "@/components/ui/ProviderLogo";
import { CATALOG_VERSION, MODELS, PROVIDER_LABELS, PROVIDERS } from "@/lib/catalog";
import { CACHE_HIT_RATE } from "@/lib/engine";
import { EXAMPLE_REPORT } from "@/lib/example";
import { formatRate } from "@/lib/format";
import { billSteps } from "@/lib/insights";
import { LEVER_LABELS } from "@/lib/labels";
import "./home.css";

const FAQ = [
  {
    q: "Do you save my data?",
    a: "We save only what your report link needs: the AI models, the numbers and the job names you typed. We do not save the text you write to describe your work. It goes once to Google's Gemini AI, which fills in the form. We save your email and company only if you give them to us. People who open your report never see them.",
  },
  {
    q: "Are the numbers correct?",
    a: `The prices come from the official price page of each AI company (price list: ${CATALOG_VERSION}), and we list every source. Normal computer code does the maths, not AI, so the same numbers always give the same answer. The result is still an estimate. It depends on the numbers you type and on a few guesses, such as ${CACHE_HIT_RATE * 100}% of requests getting the discount for repeated text. Every report lists these guesses.`,
  },
  {
    q: "How do you know a cheaper model is good enough?",
    a: "We use scores from public tests (the Artificial Analysis Intelligence Index, checked against the Arena rankings). Hard work, like writing code, needs a higher score than easy work, like sorting emails. We suggest only models that reach the quality you choose, and never one that costs more than yours. Always try a new model on your own work before you switch.",
  },
  {
    q: "Do I have to change my AI company?",
    a: "No. For each job we show up to three choices, and we tell you which ones stay with the company you use today. Sometimes you can keep the same model and save money just by turning on its discounts.",
  },
  {
    q: "Who is Meterline, and why is this free?",
    a: "Meterline sells AI use at a lower price and sends each request to the cheapest model that can do the job. This tool is free because it helps Meterline meet companies with large AI bills. If you can't save much, we will tell you.",
  },
];

// Mocked for launch: placeholders until real users say something. Labelled on the page.
const MOCK_QUOTES = [
  { quote: "We used our most expensive AI model just to tag support tickets. We fixed it in one afternoon.", who: "Engineering lead, software company" },
  { quote: "I showed the charts to our finance head. No extra explanation needed.", who: "Technology head, startup" },
  { quote: "Finally, a calculator that shows where its prices come from.", who: "Engineer, finance company" },
];

const CURRENT_MODELS = MODELS.filter((m) => !m.legacy);

export default function Home() {
  return (
    <>
      <ProviderLogoShapes />
      <Hero />

      <section className="makers wrap" aria-label="AI companies we compare">
        <p>We compare prices from</p>
        <ul>
          {PROVIDERS.map((p) => (
            <li key={p}><ProviderLogo provider={p} /> {PROVIDER_LABELS[p]}</li>
          ))}
        </ul>
      </section>

      <section id="estimate" className="wrap section" aria-labelledby="estimate-title">
        <header className="head">
          <h2 id="estimate-title" className="display">What does your AI <em>really cost?</em></h2>
          <p>Write it in your own words or move the sliders. Your new bill changes while you type, with the same maths as the full report.</p>
        </header>
        <Estimator />
      </section>

      <HowItWorks />
      <ReportSection />
      <People />

      <section id="prices" className="section board-band" aria-labelledby="prices-title">
        <div className="wrap">
          <header className="head">
            <h2 id="prices-title" className="display">{CURRENT_MODELS.length} models, <em>one honest price list.</em></h2>
            <p>Choose a job and watch the models race for the lowest price. Point at a model to see its price tag.</p>
          </header>
          <PriceBoard />
          <details className="prices-table">
            <summary>See the full price list as a table</summary>
            <div className="overflow-x-auto">
              <table>
                <caption>US dollars for 1 million tokens, about 750,000 words. From the official price pages, {CATALOG_VERSION}.</caption>
                <thead>
                  <tr><th scope="col">Model</th><th scope="col">Company</th><th scope="col">You send</th><th scope="col">AI writes</th></tr>
                </thead>
                <tbody>
                  {CURRENT_MODELS.map((m) => (
                    <tr key={m.id}>
                      <th scope="row">{m.name}</th>
                      <td>{PROVIDER_LABELS[m.provider]}</td>
                      <td>{formatRate(m.rates.input)}</td>
                      <td>{formatRate(m.rates.output)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="words-title">
        <header className="head-center">
          <h2 id="words-title" className="display">Four words <em>to know</em></h2>
          <p>New to AI? Press a key. These four words are all you need to read your report.</p>
        </header>
        <WordKeys />
      </section>

      <section className="wrap section" aria-labelledby="proof-title">
        <header className="head">
          <h2 id="proof-title" className="display">What teams <em>might say</em></h2>
          <p>These are example quotes, mocked for launch. They are not from real customers.</p>
        </header>
        <div className="quotes">
          {MOCK_QUOTES.map((m) => (
            <figure key={m.who}>
              <blockquote>&ldquo;{m.quote}&rdquo;</blockquote>
              <figcaption>{m.who} (mocked)</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="questions" className="wrap section faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="display">Common <em>questions</em></h2>
        <div>
          {FAQ.map((f, i) => (
            <details key={f.q} name="faq" open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="end" aria-labelledby="end-title">
        <div className="wrap">
          <h2 id="end-title" className="display">See what your bill <em>could be.</em></h2>
          <p>Move the coin over the bridge. It is the same four changes we look for in your bill.</p>
          <BridgeEnd
            today={EXAMPLE_REPORT.currentMonthly}
            yearly={EXAMPLE_REPORT.annualSavings}
            steps={billSteps(EXAMPLE_REPORT).map((s) => ({ name: LEVER_LABELS[s.lever], saving: s.saving, after: s.after }))}
          />
        </div>
      </section>
    </>
  );
}
