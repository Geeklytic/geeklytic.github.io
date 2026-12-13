import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";

// Native modal dialog: the browser handles Escape, focus trapping and focus return.
export default function ProjectDialog({ project, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (project && !ref.current.open) ref.current.showModal();
  }, [project]);

  const close = () => ref.current.close();

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}
    >
      {project && (
        <div className="project-dialog-body">
          <button type="button" className="dialog-close" aria-label="Close project" onClick={close}>
            <X />
          </button>
          <span className="eyebrow">Concept showcase</span>
          <h2 id="project-title">{project.title}</h2>
          <p>{project.detail}</p>
          <a href="#contact" className="button" onClick={close}>
            Discuss a similar idea <ArrowUpRight size={17} />
          </a>
        </div>
      )}
    </dialog>
  );
}
