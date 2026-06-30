import React from "react";
import styles from "./FeatureGrid.module.scss";

interface FeatureItem {
  title: string;
  description: string;
}

interface FeatureGridProps {
  title: string;
  features: FeatureItem[];
}

export const FeatureGrid: React.FC<FeatureGridProps> = ({ title, features }) => {
  return (
    <section className={styles.featureSection}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.subtitle}>Features</h2>
          <p className={styles.title}>
            {title}
          </p>
        </div>
        <div className={styles.grid}>
          {features.map((feature, idx) => (
            <div key={idx} className={styles.card}>
              <dt className={styles.term}>
                <span className={styles.badge} aria-hidden="true">
                  {idx + 1}
                </span>
                {feature.title}
              </dt>
              <dd className={styles.desc}>
                <p>{feature.description}</p>
              </dd>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
