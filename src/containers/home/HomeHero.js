import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button, IconButton, Typography } from "@material-ui/core";
import { fade, makeStyles } from "@material-ui/core/styles";
import PlayArrowRoundedIcon from "@material-ui/icons/PlayArrowRounded";
import PauseRoundedIcon from "@material-ui/icons/PauseRounded";
import HistoryRoundedIcon from "@material-ui/icons/HistoryRounded";
import FavoriteRoundedIcon from "@material-ui/icons/FavoriteRounded";
import QueueMusicRoundedIcon from "@material-ui/icons/QueueMusicRounded";
import ChevronLeftRoundedIcon from "@material-ui/icons/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@material-ui/icons/ChevronRightRounded";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { changeURL } from "../../store/slices/playerSlice";
import { changeSubCatsVisible } from "../../store/slices/favoriteSlice";
import { featuredLectures } from "../../data/featured-lectures";

// How long each featured lecture stays up before the line fills and moves on.
export const SLIDE_DURATION_MS = 8000;

const useStyles = makeStyles((theme) => ({
  root: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 20,
    marginTop: theme.spacing(3),
    minHeight: 380,
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
    // Shown while the photo loads, or if it cannot load.
    background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, #0f2027 55%, #141e30 100%)`,
    boxShadow: `0 14px 34px ${fade(theme.palette.primary.dark, 0.35)}`,
    [theme.breakpoints.down("xs")]: {
      marginTop: theme.spacing(2),
      borderRadius: 16,
      minHeight: 400,
    },
  },
  slide: {
    position: "absolute",
    inset: 0,
    backgroundSize: "cover",
    backgroundPosition: "center",
    opacity: 0,
    transform: "scale(1.06)",
    transition: "opacity 900ms ease, transform 9s ease-out",
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
      transform: "none",
    },
  },
  slideActive: {
    opacity: 1,
    transform: "scale(1)",
  },
  shade: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    background: [
      `linear-gradient(0deg, rgba(5, 12, 18, 0.92) 0%, rgba(5, 12, 18, 0.55) 45%, rgba(5, 12, 18, 0.15) 100%)`,
      `linear-gradient(90deg, ${fade(theme.palette.primary.dark, 0.55)} 0%, transparent 70%)`,
    ].join(", "),
  },
  content: {
    position: "relative",
    zIndex: 1,
    padding: theme.spacing(4, 5, 2.5, 5),
    [theme.breakpoints.down("xs")]: {
      padding: theme.spacing(2.5, 2.5, 2, 2.5),
    },
  },
  topRow: {
    position: "absolute",
    zIndex: 1,
    top: theme.spacing(2.5),
    left: theme.spacing(5),
    right: theme.spacing(3),
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing(1),
    [theme.breakpoints.down("xs")]: {
      top: theme.spacing(2),
      left: theme.spacing(2.5),
      right: theme.spacing(1.5),
    },
  },
  greeting: {
    fontSize: 14,
    fontWeight: 600,
    textShadow: "0 1px 6px rgba(0,0,0,0.5)",
  },
  arabic: {
    marginLeft: theme.spacing(1),
    fontWeight: 400,
    opacity: 0.85,
    fontFamily: "'Amiri', 'Scheherazade', 'Traditional Arabic', serif",
  },
  arrows: {
    display: "flex",
    gap: theme.spacing(0.5),
  },
  arrow: {
    color: "#fff",
    backgroundColor: "rgba(0,0,0,0.28)",
    backdropFilter: "blur(4px)",
    padding: 6,
    "&:hover": {
      backgroundColor: "rgba(0,0,0,0.45)",
    },
  },
  overline: {
    display: "inline-block",
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    padding: theme.spacing(0.5, 1.25),
    borderRadius: 999,
    background: fade("#fff", 0.16),
    backdropFilter: "blur(4px)",
    marginBottom: theme.spacing(1.25),
  },
  title: {
    fontWeight: 800,
    letterSpacing: "-0.02em",
    lineHeight: 1.1,
    fontSize: "2.5rem",
    textShadow: "0 2px 14px rgba(0,0,0,0.45)",
    [theme.breakpoints.down("xs")]: {
      fontSize: "1.75rem",
    },
  },
  series: {
    marginTop: theme.spacing(0.75),
    opacity: 0.85,
    fontSize: 15,
    [theme.breakpoints.down("xs")]: {
      fontSize: 13,
    },
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: theme.spacing(1.25),
    marginTop: theme.spacing(2.5),
    [theme.breakpoints.down("xs")]: {
      gap: theme.spacing(1),
      marginTop: theme.spacing(2),
    },
  },
  playAction: {
    borderRadius: 999,
    textTransform: "none",
    fontWeight: 700,
    padding: theme.spacing(1, 2.75),
    color: theme.palette.primary.dark,
    backgroundColor: "#fff",
    boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
    "&:hover": {
      backgroundColor: fade("#fff", 0.9),
    },
    [theme.breakpoints.down("xs")]: {
      padding: theme.spacing(0.75, 2),
    },
  },
  secondaryAction: {
    borderRadius: 999,
    textTransform: "none",
    fontWeight: 600,
    padding: theme.spacing(0.75, 1.75),
    maxWidth: "100%",
    color: "#fff",
    borderColor: fade("#fff", 0.45),
    backgroundColor: "rgba(0,0,0,0.18)",
    backdropFilter: "blur(4px)",
    "&:hover": {
      borderColor: "#fff",
      backgroundColor: "rgba(0,0,0,0.32)",
    },
    [theme.breakpoints.down("xs")]: {
      fontSize: 13,
      padding: theme.spacing(0.5, 1.25),
    },
  },
  ellipsis: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  progress: {
    display: "flex",
    gap: 6,
    marginTop: theme.spacing(3),
    [theme.breakpoints.down("xs")]: {
      marginTop: theme.spacing(2.5),
    },
  },
  segment: {
    flex: 1,
    border: 0,
    padding: theme.spacing(1, 0),
    margin: 0,
    background: "transparent",
    cursor: "pointer",
    "&:focus-visible": {
      outline: `2px solid ${fade("#fff", 0.8)}`,
      outlineOffset: 2,
      borderRadius: 4,
    },
  },
  track: {
    display: "block",
    position: "relative",
    height: 4,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: fade("#fff", 0.3),
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 0,
    borderRadius: 999,
    backgroundColor: "#fff",
  },
  fillDone: {
    width: "100%",
  },
  fillTimed: {
    animationName: "$fillUp",
    animationTimingFunction: "linear",
    animationFillMode: "forwards",
  },
  fillAudio: {
    backgroundColor: theme.palette.primary.light,
    transition: "width 250ms linear",
  },
  "@keyframes fillUp": {
    from: { width: "0%" },
    to: { width: "100%" },
  },
}));

const getAudioElement = () => document.getElementsByTagName("audio")[0];

export default function HomeHero({ slides = featuredLectures, duration = SLIDE_DURATION_MS }) {
  const classes = useStyles();
  const dispatch = useDispatch();
  const history = useHistory();
  const { recentlyPlayed, id: currentId, playing } = useSelector((state) => state.player);
  const { favorite } = useSelector((state) => state.favorite);

  const [index, setIndex] = useState(0);
  // Bumped on every slide change so the fill animation restarts from zero.
  const [cycle, setCycle] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(typeof document !== "undefined" && document.visibilityState === "hidden");
  const [audioProgress, setAudioProgress] = useState(0);
  const touchStartX = useRef(null);

  const count = slides.length;
  const active = slides[index] || slides[0];
  const isActiveLoaded = Boolean(active) && String(active.id) === String(currentId);
  const isActivePlaying = isActiveLoaded && playing;

  const lastPlayed = recentlyPlayed && recentlyPlayed.length > 0 ? recentlyPlayed[recentlyPlayed.length - 1] : null;
  const isLastLoaded = Boolean(lastPlayed) && String(lastPlayed.id) === String(currentId);
  // "Continue" is only useful when the last lecture is not the one on screen.
  const showContinue = Boolean(lastPlayed) && (!active || String(lastPlayed.id) !== String(active.id));

  const goToSlide = useCallback(
    (next) => {
      if (!count) return;
      setIndex(((next % count) + count) % count);
      setCycle((c) => c + 1);
    },
    [count]
  );
  const nextSlide = useCallback(() => goToSlide(index + 1), [goToSlide, index]);
  const prevSlide = useCallback(() => goToSlide(index - 1), [goToSlide, index]);

  // Pause the slideshow while the tab is in the background.
  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // While the slide's own lecture plays, its line follows the audio instead of the timer.
  useEffect(() => {
    if (!isActivePlaying) {
      setAudioProgress(0);
      return undefined;
    }
    const audio = getAudioElement();
    if (!audio) return undefined;
    const update = () => {
      const pct = audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0;
      setAudioProgress(Math.min(100, Math.max(0, pct)));
    };
    update();
    audio.addEventListener("timeupdate", update);
    return () => audio.removeEventListener("timeupdate", update);
  }, [isActivePlaying, currentId]);

  const timerPaused = hovered || focused || hidden;

  const playLecture = (lecture, position) => {
    if (!lecture) return;
    if (String(lecture.id) === String(currentId)) {
      // Already loaded in the player: resume or pause it, like the list items do.
      const audio = getAudioElement();
      if (audio) {
        if (audio.paused) audio.play();
        else audio.pause();
        return;
      }
    }
    dispatch(
      changeURL({
        name: lecture.name,
        link: lecture.link,
        id: lecture.id,
        image: lecture.image,
        categoryId: lecture.categoryId,
        currentPlayingPosition: position,
      })
    );
  };

  const goTo = (path) => {
    dispatch(changeSubCatsVisible({ subCatsVisible: false }));
    history.push(path);
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches && e.touches[0] ? e.touches[0].clientX : null;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) nextSlide();
    else prevSlide();
  };

  if (!active) return null;

  return (
    <section
      className={classes.root}
      aria-roledescription="carousel"
      aria-label="Featured lectures"
      data-testid="home-hero"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(e) => {
        // Hold the slideshow for keyboard users; a mouse click should not stop it.
        let keyboard = false;
        try {
          keyboard = e.target.matches(":focus-visible");
        } catch (err) {
          keyboard = false;
        }
        if (keyboard) setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={`${classes.slide} ${i === index ? classes.slideActive : ""}`}
          style={slide.background ? { backgroundImage: `url(${slide.background})` } : undefined}
          aria-hidden="true"
        />
      ))}
      <div className={classes.shade} />

      <div className={classes.topRow}>
        <span className={classes.greeting}>
          Assalamu Alaikum
          <span className={classes.arabic} lang="ar" dir="rtl">
            السلام عليكم
          </span>
        </span>
        {count > 1 && (
          <div className={classes.arrows}>
            <IconButton className={classes.arrow} size="small" aria-label="Previous lecture" onClick={prevSlide}>
              <ChevronLeftRoundedIcon />
            </IconButton>
            <IconButton className={classes.arrow} size="small" aria-label="Next lecture" onClick={nextSlide}>
              <ChevronRightRoundedIcon />
            </IconButton>
          </div>
        )}
      </div>

      <div className={classes.content}>
        <div aria-live={timerPaused ? "polite" : "off"}>
          <span className={classes.overline}>
            Featured lecture · {index + 1} / {count}
          </span>
          <Typography component="h1" className={classes.title}>
            {active.name}
          </Typography>
          {active.series && <Typography className={classes.series}>{active.series}</Typography>}
        </div>

        <div className={classes.actions}>
          <Button
            variant="contained"
            className={classes.playAction}
            startIcon={isActivePlaying ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
            onClick={() => playLecture(active, "home")}
          >
            {isActivePlaying ? "Pause" : isActiveLoaded ? "Resume" : "Play lecture"}
          </Button>
          {showContinue && (
            <Button
              variant="outlined"
              className={classes.secondaryAction}
              startIcon={isLastLoaded && playing ? <PauseRoundedIcon /> : <HistoryRoundedIcon />}
              onClick={() => playLecture(lastPlayed, "recentlyPlayed")}
              title={lastPlayed.name}
            >
              <span className={classes.ellipsis}>
                {isLastLoaded && playing ? "Now playing" : "Continue"}: {lastPlayed.name}
              </span>
            </Button>
          )}
          <Button
            variant="outlined"
            className={classes.secondaryAction}
            startIcon={<FavoriteRoundedIcon />}
            onClick={() => goTo("/favorites")}
          >
            Favorites{favorite && favorite.length > 0 ? ` (${favorite.length})` : ""}
          </Button>
          <Button
            variant="outlined"
            className={classes.secondaryAction}
            startIcon={<QueueMusicRoundedIcon />}
            onClick={() => goTo("/playlist")}
          >
            Playlists
          </Button>
        </div>

        {count > 1 && (
          <div className={classes.progress} role="tablist" aria-label="Choose a featured lecture">
            {slides.map((slide, i) => {
              const isActive = i === index;
              let fillClass = classes.fill;
              let fillStyle;
              if (i < index) {
                fillClass += ` ${classes.fillDone}`;
              } else if (isActive && isActivePlaying) {
                fillClass += ` ${classes.fillAudio}`;
                fillStyle = { width: `${audioProgress}%` };
              } else if (isActive) {
                fillClass += ` ${classes.fillTimed}`;
                fillStyle = {
                  animationDuration: `${duration}ms`,
                  animationPlayState: timerPaused ? "paused" : "running",
                };
              }
              return (
                <button
                  type="button"
                  key={slide.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Lecture ${i + 1}: ${slide.name}`}
                  className={classes.segment}
                  onClick={() => goToSlide(i)}
                >
                  <span className={classes.track}>
                    <span
                      key={isActive ? `fill-${cycle}` : "fill"}
                      className={fillClass}
                      style={fillStyle}
                      data-testid={isActive ? "hero-progress-active" : undefined}
                      onAnimationEnd={isActive && !isActivePlaying ? nextSlide : undefined}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

    </section>
  );
}
