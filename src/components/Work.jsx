import { useState } from "react";
import { ArrowUpRight, MoveUpRight } from "lucide-react";
import { concepts, publishedProjects } from "../content.js";
import { asset } from "../asset.js";
import ConceptVisual from "./ConceptVisual.jsx";
import ProjectDialog from "./ProjectDialog.jsx";

function Tags({ tags }) {
  return (
    <div className="project-tags">
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  );
}

function PublishedCard({ project }) {
  const tags = (project.tags ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  return (
    <article className="project-card">
      <div className="project-visual dimensional">
        {project.image_url ? (
          <img
            src={asset(project.image_url)}
            alt={project.title}
            width="600"
            height="400"
            loading="lazy"
            className="project-image"
          />
        ) : (
          <ConceptVisual type="dimensional" />
        )}
      </div>
      <div className="project-info">
        <span className="project-category">{project.category}</span>
        <h3>{project.title}</h3>
        <p className="secondary-copy">{project.description}</p>
        <Tags tags={tags} />
        {project.link && (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link project-link"
            aria-label={`Open ${project.title} in a new tab`}
          >
            Open project <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </article>
  );
}

export default function Work() {
  const [selected, setSelected] = useState(null);
  const hasProjects = publishedProjects.length > 0;

  return (
    <>
      <section id="work" className="container section work-section">
        <div className="section-top">
          <div>
            <div className="eyebrow">Our work</div>
            <h2>A little of what’s possible.</h2>
          </div>
          <a className="text-link" href="#contact">
            Build something with us <ArrowUpRight size={17} />
          </a>
        </div>
        <p className="concept-note">
          {hasProjects
            ? "Selected projects."
            : "Concept showcase with illustrative examples. Client projects coming soon."}
        </p>
        <div className="project-grid">
          {hasProjects
            ? publishedProjects.map((project) => (
                <PublishedCard key={project.id} project={project} />
              ))
            : concepts.map((concept, i) => (
                <button
                  type="button"
                  className="project-card"
                  key={concept.title}
                  onClick={() => setSelected(concept)}
                >
                  <div className={`project-visual ${concept.visual}`}>
                    <span className="concept-badge">Concept {i + 1}</span>
                    <ConceptVisual type={concept.visual} />
                    <span className="project-open">
                      <MoveUpRight size={19} />
                    </span>
                  </div>
                  <div className="project-info">
                    <span className="project-category">{concept.category}</span>
                    <h3>{concept.title}</h3>
                    <Tags tags={concept.tags} />
                  </div>
                </button>
              ))}
        </div>
      </section>
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </>
  );
}
