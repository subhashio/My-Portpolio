"use server";

import { LIMITS } from "@/lib/contact-form";
import { contact } from "@/lib/content";

export type SendMessageState = {
  status: "idle" | "sent" | "invalid" | "error" | "no-service";
  message: string;
  /** What the visitor typed, so the form keeps it when sending fails. */
  fields?: { name: string; email: string; message: string };
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Real people take a few seconds to fill the form in; most bots don't. */
const MIN_FILL_MS = 3000;

const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

/**
 * Sends a contact-form message to your inbox through Resend.
 * RESEND_API_KEY must be set (.env locally, Environment Variables on Vercel).
 * Optional: CONTACT_FROM_EMAIL (default contact@subhashadhikari.dev, a domain
 * verified in Resend) and CONTACT_TO_EMAIL (default: the email in lib/content.ts).
 */
export async function sendMessage(
  _previous: SendMessageState,
  data: FormData,
): Promise<SendMessageState> {
  const fields = {
    name: text(data, "name"),
    email: text(data, "email"),
    message: text(data, "message"),
  };

  // Spam traps: a hidden field only bots fill in, and a form sent too fast to be human.
  // Answer as if it worked, so bots learn nothing.
  const startedAt = Number(data.get("startedAt"));
  if (text(data, "website") || (startedAt && Date.now() - startedAt < MIN_FILL_MS)) {
    return { status: "sent", message: "Thanks! Your message is on its way." };
  }

  if (
    !fields.name ||
    !fields.message ||
    !EMAIL_PATTERN.test(fields.email) ||
    fields.name.length > LIMITS.name ||
    fields.email.length > LIMITS.email ||
    fields.message.length > LIMITS.message
  ) {
    return {
      status: "invalid",
      message: "Please fill in your name, a valid email and a message.",
      fields,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { status: "no-service", message: "", fields };
  }

  // One line only: a name with line breaks could otherwise tamper with the subject.
  const name = fields.name.replace(/\s+/g, " ");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <contact@subhashadhikari.dev>",
        to: [process.env.CONTACT_TO_EMAIL ?? contact.email],
        reply_to: fields.email,
        subject: `Portfolio message from ${name}`,
        text: `${fields.message}\n\n${name}\n${fields.email}\n\nSent from the contact form on your portfolio. Reply to answer them directly.`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(
        "Contact form: Resend refused the message",
        response.status,
        await response.text(),
      );
      throw new Error(`Resend responded ${response.status}`);
    }
  } catch (error) {
    console.error("Contact form: sending failed", error);
    return {
      status: "error",
      message: `Sorry, that didn't send. Please email me at ${contact.email}.`,
      fields,
    };
  }

  return { status: "sent", message: "Thanks! Your message is on its way. I'll reply soon." };
}
