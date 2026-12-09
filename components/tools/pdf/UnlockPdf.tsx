"use client";

import { Eye, EyeOff, LockOpen } from "lucide-react";
import { useRef, useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage, MAX_PDF_BYTES } from "@/lib/files";
import { loadPdfLib, openPdfJs, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { FileBar } from "../shared/FileBar";
import { ResultPanel } from "../shared/ResultPanel";
import { PDF_RULE } from "../shared/SinglePdfInput";
import { useJob } from "../shared/usePdf";

/** What we learned about the chosen file. */
type Status = "checking" | "not-encrypted" | "restrictions-only" | "needs-password";

interface Picked {
  file: File;
  bytes: Uint8Array;
  status: Status;
}

class WrongPasswordError extends Error {}

type PdfLib = Awaited<ReturnType<typeof loadPdfLib>>;

/**
 * After decryption pdf-lib keeps the source file's cross-reference stream (which carries /Encrypt)
 * as an opaque object and the old /Encrypt dictionary. Written back out, those make readers treat
 * the copy as encrypted again, so drop them — a fresh xref is generated on save.
 */
function dropStaleEncryptionObjects(doc: Awaited<ReturnType<PdfLib["PDFDocument"]["load"]>>, lib: PdfLib) {
  const { PDFInvalidObject, PDFStream, PDFDict, PDFName } = lib;
  const TYPE = PDFName.of("Type");
  const XREF = PDFName.of("XRef");
  const FILTER = PDFName.of("Filter");
  const STANDARD = PDFName.of("Standard");
  const decoder = new TextDecoder("latin1");
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    let drop = false;
    if (obj instanceof PDFInvalidObject) {
      const buf = new Uint8Array(obj.sizeInBytes());
      obj.copyBytesInto(buf, 0);
      drop = /\/Type\s*\/XRef\b/.test(decoder.decode(buf.subarray(0, 4096)));
    } else {
      const dict = obj instanceof PDFStream ? obj.dict : obj instanceof PDFDict ? obj : null;
      if (dict) {
        drop =
          dict.get(TYPE) === XREF ||
          (dict.get(FILTER) === STANDARD && dict.has(PDFName.of("O")) && dict.has(PDFName.of("U")) && dict.has(PDFName.of("P")));
      }
    }
    if (drop) doc.context.delete(ref);
  }
}

/** Decrypt with pdf-lib and save an unencrypted copy, then verify it opens without a password. */
async function unlock(bytes: Uint8Array, password: string): Promise<Uint8Array> {
  const lib = await loadPdfLib();
  const { PDFDocument } = lib;
  let doc;
  try {
    doc = await PDFDocument.load(bytes, { password, updateMetadata: false });
  } catch (e) {
    const msg = errorMessage(e);
    if (/password incorrect|needs password/i.test(msg)) throw new WrongPasswordError(msg);
    if (/unknown encryption|unsupported encryption|crypt filter|crypto method/i.test(msg)) {
      throw new Error("This PDF uses an encryption method (for example certificate-based security) that can't be removed in the browser.");
    }
    throw new Error(`This PDF could not be decrypted: ${msg}`);
  }
  dropStaleEncryptionObjects(doc, lib);
  const out = await doc.save();
  // Verify: must open with no password in both pdf-lib (throws if still encrypted) and PDF.js.
  try {
    const check = await PDFDocument.load(out, { updateMetadata: false });
    if (check.isEncrypted) throw new Error("still encrypted");
    const js = await openPdfJs(out);
    await js.destroy();
  } catch {
    throw new Error("The unlocked copy could not be verified, so it wasn't offered for download. The file may use an unusual encryption setup.");
  }
  return out;
}

export default function UnlockPdf() {
  const job = useJob<{ blob: Blob; name: string; restrictionsOnly: boolean }>();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const generation = useRef(0);

  const reset = () => {
    generation.current++;
    job.reset();
    setPicked(null);
    setPickError(null);
    setPassword("");
    setShow(false);
  };

  const pick = async (file: File) => {
    const gen = ++generation.current;
    job.reset();
    setPickError(null);
    setPassword("");
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      setPicked({ file, bytes, status: "checking" });
      const { PDFDocument } = await loadPdfLib();
      let encrypted: boolean;
      try {
        const probe = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
        encrypted = probe.isEncrypted;
      } catch {
        throw new Error("This file could not be read as a PDF. It may be damaged — try the Repair PDF tool.");
      }
      if (gen !== generation.current) return;
      if (!encrypted) {
        setPicked({ file, bytes, status: "not-encrypted" });
        return;
      }
      // Owner-restricted files open with an empty user password.
      let status: Status = "needs-password";
      try {
        await PDFDocument.load(bytes, { password: "", updateMetadata: false });
        status = "restrictions-only";
      } catch {
        status = "needs-password";
      }
      if (gen !== generation.current) return;
      setPicked({ file, bytes, status });
    } catch (e) {
      if (gen !== generation.current) return;
      setPicked(null);
      setPickError(errorMessage(e));
    }
  };

  const run = (pw: string) =>
    job.run(async (report) => {
      if (!picked) throw new Error("Choose a PDF first.");
      report(null, "Removing password…");
      let out: Uint8Array;
      try {
        out = await unlock(picked.bytes, pw);
      } catch (e) {
        if (e instanceof WrongPasswordError) throw new Error("That password isn't correct. Check for typos, Caps Lock and the keyboard layout, then try again.");
        throw e;
      }
      const blob = bytesToBlob(out, "application/pdf");
      recordHistory({ tool: "Unlock PDF", toolSlug: "unlock-pdf", fileName: picked.file.name, inputSize: picked.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(picked.file.name, "unlocked"), restrictionsOnly: picked.status === "restrictions-only" };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Your unlocked PDF is ready"
        fileName={r.name}
        size={r.blob.size}
        note={
          r.restrictionsOnly
            ? "Printing, copying and editing restrictions were removed. The copy was checked and opens without a password."
            : "The password was removed. The copy was checked and opens without a password."
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        onReset={reset}
      />
    );
  }

  const ownership = (
    <Alert tone="info">
      This tool does not guess or crack passwords — it only removes protection when you enter the correct password (or when the file has no open password). Only unlock files you own or have permission to change. Everything happens on your device.
    </Alert>
  );

  if (!picked) {
    return (
      <div className="grid gap-4">
        <Dropzone
          rule={PDF_RULE}
          maxBytes={MAX_PDF_BYTES}
          onFiles={(f) => void pick(f[0])}
          onReject={setPickError}
          title="Drop a password-protected PDF"
          hint="or choose one from your device"
          buttonLabel="Choose PDF"
        />
        {pickError && <Alert onClose={() => setPickError(null)}>{pickError}</Alert>}
        {ownership}
      </div>
    );
  }

  const detail =
    picked.status === "checking"
      ? "Checking…"
      : picked.status === "not-encrypted"
        ? "Not encrypted"
        : picked.status === "restrictions-only"
          ? "Permission restrictions only"
          : "Password required to open";

  return (
    <div className="grid gap-5">
      <FileBar name={picked.file.name} size={picked.file.size} detail={detail} onReset={reset} />
      {picked.status === "checking" && <Progress value={null} label="Checking the PDF's protection…" />}

      {picked.status === "not-encrypted" && (
        <Alert tone="success">This PDF isn&apos;t encrypted, so there is no password to remove. You can use it with any tool as it is.</Alert>
      )}

      {picked.status === "restrictions-only" && (
        <>
          <Alert tone="info">
            This PDF opens without a password but has an owner password restricting things like printing, copying or editing. You can remove these restrictions — make sure you own the file or have permission.
          </Alert>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={null} label={job.status} />}
          <ActionButton onClick={() => run("")} busy={job.busy} icon={<LockOpen className="h-5 w-5" />}>
            Remove restrictions
          </ActionButton>
        </>
      )}

      {picked.status === "needs-password" && (
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (password) void run(password);
          }}
        >
          <Field label="PDF password" htmlFor="unlock-password" hint="The password you use to open this file.">
            <div className="relative">
              <input
                id="unlock-password"
                type={show ? "text" : "password"}
                className="field pr-12"
                value={password}
                autoComplete="off"
                autoFocus
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (job.error) job.setError(null);
                }}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-1 my-auto grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={null} label={job.status} />}
          <ActionButton onClick={() => password && void run(password)} busy={job.busy} disabled={!password} icon={<LockOpen className="h-5 w-5" />}>
            Unlock PDF
          </ActionButton>
        </form>
      )}

      {ownership}
    </div>
  );
}
