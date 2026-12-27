export const DISPLAY_NAME_MAX = 60;

/** Keep legacy saved preferences valid while adding the optional learner name. */
export function normalizeDisplayName(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, DISPLAY_NAME_MAX) : "";
}

export function withProfileDefaults<T extends object>(value: T) {
  const source = value as T & { displayName?: unknown; namePromptSeen?: unknown };
  const displayName = normalizeDisplayName(source.displayName);
  return {
    ...value,
    displayName,
    namePromptSeen: source.namePromptSeen === true || displayName.length > 0,
  };
}
