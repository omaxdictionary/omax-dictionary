export type OmaxChatMessage = { role: "user" | "assistant"; content: string };
export type SavedConversation = {
  id: string;
  title: string;
  messages: OmaxChatMessage[];
  updatedAt: number;
};

export const MAX_SAVED_CONVERSATIONS = 30;
export const MAX_CONVERSATION_CHARACTERS = 24_000;

function isRecord(value: unknown): value is { [key: string]: unknown } & Partial<Record<"role" | "content" | "id" | "title" | "messages" | "updatedAt", unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChatMessage(value: unknown): value is OmaxChatMessage {
  if (!isRecord(value)) return false;
  return (value.role === "user" || value.role === "assistant")
    && typeof value.content === "string"
    && value.content.length <= 12_000;
}

function isSavedConversation(value: unknown): value is SavedConversation {
  if (!isRecord(value)) return false;
  return typeof value.id === "string"
    && value.id.length > 0
    && typeof value.title === "string"
    && Array.isArray(value.messages)
    && value.messages.length <= 20
    && value.messages.every(isChatMessage)
    && (value.messages as OmaxChatMessage[]).reduce((total, message) => total + message.content.length, 0) <= MAX_CONVERSATION_CHARACTERS
    && typeof value.updatedAt === "number"
    && Number.isFinite(value.updatedAt);
}

/** Parse and validate browser-local history; malformed data safely becomes an empty list. */
export function parseSavedConversations(raw: string | null): SavedConversation[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isSavedConversation)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_SAVED_CONVERSATIONS);
  } catch {
    return [];
  }
}

/** Insert/update the active chat while retaining a user-chosen title. */
export function upsertSavedConversation(
  conversations: SavedConversation[],
  id: string,
  messages: OmaxChatMessage[],
  updatedAt = Date.now(),
): SavedConversation[] {
  if (messages.length === 0) return conversations;
  const existing = conversations.find((conversation) => conversation.id === id);
  const firstUserMessage = messages.find((message) => message.role === "user")?.content ?? "";
  const recentMessages = messages.slice(-20);
  while (recentMessages.length > 1
    && recentMessages.reduce((total, message) => total + message.content.length, 0) > MAX_CONVERSATION_CHARACTERS) {
    recentMessages.shift();
  }
  const updated: SavedConversation = {
    id,
    title: existing?.title ?? (firstUserMessage.trim().slice(0, 48) || "New chat"),
    messages: recentMessages,
    updatedAt,
  };
  return [updated, ...conversations.filter((conversation) => conversation.id !== id)]
    .slice(0, MAX_SAVED_CONVERSATIONS);
}

export function renameSavedConversation(
  conversations: SavedConversation[],
  id: string,
  title: string,
  updatedAt = Date.now(),
): SavedConversation[] {
  const normalized = title.trim().slice(0, 64);
  if (!normalized) return conversations;
  return conversations.map((conversation) =>
    conversation.id === id ? { ...conversation, title: normalized, updatedAt } : conversation,
  );
}

export function deleteSavedConversation(
  conversations: SavedConversation[],
  id: string,
): SavedConversation[] {
  return conversations.filter((conversation) => conversation.id !== id);
}
