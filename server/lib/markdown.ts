import { marked } from "marked";

export async function renderMarkdown(input: string) {
  return await marked(input);
}
