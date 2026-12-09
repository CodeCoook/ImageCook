"use client";

import { Mail, Send } from "lucide-react";
import { useState } from "react";
import { Alert } from "@/components/tools/shared/Feedback";

const TOPICS = [
  "Question about a tool",
  "Bug or conversion problem",
  "Feature or format request",
  "Feedback on a guide",
  "Advertising or partnership",
  "Privacy request",
  "Other",
];

/**
 * The site has no backend, so the form composes an email in the visitor's own mail app.
 * Nothing is sent until they press Send there.
 */
export function ContactForm({ email }: { email: string }) {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);

  if (!email) {
    return (
      <Alert tone="warning">
        The contact address has not been configured yet. Site owner: set <code className="break-all">NEXT_PUBLIC_CONTACT_EMAIL</code> in your environment and redeploy.
      </Alert>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) return setError("Please write at least a short sentence so we can help.");
    setError(null);
    const subject = `[Image Cook] ${topic}`;
    const body = `${message.trim()}\n\n— ${name.trim() || "Image Cook visitor"}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">Your name (optional)</label>
          <input id="c-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="c-topic">Topic</label>
          <select id="c-topic" className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-msg">Message</label>
        <textarea id="c-msg" className="field min-h-40" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={4000} placeholder="Which tool were you using, what file type, and what happened?" />
        <p className="mt-1 text-xs text-muted">{message.length}/4000 · Please don’t include passwords or sensitive personal data.</p>
      </div>
      {error && <Alert>{error}</Alert>}
      {opened && <Alert tone="success">Your email app should now be open with the message ready. If nothing happened, write to us directly at {email}.</Alert>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-600">
          <Send className="h-4 w-4" aria-hidden="true" /> Open in my email app
        </button>
        <a href={`mailto:${email}`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline">
          <Mail className="h-4 w-4" aria-hidden="true" /> {email}
        </a>
      </div>
    </form>
  );
}
