"use client";

import { FileInput } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { OptionsCard, Toggle } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { isEncodingError } from "./_edit-helpers";

type Value = string | boolean | string[];

type FieldDesc =
  | { kind: "text"; name: string; readOnly: boolean; multiline: boolean; maxLength?: number; password: boolean }
  | { kind: "check"; name: string; readOnly: boolean }
  | { kind: "radio"; name: string; readOnly: boolean; options: string[] }
  | { kind: "dropdown" | "list"; name: string; readOnly: boolean; options: string[]; multi: boolean };

interface Analysis {
  fields: FieldDesc[];
  initial: Record<string, Value>;
  xfa: boolean;
  /** Buttons, signatures and anything else we don't fill. */
  skipped: number;
}

function same(a: Value | undefined, b: Value | undefined) {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
  return a === b;
}

export default function PdfForms() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; changed: number; flattened: boolean }>();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, Value>>({});
  const [flatten, setFlatten] = useState(false);
  const idBase = useId();
  const doc = pdf.doc;

  useEffect(() => {
    setAnalysis(null);
    setValues({});
    setAnalyzeError(null);
    if (!doc) return;
    let cancelled = false;
    setAnalyzing(true);
    (async () => {
      try {
        const lib = await loadPdfLib();
        const d = await openPdfLib(doc.bytes);
        // Check for XFA before getForm(), which strips XFA data.
        const xfa = Boolean(d.catalog.getAcroForm()?.dict.has(lib.PDFName.of("XFA")));
        const form = d.getForm();
        const fields: FieldDesc[] = [];
        const initial: Record<string, Value> = {};
        let skipped = 0;
        for (const f of form.getFields()) {
          const name = f.getName();
          const readOnly = f.isReadOnly();
          if (f instanceof lib.PDFTextField) {
            let text = "";
            try {
              text = f.getText() ?? "";
            } catch {
              text = "";
            }
            fields.push({ kind: "text", name, readOnly, multiline: f.isMultiline(), maxLength: f.getMaxLength(), password: f.isPassword() });
            initial[name] = text;
          } else if (f instanceof lib.PDFCheckBox) {
            fields.push({ kind: "check", name, readOnly });
            initial[name] = f.isChecked();
          } else if (f instanceof lib.PDFRadioGroup) {
            fields.push({ kind: "radio", name, readOnly, options: f.getOptions() });
            initial[name] = f.getSelected() ?? "";
          } else if (f instanceof lib.PDFDropdown || f instanceof lib.PDFOptionList) {
            const isList = f instanceof lib.PDFOptionList;
            const multi = f.isMultiselect();
            const options = f.getOptions();
            const selected = f.getSelected();
            // Editable dropdowns may hold a value that isn't one of the options.
            for (const s of selected) if (!options.includes(s)) options.push(s);
            fields.push({ kind: isList ? "list" : "dropdown", name, readOnly, options, multi });
            initial[name] = multi ? selected : (selected[0] ?? "");
          } else {
            skipped++;
          }
        }
        if (cancelled) return;
        setAnalysis({ fields, initial, xfa, skipped });
        setValues(initial);
      } catch (e) {
        if (!cancelled) setAnalyzeError(errorMessage(e));
      } finally {
        if (!cancelled) setAnalyzing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc]);

  const set = (name: string, v: Value) => setValues((prev) => ({ ...prev, [name]: v }));
  const fillable = analysis?.fields.filter((f) => !f.readOnly) ?? [];
  const changedCount = analysis ? analysis.fields.filter((f) => !f.readOnly && !same(values[f.name], analysis.initial[f.name])).length : 0;

  const run = () =>
    job.run(async (report) => {
      if (!doc || !analysis) throw new Error("Choose a PDF form first.");
      report(null, "Filling form…");
      const d = await openPdfLib(doc.bytes);
      const form = d.getForm();
      let changed = 0;
      for (const f of analysis.fields) {
        if (f.readOnly) continue;
        const v = values[f.name];
        if (same(v, analysis.initial[f.name])) continue;
        try {
          switch (f.kind) {
            case "text":
              form.getTextField(f.name).setText(String(v ?? ""));
              break;
            case "check":
              if (v) form.getCheckBox(f.name).check();
              else form.getCheckBox(f.name).uncheck();
              break;
            case "radio":
              if (v) form.getRadioGroup(f.name).select(String(v));
              else form.getRadioGroup(f.name).clear();
              break;
            case "dropdown":
            case "list": {
              const field = f.kind === "dropdown" ? form.getDropdown(f.name) : form.getOptionList(f.name);
              const sel = Array.isArray(v) ? v : v ? [String(v)] : [];
              if (sel.length) field.select(sel);
              else field.clear();
              break;
            }
          }
          changed++;
        } catch (e) {
          throw new Error(`Could not set “${f.name}”: ${errorMessage(e)}`);
        }
      }
      if (flatten) {
        report(null, "Flattening form…");
        try {
          form.flatten();
        } catch (e) {
          throw new Error(`This form could not be flattened (${errorMessage(e)}). Try saving without flattening.`);
        }
      }
      report(null, "Saving PDF…");
      let out: Uint8Array;
      try {
        out = await d.save();
      } catch (e) {
        if (isEncodingError(e)) {
          throw new Error("Some text you entered uses characters the form's standard font can't display (for example emoji or non-Latin scripts). Please use basic Latin characters.");
        }
        throw e;
      }
      const blob = bytesToBlob(out, "application/pdf");
      recordHistory({ tool: "PDF Forms", toolSlug: "pdf-forms", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, flatten ? "filled-flat" : "filled"), changed, flattened: flatten };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        fileName={r.name}
        size={r.blob.size}
        note={`${r.changed} field${r.changed === 1 ? "" : "s"} updated${r.flattened ? "; the form was flattened, so fields are no longer editable" : ""}.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  const renderInput = (f: FieldDesc, i: number) => {
    const id = `${idBase}-f${i}`;
    const v = values[f.name];
    switch (f.kind) {
      case "text":
        return f.multiline ? (
          <textarea id={id} className="field min-h-24" value={String(v ?? "")} maxLength={f.maxLength} disabled={f.readOnly} onChange={(e) => set(f.name, e.target.value)} rows={3} />
        ) : (
          <input
            id={id}
            className="field"
            type={f.password ? "password" : "text"}
            value={String(v ?? "")}
            maxLength={f.maxLength}
            disabled={f.readOnly}
            autoComplete="off"
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
      case "check":
        return (
          <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input id={id} type="checkbox" className="check" checked={Boolean(v)} disabled={f.readOnly} onChange={(e) => set(f.name, e.target.checked)} />
            Checked
          </label>
        );
      case "radio":
        return (
          <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-x-4 gap-y-2">
            {f.options.map((o, j) => (
              <label key={j} htmlFor={`${id}-${j}`} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                <input id={`${id}-${j}`} type="radio" name={id} className="check" checked={v === o} disabled={f.readOnly} onChange={() => set(f.name, o)} />
                <span className="break-all">{o}</span>
              </label>
            ))}
            {!f.readOnly && v && (
              <button type="button" onClick={() => set(f.name, "")} className="text-xs font-semibold text-muted underline hover:text-ink">
                Clear
              </button>
            )}
          </div>
        );
      case "dropdown":
      case "list":
        return f.multi ? (
          <select
            id={id}
            multiple
            className="field min-h-24"
            value={Array.isArray(v) ? v : []}
            disabled={f.readOnly}
            onChange={(e) => set(f.name, Array.from(e.target.selectedOptions).map((o) => o.value))}
          >
            {f.options.map((o, j) => (
              <option key={j} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : (
          <select id={id} className="field" value={String(v ?? "")} disabled={f.readOnly} onChange={(e) => set(f.name, e.target.value)}>
            <option value="">— None —</option>
            {f.options.map((o, j) => (
              <option key={j} value={o}>
                {o}
              </option>
            ))}
          </select>
        );
    }
  };

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF form to fill" />
      {doc && (
        <>
          {analyzing && <Progress value={null} label="Looking for form fields…" />}
          {analyzeError && <Alert>{analyzeError}</Alert>}
          {analysis && analysis.xfa && (
            <Alert tone="warning">
              This PDF contains an XFA form (an Adobe-specific format). XFA isn&apos;t supported here, so only its standard AcroForm fields are shown and the XFA data will be removed when you save. Dynamic XFA-only forms may show no fields or not fill correctly — open those in Adobe Acrobat Reader.
            </Alert>
          )}
          {analysis && analysis.fields.length === 0 && (
            <Alert tone="info">
              This PDF has no interactive form fields to fill{analysis.skipped ? ` (only ${analysis.skipped} button or signature field${analysis.skipped === 1 ? "" : "s"})` : ""}. To type on a flat form, use the Edit PDF tool to add text anywhere on the page.
            </Alert>
          )}
          {analysis && analysis.fields.length > 0 && (
            <>
              <OptionsCard title={`${analysis.fields.length} form field${analysis.fields.length === 1 ? "" : "s"} found`}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {analysis.fields.map((f, i) => {
                    const id = `${idBase}-f${i}`;
                    const wide = (f.kind === "text" && f.multiline) || f.kind === "radio" || ((f.kind === "list" || f.kind === "dropdown") && f.multi);
                    return (
                      <div key={f.name} className={`min-w-0 rounded-xl border border-line bg-white p-3 ${wide ? "sm:col-span-2" : ""}`}>
                        <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2">
                          {f.kind === "radio" ? (
                            <p id={`${id}-label`} className="label !mb-0 break-all">
                              {f.name}
                            </p>
                          ) : (
                            <label htmlFor={id} className="label !mb-0 break-all">
                              {f.name}
                            </label>
                          )}
                          {f.readOnly && <span className="text-xs font-semibold text-muted">Read-only</span>}
                        </div>
                        {renderInput(f, i)}
                      </div>
                    );
                  })}
                </div>
                {analysis.skipped > 0 && (
                  <p className="text-xs text-muted">
                    {analysis.skipped} button or signature field{analysis.skipped === 1 ? " is" : "s are"} left untouched. Use Sign PDF to add a signature.
                  </p>
                )}
                <Toggle
                  id="forms-flatten"
                  label="Flatten form"
                  checked={flatten}
                  onChange={setFlatten}
                  hint="Turns the filled fields into regular page content so they can't be changed. Recommended before sending a final copy."
                />
              </OptionsCard>
              <Alert tone="info">
                Filled text uses the form&apos;s standard font, which supports basic Latin characters only. Calculations and scripts built into the form don&apos;t run here.
              </Alert>
              {job.error && <Alert>{job.error}</Alert>}
              {job.busy && <Progress value={job.progress} label={job.status} />}
              <ActionButton onClick={run} busy={job.busy} disabled={fillable.length === 0 && !flatten} icon={<FileInput className="h-5 w-5" />}>
                {flatten ? "Save & flatten form" : changedCount ? `Save filled form (${changedCount} change${changedCount === 1 ? "" : "s"})` : "Save form"}
              </ActionButton>
            </>
          )}
        </>
      )}
    </div>
  );
}
