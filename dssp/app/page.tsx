import Link from "next/link";
import { createClient } from "@/supa/supabase/server";
import { HeroHighlightDemo } from "@/components/Hero";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import { ArrowUpRight, BookOpen, Compass, MapPin, MessagesSquare, Users } from "lucide-react";
import Nav from "@/components/nav/Nav";
import Footer from "./footer/page";
import styles from "@/components/site.module.css";

const steps = [
  { number: "01", icon: MapPin, title: "Introduce your work", description: "Add yourself to the map. Share your location, research interests, and the questions or projects you’re exploring. Include an affiliation in your introduction if you have one." },
  { number: "02", icon: Compass, title: "Discover shared interests", description: "Explore profiles across disciplines and locations. Find people whose work connects with yours—or offers a perspective you haven’t considered." },
  { number: "03", icon: MessagesSquare, title: "Start a purposeful conversation", description: "Reach out through the contact details people share. Introduce your idea and what you’d like to explore together, from a research partnership to an exchange of resources." },
];

const possibilities = [
  { icon: Users, label: "RESEARCH", title: "A question meets a collaborator.", text: "Find someone with complementary expertise, a shared interest, or a connection to the community you want to learn with.", example: "A starting point for joint research" },
  { icon: BookOpen, label: "TEACHING", title: "A reading list finds new voices.", text: "Connect with educators exploring local scholarship, different languages, and perspectives missing from familiar course materials.", example: "A starting point for resource exchanges" },
  { icon: MessagesSquare, label: "CONVERSATION", title: "A shared interest becomes a gathering.", text: "Discover people to approach about a reading group, a discussion, or an event built around a question that matters to you.", example: "A starting point for collective inquiry" },
];

export default async function Index() {
  const supabase = await createClient();
  await supabase.auth.getUser();

  return (
    <div className={styles.site}>
      <Nav />
      <main id="main-content">
        <HeroHighlightDemo />

        <section className={styles.disciplines} aria-label="A community across disciplines">
          <div className={styles.disciplinesInner}>
            <p>MANY DISCIPLINES.<br /><strong>ONE OPEN CONVERSATION.</strong></p>
            <div className={styles.disciplineList}>
              {["Anthropology", "Sociology", "Political Science", "History", "Development Studies"].map((discipline) => (
                <span key={discipline}>{discipline}</span>
              ))}
              <Link href="/map" aria-label="Explore all research disciplines">& more <ArrowUpRight size={14} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section className={styles.purpose} aria-labelledby="purpose-heading">
          <div className={styles.purposeInner}>
            <div><p className={styles.eyebrow}>OUR PURPOSE</p><h2 id="purpose-heading">Whose knowledge counts?<br /><span>Who gets to decide?</span></h2></div>
            <div className={styles.purposeCopy}><p>The questions we ask, the theories we teach, and the evidence we recognize shape whose experiences become visible.</p><p>DSSP challenges colonial legacies in the social sciences by making space for research and teaching grounded in Pakistan’s histories, languages, communities, and lived experiences.</p><Link href="/about">Explore our mission <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
            <div className={styles.purposeFoot}><span>Develop concepts.</span><span>Question inherited assumptions.</span><span>Contribute original knowledge.</span></div>
          </div>
        </section>

        <section className={styles.possibilities} aria-labelledby="why-heading">
          <div className={styles.sectionHeader}><div><p className={styles.eyebrow}>WHY JOIN DSSP?</p><h2 id="why-heading">Find people who can<br /><span>move your ideas forward.</span></h2></div><p>Make your work visible. Discover what others are exploring. Start a connection with a purpose.</p></div>
          <div className={styles.possibilityGrid}>{possibilities.map(({ icon: Icon, label, title, text, example }) => <article className={styles.possibilityCard} key={label}><div className={styles.possibilityTop}><Icon size={25} strokeWidth={1.5} aria-hidden="true" /><span>{label}</span></div><h3>{title}</h3><p>{text}</p><span className={styles.possibilityExample}>{example}</span></article>)}</div>
          <p className={styles.connectionNote}>The map helps you find one another. What comes next starts with a conversation through the contact details on a member’s profile.</p>
        </section>

        <section id="how-it-works" className={styles.howSection} aria-labelledby="how-heading">
          <div className={styles.sectionHeader}>
            <div><p className={styles.eyebrow}>HOW TO PARTICIPATE</p><h2 id="how-heading">Your work. Your questions.<br /><span>Your place on the map.</span></h2></div>
            <p>You don’t need a finished project. Bring an interest, an experience, or a question you want to develop.</p>
          </div>
          <div className={styles.steps}>
            {steps.map(({ number, icon: Icon, title, description }) => (
              <article className={styles.step} key={number}>
                <div className={styles.stepTop}><Icon size={25} strokeWidth={1.5} aria-hidden="true" /><span>{number}</span></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.mission} aria-labelledby="mission-heading">
          <div className={styles.missionCopy}>
            <p className={styles.eyebrow}>YOUR PERSPECTIVE BELONGS HERE</p>
            <h2 id="mission-heading">Bring your questions.<br />Find your collaborators.</h2>
            <p>Help build a community that expands whose knowledge shapes the social sciences.</p>
          </div>
          <div className={styles.missionAction}>
            <Link href="/login" className={styles.lightButton}>Join the community <ArrowUpRight size={19} aria-hidden="true" /></Link>
            <Link href="/map" className={styles.missionLink}>Explore the map <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <Footer />
      <SpeedInsights />
      <Analytics />
    </div>
  );
}
