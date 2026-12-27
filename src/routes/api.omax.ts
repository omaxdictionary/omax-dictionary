import { createClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { buildOmaxSystemPrompt } from "@/lib/omax-prompt";
import { getOmaxBearerToken, hasOmaxEntitlement } from "@/lib/omax-access";
import type { Database } from "@/integrations/supabase/types";

const TOKEN_HARBOR_URL = "https://tokenharbor.ai/v1/chat/completions";
const MODEL = "deepseek-v4.1-flash:free";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 12_000;
const MAX_TOTAL_MESSAGE_LENGTH = 24_000;
const MAX_BODY_BYTES = 180_000;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
const requestTimes = new Map<string, number[]>();

type ChatMessage = { role: "user" | "assistant"; content: string };

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (
      (supabaseKey.startsWith("sb_publishable_") || supabaseKey.startsWith("sb_secret_")) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

/**
 * Authenticate from the bearer token and enforce the same account entitlement
 * used by the UI. Never accept a user ID or entitlement from the request body.
 */
async function authorizeOmaxRequest(request: Request): Promise<
  | { ok: true }
  | { ok: false; response: Response }
> {
  const token = getOmaxBearerToken(request.headers.get("authorization"));
  if (!token) {
    return { ok: false, response: jsonError("Sign in to use Omax with a valid session.", 401) };
  }

  const supabaseUrl = process.env["SUPABASE_URL"];
  const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !publishableKey) {
    console.error("Omax auth is unavailable: Supabase server environment is not configured.");
    return { ok: false, response: jsonError("Omax authentication is temporarily unavailable.", 503) };
  }

  const supabase = createClient<Database>(supabaseUrl, publishableKey, {
    global: {
      fetch: createSupabaseFetch(publishableKey),
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string" || !userId) {
    return { ok: false, response: jsonError("Your sign-in session is invalid or expired. Please sign in again.", 401) };
  }

  // This RPC is bound to auth.uid() on the server; it checks the claimed
  // single-device session and cannot be satisfied by a client-supplied user ID.
  const { data: activeSession, error: sessionError } = await supabase.rpc("omax_is_active_session");
  if (sessionError) {
    console.error("Omax active-session verification failed:", sessionError.code ?? "unknown");
    return { ok: false, response: jsonError("Omax access could not be verified. Please try again.", 503) };
  }
  if (activeSession !== true) {
    return { ok: false, response: jsonError("This account's active session is on another device. Confirm this device in your account and try again.", 403) };
  }

  // Use the user's JWT/RLS context, never the service-role client.
  const { data: subscriptions, error: subscriptionError } = await supabase
    .from("omax_subscriptions")
    .select("status, expires_at")
    .eq("user_id", userId)
    .order("expires_at", { ascending: false })
    .limit(5);

  if (subscriptionError) {
    console.error("Omax subscription verification failed:", subscriptionError.code ?? "unknown");
    return { ok: false, response: jsonError("Omax access could not be verified. Please try again.", 503) };
  }

  if (!hasOmaxEntitlement(activeSession, subscriptions)) {
    return { ok: false, response: jsonError("An active Omax subscription is required to continue.", 403) };
  }

  return { ok: true };
}

export const Route = createFileRoute("/api/omax")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const contentLength = Number(request.headers.get("content-length") ?? 0);
        if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
          return jsonError("The request is too large.", 413);
        }

        const origin = request.headers.get("origin");
        if (origin) {
          try {
            if (new URL(origin).origin !== new URL(request.url).origin) {
              return jsonError("Cross-origin requests are not allowed.", 403);
            }
          } catch {
            return jsonError("The request origin is invalid.", 403);
          }
        }

        const clientIp = request.headers.get("cf-connecting-ip")
          ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
          ?? "unknown";
        const now = Date.now();
        const recent = (requestTimes.get(clientIp) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
        if (recent.length >= RATE_LIMIT) {
          return jsonError("Too many messages in a short time. Please wait a minute.", 429);
        }
        recent.push(now);
        requestTimes.set(clientIp, recent);

        if (request.headers.get("content-type")?.includes("application/json") !== true) {
          return jsonError("Expected a JSON request.", 415);
        }

        const authorization = await authorizeOmaxRequest(request);
        if (!authorization.ok) return authorization.response;

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return jsonError("The request body is not valid JSON.", 400);
        }

        if (!body || typeof body !== "object") {
          return jsonError("Invalid request.", 400);
        }

        const input = body as { messages?: unknown; context?: unknown };
        if (!Array.isArray(input.messages) || input.messages.length === 0 || input.messages.length > MAX_MESSAGES) {
          return jsonError("Send between 1 and 20 messages.", 400);
        }

        const messages: ChatMessage[] = [];
        let totalMessageLength = 0;
        for (const item of input.messages) {
          if (!item || typeof item !== "object") return jsonError("Invalid message format.", 400);
          const message = item as { role?: unknown; content?: unknown };
          if (
            (message.role !== "user" && message.role !== "assistant") ||
            typeof message.content !== "string" ||
            message.content.trim().length === 0 ||
            message.content.length > MAX_MESSAGE_LENGTH
          ) {
            return jsonError("A message is invalid or too long.", 400);
          }
          totalMessageLength += message.content.length;
          if (totalMessageLength > MAX_TOTAL_MESSAGE_LENGTH) {
            return jsonError("The conversation is too long. Start a new chat or shorten earlier messages.", 413);
          }
          messages.push({ role: message.role, content: message.content.trim() });
        }

        if (messages[messages.length - 1]?.role !== "user") {
          return jsonError("The last message must be from the user.", 400);
        }

        const context = typeof input.context === "string" ? input.context.slice(0, 12_000).trim() : "";
        const apiKey = process.env["Omax"];
        if (!apiKey) {
          return jsonError("Omax server key is not configured. Add the Omax secret to the app's server runtime environment.", 503);
        }

        const systemPrompt = buildOmaxSystemPrompt(context);

        try {
          const response = await fetch(TOKEN_HARBOR_URL, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: MODEL,
              messages: [{ role: "system", content: systemPrompt }, ...messages],
              temperature: 0.4,
              max_tokens: 1800,
              stream: true,
            }),
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(60_000)]),
          });

          if (!response.ok) {
            console.error("Token Harbor request failed with status:", response.status);
            if (response.status === 401 || response.status === 403) {
              return jsonError("The Token Harbor key was rejected. Check the Omax secret.", 502);
            }
            if (response.status === 429) return jsonError("The free model is busy or its rate limit was reached. Try again shortly.", 429);
            return jsonError("The AI provider could not complete the request. Try again later.", 502);
          }

          if (!response.body) {
            return jsonError("The AI provider did not open a response stream. Please try again.", 502);
          }

          return new Response(response.body, {
            status: 200,
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache, no-transform",
              "X-Accel-Buffering": "no",
            },
          });
        } catch (error) {
          console.error("Omax provider request failed:", error instanceof Error ? error.name : "unknown error");
          if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
            return jsonError("Omax took too long to respond. Please try again.", 504);
          }
          return jsonError("Could not reach the AI provider. Check the connection and try again.", 502);
        }
      },
    },
  },
});
