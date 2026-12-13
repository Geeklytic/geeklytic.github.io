import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight, Code2, Box, Cpu, Zap, Menu, X, Check, Quote, Sparkles, MoveUpRight } from "lucide-react";
import { heroImage, publishedProjects, reviews, services } from "./content.js";
import { sendEnquiry } from "./contact.js";
import HeroArt from "./HeroArt.jsx";

const capabilities = [
  { icon: Code2, title: "Software development", text: "Purpose-built websites, applications and software that make complex things feel simple.", tags: "Web apps / Custom software / Automation" },
  { icon: Box, title: "3D design & development", text: "Bring ideas into a new dimension with detailed models, product visualizations and interactive experiences.", tags: "3D modeling / Visualization / Prototyping" },
  { icon: Cpu, title: "Electronics & IoT", text: "Connect the physical and digital. Smart devices, embedded systems and electronics built around your needs.", tags: "Embedded systems / IoT / PCB design" },
  { icon: Zap, title: "Everyday solutions", text: "Small challenges deserve smart thinking too. Practical technology that makes your day work better.", tags: "Problem solving / Integration / Tech support" },
];
const projects = [
  { title: "A clearer view of your business", category: "SOFTWARE DEVELOPMENT", type: "dashboard", tags: ["Web application", "Dashboard"], detail: "An illustrative business dashboard concept: one intuitive workspace for insights, activity and day-to-day operations. This is a concept example, not a commissioned client project." },
  { title: "Ideas, in another dimension", category: "3D DESIGN & DEVELOPMENT", type: "dimensional", tags: ["3D visualization", "Product design"], detail: "An illustrative exploration of form, material and light, showing how 3D visualization can help communicate a product before it is manufactured. This is a concept example, not a commissioned client project." },
  { title: "Smarter spaces. Connected living.", category: "ELECTRONICS & IoT", type: "circuit", tags: ["IoT", "Embedded systems"], detail: "An illustrative connected-device concept for making everyday environments more useful through electronics, sensing and automation. This is a concept example, not a commissioned client project." },
];
function Circuit() {
  return <div className="circuit-board"><div className="circuit-line line-a"/><div className="circuit-line line-b"/><div className="circuit-line line-c"/><div className="chip"><Cpu size={56}/><span>GEEKLYTIC</span></div><i className="node node-a"/><i className="node node-b"/><i className="node node-c"/></div>;
}

export default function App() {
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("idle");
  const [formError, setFormError] = useState("");
  useEffect(() => {
    if (selected === null) return;
    const close = (e) => { if (e.key === "Escape") setSelected(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [selected]);
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setFormError("");
    setStatus("sending");
    try {
      const result = await sendEnquiry(fields);
      setStatus(result === "sent" ? "sent" : "idle");
    } catch (error) {
      setFormError(error.message);
      setStatus("idle");
    }
  }
  const activeProject = selected === null ? null : projects[selected];
  return <div className="site-shell">
    <header className="header"><div className="container header-inner">
      <a href="#home" className="brand" aria-label="Geeklytic Solutions home"><span className="logo-crop"><img src="/favicon.png" width="44" height="44" alt="" /></span><span><strong>Geeklytic<span className="brand-dot">.</span></strong><small>SOLUTIONS</small></span></a>
      <nav aria-label="Main navigation" className="desktop-nav"><a href="#about">About</a><a href="#services">What we do</a><a href="#work">Our work</a><a href="#reviews">Reviews</a></nav>
      <a href="#contact" className="button button-small header-cta">Let’s talk <ArrowUpRight size={16}/></a>
      <button className="menu-button" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
    </div>{menu && <nav className="mobile-nav" aria-label="Mobile navigation">{[["About","about"],["What we do","services"],["Our work","work"],["Reviews","reviews"],["Let’s talk","contact"]].map(([name,id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{name}<ArrowUpRight size={16}/></a>)}</nav>}</header>
    <main>
      <section id="home" className="hero container">
        <div className="hero-copy"><div className="eyebrow"><span className="status-dot"/> TECHNOLOGY WITH PURPOSE</div>
          <h1>Turning ideas<br/>into <span>real-world</span><br/><span>impact.</span></h1>
          <p>Software. 3D. Electronics.<br/>Thoughtful solutions for ambitious ideas<br className="desktop-break"/> and everyday challenges.</p>
          <div className="hero-actions"><a href="#work" className="button">Explore our work <ArrowUpRight size={18}/></a><a href="#contact" className="text-link">Have an idea? Let’s talk <ArrowRight size={17}/></a></div>
          <div className="hero-note"><span className="mini-line"/> BUILT TO SOLVE. DESIGNED TO MATTER.</div>
        </div>
        <div className="hero-art">{heroImage ? <img src={heroImage} alt="A luminous glass cube enclosing a microprocessor on a circuit grid" width="1472" height="1104" fetchPriority="high"/> : <HeroArt/>}</div>
      </section>
      <div className="discipline-strip"><div className="container">{[[Code2,"SOFTWARE DEVELOPMENT"],[Box,"3D DESIGN"],[Cpu,"ELECTRONICS & IoT"],[Zap,"EVERYDAY SOLUTIONS"]].map(([Icon,label]) => { const I = Icon; return <span key={String(label)}><I size={18}/>{String(label)}<span className="strip-plus">+</span></span>; })}</div></div>
      <section id="about" className="container about-section section"><div><div className="eyebrow">01 / WHO WE ARE</div><h2>Curious minds.<br/><span className="muted-heading">Practical solutions.</span></h2></div><div className="about-copy"><p>We’re Geeklytic Solutions — a technology company at the intersection of software, 3D and electronics.</p><p className="secondary-copy">We turn “what if” into “it works.” From a new digital product to a smarter device or a simple daily fix, we bring a hands-on approach to every challenge.</p><div className="about-values"><span><Check size={15}/> Built around your needs</span><span><Check size={15}/> Ideas to implementation</span></div></div></section>
      <section id="services" className="container section services-section"><div className="section-top"><div><div className="eyebrow">02 / WHAT WE DO</div><h2>Different disciplines.<br/>One solution-minded team.</h2></div><p>From the first sketch to the final system,<br/>we connect the dots.</p></div><div className="service-grid">{capabilities.map(({ icon: Icon, title, text, tags }, i) => <article className="service-card" key={title}><div className="service-card-top"><span className="icon-box"><Icon size={23}/></span><span className="card-number">0{i+1}</span></div><h3>{title}</h3><p>{text}</p><div className="service-tags">{tags}</div><a href="#contact" aria-label={`Discuss ${title}`} className="service-arrow"><ArrowUpRight size={19}/></a></article>)}</div></section>
      <section id="work" className="container section work-section"><div className="section-top"><div><div className="eyebrow">03 / OUR WORK</div><h2>A little of what’s possible.</h2></div><a className="text-link" href="#contact">Build something with us <ArrowUpRight size={17}/></a></div><p className="concept-note">{publishedProjects.length ? "Selected projects · Ideas brought to life." : "Concept showcase · Illustrative examples. Client projects coming soon."}</p><div className="project-grid">{publishedProjects.length > 0 ? publishedProjects.map(project => <article className="project-card" key={project.id}><div className="project-visual dimensional">{project.image_url ? <img src={project.image_url} alt={project.title} width={600} height={400} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <div className="abstract-shapes"><div className="shape-ring"/><div className="shape-cube"/></div>}</div><div className="project-info"><span className="project-category">{project.category}</span><h3>{project.title}</h3><p className="secondary-copy" style={{marginTop:12}}>{project.description}</p><div className="project-tags">{project.tags.split(",").filter(Boolean).map(tag => <span key={tag}>{tag.trim()}</span>)}</div></div></article>) : projects.map((project,i) => <button className="project-card" key={project.title} onClick={() => setSelected(i)}>
        <div className={`project-visual ${project.type}`}><span className="concept-badge">CONCEPT / 0{i+1}</span>{i===0 ? <div className="mock-dashboard"><div className="mock-sidebar"><span className="mock-symbol">g.</span><i/><i/><i/><i/></div><div className="mock-content"><div className="mock-heading">Overview <span>↗</span></div><div className="mock-stats"><span>Revenue<strong>₹ 84,250</strong></span><span>Activity<strong>1,284</strong></span></div><div className="mock-chart"><span/><span/><span/><span/><span/><span/><span/><span/><span/></div><div className="mock-bottom"><i/><i/><i/></div></div></div> : i===1 ? <div className="abstract-shapes"><div className="shape-ring"/><div className="shape-cube"/><div className="shape-orb"/><div className="shape-floor"/></div> : <Circuit/>}<span className="project-open"><MoveUpRight size={19}/></span></div><div className="project-info"><span className="project-category">{project.category}</span><h3>{project.title}</h3><div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></button>)}</div></section>
      <section className="process-section"><div className="container process-inner"><div><div className="eyebrow">HOW WE MAKE IT HAPPEN</div><h2>Less complexity.<br/>More possibility.</h2></div><div className="process-steps">{[["01","Understand","We listen, ask questions and get to the heart of your challenge."],["02","Create","We connect the right ideas, tools and technology to craft your solution."],["03","Deliver","We test, refine and bring it to life — ready for the real world."]].map(([n,title,text]) => <div key={n}><span className="process-number">{n}</span><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>
      <section id="reviews" className="container section review-section"><div><div className="eyebrow">04 / CLIENT PERSPECTIVES</div><h2>Good work starts<br/>with good relationships.</h2><p className="secondary-copy">Collaboration is part of everything we create.</p></div><div className="review-empty">{reviews.length > 0 ? reviews.map(review => <article key={review.id} className="client-review"><span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}</span><p>“{review.quote}”</p><h3>{review.client_name}</h3><small className="secondary-copy">{review.company}</small></article>) : <><Quote size={34}/><h3>Real stories. Real experiences.</h3><p>We’re bringing our clients’ stories here.<br/>Verified reviews will be added soon.</p><a className="text-link" href="#contact">Be part of our next story <ArrowUpRight size={16}/></a></>}</div></section>
      <section id="contact" className="contact-section"><div className="container contact-inner"><div className="contact-copy"><div className="eyebrow"><span className="status-dot"/> 05 / LET’S CONNECT</div><h2>Got a challenge?<br/><span>Let’s solve it.</span></h2><p>A big idea, a small fix, or something in between.<br/>Tell us what’s on your mind.</p><div className="contact-promise"><span className="icon-box"><Sparkles size={23}/></span><div>Great things start with a conversation.<small>No complicated briefs needed.</small></div></div></div>
        <form onSubmit={submit} className="contact-form" aria-label="Project enquiry">{status === "sent" ? <div className="success-message" role="status"><span className="icon-box"><Check size={25}/></span><h3>Your idea is in good hands.</h3><p>Your enquiry has been sent. Thank you for reaching out to Geeklytic Solutions.</p><button type="button" className="text-link" onClick={() => setStatus("idle")}>Send another enquiry <ArrowRight size={17}/></button></div> : <><div className="form-row"><label>Your name<input name="name" required maxLength={100} placeholder="Alex Johnson" autoComplete="name"/></label><label>Email address<input name="email" type="email" required maxLength={255} placeholder="alex@company.com" autoComplete="email"/></label></div><label>What can we help with?<select name="service" defaultValue="Not sure yet">{services.map(service => <option key={service}>{service}</option>)}</select></label><label>A little about your idea<textarea name="message" required minLength={10} maxLength={3000} placeholder="Tell us about your project or the problem you’d like to solve…" rows={4}/></label><div className="form-trap" aria-hidden="true"><label>Leave this empty<input name="botcheck" tabIndex={-1} autoComplete="off"/></label></div>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="form-footer"><span>Your details stay private.</span><button type="submit" className="button" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}<ArrowUpRight size={18}/></button></div></>}</form>
      </div></section>
    </main>
    <footer className="container footer"><a className="footer-brand" href="#home">Geeklytic<span>.</span><small>Solutions that make a difference.</small></a><span>© {new Date().getFullYear()} Geeklytic Solutions</span><a href="#home" className="text-link">Back to top <ArrowUpRight size={15}/></a></footer>
    {activeProject && <div className="modal-backdrop" onClick={() => setSelected(null)}><div role="dialog" aria-modal="true" aria-labelledby="project-title" className="project-dialog" onClick={e => e.stopPropagation()}><button autoFocus className="dialog-close" aria-label="Close project" onClick={() => setSelected(null)}><X/></button><span className="eyebrow">CONCEPT SHOWCASE</span><h2 id="project-title">{activeProject.title}</h2><p>{activeProject.detail}</p><a href="#contact" className="button" onClick={() => setSelected(null)}>Discuss a similar idea <ArrowUpRight size={17}/></a></div></div>}
  </div>;
}
