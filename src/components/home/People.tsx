import Image, { type StaticImageData } from "next/image";
import { Tilt } from "@/components/ui/Tilt";
import engineer from "@/images/engineer.jpg";
import finance from "@/images/finance.jpg";
import founder from "@/images/founder.jpg";

const PEOPLE: { photo: StaticImageData; alt: string; team: string; line: string; text: string; look: string }[] = [
  {
    photo: finance,
    alt: "A finance manager smiling in an office",
    team: "Finance teams",
    line: "Know what you pay for.",
    text: "See the cost of every AI job in dollars, in words you can repeat in a meeting.",
    look: "person-brick",
  },
  {
    photo: engineer,
    alt: "An engineer thinking next to a laptop",
    team: "Engineering teams",
    line: "Know what to change first.",
    text: "Get up to three cheaper models for each job, and the reason behind every choice.",
    look: "person-gold",
  },
  {
    photo: founder,
    alt: "A founder smiling at a desk",
    team: "Founders",
    line: "Know what you can keep.",
    text: "One link shows your whole bill, the new bill, and how much stays in the company.",
    look: "person-blue",
  },
];

/** Who the tool is for. These are stock photos, so they never stand next to a quote or a name. */
export function People() {
  return (
    <section className="wrap section" aria-labelledby="people-title">
      <header className="head">
        <h2 id="people-title" className="display">Made for the people <em>who get the bill.</em></h2>
        <p>You don&apos;t need to be an engineer. If you can read a phone bill, you can read this report.</p>
      </header>
      <ul className="people">
        {PEOPLE.map((p) => (
          <li key={p.team}>
            <Tilt max={6}>
              <div className={`person ${p.look}`}>
                <Image src={p.photo} alt={p.alt} placeholder="blur" sizes="(min-width: 861px) 390px, 92vw" />
              </div>
            </Tilt>
            <p className="person-team">{p.team}</p>
            <h3 className="display">{p.line}</h3>
            <p className="text-muted">{p.text}</p>
          </li>
        ))}
      </ul>
      <p className="fine">Stock photos from Pexels. The people in them are not our customers.</p>
    </section>
  );
}
