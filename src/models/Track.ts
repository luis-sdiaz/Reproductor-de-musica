export class Track {
  public readonly id: string;
  public readonly title: string;
  public readonly artist: string;
  public readonly audioUrl: string;
  public readonly coverUrl: string | null;
  public readonly durationInSeconds: number | null;

  constructor(
    id: string,
    title: string,
    artist: string,
    audioUrl: string,
    coverUrl: string | null = null,
    durationInSeconds: number | null = null
  ) {
    this.id = id;
    this.title = title;
    this.artist = artist;
    this.audioUrl = audioUrl;
    this.coverUrl = coverUrl;
    this.durationInSeconds = durationInSeconds;
  }

  public getDisplayTitle(): string {
    return `${this.title} — ${this.artist}`;
  }

  public hasCover(): boolean {
    return this.coverUrl !== null && this.coverUrl.trim().length > 0;
  }

  public hasDuration(): boolean {
    return this.durationInSeconds !== null && this.durationInSeconds > 0;
  }

  public getFormattedDuration(): string {
    if (!this.hasDuration()) {
      return '00:00';
    }

    const minutes = Math.floor(this.durationInSeconds! / 60);
    const seconds = this.durationInSeconds! % 60;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}