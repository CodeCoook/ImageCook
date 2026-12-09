import Link from "next/link";
import { InfoPage } from "@/components/layout/InfoPage";
import { PAGE_OG } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "Important information about the accuracy of Image Cook’s tools and guides, file conversion limitations, external links and how advertising appears on the site.";

export const metadata = pageMetadata({
  title: "Disclaimer — Tool Accuracy, Limits & Advertising",
  description: DESCRIPTION,
  path: "/disclaimer",
  og: PAGE_OG.disclaimer,
});

export default function DisclaimerPage() {
  return (
    <InfoPage description={DESCRIPTION} title="Disclaimer" path="/disclaimer" updated={SITE.legalUpdated}>
      <h2>General information</h2>
      <p>
        The tools and guides on {SITE.name} are provided for general informational and productivity purposes. We work to keep them accurate and
        reliable, but we make no guarantee that results will be error-free or suitable for every purpose.
      </p>
      <h2>Conversion results</h2>
      <p>
        File conversion and compression involve trade-offs. Lossy formats discard detail; converting Word, PowerPoint and Excel files in a browser
        simplifies their layout; PDF-to-Office conversion focuses on text; and optical character recognition can misread characters. Always
        review the output — especially before submitting official, legal, financial or medical documents — and keep your original files.
      </p>
      <h2>Not professional advice</h2>
      <p>
        Our guides explain general good practice. They are not legal, financial or security advice. For example, whether an electronic signature
        is binding, or what redaction a regulator requires, depends on your situation and jurisdiction; consult a qualified professional where it
        matters.
      </p>
      <h2>Security features</h2>
      <p>
        Password protection uses standard PDF encryption, and redaction flattens marked pages so hidden text is removed. These features reduce risk
        but cannot protect against every threat; a weak password can be guessed, and anything visible on a page can still be photographed or
        copied by an authorised reader.
      </p>
      <h2>External links and advertising</h2>
      <p>
        The site may contain links to other websites and advertisements served by third parties such as Google AdSense. We do not endorse and are
        not responsible for the content of external sites or advertised products. See the <Link href="/privacy-policy">privacy policy</Link> for
        how advertising cookies work.
      </p>
      <h2>Trademarks</h2>
      <p>
        Microsoft Word, PowerPoint and Excel, Adobe PDF, and other product names are trademarks of their respective owners. They are mentioned
        only to describe file formats; {SITE.name} is not affiliated with or endorsed by those companies.
      </p>
    </InfoPage>
  );
}
