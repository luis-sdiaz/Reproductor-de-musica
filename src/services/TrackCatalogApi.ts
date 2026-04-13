import type { TrackResponse } from '../types/TrackResponse';

const TRACKS_API_URL = 'http://localhost:8080/api/tracks';

export class TrackCatalogApi {
  public async getAllTracks(): Promise<TrackResponse[]> {
    const response = await fetch(TRACKS_API_URL);

    if (!response.ok) {
      throw new Error(`Failed to fetch tracks: ${response.status}`);
    }

    return response.json() as Promise<TrackResponse[]>;
  }

  public async searchTracks(query: string): Promise<TrackResponse[]> {
    const response = await fetch(
      `${TRACKS_API_URL}/search?query=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`Failed to search tracks: ${response.status}`);
    }

    return response.json() as Promise<TrackResponse[]>;
  }
}