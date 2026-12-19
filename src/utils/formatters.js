/**
 * Format time (in seconds or milliseconds) into MM:SS string
 * @param {number} time
 * @returns {string}
 */
export function formatTime(time) {
  if (!time || isNaN(time) || time < 0) return '0:00';
  // If value is in milliseconds (e.g., > 10000), convert to seconds
  const totalSeconds = time > 10000 ? Math.floor(time / 1000) : Math.floor(time);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

/**
 * Clean filename into a legible song title
 * @param {string} filename
 * @returns {string}
 */
export function cleanTitle(filename) {
  if (!filename) return 'Unknown Track';
  return filename
    .replace(/\.[^/.]+$/, '') // remove extension (.mp3, etc.)
    .replace(/[_-]+/g, ' ')   // replace underscores & dashes with spaces
    .trim();
}

/**
 * Resolves artwork URI for a track (custom artwork or Android MediaStore albumart URI)
 * @param {object} track
 * @returns {string|null}
 */
export function getTrackArtworkUri(track) {
  if (!track) return null;
  if (track.artwork) return track.artwork;
  if (!track.id) return null;

  const idStr = String(track.id);
  if (idStr.startsWith('content://')) {
    // If it's already an albumart URI, return as-is
    if (idStr.includes('/albumart')) return idStr;
    return `${idStr}/albumart`;
  }
  if (!isNaN(idStr)) {
    return `content://media/external/audio/media/${idStr}/albumart`;
  }
  return null;
}

/**
 * Returns a deterministic modern accent color based on track title string
 * @param {string} title
 * @returns {string}
 */
export function getTrackColor(title) {
  if (!title) return '#9333EA';
  const colors = [
    '#9333EA', // purple
    '#EC4899', // pink
    '#3B82F6', // blue
    '#06B6D4', // cyan
    '#10B981', // emerald
    '#F59E0B', // amber
    '#6366F1', // indigo
    '#8B5CF6', // violet
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
