// Local-only admin page. Loaded at /admin under `npm run dev`; never part of the built site.
import { useEffect, useState } from "react";
import { categories } from "../categories.js";
import "./admin.css";

async function api(path, options) {
  const response = await fetch(`/__admin/${path}`, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

// Resizes to 1600px at most and re-encodes, so phone photos do not bloat the site.
async function uploadImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  const { url } = await api("image", { method: "POST", body: blob });
  return url;
}

function ProjectFields({ item }) {
  return (
    <>
      <label>
        Project title
        <input name="title" defaultValue={item.title} required maxLength={120} autoFocus />
      </label>
      <label>
        Category
        <select name="category" defaultValue={item.category ?? categories[0]}>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Description
        <textarea
          name="description"
          defaultValue={item.description}
          required
          maxLength={5000}
          rows={5}
        />
      </label>
      <label>
        Link to the app or project (optional)
        <input
          name="link"
          type="url"
          defaultValue={item.link}
          maxLength={500}
          placeholder="https://"
        />
      </label>
      <label>
        Tags, separated by commas
        <input name="tags" defaultValue={item.tags} maxLength={300} />
      </label>
      {item.image_url && (
        <div className="admin-current-image">
          <img src={item.image_url} alt="Current picture" />
          <label className="admin-check">
            <input type="checkbox" name="removeImage" /> Remove this picture
          </label>
        </div>
      )}
      <label>
        {item.image_url ? "Replace picture" : "Picture (optional)"}
        <input type="file" name="image" accept="image/*" />
      </label>
    </>
  );
}

function ReviewFields({ item }) {
  return (
    <>
      <label>
        Client name
        <input name="client_name" defaultValue={item.client_name} required maxLength={100} />
      </label>
      <label>
        Company
        <input name="company" defaultValue={item.company} maxLength={150} />
      </label>
      <label>
        Review
        <textarea name="quote" defaultValue={item.quote} required maxLength={2000} rows={5} />
      </label>
      <label>
        Rating
        <select name="rating" defaultValue={item.rating ?? 5}>
          {[5, 4, 3, 2, 1].map((rating) => (
            <option key={rating} value={rating}>
              {rating} out of 5
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

export default function Admin() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("projects");
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.title = "Admin, Geeklytic Solutions";
    api("data")
      .then(setData)
      .catch((failure) => setError(failure.message));
  }, []);

  const noun = tab === "projects" ? "project" : "review";

  function edit(item) {
    setEditing(item);
    setError("");
    setSaved(false);
  }

  async function run(action) {
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const next = await action();
      setData(await api("data", { method: "POST", body: JSON.stringify(next) }));
      setEditing(null);
      setSaved(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(async () => {
      const { image, removeImage, ...fields } = Object.fromEntries(form);
      const item = { ...editing, ...fields, published: form.has("published") };
      if (tab === "projects") {
        if (removeImage) item.image_url = "";
        if (image?.size) item.image_url = await uploadImage(image);
      }
      const list = data[tab];
      const exists = list.some((entry) => entry.id === item.id);
      return {
        ...data,
        [tab]: exists
          ? list.map((entry) => (entry.id === item.id ? item : entry))
          : [item, ...list],
      };
    });
  }

  function remove(item) {
    const name = item.title ?? item.client_name;
    if (!window.confirm(`Delete “${name}”? Its uploaded picture is deleted too.`)) return;
    run(async () => ({ ...data, [tab]: data[tab].filter((entry) => entry.id !== item.id) }));
  }

  return (
    <main className="admin">
      <header className="admin-header">
        <h1>Site admin</h1>
        <a href="/" target="_blank" rel="noreferrer" className="text-link">
          View website
        </a>
      </header>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="form-note" role="status">
          Saved on this computer. Commit and push to put it online.
        </p>
      )}
      {!data ? (
        <p>Loading…</p>
      ) : editing ? (
        <form key={editing.id} onSubmit={submit} className="admin-form">
          <h2>{`${noun[0].toUpperCase()}${noun.slice(1)} details`}</h2>
          {tab === "projects" ? <ProjectFields item={editing} /> : <ReviewFields item={editing} />}
          <label className="admin-check">
            <input type="checkbox" name="published" defaultChecked={editing.published} /> Show on
            the website
          </label>
          <div className="admin-actions">
            <button type="submit" className="button" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </button>
            <button type="button" className="text-link" onClick={() => edit(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <nav className="admin-tabs" aria-label="Content type">
            {["projects", "reviews"].map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
              >
                {name === "projects" ? "Projects" : "Reviews"}
              </button>
            ))}
            <button
              type="button"
              className="button"
              onClick={() => edit({ id: crypto.randomUUID() })}
            >
              Add {noun}
            </button>
          </nav>
          {data[tab].length === 0 && <p className="secondary-copy">No {tab} yet.</p>}
          <ul className="admin-list">
            {data[tab].map((item) => (
              <li key={item.id}>
                {item.image_url && <img src={item.image_url} alt="" />}
                <div>
                  <strong>{item.title ?? item.client_name}</strong>
                  <span>{item.published ? "On the website" : "Draft"}</span>
                </div>
                <button type="button" className="text-link" onClick={() => edit(item)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="text-link"
                  disabled={busy}
                  onClick={() => remove(item)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
