import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import { VIDEOS, SHORTS, CATEGORIES, CHANNELS, INITIAL_COMMENTS, slugify } from '../data/videoData';
import { fetchLiveYouTubeVideos } from '../services/youtubeApi';

const AppContext = createContext();

export function AppProvider({ children }) {
  // 1. Uploaded Videos State (Persistent)
  const [uploadedVideos, setUploadedVideos] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_uploaded_videos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 2. Main Videos State (Persistent with User Uploads prepended)
  const [videos, setVideos] = useState(() => {
    try {
      const savedUploads = localStorage.getItem('phew_uploaded_videos');
      const userUploads = savedUploads ? JSON.parse(savedUploads) : [];
      // Combine user-uploaded videos at the top with official dataset
      return [...userUploads, ...VIDEOS];
    } catch {
      return VIDEOS;
    }
  });

  const [shorts] = useState(SHORTS);
  const [categories] = useState(CATEGORIES);
  const [channels, setChannels] = useState(CHANNELS);

  // 3. Navigation & UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Autoplay State (Functional across Settings & Watch Page)
  const [isAutoplayEnabled, setIsAutoplayEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_autoplay');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const toggleAutoplay = useCallback(() => {
    setIsAutoplayEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('phew_autoplay', JSON.stringify(next));
      toast.info(`Autoplay ${next ? 'Enabled' : 'Disabled'}`, { toastId: 'ap_toast' });
      return next;
    });
  }, []);

  // Persistent Video Playback Resume Progress ({ [videoId]: { currentTime, duration, percent } })
  const [videoProgress, setVideoProgress] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_video_progress');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const saveVideoProgress = useCallback((videoId, currentTime, duration) => {
    if (!videoId || !duration || duration <= 0) return;
    const percent = Math.min(100, Math.round((currentTime / duration) * 100));
    setVideoProgress((prev) => {
      // Prevent infinite re-renders if progress has barely changed
      if (prev[videoId] && prev[videoId].percent === percent && Math.abs((prev[videoId].currentTime || 0) - currentTime) < 4) {
        return prev;
      }
      const updated = {
        ...prev,
        [videoId]: {
          currentTime: Math.round(currentTime),
          duration: Math.round(duration),
          percent,
          updatedAt: Date.now()
        }
      };
      try {
        localStorage.setItem('phew_video_progress', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  // Interactive Modals State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  // Notifications State (Persistent - only generated when new content is added)
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_notifications_v3');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('phew_notifications_v3', JSON.stringify(notifications));
  }, [notifications]);

  // 4. User Authentication State (Persistent)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_current_user');
      return saved ? JSON.parse(saved) : {
        name: 'G15 Student',
        email: 'g15@chitkara.edu.in',
        avatar: '/images/user_avatar.svg',
        isLoggedIn: false
      };
    } catch {
      return { name: 'G15 Student', email: 'g15@chitkara.edu.in', avatar: '/images/user_avatar.svg', isLoggedIn: false };
    }
  });

  // Registered Users List (Persistent in LocalStorage for Viva demo)
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_registered_users');
      return saved ? JSON.parse(saved) : [
        { username: 'Kishan', email: 'kishan@phew.tube', password: '123' },
        { username: 'Kanav', email: 'kanav@phew.tube', password: '123' }
      ];
    } catch {
      return [
        { username: 'Kishan', email: 'kishan@phew.tube', password: '123' },
        { username: 'Kanav', email: 'kanav@phew.tube', password: '123' }
      ];
    }
  });

  useEffect(() => {
    localStorage.setItem('phew_registered_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  // 5. Liked Videos State (Persistent)
  const [likedVideoIds, setLikedVideoIds] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_liked_videos');
      return saved ? JSON.parse(saved) : ['v1', 'v4', 'v6', 's1'];
    } catch {
      return ['v1', 'v4', 'v6', 's1'];
    }
  });

  // 6. Watch Later State (Persistent)
  const [watchLaterIds, setWatchLaterIds] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_watch_later');
      return saved ? JSON.parse(saved) : ['v2', 'v10', 'v14', 'v15'];
    } catch {
      return ['v2', 'v10', 'v14', 'v15'];
    }
  });

  // 7. Subscribed Channels State (Persistent - strictly platform channels)
  const DEFAULT_SUBSCRIBED_CHANNELS = [
    'Goldmines',
    'Chai aur Code',
    'Samay Raina',
    'freeCodeCamp.org',
    'MrBeast',
    'Techno Gamerz',
    'Tips Punjabi',
    'Bd Turjoul'
  ];

  const [subscribedChannels, setSubscribedChannels] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_platform_subscribed_channels_v2');
      if (saved) return JSON.parse(saved);
      return DEFAULT_SUBSCRIBED_CHANNELS;
    } catch {
      return DEFAULT_SUBSCRIBED_CHANNELS;
    }
  });

  useEffect(() => {
    localStorage.setItem('phew_platform_subscribed_channels_v2', JSON.stringify(subscribedChannels));
  }, [subscribedChannels]);

  // Blue dot mechanism: Tracks platform channels with newly added videos
  const DEFAULT_CHANNELS_WITH_NEW_CONTENT = [
    'Goldmines',
    'Tips Punjabi',
    'Bd Turjoul',
    'Shemaroo Filmi Gaane',
    'Gulzaar Songs'
  ];

  const [channelsWithNewContent, setChannelsWithNewContent] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_platform_channels_with_new_content_v2');
      return saved ? JSON.parse(saved) : DEFAULT_CHANNELS_WITH_NEW_CONTENT;
    } catch {
      return DEFAULT_CHANNELS_WITH_NEW_CONTENT;
    }
  });

  useEffect(() => {
    localStorage.setItem('phew_platform_channels_with_new_content_v2', JSON.stringify(channelsWithNewContent));
  }, [channelsWithNewContent]);

  const hasChannelNewContent = (channelName) => {
    return channelsWithNewContent.includes(channelName);
  };

  const markChannelAsRead = (channelName) => {
    setChannelsWithNewContent((prev) => prev.filter((name) => name !== channelName));
  };

  // 8. Watch History State (Persistent)
  const [watchHistory, setWatchHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_watch_history');
      return saved ? JSON.parse(saved) : [
        { id: 'v1', watchedAt: 'Today' },
        { id: 'v4', watchedAt: 'Yesterday' },
        { id: 'v2', watchedAt: '3 days ago' }
      ];
    } catch {
      return [
        { id: 'v1', watchedAt: 'Today' },
        { id: 'v4', watchedAt: 'Yesterday' }
      ];
    }
  });

  // 9. Video Comments State (Persistent)
  const [comments, setComments] = useState(() => {
    try {
      const saved = localStorage.getItem('phew_comments');
      return saved ? JSON.parse(saved) : INITIAL_COMMENTS;
    } catch {
      return INITIAL_COMMENTS;
    }
  });

  // Cross-Device Sync State
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced'
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const skipNextSyncRef = useRef(false);

  // Theme State (Dark / Light)
  // Floating Miniplayer State (YouTube-style picture-in-picture)
  const [miniPlayerVideo, setMiniPlayerVideo] = useState(null);
  const [isMiniPlayerActive, setIsMiniPlayerActive] = useState(false);
  const [miniPlayerTime, setMiniPlayerTime] = useState(0);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('phew_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('phew_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // 10. YouTube Data API v3 Live Integration State
  const [youtubeApiKey, setYoutubeApiKey] = useState(() => {
    return localStorage.getItem('phew_yt_api_key') || '';
  });
  const [isLiveApiEnabled, setIsLiveApiEnabled] = useState(() => {
    return localStorage.getItem('phew_live_api_enabled') === 'true';
  });
  const [isApiLoading, setIsApiLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('phew_yt_api_key', youtubeApiKey);
  }, [youtubeApiKey]);

  useEffect(() => {
    localStorage.setItem('phew_live_api_enabled', isLiveApiEnabled ? 'true' : 'false');
  }, [isLiveApiEnabled]);

  // Handler: Fetch Live YouTube Videos via YouTube Data API v3
  const fetchLiveYouTube = async (searchKeyword = 'React JS projects') => {
    if (!youtubeApiKey || !youtubeApiKey.trim()) {
      toast.warning('Please enter a YouTube Data API v3 Key in Settings first!', { toastId: 'yt_key_missing' });
      return { success: false, error: 'API Key missing' };
    }

    setIsApiLoading(true);
    toast.info(`Fetching live videos for "${searchKeyword}" from YouTube API...`, { toastId: 'yt_fetching' });

    const result = await fetchLiveYouTubeVideos(searchKeyword, youtubeApiKey, 12);
    setIsApiLoading(false);

    if (result.success && result.videos.length > 0) {
      setVideos((prev) => {
        const existingIds = new Set(prev.map((v) => v.id));
        const newOnes = result.videos.filter((v) => !existingIds.has(v.id));
        return [...newOnes, ...prev];
      });
      toast.success(`✓ Loaded ${result.videos.length} live YouTube videos!`, { toastId: 'yt_live_success' });
      return result;
    } else {
      toast.error(result.error || 'Could not fetch from YouTube API (check quota/key). Operating in curated mode.', { toastId: 'yt_live_error' });
      return result;
    }
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('phew_uploaded_videos', JSON.stringify(uploadedVideos));
  }, [uploadedVideos]);

  useEffect(() => {
    localStorage.setItem('phew_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('phew_liked_videos', JSON.stringify(likedVideoIds));
  }, [likedVideoIds]);

  useEffect(() => {
    localStorage.setItem('phew_watch_later', JSON.stringify(watchLaterIds));
  }, [watchLaterIds]);

  useEffect(() => {
    localStorage.setItem('phew_subscribed_channels', JSON.stringify(subscribedChannels));
  }, [subscribedChannels]);

  useEffect(() => {
    localStorage.setItem('phew_watch_history', JSON.stringify(watchHistory));
  }, [watchHistory]);

  useEffect(() => {
    localStorage.setItem('phew_comments', JSON.stringify(comments));
  }, [comments]);

  // Handler: Toggle Like
  const toggleLike = (id) => {
    setLikedVideoIds((prev) => {
      const isLiked = prev.includes(id);
      return isLiked ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  // Handler: Toggle Watch Later
  const toggleWatchLater = (id) => {
    const isSaved = watchLaterIds.includes(id);
    if (isSaved) {
      toast.info('Removed from Watch Later', { toastId: `wl_${id}` });
      setWatchLaterIds((prev) => prev.filter((item) => item !== id));
    } else {
      toast.success('Saved to Watch Later 🕒', { toastId: `wl_${id}` });
      setWatchLaterIds((prev) => [...prev, id]);
    }
  };

  // Handler: Toggle Subscribe
  const toggleSubscribe = (channelName) => {
    const isSubbed = subscribedChannels.includes(channelName);
    if (isSubbed) {
      toast.info(`Unsubscribed from ${channelName}`, { toastId: `sub_${channelName}` });
      setSubscribedChannels((prev) => prev.filter((name) => name !== channelName));
    } else {
      toast.success(`Subscribed to ${channelName} 🔔`, { toastId: `sub_${channelName}` });
      setSubscribedChannels((prev) => [...prev, channelName]);
    }
  };

  // Handler: Upload Video with File Explorer support
  const uploadVideo = (newVideo) => {
    const cleanTitle = (newVideo.title || 'Community Video').trim();
    const videoObj = {
      id: 'v_user_' + Date.now(),
      slug: slugify(cleanTitle) || ('user-video-' + Date.now()),
      isUserUpload: true,
      title: cleanTitle,
      thumbnail: newVideo.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      duration: newVideo.duration || '04:15',
      views: '0 views',
      timestamp: 'Just now',
      channelName: currentUser.isLoggedIn ? currentUser.name : 'Group G15 (You)',
      channelAvatar: currentUser.isLoggedIn ? currentUser.avatar : '/images/user_avatar.svg',
      channelId: 'ch_user',
      category: newVideo.category || 'React JS',
      videoUrl: newVideo.videoUrl || 'https://www.youtube.com/watch?v=k3G_n_L2B3g',
      youtubeId: newVideo.youtubeId || 'k3G_n_L2B3g',
      localFileUrl: newVideo.localFileUrl || null,
      fileName: newVideo.fileName || null,
      fileSize: newVideo.fileSize || null,
      verified: true,
      likes: '0',
      subscribers: '1.2K subscribers',
      description: newVideo.description || 'Uploaded community project video for PheW TuBe Evaluation-II.'
    };

    setUploadedVideos((prev) => [videoObj, ...prev]);
    setVideos((prev) => [videoObj, ...prev]);
    // Indicate newly added content with blue dot
    const targetChannel = videoObj.channelName || (currentUser.isLoggedIn ? currentUser.name : 'Group G15 (You)');
    setChannelsWithNewContent((prev) => Array.from(new Set([targetChannel, ...prev])));

    // Create notification when new content is added
    const newNotif = {
      id: 'notif_' + Date.now(),
      title: `${targetChannel} uploaded: ${cleanTitle}`,
      time: 'Just now',
      unread: true,
      videoId: videoObj.slug || videoObj.id
    };
    setNotifications((prev) => [newNotif, ...prev]);
    toast.success('Video uploaded successfully to PheW TuBe! 🎬', { toastId: 'video_uploaded' });
    setIsUploadOpen(false);
    return videoObj;
  };

  // Handler: Delete Uploaded Video
  const deleteUploadedVideo = (videoId) => {
    setUploadedVideos((prev) => prev.filter((v) => v.id !== videoId));
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    toast.info('Video removed from Your Uploads', { toastId: `del_${videoId}` });
  };

  // Handler: Mark all notifications read
  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success('All notifications marked as read', { toastId: 'notif_read' });
  };

  // Handler: Add to History when video opened
  const addToHistory = useCallback((videoId) => {
    if (!videoId) return;
    setWatchHistory((prev) => {
      if (prev.length > 0 && prev[0].id === videoId) return prev;
      const filtered = prev.filter((item) => item.id !== videoId);
      return [{ id: videoId, watchedAt: 'Just now' }, ...filtered];
    });
  }, []);

  // Handler: Clear History
  const clearHistory = () => {
    setWatchHistory([]);
    toast.info('Watch history cleared', { toastId: 'hist_cleared' });
  };

  // Handler: Add Comment to a Video
  const addComment = (videoId, text) => {
    if (!text.trim()) return;
    const newComment = {
      id: 'c_' + Date.now(),
      author: currentUser.isLoggedIn ? currentUser.name : 'Chitkara Student (Guest)',
      avatar: currentUser.isLoggedIn ? currentUser.avatar : '/images/user_avatar.svg',
      timestamp: 'Just now',
      text: text.trim(),
      likes: 0,
      replies: 0
    };

    setComments((prev) => ({
      ...prev,
      [videoId]: [newComment, ...(prev[videoId] || [])]
    }));

    toast.success('Comment posted successfully! 💬', { toastId: 'comment_added' });
  };

  // Build snapshot of user's personal feed & preferences for Cross-Device Sync
  const buildUserSyncSnapshot = useCallback(() => ({
    likedVideoIds,
    watchLaterIds,
    subscribedChannels,
    watchHistory,
    videoProgress,
    uploadedVideos,
    comments,
    selectedCategory,
    theme,
    isAutoplayEnabled,
    updatedAt: Date.now()
  }), [
    likedVideoIds,
    watchLaterIds,
    subscribedChannels,
    watchHistory,
    videoProgress,
    uploadedVideos,
    comments,
    selectedCategory,
    theme,
    isAutoplayEnabled
  ]);

  const applySyncedSnapshot = useCallback((data) => {
    if (!data || typeof data !== 'object') return;
    skipNextSyncRef.current = true;
    if (Array.isArray(data.likedVideoIds)) setLikedVideoIds(data.likedVideoIds);
    if (Array.isArray(data.watchLaterIds)) setWatchLaterIds(data.watchLaterIds);
    if (Array.isArray(data.subscribedChannels)) setSubscribedChannels(data.subscribedChannels);
    if (Array.isArray(data.watchHistory)) setWatchHistory(data.watchHistory);
    if (data.videoProgress && typeof data.videoProgress === 'object') setVideoProgress(data.videoProgress);
    if (Array.isArray(data.uploadedVideos)) {
      setUploadedVideos(data.uploadedVideos);
      setVideos([...data.uploadedVideos, ...VIDEOS]);
    }
    if (data.comments && typeof data.comments === 'object') setComments(data.comments);
    if (typeof data.selectedCategory === 'string') setSelectedCategory(data.selectedCategory);
    if (data.theme === 'dark' || data.theme === 'light') setTheme(data.theme);
    if (typeof data.isAutoplayEnabled === 'boolean') {
      setIsAutoplayEnabled(data.isAutoplayEnabled);
      localStorage.setItem('phew_autoplay', JSON.stringify(data.isAutoplayEnabled));
    }
  }, []);

  const syncAccountToCloud = useCallback(async (email, snapshot) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return;
    try {
      localStorage.setItem(`phew_sync_${cleanEmail}`, JSON.stringify(snapshot));
      setSyncStatus('syncing');
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, data: snapshot })
      });
      if (res.ok) {
        setSyncStatus('synced');
        setLastSyncedAt(snapshot.updatedAt || Date.now());
      } else {
        setSyncStatus('synced');
        setLastSyncedAt(snapshot.updatedAt || Date.now());
      }
    } catch {
      setSyncStatus('synced');
      setLastSyncedAt(snapshot.updatedAt || Date.now());
    }
  }, []);

  // Auto-sync signed-in user's feed & data across devices whenever state changes
  useEffect(() => {
    if (!currentUser?.isLoggedIn || !currentUser?.email) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      syncAccountToCloud(currentUser.email, buildUserSyncSnapshot());
    }, 800);
    return () => clearTimeout(timer);
  }, [currentUser?.isLoggedIn, currentUser?.email, buildUserSyncSnapshot, syncAccountToCloud]);

  // Handler: OTP Passwordless Login with Cross-Device Sync
  const otpLoginUser = async ({ name, email }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];

    const updatedUser = {
      name: cleanName,
      email: cleanEmail,
      avatar: '/images/user_avatar.svg',
      isLoggedIn: true
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('phew_current_user', JSON.stringify(updatedUser));

    // Save in registeredUsers for quick switching
    setRegisteredUsers((prev) => {
      const exists = prev.some((u) => (u.email || '').toLowerCase() === cleanEmail);
      const next = exists
        ? prev.map((u) => ((u.email || '').toLowerCase() === cleanEmail ? { ...u, username: cleanName } : u))
        : [{ username: cleanName, email: cleanEmail, password: 'otp' }, ...prev];
      localStorage.setItem('phew_registered_users', JSON.stringify(next));
      return next;
    });

    setSyncStatus('syncing');
    let remoteData = null;
    try {
      const res = await fetch(`/api/sync?email=${encodeURIComponent(cleanEmail)}`);
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && json?.data) remoteData = json.data;
      }
    } catch {}

    let localData = null;
    try {
      const raw = localStorage.getItem(`phew_sync_${cleanEmail}`);
      if (raw) localData = JSON.parse(raw);
    } catch {}

    const chosen =
      remoteData && localData
        ? (Number(remoteData.updatedAt || 0) >= Number(localData.updatedAt || 0) ? remoteData : localData)
        : (remoteData || localData);

    if (chosen) {
      applySyncedSnapshot(chosen);
      setSyncStatus('synced');
      setLastSyncedAt(chosen.updatedAt || Date.now());
      toast.success(`Welcome back, ${cleanName}! Feed & data synced 🔄`, { toastId: 'otp_sync_success' });
    } else {
      const initialSnapshot = buildUserSyncSnapshot();
      await syncAccountToCloud(cleanEmail, initialSnapshot);
      toast.success(`Signed in as ${cleanName}! Cross-device sync enabled 🚀`, { toastId: 'otp_new_success' });
    }

    setIsAuthModalOpen(false);
  };

  // Handler: User Login
  const loginUser = (userData, isNewUser = false) => {
    const updatedUser = {
      name: userData.name || 'G15 Team Member',
      email: userData.email,
      avatar: '/images/user_avatar.svg',
      isLoggedIn: true
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('phew_current_user', JSON.stringify(updatedUser));
    setIsAuthModalOpen(false);
    
    if (isNewUser) {
      toast.success('Begin your journey of exploration! 🚀', { toastId: 'reg_success' });
    } else {
      toast.success(`Welcome back, ${userData.name || 'User'}! 🎉`, { toastId: 'login_success' });
    }
  };

  // Handler: User Sign Up with duplicate registration check
  const registerUser = ({ username, email, password }) => {
    const cleanUser = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Check if user already registered with same username or email
    const existing = registeredUsers.find(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase() || (u.email && u.email.toLowerCase() === cleanEmail)
    );

    if (existing) {
      toast.warning('User already registered! Please sign in with your credentials.', { toastId: 'already_reg' });
      return { success: false, error: 'User already registered' };
    }

    const newUser = { username: cleanUser, email: cleanEmail, password };
    const updated = [...registeredUsers, newUser];
    setRegisteredUsers(updated);
    localStorage.setItem('phew_registered_users', JSON.stringify(updated));

    loginUser({ name: cleanUser, email: cleanEmail }, true);
    return { success: true, user: newUser };
  };

  // Handler: Clear all saved profiles & sessions from Local Storage (Viva demonstration)
  const clearAllProfiles = () => {
    localStorage.removeItem('phew_registered_users');
    localStorage.removeItem('phew_current_user');
    setRegisteredUsers([]);
    setCurrentUser({
      name: 'Guest User',
      email: '',
      avatar: '/images/user_avatar.svg',
      isLoggedIn: false
    });
    toast.info('All saved profiles & session cleared from Local Storage! 🧹', { toastId: 'profiles_cleared' });
  };

  // Handler: User Logout
  const logoutUser = () => {
    const guestUser = {
      name: 'Guest User',
      email: '',
      avatar: '/images/user_avatar.svg',
      isLoggedIn: false
    };
    setCurrentUser(guestUser);
    localStorage.setItem('phew_current_user', JSON.stringify(guestUser));
    toast.info('Logged out successfully. You can sign in with another account.', { toastId: 'logout_info' });
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  const value = {
    videos,
    shorts,
    categories,
    channels,
    uploadedVideos,
    uploadVideo,
    deleteUploadedVideo,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    isSidebarExpanded,
    setIsSidebarExpanded,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isAutoplayEnabled,
    toggleAutoplay,
    theme,
    toggleTheme,
    isUploadOpen,
    setIsUploadOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    isHelpOpen,
    setIsHelpOpen,
    isFeedbackOpen,
    setIsFeedbackOpen,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    currentUser,
    miniPlayerVideo,
    setMiniPlayerVideo,
    isMiniPlayerActive,
    setIsMiniPlayerActive,
    miniPlayerTime,
    setMiniPlayerTime,
    likedVideoIds,
    watchLaterIds,
    subscribedChannels,
    channelsWithNewContent,
    hasChannelNewContent,
    markChannelAsRead,
    watchHistory,
    videoProgress,
    saveVideoProgress,
    comments,
    toggleLike,
    toggleWatchLater,
    toggleSubscribe,
    addToHistory,
    clearHistory,
    addComment,
    loginUser,
    otpLoginUser,
    logoutUser,
    syncStatus,
    lastSyncedAt,
    registeredUsers,
    registerUser,
    clearAllProfiles,
    youtubeApiKey,
    setYoutubeApiKey,
    isLiveApiEnabled,
    setIsLiveApiEnabled,
    isApiLoading,
    fetchLiveYouTube
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
export default AppContext;
