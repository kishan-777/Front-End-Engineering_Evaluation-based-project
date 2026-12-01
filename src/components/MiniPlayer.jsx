import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdOpenInFull, MdClose, MdPictureInPictureAlt } from 'react-icons/md';
import { useApp } from '../context/AppContext';

function MiniPlayer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    miniPlayerVideo, 
    isMiniPlayerActive, 
    setIsMiniPlayerActive, 
    miniPlayerTime 
  } = useApp();

  const [isHovered, setIsHovered] = useState(false);

  // Do not show miniplayer if inactive, if no video, or if currently on a watch page
  if (!isMiniPlayerActive || !miniPlayerVideo || location.pathname.startsWith('/watch/')) {
    return null;
  }

  const handleExpand = (e) => {
    e.stopPropagation();
    setIsMiniPlayerActive(false);
    navigate(`/watch/${miniPlayerVideo.slug || miniPlayerVideo.id}`);
  };

  const handleClose = (e) => {
    e.stopPropagation();
    setIsMiniPlayerActive(false);
  };

  return (
    <div 
      className={`phew-miniplayer-container ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleExpand}
      title="Click to expand to full player"
    >
      {/* Top Header Bar */}
      <div className="miniplayer-top-bar" onClick={(e) => e.stopPropagation()}>
        <span className="miniplayer-tag">
          <MdPictureInPictureAlt size={15} />
          <span>Miniplayer</span>
        </span>
        <div className="miniplayer-actions">
          <button 
            type="button" 
            className="miniplayer-btn expand-btn" 
            onClick={handleExpand}
            title="Expand to full watch page"
          >
            <MdOpenInFull size={14} />
          </button>
          <button 
            type="button" 
            className="miniplayer-btn close-btn" 
            onClick={handleClose}
            title="Close miniplayer"
          >
            <MdClose size={17} />
          </button>
        </div>
      </div>

      {/* Embedded Video Frame */}
      <div className="miniplayer-video-box">
        <iframe
          className="miniplayer-iframe"
          src={`https://www.youtube.com/embed/${miniPlayerVideo.youtubeId}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&start=${miniPlayerTime || 0}`}
          title={miniPlayerVideo.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      {/* Bottom Info Row */}
      <div className="miniplayer-info-bar">
        <div className="miniplayer-text-wrap">
          <h4 className="miniplayer-title" title={miniPlayerVideo.title}>
            {miniPlayerVideo.title}
          </h4>
          <p className="miniplayer-channel">{miniPlayerVideo.channelName}</p>
        </div>
        <button 
          type="button" 
          className="miniplayer-expand-pill" 
          onClick={handleExpand}
          title="Expand video"
        >
          <MdOpenInFull size={12} />
          <span>Expand</span>
        </button>
      </div>
    </div>
  );
}

export default MiniPlayer;
