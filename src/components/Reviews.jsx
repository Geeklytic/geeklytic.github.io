import { ArrowUpRight, Quote } from "lucide-react";
import { processSteps, reviews } from "../content.js";

export default function Reviews() {
  return (
    <>
      <section className="process-section">
        <div className="container process-inner">
          <div>
            <div className="eyebrow">How we make it happen</div>
            <h2>
              Less complexity.
              <br />
              More possibility.
            </h2>
          </div>
          <div className="process-steps">
            {processSteps.map((step, i) => (
              <div key={step.title}>
                <span className="process-number">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="reviews" className="container section review-section">
        <div>
          <div className="eyebrow">Client perspectives</div>
          <h2>
            Good work starts
            <br />
            with good relationships.
          </h2>
          <p className="secondary-copy">Collaboration is part of everything we create.</p>
        </div>
        <div className="review-empty">
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <article key={review.id} className="client-review">
                <span
                  className="review-stars"
                  role="img"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {"★".repeat(review.rating)}
                </span>
                <p>“{review.quote}”</p>
                <h3>{review.client_name}</h3>
                <small className="secondary-copy">{review.company}</small>
              </article>
            ))
          ) : (
            <>
              <Quote size={34} />
              <h3>Real stories. Real experiences.</h3>
              <p>
                We’re bringing our clients’ stories here.
                <br />
                Verified reviews will be added soon.
              </p>
              <a className="text-link" href="#contact">
                Be part of our next story <ArrowUpRight size={16} />
              </a>
            </>
          )}
        </div>
      </section>
    </>
  );
}
