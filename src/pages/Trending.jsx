import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { HiOutlineFire } from 'react-icons/hi2';
import { MdOutlineMusicNote, MdOutlineFeed, MdPodcasts, MdOutlineMovie } from 'react-icons/md';
import { IoGameControllerOutline } from 'react-icons/io5';
import { TfiCup } from 'react-icons/tfi';
import VideoCard from '../components/VideoCard';
import { useApp } from '../context/AppContext';

export function parseViewCount(viewStr) {
  if (!viewStr) return 0;
  if (typeof viewStr === 'number') return viewStr;
  const cleaned = viewStr.toString().toLowerCase().replace(/views?/g, '').trim();
  const num = parseFloat(cleaned);
  if (isNaN(num)) return 0;
  if (cleaned.includes('b')) return num * 1_000_000_000;
  if (cleaned.includes('m')) return num * 1_000_000;
  if (cleaned.includes('k')) return num * 1_000;
  return num;
}

function Trending() {
  const { videos } = useApp();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('Now');

  useEffect(() => {
    const path = location.pathname;
    if (path === '/entertainment') setActiveTab('Entertainment');
    else if (path === '/music') setActiveTab('Music');
    else if (path === '/gaming') setActiveTab('Gaming');
    else if (path === '/news') setActiveTab('News');
    else if (path === '/sports') setActiveTab('Sports');
    else if (path === '/podcasts') setActiveTab('Podcasts');
    else setActiveTab('Now');
  }, [location.pathname]);

  const tabs = [
    { id: 'Now', label: 'Trending Now (Top 15)', icon: <HiOutlineFire size={18} /> },
    { id: 'Entertainment', label: 'Entertainment & Movies', icon: <MdOutlineMovie size={18} /> },
    { id: 'Music', label: 'Music', icon: <MdOutlineMusicNote size={18} /> },
    { id: 'Gaming', label: 'Gaming', icon: <IoGameControllerOutline size={18} /> },
    { id: 'News', label: 'News', icon: <MdOutlineFeed size={18} /> },
    { id: 'Sports', label: 'Sports', icon: <TfiCup size={17} /> },
    { id: 'Podcasts', label: 'Podcasts', icon: <MdPodcasts size={18} /> }
  ];

  const filteredTrending = useMemo(() => {
    if (activeTab === 'Now') {
      // Strictly Top 15 videos ordered by highest view count
      return [...videos]
        .sort((a, b) => parseViewCount(b.views) - parseViewCount(a.views))
        .slice(0, 15);
    }
    if (activeTab === 'Entertainment') {
      // Movies and Entertainment content section
      return videos.filter(
        (video) =>
          video.category === 'Entertainment' ||
          video.category === 'Comedy' ||
          video.title.toLowerCase().includes('movie') ||
          video.channelName === 'Goldmines'
      );
    }
    if (activeTab === 'Music') return videos.filter((video) => video.category === 'Music');
    if (activeTab === 'Gaming') return videos.filter((video) => video.category === 'Gaming' || video.category === 'Minecraft');
    if (activeTab === 'News') return videos.filter((video) => video.category === 'News' || video.channelName === 'CNN');
    if (activeTab === 'Sports') return videos.filter((video) => video.category === 'Sports' || video.channelName === 'Sony LIV');
    if (activeTab === 'Podcasts') return videos.filter((video) => video.category === 'Podcasts' || video.channelName === 'Nikhil Kamath');
    return videos;
  }, [videos, activeTab]);

  return (
    <div className="page-container">
      <div className="page-header-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {activeTab === 'Entertainment' ? (
            <MdOutlineMovie size={30} color="#e11d48" />
          ) : (
            <HiOutlineFire size={30} color="#dc2626" />
          )}
          <h2>
            {activeTab === 'Now'
              ? 'Trending on PheW TuBe (Top 15 Most Viewed)'
              : activeTab === 'Entertainment'
              ? 'Entertainment & Movies'
              : `${activeTab} Highlights`}
          </h2>
        </div>
        <p>
          {activeTab === 'Now'
            ? 'Top 15 highest-viewed streams ranked dynamically across the entire platform'
            : activeTab === 'Entertainment'
            ? 'Blockbuster full-length movies, entertainment specials, and comedy streams'
            : 'Curated high-engagement streams across YouTube'}
        </p>
      </div>

      <div className="trending-tabs-row" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', margin: '14px 0' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`trending-tab-pill ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <section className="video-grid-section" style={{ marginTop: '20px' }}>
        {filteredTrending.length === 0 ? (
          <p className="no-videos-msg" style={{ padding: '40px', textAlign: 'center', color: '#a1a1aa' }}>
            No streams found in this category. Check back soon!
          </p>
        ) : (
          <div className="video-grid">
            {filteredTrending.map((video, idx) => (
              <div key={video.id} style={{ position: 'relative' }}>
                {activeTab === 'Now' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      zIndex: 3,
                      background: idx < 3 ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : 'rgba(15, 23, 42, 0.85)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '11px',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      letterSpacing: '0.5px'
                    }}
                  >
                    #{idx + 1} TRENDING
                  </div>
                )}
                <VideoCard video={video} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Trending;
