import React from "react";
import styles from "./Testimonial.module.scss";

interface TestimonialProps {
  quote: string;
  author: string;
  authorRole?: string;
}

export const Testimonial: React.FC<TestimonialProps> = ({ quote, author, authorRole }) => {
  return (
    <section className={styles.testimonialSection}>
      <div className={styles.container}>
        <figure className={styles.card}>
          <blockquote className={styles.quote}>
            <p className={styles.text}>
              {quote}
            </p>
          </blockquote>
          <figcaption className={styles.caption}>
            <div className={styles.authorInfo}>
              <div className={styles.author}>{author}</div>
              {authorRole && <div className={styles.role}>{authorRole}</div>}
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};
