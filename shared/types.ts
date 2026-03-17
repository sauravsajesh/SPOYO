export interface Track {
  id: string; // Spotify ID
  title: string;
  artist: string;
  durationMs: number;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  channelName: string;
  durationText?: string;
}

export interface MatchResult {
  spotifyTrack: Track;
  youtubeVideo: YouTubeVideo | null;
  score: number;
}

export interface ConvertRequest {
  spotifyPlaylistUrl: string;
}

export interface ConvertResponse {
  youtubePlaylistUrl: string;
  matches: MatchResult[];
  errors: string[];
}
