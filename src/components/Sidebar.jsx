import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  MdHome, 
  MdOutlineSubscriptions, 
  MdHistory, 
  MdOutlinePlaylistPlay, 
  MdOutlineWatchLater, 
  MdOutlineMusicNote, 
  MdOutlineFeed, 
  MdPodcasts, 
  MdOutlineOutlinedFlag, 
  MdOutlineFeedback,
  MdOutlineMovie
} from 'react-icons/md';
import { SiYoutubeshorts, SiYoutubemusic } from 'react-icons/si';
import { AiOutlineLike } from 'react-icons/ai';
import { HiOutlineFire } from 'react-icons/hi2';
import { IoGameControllerOutline, IoSettingsOutline, IoHelpCircleOutline } from 'react-icons/io5';
import { TfiCup } from 'react-icons/tfi';
import { RiVideoLine, RiRadioLine } from 'react-icons/ri';
import { FaYoutube } from 'react-icons/fa';
import { TbBrandYoutubeKids } from 'react-icons/tb';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

function Sidebar() {
  const { 
    isSidebarExpanded, 
    channels, 
    subscribedChannels, 
    hasChannelNewContent,
    markChannelAsRead,
    setSearchQuery,
    setSelectedCategory,
    setIsSettingsOpen,
    setIsHelpOpen,
    setIsFeedbackOpen
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const handleResetHome = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const handleChannelClick = (channel) => {
    markChannelAsRead(channel.name);
    navigate(`/channel/${channel.id}`);
  };

  const handleExploreCategory = (category, routePath) => {
    setSelectedCategory(category);
    setSearchQuery('');
    navigate(routePath);
  };

  // Resolve subscribed channel objects (STRICTLY channels that exist on our platform)
  const subscribedChannelObjects = subscribedChannels
    .map((name) => channels.find((c) => c.name.toLowerCase() === name.toLowerCase()))
    .filter(Boolean);

  return (
    <aside className={`sidebar ${isSidebarExpanded ? 'expanded' : 'collapsed'}`}>
      {/* 1. Main Navigation: Strictly Home, Shorts, Channels */}
      <div className="sidebar-section">
        <Link 
          to="/" 
          className={`sidebar-item ${currentPath === '/' || currentPath === '/home' ? 'active' : ''}`}
          onClick={handleResetHome}
          title="Home"
        >
          <MdHome size={22} />
          {isSidebarExpanded && <span>Home</span>}
        </Link>

        <Link 
          to="/shorts" 
          className={`sidebar-item ${currentPath === '/shorts' ? 'active' : ''}`}
          title="Shorts"
        >
          <SiYoutubeshorts size={20} />
          {isSidebarExpanded && <span>Shorts</span>}
        </Link>

        <Link 
          to="/channels" 
          className={`sidebar-item ${currentPath === '/channels' ? 'active' : ''}`}
          title="Browse all platform channels"
        >
          <RiRadioLine size={20} />
          {isSidebarExpanded && <span>Channels</span>}
        </Link>

        {!isSidebarExpanded && (
          <Link 
            to="/subscriptions" 
            className={`sidebar-item ${currentPath === '/subscriptions' ? 'active' : ''}`}
            title="Subscriptions"
          >
            <MdOutlineSubscriptions size={20} />
          </Link>
        )}
      </div>

      {isSidebarExpanded && <div className="sidebar-divider" />}

      {/* 2. Subscriptions Section: Real-YouTube Subscriptions with Blue Dots & YouTube Link */}
      {isSidebarExpanded && (
        <div className="sidebar-section">
          <div 
            className="sidebar-heading sidebar-heading-clickable"
            onClick={() => navigate('/subscriptions')}
            title="View all Subscriptions"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span>Subscriptions</span>
            <span style={{ fontSize: '13px', fontWeight: 'bold' }}>&gt;</span>
          </div>

          <div className="sidebar-channels-scroll" style={{ maxHeight: '280px', overflowY: 'auto' }}>
            {subscribedChannelObjects.map((channel) => {
              const hasNew = hasChannelNewContent(channel.name);
              return (
                <div 
                  key={channel.id} 
                  className="channel-item sidebar-sub-channel-row"
                  title={`${channel.name} (${channel.subscribers || ''})`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                    gap: '10px'
                  }}
                  onClick={() => handleChannelClick(channel)}
                >
                  <img 
                    src={channel.thumbnail} 
                    alt={channel.name} 
                    className="channel-img-sm"
                    style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <span 
                    className="channel-title"
                    style={{ 
                      flex: 1, 
                      fontSize: '14px', 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis',
                      fontWeight: 500
                    }}
                  >
                    {channel.name}
                  </span>

                  {/* YouTube Notification Blue Dot: Indicates newly added content */}
                  {hasNew && (
                    <span 
                      className="unread-channel-dot" 
                      title="New video added in channel!" 
                    />
                  )}

                  {/* Icon to jump straight to channel on real YouTube */}
                  <button
                    type="button"
                    className="channel-yt-ext-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(channel.channelUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(channel.name)}`, '_blank');
                    }}
                    title={`Open ${channel.name} on YouTube`}
                    aria-label={`Open ${channel.name} on YouTube`}
                  >
                    <FaYoutube size={17} color="#ff0000" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isSidebarExpanded && <div className="sidebar-divider" />}

      {/* 3. You / Library Section */}
      {isSidebarExpanded && (
        <div className="sidebar-section">
          <div className="sidebar-heading">You &gt;</div>
          <Link 
            to="/history" 
            className={`sidebar-item ${currentPath === '/history' ? 'active' : ''}`}
          >
            <MdHistory size={20} />
            <span>History</span>
          </Link>
          <Link 
            to="/my-uploads" 
            className={`sidebar-item ${currentPath === '/my-uploads' ? 'active' : ''}`}
          >
            <RiVideoLine size={20} />
            <span>Your Videos</span>
          </Link>
          <Link 
            to="/playlists" 
            className={`sidebar-item ${currentPath === '/playlists' ? 'active' : ''}`}
          >
            <MdOutlinePlaylistPlay size={20} />
            <span>Playlists</span>
          </Link>
          <Link 
            to="/watch-later" 
            className={`sidebar-item ${currentPath === '/watch-later' ? 'active' : ''}`}
          >
            <MdOutlineWatchLater size={20} />
            <span>Watch Later</span>
          </Link>
          <Link 
            to="/liked" 
            className={`sidebar-item ${currentPath === '/liked' ? 'active' : ''}`}
          >
            <AiOutlineLike size={20} />
            <span>Liked Videos</span>
          </Link>
        </div>
      )}

      {isSidebarExpanded && <div className="sidebar-divider" />}

      {/* 4. Explore Section */}
      {isSidebarExpanded && (
        <div className="sidebar-section">
          <div className="sidebar-heading">Explore</div>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/trending' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('All', '/trending')}
          >
            <HiOutlineFire size={20} />
            <span>Trending</span>
          </button>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/entertainment' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('Entertainment', '/entertainment')}
          >
            <MdOutlineMovie size={20} />
            <span>Entertainment</span>
          </button>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/music' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('Music', '/music')}
          >
            <MdOutlineMusicNote size={20} />
            <span>Music</span>
          </button>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/gaming' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('Gaming', '/gaming')}
          >
            <IoGameControllerOutline size={20} />
            <span>Gaming</span>
          </button>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/news' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('News', '/news')}
          >
            <MdOutlineFeed size={20} />
            <span>News</span>
          </button>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/sports' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('Sports', '/sports')}
          >
            <TfiCup size={19} />
            <span>Sports</span>
          </button>
          <button 
            type="button"
            className={`sidebar-item btn-item ${currentPath === '/podcasts' ? 'active' : ''}`}
            onClick={() => handleExploreCategory('Podcasts', '/podcasts')}
          >
            <MdPodcasts size={20} />
            <span>Podcasts</span>
          </button>
        </div>
      )}

      {isSidebarExpanded && <div className="sidebar-divider" />}

      {/* 5. More from YouTube Section */}
      {isSidebarExpanded && (
        <div className="sidebar-section">
          <div className="sidebar-heading">More from YouTube</div>
          <a 
            href="https://www.youtube.com/premium" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="sidebar-item"
            title="YouTube Premium"
          >
            <FaYoutube size={19} color="#ff0000" />
            <span>YouTube Premium</span>
          </a>
          <a 
            href="https://music.youtube.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="sidebar-item"
            title="YouTube Music"
          >
            <SiYoutubemusic size={18} color="#ff0000" />
            <span>YouTube Music</span>
          </a>
          <a 
            href="https://www.youtubekids.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="sidebar-item"
            title="YouTube Kids"
          >
            <TbBrandYoutubeKids size={19} color="#ff0000" />
            <span>YouTube Kids</span>
          </a>
        </div>
      )}

      {isSidebarExpanded && <div className="sidebar-divider" />}

      {/* 6. Settings / Footer Section */}
      {isSidebarExpanded && (
        <div className="sidebar-section footer-section">
          <div 
            className="sidebar-item clickable-item"
            onClick={() => setIsSettingsOpen(true)}
            title="Open App Settings"
          >
            <IoSettingsOutline size={19} />
            <span>Settings</span>
          </div>
          <div 
            className="sidebar-item clickable-item"
            onClick={() => {
              navigate('/history');
              toast.info('Viewing Watch History report 📊', { toastId: 'rep_hist' });
            }}
            title="View Watch History Report"
          >
            <MdOutlineOutlinedFlag size={19} />
            <span>Report history</span>
          </div>
          <div 
            className="sidebar-item clickable-item"
            onClick={() => setIsHelpOpen(true)}
            title="Help & Keyboard Shortcuts"
          >
            <IoHelpCircleOutline size={19} />
            <span>Help</span>
          </div>
          <div 
            className="sidebar-item clickable-item"
            onClick={() => setIsFeedbackOpen(true)}
            title="Send Feedback"
          >
            <MdOutlineFeedback size={19} />
            <span>Send feedback</span>
          </div>

          <div className="sidebar-credits">
            <p>© 2026 PheW TuBe</p>
            <p className="credit-tag">Group G15 (PID-17)</p>
          </div>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
