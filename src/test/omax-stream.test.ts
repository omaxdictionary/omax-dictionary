import { describe, expect, it } from "vitest";
import { consumeOpenAIStream, parseOpenAIStreamEvent, takeSseFrames } from "@/lib/omax-stream";

function streamFrom(chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

describe("Omax provider stream parsing", () => {
  it("splits complete SSE frames and retains a partial frame", () => {
    expect(takeSseFrames('data: {"a":1}\r\n\r\ndata: {"b":')).toEqual({
      frames: ['data: {"a":1}'],
      remainder: 'data: {"b":',
    });
  });

  it("extracts text deltas and recognizes the provider end marker", () => {
    expect(parseOpenAIStreamEvent('data: {"choices":[{"delta":{"content":"Hello"}}]}')).toEqual({
      content: "Hello",
      done: false,
    });
    expect(parseOpenAIStreamEvent("data: [DONE]")).toEqual({ content: "", done: true });
    expect(parseOpenAIStreamEvent('data: {"choices":[{"delta":{}}]}')).toEqual({ content: "", done: false });
  });

  it("reassembles events split across network chunks and reports incremental text", async () => {
    const updates: string[] = [];
    const result = await consumeOpenAIStream(streamFrom([
      'data: {"choices":[{"delta":{"content":"Hel',
      'lo"}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":" world"}}]}\n\n',
      "data: [DONE]\n\n",
    ]), (reply) => updates.push(reply));

    expect(result).toBe("Hello world");
    expect(updates).toEqual(["Hello", "Hello world"]);
  });

  it("rejects empty or oversized provider replies", async () => {
    await expect(consumeOpenAIStream(streamFrom(["data: [DONE]\n\n"]), () => undefined)).rejects.toThrow("empty response");
    await expect(consumeOpenAIStream(streamFrom([
      'data: {"choices":[{"delta":{"content":"12345"}}]}\n\n',
    ]), () => undefined, 4)).rejects.toThrow("conversation limit");
  });
});
