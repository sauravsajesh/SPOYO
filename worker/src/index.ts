import { ConvertRequest, ConvertResponse, MatchResult } from "../../shared/types";
import { extractSpotifyPlaylistId, fetchSpotifyPlaylistTracks, normalizeSongTitle } from "./spotify";
import { searchYouTubeSong, generateYouTubePlaylistLink } from "./youtube";
import { matchBestResult } from "./matcher";

export interface Env {
  SPOTIFY_CLIENT_ID: string;
  SPOTIFY_CLIENT_SECRET: string;
  SPOYO_CACHE?: KVNamespace;
}

const CONCURRENCY_LIMIT = 5; // Batch size to avoid rate limits

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // CORS handler
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json",
    };

    if (request.method === "POST" && url.pathname === "/api/convert") {
      try {
        const body = await request.json() as ConvertRequest;
        if (!body.spotifyPlaylistUrl) {
          return new Response(JSON.stringify({ error: "Missing spotifyPlaylistUrl" }), { status: 400, headers: corsHeaders });
        }

        const playlistId = extractSpotifyPlaylistId(body.spotifyPlaylistUrl);
        if (!playlistId) {
          return new Response(JSON.stringify({ error: "Invalid Spotify Playlist URL" }), { status: 400, headers: corsHeaders });
        }

        // 1. Fetch from Spotify
        const tracks = await fetchSpotifyPlaylistTracks(playlistId, env.SPOTIFY_CLIENT_ID, env.SPOTIFY_CLIENT_SECRET);
        
        if (tracks.length === 0) {
          return new Response(JSON.stringify({ error: "No tracks found in playlist" }), { status: 400, headers: corsHeaders });
        }

        // Limit to 50 tracks to protect free worker CPU time and avoid massive concurrent external requests.
        const limitedTracks = tracks.slice(0, 50);
        const matches: MatchResult[] = [];
        const errors: string[] = [];

        // 2. Resolve YouTube matches in batches
        for (let i = 0; i < limitedTracks.length; i += CONCURRENCY_LIMIT) {
          const batch = limitedTracks.slice(i, i + CONCURRENCY_LIMIT);
          
          const batchResults = await Promise.all(
            batch.map(async (track) => {
              try {
                // Check cache first
                if (env.SPOYO_CACHE) {
                  const cached = await env.SPOYO_CACHE.get(`track_${track.id}`);
                  if (cached) {
                    return JSON.parse(cached) as MatchResult;
                  }
                }

                // If not in cache, search
                const query = `${track.artist} ${normalizeSongTitle(track.title)}`;
                const ytResults = await searchYouTubeSong(query);
                
                const match = matchBestResult(track, ytResults);

                // Store in KV cache (expire in 30 days)
                if (env.SPOYO_CACHE && match.youtubeVideo) {
                  await env.SPOYO_CACHE.put(`track_${track.id}`, JSON.stringify(match), {
                    expirationTtl: 2592000 // 30 days
                  });
                }

                return match;
              } catch (e: any) {
                errors.push(`Failed to match track ${track.title}: ${e.message}`);
                return null;
              }
            })
          );

          matches.push(...batchResults.filter((m): m is MatchResult => m !== null));
        }

        // 3. Generate Youtube Playlist Link
        const videoIds = matches
          .map(m => m.youtubeVideo?.videoId)
          .filter((id): id is string => !!id);
        
        const youtubePlaylistUrl = generateYouTubePlaylistLink(videoIds);

        const responseData: ConvertResponse = {
          youtubePlaylistUrl,
          matches,
          errors
        };

        return new Response(JSON.stringify(responseData), { status: 200, headers: corsHeaders });
      } catch (e: any) {
        console.error("API Error", e);
        return new Response(JSON.stringify({ error: e.message || "Internal Server Error" }), { status: 500, headers: corsHeaders });
      }
    }

    return new Response("Not Found", { status: 404 });
  },
};
