import Link from "next/link";
import { createClient } from "@/supa/supabase/server";
import { HeroHighlightDemo } from "@/components/Hero";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import { ArrowUpRight, BookOpen, Compass, MapPin, MessagesSquare, Users } from "lucide-react";
import Nav from "@/components/nav/Nav";
import Footer from "@/components/footer/Footer";
import brand from "@/components/brand.module.css";
import styles from "@/components/home.module.css";
import researchTypes from "@/public/ResearchTypes.json";

// Same list the map uses for its research-area filter, so the strip stays in sync with it.
const disciplines = researchTypes.map(({ name }) => name).filter((name) => name !== "Other");

const steps = [
  { number: "01", icon: MapPin, title: "Introduce your work", description: "Add yourself to the map. Share your location, research interests, and the questions or projects you’re exploring. Include an affiliation in your introduction if you have one." },
  { number: "02", icon: Compass, title: "Discover shared interests", description: "Explore profiles across disciplines and locations. Find people whose work connects with yours—or offers a perspective you haven’t considered." },
  { number: "03", icon: MessagesSquare, title: "Start a purposeful conversation", description: "Reach out through the contact details people share. Introduce your idea and what you’d like to explore together, from a research partnership to an exchange of resources." },
];

const possibilities = [
  { icon: Users, tone: "forest", label: "Research", title: "A question meets a collaborator.", text: "Find someone with complementary expertise, a shared interest, or a connection to the community you want to learn with.", example: "A starting point for joint research" },
  { icon: BookOpen, tone: "marigold", label: "Teaching", title: "A reading list finds new voices.", text: "Connect with educators exploring local scholarship, different languages, and perspectives missing from familiar course materials.", example: "A starting point for resource exchanges" },
  { icon: MessagesSquare, tone: "light", label: "Conversation", title: "A shared interest becomes a gathering.", text: "Discover people to approach about a reading group, a discussion, or an event built around a question that matters to you.", example: "A starting point for collective inquiry" },
] as const;

const commitments = ["Develop concepts.", "Question inherited assumptions.", "Contribute original knowledge."];

export default async function Index() {
  const supabase = await createClient();
  await supabase.auth.getUser();

  return (
    <div className={brand.theme}>
      <Nav variant="bold" />
      <main id="main-content">
        <HeroHighlightDemo />

        <section className={styles.disciplines} aria-label="A community across disciplines">
          <div className={`${brand.container} ${styles.disciplinesInner}`}>
            <p className={styles.disciplinesLabel}>Many disciplines. <strong>One open conversation.</strong></p>
            <Link href="/map" className={styles.disciplinesMore} aria-label="Explore all research disciplines">&amp; more <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          {/* Two identical lists side by side; the track slides left by one list's width, then loops seamlessly. */}
          <div className={styles.marquee}>
            <div className={styles.marqueeTrack}>
              {[false, true].map((duplicate) => (
                <ul key={String(duplicate)} className={styles.marqueeList} aria-hidden={duplicate || undefined}>
                  {disciplines.map((discipline) => <li key={discipline}>{discipline}</li>)}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.purpose} aria-labelledby="purpose-heading">
          <div className={`${brand.container} ${styles.purposeGrid}`}>
            <div>
              <p className={brand.eyebrow}>Our purpose</p>
              <h2 id="purpose-heading" className={`${brand.display} ${styles.purposeHeading}`}>Whose knowledge counts? <em>Who gets to decide?</em></h2>
            </div>
            <div className={styles.purposeCopy}>
              <p className={styles.lead}>The questions we ask, the theories we teach, and the evidence we recognize shape whose experiences become visible.</p>
              <p>DSSP challenges colonial legacies in the social sciences by making space for research and teaching grounded in Pakistan’s histories, languages, communities, and lived experiences.</p>
              <Link href="/about" className={brand.inlineLink}>Explore our mission <ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className={brand.container}>
            <ol className={styles.commitments}>
              {commitments.map((item, index) => (
                <li key={item}><span>0{index + 1}</span>{item}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.possibilities} aria-labelledby="why-heading">
          <div className={brand.container}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={brand.eyebrow}>Why join DSSP?</p>
                <h2 id="why-heading" className={brand.display}>Find people who can <em>move your ideas forward.</em></h2>
              </div>
              <p>Make your work visible. Discover what others are exploring. Start a connection with a purpose.</p>
            </div>
            <div className={styles.possibilityGrid}>
              {possibilities.map(({ icon: Icon, tone, label, title, text, example }) => (
                <article className={`${styles.possibilityCard} ${styles[tone]}`} key={label}>
                  <div className={styles.possibilityTop}>
                    <span className={styles.possibilityIcon}><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                    <span className={styles.possibilityLabel}>{label}</span>
                  </div>
                  <h3 className={brand.display}>{title}</h3>
                  <p>{text}</p>
                  <span className={styles.possibilityExample}>{example}</span>
                </article>
              ))}
            </div>
            <p className={styles.connectionNote}>The map helps you find one another. What comes next starts with a conversation through the contact details on a member’s profile.</p>
          </div>
        </section>

        <section id="how-it-works" className={`${styles.howSection} ${brand.onDark}`} aria-labelledby="how-heading">
          <div className={brand.container}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={brand.eyebrow}>How to participate</p>
                <h2 id="how-heading" className={brand.display}>Your work. Your questions. <em>Your place on the map.</em></h2>
              </div>
              <p>You don’t need a finished project. Bring an interest, an experience, or a question you want to develop.</p>
            </div>
            <ol className={styles.steps}>
              {steps.map(({ number, icon: Icon, title, description }) => (
                <li className={styles.step} key={number}>
                  <div className={styles.stepTop}>
                    <span className={`${brand.display} ${styles.stepNumber}`}>{number}</span>
                    <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.cta} aria-labelledby="mission-heading">
          <div className={brand.container}>
            <div className={styles.ctaPanel}>
              <div className={styles.ctaCopy}>
                <p className={styles.ctaEyebrow}>Your perspective belongs here</p>
                <h2 id="mission-heading" className={brand.display}>Bring your questions. <em>Find your collaborators.</em></h2>
                <p>Help build a community that expands whose knowledge shapes the social sciences.</p>
              </div>
              <div className={styles.ctaActions}>
                <Link href="/login" className={`${brand.btn} ${brand.btnInk}`}>Join the community <ArrowUpRight size={19} aria-hidden="true" /></Link>
                <Link href="/map" className={`${brand.btn} ${brand.btnOutline}`}>Explore the map <ArrowUpRight size={17} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer variant="bold" />
      <SpeedInsights />
      <Analytics />
    </div>
  );
}
