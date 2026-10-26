/**
 * Minimal DeepSeek chat client (OpenAI-compatible API).
 * Docs: https://api-docs.deepseek.com/api/create-chat-completion
 */

const DEEPSEEK_CHAT_URL = "https://api.deepseek.com/chat/completions";
const DEEPSEEK_DEFAULT_MODEL = "deepseek-flash";
const DEEPSEEK_TIMEOUT_MS = 60_000;

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatJsonOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

interface DeepSeekChatResponse {
  choices?: Array<{
    message?: { content?: string | null };
    finish_reason?: string;
  }>;
}

/**
 * Sends one chat completion in JSON mode and returns the raw message content.
 * Parsing and schema validation are left to the caller.
 */
export async function chatCompletionJson({
  messages,
  temperature = 0.7,
  maxTokens = 1200,
}: ChatJsonOptions): Promise<string> {
  const apiKey = Deno.env.get("DEEPSEEK_API_KEY");
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not set");
  }

  const model = DEEPSEEK_DEFAULT_MODEL;

  const res = await fetch(DEEPSEEK_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
      thinking: { type: "disabled" },
      stream: false,
    }),
    signal: AbortSignal.timeout(DEEPSEEK_TIMEOUT_MS),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Something went wrong calling DeepSeek:", res.status, errorText);
    throw new Error(`DeepSeek request failed with status ${res.status}`);
  }

  const data = (await res.json()) as DeepSeekChatResponse;
  const choice = data.choices?.[0];

  if (choice?.finish_reason === "length") {
    console.error("Something went wrong: DeepSeek output was truncated (finish_reason=length)");
  }

  return choice?.message?.content?.trim() ?? "";
}
