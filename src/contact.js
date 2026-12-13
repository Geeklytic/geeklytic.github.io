// Sends enquiries without a server. Set one of the two variables from .env.example.
const SUBJECT = "New Geeklytic Solutions enquiry";

const fromEnv = () => ({
  accessKey: import.meta.env.VITE_WEB3FORMS_KEY,
  email: import.meta.env.VITE_CONTACT_EMAIL,
  open: (url) => window.location.assign(url),
});

// Returns "sent" when delivered, or "opened" when handed to the visitor's mail app.
export async function sendEnquiry(fields, config = fromEnv()) {
  if (fields.botcheck) return "sent";

  const name = fields.name.trim();
  const email = fields.email.trim();
  const message = fields.message.trim();
  const { service } = fields;
  if (!name) throw new Error("Please enter your name.");
  if (message.length < 10) throw new Error("Tell us a little more (at least 10 characters).");

  if (config.accessKey) {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: config.accessKey,
        subject: SUBJECT,
        name,
        email,
        service,
        message,
      }),
      signal: AbortSignal.timeout(15000),
    }).catch(() => null);
    if (!response?.ok) throw new Error("We couldn’t send your enquiry. Please try again.");
    return "sent";
  }

  if (config.email) {
    const body = `Name: ${name}\nEmail: ${email}\nService: ${service}\n\n${message}`;
    config.open(
      `mailto:${config.email}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body)}`,
    );
    return "opened";
  }

  throw new Error("The contact form is not set up yet.");
}
