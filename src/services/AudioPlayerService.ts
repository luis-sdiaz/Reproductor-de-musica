import { Track } from '../models/Track';

type PlaybackStateListener = (isPlaying: boolean) => void;
type TimeUpdateListener = (currentTime: number, duration: number) => void;
type TrackEndedListener = () => void;

export class AudioPlayerService {
  private readonly audio: HTMLAudioElement;
  private currentTrack: Track | null;
  private playbackStateListener: PlaybackStateListener | null;
  private timeUpdateListener: TimeUpdateListener | null;
  private trackEndedListener: TrackEndedListener | null;

  constructor() {
    this.audio = new Audio();
    this.currentTrack = null;
    this.playbackStateListener = null;
    this.timeUpdateListener = null;
    this.trackEndedListener = null;

    this.audio.preload = 'metadata';

    this.audio.addEventListener('play', this.handlePlay);
    this.audio.addEventListener('pause', this.handlePause);
    this.audio.addEventListener('timeupdate', this.handleTimeUpdate);
    this.audio.addEventListener('loadedmetadata', this.handleTimeUpdate);
    this.audio.addEventListener('ended', this.handleEnded);
  }

  public getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  public async loadTrack(track: Track): Promise<void> {
    const isSameTrack = this.currentTrack?.id === track.id;

    this.currentTrack = track;

    if (!isSameTrack) {
      this.audio.src = track.audioUrl;
      this.audio.load();
    }

    this.emitTimeUpdate();
  }

  public async play(): Promise<void> {
    await this.audio.play();
  }

  public pause(): void {
    this.audio.pause();
  }

  public async togglePlayback(): Promise<boolean> {
    if (this.isPlaying()) {
      this.pause();
      return false;
    }

    await this.play();
    return true;
  }

  public stop(): void {
    this.audio.pause();
    this.audio.currentTime = 0;
    this.emitPlaybackState();
    this.emitTimeUpdate();
  }

  public seekTo(seconds: number): void {
    if (!Number.isFinite(seconds)) {
      return;
    }

    const duration = this.getDuration();
    const safeDuration = duration > 0 ? duration : seconds;
    const clampedTime = Math.max(0, Math.min(seconds, safeDuration));

    this.audio.currentTime = clampedTime;
    this.emitTimeUpdate();
  }

  public setVolume(volume: number): void {
    if (!Number.isFinite(volume)) {
      return;
    }

    const clampedVolume = Math.max(0, Math.min(volume, 1));
    this.audio.volume = clampedVolume;
  }

  public getVolume(): number {
    return this.audio.volume;
  }

  public getCurrentTime(): number {
    return Number.isFinite(this.audio.currentTime) ? this.audio.currentTime : 0;
  }

  public getDuration(): number {
    return Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
  }

  public isPlaying(): boolean {
    return !this.audio.paused;
  }

  public setPlaybackStateListener(listener: PlaybackStateListener | null): void {
    this.playbackStateListener = listener;
  }

  public setTimeUpdateListener(listener: TimeUpdateListener | null): void {
    this.timeUpdateListener = listener;
  }

  public setTrackEndedListener(listener: TrackEndedListener | null): void {
    this.trackEndedListener = listener;
  }

  public destroy(): void {
    this.audio.pause();
    this.audio.removeEventListener('play', this.handlePlay);
    this.audio.removeEventListener('pause', this.handlePause);
    this.audio.removeEventListener('timeupdate', this.handleTimeUpdate);
    this.audio.removeEventListener('loadedmetadata', this.handleTimeUpdate);
    this.audio.removeEventListener('ended', this.handleEnded);
  }

  private readonly handlePlay = (): void => {
    this.emitPlaybackState();
  };

  private readonly handlePause = (): void => {
    this.emitPlaybackState();
  };

  private readonly handleTimeUpdate = (): void => {
    this.emitTimeUpdate();
  };

  private readonly handleEnded = (): void => {
    this.emitPlaybackState();

    if (this.trackEndedListener) {
      this.trackEndedListener();
    }
  };

  private emitPlaybackState(): void {
    if (this.playbackStateListener) {
      this.playbackStateListener(this.isPlaying());
    }
  }

  private emitTimeUpdate(): void {
    if (this.timeUpdateListener) {
      this.timeUpdateListener(this.getCurrentTime(), this.getDuration());
    }
  }
}