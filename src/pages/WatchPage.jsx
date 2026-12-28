import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FaHeart, 
  FaRegHeart, 
  FaShare, 
  FaClock, 
  FaCheckCircle, 
  FaThumbsUp, 
  FaSortAmountDown,
  FaPlay,
  FaPause,
  FaLock,
  FaUnlock,
  FaMoon,
  FaStickyNote,
  FaFilePdf,
  FaTrash,
  FaStepBackward,
  FaStepForward,
  FaCog,
  FaExpand,
  FaCompress,
  FaRedo
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';
import { exportNotesToPdf } from '../utils/exportNotesPdf';
import { MdPictureInPictureAlt, MdSpeed } from 'react-icons/md';

function timeStringToSeconds(str) {
  if (!str) return 0;
  const parts = str.trim().split(':').map(Number);
  if (parts.some(isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function formatRemainingSeconds(sec) {
  if (sec === null || sec === undefined) return '';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function WatchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    videos, 
    likedVideoIds, 
    watchLaterIds, 
    subscribedChannels, 
    comments, 
    toggleLike, 
    toggleWatchLater, 
    toggleSubscribe, 
    addToHistory, 
    addComment,
    isAutoplayEnabled,
    toggleAutoplay,
    videoProgress,
    saveVideoProgress,
    currentUser,
    setMiniPlayerVideo,
    setIsMiniPlayerActive,
    setMiniPlayerTime 
  } = useApp();

  // Find active video by slug or id from route params
  const currentVideo = videos.find((v) => v.slug === id || v.id === id) || videos[0];

  // Saved resume playback time
  const savedProgress = videoProgress?.[currentVideo.id];
  const resumeTime = (savedProgress && savedProgress.currentTime > 4 && savedProgress.currentTime < savedProgress.duration - 6)
    ? savedProgress.currentTime
    : null;

  // Comment input state & ref
  const [commentText, setCommentText] = useState('');
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'top'
  const commentInputRef = useRef(null);

  // 1. YouTube-style Screen Lock State (Fullscreen + Corner Unlock Transition)
  const [isScreenLocked, setIsScreenLocked] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [showUnlockPulse, setShowUnlockPulse] = useState(false);
  const playerWrapperRef = useRef(null);
  const playerContainerRef = useRef(null);
  const playerRef = useRef(null);
  const isPlayerReadyRef = useRef(false);
  const [seekToast, setSeekToast] = useState(null);
  const seekToastTimeoutRef = useRef(null);

  // 1.05 2x Playback Speed on Spacebar Hold (Desktop) & Touch-Hold (Mobile)
  const [is2xActive, setIs2xActive] = useState(false);
  const spaceHoldTimerRef = useRef(null);
  const isSpaceHeldRef = useRef(false);
  const touchHoldTimerRef = useRef(null);
  const isTouch2xHeldRef = useRef(false);
  const touchStartPosRef = useRef(null);

  const setPlaybackSpeedSafe = (rate) => {
    if (playerRef.current && typeof playerRef.current.setPlaybackRate === 'function') {
      try {
        playerRef.current.setPlaybackRate(rate);
      } catch {}
    }
    const iframe = playerContainerRef.current?.querySelector('iframe');
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'setPlaybackRate', args: [rate] }),
          '*'
        );
      } catch {}
    }
  };

  // 1.06 Corner Mouse Movement Immediate Disappear (Fullscreen)
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCornerParked, setIsCornerParked] = useState(false);
  const currentLoadedIdRef = useRef(null);

  // 1.1 Autoplay Countdown State
  const [autoplayCountdown, setAutoplayCountdown] = useState(null);

  // 2. Sleep / Shutdown Timer State
  const [sleepRemaining, setSleepRemaining] = useState(null); // seconds
  const [sleepMode, setSleepMode] = useState(null); // null | 'timed' | 'end_of_video'
  const sleepModeRef = useRef(null);
  sleepModeRef.current = sleepMode;
  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const [showCustomSleepInput, setShowCustomSleepInput] = useState(false);
  const [customSleepMinutes, setCustomSleepMinutes] = useState('');
  const [isAsleep, setIsAsleep] = useState(false);
  const sleepMenuRef = useRef(null);

  // 2.1 Persistent Playback Speed Selector (stays open until user clicks elsewhere / on screen)
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [showPlaylistQueue, setShowPlaylistQueue] = useState(true);
  const [isQueueShuffled, setIsQueueShuffled] = useState(false);
  const [showMobileControls, setShowMobileControls] = useState(false);
  const [showPlayerSettingsSheet, setShowPlayerSettingsSheet] = useState(false);
  const [showQualitySheet, setShowQualitySheet] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState('auto');
  const [pinchZoom, setPinchZoom] = useState(1);
  const [showZoomHud, setShowZoomHud] = useState(false);
  const pinchStartDistRef = useRef(null);
  const pinchStartZoomRef = useRef(1);
  const zoomHudTimerRef = useRef(null);
  const [doubleTapSeekHud, setDoubleTapSeekHud] = useState(null);
  const lastTapRef = useRef({ time: 0, side: null });
  const singleTapTimerRef = useRef(null);
  const doubleTapHudTimerRef = useRef(null);
  const selectedQualityRef = useRef('auto');
  selectedQualityRef.current = selectedQuality;
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const captionsEnabledRef = useRef(false);
  captionsEnabledRef.current = captionsEnabled;
  const QUALITY_OPTIONS = [
    { key: 'auto', label: 'Auto (recommended)' },
    { key: 'hd1080', label: '1080p HD' },
    { key: 'hd720', label: '720p HD' },
    { key: 'large', label: '480p' },
    { key: 'medium', label: '360p' },
    { key: 'small', label: '240p' },
    { key: 'tiny', label: '144p' }
  ];
  const [playerCurrentTime, setPlayerCurrentTime] = useState(0);
  const [playerDuration, setPlayerDuration] = useState(0);
  const [isLooping, setIsLooping] = useState(false);
  const isLoopingRef = useRef(false);
  isLoopingRef.current = isLooping;
  const mobileControlsTimerRef = useRef(null);
  const playbackRateRef = useRef(1);
  playbackRateRef.current = playbackRate;
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const speedMenuRef = useRef(null);
  const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  // 3. Tab State ('comments' | 'notes')
  const [activeTab, setActiveTab] = useState('comments');

  // 4. Study Notes State (Persistent in LocalStorage per video)
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(`phew_notes_${currentVideo.id}`);
      return saved ? JSON.parse(saved) : [
        { id: 'n1', time: '01:15', text: 'Key concept introduction and core fundamentals.', createdAt: new Date().toISOString() }
      ];
    } catch {
      return [];
    }
  });
  const [noteTimeInput, setNoteTimeInput] = useState('01:00');
  const [noteTextInput, setNoteTextInput] = useState('');
  const [seekTime, setSeekTime] = useState(null);

  // Miniplayer auto-minimize when navigating to other sections
  const currentVideoRef = useRef(currentVideo);
  currentVideoRef.current = currentVideo;

  useEffect(() => {
    // When on WatchPage, hide miniplayer
    setIsMiniPlayerActive(false);

    return () => {
      // When leaving WatchPage, automatically activate floating Miniplayer
      if (currentVideoRef.current) {
        let cur = 0;
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
          try {
            cur = Math.round(playerRef.current.getCurrentTime() || 0);
          } catch {}
        }
        setMiniPlayerVideo(currentVideoRef.current);
        setMiniPlayerTime(cur);
        setIsMiniPlayerActive(true);
      }
    };
  }, []);

  const handleActivateMiniplayer = () => {
    let curTime = 0;
    if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
      try {
        curTime = Math.round(playerRef.current.getCurrentTime() || 0);
      } catch {}
    }
    setMiniPlayerVideo(currentVideo);
    setMiniPlayerTime(curTime);
    setIsMiniPlayerActive(true);
    navigate('/');
    toast.info('Minimizing to Miniplayer 📺', { toastId: 'miniplayer_toast' });
  };

  // Automatically log video to Watch History upon mounting/switching
  useEffect(() => {
    if (currentVideo?.id) {
      addToHistory(currentVideo.id);
      window.scrollTo(0, 0);
      setSeekTime(null);
    }
  }, [currentVideo?.id, addToHistory]);

  // Load notes when current video changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`phew_notes_${currentVideo.id}`);
      if (saved) {
        setNotes(JSON.parse(saved));
      } else {
        setNotes([
          { id: 'n1', time: '01:15', text: 'Key concept introduction and core fundamentals.', createdAt: new Date().toISOString() }
        ]);
      }
    } catch {
      setNotes([]);
    }
  }, [currentVideo.id]);

  // Sleep Timer interval countdown
  useEffect(() => {
    if (sleepRemaining === null || sleepRemaining <= 0) return;
    const interval = setInterval(() => {
      setSleepRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setSleepMode(null);
          setIsAsleep(true);
          toast.info('🌙 Sleep Timer reached! Playback paused.');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sleepRemaining]);

  // Close sleep & playback speed dropdowns on outside click, touch, or video iframe click
  useEffect(() => {
    const handleOutside = (e) => {
      if (sleepMenuRef.current && !sleepMenuRef.current.contains(e.target)) {
        setShowSleepMenu(false);
      }
      if (speedMenuRef.current && !speedMenuRef.current.contains(e.target)) {
        setShowSpeedMenu(false);
      }
    };
    const handleIframeClickDismiss = () => {
      setShowSleepMenu(false);
      setShowSpeedMenu(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    window.addEventListener('blur', handleIframeClickDismiss);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('blur', handleIframeClickDismiss);
    };
  }, []);

  const handleSelectPlaybackRate = (rate) => {
    setPlaybackRate(rate);
    setPlaybackSpeedSafe(rate);
    // Intentionally keep showSpeedMenu open so user can test/switch speeds freely until clicking elsewhere
  };

  const isLiked = likedVideoIds.includes(currentVideo.id);
  const isSaved = watchLaterIds.includes(currentVideo.id);
  const isSubscribed = subscribedChannels.includes(currentVideo.channelName);

  // Comments for this specific video
  const videoComments = comments[currentVideo.id] || [];

  // Sort comments
  const sortedComments = [...videoComments].sort((a, b) => {
    if (sortBy === 'top') return b.likes - a.likes;
    return b.id.localeCompare(a.id);
  });

  // Handle Comment Submission
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(currentVideo.id, commentText);
    setCommentText('');
  };

  // Handle Share to Clipboard
  const handleShare = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success('Video link copied to clipboard! 📋');
    } else {
      toast.info(`Share link: ${url}`);
    }
  };

  // Screen Lock Handlers: Fullscreen + transparent shield + corner lock pill
  const handleLockScreen = () => {
    setIsScreenLocked(true);
    setIsUnlocking(false);

    if (playerWrapperRef.current) {
      if (playerWrapperRef.current.requestFullscreen) {
        playerWrapperRef.current.requestFullscreen().catch(() => {});
      } else if (playerWrapperRef.current.webkitRequestFullscreen) {
        playerWrapperRef.current.webkitRequestFullscreen();
      }
    }
    toast.info('Screen locked in Fullscreen mode 🔒 (Tap corner lock to unlock)');
  };

  const handleUnlockScreen = () => {
    // Smooth transition from lock to open-lock
    setIsUnlocking(true);
    setTimeout(() => {
      setIsScreenLocked(false);
      setIsUnlocking(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      toast.success('Screen unlocked! 🔓');
    }, 450);
  };

  // Gracefully handle user pressing Esc to exit fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isScreenLocked) {
        setIsScreenLocked(false);
        setIsUnlocking(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [isScreenLocked]);

  // Sleep Timer Handlers
  const handleSetSleepTimer = (val) => {
    if (val === 0) {
      setSleepMode(null);
      setSleepRemaining(null);
      setShowSleepMenu(false);
      setShowCustomSleepInput(false);
      toast.info('Sleep timer cancelled');
      return;
    }
    if (val === 'end_of_video') {
      setSleepMode('end_of_video');
      setSleepRemaining(null);
      setShowSleepMenu(false);
      setShowCustomSleepInput(false);
      toast.success('Sleep timer set: Playback will stop at the end of this video 🌙');
      return;
    }
    const mins = Number(val);
    if (!mins || mins <= 0) return;
    setSleepMode('timed');
    setSleepRemaining(mins * 60);
    setShowSleepMenu(false);
    setShowCustomSleepInput(false);
    toast.success(`Sleep timer set for ${mins} minutes 🌙`);
  };

  const handleSetCustomSleepTimer = () => {
    const mins = parseInt(customSleepMinutes, 10);
    if (isNaN(mins) || mins <= 0) {
      toast.error('Please enter a valid number of minutes');
      return;
    }
    if (mins > 720) {
      toast.error('Maximum sleep timer duration is 720 minutes (12 hours)');
      return;
    }
    handleSetSleepTimer(mins);
  };

  // Notes Handlers
  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteTextInput.trim()) return;
    const newNote = {
      id: `note_${Date.now()}`,
      time: noteTimeInput.trim() || '01:00',
      text: noteTextInput.trim(),
      createdAt: new Date().toISOString()
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    localStorage.setItem(`phew_notes_${currentVideo.id}`, JSON.stringify(updated));
    setNoteTextInput('');
    toast.success('Study note saved! 📝');
  };

  const handleDeleteNote = (noteId) => {
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    localStorage.setItem(`phew_notes_${currentVideo.id}`, JSON.stringify(updated));
    toast.info('Note removed');
  };

  const handleSeekToNote = (timeStr) => {
    const seconds = timeStringToSeconds(timeStr);
    setSeekTime(seconds);
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      try {
        playerRef.current.seekTo(seconds, true);
      } catch {}
    }
    toast.info(`⏩ Jumped video to ${timeStr}`);
  };

  const handleExportPdf = () => {
    try {
      exportNotesToPdf({
        videoTitle: currentVideo.title,
        channelName: currentVideo.channelName,
        notes
      });
      toast.success('Study Notes PDF generated & downloaded! 📄');
    } catch (err) {
      toast.error(err.message || 'Failed to export PDF');
    }
  };

  // Smart Content-Based & Mood-Matching Recommendation Queue
  // Ranks same-playlist, same-category, same-emotion/mood, same-channel, and shared-keyword videos at the top,
  // pushing unrelated videos to the bottom so Up Next & Autoplay feel personalized.
  const currentIndex = videos.findIndex((v) => v.id === currentVideo.id || v.slug === id);
  const recommendations = useMemo(() => {
    const MOOD_KEYWORDS = {
      devotional: ['ram', 'ramayana', 'hanuman', 'shiva', 'krishna', 'bhajan', 'chalisa', 'mangal', 'namo', 'bhakti', 'om ', 'aarti', 'mahadev', 'narayan', 'mantra', 'ravana', 'parvati', 'shiv', 'govind', 'achyutam'],
      party_dance: ['party', 'dance', 'bang', 'bottle', 'chammak', 'sheila', 'chikni', 'kamariya', 'muqabla', 'illegal weapon', 'blue eyes', 'love dose', 'tauba', 'rock', 'club', 'dj', 'desi kalakaar', 'nakhre', 'nachde', 'saiyaan', 'pokito', 'gallan', 'ghagra', 'dilliwaali', 'daddy cool', 'chaleya', 'ghungroo', 'pathaan', 'besharmi', 'jhatka', 'radha'],
      romantic_soul: ['pyar', 'ishq', 'dil', 'mohabbat', 'love', 'romantic', 'yaad', 'sajan', 'maahi', 'alfaaz', 'barsaat', 'manwa', 'vaaroon', 'roja', 'chanda', 'kasmein', 'dulhan', 'bheed', 'tanhaai', 'bhula diya', 'nigahon', 'oodhni', 'soulful', 'soja zara', 'tu mil jaaye', 'dagabaaz'],
      sad_heartbreak: ['sad', 'heartbreak', 'bewafaa', 'tod diya', 'judai', 'tanha', 'aansu', 'shikwa', 'bhula', 'zaroori', 'chhodh', 'dard', 'emotional', 'layi vi na', 'yaad na meri', 'aankh nam'],
      bhojpuri: ['bhojpuri', 'khesari', 'pawan singh', 'kajal', 'amrapali', 'kaari', 'sadiya', 'saj ke', 'sawar', 'panwadi', 'chhalakata', 'aaho raja', 'saiyan seva', 'pagal banaibe'],
      punjabi: ['punjabi', 'aujla', 'shubh', 'honey singh', 'diljit', 'surmedani', 'brown rang', 'cheques', 'wavy', 'gabhru', 'winning speech', 'ashke', 'laavan', 'vaari jaavan', 'vailiyaan', 'millionaire'],
      retro_90s: ['90s', '80s', '70s', 'classic', 'kishore', 'kumar sanu', 'udit narayan', 'alka yagnik', 'anuradha', 'r.d', 'rd burman', 'old', 'evergreen', '199', '200'],
      comedy: ['comedy', 'funny', 'tmkoc', 'taarak mehta', 'jethalal', 'abdul', 'stand up', 'roast', 'hilarious'],
      education_tech: ['computer network', 'lecture', 'osi', 'tcp', 'ip ', 'subnet', 'routing', 'gate smashers', 'tutorial', 'coding', 'javascript', 'react', 'css', 'html', 'course', 'dbms', 'sql'],
      podcast_talk: ['podcast', 'wtf', 'nikhil kamath', 'prakhar', 'interview', 'conversation', 'entrepreneur', 'warikoo'],
      action_cinema: ['trailer', 'teaser', 'avengers', 'doomsday', 'marvel', 'full movie', 'blockbuster', 'bheeshma', 'goldmines']
    };

    const STOP_WORDS = new Set([
      'full', 'song', 'video', 'official', 'lyrical', 'lyrics', 'hindi', 'with',
      'from', 'feat', 'ft', 'version', 'audio', 'music', 'series', 't-series',
      'latest', 'new', 'hd', '4k', '8k', 'part', 'movie', 'film', 'the', 'and',
      'for', 'you', 'this', 'that', 'are', 'mein', 'hai', 'aur', 'ki', 'ka', 'ke'
    ]);

    const getText = (v) => `${v.title || ''} ${v.description || ''} ${v.playlistTitle || ''} ${v.category || ''}`.toLowerCase();
    const getMoods = (text) => {
      const matched = new Set();
      for (const [mood, kws] of Object.entries(MOOD_KEYWORDS)) {
        if (kws.some((kw) => text.includes(kw))) matched.add(mood);
      }
      return matched;
    };
    const getTokens = (title) => new Set(
      (title || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !STOP_WORDS.has(w))
    );

    const curText = getText(currentVideo);
    const curMoods = getMoods(curText);
    const curTokens = getTokens(currentVideo.title);
    const curCat = (currentVideo.category || '').toLowerCase();
    const curChannel = (currentVideo.channelName || '').toLowerCase();
    const curPlaylist = currentVideo.playlistId || null;

    const candidates = videos.filter((v) => v.id !== currentVideo.id);
    return candidates
      .map((v, idx) => {
        let score = 0;
        if (curPlaylist && v.playlistId === curPlaylist) score += 50;
        if (curCat && (v.category || '').toLowerCase() === curCat) score += 40;

        const candMoods = getMoods(getText(v));
        for (const m of curMoods) {
          if (candMoods.has(m)) score += 22;
        }

        if (curChannel && (v.channelName || '').toLowerCase() === curChannel) score += 14;

        let shared = 0;
        for (const tok of getTokens(v.title)) {
          if (curTokens.has(tok)) shared += 1;
        }
        score += Math.min(25, shared * 5);

        // Preserve smooth circular ordering for equal-score ties
        const origPos = currentIndex !== -1
          ? (idx - currentIndex + videos.length) % videos.length
          : idx;
        return { v, score, origPos };
      })
      .sort((a, b) => (b.score - a.score) || (a.origPos - b.origPos))
      .map((item) => item.v);
  }, [videos, currentIndex, currentVideo]);

  // Performance optimization: display top 24 recommendations in DOM instead of 130+ cards
  const displayedRecommendations = useMemo(() => {
    return recommendations.slice(0, 24);
  }, [recommendations]);

  const recommendationsRef = useRef(recommendations);
  recommendationsRef.current = recommendations;

  const isAutoplayEnabledRef = useRef(isAutoplayEnabled);
  isAutoplayEnabledRef.current = isAutoplayEnabled;

  // Track the exact video ID for which autoplay was already triggered
  // This guarantees the timer window appears strictly ONCE per video and NEVER loops!
  const autoplayTriggeredForVideoRef = useRef(null);

  // Reset countdown when video changes
  useEffect(() => {
    setAutoplayCountdown(null);
  }, [currentVideo.id]);

  // Trigger autoplay next video: strictly ONCE per video
  const triggerAutoplayNext = () => {
    if (!isAutoplayEnabledRef.current || recommendationsRef.current.length === 0) return;
    if (autoplayTriggeredForVideoRef.current === currentVideo.id) return;
    autoplayTriggeredForVideoRef.current = currentVideo.id;
    setAutoplayCountdown(3);
  };

  // Navigate to and play next/previous video smoothly
  const playNextVideo = () => {
    setAutoplayCountdown(null);
    if (currentVideo.playlistId) {
      const plVideos = videos.filter((v) => v.playlistId === currentVideo.playlistId);
      const idx = plVideos.findIndex((v) => v.id === currentVideo.id);
      if (idx !== -1 && idx + 1 < plVideos.length) {
        autoplayTriggeredForVideoRef.current = null;
        const nextPl = plVideos[idx + 1];
        navigate(`/watch/${nextPl.slug || nextPl.id}`);
        return;
      }
    }
    const next = recommendationsRef.current[0];
    if (next) {
      autoplayTriggeredForVideoRef.current = null;
      navigate(`/watch/${next.slug || next.id}`);
    }
  };

  const playPreviousVideo = () => {
    setAutoplayCountdown(null);
    if (currentVideo.playlistId) {
      const plVideos = videos.filter((v) => v.playlistId === currentVideo.playlistId);
      const idx = plVideos.findIndex((v) => v.id === currentVideo.id);
      if (idx > 0) {
        autoplayTriggeredForVideoRef.current = null;
        const prevPl = plVideos[idx - 1];
        navigate(`/watch/${prevPl.slug || prevPl.id}`);
        return;
      }
    }
    navigate(-1);
  };

  // Dedicated Play/Pause button handler (clicking video screen no longer toggles play/pause)
  const handleTogglePlayPause = () => {
    if (!playerRef.current || typeof playerRef.current.getPlayerState !== 'function') return;
    try {
      const st = playerRef.current.getPlayerState();
      if (st === 1) {
        playerRef.current.pauseVideo();
        setIsVideoPlaying(false);
      } else {
        playerRef.current.playVideo();
        setIsVideoPlaying(true);
      }
    } catch {}
  };

  // Autoplay Countdown Tick: 3 -> 2 -> 1 -> playNextVideo
  useEffect(() => {
    if (autoplayCountdown === null) return;
    if (autoplayCountdown <= 0) {
      playNextVideo();
      return;
    }

    const timer = setTimeout(() => {
      setAutoplayCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoplayCountdown]);

  // Initialize or update YouTube Player via YouTube IFrame API
  useEffect(() => {
    let isMounted = true;
    let pollInterval = null;
    let fallbackTimer = null;

    const setupPlayer = () => {
      if (!isMounted || !playerContainerRef.current) return;

      // 1. FAST PATH: If player already exists and is ready, seamlessly switch video via loadVideoById!
      // This avoids destroying/re-creating the iframe, prevents browser autoplay blocking, and eliminates lag.
      if (playerRef.current && isPlayerReadyRef.current && typeof playerRef.current.loadVideoById === 'function') {
        if (currentLoadedIdRef.current === currentVideo.youtubeId) {
          return;
        }
        currentLoadedIdRef.current = currentVideo.youtubeId;
        try {
          const loadOpts = {
            videoId: currentVideo.youtubeId,
            startSeconds: seekTime !== null ? seekTime : (resumeTime || 0)
          };
          if (selectedQualityRef.current && selectedQualityRef.current !== 'auto') {
            loadOpts.suggestedQuality = selectedQualityRef.current;
          }
          playerRef.current.loadVideoById(loadOpts);
          return;
        } catch (err) {
          console.warn('loadVideoById failed, falling back to full mount:', err);
        }
      }

      // Avoid redundant mounting if already loading this exact video
      if (playerRef.current && currentLoadedIdRef.current === currentVideo.youtubeId) {
        return;
      }

      // 2. Clean up previous instance cleanly
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {}
      }
      playerRef.current = null;
      isPlayerReadyRef.current = false;

      // 3. Create fresh mount node
      playerContainerRef.current.innerHTML = '';
      const mountNode = document.createElement('div');
      mountNode.id = `yt-embed-${Date.now()}`;
      mountNode.style.width = '100%';
      mountNode.style.height = '100%';
      playerContainerRef.current.appendChild(mountNode);

      if (window.YT && window.YT.Player) {
        try {
          currentLoadedIdRef.current = currentVideo.youtubeId;
          playerRef.current = new window.YT.Player(mountNode, {
            width: '100%',
            height: '100%',
            videoId: currentVideo.youtubeId,
            playerVars: {
              autoplay: 1, // Autoplay video immediately
              enablejsapi: 1,
              controls: (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches) ? 0 : 1,
              fs: 1, // Allow fullscreen
              rel: 0,
              modestbranding: 1,
              origin: window.location.origin,
              start: seekTime !== null ? seekTime : (resumeTime || 0)
              // NOTE: Strictly do NOT pass listType or list here so YouTube native playlist doesn't auto-advance desynced from React!
            },
            events: {
              onReady: (event) => {
                if (!isMounted) return;
                isPlayerReadyRef.current = true;
                if (resumeTime && seekTime === null) {
                  try {
                    event.target.seekTo(resumeTime, true);
                  } catch {}
                }
                try {
                  event.target.playVideo();
                } catch {}
              },
              onStateChange: (event) => {
                if (!isMounted) return;
                if (event.data === 1) setIsVideoPlaying(true);
                if (event.data === 2 || event.data === 0) setIsVideoPlaying(false);
                // 0 = YT.PlayerState.ENDED
                if (event.data === 0) {
                  // Check Loop state
                  if (isLoopingRef.current && playerRef.current && typeof playerRef.current.seekTo === 'function') {
                    try {
                      playerRef.current.seekTo(0, true);
                      playerRef.current.playVideo();
                      toast.info('Looping video 🔂', { toastId: 'loop_toast' });
                      return;
                    } catch {}
                  }
                  if (playerRef.current && typeof playerRef.current.getDuration === 'function') {
                    const dur = playerRef.current.getDuration();
                    saveVideoProgress(currentVideo.id, dur, dur);
                  }
                  // Check Sleep Timer (Till next video / End of video)
                  if (sleepModeRef.current === 'end_of_video') {
                    setSleepMode(null);
                    setSleepRemaining(null);
                    setIsAsleep(true);
                    toast.info('🌙 Sleep Timer reached: End of video! Playback paused.');
                    return;
                  }
                  // Only autoplay next if autoplay is enabled!
                  if (isAutoplayEnabledRef.current) {
                    triggerAutoplayNext();
                  }
                }
              }
            }
          });
        } catch (err) {
          console.warn('Player init error, using iframe fallback:', err);
          mountDirectIframe();
        }
      } else {
        mountDirectIframe();
      }
    };

    const mountDirectIframe = () => {
      if (!isMounted || !playerContainerRef.current) return;
      currentLoadedIdRef.current = currentVideo.youtubeId;
      playerContainerRef.current.innerHTML = `
        <iframe
          id="direct-yt-iframe"
          width="100%"
          height="100%"
          src="https://www.youtube.com/embed/${currentVideo.youtubeId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&origin=${encodeURIComponent(window.location.origin)}"
          title="${(currentVideo.title || '').replace(/"/g, '&quot;')}"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
          style="width: 100%; height: 100%; border: none;"
        ></iframe>
      `;
    };

    if (window.YT && window.YT.Player) {
      setupPlayer();
    } else {
      const checkTimer = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkTimer);
          setupPlayer();
        }
      }, 100);
      // Fast fallback after 600ms if YouTube API script takes too long
      fallbackTimer = setTimeout(() => {
        clearInterval(checkTimer);
        if (!playerContainerRef.current?.querySelector('iframe')) {
          mountDirectIframe();
        }
      }, 600);
    }

    // Safety poll check: detects video end even if onStateChange event is missed
    pollInterval = setInterval(() => {
      if (!isMounted || !playerRef.current || !isPlayerReadyRef.current) return;
      try {
        if (typeof playerRef.current.getPlayerState === 'function') {
          if (playerRef.current.getPlayerState() === 0) {
            if (sleepModeRef.current === 'end_of_video') {
              setSleepMode(null);
              setSleepRemaining(null);
              setIsAsleep(true);
              toast.info('🌙 Sleep Timer reached: End of video! Playback paused.');
              return;
            }
            if (isAutoplayEnabledRef.current) {
              triggerAutoplayNext();
            }
          }
        }
      } catch {}
    }, 1500);

    return () => {
      isMounted = false;
      if (pollInterval) clearInterval(pollInterval);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [currentVideo.youtubeId]);

  // Clean up player when WatchPage unmounts completely
  useEffect(() => {
    return () => {
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
        isPlayerReadyRef.current = false;
      }
    };
  }, []);

  // Real-time video progress tracking (throttled to 3.5s with delta check to avoid re-renders)
  useEffect(() => {
    let lastSavedSec = -1;
    const progressTimer = setInterval(() => {
      if (!playerRef.current || !isPlayerReadyRef.current) return;
      try {
        if (typeof playerRef.current.getCurrentTime === 'function') {
          const cur = Math.round(playerRef.current.getCurrentTime() || 0);
          const dur = Math.round(playerRef.current.getDuration() || 0);
          if (dur > 0 && cur > 0 && Math.abs(cur - lastSavedSec) >= 5) {
            lastSavedSec = cur;
            saveVideoProgress(currentVideo.id, cur, dur);
          }
        }
      } catch {}
    }, 3500);

    const handleBeforeUnload = () => {
      if (playerRef.current && isPlayerReadyRef.current) {
        try {
          const cur = Math.round(playerRef.current.getCurrentTime() || 0);
          const dur = Math.round(playerRef.current.getDuration() || 0);
          if (dur > 0 && cur > 0) {
            saveVideoProgress(currentVideo.id, cur, dur);
          }
        } catch {}
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(progressTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentVideo.id]);

  // PostMessage backup listener for iframe
  useEffect(() => {
    const handleYouTubeMessage = (e) => {
      try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (data && (data.event === 'onStateChange' || data.info !== undefined)) {
          const state = data.info !== undefined ? data.info : data.eventData;
          if (state === 0) {
            triggerAutoplayNext();
          }
        }
      } catch {}
    };

    window.addEventListener('message', handleYouTubeMessage);
    return () => window.removeEventListener('message', handleYouTubeMessage);
  }, []);

  // Keyboard Seeking: Left/Right Arrow = 5s, J/L = 10s
  const handleSeekDelta = (delta) => {
    let handled = false;
    if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
      try {
        const currentTime = playerRef.current.getCurrentTime() || 0;
        const duration = playerRef.current.getDuration() || 0;
        const target = Math.max(0, duration > 0 ? Math.min(duration, currentTime + delta) : currentTime + delta);
        playerRef.current.seekTo(target, true);
        handled = true;
      } catch {}
    }

    if (!handled && playerContainerRef.current) {
      const iframe = playerContainerRef.current.querySelector('iframe');
      if (iframe && iframe.contentWindow) {
        try {
          iframe.contentWindow.postMessage(
            JSON.stringify({
              event: 'command',
              func: 'seekTo',
              args: [delta, true]
            }),
            '*'
          );
        } catch {}
      }
    }

    const label = delta > 0 ? `+${delta}s ⏩` : `${delta}s ⏪`;
    setSeekToast(label);
    if (seekToastTimeoutRef.current) clearTimeout(seekToastTimeoutRef.current);
    seekToastTimeoutRef.current = setTimeout(() => {
      setSeekToast(null);
    }, 850);
  };

  // Fullscreen Controls & Cursor Visibility:
  // Controls appear on mouse move; when cursor goes to edges/bottom/top or stops moving, controls go down and cursor hides
  const controlsTimeoutRef = useRef(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const inFs = !!document.fullscreenElement;
      setIsFullscreen(inFs);
      if (!inFs) {
        setIsCornerParked(false);
        if (isScreenLocked) {
          setIsScreenLocked(false);
          setIsUnlocking(false);
        }
      }
    };

    const handleMouseMove = (e) => {
      const inFs = !!document.fullscreenElement;
      if (!inFs) {
        if (isCornerParked) setIsCornerParked(false);
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      const EDGE_THRESHOLD = 45; // px zone at bottom, top, and side edges

      // Detect if cursor is near bottom, up sides, or corners
      const atEdgeOrCorner =
        e.clientY >= h - EDGE_THRESHOLD || // bottom edge
        e.clientY <= EDGE_THRESHOLD ||     // top edge
        e.clientX <= EDGE_THRESHOLD ||     // left edge
        e.clientX >= w - EDGE_THRESHOLD;    // right edge

      if (atEdgeOrCorner) {
        // Moved to bottom/top/edges -> controls immediately go down and cursor hides!
        setIsCornerParked(true);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      } else {
        // Active in screen -> controls immediately appear!
        setIsCornerParked(false);
        // Auto-hide after 2.8s of cursor inactivity
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => {
          setIsCornerParked(true);
        }, 2800);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('mousemove', handleMouseMove);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isScreenLocked, isCornerParked]);

  // Keyboard navigation: Left/Right Arrow = 5s, J/L = 10s, Spacebar Hold = 2x Speed
  useEffect(() => {
    // Reclaim keyboard focus when user clicks inside YouTube iframe so Spacebar/Shortcuts always work
    const handleIframeFocusReclaim = () => {
      setTimeout(() => {
        if (document.activeElement && document.activeElement.tagName === 'IFRAME') {
          window.focus();
          if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
          }
        }
      }, 150);
    };

    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const tagName = activeEl ? activeEl.tagName.toUpperCase() : '';
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || activeEl?.isContentEditable) {
        return;
      }

      // Spacebar continuous hold -> switches to 2x speed with HUD
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (!isSpaceHeldRef.current && !spaceHoldTimerRef.current) {
          spaceHoldTimerRef.current = setTimeout(() => {
            isSpaceHeldRef.current = true;
            setIs2xActive(true);
            setPlaybackSpeedSafe(2);
            if (playerRef.current && typeof playerRef.current.getPlayerState === 'function') {
              try {
                if (playerRef.current.getPlayerState() !== 1) {
                  playerRef.current.playVideo();
                }
              } catch {}
            }
          }, 160);
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSeekDelta(-5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSeekDelta(5);
      } else if (e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        handleSeekDelta(-10);
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        handleSeekDelta(10);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        e.stopPropagation();
        const isFs = document.fullscreenElement || document.webkitFullscreenElement;
        if (!isFs) {
          const el = playerWrapperRef.current;
          if (el) {
            if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
            else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
      }
    };

    const handleKeyUp = (e) => {
      const activeEl = document.activeElement;
      const tagName = activeEl ? activeEl.tagName.toUpperCase() : '';
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || activeEl?.isContentEditable) {
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (spaceHoldTimerRef.current) {
          clearTimeout(spaceHoldTimerRef.current);
          spaceHoldTimerRef.current = null;
        }

        if (isSpaceHeldRef.current) {
          // Revert 2x back to user's selected speed
          isSpaceHeldRef.current = false;
          setIs2xActive(false);
          setPlaybackSpeedSafe(playbackRateRef.current);
        } else {
          // Short tap -> toggle play/pause
          if (playerRef.current && typeof playerRef.current.getPlayerState === 'function') {
            try {
              const st = playerRef.current.getPlayerState();
              if (st === 1) {
                playerRef.current.pauseVideo();
              } else {
                playerRef.current.playVideo();
              }
            } catch {}
          }
        }
      }
    };

    const handleWindowBlur = () => {
      handleIframeFocusReclaim();
      if (spaceHoldTimerRef.current) {
        clearTimeout(spaceHoldTimerRef.current);
        spaceHoldTimerRef.current = null;
      }
      if (isSpaceHeldRef.current) {
        isSpaceHeldRef.current = false;
        setIs2xActive(false);
        setPlaybackSpeedSafe(playbackRateRef.current);
      }
    };

    document.addEventListener('keydown', handleKeyDown, { capture: true });
    document.addEventListener('keyup', handleKeyUp, { capture: true });
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.removeEventListener('keyup', handleKeyUp, { capture: true });
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  // Helper to reset auto-hide timer for mobile in-player overlay
  const scheduleHideMobileControls = () => {
    if (mobileControlsTimerRef.current) clearTimeout(mobileControlsTimerRef.current);
    mobileControlsTimerRef.current = setTimeout(() => {
      setShowMobileControls(false);
    }, 3500);
  };

  // Live time sync for mobile custom scrubber bar
  useEffect(() => {
    const id = setInterval(() => {
      if (!playerRef.current || typeof playerRef.current.getCurrentTime !== 'function') return;
      try {
        const cur = playerRef.current.getCurrentTime();
        const dur = playerRef.current.getDuration();
        if (typeof cur === 'number' && !isNaN(cur)) setPlayerCurrentTime(cur);
        if (typeof dur === 'number' && !isNaN(dur) && dur > 0) setPlayerDuration(dur);
      } catch {}
    }, 500);
    return () => clearInterval(id);
  }, [currentVideo.id]);

  // Track fullscreen changes & reset pinch zoom on exit
  useEffect(() => {
    const onFsChange = () => {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
      if (!fs) {
        setPinchZoom(1);
        setShowZoomHud(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Reset pinch zoom when video changes
  useEffect(() => {
    setPinchZoom(1);
    setShowZoomHud(false);
  }, [currentVideo.id]);

  const formatTimeLabel = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  const handleToggleCaptions = (e) => {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    const next = !captionsEnabled;
    setCaptionsEnabled(next);
    if (playerRef.current) {
      try {
        if (next) {
          if (typeof playerRef.current.loadModule === 'function') {
            playerRef.current.loadModule('captions');
          }
          if (typeof playerRef.current.setOption === 'function') {
            playerRef.current.setOption('captions', 'track', { languageCode: 'en' });
          }
        } else {
          if (typeof playerRef.current.unloadModule === 'function') {
            playerRef.current.unloadModule('captions');
          }
          if (typeof playerRef.current.setOption === 'function') {
            playerRef.current.setOption('captions', 'track', {});
          }
        }
      } catch {}
    }
    toast.info(next ? 'Captions (CC) turned on' : 'Captions (CC) turned off');
  };

  const handleSelectQuality = (qKey) => {
    setSelectedQuality(qKey);
    const ytQ = qKey === 'auto' ? 'default' : qKey;
    const label = QUALITY_OPTIONS.find((o) => o.key === qKey)?.label || qKey;
    if (playerRef.current) {
      try {
        if (typeof playerRef.current.setPlaybackQuality === 'function') {
          playerRef.current.setPlaybackQuality(ytQ);
        }
        if (typeof playerRef.current.setPlaybackQualityRange === 'function') {
          playerRef.current.setPlaybackQualityRange(ytQ, ytQ);
        }
        // Reload at current timestamp with suggestedQuality (strongest hint YouTube IFrame API supports)
        if (typeof playerRef.current.loadVideoById === 'function' && currentVideo?.youtubeId) {
          const cur = typeof playerRef.current.getCurrentTime === 'function'
            ? (playerRef.current.getCurrentTime() || 0)
            : 0;
          playerRef.current.loadVideoById({
            videoId: currentVideo.youtubeId,
            startSeconds: cur,
            suggestedQuality: ytQ
          });
        }
      } catch {}
    }
    toast.info(`Requested quality: ${label}`);
  };

  const handleToggleFullscreen = async (e) => {
    e.stopPropagation();
    if (!playerWrapperRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        if (window.screen?.orientation?.unlock) {
          try { window.screen.orientation.unlock(); } catch {}
        }
      } else if (playerWrapperRef.current.requestFullscreen) {
        await playerWrapperRef.current.requestFullscreen();
        if (window.screen?.orientation?.lock) {
          try { await window.screen.orientation.lock('landscape'); } catch {}
        }
      }
    } catch {}
  };

  const handleScrub = (e) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    setPlayerCurrentTime(val);
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      try {
        playerRef.current.seekTo(val, true);
      } catch {}
    }
    if (isVideoPlaying) scheduleHideMobileControls();
  };

  // Mobile Touch-and-Hold 2x Playback Speed + Two-Finger Pinch-to-Zoom (1.0x–2.0x in fullscreen)
  const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  const handleTouchStart2x = (e) => {
    if (isScreenLocked || !e.touches) return;
    // Two-finger pinch-to-zoom in fullscreen
    if (e.touches.length === 2 && isFullscreen) {
      if (touchHoldTimerRef.current) {
        clearTimeout(touchHoldTimerRef.current);
        touchHoldTimerRef.current = null;
      }
      touchStartPosRef.current = null;
      pinchStartDistRef.current = getTouchDist(e.touches[0], e.touches[1]);
      pinchStartZoomRef.current = pinchZoom;
      setShowZoomHud(true);
      if (zoomHudTimerRef.current) clearTimeout(zoomHudTimerRef.current);
      return;
    }
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartPosRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
    isTouch2xHeldRef.current = false;

    if (touchHoldTimerRef.current) clearTimeout(touchHoldTimerRef.current);
    touchHoldTimerRef.current = setTimeout(() => {
      isTouch2xHeldRef.current = true;
      setIs2xActive(true);
      setPlaybackSpeedSafe(2);
      if (playerRef.current && typeof playerRef.current.getPlayerState === 'function') {
        try {
          if (playerRef.current.getPlayerState() !== 1) {
            playerRef.current.playVideo();
          }
        } catch {}
      }
    }, 220);
  };

  const handleTouchMove2x = (e) => {
    if (!e.touches) return;
    // Active two-finger pinch zoom (1.0x -> 2.0x smoothly in 0.1x precision)
    if (e.touches.length === 2 && isFullscreen && pinchStartDistRef.current) {
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      const ratio = dist / pinchStartDistRef.current;
      const rawZoom = pinchStartZoomRef.current * ratio;
      const clamped = Math.max(1, Math.min(2, Math.round(rawZoom * 10) / 10));
      setPinchZoom(clamped);
      setShowZoomHud(true);
      if (zoomHudTimerRef.current) clearTimeout(zoomHudTimerRef.current);
      return;
    }
    if (!touchStartPosRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = Math.abs(t.clientX - touchStartPosRef.current.x);
    const dy = Math.abs(t.clientY - touchStartPosRef.current.y);
    // Cancel hold timer if user is scrolling/swiping
    if ((dx > 12 || dy > 12) && !isTouch2xHeldRef.current) {
      if (touchHoldTimerRef.current) {
        clearTimeout(touchHoldTimerRef.current);
        touchHoldTimerRef.current = null;
      }
      touchStartPosRef.current = null;
    }
  };

  const handleTouchEnd2x = (e) => {
    if (pinchStartDistRef.current !== null && (!e.touches || e.touches.length < 2)) {
      pinchStartDistRef.current = null;
      if (zoomHudTimerRef.current) clearTimeout(zoomHudTimerRef.current);
      zoomHudTimerRef.current = setTimeout(() => setShowZoomHud(false), 1100);
      return;
    }
    if (touchHoldTimerRef.current) {
      clearTimeout(touchHoldTimerRef.current);
      touchHoldTimerRef.current = null;
    }
    if (isTouch2xHeldRef.current) {
      isTouch2xHeldRef.current = false;
      setIs2xActive(false);
      setPlaybackSpeedSafe(playbackRateRef.current);
    } else if (touchStartPosRef.current && Date.now() - touchStartPosRef.current.time < 220) {
      // Detect double-tap on left (rewind 10s) or right (forward 10s) side
      e.preventDefault();
      const tapX = touchStartPosRef.current.x;
      const now = Date.now();
      const rect = playerWrapperRef.current?.getBoundingClientRect();
      let side = 'center';
      if (rect && rect.width > 0) {
        const rel = (tapX - rect.left) / rect.width;
        if (rel < 0.42) side = 'left';
        else if (rel > 0.58) side = 'right';
      }

      if (side !== 'center' && lastTapRef.current.side === side && now - lastTapRef.current.time < 300) {
        // Double tap confirmed -> seek -10s or +10s!
        if (singleTapTimerRef.current) {
          clearTimeout(singleTapTimerRef.current);
          singleTapTimerRef.current = null;
        }
        const delta = side === 'right' ? 10 : -10;
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function' && typeof playerRef.current.seekTo === 'function') {
          try {
            const cur = playerRef.current.getCurrentTime() || 0;
            const dur = (typeof playerRef.current.getDuration === 'function' && playerRef.current.getDuration()) || Infinity;
            const target = Math.max(0, Math.min(dur, cur + delta));
            playerRef.current.seekTo(target, true);
            setPlayerCurrentTime(target);
          } catch {}
        }
        setDoubleTapSeekHud((prev) => ({
          side,
          seconds: prev && prev.side === side ? prev.seconds + 10 : 10
        }));
        if (doubleTapHudTimerRef.current) clearTimeout(doubleTapHudTimerRef.current);
        doubleTapHudTimerRef.current = setTimeout(() => setDoubleTapSeekHud(null), 700);
        lastTapRef.current = { time: now, side };
      } else {
        // Wait briefly to see if a second tap arrives; otherwise toggle controls overlay (NEVER pauses/plays!)
        lastTapRef.current = { time: now, side };
        if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = setTimeout(() => {
          setShowMobileControls((prev) => {
            const next = !prev;
            if (next && isVideoPlaying) scheduleHideMobileControls();
            return next;
          });
          singleTapTimerRef.current = null;
        }, 230);
      }
    }
    touchStartPosRef.current = null;
  };

  return (
    <div className="watch-page-container">
      {/* SLEEP SHUTDOWN OVERLAY */}
      {isAsleep && (
        <div className="sleep-overlay-modal">
          <div className="sleep-modal-card">
            <FaMoon size={48} className="sleep-moon-icon" />
            <h2>Time for Sleep! 🌙</h2>
            <p>
              PheW TuBe has paused playback to protect your rest and save device battery.
            </p>
            <button 
              className="unlock-action-btn" 
              style={{ background: '#0284c7' }}
              onClick={() => {
                setIsAsleep(false);
                setSleepMode(null);
                setSleepRemaining(null);
                toast.success('Welcome back! Resuming video 🎬');
              }}
            >
              <FaPlay size={14} /> Resume Watching
            </button>
          </div>
        </div>
      )}

      {/* LEFT COLUMN: Video Player, Meta, Details, & Comments/Notes */}
      <div className="watch-main-column">
        
        {/* 1. Embedded YouTube Player with Dynamic Seeking & Mix Playlist Support */}
        <div className={`player-aspect-wrapper ${isCornerParked ? 'corner-parked controls-hidden' : ''}`} ref={playerWrapperRef}>
          {!isAsleep && (
            <div
              ref={playerContainerRef}
              className="embedded-video-frame"
              id="yt-player-container"
              style={isFullscreen && pinchZoom > 1 ? {
                transform: `scale(${pinchZoom})`,
                transformOrigin: 'center center',
                transition: pinchStartDistRef.current ? 'none' : 'transform 0.15s ease-out',
                willChange: 'transform'
              } : undefined}
            />
          )}

          {/* Pinch-to-Zoom Live Indicator HUD (Fullscreen Only) */}
          {isFullscreen && showZoomHud && (
            <div className="zoom-hud-badge" aria-live="polite">
              <span>{pinchZoom > 1 ? `Zoom ${pinchZoom.toFixed(1)}x` : 'Original (1.0x)'}</span>
            </div>
          )}

          {/* Double-Tap Left/Right 10s Seek Ripple HUD */}
          {doubleTapSeekHud && (
            <div className={`double-tap-ripple ${doubleTapSeekHud.side}`} aria-live="polite">
              <span className="dt-arrows">{doubleTapSeekHud.side === 'left' ? '«' : '»'}</span>
              <span className="dt-label">{doubleTapSeekHud.seconds} seconds</span>
            </div>
          )}

          {/* Mobile Touch-and-Hold 2x Speed + Tap-to-Show-Controls Zone (Touchscreens Only) */}
          {!isAsleep && !isScreenLocked && (
            <div
              className="touch-2x-zone"
              onTouchStart={handleTouchStart2x}
              onTouchMove={handleTouchMove2x}
              onTouchEnd={handleTouchEnd2x}
              onTouchCancel={handleTouchEnd2x}
              aria-hidden="true"
            />
          )}

          {/* Real YouTube Mobile-Style In-Player Controls Overlay */}
          {!isAsleep && !isScreenLocked && showMobileControls && (
            <div
              className="yt-mobile-overlay"
              onClick={(e) => {
                // Tapping anywhere except buttons/sliders hides controls (does NOT pause/play!)
                if (!e.target.closest('button, input')) {
                  setShowMobileControls(false);
                }
              }}
            >
              {/* Top Row: Autoplay Toggle, Captions (CC) & Settings Gear */}
              <div className="yt-mob-top-row">
                <button
                  type="button"
                  className={`yt-mob-autoplay-pill ${isAutoplayEnabled ? 'on' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleAutoplay();
                    scheduleHideMobileControls();
                  }}
                  title="Toggle autoplay"
                >
                  <span className="yt-mob-autoplay-dot">▶</span>
                </button>
                <button
                  type="button"
                  className={`yt-mob-cc-btn ${captionsEnabled ? 'active' : ''}`}
                  onClick={(e) => {
                    handleToggleCaptions(e);
                    scheduleHideMobileControls();
                  }}
                  title="Toggle captions (CC)"
                  aria-label="Toggle captions"
                >
                  CC
                </button>
                <button
                  type="button"
                  className="yt-mob-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPlayerSettingsSheet(true);
                    setShowMobileControls(false);
                  }}
                  aria-label="Video settings"
                >
                  <FaCog size={20} />
                </button>
              </div>

              {/* Center Row: Prev / Play-Pause / Next INSIDE the video */}
              <div className="yt-mob-center-row">
                <button
                  type="button"
                  className="yt-mob-center-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    playPreviousVideo();
                    scheduleHideMobileControls();
                  }}
                  aria-label="Previous video"
                >
                  <FaStepBackward size={22} />
                </button>
                <button
                  type="button"
                  className="yt-mob-center-btn yt-mob-play-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTogglePlayPause();
                    if (!isVideoPlaying) scheduleHideMobileControls();
                  }}
                  aria-label={isVideoPlaying ? 'Pause' : 'Play'}
                >
                  {isVideoPlaying ? <FaPause size={26} /> : <FaPlay size={26} style={{ marginLeft: '3px' }} />}
                </button>
                <button
                  type="button"
                  className="yt-mob-center-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    playNextVideo();
                    scheduleHideMobileControls();
                  }}
                  aria-label="Next video"
                >
                  <FaStepForward size={22} />
                </button>
              </div>

              {/* Bottom Row: Timecode + Fullscreen + Red Seek Bar */}
              <div className="yt-mob-bottom-wrap">
                <div className="yt-mob-bottom-row">
                  <span className="yt-mob-time">
                    {formatTimeLabel(playerCurrentTime)} / {formatTimeLabel(playerDuration)}
                  </span>
                  <button
                    type="button"
                    className="yt-mob-icon-btn"
                    onClick={handleToggleFullscreen}
                    aria-label="Toggle fullscreen"
                  >
                    {isFullscreen ? <FaCompress size={18} /> : <FaExpand size={18} />}
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={playerDuration || 100}
                  step={0.5}
                  value={Math.min(playerCurrentTime, playerDuration || 100)}
                  onChange={handleScrub}
                  className="yt-mob-seek-bar"
                  style={{
                    background: `linear-gradient(to right, #ef4444 ${playerDuration ? (playerCurrentTime / playerDuration) * 100 : 0}%, rgba(255,255,255,0.35) ${playerDuration ? (playerCurrentTime / playerDuration) * 100 : 0}%)`
                  }}
                  aria-label="Seek video"
                />
              </div>
            </div>
          )}

          {/* Spacebar Continuous Press 2x Speed HUD Pill */}
          {is2xActive && (
            <div className="speed-2x-badge" aria-label="2x playback speed">
              <span className="speed-2x-text">2x</span>
              <span className="speed-2x-arrows">▶▶</span>
            </div>
          )}

          {/* Keyboard Seeking HUD Visual Indicator */}
          {seekToast && (
            <div className="seek-hud-badge">
              <span>{seekToast}</span>
            </div>
          )}

          {/* YouTube Screen Lock: Non-obstructing Transparent Shield + Corner Unlock Pill */}
          {isScreenLocked && (
            <>
              {/* Transparent shield blocks all accidental clicks across the video */}
              <div 
                className="lock-transparent-shield"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowUnlockPulse(true);
                  setTimeout(() => setShowUnlockPulse(false), 1200);
                }}
              />
              {/* Corner Lock button with open lock transition */}
              <button 
                type="button"
                className={`corner-lock-btn ${isUnlocking ? 'unlocking-transition' : ''} ${showUnlockPulse ? 'pulse-attention' : ''}`}
                onClick={handleUnlockScreen}
                title="Tap to unlock screen"
              >
                {isUnlocking ? (
                  <>
                    <FaUnlock className="unlock-anim-icon" size={15} />
                    <span>Unlocked</span>
                  </>
                ) : (
                  <>
                    <FaLock className="lock-idle-icon" size={14} />
                    <span>Screen Locked • Tap to unlock</span>
                  </>
                )}
              </button>
            </>
          )}

        {/* Mobile Backdrop for Settings / Quality / Speed / Sleep Bottom Sheets (kept INSIDE playerWrapperRef so they render ON TOP in fullscreen!) */}
        {(showSpeedMenu || showSleepMenu || showPlayerSettingsSheet || showQualitySheet) && (
          <div
            className="mobile-sheet-backdrop"
            onClick={() => {
              setShowSpeedMenu(false);
              setShowSleepMenu(false);
              setShowPlayerSettingsSheet(false);
              setShowQualitySheet(false);
              setShowCustomSleepInput(false);
            }}
          />
        )}

        {/* YouTube-Style Quality Selector Bottom Sheet */}
        {showQualitySheet && (
          <div className="sleep-options-dialog mobile-bottom-sheet yt-settings-sheet">
            <div className="sheet-drag-handle" />
            <div className="sheet-header-row">
              <span className="sheet-title">VIDEO QUALITY</span>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => setShowQualitySheet(false)}
                aria-label="Close quality menu"
              >
                ✕
              </button>
            </div>
            <div className="sheet-scroll-list">
              {QUALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`sleep-option-btn yt-setting-item ${selectedQuality === opt.key ? 'active' : ''}`}
                  onClick={() => handleSelectQuality(opt.key)}
                >
                  <span>{opt.label}</span>
                  {selectedQuality === opt.key && <span style={{ color: '#38bdf8', fontWeight: 700 }}>✓</span>}
                </button>
              ))}
              <p style={{ fontSize: '11px', color: '#a1a1aa', padding: '10px 10px 2px', margin: 0, lineHeight: 1.4 }}>
                Note: YouTube&apos;s embedded player treats quality as a preference and may still auto-adjust resolution based on network speed and screen size.
              </p>
            </div>
          </div>
        )}

        {/* YouTube-Style Mobile Player Settings Bottom Sheet (Scrollable & Never Clipped) */}
        {showPlayerSettingsSheet && (
          <div className="sleep-options-dialog mobile-bottom-sheet yt-settings-sheet">
            <div className="sheet-drag-handle" />
            <div className="sheet-header-row">
              <span className="sheet-title">VIDEO SETTINGS</span>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => setShowPlayerSettingsSheet(false)}
                aria-label="Close settings"
              >
                ✕
              </button>
            </div>
            <div className="sheet-scroll-list">
              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={() => {
                  setShowPlayerSettingsSheet(false);
                  setShowQualitySheet(true);
                }}
              >
                <span>⚙️ Quality</span>
                <span style={{ color: '#a1a1aa' }}>
                  {QUALITY_OPTIONS.find((o) => o.key === selectedQuality)?.label.replace(' (recommended)', '') || 'Auto'} &gt;
                </span>
              </button>

              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={() => {
                  setShowPlayerSettingsSheet(false);
                  setShowSpeedMenu(true);
                }}
              >
                <span><MdSpeed size={18} style={{ marginRight: '10px', verticalAlign: 'middle' }} />Playback speed</span>
                <span style={{ color: '#a1a1aa' }}>{playbackRate === 1 ? 'Normal' : `${playbackRate}x`} &gt;</span>
              </button>

              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={handleToggleCaptions}
              >
                <span><span className="yt-cc-inline-badge">CC</span>Captions</span>
                <span style={{ color: captionsEnabled ? '#38bdf8' : '#a1a1aa' }}>
                  {captionsEnabled ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={() => {
                  setShowPlayerSettingsSheet(false);
                  setShowSleepMenu(true);
                }}
              >
                <span><FaMoon size={16} style={{ marginRight: '10px', verticalAlign: 'middle' }} />Sleep timer</span>
                <span style={{ color: '#a1a1aa' }}>
                  {sleepMode === 'end_of_video' ? 'End of video' : sleepRemaining !== null ? formatRemainingSeconds(sleepRemaining) : 'Off'} &gt;
                </span>
              </button>

              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={() => {
                  setIsLooping((prev) => {
                    const next = !prev;
                    toast.info(next ? 'Loop enabled 🔂' : 'Loop disabled');
                    return next;
                  });
                }}
              >
                <span><FaRedo size={15} style={{ marginRight: '10px', verticalAlign: 'middle' }} />Loop video</span>
                <span style={{ color: isLooping ? '#38bdf8' : '#a1a1aa' }}>{isLooping ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={() => {
                  setShowPlayerSettingsSheet(false);
                  handleLockScreen();
                }}
              >
                <span><FaLock size={15} style={{ marginRight: '10px', verticalAlign: 'middle' }} />Lock screen</span>
                <span style={{ color: '#a1a1aa' }}>&gt;</span>
              </button>

              <button
                type="button"
                className="sleep-option-btn yt-setting-item"
                onClick={() => {
                  setShowPlayerSettingsSheet(false);
                  handleActivateMiniplayer();
                }}
              >
                <span><MdPictureInPictureAlt size={17} style={{ marginRight: '10px', verticalAlign: 'middle' }} />Miniplayer</span>
                <span style={{ color: '#a1a1aa' }}>&gt;</span>
              </button>
            </div>
          </div>
        )}

        {/* Fullscreen-compatible Playback Speed Sheet */}
        {isFullscreen && showSpeedMenu && (
          <div className="sleep-options-dialog mobile-bottom-sheet speed-slider-sheet" style={{ zIndex: 10001 }}>
            <div className="sheet-drag-handle" />
            <div className="sheet-header-row">
              <span className="sheet-title">PLAYBACK SPEED</span>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => setShowSpeedMenu(false)}
                aria-label="Close playback speed menu"
              >
                ✕
              </button>
            </div>
            <div className="speed-readout-value">{playbackRate.toFixed(2)}x</div>
            <div className="speed-slider-row">
              <button
                type="button"
                className="speed-step-btn"
                onClick={() => handleSelectPlaybackRate(Math.max(0.25, Number((playbackRate - 0.25).toFixed(2))))}
              >
                −
              </button>
              <input
                type="range"
                min="0.25"
                max="2"
                step="0.05"
                value={playbackRate}
                onChange={(e) => handleSelectPlaybackRate(parseFloat(e.target.value))}
                className="speed-range-input"
              />
              <button
                type="button"
                className="speed-step-btn"
                onClick={() => handleSelectPlaybackRate(Math.min(2, Number((playbackRate + 0.25).toFixed(2))))}
              >
                +
              </button>
            </div>
            <div className="speed-preset-pills">
              {[0.5, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  className={`speed-preset-pill ${Math.abs(playbackRate - rate) < 0.01 ? 'active' : ''}`}
                  onClick={() => handleSelectPlaybackRate(rate)}
                >
                  {rate === 1 ? '1.0' : rate}
                </button>
              ))}
            </div>
          </div>
        )}
        </div>

        {/* 1.75 YouTube-style Playlist / Mix Queue Panel (When watching a Mix/Playlist video) */}
        {currentVideo.playlistId && (() => {
          const baseQueue = videos.filter((v) => v.playlistId === currentVideo.playlistId);
          if (baseQueue.length <= 1) return null;
          const displayQueue = isQueueShuffled
            ? [currentVideo, ...baseQueue.filter((v) => v.id !== currentVideo.id).reverse()]
            : baseQueue;
          return showPlaylistQueue ? (
            <div className="yt-mix-queue-card">
              <div className="yt-mix-queue-header">
                <div className="yt-mix-queue-meta">
                  <div className="yt-mix-queue-title">
                    <span>📡 {currentVideo.playlistTitle || 'Mix Playlist'}</span>
                  </div>
                  <div className="yt-mix-queue-subtitle">
                    Mixes are playlists PheW TuBe makes for you • {baseQueue.length} tracks
                  </div>
                </div>
                <button
                  type="button"
                  className="yt-mix-close-btn"
                  onClick={() => setShowPlaylistQueue(false)}
                  aria-label="Collapse playlist queue"
                >
                  ✕
                </button>
              </div>
              <div className="yt-mix-queue-toolbar">
                <button
                  type="button"
                  className={`yt-mix-tool-btn ${isQueueShuffled ? 'active' : ''}`}
                  onClick={() => setIsQueueShuffled((prev) => !prev)}
                  title="Shuffle queue order"
                >
                  ⇄ {isQueueShuffled ? 'Shuffled' : 'Shuffle'}
                </button>
                <span className="yt-mix-count-label">
                  {baseQueue.findIndex((v) => v.id === currentVideo.id) + 1} / {baseQueue.length}
                </span>
              </div>
              <div className="yt-mix-queue-list">
                {displayQueue.map((item) => {
                  const isActiveItem = item.id === currentVideo.id;
                  return (
                    <div
                      key={item.id}
                      className={`yt-mix-queue-item ${isActiveItem ? 'active' : ''}`}
                      onClick={() => navigate(`/watch/${item.slug || item.id}`)}
                    >
                      <span className="yt-mix-handle">{isActiveItem ? '▶' : '='}</span>
                      <div className="yt-mix-thumb-wrap">
                        <img src={item.thumbnail} alt={item.title} loading="lazy" />
                        <span className="yt-mix-dur">{item.duration}</span>
                      </div>
                      <div className="yt-mix-item-info">
                        <div className="yt-mix-item-title">{item.title}</div>
                        <div className="yt-mix-item-meta">
                          {item.channelName} • {item.views}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="yt-mix-reopen-bar"
              onClick={() => setShowPlaylistQueue(true)}
            >
              <span>📡 {currentVideo.playlistTitle || 'Mix Playlist'}</span>
              <span>Show queue ({baseQueue.length}) ▾</span>
            </button>
          );
        })()}

        {/* 2. Video Title */}
        <h1 className="watch-video-title">{currentVideo.title}</h1>

        {/* 3. Channel Bar & Interactive Action Buttons */}
        <div className="watch-actions-bar">
          <div 
            className="watch-channel-info" 
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(`/channel/${currentVideo.channelId || currentVideo.channelName}`)}
            title={`Visit ${currentVideo.channelName} Channel Page`}
          >
            <img 
              src={currentVideo.channelAvatar} 
              alt={currentVideo.channelName} 
              className="watch-channel-avatar"
            />
            <div className="watch-channel-meta">
              <div className="watch-channel-title-row">
                <span className="watch-channel-name">{currentVideo.channelName}</span>
                {currentVideo.verified && <FaCheckCircle className="verified-badge-icon" />}
              </div>
              <span className="watch-subscriber-count">
                {currentVideo.subscribers || '1M subscribers'}
              </span>
            </div>

            <button
              className={`watch-subscribe-btn ${isSubscribed ? 'subscribed' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleSubscribe(currentVideo.channelName);
              }}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>

          {/* Action Pills */}
          <div className="watch-pill-actions">
            <button 
              className={`watch-action-pill ${isLiked ? 'active' : ''}`}
              onClick={() => toggleLike(currentVideo.id)}
              title={isLiked ? "Unlike video" : "Like video"}
            >
              {isLiked ? <FaHeart color="#ef4444" /> : <FaRegHeart />}
              <span>{isLiked ? 'Liked' : currentVideo.likes || 'Like'}</span>
            </button>

            <button 
              className={`watch-action-pill ${isSaved ? 'active' : ''}`}
              onClick={() => toggleWatchLater(currentVideo.id)}
              title="Save to Watch Later"
            >
              <FaClock color={isSaved ? '#3b82f6' : 'currentColor'} />
              <span>{isSaved ? 'Saved' : 'Watch Later'}</span>
            </button>

            {/* SCREEN LOCK ACTION */}
            <button 
              className="watch-action-pill"
              onClick={handleLockScreen}
              title="Lock screen touches"
            >
              <FaLock />
              <span>Lock</span>
            </button>

            {/* MINIPLAYER ACTION */}
            <button 
              type="button"
              className="watch-action-pill"
              onClick={handleActivateMiniplayer}
              title="Minimize to floating Miniplayer"
            >
              <MdPictureInPictureAlt size={16} />
              <span>Miniplayer</span>
            </button>

            {/* PLAYBACK SPEED ACTION (Persistent menu until clicking elsewhere) */}
            <div style={{ position: 'relative' }} ref={speedMenuRef}>
              <button
                type="button"
                className={`watch-action-pill ${playbackRate !== 1 ? 'active' : ''}`}
                onClick={() => setShowSpeedMenu((prev) => !prev)}
                title="Change playback speed"
                style={playbackRate !== 1 ? { borderColor: '#38bdf8', color: '#38bdf8' } : {}}
              >
                <MdSpeed size={16} />
                <span>{playbackRate === 1 ? 'Speed' : `${playbackRate}x`}</span>
              </button>

              {showSpeedMenu && (
                <div className="sleep-options-dialog mobile-bottom-sheet speed-slider-sheet" style={{ minWidth: '250px' }}>
                  <div className="sheet-drag-handle" />
                  <div className="sheet-header-row">
                    <span className="sheet-title">PLAYBACK SPEED</span>
                    <button
                      type="button"
                      className="sheet-close-btn"
                      onClick={() => setShowSpeedMenu(false)}
                      aria-label="Close playback speed menu"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="speed-readout-value">{playbackRate.toFixed(2)}x</div>
                  <div className="speed-slider-row">
                    <button
                      type="button"
                      className="speed-step-btn"
                      onClick={() => handleSelectPlaybackRate(Math.max(0.25, Number((playbackRate - 0.25).toFixed(2))))}
                      aria-label="Decrease speed"
                    >
                      −
                    </button>
                    <input
                      type="range"
                      min="0.25"
                      max="2"
                      step="0.05"
                      value={playbackRate}
                      onChange={(e) => handleSelectPlaybackRate(parseFloat(e.target.value))}
                      className="speed-range-input"
                      aria-label="Playback speed slider"
                    />
                    <button
                      type="button"
                      className="speed-step-btn"
                      onClick={() => handleSelectPlaybackRate(Math.min(2, Number((playbackRate + 0.25).toFixed(2))))}
                      aria-label="Increase speed"
                    >
                      +
                    </button>
                  </div>
                  <div className="speed-preset-pills">
                    {[0.5, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        className={`speed-preset-pill ${Math.abs(playbackRate - rate) < 0.01 ? 'active' : ''}`}
                        onClick={() => handleSelectPlaybackRate(rate)}
                      >
                        {rate === 1 ? '1.0' : rate}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* SLEEP TIMER ACTION */}
            <div style={{ position: 'relative' }} ref={sleepMenuRef}>
              <button 
                className={`watch-action-pill ${sleepMode !== null ? 'active' : ''}`}
                onClick={() => {
                  setShowSleepMenu(!showSleepMenu);
                  if (showSleepMenu) setShowCustomSleepInput(false);
                }}
                title="Set sleep / shutdown timer"
                style={sleepMode !== null ? { borderColor: '#38bdf8', color: '#38bdf8' } : {}}
              >
                <FaMoon />
                <span>
                  {sleepMode === 'end_of_video'
                    ? 'Sleep (End of video)'
                    : (sleepRemaining !== null ? `Sleep ${formatRemainingSeconds(sleepRemaining)}` : 'Sleep')}
                </span>
              </button>

              {showSleepMenu && (
                <div className="sleep-options-dialog mobile-bottom-sheet" style={{ minWidth: '220px' }}>
                  <div className="sheet-header-row">
                    <span className="sheet-title">SLEEP TIMER</span>
                    <button
                      type="button"
                      className="sheet-close-btn"
                      onClick={() => {
                        setShowSleepMenu(false);
                        setShowCustomSleepInput(false);
                      }}
                      aria-label="Close sleep timer menu"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Option: Till next video / End of video */}
                  <button 
                    className={`sleep-option-btn ${sleepMode === 'end_of_video' ? 'active' : ''}`} 
                    onClick={() => handleSetSleepTimer('end_of_video')}
                  >
                    <span>Till next video (End of video)</span>
                    {sleepMode === 'end_of_video' && <span style={{ fontSize: '12px', color: '#38bdf8' }}>✓</span>}
                  </button>

                  <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.08)', margin: '4px 0' }} />

                  {/* Standard Timers */}
                  {[15, 30, 45, 60].map((mins) => (
                    <button 
                      key={mins}
                      className={`sleep-option-btn ${sleepMode === 'timed' && sleepRemaining === mins * 60 ? 'active' : ''}`} 
                      onClick={() => handleSetSleepTimer(mins)}
                    >
                      <span>{mins} minutes</span>
                    </button>
                  ))}

                  <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.08)', margin: '4px 0' }} />

                  {/* Custom Option */}
                  {!showCustomSleepInput ? (
                    <button 
                      className="sleep-option-btn" 
                      onClick={() => setShowCustomSleepInput(true)}
                    >
                      <span>Custom timer...</span>
                    </button>
                  ) : (
                    <div className="sleep-custom-box">
                      <input 
                        type="number"
                        min="1"
                        max="720"
                        placeholder="Minutes"
                        value={customSleepMinutes}
                        onChange={(e) => setCustomSleepMinutes(e.target.value)}
                        className="sleep-custom-input"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSetCustomSleepTimer();
                        }}
                      />
                      <button 
                        type="button" 
                        className="sleep-custom-btn"
                        onClick={handleSetCustomSleepTimer}
                      >
                        Set
                      </button>
                    </div>
                  )}

                  {/* Turn off option */}
                  {(sleepMode !== null || sleepRemaining !== null) && (
                    <button 
                      className="sleep-option-btn" 
                      style={{ color: '#ef4444', marginTop: '4px', borderTop: '1px solid rgba(239, 68, 68, 0.2)' }} 
                      onClick={() => handleSetSleepTimer(0)}
                    >
                      <span>Turn Off Timer</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <button 
              className="watch-action-pill"
              onClick={handleShare}
              title="Share video link"
            >
              <FaShare />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* 4. Description Box */}
        <div 
          className={`watch-description-box ${isDescriptionExpanded ? 'expanded' : ''}`}
          onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
        >
          <div className="watch-description-stats">
            <span>{currentVideo.views}</span>
            <span>•</span>
            <span>{currentVideo.timestamp}</span>
            <span className="watch-category-tag">#{currentVideo.category.replace(/\s+/g, '')}</span>
          </div>
          <p className="watch-description-text">
            {currentVideo.description}
          </p>
          <span className="watch-description-toggle">
            {isDescriptionExpanded ? 'Show less' : '...more'}
          </span>
        </div>

        {/* 5. TABS: Comments vs Study Notes */}
        <div className="watch-tabs-nav">
          <button 
            className={`watch-tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
            onClick={() => setActiveTab('comments')}
          >
            💬 Comments ({videoComments.length})
          </button>
          <button 
            className={`watch-tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            <FaStickyNote color="#ef4444" /> Study Notes & PDF ({notes.length})
          </button>
        </div>

        {/* 6. TAB CONTENT: STUDY NOTES & 1-CLICK PDF EXPORTER */}
        {activeTab === 'notes' && (
          <div className="study-notes-container">
            <div className="study-notes-topbar">
              <div className="study-notes-title-col">
                <h3>
                  <FaStickyNote color="#ef4444" /> Interactive Revision Notes
                </h3>
                <p>Add timestamped notes while studying. Export directly as a formatted PDF for exams!</p>
              </div>

              {notes.length > 0 && (
                <button className="export-pdf-action-btn" onClick={handleExportPdf}>
                  <FaFilePdf size={14} /> Download Notes as PDF
                </button>
              )}
            </div>

            {/* Note Creation Form */}
            <form onSubmit={handleAddNote} className="add-note-box">
              <input 
                type="text" 
                className="note-time-input" 
                placeholder="mm:ss"
                value={noteTimeInput}
                onChange={(e) => setNoteTimeInput(e.target.value)}
                title="Timestamp (e.g. 02:15)"
              />
              <input 
                type="text" 
                className="note-text-input" 
                placeholder="Write a key concept, formula, or code takeaway..."
                value={noteTextInput}
                onChange={(e) => setNoteTextInput(e.target.value)}
              />
              <button type="submit" className="save-note-btn" disabled={!noteTextInput.trim()}>
                Save Note
              </button>
            </form>

            {/* Notes List with Clickable Timestamps */}
            <div className="notes-list">
              {notes.length === 0 ? (
                <p className="no-comments-msg">No study notes yet. Add your first revision note above!</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="note-item-card">
                    <div className="note-content-left">
                      <button 
                        className="jump-timestamp-pill"
                        onClick={() => handleSeekToNote(note.time)}
                        title="Click to seek video to this timestamp"
                      >
                        ⏱️ {note.time}
                      </button>
                      <p className="note-text-body">{note.text}</p>
                    </div>
                    <button 
                      className="delete-note-btn" 
                      onClick={() => handleDeleteNote(note.id)}
                      title="Delete note"
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 7. TAB CONTENT: COMMENTS SECTION */}
        {activeTab === 'comments' && (
          <div className="watch-comments-section">
            <div className="comments-header">
              <h3>{videoComments.length} Comments</h3>
              <button 
                className="comments-sort-btn"
                onClick={() => setSortBy(sortBy === 'top' ? 'newest' : 'top')}
                title="Change sort order"
              >
                <FaSortAmountDown />
                <span>Sort by ({sortBy === 'top' ? 'Top comments' : 'Newest'})</span>
              </button>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleCommentSubmit} className="comment-input-form">
              <img 
                src={currentUser.avatar || "/images/user_avatar.svg"} 
                alt={currentUser.name} 
                className="comment-author-avatar"
                onError={(e) => {
                  e.currentTarget.src = "/images/user_avatar.svg";
                }}
              />
              <div className="comment-field-wrapper">
                <input
                  ref={commentInputRef}
                  type="text"
                  className="comment-input"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                {commentText && (
                  <div className="comment-form-actions">
                    <button 
                      type="button" 
                      className="comment-cancel-btn"
                      onClick={() => setCommentText('')}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="comment-submit-btn"
                      disabled={!commentText.trim()}
                    >
                      Comment
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* Comment List */}
            <div className="comments-list">
              {sortedComments.length === 0 ? (
                <p className="no-comments-msg">No comments yet. Be the first to start the discussion!</p>
              ) : (
                sortedComments.map((comment) => (
                  <div key={comment.id} className="comment-item">
                    <img src={comment.avatar} alt={comment.author} className="comment-item-avatar" />
                    <div className="comment-item-content">
                      <div className="comment-meta">
                        <span className="comment-author">{comment.author}</span>
                        <span className="comment-timestamp">{comment.timestamp}</span>
                      </div>
                      <p className="comment-text">{comment.text}</p>
                      <div className="comment-item-actions">
                        <button className="comment-like-btn">
                          <FaThumbsUp size={12} />
                          <span>{comment.likes || 0}</span>
                        </button>
                        <button 
                          className="comment-reply-btn"
                          onClick={() => {
                            if (commentInputRef.current) {
                              commentInputRef.current.focus();
                              setCommentText(`@${comment.author} `);
                            }
                          }}
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>

      {/* RIGHT COLUMN: Up-Next Recommendations Queue */}
      <div className="watch-recommendations-column">
        <div className="recommendations-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 className="recommendations-header" style={{ margin: 0 }}>Up Next</h3>
          <div className="autoplay-control-pill" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button 
              type="button" 
              className="play-next-skip-btn" 
              onClick={playNextVideo}
              title="Play next video in queue"
            >
              <FaStepForward size={10} />
            </button>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Autoplay</span>
            <button 
              className={`autoplay-toggle-switch ${isAutoplayEnabled ? 'on' : 'off'}`}
              onClick={toggleAutoplay}
              title={isAutoplayEnabled ? "Autoplay is on" : "Autoplay is off"}
              type="button"
              style={{
                width: '36px',
                height: '20px',
                borderRadius: '10px',
                background: isAutoplayEnabled ? '#3ea6ff' : '#4b5563',
                border: 'none',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background 0.2s ease',
                padding: '2px'
              }}
            >
              <span 
                style={{
                  display: 'block',
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  transform: isAutoplayEnabled ? 'translateX(16px)' : 'translateX(0px)',
                  transition: 'transform 0.2s ease'
                }}
              />
            </button>
          </div>
        </div>

        {/* Dynamic Autoplay Countdown Card (Triggers when video ends) */}
        {autoplayCountdown !== null && recommendations.length > 0 && (
          <div className="autoplay-countdown-card">
            <div className="autoplay-countdown-left">
              <span className="autoplay-spinner-ring">{autoplayCountdown}</span>
              <div>
                <p className="autoplay-next-label">Up next in {autoplayCountdown}s</p>
                <p className="autoplay-next-title">{recommendations[0]?.title}</p>
              </div>
            </div>
            <div className="autoplay-countdown-actions">
              <button 
                type="button" 
                className="autoplay-cancel-btn"
                onClick={() => {
                  setAutoplayCountdown(null);
                  // Mark current video as cancelled so it doesn't repeatedly pop up
                  autoplayTriggeredForVideoRef.current = currentVideo.id;
                }}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="autoplay-playnow-btn"
                onClick={playNextVideo}
              >
                Play Now
              </button>
            </div>
          </div>
        )}

        <div className="recommendations-list">
          {displayedRecommendations.map((item) => (
            <div 
              key={item.id} 
              className="recommendation-card"
              onClick={() => navigate(`/watch/${item.slug || item.id}`)}
            >
              <div className="recommendation-thumb-wrapper">
                <img src={item.thumbnail} alt={item.title} className="recommendation-thumb" />
                <span className="recommendation-duration">{item.duration}</span>
                <div className="recommendation-play-hover">
                  <FaPlay size={10} color="#fff" />
                </div>
                {/* YouTube Red Progress Bar on Recommendation Thumbnail */}
                {videoProgress?.[item.id]?.percent > 0 && (
                  <div className="recommendation-progress-track">
                    <div 
                      className="recommendation-progress-fill" 
                      style={{ width: `${Math.min(100, Math.max(3, videoProgress[item.id].percent))}%` }} 
                    />
                  </div>
                )}
              </div>
              <div className="recommendation-details">
                <h4 className="recommendation-title">{item.title}</h4>
                <div className="recommendation-channel-row">
                  <span>{item.channelName}</span>
                  {item.verified && <FaCheckCircle size={10} className="verified-badge-icon" />}
                </div>
                <div className="recommendation-stats">
                  <span>{item.views}</span>
                  <span>•</span>
                  <span>{item.timestamp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WatchPage;
