import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import classic from "@/components/site.module.css";
import bold from "@/components/brand.module.css";

export default function Footer({ variant = "classic" }: { variant?: "classic" | "bold" }) {
  const styles = variant === "bold" ? bold : classic;
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div><Link href="/" className={styles.footerBrand}>DSSP<span>.</span></Link><p>Decolonizing Social Sciences in Pakistan.</p></div>
        <div className={styles.footerMeta}>
          <p>Built for a world of shared perspectives.</p>
          <p>Developed by <a href="https://www.linkedin.com/in/ahmkh" target="_blank" rel="noreferrer">Ahmed Khan <ArrowUpRight size={12} aria-hidden="true" /></a></p>
        </div>
      </div>
    </footer>
  );
}
