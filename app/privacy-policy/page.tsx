import Link from "next/link";
import { InfoPage } from "@/components/layout/InfoPage";
import { PAGE_OG } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "How Image Cook handles your data: files are processed locally and never uploaded, what is stored in your browser, and how advertising cookies work.";

export const metadata = pageMetadata({
  title: "Privacy Policy — How We Handle Your Data",
  description: DESCRIPTION,
  path: "/privacy-policy",
  og: PAGE_OG.privacy,
});

export default function PrivacyPage() {
  return (
    <InfoPage description={DESCRIPTION}
      title="Privacy Policy"
      path="/privacy-policy"
      updated={SITE.legalUpdated}
      intro={`This policy explains what information ${SITE.name} (“we”, “us”) handles when you use this website, and the choices you have.`}
    >
      <h2>1. Your files</h2>
      <p>
        The image and PDF tools on this website process files <strong>inside your web browser</strong>. When you select or drop a file, it is
        read into the memory of your browser tab, processed there, and the result is offered to you as a download. Your files are not uploaded to
        our servers, and we do not receive, store, view or share their contents. When you close or reload the tab, the data is released by your
        browser.
      </p>
      <p>
        The OCR PDF tool downloads its open-source recognition engine (Tesseract.js) and language data from a public content delivery network
        (jsDelivr and related hosts) the first time you use it. That request reveals your IP address and browser details to the CDN provider in
        the normal way any web request does, but your document is not sent.
      </p>
      <h2>2. Information stored in your browser</h2>
      <p>We use your browser’s local storage, not cookies, for two optional conveniences:</p>
      <ul>
        <li><strong>Settings</strong> — default image quality and auto-download preference.</li>
        <li><strong>Recent activity</strong> — the names, sizes and times of files you processed (never the files themselves), shown only to you. You can disable or clear it in Settings or the History panel.</li>
      </ul>
      <p>This information stays on your device. You can remove it at any time by clearing your browser’s site data.</p>
      <h2>3. Server and hosting logs</h2>
      <p>
        Like almost every website, our hosting provider automatically records technical information when pages are requested — such as IP
        address, browser type, the page requested, referring page and time. These logs are used to keep the service secure and working and are
        retained only for as long as the hosting provider’s standard retention period.
      </p>
      <h2>4. Advertising and cookies</h2>
      <p>
        This website may display advertisements served by Google AdSense. Google and its partners use cookies and similar technologies to serve
        ads based on your prior visits to this and other websites, to limit how often you see an ad, and to measure ad performance.
      </p>
      <ul>
        <li>Google’s use of advertising cookies enables it and its partners to serve ads based on your visits to this site and/or other sites on the internet.</li>
        <li>
          You can opt out of personalised advertising by visiting <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>, or opt out of some third-party vendors’ use of cookies at{" "}
          <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a>.
        </li>
        <li>
          Learn more in <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">How Google uses information from sites or apps that use its services</a>.
        </li>
        <li>Where required by law (for example in the European Economic Area, the UK and Switzerland), we ask for your consent before personalised advertising cookies are used, through a consent message.</li>
      </ul>
      <p>Advertising scripts run separately from our tools and have no access to the files you process.</p>
      <h2>5. Contacting us</h2>
      <p>
        If you email us, we receive your email address and whatever you include in your message. We use it only to reply and keep correspondence
        for as long as needed to handle your request.
      </p>
      <h2>6. Children</h2>
      <p>This website is not directed at children under 13, and we do not knowingly collect personal information from them.</p>
      <h2>7. Your rights</h2>
      <p>
        Depending on where you live, you may have rights to access, correct or delete personal information, or to object to certain processing.
        Because we do not hold your files or run user accounts, we hold very little personal information; to make a request, use the{" "}
        <Link href="/contact">contact page</Link>. For data held by Google in connection with advertising, use Google’s own privacy tools.
      </p>
      <h2>8. Changes to this policy</h2>
      <p>We may update this policy as the website changes. The “last updated” date at the top shows when it was last revised.</p>
    </InfoPage>
  );
}
