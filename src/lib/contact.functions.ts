import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact-schema";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator(contactSchema)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { notifyOwner } = await import("@lovable.dev/email-js");
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      id, name: data.name, email: data.email, service: data.service, message: data.message,
    });
    if (error) {
      console.error("Contact submission could not be saved", error.code);
      return { ok: false };
    }
    if (!data.trap) await notifyOwner({
      subject: "New Geeklytic Solutions enquiry",
      text: `Name: ${data.name}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message}`,
      replyTo: data.email,
    }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` });
    return { ok: true };
  });