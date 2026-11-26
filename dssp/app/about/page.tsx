import Link from "next/link";
import { ArrowUpRight, BookOpen, Globe2, Mail, MapPin, Users } from "lucide-react";
import Nav from "@/components/nav/Nav";
import Footer from "@/components/footer/Footer";
import brand from "@/components/brand.module.css";
import styles from "./about.module.css";

export const metadata = { title: "About DSSP | Decolonizing Social Sciences" };

// Portraits are served with the site from public/people, independent of LinkedIn URLs.
const profilePhotos = {
  rabia: "/people/rabia-akhtar.jpg",
  ahmed: "/people/ahmed-khan.jpg",
};

const questions = [
  "Whose scholarship is taught?",
  "Which languages carry recognition?",
  "Who chooses the research questions?",
  "Who helps interpret the findings?",
];

const principles = [
  { icon: BookOpen, tone: "forest", title: "Start with local knowledge", text: "Make indigenous knowledge, community experience, and Pakistan’s histories and languages part of how we develop questions and concepts." },
  { icon: Users, tone: "marigold", title: "Look beyond your discipline", text: "Discover people beyond your own field. A shared question can open a conversation about research, teaching, or a different way of seeing." },
  { icon: Globe2, tone: "ink", title: "Connect across borders", text: "Build relationships that can support locally grounded research, inclusive teaching, and more equitable collaboration across borders." },
] as const;

const people = [
  {
    photo: profilePhotos.rabia,
    role: "DSSP Lead",
    name: "Dr. Rabia Akhtar",
    bio: "An academic entrepreneur whose work connects research, policy, and public discourse. Rabia initiated the vision for DSSP.",
    email: "rabia.akhtar@csspr.uol.edu.pk",
    emailLabel: "Email Rabia",
    linkedin: "https://www.linkedin.com/in/rabia-akhtar-ph-d-4a702b49",
  },
  {
    photo: profilePhotos.ahmed,
    role: "Developer",
    name: "Ahmed Khan",
    bio: "Ahmed built DSSP to turn a shared vision into a place where people can discover one another and connect through their interests.",
    email: "ahmkhnwork@gmail.com",
    emailLabel: "Email Ahmed",
    linkedin: "https://www.linkedin.com/in/ahmkh",
  },
];

export default function About() {
  return (
    <div className={brand.theme}>
      <Nav variant="bold" />
      <main>
        <header className={`${styles.hero} ${brand.onDark}`}>
          <div className={`${brand.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <p className={brand.eyebrow}>About DSSP · Our mission</p>
              <h1 className={brand.display}>Expanding who shapes <span className={brand.underline}>the social sciences.</span></h1>
              <p className={styles.introduction}>DSSP connects people working toward social sciences that take Pakistan’s intellectual traditions, social realities, and diverse communities seriously as sources of knowledge and theory.</p>
              <Link href="/map" className={`${brand.btn} ${brand.btnPrimary}`}>Meet the community <ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
            <aside className={styles.questionsCard} aria-labelledby="mission-heading">
              <div className={styles.questionsTop}>
                <p className={styles.cardEyebrow}>The questions that guide us</p>
                <span className={styles.globeBadge}><Globe2 size={22} strokeWidth={1.8} aria-hidden="true" /></span>
              </div>
              <h2 id="mission-heading" className={brand.display}>Who gets to shape <em>what we know?</em></h2>
              <ol className={styles.questionList}>
                {questions.map((question, index) => <li key={question}><span>0{index + 1}</span>{question}</li>)}
              </ol>
              <p className={styles.questionsFoot}><MapPin size={16} aria-hidden="true" /> From Pakistan, to a shared world.</p>
            </aside>
          </div>
        </header>

        <section className={styles.approach} aria-labelledby="approach-heading">
          <div className={`${brand.container} ${styles.approachGrid}`}>
            <div>
              <p className={brand.eyebrow}>What decolonization means to us</p>
              <h2 id="approach-heading" className={brand.display}>Grounded in local realities. <em>Open to critical inquiry.</em></h2>
            </div>
            <div className={styles.approachCopy}>
              <p className={styles.lead}>Colonial histories continue to influence academic authority: whose work is recognized, how research questions are chosen, and who participates in interpreting the findings. Examining those patterns is part of changing them.</p>
              <p>We support critical engagement with scholarship from around the world, alongside rigorous examination of local traditions and power structures. Marginalized perspectives belong in inquiry, and all knowledge claims remain open to evidence, debate, and revision.</p>
            </div>
          </div>
        </section>

        <section className={styles.principles} aria-labelledby="principles-heading">
          <div className={brand.container}>
            <p className={brand.eyebrow}>How connection supports the mission</p>
            <h2 id="principles-heading" className={brand.display}>The platform begins <em>with people.</em></h2>
            <div className={styles.principleGrid}>
              {principles.map(({ icon: Icon, tone, title, text }, index) => (
                <article key={title} className={`${styles.principle} ${styles[tone]}`}>
                  <div className={styles.principleTop}>
                    <span className={styles.principleIcon}><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                    <span className={`${brand.display} ${styles.principleNumber}`}>0{index + 1}</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.people} aria-labelledby="people-heading">
          <div className={`${brand.container} ${styles.peopleGrid}`}>
            <div className={styles.peopleIntro}>
              <p className={brand.eyebrow}>The people behind DSSP</p>
              <h2 id="people-heading" className={brand.display}>The people <em>behind the platform.</em></h2>
              <p>DSSP began with Dr. Rabia Akhtar’s vision to bring minds together. Through collaboration with Ahmed Khan, that idea became this platform.</p>
            </div>
            <div className={styles.peopleCards}>
              {people.map((person) => (
                <article className={styles.person} key={person.name}>
                  <img className={styles.profilePhoto} src={person.photo} alt="" width={84} height={84} loading="lazy" decoding="async" />
                  <div className={styles.personBody}>
                    <p className={styles.role}>{person.role}</p>
                    <h3 className={brand.display}>{person.name}</h3>
                    <p>{person.bio}</p>
                    <div className={styles.contact}>
                      <a href={`mailto:${person.email}`} className={styles.contactPrimary}><Mail size={15} aria-hidden="true" /> {person.emailLabel}</a>
                      <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className={styles.contactSecondary}>LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.invitation} aria-labelledby="invitation-heading">
          <div className={brand.container}>
            <div className={styles.invitationPanel}>
              <div className={styles.invitationCopy}>
                <p className={styles.invitationEyebrow}>Your perspective belongs here</p>
                <h2 id="invitation-heading" className={brand.display}>Bring your questions. <em>Share your perspective.</em></h2>
                <p>Find your collaborators—and help expand whose knowledge shapes the social sciences.</p>
              </div>
              <div className={styles.invitationActions}>
                <Link href="/login" className={`${brand.btn} ${brand.btnInk}`}>Join the community <ArrowUpRight size={18} aria-hidden="true" /></Link>
                <Link href="/map" className={`${brand.btn} ${brand.btnOutline}`}>Explore the map <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer variant="bold" />
    </div>
  );
}
