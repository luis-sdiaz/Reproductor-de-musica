export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl?: string | null;
}

export const demoTracks: DemoTrack[] = [
  {
    id: 'track-001',
    title: 'Energía',
    artist: 'POKKI DJ',
    audioUrl: '/audio/song-1.mp3',
    coverUrl: '/covers/energia.png',
  },
  {
    id: 'track-002',
    title: 'Baila',
    artist: 'ALFONSO LUGO',
    audioUrl: '/audio/song-2.mp3',
    coverUrl: '/covers/baila.png',
  },
  {
    id: 'track-003',
    title: '02 Hip Hop 101',
    artist: 'JUS DAZE',
    audioUrl: '/audio/song-3.mp3',
    coverUrl: '/covers/hiphop101.png',
  },
];