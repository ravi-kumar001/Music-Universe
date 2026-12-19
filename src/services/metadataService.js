import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';

/**
 * Decodes ID3 text frames handling all ID3v2 text encodings:
 * 0 = ISO-8859-1 (Latin1)
 * 1 = UTF-16 with BOM (LE / BE)
 * 2 = UTF-16BE without BOM
 * 3 = UTF-8
 * @param {Buffer} frameData
 * @returns {string|null}
 */
export function decodeID3Text(frameData) {
  if (!frameData || frameData.length <= 1) return null;
  const encoding = frameData[0];
  const data = frameData.slice(1);
  let text = '';

  try {
    if (encoding === 0) {
      // ISO-8859-1 (Latin1)
      text = data.toString('latin1');
    } else if (encoding === 1) {
      // UTF-16 with BOM
      if (data.length >= 2) {
        if (data[0] === 0xff && data[1] === 0xfe) {
          text = data.slice(2).toString('utf16le');
        } else if (data[0] === 0xfe && data[1] === 0xff) {
          // UTF-16 BE with BOM: swap bytes to LE
          const swapped = Buffer.alloc(data.length - 2);
          for (let i = 2; i < data.length - 1; i += 2) {
            swapped[i - 2] = data[i + 1];
            swapped[i - 1] = data[i];
          }
          text = swapped.toString('utf16le');
        } else {
          text = data.toString('utf16le');
        }
      } else {
        text = data.toString('utf16le');
      }
    } else if (encoding === 2) {
      // UTF-16 BE without BOM
      const swapped = Buffer.alloc(data.length);
      for (let i = 0; i < data.length - 1; i += 2) {
        swapped[i] = data[i + 1];
        swapped[i + 1] = data[i];
      }
      text = swapped.toString('utf16le');
    } else if (encoding === 3) {
      // UTF-8
      text = data.toString('utf8');
    } else {
      text = data.toString('utf8');
    }
  } catch (e) {
    return null;
  }

  // Clean trailing nulls and whitespace
  text = text.replace(/\0/g, '').trim();

  // If text contains unicode replacement characters (\uFFFD) or is empty, reject it
  if (!text || text.includes('\uFFFD') || text.length === 0) {
    return null;
  }

  return text;
}

/**
 * Pure JavaScript ID3v2 metadata & album art parser
 * Works seamlessly in React Native, Expo Go, and standalone APKs.
 * @param {Buffer} buffer
 * @returns {{ title: string|null, artist: string|null, artwork: string|null }|null}
 */
export function parseID3Buffer(buffer) {
  if (!buffer || buffer.length < 10) return null;
  // Check 'ID3' magic bytes
  if (buffer.toString('utf8', 0, 3) !== 'ID3') return null;

  const version = buffer[3];
  const tagSize =
    ((buffer[6] & 0x7f) << 21) |
    ((buffer[7] & 0x7f) << 14) |
    ((buffer[8] & 0x7f) << 7) |
    (buffer[9] & 0x7f);

  let offset = 10;
  const maxOffset = Math.min(buffer.length, 10 + tagSize);

  let title = null;
  let artist = null;
  let artwork = null;

  while (offset + 10 < maxOffset) {
    const frameId = buffer.toString('latin1', offset, offset + 4);
    if (!/^[A-Z0-9]{4}$/.test(frameId)) break;

    const frameSize =
      version === 4
        ? ((buffer[offset + 4] & 0x7f) << 21) |
          ((buffer[offset + 5] & 0x7f) << 14) |
          ((buffer[offset + 6] & 0x7f) << 7) |
          (buffer[offset + 7] & 0x7f)
        : buffer.readUInt32BE(offset + 4);

    if (frameSize <= 0 || offset + 10 + frameSize > buffer.length) break;

    const frameData = buffer.slice(offset + 10, offset + 10 + frameSize);

    try {
      if (frameId === 'TIT2') {
        const decoded = decodeID3Text(frameData);
        if (decoded) title = decoded;
      } else if (frameId === 'TPE1') {
        const decoded = decodeID3Text(frameData);
        if (decoded) artist = decoded;
      } else if (frameId === 'APIC') {
        // Search for image magic header: JPEG (FF D8 FF) or PNG (89 50 4E 47)
        let imgStart = -1;
        let mime = 'image/jpeg';
        for (let i = 0; i < frameData.length - 3; i++) {
          if (
            frameData[i] === 0xff &&
            frameData[i + 1] === 0xd8 &&
            frameData[i + 2] === 0xff
          ) {
            imgStart = i;
            mime = 'image/jpeg';
            break;
          } else if (
            frameData[i] === 0x89 &&
            frameData[i + 1] === 0x50 &&
            frameData[i + 2] === 0x4e &&
            frameData[i + 3] === 0x47
          ) {
            imgStart = i;
            mime = 'image/png';
            break;
          }
        }

        if (imgStart !== -1) {
          const imgBuffer = frameData.slice(imgStart);
          artwork = `data:${mime};base64,${imgBuffer.toString('base64')}`;
        }
      }
    } catch (frameErr) {
      // Continue parsing next frame
    }

    offset += 10 + frameSize;
  }

  return { title, artist, artwork };
}

/**
 * Extracts embedded ID3 metadata (album artwork, artist, title) from an audio file URI
 * Works reliably in Expo Go and standalone Android builds
 * @param {string} fileUri
 * @returns {Promise<{ artwork: string|null, artist: string|null, title: string|null }|null>}
 */
export async function extractMetadata(fileUri) {
  if (!fileUri) return null;

  try {
    // 1. Try reading via expo-file-system (header 512KB)
    try {
      if (FileSystem && FileSystem.readAsStringAsync) {
        const base64Data = await FileSystem.readAsStringAsync(fileUri, {
          encoding: 'base64',
          position: 0,
          length: 524288,
        });
        if (base64Data) {
          const buf = Buffer.from(base64Data, 'base64');
          const meta = parseID3Buffer(buf);
          if (meta && (meta.artwork || meta.title)) {
            return meta;
          }
        }
      }
    } catch (fsErr) {
      // Try full file read if position/length unsupported
      try {
        const fullBase64 = await FileSystem.readAsStringAsync(fileUri, {
          encoding: 'base64',
        });
        if (fullBase64) {
          const buf = Buffer.from(fullBase64, 'base64');
          const meta = parseID3Buffer(buf);
          if (meta && (meta.artwork || meta.title)) {
            return meta;
          }
        }
      } catch (e) {}
    }

    // 2. Fetch Blob fallback
    try {
      const resp = await fetch(fileUri);
      const blob = await resp.blob();

      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          try {
            const dataUrl = reader.result;
            if (typeof dataUrl === 'string' && dataUrl.includes('base64,')) {
              const base64 = dataUrl.split('base64,')[1];
              const buf = Buffer.from(base64, 'base64');
              const meta = parseID3Buffer(buf);
              resolve(meta);
            } else {
              resolve(null);
            }
          } catch (e) {
            resolve(null);
          }
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch (blobErr) {
      return null;
    }
  } catch (err) {
    return null;
  }
}
