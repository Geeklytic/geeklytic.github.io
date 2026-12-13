// Makes "/images/x.webp" work when the site is served from a sub-folder, as on GitHub Pages.
export const asset = (path) =>
  path.startsWith("/") ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;
