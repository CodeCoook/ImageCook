import type { ToolContent } from "../types";
import { IMAGE_TOOL_CONTENT } from "./image-tools";
import { PDF_TOOL_CONTENT_A } from "./pdf-tools-a";
import { PDF_TOOL_CONTENT_B } from "./pdf-tools-b";

export const TOOL_CONTENT: Record<string, ToolContent> = {
  ...IMAGE_TOOL_CONTENT,
  ...PDF_TOOL_CONTENT_A,
  ...PDF_TOOL_CONTENT_B,
};
