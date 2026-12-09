"use client";

import { Check, Copy, Eye, EyeOff, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { bytesToBlob, downloadBlob } from "@/lib/files";
import { loadPdfLib, openPdfJs, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Toggle } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";

const MIN_LEN = 4;

function strength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: "", color: "bg-slate-200" };
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (pw.length < 8) s = Math.min(s, 1);
  if (s <= 1) return { score: 1, label: "Weak", color: "bg-red-500" };
  if (s === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (s === 3) return { score: 3, label: "Good", color: "bg-lime-500" };
  return { score: 4, label: "Strong", color: "bg-emerald-500" };
}

/** Cryptographically random password (rejection sampling avoids modulo bias). */
function randomPassword(length = 24): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#$%&*+-=?@";
  const limit = 256 - (256 % alphabet.length);
  let out = "";
  const buf = new Uint8Array(64);
  while (out.length < length) {
    crypto.getRandomValues(buf);
    for (const b of buf) {
      if (b < limit) out += alphabet[b % alphabet.length];
      if (out.length === length) break;
    }
  }
  return out;
}

function PasswordInput({
  id,
  value,
  onChange,
  show,
  onToggle,
  autoComplete = "new-password",
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  autoComplete?: string;
}) {
  return (
    <div className="relative">
      <input id={id} type={show ? "text" : "password"} className="field pr-12" value={value} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      <button
        type="button"
        onClick={onToggle}
        className="absolute inset-y-0 right-1 my-auto grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
        aria-label={show ? "Hide passwords" : "Show passwords"}
        aria-pressed={show}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function ProtectPdf() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; generatedOwner: string | null }>();
  const [userPw, setUserPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ownerPw, setOwnerPw] = useState("");
  const [show, setShow] = useState(false);
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowEdit, setAllowEdit] = useState(false);
  const [encrypted, setEncrypted] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const doc = pdf.doc;

  // PDF.js opens owner-restricted files without a password, so check with pdf-lib too.
  useEffect(() => {
    setEncrypted(null);
    if (!doc) return;
    let cancelled = false;
    (async () => {
      try {
        const { PDFDocument } = await loadPdfLib();
        const probe = await PDFDocument.load(doc.bytes, { ignoreEncryption: true, updateMetadata: false });
        if (!cancelled) setEncrypted(probe.isEncrypted);
      } catch {
        if (!cancelled) setEncrypted(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc]);

  const st = strength(userPw);
  const tooShort = userPw.length > 0 && userPw.length < MIN_LEN;
  const mismatch = confirm.length > 0 && confirm !== userPw;
  const ownerSame = ownerPw.length > 0 && ownerPw === userPw;
  const ownerShort = ownerPw.length > 0 && ownerPw.length < MIN_LEN;
  const valid = userPw.length >= MIN_LEN && confirm === userPw && !ownerSame && !ownerShort && encrypted === false;

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (userPw.length < MIN_LEN) throw new Error(`The password must be at least ${MIN_LEN} characters.`);
      if (confirm !== userPw) throw new Error("The passwords don't match.");
      if (ownerSame) throw new Error("The owner password must be different from the open password, otherwise the permissions have no effect.");
      const { PDFDocument } = await loadPdfLib();
      let d;
      try {
        d = await PDFDocument.load(doc.bytes, { updateMetadata: false });
      } catch {
        throw new Error("This PDF is already encrypted. Remove its current protection with Unlock PDF first, then protect it again.");
      }
      const generatedOwner = ownerPw ? null : randomPassword();
      const owner = ownerPw || generatedOwner!;
      report(null, "Encrypting with AES-256…");
      d.encrypt({
        userPassword: userPw,
        ownerPassword: owner,
        algorithm: "AES-256",
        permissions: {
          printing: allowPrint ? "highResolution" : false,
          copying: allowCopy,
          contentAccessibility: true,
          modifying: allowEdit,
          annotating: allowEdit,
          fillingForms: allowEdit,
          documentAssembly: allowEdit,
        },
      });
      const out = await d.save();

      report(null, "Checking the protected file…");
      const probe = await PDFDocument.load(out, { ignoreEncryption: true, updateMetadata: false });
      if (!probe.isEncrypted) throw new Error("Encryption could not be verified, so the file wasn't offered for download.");
      try {
        const js = await openPdfJs(out, userPw);
        await js.destroy();
      } catch {
        throw new Error("The protected copy could not be re-opened with your password, so it wasn't offered for download. Please try again.");
      }

      const blob = bytesToBlob(out, "application/pdf");
      recordHistory({ tool: "Protect PDF", toolSlug: "protect-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "protected"), generatedOwner };
    });

  const resetAll = () => {
    job.reset();
    pdf.reset();
    setUserPw("");
    setConfirm("");
    setOwnerPw("");
    setCopied(false);
  };

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Your protected PDF is ready"
        fileName={r.name}
        size={r.blob.size}
        note="Encrypted with AES-256. Keep your password safe — there is no way to recover it if you forget it."
        onDownload={() => downloadBlob(r.blob, r.name)}
        onReset={resetAll}
      >
        {r.generatedOwner && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-semibold">A random owner password was generated</p>
            <p className="mt-1">It&apos;s needed to change the permissions later. It&apos;s shown only now — copy it somewhere safe if you might need it.</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-xs text-ink ring-1 ring-amber-200">{r.generatedOwner}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(r.generatedOwner!);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  } catch {
                    setCopied(false);
                  }
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 text-sm font-semibold text-ink hover:bg-amber-100"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}
      </ResultPanel>
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to protect" />
      {doc && encrypted === null && <Progress value={null} label="Checking the PDF…" />}
      {doc && encrypted === true && (
        <Alert tone="warning">This PDF already has protection (permission restrictions). Remove it with Unlock PDF first, then protect the unlocked copy with your new password.</Alert>
      )}
      {doc && encrypted === false && (
        <>
          <OptionsCard title="Password">
            <Field label="Password to open the PDF" htmlFor="protect-user" hint={`At least ${MIN_LEN} characters. Longer passphrases are much harder to break.`}>
              <PasswordInput id="protect-user" value={userPw} onChange={setUserPw} show={show} onToggle={() => setShow((s) => !s)} />
            </Field>
            {userPw && (
              <div className="-mt-2" aria-live="polite">
                <div className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= st.score ? st.color : "bg-slate-200"}`} />
                  ))}
                </div>
                <p className="mt-1 text-xs text-muted">
                  Strength: <span className="font-semibold text-ink">{st.label}</span>
                  {st.score < 3 && " — try 12+ characters mixing words, numbers and symbols."}
                </p>
              </div>
            )}
            <Field label="Confirm password" htmlFor="protect-confirm">
              <PasswordInput id="protect-confirm" value={confirm} onChange={setConfirm} show={show} onToggle={() => setShow((s) => !s)} />
            </Field>
            {tooShort && <Alert tone="warning">The password must be at least {MIN_LEN} characters.</Alert>}
            {mismatch && <Alert tone="warning">The passwords don&apos;t match.</Alert>}
          </OptionsCard>

          <OptionsCard title="Permissions">
            <Toggle id="protect-print" label="Allow printing" checked={allowPrint} onChange={setAllowPrint} />
            <Toggle id="protect-copy" label="Allow copying text and images" checked={allowCopy} onChange={setAllowCopy} />
            <Toggle id="protect-edit" label="Allow editing and annotating" checked={allowEdit} onChange={setAllowEdit} hint="Includes comments, filling forms and rearranging pages." />
            <Field
              label="Owner password (optional)"
              htmlFor="protect-owner"
              hint="Needed to change permissions later. Leave empty and a strong random one will be generated and shown to you once."
            >
              <PasswordInput id="protect-owner" value={ownerPw} onChange={setOwnerPw} show={show} onToggle={() => setShow((s) => !s)} />
            </Field>
            {ownerSame && <Alert tone="warning">Use a different owner password — if it matches the open password, the permissions have no effect.</Alert>}
            {ownerShort && <Alert tone="warning">The owner password must be at least {MIN_LEN} characters.</Alert>}
            <p className="text-xs text-muted">
              Permissions are honoured by most PDF readers, but some apps ignore them. The open password is what really protects the content.
            </p>
          </OptionsCard>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={null} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={!valid} icon={<Lock className="h-5 w-5" />}>
            Protect PDF with AES-256
          </ActionButton>
        </>
      )}
    </div>
  );
}
