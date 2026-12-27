export const ALLOWED_LANGUAGES = ['hindi', 'nepali', 'bhojpuri'];

export const MUSIC_CATEGORIES = [
  {
    id: 'hindi',
    label: 'Hindi',
    queries: [
      'Hindi songs audio',
      'Bollywood hit songs audio',
      'Hindi romantic songs audio',
      'Hindi lo-fi songs audio',
    ],
  },
  {
    id: 'nepali',
    label: 'Nepali',
    queries: [
      'Nepali songs audio',
      'Nepali modern songs audio',
      'Nepali folk songs audio',
      'Nepali lo-fi songs audio',
    ],
  },
  {
    id: 'bhojpuri',
    label: 'Bhojpuri',
    queries: [
      'Bhojpuri songs audio',
      'Bhojpuri hit songs audio',
      'Bhojpuri folk songs audio',
      'Bhojpuri romantic songs audio',
    ],
  },
  {
    id: 'party-hits',
    label: 'Party Hits',
    queries: [
      'Hindi party songs audio',
      'Bhojpuri DJ party songs audio',
      'Nepali dance party songs audio',
    ],
  },
  {
    id: 'classic-hits',
    label: 'Classic Hits',
    queries: [
      'Hindi classic old songs audio',
      'Nepali classic evergreen songs audio',
      'Bhojpuri classic folk songs audio',
    ],
  },
  {
    id: 'old-hits',
    label: 'Old Hits',
    queries: [
      '90s Hindi old hits audio',
      'Nepali purano geet audio',
      'Old Hindi Kishore Lata songs audio',
    ],
  },
];

// Blocked regional language keywords (case-insensitive word-boundary match)
const BLOCKED_LANGUAGE_REGEX =
  /\b(punjabi|panjabi|bhangra|pollywood|gurmukhi|bengali|bangla|tollywood|kollywood|sandalwood|mollywood|tamil|telugu|telgu|marathi|lavani|gujarati|gujrati|garba|dandiya|kannada|malayalam|odia|oriya|assamese|bihari\s+bangla|rabindra\s+sangeet)\b/i;

// Non-Devanagari Indic Unicode blocks belonging to blocked languages:
// Bengali/Assamese (0980-09FF), Gurmukhi/Punjabi (0A00-0A7F), Gujarati (0A80-0AFF),
// Odia (0B00-0B7F), Tamil (0B80-0BFF), Telugu (0C00-0C7F),
// Kannada (0C80-0CFF), Malayalam (0D00-0D7F).
// Note: Devanagari (0900-097F) is intentionally ALLOWED for Hindi, Nepali & Bhojpuri.
const BLOCKED_SCRIPT_REGEX = /[\u0980-\u0D7F]/;

export function isAllowedLanguageTrack(track) {
  if (!track) return false;
  const text = `${track.title || ''} ${track.artist || ''} ${track.description || ''}`;
  if (BLOCKED_SCRIPT_REGEX.test(text)) return false;
  if (BLOCKED_LANGUAGE_REGEX.test(text)) return false;
  return true;
}

export function getCategory(id) {
  return MUSIC_CATEGORIES.find((c) => c.id === id) || null;
}

export function pickRandomCategory() {
  return MUSIC_CATEGORIES[Math.floor(Math.random() * MUSIC_CATEGORIES.length)];
}
