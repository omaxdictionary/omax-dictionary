import { describe, expect, it } from "vitest";
import {
  deleteSavedConversation,
  MAX_SAVED_CONVERSATIONS,
  parseSavedConversations,
  renameSavedConversation,
  upsertSavedConversation,
  type SavedConversation,
} from "@/lib/omax-conversations";

const conversation = (id: string, updatedAt: number): SavedConversation => ({
  id,
  title: `Chat ${id}`,
  messages: [{ role: "user", content: `Question ${id}` }],
  updatedAt,
});

describe("Omax browser-local conversations", () => {
  it("safely handles missing, malformed, and invalid storage data", () => {
    expect(parseSavedConversations(null)).toEqual([]);
    expect(parseSavedConversations("{broken")).toEqual([]);
    expect(parseSavedConversations(JSON.stringify([{ id: "bad", messages: "not an array" }]))).toEqual([]);
  });

  it("validates, sorts newest-first, and caps restored history", () => {
    const items = Array.from({ length: MAX_SAVED_CONVERSATIONS + 4 }, (_, index) => conversation(String(index), index));
    const parsed = parseSavedConversations(JSON.stringify(items));
    expect(parsed).toHaveLength(MAX_SAVED_CONVERSATIONS);
    expect(parsed[0]?.id).toBe(String(items.length - 1));
  });

  it("creates a title from the first user message and keeps the recent message window", () => {
    const messages = Array.from({ length: 25 }, (_, index) => ({
      role: index % 2 === 0 ? "user" as const : "assistant" as const,
      content: `Message ${index}`,
    }));
    const result = upsertSavedConversation([], "chat-1", messages, 100);
    expect(result[0]?.title).toBe("Message 0");
    expect(result[0]?.messages).toHaveLength(20);
    expect(result[0]?.updatedAt).toBe(100);
  });

  it("keeps each stored conversation within the shared context character budget", () => {
    const messages = Array.from({ length: 4 }, (_, index) => ({
      role: index % 2 === 0 ? "user" as const : "assistant" as const,
      content: "x".repeat(8_000),
    }));
    const result = upsertSavedConversation([], "chat-large", messages, 100);
    expect(result[0]?.messages.reduce((total, message) => total + message.content.length, 0))
      .toBeLessThanOrEqual(24_000);
    expect(parseSavedConversations(JSON.stringify([{
      ...result[0],
      messages: [{ role: "user", content: "x".repeat(12_000) }, { role: "assistant", content: "y".repeat(12_001) }],
    }]))).toEqual([]);
  });

  it("preserves a renamed title when the conversation receives new messages", () => {
    const renamed = renameSavedConversation([conversation("a", 1)], "a", "  My study chat  ", 2);
    const updated = upsertSavedConversation(renamed, "a", [
      { role: "user", content: "A different first message" },
    ], 3);
    expect(updated[0]?.title).toBe("My study chat");
  });

  it("renames and deletes only the selected conversation", () => {
    const items = [conversation("a", 1), conversation("b", 2)];
    expect(renameSavedConversation(items, "a", "Renamed")[0]?.title).toBe("Renamed");
    expect(deleteSavedConversation(items, "a").map((item) => item.id)).toEqual(["b"]);
  });
});
