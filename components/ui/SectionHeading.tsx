import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  as: Tag = "h2",
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  as?: "h2" | "h3";
  action?: ReactNode;
}) {
  const center = align === "center";
  return (
    <div className={`mb-8 flex flex-col gap-4 ${center ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"}`}>
      <div className={center ? "max-w-2xl" : "max-w-3xl"}>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <Tag className="text-2xl font-extrabold tracking-tight text-ink sm:text-[1.85rem]">{title}</Tag>
        {subtitle && <p className="mt-2 text-[0.98rem] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
