// Vite plugin behind the local admin page.
// Content lives in src/data.json and uploaded pictures in public/images/.
// The write API exists only under `npm run dev`; the built site has no admin and no API.
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { categories } from "./src/categories.js";

const VIRTUAL = "virtual:content";
const RESOLVED = `\0${VIRTUAL}`;
const UPLOAD = /^upload-[0-9a-f-]{36}\.(png|webp)$/;
const LOOPBACK = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];

function text(value, label, max, required = true) {
  const result = String(value ?? "").trim();
  if (required && !result) throw new Error(`${label} is required.`);
  if (result.length > max) throw new Error(`${label} is longer than ${max} characters.`);
  return result;
}

// Keeps only known fields, so nothing unexpected reaches the file.
export function cleanContent({ projects, reviews }) {
  if (!Array.isArray(projects) || !Array.isArray(reviews)) throw new Error("Invalid content.");
  return {
    projects: projects.map((p) => {
      if (!categories.includes(p.category)) throw new Error("Choose a category.");
      const image = text(p.image_url, "Image address", 500, false);
      if (image && !image.startsWith("/images/") && !image.startsWith("https://")) {
        throw new Error("Image address must start with https://");
      }
      const link = text(p.link, "Link", 500, false);
      // Only web addresses: a javascript: link would run code on the site.
      if (link && !/^https?:\/\//i.test(link)) throw new Error("Link must start with https://");
      return {
        id: text(p.id, "Id", 60),
        title: text(p.title, "Title", 120),
        category: p.category,
        description: text(p.description, "Description", 5000),
        image_url: image,
        link,
        tags: text(p.tags, "Tags", 300, false),
        published: p.published === true,
      };
    }),
    reviews: reviews.map((r) => {
      const rating = Number(r.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error("Rating must be 1 to 5.");
      }
      return {
        id: text(r.id, "Id", 60),
        client_name: text(r.client_name, "Client name", 100),
        company: text(r.company, "Company", 150, false),
        quote: text(r.quote, "Review", 2000),
        rating,
        published: r.published === true,
      };
    }),
  };
}

// Drafts are removed before the content is bundled into the site.
export const publicContent = ({ projects, reviews }) => ({
  projects: projects.filter((p) => p.published),
  reviews: reviews.filter((r) => r.published),
});

// Only this computer, and only the admin page itself, may use the write API.
export function isLocalRequest({ method, headers, socket }) {
  const host = headers.host ?? "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return false;
  if (!LOOPBACK.includes(socket.remoteAddress)) return false;
  if (method === "GET") return true;
  return headers.origin === `http://${host}` || headers.origin === `https://${host}`;
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error("The file is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function imageType(bytes) {
  if (bytes.subarray(0, 4).toString("hex") === "89504e47") return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    return "webp";
  }
  throw new Error("Only PNG or WebP images can be saved.");
}

export default function admin() {
  let dataFile;
  let imageDir;
  const read = async () => JSON.parse(await readFile(dataFile, "utf8"));

  async function save(content) {
    await writeFile(`${dataFile}.tmp`, `${JSON.stringify(content, null, 2)}\n`);
    await rename(`${dataFile}.tmp`, dataFile);
    // Delete uploads that no project uses any more. Hand-added images are left alone.
    const used = new Set(content.projects.map((p) => path.basename(p.image_url)));
    for (const name of await readdir(imageDir).catch(() => [])) {
      if (UPLOAD.test(name) && !used.has(name)) await rm(path.join(imageDir, name));
    }
  }

  return {
    name: "local-admin",
    configResolved(config) {
      dataFile = path.join(config.root, "src", "data.json");
      imageDir = path.join(config.publicDir, "images");
    },
    resolveId: (id) => (id === VIRTUAL ? RESOLVED : undefined),
    async load(id) {
      if (id !== RESOLVED) return;
      return `export default ${JSON.stringify(publicContent(await read()))};`;
    },
    configureServer(server) {
      // Forget the cached content, without reloading the page being edited.
      const refresh = () => {
        const module = server.moduleGraph.getModuleById(RESOLVED);
        if (module) server.moduleGraph.invalidateModule(module);
      };
      server.watcher.on("change", (file) => path.resolve(file) === dataFile && refresh());

      server.middlewares.use("/__admin", async (req, res) => {
        const reply = (status, body) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        if (!isLocalRequest(req)) return reply(403, { error: "Local use only." });
        try {
          if (req.method === "GET" && req.url === "/data") return reply(200, await read());
          if (req.method === "POST" && req.url === "/data") {
            const content = cleanContent(JSON.parse(await readBody(req, 1_000_000)));
            await save(content);
            refresh();
            return reply(200, content);
          }
          if (req.method === "POST" && req.url === "/image") {
            const bytes = await readBody(req, 5_000_000);
            const name = `upload-${randomUUID()}.${imageType(bytes)}`;
            await mkdir(imageDir, { recursive: true });
            await writeFile(path.join(imageDir, name), bytes);
            return reply(200, { url: `/images/${name}` });
          }
          return reply(404, { error: "Not found." });
        } catch (error) {
          return reply(400, { error: error.message });
        }
      });
    },
  };
}
