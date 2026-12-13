import { ArrowRight, ArrowUpRight } from "lucide-react";
import { disciplines, heroImage } from "../content.js";
import { asset } from "../asset.js";
import HeroArt from "./HeroArt.jsx";

export default function Hero() {
  return (
    <>
      <section id="home" className="hero container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" /> Technology with purpose
          </div>
          <h1>
            Turning ideas
            <br />
            into <span>real-world</span>
            <br />
            <span>impact.</span>
          </h1>
          <p>
            Software. 3D. Electronics.
            <br />
            Thoughtful solutions for ambitious ideas and everyday challenges.
          </p>
          <div className="hero-actions">
            <a href="#work" className="button">
              Explore our work <ArrowUpRight size={18} />
            </a>
            <a href="#contact" className="text-link">
              Have an idea? Let’s talk <ArrowRight size={17} />
            </a>
          </div>
          <div className="hero-note">
            <span className="mini-line" /> Built to solve. Designed to matter.
          </div>
        </div>
        <div className="hero-art">
          {heroImage ? (
            <img
              src={asset(heroImage)}
              alt="A glass cube enclosing a microprocessor"
              width="1472"
              height="1104"
              fetchPriority="high"
            />
          ) : (
            <HeroArt />
          )}
        </div>
      </section>
      <div className="discipline-strip">
        <div className="container">
          {disciplines.map(({ icon: Icon, label }) => (
            <span key={label}>
              <Icon size={18} />
              {label}
              <span className="strip-plus" aria-hidden="true">
                +
              </span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
