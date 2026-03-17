import { Track } from "../../shared/types";

let accessTokenCache: { token: string; expiresAt: number } | null = null;

async function getSpotifyAccessToken(clientId: string, clientSecret: string): Promise<string> {
  if (accessTokenCache && Date.now() < accessTokenCache.expiresAt) {
    return accessTokenCache.token;
  }
  
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Authorization": "Basic " + btoa(`${clientId}:${clientSecret}`)
    },
    body: "grant_type=client_credentials"
  });
  
  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Failed to get Spotify access token: ${err}`);
  }
  
  const data = await response.json() as any;
  accessTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  
  return data.access_token;
}

export function extractSpotifyPlaylistId(url: string): string | null {
  const match = url.match(/playlist\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

export async function fetchSpotifyPlaylistTracks(playlistId: string, clientId: string, clientSecret: string): Promise<Track[]> {
  const token = await getSpotifyAccessToken(clientId, clientSecret);
  
  const tracks: Track[] = [];
  let nextUrl: string | null = `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=50&fields=items(track(id,name,artists,duration_ms)),next`;
  
  while (nextUrl) {
    const response = await fetch(nextUrl, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Playlist not found or is private.");
      }
      const err = await response.text();
      throw new Error(`Failed to fetch Spotify playlist: ${err}`);
    }
    
    const data = await response.json() as any;
    
    for (const item of data.items) {
      if (item.track && item.track.id) {
        tracks.push({
          id: item.track.id,
          title: item.track.name,
          artist: item.track.artists.map((a: any) => a.name).join(", "),
          durationMs: item.track.duration_ms
        });
      }
    }
    
    nextUrl = data.next;
  }
  
  return tracks;
}

export function normalizeSongTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/\(feat.*?\)/g, '')
    .replace(/\[feat.*?\]/g, '')
    .replace(/- remastered.*/g, '')
    .replace(/- radio edit/g, '')
    .trim();
}
