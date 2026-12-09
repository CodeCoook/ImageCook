import Link from "next/link";
import { InfoPage } from "@/components/layout/InfoPage";
import { PAGE_OG } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "The terms that apply when you use Image Cook’s free browser-based image and PDF tools, guides and website, including acceptable use and liability limits.";

export const metadata = pageMetadata({
  title: "Terms and Conditions for Using Our Tools",
  description: DESCRIPTION,
  path: "/terms",
  og: PAGE_OG.terms,
});

export default function TermsPage() {
  return (
    <InfoPage description={DESCRIPTION} title="Terms and Conditions" path="/terms" updated={SITE.legalUpdated} intro={`By using ${SITE.name} you agree to these terms. Please read them carefully.`}>
      <h2>1. The service</h2>
      <p>
        {SITE.name} provides free, browser-based tools for converting, compressing and editing image and PDF files, together with informational
        guides. The tools run on your own device. We may add, change or remove tools at any time.
      </p>
      <h2>2. Acceptable use</h2>
      <ul>
        <li>Use the tools only with files you own or are authorised to process.</li>
        <li>Do not use the tools to remove protection from documents you are not entitled to access, to infringe copyright, or for any unlawful purpose.</li>
        <li>Do not attempt to disrupt the website, interfere with its security, or access it through automated means that place an unreasonable load on it.</li>
      </ul>
      <h2>3. Your content</h2>
      <p>
        You keep all rights to your files. Because processing happens in your browser, we do not receive or store them. You are responsible for
        keeping copies of your original files and for checking that each result meets your needs before relying on it.
      </p>
      <h2>4. No warranty</h2>
      <p>
        The tools and content are provided “as is” and “as available”, without warranties of any kind, express or implied, including fitness for a
        particular purpose and non-infringement. Conversions can differ from the original — for example, Office documents are simplified,
        compression reduces quality, and OCR may contain errors. Each tool page describes known limitations.
      </p>
      <h2>5. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, {SITE.name} is not liable for any indirect, incidental or consequential loss, or for loss of data,
        arising from your use of the website or tools. Nothing in these terms limits liability that cannot be limited by law.
      </p>
      <h2>6. Electronic signatures and security features</h2>
      <p>
        The Sign PDF tool places a visual signature image on a document; it does not create a certificate-based digital signature. Whether such a
        signature is legally effective depends on your jurisdiction and agreement. Password protection and redaction are provided to help you,
        but you remain responsible for verifying the output before sharing sensitive documents.
      </p>
      <h2>7. Third-party content and advertising</h2>
      <p>
        The website may display advertising from third parties such as Google and may link to other websites. We are not responsible for
        third-party content, products or privacy practices. See our <Link href="/privacy-policy">privacy policy</Link>.
      </p>
      <h2>8. Intellectual property</h2>
      <p>
        The website design, text, guides and logo are owned by {SITE.name}. Open-source libraries used by the tools remain subject to their own
        licences.
      </p>
      <h2>9. Changes</h2>
      <p>We may update these terms from time to time. Continued use of the website after changes means you accept the updated terms.</p>
      <h2>10. Contact</h2>
      <p>Questions about these terms can be sent through our <Link href="/contact">contact page</Link>.</p>
    </InfoPage>
  );
}
