import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/contact-schema";

const valid = { name: "Test visitor", email: "test@example.com", service: "Software development", message: "Please help with our software project." };
describe("Contact validation", () => {
  it("accepts a complete enquiry", () => expect(contactSchema.safeParse(valid).success).toBe(true));
  it("rejects invalid email addresses", () => expect(contactSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false));
  it("rejects empty names", () => expect(contactSchema.safeParse({ ...valid, name: " " }).success).toBe(false));
  it("requires a meaningful message", () => expect(contactSchema.safeParse({ ...valid, message: "short" }).success).toBe(false));
  it("rejects unsupported services", () => expect(contactSchema.safeParse({ ...valid, service: "Other" }).success).toBe(false));
});