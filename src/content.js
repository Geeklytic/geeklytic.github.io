// Page copy lives here. Projects and reviews come from data.json, edited at /admin.
import { Box, Code2, Cpu, Zap } from "lucide-react";
import published from "virtual:content";
import { categories } from "./categories.js";

// To use a hero photo, put it in public/ and set e.g. "/technology-cube.png".
export const heroImage = "";

export const navLinks = [
  { id: "about", label: "About" },
  { id: "services", label: "What we do" },
  { id: "work", label: "Our work" },
  { id: "reviews", label: "Reviews" },
];

export const disciplines = [
  { icon: Code2, label: "Software development" },
  { icon: Box, label: "3D design" },
  { icon: Cpu, label: "Electronics and IoT" },
  { icon: Zap, label: "Everyday solutions" },
];

export const capabilities = [
  {
    icon: Code2,
    title: categories[0],
    text: "Purpose-built websites, applications and software that make complex things feel simple.",
    tags: "Web apps, custom software, automation",
  },
  {
    icon: Box,
    title: categories[1],
    text: "Bring ideas into a new dimension with detailed models, product visualizations and interactive experiences.",
    tags: "3D modeling, visualization, prototyping",
  },
  {
    icon: Cpu,
    title: categories[2],
    text: "Connect the physical and digital. Smart devices, embedded systems and electronics built around your needs.",
    tags: "Embedded systems, IoT, PCB design",
  },
  {
    icon: Zap,
    title: categories[3],
    text: "Small challenges deserve smart thinking too. Practical technology that makes your day work better.",
    tags: "Problem solving, integration, tech support",
  },
];

// Shown while publishedProjects is empty. These are illustrations, not client work.
export const concepts = [
  {
    title: "A clearer view of your business",
    category: "Software development",
    visual: "dashboard",
    tags: ["Web application", "Dashboard"],
    detail:
      "An illustrative business dashboard concept: one intuitive workspace for insights, activity and day-to-day operations. This is a concept example, not a commissioned client project.",
  },
  {
    title: "Ideas, in another dimension",
    category: "3D design & development",
    visual: "dimensional",
    tags: ["3D visualization", "Product design"],
    detail:
      "An illustrative exploration of form, material and light, showing how 3D visualization can help communicate a product before it is manufactured. This is a concept example, not a commissioned client project.",
  },
  {
    title: "Smarter spaces. Connected living.",
    category: "Electronics & IoT",
    visual: "circuit",
    tags: ["IoT", "Embedded systems"],
    detail:
      "An illustrative connected-device concept for making everyday environments more useful through electronics, sensing and automation. This is a concept example, not a commissioned client project.",
  },
];

// Published entries from data.json. While there are no projects, the concepts above are shown.
export const publishedProjects = published.projects;
export const reviews = published.reviews;

export const processSteps = [
  { title: "Understand", text: "We listen, ask questions and get to the heart of your challenge." },
  {
    title: "Create",
    text: "We connect the right ideas, tools and technology to craft your solution.",
  },
  { title: "Deliver", text: "We test, refine and bring it to life, ready for the real world." },
];

export const services = [...capabilities.map((c) => c.title), "Not sure yet"];
