import { codeToHtml } from "shiki"

const LANG_ALIASES: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  shell: "bash",
  sh: "bash",
}

export async function highlightCode(code: string, language = "text") {
  const lang = LANG_ALIASES[language] || language

  try {
    return await codeToHtml(code.trimEnd(), { lang, theme: "vesper" })
  } catch {
    return await codeToHtml(code.trimEnd(), { lang: "text", theme: "vesper" })
  }
}
