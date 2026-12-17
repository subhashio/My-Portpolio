import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage, type SendMessageState } from "@/lib/actions/send-message";
import { LIMITS } from "@/lib/contact-form";
import { contact, site } from "@/lib/content";
import { Icon, type IconName } from "../Icon";
import { Panel } from "../Panel";
import { SiteLink } from "../SiteLink";

/** Rough continents as ellipses: centre x, centre y, radius x, radius y (0 to 1). */
const LAND = [
  [0.13, 0.3, 0.1, 0.14],
  [0.22, 0.24, 0.08, 0.08],
  [0.25, 0.62, 0.06, 0.16],
  [0.29, 0.78, 0.035, 0.08],
  [0.47, 0.27, 0.05, 0.07],
  [0.52, 0.33, 0.07, 0.07],
  [0.5, 0.58, 0.075, 0.18],
  [0.66, 0.3, 0.15, 0.13],
  [0.72, 0.46, 0.06, 0.08],
  [0.8, 0.55, 0.03, 0.05],
  [0.84, 0.74, 0.06, 0.06],
  [0.39, 0.16, 0.04, 0.05],
];
const DOT_GAP = 11;

function drawMap(canvas: HTMLCanvasElement) {
  const w = (canvas.width = canvas.clientWidth);
  const h = (canvas.height = canvas.clientHeight);
  const ctx = canvas.getContext("2d");
  if (!ctx || !w) return;
  for (let x = DOT_GAP / 2; x < w; x += DOT_GAP) {
    for (let y = DOT_GAP / 2; y < h; y += DOT_GAP) {
      const onLand = LAND.some(
        ([cx, cy, rx, ry]) => ((x / w - cx) / rx) ** 2 + ((y / h - cy) / ry) ** 2 < 1,
      );
      if (!onLand) continue;
      const glow = 0.5 + 0.5 * Math.sin(x * 0.05) * Math.cos(y * 0.07);
      ctx.fillStyle = `rgba(255,79,15,${0.12 + 0.4 * glow})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function DottedMap() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => drawMap(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}

function EmailCard() {
  const [label, setLabel] = useState("COPY");

  useEffect(() => {
    if (label === "COPY") return;
    const timer = setTimeout(() => setLabel("COPY"), 1600);
    return () => clearTimeout(timer);
  }, [label]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setLabel("COPIED");
    } catch {
      setLabel("SELECT IT");
    }
  };

  return (
    <div className="cc">
      <div className="ico">
        <Icon name="mail" />
      </div>
      <button type="button" className="copy" onClick={copy}>
        {label}
      </button>
      <span className="go">↗</span>
      <small>Email</small>
      {/* <wbr> lets a narrow card break the address at the "@", not mid-word. */}
      <span>
        {contact.email.split("@")[0]}
        <wbr />@{contact.email.split("@")[1]}
      </span>
    </div>
  );
}

const profiles: { label: string; icon: IconName; url: string; handle: string }[] = [
  { label: "GitHub", icon: "github", ...contact.github },
  { label: "LinkedIn", icon: "linkedin", ...contact.linkedin },
  { label: "Instagram", icon: "instagram", ...contact.instagram },
  // Hidden for now:
  // { label: "LeetCode", icon: "leetcode", ...contact.leetcode },
];

/** Hands the message to the visitor's own email app: used only if no mail service is set up. */
function openEmailApp(fields: { name: string; email: string; message: string }) {
  const subject = `Portfolio message from ${fields.name}`;
  const body = `${fields.message}\n\n${fields.name}\n${fields.email}`;
  window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const initialState: SendMessageState = { status: "idle", message: "" };

async function submitMessage(previous: SendMessageState, data: FormData) {
  const result = await sendMessage(previous, data);
  if (result.status === "no-service" && result.fields) {
    openEmailApp(result.fields);
    return {
      ...result,
      message: `Opening your email app. If nothing happens, write to ${contact.email}.`,
    };
  }
  return result;
}

function ContactForm() {
  const [state, formAction, pending] = useActionState(submitMessage, initialState);
  const [length, setLength] = useState(0);
  const startedAt = useRef<HTMLInputElement>(null);
  // After sending, React resets the fields to these: empty once sent, kept if it failed.
  const kept = state.status === "sent" ? undefined : state.fields;

  return (
    <form
      className="rv d1"
      action={formAction}
      onFocus={() => {
        if (startedAt.current && !startedAt.current.value) {
          startedAt.current.value = String(Date.now());
        }
      }}
      onReset={() => setLength(kept?.message.length ?? 0)}
    >
      <div className="fh kick">Send a message</div>
      <label>
        Name
        <input
          name="name"
          autoComplete="name"
          placeholder="Your name"
          maxLength={LIMITS.name}
          defaultValue={kept?.name}
          required
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="alan.turing@gmail.com"
          maxLength={LIMITS.email}
          defaultValue={kept?.email}
          required
        />
      </label>
      <label>
        <div>
          Message
          <small>
            {length}/{LIMITS.message}
          </small>
        </div>
        <textarea
          name="message"
          rows={3}
          maxLength={LIMITS.message}
          placeholder="Tell me about your project, idea, or just say hi…"
          defaultValue={kept?.message}
          onChange={(event) => setLength(event.target.value.length)}
          required
        />
      </label>
      {/* Spam traps: hidden from people, so only bots fill in "website". */}
      <input ref={startedAt} type="hidden" name="startedAt" />
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="send" disabled={pending}>
        {pending ? "Sending…" : "Send message ↗"}
      </button>
      <p className={`sent is-${state.status}`} aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}

export function Contact() {
  return (
    <Panel id="contact">
      <DottedMap />
      <div className="wrap">
        <div className="rv">
          <h2>
            Let&apos;s build <em>something</em> great
          </h2>
          <span className="sub" style={{ display: "inline-block" }}>
            Have a role, a project, or an idea? My inbox is open.
          </span>
          <div className="cgrid">
            <EmailCard />
            {profiles.map(({ label, icon, url, handle }) => (
              <SiteLink key={label} className="cc" href={url}>
                <div className="ico">
                  <Icon name={icon} />
                </div>
                <span className="go">↗</span>
                <small>{label}</small>
                <span>{handle}</span>
              </SiteLink>
            ))}
          </div>
        </div>
        <ContactForm />
      </div>
      <footer>© 2026 {site.name}</footer>
    </Panel>
  );
}
