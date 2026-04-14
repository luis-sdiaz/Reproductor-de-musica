import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from 'react';
import styles from './styles/App.module.css';
import { demoTracks, type DemoTrack } from './data/demoTracks';

type InsertMode = 'start' | 'end' | 'position';
type MenuKey = 'home' | 'playlist' | 'album' | 'music';

const QUICK_AUDIO_OPTIONS = [
  { label: 'Audio local 1', value: '/audio/song-1.mp3' },
  { label: 'Audio local 2', value: '/audio/song-2.mp3' },
  { label: 'Audio local 3', value: '/audio/song-3.mp3' },
];

const MENU_ITEMS: Array<{
  key: MenuKey | 'add';
  label: string;
  icon: string;
}> = [
  { key: 'home', label: 'Inicio', icon: '⌂' },
  { key: 'playlist', label: 'Lista de reproducción', icon: '≋' },
  { key: 'album', label: 'Álbum', icon: '▣' },
  { key: 'music', label: 'Música', icon: '♪' },
  { key: 'add', label: 'Agregar vibra', icon: '+' },
];

const coverImageStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  objectPosition: 'center',
  display: 'block',
  borderRadius: 'inherit',
};

function formatTime(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '00:00';
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function generateTrackId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `track-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function getCardLabel(index: number): string {
  return ['Aura', 'Neón', 'Pulse', 'Glow', 'Wave', 'Flow'][index % 6];
}

function renderCoverContent(track: DemoTrack | null, fallback = '♪') {
  if (track?.coverUrl) {
    return <img src={track.coverUrl} alt={track.title} style={coverImageStyle} />;
  }

  return track ? track.title.charAt(0).toUpperCase() : fallback;
}

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tracksRef = useRef<DemoTrack[]>([]);
  const currentTrackIndexRef = useRef(-1);

  const [tracks, setTracks] = useState<DemoTrack[]>([]);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<MenuKey>('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem('music-theme') === 'dark' ? 'dark' : 'light';
  });

  const [isLoadingTracks, setIsLoadingTracks] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [isPlayerViewOpen, setIsPlayerViewOpen] = useState(false);
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);
  const [isAlbumOpen, setIsAlbumOpen] = useState(false);

  const [newTrackTitle, setNewTrackTitle] = useState('');
  const [newTrackArtist, setNewTrackArtist] = useState('');
  const [newTrackAudioUrl, setNewTrackAudioUrl] = useState('');
  const [insertMode, setInsertMode] = useState<InsertMode>('end');
  const [insertPosition, setInsertPosition] = useState('1');
  const [addTrackError, setAddTrackError] = useState<string | null>(null);

  const currentTrack = useMemo(
    () => tracks.find((track) => track.id === currentTrackId) ?? null,
    [tracks, currentTrackId]
  );

  const filteredTracks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return tracks;

    return tracks.filter(
      (track) =>
        track.title.toLowerCase().includes(query) ||
        track.artist.toLowerCase().includes(query)
    );
  }, [tracks, searchTerm]);

  const currentTrackIndex = useMemo(
    () => tracks.findIndex((track) => track.id === currentTrackId),
    [tracks, currentTrackId]
  );

  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  useEffect(() => {
    currentTrackIndexRef.current = currentTrackIndex;
  }, [currentTrackIndex]);

  useEffect(() => {
    window.localStorage.setItem('music-theme', theme);
  }, [theme]);

  const previousTrack =
    currentTrackIndex > 0 ? tracks[currentTrackIndex - 1] : null;

  const nextTrack =
    currentTrackIndex >= 0 && currentTrackIndex < tracks.length - 1
      ? tracks[currentTrackIndex + 1]
      : null;

  const featuredTracks = useMemo(() => filteredTracks.slice(0, 3), [filteredTracks]);
  const sessionTracks = useMemo(() => filteredTracks, [filteredTracks]);

  const insertModeLabel = useMemo(() => {
    if (insertMode === 'start') return 'La canción entrará al inicio de la playlist.';
    if (insertMode === 'end') return 'La canción entrará al final de la playlist.';
    return `La canción se insertará en la posición ${insertPosition || '1'}.`;
  }, [insertMode, insertPosition]);

  const dashboardCopy = useMemo(() => {
    switch (activeMenu) {
      case 'playlist':
        return {
          badge: 'PLAYLIST',
          title: 'Tu playlist en orden',
          description:
            'Administra tus pistas, navega por la lista y abre una ventana completa de reproducción.',
          sectionOne: 'Tu selección',
          sectionTwo: 'Lista en curso',
          rightTop: 'Sesión',
          rightBottom: 'Reproducción activa',
        };
      case 'album':
        return {
          badge: 'ÁLBUM',
          title: 'Una vista más visual',
          description:
            'Explora tus canciones en formato de colección con más aire, orden y presencia visual.',
          sectionOne: 'Colección',
          sectionTwo: 'Álbum abierto',
          rightTop: 'Sesión',
          rightBottom: 'Vista activa',
        };
      case 'music':
        return {
          badge: 'MODO MÚSICA',
          title: 'Tu música con más presencia',
          description:
            'El panel se centra en la canción actual con una experiencia más viva y directa.',
          sectionOne: 'Sonando ahora',
          sectionTwo: 'Ritmo actual',
          rightTop: 'Sesión',
          rightBottom: 'Vista activa',
        };
      default:
        return {
          badge: 'RECOMENDACIÓN',
          title: 'Reproductor de música',
          description:
            'Reproduce, organiza y abre el modo inmersivo desde una sola vista visual.',
          sectionOne: 'Para ti',
          sectionTwo: 'Viral y éxitos',
          rightTop: 'Sesión',
          rightBottom: 'Actualmente sonando',
        };
    }
  }, [activeMenu]);

  const showToast = (message: string): void => {
    setToastMessage(message);
  };

  const loadAudioTrack = useCallback(async (track: DemoTrack, autoPlay = false): Promise<void> => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    audio.src = track.audioUrl;
    audio.load();

    if (autoPlay) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error('No se pudo reproducir el audio:', error);
      }
    }
  }, []);

  const selectTrack = useCallback(
    async (track: DemoTrack, autoPlay = true, openPlayer = false): Promise<void> => {
      setCurrentTrackId(track.id);
      await loadAudioTrack(track, autoPlay);

      if (openPlayer) {
        setIsPlayerViewOpen(true);
      }
    },
    [loadAudioTrack]
  );

  const handleTogglePlayback = async (): Promise<void> => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error('No se pudo reproducir:', error);
      }
      return;
    }

    audio.pause();
    setIsPlaying(false);
  };

  const handleNextTrack = async (): Promise<void> => {
    if (!nextTrack) return;
    await selectTrack(nextTrack, true, false);
  };

  const handlePreviousTrack = async (): Promise<void> => {
    if (!previousTrack) return;
    await selectTrack(previousTrack, true, false);
  };

  const handleRemoveTrack = async (trackId: string): Promise<void> => {
    const index = tracks.findIndex((track) => track.id === trackId);
    if (index < 0) return;

    const removingCurrent = currentTrackId === trackId;
    const updatedTracks = tracks.filter((track) => track.id !== trackId);

    setTracks(updatedTracks);

    if (!removingCurrent) return;

    const audio = audioRef.current;
    if (audio) audio.pause();

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    const replacementTrack = updatedTracks[index] ?? updatedTracks[index - 1] ?? null;

    if (!replacementTrack) {
      setCurrentTrackId(null);
      setIsPlayerViewOpen(false);
      return;
    }

    setCurrentTrackId(replacementTrack.id);
    await loadAudioTrack(replacementTrack, false);
  };

  const handleOpenAddPanel = (): void => {
    setIsAddPanelOpen(true);
    setAddTrackError(null);
  };

  const handleCloseAddPanel = (): void => {
    setIsAddPanelOpen(false);
    setAddTrackError(null);
  };

  const handleOpenPlayerView = (): void => {
    if (!currentTrack) return;
    setIsPlayerViewOpen(true);
  };

  const handleClosePlayerView = (): void => {
    setIsPlayerViewOpen(false);
  };

  const handleQuickAudioFill = (audioUrl: string): void => {
    setNewTrackAudioUrl(audioUrl);
    setAddTrackError(null);
  };

  const handleSeek = (event: ChangeEvent<HTMLInputElement>): void => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextTime = Number(event.target.value);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleAddTrack = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    const title = newTrackTitle.trim();
    const artist = newTrackArtist.trim();
    const audioUrl = newTrackAudioUrl.trim();

    if (!title || !artist || !audioUrl) {
      setAddTrackError('Completa título, artista y URL del audio.');
      return;
    }

    const newTrack: DemoTrack = {
      id: generateTrackId(),
      title,
      artist,
      audioUrl,
      coverUrl: null,
    };

    const updatedTracks = [...tracks];

    if (insertMode === 'start') {
      updatedTracks.unshift(newTrack);
    } else if (insertMode === 'end') {
      updatedTracks.push(newTrack);
    } else {
      const parsedPosition = Number.parseInt(insertPosition, 10);

      if (Number.isNaN(parsedPosition) || parsedPosition < 1) {
        setAddTrackError('La posición debe ser un número mayor o igual a 1.');
        return;
      }

      const safeIndex = Math.min(parsedPosition - 1, updatedTracks.length);
      updatedTracks.splice(safeIndex, 0, newTrack);
    }

    const wasEmpty = tracks.length === 0;

    setTracks(updatedTracks);
    setNewTrackTitle('');
    setNewTrackArtist('');
    setNewTrackAudioUrl('');
    setInsertMode('end');
    setInsertPosition('1');
    setAddTrackError(null);
    setIsAddPanelOpen(false);
    showToast(`"${title}" se agregó a tu playlist.`);

    if (wasEmpty) {
      setCurrentTrackId(newTrack.id);
      await loadAudioTrack(newTrack, false);
    }
  };

  const handleMenuClick = (menu: MenuKey | 'add'): void => {
    setIsPlaylistOpen(false);
    setIsAlbumOpen(false);

    if (menu === 'add') {
      handleOpenAddPanel();
      return;
    }

    setActiveMenu(menu);

    if (menu === 'music' && currentTrack) {
      setIsPlayerViewOpen(true);
    }

    if (menu === 'playlist') {
      setIsPlaylistOpen(true);
    }

    if (menu === 'album') {
      setIsAlbumOpen(true);
    }
  };

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleLoadedMetadata = (): void => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handleTimeUpdate = (): void => {
      setCurrentTime(audio.currentTime);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handlePlay = (): void => setIsPlaying(true);
    const handlePause = (): void => setIsPlaying(false);

    const handleEnded = (): void => {
      const index = currentTrackIndexRef.current;
      const currentTracks = tracksRef.current;

      if (index >= 0 && index < currentTracks.length - 1) {
        const candidate = currentTracks[index + 1];
        void selectTrack(candidate, true, false);
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [selectTrack]);

  useEffect(() => {
    const loadTracks = async (): Promise<void> => {
      try {
        setIsLoadingTracks(true);
        setLoadError(null);

        const data: DemoTrack[] = demoTracks.map((track) => ({ ...track }));
        setTracks(data);

        if (data.length > 0) {
          setCurrentTrackId(data[0].id);
          await loadAudioTrack(data[0], false);
        }
      } catch (error) {
        console.error('Error cargando canciones locales:', error);
        setLoadError('No se pudieron cargar las canciones locales.');
      } finally {
        setIsLoadingTracks(false);
      }
    };

    void loadTracks();
  }, [loadAudioTrack]);

  useEffect(() => {
    if (!toastMessage) return;
    const timeoutId = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  const renderStatusCard = () => {
    if (isLoadingTracks) {
      return <div className={styles.emptyCard}>Cargando canciones...</div>;
    }

    if (loadError) {
      return <div className={styles.emptyCard}>{loadError}</div>;
    }

    return null;
  };

  const statusCard = renderStatusCard();

  return (
    <div
      className={`${styles.page} ${
        theme === 'dark' ? styles.themeDark : styles.themeLight
      }`}
    >
      <main className={styles.dashboardLayout}>
        <aside className={styles.sidebar}>
          <div className={styles.profileCard}>
            <div className={styles.profileTop}>
              <img
                src="/marshmello-2d.png"
                alt="Marshmello"
                className={styles.profileAvatar}
              />
            </div>

            <div className={styles.profileInfo}>
              <strong className={styles.profileName}>Vibraciones de Marshmello</strong>
              <span className={styles.profileRole}>Panel visual</span>
            </div>
          </div>

          <div className={styles.menuCard}>
            <h3 className={styles.menuTitle}>General</h3>

            <nav className={styles.menuList}>
              {MENU_ITEMS.map((item) => {
                const isActive = item.key !== 'add' && activeMenu === item.key;

                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`${styles.menuItem} ${isActive ? styles.menuItemActive : ''}`}
                    onClick={() => handleMenuClick(item.key)}
                  >
                    <span className={styles.menuIconBubble}>{item.icon}</span>
                    <span className={styles.menuText}>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <section className={styles.mainPanel}>
          <div className={styles.mainTopRow}>
            <div className={styles.brandText}>MÚSICA</div>

            <label className={styles.searchBar}>
              <span className={styles.searchIcon}>⌕</span>
              <input
                className={styles.searchInput}
                type="text"
                placeholder="Música de búsqueda"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>

            <div className={styles.topIcons}>
              <button
                type="button"
                title="Modo claro"
                aria-label="Activar modo claro"
                className={`${styles.topIconButton} ${
                  theme === 'light' ? styles.themeToggleActive : ''
                }`}
                onClick={() => setTheme('light')}
              >
                ☀
              </button>

              <button
                type="button"
                title="Modo oscuro"
                aria-label="Activar modo oscuro"
                className={`${styles.topIconButton} ${
                  theme === 'dark' ? styles.themeToggleActive : ''
                }`}
                onClick={() => setTheme('dark')}
              >
                ☾
              </button>
            </div>
          </div>

          <div className={styles.contentGrid}>
            <div className={styles.centerColumn}>
              <section className={styles.recommendationCard}>
                <div className={styles.recommendationText}>
                  <span className={styles.recommendationBadge}>{dashboardCopy.badge}</span>
                  <h1 className={styles.heroTitle}>{dashboardCopy.title}</h1>
                  <p className={styles.heroDescription}>{dashboardCopy.description}</p>

                  <div className={styles.heroActions}>
                    <button
                      type="button"
                      className={styles.primaryButton}
                      onClick={handleOpenAddPanel}
                    >
                      Agregar vibra
                    </button>

                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={handleOpenPlayerView}
                      disabled={!currentTrack}
                    >
                      Abrir reproductor
                    </button>
                  </div>
                </div>

                <div className={styles.heroImageWrap}>
                  <img
                    src="/marshmello-2d.png"
                    alt="Marshmello"
                    className={styles.heroImage}
                  />
                </div>
              </section>

              <section className={styles.blockSection}>
                <div className={styles.blockHeader}>
                  <h2>{dashboardCopy.sectionOne}</h2>
                  <span>Ver más</span>
                </div>

                {statusCard ?? (
                  <div className={styles.mixGrid}>
                    {featuredTracks.map((track, index) => (
                      <button
                        key={track.id}
                        type="button"
                        className={styles.mixCard}
                        onClick={() => {
                          void selectTrack(track, true, true);
                        }}
                      >
                        <div className={styles.mixCover}>
                          {renderCoverContent(track)}
                        </div>

                        <div className={styles.mixMeta}>
                          <strong>{`#Mix ${index + 1}`}</strong>
                          <span>{track.title}</span>
                        </div>
                      </button>
                    ))}

                    {featuredTracks.length === 0 && (
                      <div className={styles.emptyCard}>No hay canciones.</div>
                    )}
                  </div>
                )}
              </section>

              <section className={styles.blockSection}>
                <div className={styles.blockHeader}>
                  <h2>{dashboardCopy.sectionTwo}</h2>
                  <span>Ver más</span>
                </div>

                {statusCard ?? (
                  <div className={styles.hitsList}>
                    {sessionTracks.map((track, index) => (
                      <button
                        key={`${track.id}-hit`}
                        type="button"
                        className={styles.hitRow}
                        onClick={() => {
                          void selectTrack(track, true, true);
                        }}
                        onDoubleClick={() => {
                          void handleRemoveTrack(track.id);
                        }}
                        title="Doble clic para eliminar"
                      >
                        <span className={styles.hitIndex}>
                          {String(index + 1).padStart(2, '0')}
                        </span>

                        <div className={styles.hitMeta}>
                          <strong>{track.title}</strong>
                          <span>{track.artist}</span>
                        </div>

                        <span className={styles.hitPlay}>▶</span>
                      </button>
                    ))}

                    {sessionTracks.length === 0 && (
                      <div className={styles.emptyCard}>No hay pistas.</div>
                    )}
                  </div>
                )}
              </section>
            </div>

            <aside className={styles.rightColumn}>
              <section className={`${styles.sideCard} ${styles.sessionCard}`}>
                <h3>{dashboardCopy.rightTop}</h3>

                {statusCard ?? (
                  <div className={styles.recentList}>
                    {sessionTracks.map((track) => (
                      <button
                        key={`recent-${track.id}`}
                        type="button"
                        className={styles.recentItem}
                        onClick={() => {
                          void selectTrack(track, true, true);
                        }}
                      >
                        <div className={styles.recentThumb}>
                          {renderCoverContent(track)}
                        </div>

                        <div className={styles.recentMeta}>
                          <strong>{track.title}</strong>
                          <span>{track.artist}</span>
                        </div>
                      </button>
                    ))}

                    {sessionTracks.length === 0 && (
                      <div className={styles.emptyCard}>No hay resultados.</div>
                    )}
                  </div>
                )}
              </section>

              <section className={styles.sideCard}>
                <h3>{dashboardCopy.rightBottom}</h3>

                <div className={styles.nowPlayingCard}>
                  <div className={styles.nowPlayingCover}>
                    {renderCoverContent(currentTrack)}
                  </div>

                  <strong className={styles.nowPlayingTitle}>
                    {currentTrack ? currentTrack.title : 'Sin selección'}
                  </strong>

                  <span className={styles.nowPlayingArtist}>
                    {currentTrack ? currentTrack.artist : 'Selecciona una canción'}
                  </span>

                  <div className={styles.equalizerMini}>
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>

                <div className={styles.playerBarMini}>
                  <button type="button" onClick={() => void handlePreviousTrack()}>
                    ‹
                  </button>
                  <button
                    type="button"
                    className={styles.playerMainAction}
                    onClick={() => void handleTogglePlayback()}
                  >
                    {isPlaying ? '❚❚' : '▶'}
                  </button>
                  <button type="button" onClick={() => void handleNextTrack()}>
                    ›
                  </button>
                </div>
              </section>
            </aside>
          </div>

          <section className={styles.bottomPlayer}>
            <div className={styles.bottomTrack}>
              <div className={styles.bottomTrackBadge}>
                {renderCoverContent(currentTrack)}
              </div>

              <div className={styles.bottomTrackMeta}>
                <strong>{currentTrack ? currentTrack.title : 'Sin selección'}</strong>
                <span>{currentTrack ? currentTrack.artist : 'Selecciona una pista'}</span>
              </div>
            </div>

            <div className={styles.bottomControls}>
              <button
                type="button"
                className={styles.bottomControl}
                onClick={() => void handlePreviousTrack()}
              >
                ‹
              </button>

              <button
                type="button"
                className={`${styles.bottomControl} ${styles.bottomControlPrimary}`}
                onClick={() => void handleTogglePlayback()}
              >
                {isPlaying ? '❚❚' : '▶'}
              </button>

              <button
                type="button"
                className={styles.bottomControl}
                onClick={() => void handleNextTrack()}
              >
                ›
              </button>
            </div>

            <div className={styles.bottomProgress}>
              <span>{formatTime(currentTime)}</span>

              <input
                className={styles.progressBar}
                type="range"
                min={0}
                max={duration > 0 ? duration : 0}
                step={1}
                value={Math.min(currentTime, duration || 0)}
                onChange={handleSeek}
              />

              <span>{formatTime(duration)}</span>
            </div>
          </section>
        </section>

        {toastMessage && <div className={styles.toast}>{toastMessage}</div>}
      </main>

      {isAddPanelOpen && (
        <div className={styles.modalScrim} onClick={handleCloseAddPanel}>
          <section className={styles.modalPanel} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <span className={styles.modalEyebrow}>Panel creativo</span>
                <h2 className={styles.modalTitle}>Agrega una nueva vibra</h2>
                <p className={styles.modalSubtitle}>
                  Inserta canciones al inicio, al final o en una posición exacta.
                </p>
              </div>

              <button type="button" className={styles.closeButton} onClick={handleCloseAddPanel}>
                ✕
              </button>
            </div>

            <form
              className={styles.addTrackForm}
              onSubmit={(event) => void handleAddTrack(event)}
            >
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="track-title">
                  Título
                </label>
                <input
                  id="track-title"
                  className={styles.textInput}
                  type="text"
                  value={newTrackTitle}
                  onChange={(event) => setNewTrackTitle(event.target.value)}
                  placeholder="Ejemplo: Mi nueva canción"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="track-artist">
                  Artista
                </label>
                <input
                  id="track-artist"
                  className={styles.textInput}
                  type="text"
                  value={newTrackArtist}
                  onChange={(event) => setNewTrackArtist(event.target.value)}
                  placeholder="Ejemplo: Artista Demo"
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="track-audio-url">
                  URL del audio
                </label>
                <input
                  id="track-audio-url"
                  className={styles.textInput}
                  type="text"
                  value={newTrackAudioUrl}
                  onChange={(event) => setNewTrackAudioUrl(event.target.value)}
                  placeholder="Ejemplo: /audio/song-1.mp3"
                />
                <span className={styles.helperText}>
                  Usa una ruta local como /audio/song-1.mp3 o una URL completa.
                </span>
              </div>

              <div className={styles.quickFillRow}>
                {QUICK_AUDIO_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={styles.quickFillButton}
                    onClick={() => handleQuickAudioFill(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="insert-mode">
                  Modo de inserción
                </label>
                <select
                  id="insert-mode"
                  className={styles.selectInput}
                  value={insertMode}
                  onChange={(event) => setInsertMode(event.target.value as InsertMode)}
                >
                  <option value="start">Al inicio</option>
                  <option value="end">Al final</option>
                  <option value="position">En una posición específica</option>
                </select>
              </div>

              <div className={styles.insertHint}>{insertModeLabel}</div>

              {insertMode === 'position' && (
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel} htmlFor="insert-position">
                    Posición
                  </label>
                  <input
                    id="insert-position"
                    className={styles.textInput}
                    type="number"
                    min={1}
                    value={insertPosition}
                    onChange={(event) => setInsertPosition(event.target.value)}
                    placeholder="1"
                  />
                </div>
              )}

              {addTrackError && <p className={styles.errorText}>{addTrackError}</p>}

              <button type="submit" className={styles.submitButton}>
                Agregar a la playlist
              </button>
            </form>
          </section>
        </div>
      )}

      {isPlaylistOpen && (
        <div className={styles.modalScrim} onClick={() => setIsPlaylistOpen(false)}>
          <section className={styles.modalPanelWide} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <span className={styles.modalEyebrow}>Ventana</span>
                <h2 className={styles.modalTitle}>Lista de reproducción</h2>
                <p className={styles.modalSubtitle}>
                  Una vista más limpia para gestionar tu playlist.
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setIsPlaylistOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalStatsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Pistas visibles</span>
                <strong className={styles.statValue}>{sessionTracks.length}</strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Sonando</span>
                <strong className={styles.statValue}>
                  {currentTrack ? currentTrack.title : 'Sin selección'}
                </strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Filtro actual</span>
                <strong className={styles.statValue}>
                  {searchTerm.trim() ? searchTerm : 'Todos'}
                </strong>
              </div>
            </div>

            <div className={styles.playlistList}>
              {sessionTracks.map((track, index) => {
                const isActive = currentTrack?.id === track.id;

                return (
                  <div
                    key={track.id}
                    className={`${styles.playlistRow} ${isActive ? styles.playlistRowActive : ''}`}
                  >
                    <span className={styles.hitIndex}>
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div className={styles.playlistCover}>
                      {renderCoverContent(track)}
                    </div>

                    <div className={styles.playlistInfo}>
                      <strong>{track.title}</strong>
                      <span>{track.artist}</span>
                    </div>

                    <div className={styles.playlistBadges}>
                      <span className={styles.playlistBadge}>
                        {isActive ? 'Actual' : getCardLabel(index)}
                      </span>
                    </div>

                    <div className={styles.playlistActions}>
                      <button
                        type="button"
                        className={styles.playInlineButton}
                        onClick={() => {
                          void selectTrack(track, true, false);
                        }}
                      >
                        Reproducir
                      </button>

                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => {
                          void handleRemoveTrack(track.id);
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}

              {sessionTracks.length === 0 && (
                <div className={styles.emptyCard}>No hay canciones en la playlist.</div>
              )}
            </div>
          </section>
        </div>
      )}

      {isAlbumOpen && (
        <div className={styles.modalScrim} onClick={() => setIsAlbumOpen(false)}>
          <section className={styles.modalPanelWide} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <span className={styles.modalEyebrow}>Ventana</span>
                <h2 className={styles.modalTitle}>Álbum visual</h2>
                <p className={styles.modalSubtitle}>
                  Explora tus canciones en una colección más limpia y moderna.
                </p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setIsAlbumOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className={styles.albumGrid}>
              {sessionTracks.map((track, index) => (
                <button
                  key={track.id}
                  type="button"
                  className={styles.albumCard}
                  onClick={() => {
                    void selectTrack(track, true, true);
                  }}
                >
                  <div className={styles.albumCover}>
                    {renderCoverContent(track)}
                  </div>

                  <div className={styles.albumMeta}>
                    <strong>{track.title}</strong>
                    <span>{track.artist}</span>
                  </div>

                  <div className={styles.albumActionBar}>
                    <span className={styles.playlistBadge}>{getCardLabel(index)}</span>
                    <span className={styles.albumOpenButton}>Abrir</span>
                  </div>
                </button>
              ))}

              {sessionTracks.length === 0 && (
                <div className={styles.emptyCard}>No hay canciones para mostrar.</div>
              )}
            </div>
          </section>
        </div>
      )}

      {isPlayerViewOpen && currentTrack && (
        <div
          className={`${styles.modalScrim} ${styles.playerScrim}`}
          onClick={handleClosePlayerView}
        >
          <section className={styles.playerView} onClick={(event) => event.stopPropagation()}>
            <div className={styles.playerTopBar}>
              <span className={styles.playerTopBadge}>Modo inmersivo</span>

              <button
                type="button"
                className={styles.closeButton}
                onClick={handleClosePlayerView}
              >
                ✕
              </button>
            </div>

            <div className={styles.immersiveGrid}>
              <div className={styles.immersiveLeft}>
                <div className={styles.immersiveArtwork}>
                  {currentTrack.coverUrl ? (
                    <img
                      src={currentTrack.coverUrl}
                      alt={currentTrack.title}
                      style={coverImageStyle}
                    />
                  ) : (
                    <span className={styles.immersiveInitial}>
                      {currentTrack.title.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className={styles.immersiveMeta}>
                  <span className={styles.immersiveLabel}>Reproduciendo ahora</span>
                  <h2 className={styles.immersiveTitle}>{currentTrack.title}</h2>
                  <p className={styles.immersiveArtist}>{currentTrack.artist}</p>

                  <div className={styles.immersiveBadges}>
                    <span className={styles.immersiveBadge}>Audio real</span>
                    <span className={styles.immersiveBadge}>Lista doble</span>
                    <span className={styles.immersiveBadge}>Modo claro</span>
                  </div>
                </div>
              </div>

              <aside className={styles.immersiveRight}>
                <div className={styles.sidePlayerCard}>
                  <span className={styles.sidePlayerLabel}>Ahora sonando</span>
                  <strong className={styles.sidePlayerTitle}>{currentTrack.title}</strong>
                  <span className={styles.sidePlayerArtist}>{currentTrack.artist}</span>

                  <div className={styles.sideBars}>
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </aside>
            </div>

            <div className={styles.nodeStrip}>
              <div className={styles.nodeCard}>
                <span className={styles.nodeLabel}>Anterior</span>
                <strong className={styles.nodeSong}>
                  {previousTrack ? previousTrack.title : 'No disponible'}
                </strong>
                <span className={styles.nodeArtist}>
                  {previousTrack ? previousTrack.artist : 'Extremo izquierdo'}
                </span>
              </div>

              <div className={`${styles.nodeCard} ${styles.currentNodeCard}`}>
                <span className={styles.nodeLabel}>Actual</span>
                <strong className={styles.nodeSong}>{currentTrack.title}</strong>
                <span className={styles.nodeArtist}>{currentTrack.artist}</span>
              </div>

              <div className={styles.nodeCard}>
                <span className={styles.nodeLabel}>Siguiente</span>
                <strong className={styles.nodeSong}>
                  {nextTrack ? nextTrack.title : 'No disponible'}
                </strong>
                <span className={styles.nodeArtist}>
                  {nextTrack ? nextTrack.artist : 'Extremo derecho'}
                </span>
              </div>
            </div>

            <div className={styles.waveBlock} />

            <div className={styles.immersiveProgressHeader}>
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            <input
              className={styles.progressBar}
              type="range"
              min={0}
              max={duration > 0 ? duration : 0}
              step={1}
              value={Math.min(currentTime, duration || 0)}
              onChange={handleSeek}
            />

            <div className={styles.immersiveControls}>
              <button
                type="button"
                className={styles.secondaryAction}
                onClick={() => void handlePreviousTrack()}
              >
                Anterior
              </button>

              <button
                type="button"
                className={styles.primaryAction}
                onClick={() => void handleTogglePlayback()}
              >
                {isPlaying ? 'Pausar' : 'Reproducir'}
              </button>

              <button
                type="button"
                className={styles.secondaryAction}
                onClick={() => void handleNextTrack()}
              >
                Siguiente
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}