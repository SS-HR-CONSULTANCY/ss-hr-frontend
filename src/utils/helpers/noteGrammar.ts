import { axiosInstance } from "@/lib/axios";

/** Keep in step with NOTE_GRAMMAR_PROMPT in the backend (noteGrammarFixer.ts). */
const NOTE_GRAMMAR_PROMPT =
  "You correct the grammar, spelling and punctuation of short CRM call notes and tidy their formatting.\n" +
  "Rules:\n" +
  "- Keep the meaning, every fact, name, number and date exactly as written. Do not add, remove, summarise or interpret anything.\n" +
  "- Keep the original language and order of points.\n" +
  "- Put each separate point on its own line. Do not add headings, emojis, bullets symbols or markdown.\n" +
  "- Output ONLY the corrected note, with no quotes or extra text.";

/**
 * Sends a note to the backend AI endpoint, which only fixes grammar and formatting.
 * Falls back to calling OpenAI directly when the backend is unreachable and a key is set.
 */
export const fixNoteGrammarWithAI = async (endpoint: string, content: string): Promise<string> => {
  const text = content?.trim();
  if (!text) throw new Error("Please add some text in the comment box first.");

  try {
    const res = await axiosInstance.post(endpoint, { content: text });
    if (res?.data?.data?.summary) return res.data.data.summary;
  } catch (err) {
    console.warn("Backend AI grammar fix failed, falling back to direct OpenAI...", err);
  }

  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (apiKey) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        messages: [
          { role: "system", content: NOTE_GRAMMAR_PROMPT },
          { role: "user", content: text },
        ],
        max_tokens: 1000,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const fixed = data?.choices?.[0]?.message?.content?.trim();
      if (fixed) return fixed.replace(/^#{1,6}\s*/gm, "").trim();
    }
  }

  throw new Error("AI correction failed. Please check your backend connection or OpenAI key.");
};
