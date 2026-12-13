// Sends enquiries without a server. Set one of these in .env (see .env.example).
const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL;

export async function sendEnquiry({ name, email, service, message, botcheck }) {
  if (botcheck) return "sent";
  if (!name.trim()) throw new Error("Please enter your name.");
  if (message.trim().length < 10) throw new Error("Tell us a little more (at least 10 characters).");

  const subject = "New Geeklytic Solutions enquiry";

  if (accessKey) {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: accessKey, subject, name, email, service, message }),
    }).catch(() => null);
    if (!response?.ok) throw new Error("We couldn’t send your enquiry. Please try again.");
    return "sent";
  }

  if (contactEmail) {
    const body = `Name: ${name}\nEmail: ${email}\nService: ${service}\n\n${message}`;
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return "opened";
  }

  throw new Error("The contact form is not set up yet.");
}
