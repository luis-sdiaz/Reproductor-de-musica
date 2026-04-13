import { Track } from '../models/Track';

export class PlaylistTrack {
  private readonly track: Track;
  private next: PlaylistTrack | null;
  private previous: PlaylistTrack | null;

  constructor(track: Track) {
    this.track = track;
    this.next = null;
    this.previous = null;
  }

  public getTrack(): Track {
    return this.track;
  }

  public getNext(): PlaylistTrack | null {
    return this.next;
  }

  public getPrevious(): PlaylistTrack | null {
    return this.previous;
  }

  public setNext(next: PlaylistTrack | null): void {
    this.next = next;
  }

  public setPrevious(previous: PlaylistTrack | null): void {
    this.previous = previous;
  }

  public clearLinks(): void {
    this.next = null;
    this.previous = null;
  }
}