import { expect, test } from "vitest";
import { normalizeSongTitle } from "./spotify";
import { matchBestResult } from "./matcher";
import { Track, YouTubeVideo } from "../../shared/types";

test("normalizeSongTitle removes unnecessary text", () => {
  expect(normalizeSongTitle("Song Title (feat. Artist)")).toBe("song title");
  expect(normalizeSongTitle("Another Song - Remastered 2020")).toBe("another song");
  expect(normalizeSongTitle("Radioactive - Radio Edit")).toBe("radioactive");
  expect(normalizeSongTitle("Shape of You")).toBe("shape of you");
});

test("matchBestResult returns best fuzzy match", () => {
  const track: Track = { id: "1", title: "Blinding Lights", artist: "The Weeknd", durationMs: 200000 };
  const videos: YouTubeVideo[] = [
    { videoId: "v1", title: "Blinding Lights (Official Audio)", channelName: "The Weeknd" },
    { videoId: "v2", title: "Some other song", channelName: "Random Channel" },
    { videoId: "v3", title: "The Weeknd - Save Your Tears", channelName: "The Weeknd" }
  ];
  
  const match = matchBestResult(track, videos);
  
  expect(match.youtubeVideo).not.toBeNull();
  expect(match.youtubeVideo?.videoId).toBe("v1");
  expect(match.score).toBeGreaterThan(0.2);
});

test("matchBestResult falls back gracefully when no matches are good", () => {
  const track: Track = { id: "1", title: "Unknown Indie Song", artist: "Unknown Artist", durationMs: 200000 };
  const videos: YouTubeVideo[] = [
    { videoId: "v1", title: "Gaming stream 2024", channelName: "GamerBro" }
  ];
  
  const match = matchBestResult(track, videos);
  
  expect(match.youtubeVideo?.videoId).toBe("v1");
  expect(match.score).toBeLessThan(0.5);
});
