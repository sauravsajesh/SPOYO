import { YouTubeVideo } from "../../shared/types";

export async function searchYouTubeSong(query: string): Promise<YouTubeVideo[]> {
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  
  const response = await fetch(searchUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    }
  });
  
  if (!response.ok) {
    throw new Error(`YouTube search failed: ${response.status}`);
  }
  
  const html = await response.text();
  
  // Extract initial data object. YouTube injects standard ytInitialData into HTML
  const match = html.match(/ytInitialData = (\{.*?\});<\/script>/);
  if (!match) return [];
  
  try {
    const data = JSON.parse(match[1]);
    const contents = data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents;
    if (!contents) return [];
    
    const itemSection = contents.find((c: any) => c.itemSectionRenderer)?.itemSectionRenderer?.contents;
    if (!itemSection) return [];
    
    const results: YouTubeVideo[] = [];
    
    for (const item of itemSection) {
      if (item.videoRenderer) {
        const vid = item.videoRenderer;
        results.push({
          videoId: vid.videoId,
          title: vid.title?.runs?.[0]?.text || "",
          channelName: vid.ownerText?.runs?.[0]?.text || "",
          durationText: vid.lengthText?.simpleText || ""
        });
        
        if (results.length >= 5) break; 
      }
    }
    
    return results;
  } catch (e) {
    console.error("Failed to parse YouTube search HTML", e);
    return [];
  }
}

export function generateYouTubePlaylistLink(videoIds: string[]): string {
  if (videoIds.length === 0) return "";
  return `https://www.youtube.com/watch_videos?video_ids=${videoIds.join(",")}`;
}
