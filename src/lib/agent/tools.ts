import { tool } from "ai";
import { z } from "zod";

/* execute가 없습니다. 파일과 미리보기가 모두 방문자의 브라우저에 있어 실행도 그쪽에서 합니다. */
export const schemas = {
  get_component_docs: z.object({
    names: z.array(z.string()).min(1).max(30).describe('Component names from the catalog, e.g. ["AppShell", "DataTable"]. Ask for everything you plan to use in one call.'),
  }),
  list_files: z.object({}),
  read_file: z.object({ path: z.string().describe("Absolute path, e.g. /src/App.tsx") }),
  write_file: z.object({
    path: z.string().describe("Absolute path under /src/. /src/App.tsx is the page the user sees."),
    content: z.string().describe("The complete file content"),
  }),
  edit_file: z.object({
    path: z.string(),
    old_text: z.string().describe("Exact text to replace. It must occur exactly once in the file."),
    new_text: z.string(),
  }),
  check_preview: z.object({}),
};
export type ToolName = keyof typeof schemas;

export const tools = {
  get_component_docs: tool({ description: "Look up props and a working example for design system components. Always call this before using a component for the first time.", inputSchema: schemas.get_component_docs }),
  list_files: tool({ description: "List the project's files.", inputSchema: schemas.list_files }),
  read_file: tool({ description: "Read one file. Use it before editing a file you have not written yourself in this conversation.", inputSchema: schemas.read_file }),
  write_file: tool({ description: "Create or replace a file. The live preview updates and is checked right away; the result lists any problems. Files under /src/components/acme, /src/lib and /src/styles are read-only.", inputSchema: schemas.write_file }),
  edit_file: tool({ description: "Replace one exact piece of text in a file. Prefer this over write_file for small changes. The preview is checked right away, as with write_file.", inputSchema: schemas.edit_file }),
  check_preview: tool({ description: "Render the page in a real browser at desktop and phone width. Returns compile and runtime errors, horizontal overflow, and design rule violations. Writing or editing a file already runs this check, so you rarely need it.", inputSchema: schemas.check_preview }),
};
