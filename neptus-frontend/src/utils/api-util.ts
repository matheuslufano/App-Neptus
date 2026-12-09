export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://neptus-homolog.up.railway.app/api";

export function toApiId(id: string | number): string {
  const value = String(id).trim();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(value)) throw new Error(`ID UUID invalido para API: ${id}`);
  return value;
}

export function toOptionalApiId(id?: string | number | null): string | null {
  if (id === undefined || id === null || id === "") {
    return null;
  }

  return toApiId(id);
}
