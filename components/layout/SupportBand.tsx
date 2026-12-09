import Link from "next/link";
import { Bug, FileQuestion, Lightbulb, MessageSquare } from "lucide-react";

/** Site-wide support call-to-action shown above the footer. */
export function SupportBand() {
  const items = [
    { icon: FileQuestion, title: "Ask a question", text: "Not sure which tool fits your file? Tell us what you are trying to do." },
    { icon: Bug, title: "Report a problem", text: "If a file converts incorrectly, describe the file type and what went wrong." },
    { icon: Lightbulb, title: "Suggest a tool", text: "Need a format or feature we do not have yet? Requests shape what we build next." },
  ];
  return (
    <section aria-labelledby="support-heading" className="container-page py-16">
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <p className="eyebrow mb-2">Support & feedback</p>
            <h2 id="support-heading" className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Questions, bugs or format requests?
            </h2>
            <p className="mt-3 text-muted">We read every message. Because your files never reach our servers, please describe the problem rather than attaching documents that contain personal information.</p>
            <Link href="/contact" className="mt-6 inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 font-semibold text-white shadow-brand transition-colors hover:bg-brand-600">
              <MessageSquare className="h-4 w-4" aria-hidden="true" /> Contact us
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {items.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl bg-canvas p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand ring-1 ring-line">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-bold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
