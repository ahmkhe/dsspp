import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Globe2, MapPin } from "lucide-react";
import brand from "./brand.module.css";
import styles from "./home.module.css";

const connections: [number, number][] = [[495, 113], [294, 151], [600, 304], [914, 425], [853, 164]];

export function HeroHighlightDemo() {
  return (
    <section className={`${styles.hero} ${brand.onDark}`} aria-labelledby="hero-heading">
      <div className={`${brand.container} ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <p className={styles.heroTag}><span aria-hidden="true" /> Rooted in Pakistan</p>
          <h1 id="hero-heading" className={brand.display}>
            Rethinking how <span className={brand.underline}>knowledge</span> is made.
          </h1>
          <p className={styles.heroDescription}>
            Decolonizing Social Sciences in Pakistan connects people asking whose ideas shape what we teach, what we research, and how we understand our societies.
          </p>
          <p className={styles.heroSupporting}>Discover researchers, educators, students, and practitioners working with indigenous knowledge and local realities. Share your interests and find potential collaborators.</p>
          <div className={styles.heroActions}>
            <Link href="/login" className={`${brand.btn} ${brand.btnPrimary}`}>
              Join the community <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
            <Link href="/map" className={`${brand.btn} ${brand.btnGhost}`}>
              Explore the map <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <a href="#how-it-works" className={styles.scrollHint}>
            <span className={styles.scrollIcon}><ArrowDown size={16} aria-hidden="true" /></span>
            See what connection can make possible
          </a>
        </div>

        <figure className={styles.networkFigure}>
          <div className={styles.figureTopline}>
            <span><span className={styles.liveDot} /> The DSSP community</span>
            <Globe2 size={20} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className={`${brand.display} ${styles.figureHeading}`}>Local questions.<br /><em>Connections across borders.</em></div>
          <div className={styles.mapIllustration} aria-hidden="true">
            <div className={styles.worldMap} />
            <svg className={styles.networkLines} viewBox="0 0 1000 520" fill="none">
              <path d="M706 182Q590 42 495 113M706 182Q460-27 294 151M706 182Q647 198 600 304M706 182Q805 224 914 425M706 182Q792 79 853 164" stroke="currentColor" strokeWidth="2.4" strokeDasharray="6 7" strokeLinecap="round" />
              {connections.map(([cx, cy], index) => {
                // Stagger each member node so the network blinks one point at a time.
                const delay = { animationDelay: `${index * 0.65}s` };
                return (
                  <g key={`${cx}-${cy}`}>
                    <circle className={styles.nodePulse} style={delay} cx={cx} cy={cy} r="14" fill="#f6b21b" />
                    <circle cx={cx} cy={cy} r="17" fill="#f6b21b" fillOpacity="0.14" />
                    <circle className={styles.nodeCore} style={delay} cx={cx} cy={cy} r="8" fill="#fbf7ee" stroke="#f6b21b" strokeWidth="3" />
                  </g>
                );
              })}
              <circle className={styles.pulse} cx="706" cy="182" r="34" fill="#f6b21b" fillOpacity="0.22" />
              <circle cx="706" cy="182" r="22" fill="#f6b21b" fillOpacity="0.25" />
              <circle cx="706" cy="182" r="12" fill="#f6b21b" stroke="#fbf7ee" strokeWidth="4" />
            </svg>
            <div className={styles.pakistanLabel}><MapPin size={13} strokeWidth={2.4} /> Pakistan</div>
          </div>
          <figcaption className={styles.figureCaption}>
            <span>Illustrative network</span>
            <Link href="/map">Discover the live map <ArrowRight size={15} aria-hidden="true" /></Link>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
