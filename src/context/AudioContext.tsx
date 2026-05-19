"use client";

import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

interface Track {
  title: string;
  src: string;
}

const TRACKS: Track[] = [
  { title: "Audio personal", src: "/assets/audio_personal.ogg" },
  { title: "La nota mas linda", src: "/assets/lanotamaslinda.mp3" },
  { title: "Sentir vallenato", src: "/assets/sentir-vallenato.mp3" },
  { title: "Reencuentro", src: "/assets/reencuentro.mp3" },
  { title: "Video oficial", src: "/assets/video-oficial.mp3" },
];

interface AudioContextValue {
  tracks: Track[];
  currentTrackIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (index: number) => void;
  seek: (time: number) => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(TRACKS[currentTrackIndex].src);
    audio.preload = "metadata";

    audio.addEventListener("timeupdate", () => {
      setCurrentTime(audio.currentTime);
    });

    audio.addEventListener("durationchange", () => {
      setDuration(audio.duration);
    });

    audio.addEventListener("ended", () => {
      setCurrentTrackIndex((prev) => {
        const next = (prev + 1) % TRACKS.length;
        audio.src = TRACKS[next].src;
        audio.load();
        audio
          .play()
          .catch((e) => console.error("Audio error on auto-advance:", e));
        return next;
      });
    });

    audio.addEventListener("error", (e) => {
      console.error("Audio element error:", e);
      setIsPlaying(false);
    });

    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const loadTrack = useCallback((index: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.src = TRACKS[index].src;
    audio.load();
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch((e) => {
        console.error("Audio error on play():", e);
        setIsPlaying(false);
      });
  }, []);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((e) => {
          console.error("Audio error on togglePlay:", e);
          setIsPlaying(false);
        });
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const nextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => {
      const next = (prev + 1) % TRACKS.length;
      loadTrack(next);
      return next;
    });
  }, [loadTrack]);

  const prevTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => {
      const next = (prev - 1 + TRACKS.length) % TRACKS.length;
      loadTrack(next);
      return next;
    });
  }, [loadTrack]);

  const selectTrack = useCallback(
    (index: number) => {
      setCurrentTrackIndex(index);
      loadTrack(index);
    },
    [loadTrack]
  );

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  return (
    <AudioCtx.Provider
      value={{
        tracks: TRACKS,
        currentTrackIndex,
        isPlaying,
        currentTime,
        duration,
        play,
        pause,
        togglePlay,
        nextTrack,
        prevTrack,
        selectTrack,
        seek,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error("useAudio debe usarse dentro de AudioProvider");
  }
  return ctx;
}
