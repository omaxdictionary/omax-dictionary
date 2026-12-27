export type OpenAIStreamEvent = {
  content: string;
  done: boolean;
};

/** Split complete SSE frames while retaining an incomplete trailing frame. */
export function takeSseFrames(buffer: string): { frames: string[]; remainder: string } {
  const frames: string[] = [];
  const separator = /\r?\n\r?\n/g;
  let start = 0;
  let match: RegExpExecArray | null;
  while ((match = separator.exec(buffer)) !== null) {
    frames.push(buffer.slice(start, match.index));
    start = match.index + match[0].length;
  }
  return { frames, remainder: buffer.slice(start) };
}

/** Parse only the OpenAI-compatible delta text; ignore metadata-only events. */
export function parseOpenAIStreamEvent(frame: string): OpenAIStreamEvent {
  const data = frame
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n")
    .trim();

  if (!data) return { content: "", done: false };
  if (data === "[DONE]") return { content: "", done: true };

  try {
    const payload = JSON.parse(data) as {
      choices?: Array<{ delta?: { content?: unknown } }>;
    };
    const content = payload.choices?.[0]?.delta?.content;
    return { content: typeof content === "string" ? content : "", done: false };
  } catch {
    throw new Error("Omax returned an invalid streaming event.");
  }
}

/** Consume a real provider stream and report each accumulated partial answer. */
export async function consumeOpenAIStream(
  stream: ReadableStream<Uint8Array>,
  onUpdate: (reply: string) => void,
  maxCharacters = 12_000,
): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let reply = "";
  let finished = false;

  const consumeFrame = (frame: string) => {
    const event = parseOpenAIStreamEvent(frame);
    if (event.done) {
      finished = true;
      return;
    }
    if (!event.content) return;
    reply += event.content;
    if (reply.length > maxCharacters) {
      throw new Error("Omax's reply exceeded the conversation limit. Ask for a shorter answer.");
    }
    onUpdate(reply);
  };

  try {
    while (!finished) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const split = takeSseFrames(buffer);
      buffer = split.remainder;
      for (const frame of split.frames) {
        consumeFrame(frame);
        if (finished) break;
      }
    }

    buffer += decoder.decode();
    if (!finished && buffer.trim()) consumeFrame(buffer);
    if (!reply.trim()) throw new Error("Omax returned an empty response. Please try again.");
    return reply.trim();
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}
