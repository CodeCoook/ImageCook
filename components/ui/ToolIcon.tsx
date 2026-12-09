import {
  ClipboardList, Code, Combine, Crop, EyeOff, FileArchive, FileCode, FileImage, FileMinus, FileText, FileType,
  Gauge, GitCompare, Image, ImageDown, ImagePlus, Images, Layers, LayoutGrid, ListOrdered, Lock, LockOpen,
  Minimize2, MonitorPlay, PencilLine, PenTool, Presentation, RotateCw, Scaling, ScanLine, ScanText, Scissors,
  Shapes, Sheet, Signature, Stamp, Table, Wrench, Zap, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  ClipboardList, Code, Combine, Crop, EyeOff, FileArchive, FileCode, FileImage, FileMinus, FileText, FileType,
  Gauge, GitCompare, Image, ImageDown, ImagePlus, Images, Layers, LayoutGrid, ListOrdered, Lock, LockOpen,
  Minimize2, MonitorPlay, PencilLine, PenTool, Presentation, RotateCw, Scaling, ScanLine, ScanText, Scissors,
  Shapes, Sheet, Signature, Stamp, Table, Wrench, Zap,
};

export function ToolIcon({ name, className, strokeWidth = 1.9 }: { name: string; className?: string; strokeWidth?: number }) {
  const Icon = ICONS[name] ?? FileText;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
