import { z } from "zod";

export const services = ["Software development", "3D design & development", "Electronics & IoT", "Everyday solutions", "Not sure yet"] as const;
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  service: z.enum(services),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(3000),
  trap: z.string().max(200).default(""),
});