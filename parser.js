/**
 * parser.js
 * Parses raw DJ set descriptions into structured track objects.
 * Handles all common tracklist formats:
 *   00:00 Artist - Title
 *   1. Artist - Title
 *   [00:00] - Title
 *   00:00:00 Artist – Title
 */

const TracklistParser = (() => {

  // Regex: optional brackets, then timestamp like 0:00 / 00:00 / 0:00:00
  const TIME_RE = /^[\[\(]?(\d{1,2}:\d{2}(?::\d{2})?)[\]\).]?\s*/;

  // Regex: numbered prefix like "1." or "1)" or "1 -"
  const NUM_RE = /^(\d{1,3})[.)]\s+/;

  // Separators between artist and title
  const SEP_RE = /\s+[-–—|]\s+/;

  // Lines to skip — social links, headers, metadata
  const SKIP_RE = /^(follow|subscribe|support|buy|download|listen|stream|check out|like|share|comment|http|www\.|soundcloud\.com|youtu|bit\.ly|linktr|@|#|►|▶|📧|🔔|💿|🎵|🎶|produced by|recorded at|label:|release date|℗|©|all rights|facebook|instagram|twitter|tiktok|spotify|apple music)/i;

  const HEADER_RE = /^(tracklist|track list|timestamps?|setlist|set list|playlist|lineup|tracklisting):?\s*$/i;

  /**
   * Parse a raw description string into an array of track objects.
   * @param {string} text
   * @returns {{ num: number, time: string, artist: string, title: string }[]}
   */
  function parse(text) {
    if (!text || !text.trim()) return [];

    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const tracks = [];

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];

      // Skip short, irrelevant, or header lines
      if (line.length < 4) continue;
      if (SKIP_RE.test(line)) continue;
      if (HEADER_RE.test(line)) continue;

      let time = '';
      let num = tracks.length + 1;
      let hasTimestamp = false;

      // Try to extract a timestamp
      const timeMatch = line.match(TIME_RE);
      if (timeMatch) {
        time = timeMatch[1];
        line = line.slice(timeMatch[0].length).trim();
        // Strip leading separator after timestamp e.g. "- Artist"
        line = line.replace(/^[-–—.|:]\s*/, '');
        hasTimestamp = true;
      } else {
        // Try numbered list prefix
        const numMatch = line.match(NUM_RE);
        if (numMatch) {
          num = parseInt(numMatch[1], 10);
          line = line.slice(numMatch[0].length).trim();
        } else {
          // Neither timestamp nor number — only keep if it has a separator
          if (!SEP_RE.test(line)) continue;
        }
      }

      if (!line || line.length < 2) continue;

      // Split on separator to get artist / title
      const parts = line.split(SEP_RE);
      let artist = '';
      let title = '';

      if (parts.length >= 2) {
        artist = parts[0].trim();
        title = parts.slice(1).join(' - ').trim();
      } else {
        // No separator — whole thing is the title
        title = line.trim();
      }

      // Skip if both are empty or garbage
      if (!title && !artist) continue;
      if ((title + artist).length < 3) continue;

      // Clean common suffixes
      title = title
        .replace(/\s*\(original mix\)/gi, '')
        .replace(/\s*\[free download\]/gi, '')
        .replace(/\s*\(free\)/gi, '')
        .trim();

      tracks.push({ num, time, artist, title });
    }

    // Re-number sequentially if all nums ended up as 1 (no numbered list detected)
    if (tracks.length > 1 && tracks.every(t => t.num === 1)) {
      tracks.forEach((t, i) => { t.num = i + 1; });
    }

    return tracks;
  }

  return { parse };

})();
