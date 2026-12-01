import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Music, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useTreasureHunt } from "@/components/TreasureHuntContext";
import { useUiStyle } from "@/components/UiStyleProvider";

interface BackgroundMusicProps {
  src: string;
  title?: string;
}

const BackgroundMusic = ({ src, title = "BGM" }: BackgroundMusicProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { registerMusicTap } = useTreasureHunt();
  const { uiStyle } = useUiStyle();
  const isBrutal = uiStyle === "neobrutalist";
  const isMinimal = uiStyle === "minimal";

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="fixed bottom-2.5 right-2.5 sm:bottom-5 sm:right-5 z-50 music-controls no-print max-w-[calc(100vw-1.5rem)]">
        <div
          className={`bg-card/95 backdrop-blur-sm text-foreground px-1.5 py-1 sm:px-2 sm:py-1.5 shadow-brutal flex items-center gap-1 sm:gap-1.5 ${
            isBrutal
              ? "border-2 border-border"
              : isMinimal
                ? "border border-border rounded-lg"
                : "border border-border"
          }`}
        >
          <button
            type="button"
            onClick={togglePlay}
            className={`p-1.5 transition-colors ${
              isBrutal
                ? "bg-primary text-primary-foreground border border-border"
                : isMinimal
                  ? "rounded-md bg-primary text-primary-foreground hover:opacity-90"
                  : "bg-primary/15 text-primary border border-primary/50 hover:bg-primary hover:text-primary-foreground"
            }`}
            aria-label={isPlaying ? "Pause music" : "Play music"}
            title={isPlaying ? "Pause music" : "Play music"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {expanded && (
            <>
              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 bg-background text-foreground border border-border hover:border-primary hover:text-primary transition-colors"
                aria-label={isMuted ? "Unmute" : "Mute"}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <div className="flex items-end gap-0.5 h-4 px-1" aria-hidden="true">
                <span
                  className={`w-1 bg-primary origin-bottom ${
                    isPlaying && !isMuted ? "h-4 animate-eq" : "h-1.5"
                  }`}
                />
                <span
                  className={`w-1 bg-primary origin-bottom ${
                    isPlaying && !isMuted ? "h-4 animate-eq [animation-delay:0.2s]" : "h-2.5"
                  }`}
                />
                <span
                  className={`w-1 bg-primary origin-bottom ${
                    isPlaying && !isMuted ? "h-4 animate-eq [animation-delay:0.4s]" : "h-1.5"
                  }`}
                />
              </div>

              <span className="hidden sm:inline font-mono text-[11px] font-bold uppercase tracking-wider pr-1 text-primary">
                {isPlaying ? "AUDIO:ON" : title}
              </span>
            </>
          )}

          {!expanded && (
            <button
              type="button"
              onClick={registerMusicTap}
              className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase px-1 cursor-default text-muted-foreground hover:text-primary"
            >
              <Music className="w-3.5 h-3.5 text-primary" />
              {isPlaying ? "ON" : "BGM"}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              registerMusicTap();
              setExpanded((v) => !v);
            }}
            className="p-1 bg-background text-foreground border border-border hover:border-primary hover:text-primary transition-colors"
            aria-label={expanded ? "Collapse music player" : "Expand music player"}
            title={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </>
  );
};

export default BackgroundMusic;
