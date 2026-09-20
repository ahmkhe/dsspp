import Link from "next/link";
import { ArrowUpRight, BookOpen, Globe2, Mail, MapPin, Users } from "lucide-react";
import Nav from "@/components/nav/Nav";
import Footer from "@/app/footer/page";
import styles from "./about.module.css";

export const metadata = { title: "About DSSP | Decolonizing Social Sciences" };

// Portraits are served with the site from public/people, independent of LinkedIn URLs.
const profilePhotos = {
  rabia: "/people/rabia-akhtar.jpg",
  ahmed: "/people/ahmed-khan.jpg",
};

const principles = [
  { icon: BookOpen, title: "Start with local knowledge", text: "Make indigenous knowledge, community experience, and Pakistan’s histories and languages part of how we develop questions and concepts." },
  { icon: Users, title: "Look beyond your discipline", text: "Discover people beyond your own field. A shared question can open a conversation about research, teaching, or a different way of seeing." },
  { icon: Globe2, title: "Connect across borders", text: "Build relationships that can support locally grounded research, inclusive teaching, and more equitable collaboration across borders." },
];

export default function About() {
  return (
    <div className={styles.page}>
      <Nav />
      <main className={styles.main}>
        <header className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>ABOUT DSSP · OUR MISSION</p>
            <h1>Expanding who shapes<br /><span>the social sciences.</span></h1>
            <p className={styles.introduction}>DSSP connects people working toward social sciences that take Pakistan’s intellectual traditions, social realities, and diverse communities seriously as sources of knowledge and theory.</p>
            <Link href="/map" className={styles.primaryLink}>Meet the community <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <aside className={styles.mission} aria-labelledby="mission-heading">
            <Globe2 size={32} strokeWidth={1.3} aria-hidden="true" />
            <p className={styles.eyebrow}>THE QUESTIONS THAT GUIDE US</p>
            <h2 id="mission-heading">Who gets to shape<br />what we know?</h2>
            <ul className={styles.missionQuestions}><li>Whose scholarship is taught?</li><li>Which languages carry recognition?</li><li>Who chooses the research questions?</li><li>Who helps interpret the findings?</li></ul>
            <span className={styles.missionFoot}><MapPin size={16} aria-hidden="true" /> From Pakistan, to a shared world.</span>
          </aside>
        </header>

        <section className={styles.approach} aria-labelledby="approach-heading">
          <div><p className={styles.eyebrow}>WHAT DECOLONIZATION MEANS TO US</p><h2 id="approach-heading">Grounded in local realities.<br /><span>Open to critical inquiry.</span></h2></div>
          <div className={styles.approachCopy}><p>Colonial histories continue to influence academic authority: whose work is recognized, how research questions are chosen, and who participates in interpreting the findings. Examining those patterns is part of changing them.</p><p>We support critical engagement with scholarship from around the world, alongside rigorous examination of local traditions and power structures. Marginalized perspectives belong in inquiry, and all knowledge claims remain open to evidence, debate, and revision.</p></div>
        </section>

        <section className={styles.principles} aria-labelledby="principles-heading">
          <p className={styles.eyebrow}>HOW CONNECTION SUPPORTS THE MISSION</p>
          <h2 id="principles-heading">The platform begins with people.</h2>
          <div className={styles.principleGrid}>{principles.map(({ icon: Icon, title, text }, index) => (
            <article key={title}>
              <div className={styles.principleTop}><Icon size={25} strokeWidth={1.5} aria-hidden="true" /><span>0{index + 1}</span></div>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}</div>
        </section>

        <section className={styles.people} aria-labelledby="people-heading">
          <div className={styles.peopleIntro}><p className={styles.eyebrow}>THE PEOPLE BEHIND DSSP</p><h2 id="people-heading">The people<br /><span>behind the platform.</span></h2><p>DSSP began with Dr. Rabia Akhtar’s vision to bring minds together. Through collaboration with Ahmed Khan, that idea became this platform.</p></div>
          <div className={styles.peopleCards}>
            <article className={styles.person}>
              <img className={styles.profilePhoto} src={profilePhotos.rabia} alt="" width={56} height={56} loading="lazy" decoding="async" />
              <div><p className={styles.role}>DSSP LEAD</p><h3>Dr. Rabia Akhtar</h3><p>An academic entrepreneur whose work connects research, policy, and public discourse. Rabia initiated the vision for DSSP.</p>
                <div className={styles.contact}><a href="mailto:rabia.akhtar@csspr.uol.edu.pk"><Mail size={15} aria-hidden="true" /> Email Rabia</a><a href="https://www.linkedin.com/in/rabia-akhtar-ph-d-4a702b49" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a></div>
              </div>
            </article>
            <article className={styles.person}>
              <img className={styles.profilePhoto} src={profilePhotos.ahmed} alt="" width={56} height={56} loading="lazy" decoding="async" />
              <div><p className={styles.role}>DEVELOPER</p><h3>Ahmed Khan</h3><p>Ahmed built DSSP to turn a shared vision into a place where people can discover one another and connect through their interests.</p>
                <div className={styles.contact}><a href="mailto:ahmkhnwork@gmail.com"><Mail size={15} aria-hidden="true" /> Email Ahmed</a><a href="https://www.linkedin.com/in/ahmkh" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a></div>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.invitation} aria-labelledby="invitation-heading"><div><p className={styles.eyebrow}>YOUR PERSPECTIVE BELONGS HERE</p><h2 id="invitation-heading">Bring your questions.<br />Share your perspective.</h2><p>Find your collaborators—and help expand whose knowledge shapes the social sciences.</p></div><div className={styles.invitationActions}><Link href="/login" className={styles.primaryLink}>Join the community <ArrowUpRight size={18} aria-hidden="true" /></Link><Link href="/map" className={styles.secondaryLink}>Explore the map <ArrowUpRight size={16} aria-hidden="true" /></Link></div></section>
      </main>
      <Footer />
    </div>
  );
}
