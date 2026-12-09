import Link from "next/link";
import { InfoPage } from "@/components/layout/InfoPage";
import { IMAGE_TOOLS, PDF_TOOLS } from "@/data/tools";
import { PAGE_OG } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "Image Cook is a free collection of image and PDF tools that run entirely in your browser. Learn why we built it, how it works and how it is funded.";

export const metadata = pageMetadata({
  title: "About Image Cook — Free, Private Browser File Tools",
  absoluteTitle: true,
  description: DESCRIPTION,
  path: "/about",
  og: PAGE_OG.about,
});

export default function AboutPage() {
  return (
    <InfoPage description={DESCRIPTION} schemaType="AboutPage"
      title="About Image Cook"
      path="/about"
      intro={<>{SITE.name} is a free set of {IMAGE_TOOLS.length + PDF_TOOLS.length} image and PDF tools built around one idea: everyday file chores should not require handing your files to a stranger’s server.</>}
    >
      <h2>Why we built it</h2>
      <p>
        Most people only need to convert a photo, shrink a PDF for an upload form, or merge a few scans a handful of times a month. The usual
        options are installing heavy desktop software or uploading documents — passports, contracts, payslips, medical letters — to an online
        service and hoping it deletes them afterwards. Modern browsers are powerful enough to do this work themselves, so we built tools that do.
      </p>
      <h2>How it works</h2>
      <p>
        When you open a tool, your browser downloads the page and the code for that tool. When you add a file, it is read from your disk into the
        tab’s memory, processed there, and offered back to you as a download. Images are handled by the browser’s built-in Canvas engine; PDFs are
        read and rebuilt with well-established open-source libraries such as PDF.js and pdf-lib. There is no upload step, no processing queue and
        no copy of your file on our side.
      </p>
      <p>
        One exception is worth knowing about: the <Link href="/ocr-pdf">OCR PDF</Link> tool downloads its text-recognition engine and language
        data from a public content delivery network the first time you use it. Your document is still recognised on your own device.
      </p>
      <h2>What we promise — and what we don’t</h2>
      <ul>
        <li>We describe each tool’s real limitations on its page. If something cannot be done reliably in a browser, we say so rather than fake it.</li>
        <li>No accounts, no watermarks and no artificial daily limits.</li>
        <li>Results depend on your files and your device. Very large documents can be slow on older phones, and complex Office layouts are simplified when converted.</li>
      </ul>
      <h2>How Image Cook is funded</h2>
      <p>
        The tools are free to use. To cover hosting and development the site may show advertising served by Google AdSense. Ads are kept clearly
        labelled and separate from tool controls, and they never have access to the files you process. See our <Link href="/privacy-policy">privacy policy</Link> for details on cookies used by advertising partners.
      </p>
      <h2>Get in touch</h2>
      <p>
        Found a bug, need a format we don’t support, or have feedback on a guide? Visit the <Link href="/contact">contact page</Link>. We read every
        message.
      </p>
    </InfoPage>
  );
}
