import type { Artifact } from "@/components/ArtifactViewer";

let artifactCounter = 0;

/**
 * Extract code blocks from markdown content that qualify as artifacts.
 * An artifact is a code block with 4+ lines.
 */
export function extractArtifacts(content: string): Artifact[] {
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  const artifacts: Artifact[] = [];
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const language = match[1] || "text";
    const code = match[2].trim();
    const lines = code.split("\n").length;

    if (lines >= 4) {
      artifactCounter++;
      const title = inferTitle(code, language);
      artifacts.push({
        id: `artifact-${artifactCounter}`,
        type: language === "html" ? "html" : "code",
        title,
        content: code,
        language,
      });
    }
  }

  return artifacts;
}

function inferTitle(code: string, language: string): string {
  // Try to extract a meaningful title from the code
  const lines = code.split("\n");

  // Look for function/class/component names
  for (const line of lines.slice(0, 5)) {
    const funcMatch = line.match(/(?:function|const|class|def|export)\s+(\w+)/);
    if (funcMatch) return funcMatch[1];
    const compMatch = line.match(/(?:export default|module\.exports)\s*=?\s*(\w+)/);
    if (compMatch) return compMatch[1];
  }

  const langNames: Record<string, string> = {
    javascript: "JavaScript", js: "JavaScript", typescript: "TypeScript", ts: "TypeScript",
    tsx: "React TSX", jsx: "React JSX", python: "Python", py: "Python",
    html: "HTML", css: "CSS", sql: "SQL", bash: "Script", sh: "Script",
    json: "JSON", yaml: "YAML", markdown: "Markdown", md: "Markdown",
  };

  return `${langNames[language] || language} كود`;
}
