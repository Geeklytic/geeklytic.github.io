import { Cpu } from "lucide-react";

// Decorative CSS drawings for the concept cards.
function Dashboard() {
  return (
    <div className="mock-dashboard">
      <div className="mock-sidebar">
        <span className="mock-symbol">g.</span>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="mock-content">
        <div className="mock-heading">
          Overview <span>↗</span>
        </div>
        <div className="mock-stats">
          <span>
            Revenue<strong>₹ 84,250</strong>
          </span>
          <span>
            Activity<strong>1,284</strong>
          </span>
        </div>
        <div className="mock-chart">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="mock-bottom">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

function Shapes() {
  return (
    <div className="abstract-shapes">
      <div className="shape-ring" />
      <div className="shape-cube" />
      <div className="shape-orb" />
    </div>
  );
}

function Circuit() {
  return (
    <div className="circuit-board">
      <div className="circuit-line line-a" />
      <div className="circuit-line line-b" />
      <div className="circuit-line line-c" />
      <div className="chip">
        <Cpu size={56} />
        <span>GEEKLYTIC</span>
      </div>
      <i className="node node-a" />
      <i className="node node-b" />
      <i className="node node-c" />
    </div>
  );
}

const visuals = { dashboard: Dashboard, dimensional: Shapes, circuit: Circuit };

export default function ConceptVisual({ type }) {
  const Visual = visuals[type];
  return (
    <div aria-hidden="true">
      <Visual />
    </div>
  );
}
