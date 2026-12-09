import Link from "next/link";
import { InfoPage } from "@/components/layout/InfoPage";
import { ContactForm } from "@/components/layout/ContactForm";
import { PAGE_OG } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "Contact the Image Cook team with questions, bug reports, file format requests or feedback about our free, browser-based image and PDF tools.";

export const metadata = pageMetadata({
  title: "Contact Us — Questions, Bug Reports & Feedback",
  description: DESCRIPTION,
  path: "/contact",
  og: PAGE_OG.contact,
});

export default function ContactPage() {
  return (
    <InfoPage description={DESCRIPTION} schemaType="ContactPage"
      title="Contact us"
      path="/contact"
      intro="Questions, bug reports, format requests and feedback are all welcome. We usually reply within a few working days."
    >
      <div className="not-prose my-8 rounded-2xl border border-line bg-canvas/60 p-5 sm:p-6">
        <ContactForm email={SITE.contactEmail} />
      </div>
      <h2>Before you write</h2>
      <ul>
        <li>
          <strong>We can’t see your files.</strong> Everything is processed in your browser, so we have no copy of anything you converted. If a
          conversion failed, tell us the tool, the file type and size, your browser and device, and any error message shown.
        </li>
        <li>
          <strong>Please don’t send confidential documents.</strong> If we need a sample to reproduce a bug, we will ask for a file that contains
          no personal information.
        </li>
        <li>
          <strong>Check the tool’s FAQ.</strong> Each tool page lists supported formats and known limitations — many answers are already there.
        </li>
      </ul>
      <h2>Privacy requests</h2>
      <p>
        For questions about data and cookies, including advertising cookies, see our <Link href="/privacy-policy">privacy policy</Link>, then
        contact us using the topic “Privacy request”.
      </p>
    </InfoPage>
  );
}
