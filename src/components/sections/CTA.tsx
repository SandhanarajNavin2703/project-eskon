import React from "react";
import styles from "./CTA.module.scss";

interface CTAProps {
  title: string;
  text?: string;
  buttonLabel: string;
  buttonUrl: string;
}

export const CTA: React.FC<CTAProps> = ({ title, text, buttonLabel, buttonUrl }) => {
  return (
    <section className={styles.ctaSection}>
      <div className={styles.container}>
        <h2 className={styles.title}>
          {title}
        </h2>
        {text && (
          <p className={styles.description}>
            {text}
          </p>
        )}
        <div className={styles.btnWrapper}>
          <a
            href={buttonUrl}
            className={styles.button}
            aria-label={`${buttonLabel} - ${title}`}
          >
            {buttonLabel}
          </a>
        </div>
      </div>
    </section>
  );
};
