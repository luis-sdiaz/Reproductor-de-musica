import { Track } from '../models/Track';
import { PlaylistTrack } from './PlaylistTrack';

export class MusicPlaylist {
  private head: PlaylistTrack | null;
  private tail: PlaylistTrack | null;
  private current: PlaylistTrack | null;
  private size: number;

  constructor() {
    this.head = null;
    this.tail = null;
    this.current = null;
    this.size = 0;
  }

  public isEmpty(): boolean {
    return this.size === 0;
  }

  public getSize(): number {
    return this.size;
  }

  public getCurrentTrack(): Track | null {
    return this.current ? this.current.getTrack() : null;
  }

  public addTrack(track: Track): void {
    const playlistTrack = new PlaylistTrack(track);

    if (this.isEmpty()) {
      this.head = playlistTrack;
      this.tail = playlistTrack;
      this.current = playlistTrack;
      this.size++;
      return;
    }

    playlistTrack.setPrevious(this.tail);
    this.tail!.setNext(playlistTrack);
    this.tail = playlistTrack;
    this.size++;
  }

  public addTrackToStart(track: Track): void {
    const playlistTrack = new PlaylistTrack(track);

    if (this.isEmpty()) {
      this.head = playlistTrack;
      this.tail = playlistTrack;
      this.current = playlistTrack;
      this.size++;
      return;
    }

    playlistTrack.setNext(this.head);
    this.head!.setPrevious(playlistTrack);
    this.head = playlistTrack;
    this.size++;
  }

  public insertTrackAtPosition(track: Track, position: number): void {
    if (position <= 0 || this.isEmpty()) {
      this.addTrackToStart(track);
      return;
    }

    if (position >= this.size) {
      this.addTrack(track);
      return;
    }

    const newPlaylistTrack = new PlaylistTrack(track);
    let currentPosition = 0;
    let cursor = this.head;

    while (cursor && currentPosition < position) {
      cursor = cursor.getNext();
      currentPosition++;
    }

    if (!cursor) {
      this.addTrack(track);
      return;
    }

    const previousTrack = cursor.getPrevious();

    newPlaylistTrack.setPrevious(previousTrack);
    newPlaylistTrack.setNext(cursor);

    if (previousTrack) {
      previousTrack.setNext(newPlaylistTrack);
    }

    cursor.setPrevious(newPlaylistTrack);

    if (position === 0) {
      this.head = newPlaylistTrack;
    }

    this.size++;
  }

  public removeTrackById(trackId: string): boolean {
    if (this.isEmpty()) {
      return false;
    }

    let cursor = this.head;

    while (cursor) {
      if (cursor.getTrack().id === trackId) {
        const previousTrack = cursor.getPrevious();
        const nextTrack = cursor.getNext();

        if (previousTrack) {
          previousTrack.setNext(nextTrack);
        } else {
          this.head = nextTrack;
        }

        if (nextTrack) {
          nextTrack.setPrevious(previousTrack);
        } else {
          this.tail = previousTrack;
        }

        if (this.current === cursor) {
          this.current = nextTrack ?? previousTrack ?? null;
        }

        cursor.clearLinks();
        this.size--;

        if (this.size === 0) {
          this.head = null;
          this.tail = null;
          this.current = null;
        }

        return true;
      }

      cursor = cursor.getNext();
    }

    return false;
  }

  public moveToNext(): Track | null {
    if (!this.current) {
      return null;
    }

    const nextTrack = this.current.getNext();

    if (!nextTrack) {
      return null;
    }

    this.current = nextTrack;
    return this.current.getTrack();
  }

  public moveToPrevious(): Track | null {
    if (!this.current) {
      return null;
    }

    const previousTrack = this.current.getPrevious();

    if (!previousTrack) {
      return null;
    }

    this.current = previousTrack;
    return this.current.getTrack();
  }

  public restartFromBeginning(): Track | null {
    if (!this.head) {
      return null;
    }

    this.current = this.head;
    return this.current.getTrack();
  }

  public moveToTrackById(trackId: string): Track | null {
    let cursor = this.head;

    while (cursor) {
      if (cursor.getTrack().id === trackId) {
        this.current = cursor;
        return cursor.getTrack();
      }

      cursor = cursor.getNext();
    }

    return null;
  }

  public getTracks(): Track[] {
    const tracks: Track[] = [];
    let cursor = this.head;

    while (cursor) {
      tracks.push(cursor.getTrack());
      cursor = cursor.getNext();
    }

    return tracks;
  }
}