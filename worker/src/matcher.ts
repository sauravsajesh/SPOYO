import Fuse from "fuse.js";
import { Track, YouTubeVideo, MatchResult } from "../../shared/types";
import { normalizeSongTitle } from "./spotify";

export function matchBestResult(spotifyTrack: Track, youtubeVideos: YouTubeVideo[]): MatchResult {
  if (youtubeVideos.length === 0) {
    return { spotifyTrack, youtubeVideo: null, score: 0 };
  }

  // Exact matching strategy, fuzzy is fallback
  const normalizedTitle = normalizeSongTitle(spotifyTrack.title);
  const searchTarget = `${spotifyTrack.artist} ${normalizedTitle}`;

  // Use Fuse for fuzzy matching on Youtube results
  const fuse = new Fuse(youtubeVideos, {
    keys: ['title', 'channelName'],
    includeScore: true,
    threshold: 0.6
  });

  const results = fuse.search(searchTarget);
  
  if (results.length > 0) {
    const bestMatch = results[0];
    // Fuse score: 0 is perfect match, 1 is total mismatch. Let's invert to similarity 0-1
    return {
      spotifyTrack,
      youtubeVideo: bestMatch.item,
      score: 1 - (bestMatch.score || 0)
    };
  }

  // Fallback to first result if no good match
  return {
    spotifyTrack,
    youtubeVideo: youtubeVideos[0],
    score: 0.1
  };
}
