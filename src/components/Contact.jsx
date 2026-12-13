import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Sparkles } from "lucide-react";
import { sendEnquiry } from "../contact.js";
import { services } from "../content.js";

function Form() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setStatus("sending");
    try {
      setStatus(await sendEnquiry(fields));
    } catch (failure) {
      setError(failure.message);
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="success-message" role="status">
        <span className="icon-box">
          <Check size={25} />
        </span>
        <h3>Your idea is in good hands.</h3>
        <p>Your enquiry has been sent. Thank you for reaching out to Geeklytic Solutions.</p>
        <button type="button" className="text-link" onClick={() => setStatus("idle")}>
          Send another enquiry <ArrowRight size={17} />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} aria-label="Project enquiry">
      <div className="form-row">
        <label>
          Your name
          <input
            name="name"
            required
            maxLength={100}
            placeholder="Alex Johnson"
            autoComplete="name"
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            maxLength={255}
            placeholder="alex@example.com"
            autoComplete="email"
          />
        </label>
      </div>
      <label>
        What can we help with?
        <select name="service" defaultValue="Not sure yet">
          {services.map((service) => (
            <option key={service}>{service}</option>
          ))}
        </select>
      </label>
      <label>
        A little about your idea
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={3000}
          rows={4}
          placeholder="Tell us about your project or the problem you’d like to solve…"
        />
      </label>
      <div className="form-trap" aria-hidden="true">
        <label>
          Leave this empty
          <input name="botcheck" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {status === "opened" && (
        <p className="form-note" role="status">
          Your mail app should open with the message filled in. Press send there.
        </p>
      )}
      <div className="form-footer">
        <span>Your details stay private.</span>
        <button type="submit" className="button" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send enquiry"}
          <ArrowUpRight size={18} />
        </button>
      </div>
    </form>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="contact-section">
      <div className="container contact-inner">
        <div className="contact-copy">
          <div className="eyebrow">
            <span className="status-dot" /> Let’s connect
          </div>
          <h2>
            Got a challenge?
            <br />
            <span>Let’s solve it.</span>
          </h2>
          <p>
            A big idea, a small fix, or something in between.
            <br />
            Tell us what’s on your mind.
          </p>
          <div className="contact-promise">
            <span className="icon-box">
              <Sparkles size={23} />
            </span>
            <div>
              Great things start with a conversation.
              <small>No complicated briefs needed.</small>
            </div>
          </div>
        </div>
        <div className="contact-form">
          <Form />
        </div>
      </div>
    </section>
  );
}
