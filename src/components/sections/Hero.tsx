import React from "react";
import styles from "./Hero.module.scss";

interface HeroProps {
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaUrl?: string;
}

export const Hero: React.FC<HeroProps> = ({ title, subtitle, ctaText, ctaUrl }) => {
  return (
    <section className={styles.heroSection}>
      {/* Background decoration */}
      <div className={styles.glowContainer} aria-hidden="true">
        <div className={styles.glowBall} />
      </div>

      <div className={styles.container}>
        <h1 className={styles.title}>
          {title}
        </h1>
        {subtitle && (
          <p className={styles.subtitle}>
            {subtitle}
          </p>
        )}
        {ctaText && ctaUrl && (
          <div className={styles.ctaWrapper}>
            <a
              href={ctaUrl}
              className={styles.ctaButton}
              aria-label={`${ctaText} - ${title}`}
            >
              {ctaText}
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
