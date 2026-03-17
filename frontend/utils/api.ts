import { ConvertRequest, ConvertResponse } from "../../shared/types";

// Base URL handling for local vs prod. Will default to cloudflare worker local port
const API_BASE = process.env.NEXT_PUBLIC_WORKER_URL || "http://127.0.0.1:8787";

export async function convertPlaylist(url: string): Promise<ConvertResponse> {
  const res = await fetch(`${API_BASE}/api/convert`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ spotifyPlaylistUrl: url } as ConvertRequest),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.error || `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<ConvertResponse>;
}
