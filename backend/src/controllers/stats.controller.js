const sessionStart = new Date(Date.now() - 2 * 60 * 60 * 1000 - 34 * 60 * 1000);

function randomListeners() {
  return 4 + Math.floor(Math.random() * 11);
}

export function getStats(req, res) {
  res.json({
    listenerCount: randomListeners(),
    sessionStartTime: sessionStart.toISOString(),
    ambientStatus: 'auto',
    streamName: 'Nepali Dev Playlist — Lofi Stream',
    curator: 'Nepali Developer',
    temperature: 21 + Math.floor(Math.random() * 6),
  });
}
