import { ArrowUpRight, Check } from "lucide-react";
import { capabilities } from "../content.js";

export default function Services() {
  return (
    <>
      <section id="about" className="container about-section section">
        <div>
          <div className="eyebrow">Who we are</div>
          <h2>
            Curious minds.
            <br />
            <span className="muted-heading">Practical solutions.</span>
          </h2>
        </div>
        <div className="about-copy">
          <p>
            We’re Geeklytic Solutions, a technology company at the intersection of software, 3D and
            electronics.
          </p>
          <p className="secondary-copy">
            We turn “what if” into “it works.” From a new digital product to a smarter device or a
            simple daily fix, we bring a hands-on approach to every challenge.
          </p>
          <div className="about-values">
            <span>
              <Check size={15} /> Built around your needs
            </span>
            <span>
              <Check size={15} /> Ideas to implementation
            </span>
          </div>
        </div>
      </section>
      <section id="services" className="container section services-section">
        <div className="section-top">
          <div>
            <div className="eyebrow">What we do</div>
            <h2>
              Different disciplines.
              <br />
              One solution-minded team.
            </h2>
          </div>
          <p>
            From the first sketch to the final system,
            <br />
            we connect the dots.
          </p>
        </div>
        <div className="service-grid">
          {capabilities.map(({ icon: Icon, title, text, tags }, i) => (
            <article className="service-card" key={title}>
              <div className="service-card-top">
                <span className="icon-box">
                  <Icon size={23} />
                </span>
                <span className="card-number">0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="service-tags">{tags}</div>
              <a href="#contact" aria-label={`Discuss ${title}`} className="service-arrow">
                <ArrowUpRight size={19} />
              </a>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
