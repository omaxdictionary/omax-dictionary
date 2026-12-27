export type OmaxSubscriptionSnapshot = {
  status: string;
  expires_at: string;
};

/** A server-side entitlement must have both a live device session and a current subscription. */
export function hasOmaxEntitlement(
  activeSession: boolean | null | undefined,
  subscriptions: readonly OmaxSubscriptionSnapshot[] | null | undefined,
  now = Date.now(),
): boolean {
  if (activeSession !== true) return false;
  const current = (subscriptions ?? []).find((item) => item.status === "active");
  if (!current) return false;
  const expiresAt = Date.parse(current.expires_at);
  return Number.isFinite(expiresAt) && expiresAt > now;
}

/** Extract a bounded JWT-shaped bearer token; cryptographic verification happens server-side. */
export function getOmaxBearerToken(authorization: string | null): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authorization);
  const token = match?.[1]?.trim();
  if (!token || token.length > 8_192 || token.split(".").length !== 3) return null;
  return token;
}
