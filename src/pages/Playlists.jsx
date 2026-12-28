import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdOutlineWatchLater, MdPlaylistPlay } from 'react-icons/md';
import { AiOutlineLike } from 'react-icons/ai';
import { FaLock, FaGraduationCap, FaPlay } from 'react-icons/fa';
import VideoCard from '../components/VideoCard';
import { useApp } from '../context/AppContext';

function Playlists() {
  const navigate = useNavigate();
  const { videos, likedVideoIds, watchLaterIds } = useApp();
  // Default to Computer Networks playlist view so clicking shows all lectures immediately
  const [activeTab, setActiveTab] = useState('cn');

  const watchLaterVideos = videos.filter((v) => watchLaterIds.includes(v.id));
  const likedVideos = videos.filter((v) => likedVideoIds.includes(v.id));
  const cnVideos = videos.filter((v) => v.playlistId === 'PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_');
  const bollywoodMixVideos = videos.filter((v) => v.playlistId === 'RDCu3QpWEfqgg');
  const vailiyaanMixVideos = videos.filter((v) => v.playlistId === 'RDO1RAUOLTzBc');
  const classicsMixVideos = videos.filter((v) => v.playlistId === 'RDxKx_80QM2LU');
  const ramayanaMixVideos = videos.filter((v) => v.playlistId === 'RDtVhuiXwSpJM');
  const manwaMixVideos = videos.filter((v) => v.playlistId === 'RDQWngKmoRrMY');
  const sajKeMixVideos = videos.filter((v) => v.playlistId === 'RDy3Jc2kxaqdw');
  const kaariMixVideos = videos.filter((v) => v.playlistId === 'RD7it4086bd0g');
  const rockPartyMixVideos = videos.filter((v) => v.playlistId === 'RDgwqenR0crHo');
  const daddyCoolMixVideos = videos.filter((v) => v.playlistId === 'RD2pIRdpQhvpU');
  const chikniMixVideos = videos.filter((v) => v.playlistId === 'RDMQM7CNoAsBI');
  const pokitoMixVideos = videos.filter((v) => v.playlistId === 'RDXO1h5G6xytU');
  const oneBottleMixVideos = videos.filter((v) => v.playlistId === 'RDTwFBtV13KQQ');

  return (
    <div className="page-container" style={{ paddingBottom: '60px' }}>
      <div className="page-header-box">
        <h2>Playlists &amp; Courses</h2>
        <p>Curated course series, continuous mixes, saved collections, Watch Later, and Liked Videos</p>
      </div>

      {/* 1. Playlist Overview Cards Grid */}
      <div className="playlist-cards-grid">
        {/* Computer Networks Course Playlist Card */}
        <div 
          className={`playlist-box-card ${activeTab === 'cn' ? 'active' : ''}`}
          onClick={() => navigate('/watch/v_cn_1')}
          title="Click to play Computer Networks playlist"
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/JFF2vJaN0Cw/hqdefault.jpg" 
              alt="Computer Networks (Complete Playlist)" 
              className="playlist-box-img"
            />
            {/* Clean dark YouTube translucent badge (NO blue block) */}
            <div className="playlist-box-badge">
              <MdPlaylistPlay size={22} />
              <span>{cnVideos.length || 106} videos</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Computer Networks</h4>
              <span className="privacy-pill public">
                <FaGraduationCap size={11} style={{ marginRight: '4px' }} /> Course
              </span>
            </div>
            <p className="playlist-box-meta">Gate Smashers • Full Syllabus (OSI, TCP/IP, Subnetting)</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_cn_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All (106 Videos) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Watch Later Card */}
        <div 
          className={`playlist-box-card ${activeTab === 'watch-later' ? 'active' : ''}`}
          onClick={() => setActiveTab('watch-later')}
        >
          <div className="playlist-thumb-box">
            <img 
              src={watchLaterVideos[0]?.thumbnail || videos[0]?.thumbnail} 
              alt="Watch Later" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <MdOutlineWatchLater size={20} />
              <span>{watchLaterVideos.length} videos</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Watch Later</h4>
              <span className="privacy-pill"><FaLock size={10} /> Private</span>
            </div>
            <p className="playlist-box-meta">Updated today • Auto Queue</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch-later" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                Open Full Playlist &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Liked Videos Card */}
        <div 
          className={`playlist-box-card ${activeTab === 'liked' ? 'active' : ''}`}
          onClick={() => setActiveTab('liked')}
        >
          <div className="playlist-thumb-box">
            <img 
              src={likedVideos[0]?.thumbnail || videos[1]?.thumbnail} 
              alt="Liked Videos" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge liked-badge">
              <AiOutlineLike size={20} />
              <span>{likedVideos.length} videos</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Liked Videos</h4>
              <span className="privacy-pill"><FaLock size={10} /> Private</span>
            </div>
            <p className="playlist-box-meta">Synchronized in real-time</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/liked" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                Open Full Playlist &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Curated YouTube Mix Playlist Card */}
        <div 
          className="playlist-box-card"
          onClick={() => navigate('/watch/v25')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/R7fwt89Vbd0/maxresdefault.jpg" 
              alt="Mix - Surmedani" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🔀 Mix</span>
              <span>50+ tracks</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Surmedani</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">Tips Punjabi • Folk & Pop Hits Auto-Queue</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v25" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play Continuous Mix &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Bollywood Hits Song Mix Card (RDCu3QpWEfqgg) */}
        <div 
          className={`playlist-box-card ${activeTab === 'bollywood-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_mix_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/Cu3QpWEfqgg/hqdefault.jpg" 
              alt="Mix - Tenu Leke (Bollywood Hits)" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🎵 Mix</span>
              <span>{bollywoodMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Tenu Leke (Bollywood Hits)</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series • Salman Khan, SRK, Katrina, Ranbir Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_mix_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({bollywoodMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Desi & Punjabi Bangers Mix Card (RDO1RAUOLTzBc) */}
        <div 
          className={`playlist-box-card ${activeTab === 'vailiyaan-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_rd1_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/O1RAUOLTzBc/hqdefault.jpg" 
              alt="Mix - Vailiyaan de Sardaar" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🔥 Mix</span>
              <span>{vailiyaanMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Vailiyaan de Sardaar</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">MarvelMusicVEVO &amp; More • Hindi &amp; Punjabi Bangers</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_rd1_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({vailiyaanMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* 90s-2000s Bollywood Classics Mix Card (RDxKx_80QM2LU) */}
        <div 
          className={`playlist-box-card ${activeTab === 'classics-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_rd2_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/xKx_80QM2LU/hqdefault.jpg" 
              alt="Mix - Sab Kuchh Bhula Diya" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🎶 Mix</span>
              <span>{classicsMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Sab Kuchh Bhula Diya</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series Classics • 90s &amp; 2000s Evergreen Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_rd2_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({classicsMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Ramayana Devotional Mix Card (RDtVhuiXwSpJM) */}
        <div 
          className={`playlist-box-card ${activeTab === 'ramayana-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_ram_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/tVhuiXwSpJM/hqdefault.jpg" 
              alt="Mix - Ramayana: Jai Jai Ram" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🙏 Mix</span>
              <span>{ramayanaMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Ramayana: Jai Jai Ram</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series &amp; More • Devotional &amp; Bhakti Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_ram_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({ramayanaMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Manwa Na Maane Soulful Mix Card (RDQWngKmoRrMY) */}
        <div 
          className={`playlist-box-card ${activeTab === 'manwa-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl4_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/QWngKmoRrMY/hqdefault.jpg" 
              alt="Mix - Manwa Na Maane" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🎧 Mix</span>
              <span>{manwaMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Manwa Na Maane</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">Sony Music India &amp; More • Soulful &amp; Indie Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl4_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({manwaMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Saj Ke Sawar Ke Bhojpuri Mix Card (RDy3Jc2kxaqdw) */}
        <div 
          className={`playlist-box-card ${activeTab === 'saj-ke-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl5_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/y3Jc2kxaqdw/hqdefault.jpg" 
              alt="Mix - Saj Ke Sawar Ke" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>💃 Mix</span>
              <span>{sajKeMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Saj Ke Sawar Ke</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">Wave Music &amp; More • Bhojpuri Superhits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl5_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({sajKeMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Kaari Kaari Party & Bhojpuri Mix Card (RD7it4086bd0g) */}
        <div 
          className={`playlist-box-card ${activeTab === 'kaari-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl6_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/7it4086bd0g/hqdefault.jpg" 
              alt="Mix - Kaari Kaari" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🎉 Mix</span>
              <span>{kaariMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Kaari Kaari</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series &amp; More • Party &amp; Bhojpuri Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl6_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({kaariMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Rock Tha Party Dance Anthems Mix Card (RDgwqenR0crHo) */}
        <div 
          className={`playlist-box-card ${activeTab === 'rock-party-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl7_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/gwqenR0crHo/hqdefault.jpg" 
              alt="Mix - Rock Tha Party" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>⚡ Mix</span>
              <span>{rockPartyMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Rock Tha Party</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series &amp; More • Bollywood Dance Anthems</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl7_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({rockPartyMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Daddy Cool (KING & SRK Hits) Mix Card (RD2pIRdpQhvpU) */}
        <div 
          className={`playlist-box-card ${activeTab === 'daddy-cool-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl8_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/2pIRdpQhvpU/hqdefault.jpg" 
              alt="Mix - Daddy Cool" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>👑 Mix</span>
              <span>{daddyCoolMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Daddy Cool (KING)</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series &amp; YRF • SRK &amp; Bollywood Blockbusters</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl8_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({daddyCoolMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* Chikni Chameli Dance Hits Mix Card (RDMQM7CNoAsBI) */}
        <div 
          className={`playlist-box-card ${activeTab === 'chikni-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl9_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/MQM7CNoAsBI/hqdefault.jpg" 
              alt="Mix - Chikni Chameli" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🔥 Mix</span>
              <span>{chikniMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - Chikni Chameli</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">Sony Music India &amp; More • Bollywood Dance Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl9_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({chikniMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* POKITO Global & Punjabi Mix Card (RDXO1h5G6xytU) */}
        <div 
          className={`playlist-box-card ${activeTab === 'pokito-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl10_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/XO1h5G6xytU/hqdefault.jpg" 
              alt="Mix - POKITO" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🌍 Mix</span>
              <span>{pokitoMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - POKITO</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">Diljit Dosanjh &amp; More • Global &amp; Punjabi Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl10_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({pokitoMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>

        {/* One Bottle Down Honey Singh Mix Card (RDTwFBtV13KQQ) */}
        <div 
          className={`playlist-box-card ${activeTab === 'one-bottle-mix' ? 'active-card' : ''}`}
          onClick={() => navigate('/watch/v_pl11_1')}
        >
          <div className="playlist-thumb-box">
            <img 
              src="https://i.ytimg.com/vi/TwFBtV13KQQ/hqdefault.jpg" 
              alt="Mix - One Bottle Down" 
              className="playlist-box-img"
            />
            <div className="playlist-box-badge">
              <span>🎉 Mix</span>
              <span>{oneBottleMixVideos.length} songs</span>
            </div>
          </div>
          <div className="playlist-box-info">
            <div className="playlist-box-title-row">
              <h4>Mix - One Bottle Down</h4>
              <span className="privacy-pill public">Public Mix</span>
            </div>
            <p className="playlist-box-meta">T-Series • Yo Yo Honey Singh Party Hits</p>
            <div style={{ marginTop: 'auto' }}>
              <Link 
                to="/watch/v_pl11_1" 
                className="view-playlist-btn"
                onClick={(e) => e.stopPropagation()}
              >
                ▶ Play All ({oneBottleMixVideos.length}) &gt;
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sleek Rounded Filter Pills (YouTube Dark Theme) */}
      <div className="playlist-tab-controls">
        <button 
          className={`playlist-tab-btn ${activeTab === 'cn' ? 'active' : ''}`}
          onClick={() => setActiveTab('cn')}
        >
          <MdPlaylistPlay size={18} />
          <span>Computer Networks ({cnVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'bollywood-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('bollywood-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Mix - Tenu Leke ({bollywoodMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'vailiyaan-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('vailiyaan-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Vailiyaan Mix ({vailiyaanMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'classics-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('classics-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>90s Classics ({classicsMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'ramayana-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('ramayana-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Ramayana Mix ({ramayanaMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'manwa-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('manwa-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Manwa Mix ({manwaMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'saj-ke-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('saj-ke-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Bhojpuri Hits ({sajKeMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'kaari-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('kaari-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Kaari Kaari ({kaariMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'rock-party-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('rock-party-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Rock Tha Party ({rockPartyMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'daddy-cool-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('daddy-cool-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Daddy Cool ({daddyCoolMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'chikni-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('chikni-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>Chikni Chameli ({chikniMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'pokito-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('pokito-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>POKITO ({pokitoMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'one-bottle-mix' ? 'active' : ''}`}
          onClick={() => setActiveTab('one-bottle-mix')}
        >
          <MdPlaylistPlay size={18} />
          <span>One Bottle Down ({oneBottleMixVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'watch-later' ? 'active' : ''}`}
          onClick={() => setActiveTab('watch-later')}
        >
          <MdOutlineWatchLater size={16} />
          <span>Watch Later ({watchLaterVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'liked' ? 'active' : ''}`}
          onClick={() => setActiveTab('liked')}
        >
          <AiOutlineLike size={16} />
          <span>Liked Videos ({likedVideos.length})</span>
        </button>

        <button 
          className={`playlist-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <span>All Playlists &amp; Videos</span>
        </button>
      </div>

      {/* 3. Computer Networks Playlist Header Banner (When Active) */}
      {activeTab === 'cn' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/JFF2vJaN0Cw/hqdefault.jpg" 
              alt="Computer Networks" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Course Playlist • {cnVideos.length} Lectures</div>
              <h3>Computer Networks (Complete Playlist)</h3>
              <p className="playlist-detail-banner-channel">
                Gate Smashers (@GateSmashers) • Varun Singla • Complete GATE &amp; University Syllabus
              </p>
              <p className="playlist-detail-banner-desc">
                From foundational basics to advanced networking: OSI Model, TCP/IP Protocol Suite, Physical Layer, Manchester Encoding, Hardware Devices, Data Link Layer, Flow Control (Stop &amp; Wait, Go-Back-N, Selective Repeat), Routing Protocols (RIP, OSPF, BGP), Subnetting calculations, and Network Security.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_cn_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Lec-1)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3b. Bollywood Mix Playlist Header Banner (When Active) */}
      {activeTab === 'bollywood-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/Cu3QpWEfqgg/hqdefault.jpg" 
              alt="Mix - Tenu Leke (Bollywood Hits)" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Music Mix • {bollywoodMixVideos.length} Songs</div>
              <h3>Mix - Tenu Leke (Bollywood Hits)</h3>
              <p className="playlist-detail-banner-channel">
                T-Series (@tseries) • Non-Stop Bollywood Dance &amp; Romance Mix
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Tenu Leke, Salaam-E-Ishq, Chunnari Chunnari, Yeh Ladka Hai Allah, Soni De Nakhre, Gallan Goodiyaan, Radha, Maahi Ve, Chammak Challo, Ghagra, Kajra Re, Chittiyaan Kalaiyaan, Afghan Jalebi, Dilliwaali Girlfriend, Mauja Hi Mauja, and Nachde Ne Saare.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_mix_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Tenu Leke)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3c. Vailiyaan Mix Playlist Header Banner (When Active) */}
      {activeTab === 'vailiyaan-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/O1RAUOLTzBc/hqdefault.jpg" 
              alt="Mix - Vailiyaan de Sardaar" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Music Mix • {vailiyaanMixVideos.length} Songs</div>
              <h3>Mix - Vailiyaan de Sardaar (Desi &amp; Punjabi Bangers)</h3>
              <p className="playlist-detail-banner-channel">
                MarvelMusicVEVO, T-Series, Karan Aujla, KR$NA &amp; More
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Vailiyaan de Sardaar, Vaari Jaavan, Dhurandhar Title Track, Boom Shaka, Arjan Vailly, Millionaire, Cheques, Brown Rang, Powerhouse, Winning Speech, Wavy, and Russian Bandana.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_rd1_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Vailiyaan de Sardaar)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3d. 90s-2000s Classics Playlist Header Banner (When Active) */}
      {activeTab === 'classics-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/xKx_80QM2LU/hqdefault.jpg" 
              alt="Mix - Sab Kuchh Bhula Diya" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Music Mix • {classicsMixVideos.length} Classics</div>
              <h3>Mix - Sab Kuchh Bhula Diya (90s-2000s Classics)</h3>
              <p className="playlist-detail-banner-channel">
                T-Series Bollywood Classics (@tseriesoldisgold) • Evergreen Romantic &amp; Sad Hits
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Sab Kuchh Bhula Diya, Zara Dekh Mera Deewanapan, O Sahiba, Main Ishq Uska, Dil Mera Tod Diya, Na Kajre Ki Dhar, Zaroori Tha, Chaha Hai Tujhko, Oodhni, and Jo Bhi Kasmein.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_rd2_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Sab Kuchh Bhula Diya)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3e. Ramayana Devotional Mix Header Banner (When Active) */}
      {activeTab === 'ramayana-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/tVhuiXwSpJM/hqdefault.jpg" 
              alt="Mix - Ramayana: Jai Jai Ram" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Devotional Mix • {ramayanaMixVideos.length} Tracks</div>
              <h3>Mix - Ramayana: Jai Jai Ram (Devotional Hits)</h3>
              <p className="playlist-detail-banner-channel">
                T-Series &amp; More • A.R. Rahman, Arijit Singh, Shreya Ghoshal &amp; Bhakti Classics
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Ramayana: Jai Jai Ram, Mangal Rang, Shree Hanuman Chalisa, Om Namo Bhagavate Vasudevaya, Ram Siya Ram, Narayan Mil Jayega, Namo Namo, Soja Zara, Ravana Tandav, and more.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_ram_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Jai Jai Ram)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3f. Manwa Na Maane Mix Header Banner */}
      {activeTab === 'manwa-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/QWngKmoRrMY/hqdefault.jpg" 
              alt="Mix - Manwa Na Maane" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Music Mix • {manwaMixVideos.length} Tracks</div>
              <h3>Mix - Manwa Na Maane (Soulful &amp; Indie Hits)</h3>
              <p className="playlist-detail-banner-channel">
                Sony Music India &amp; More • Soulful, Indie &amp; Soundtrack Gems
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Manwa Na Maane (Panchayat), Vaaroon Forever (Mirzapur), Alfaaz, Barsaat, and more soulful hits.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_pl4_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Manwa Na Maane)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3g. Saj Ke Sawar Ke Bhojpuri Mix Header Banner */}
      {activeTab === 'saj-ke-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/y3Jc2kxaqdw/hqdefault.jpg" 
              alt="Mix - Saj Ke Sawar Ke" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Bhojpuri Mix • {sajKeMixVideos.length} Hits</div>
              <h3>Mix - Saj Ke Sawar Ke (Bhojpuri Superhits)</h3>
              <p className="playlist-detail-banner-channel">
                Wave Music, Worldwide Records &amp; More • Khesari Lal Yadav, Pawan Singh &amp; More
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Saj Ke Sawar Ke, Chhalakata Hamro Jawaniya, Pagal Banaibe, Kewdiya Ke Pala, Raate Diya Butake, and more Bhojpuri blockbusters.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_pl5_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Saj Ke Sawar Ke)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3h. Kaari Kaari Party & Bhojpuri Mix Header Banner */}
      {activeTab === 'kaari-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/7it4086bd0g/hqdefault.jpg" 
              alt="Mix - Kaari Kaari" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Party Mix • {kaariMixVideos.length} Tracks</div>
              <h3>Mix - Kaari Kaari (Party &amp; Bhojpuri Hits)</h3>
              <p className="playlist-detail-banner-channel">
                T-Series, Wave Music &amp; More • High-Energy Party &amp; Dance Hits
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Maa Behen: Kaari Kaari, Maroon Color Sadiya, Saiyan Seva Kare, Aaho Raja, Panwadi, and more.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_pl6_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Kaari Kaari)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3i. Rock Tha Party Mix Header Banner */}
      {activeTab === 'rock-party-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/gwqenR0crHo/hqdefault.jpg" 
              alt="Mix - Rock Tha Party" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Dance Mix • {rockPartyMixVideos.length} Anthems</div>
              <h3>Mix - Rock Tha Party (Bollywood Dance Anthems)</h3>
              <p className="playlist-detail-banner-channel">
                T-Series, Zee Music, YRF, Saregama &amp; More • Non-Stop Party Hits
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Rock Tha Party, Bang Bang, Tauba Tauba, Dhan Te Nan, Nashe Si Chadh Gayi, Kamariya, and more dance-floor anthems.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_pl7_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Rock Tha Party)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3j. Daddy Cool (KING & SRK Hits) Mix Header Banner */}
      {activeTab === 'daddy-cool-mix' && (
        <div className="playlist-detail-banner">
          <div className="playlist-detail-banner-content">
            <img 
              src="https://i.ytimg.com/vi/2pIRdpQhvpU/hqdefault.jpg" 
              alt="Mix - Daddy Cool" 
              className="playlist-detail-banner-img" 
            />
            <div className="playlist-detail-banner-text">
              <div className="playlist-detail-banner-badge">Blockbuster Mix • {daddyCoolMixVideos.length} Tracks</div>
              <h3>Mix - Daddy Cool (KING &amp; SRK Hits)</h3>
              <p className="playlist-detail-banner-channel">
                T-Series, YRF &amp; Times Music • Shah Rukh Khan &amp; Party Blockbusters
              </p>
              <p className="playlist-detail-banner-desc">
                Featuring Daddy Cool (KING Version), KING: Tu Mil Jaaye, JAWAN: Chaleya, Ghungroo, Jhoome Jo Pathaan, Ucha Lamba Kad Forever, and more.
              </p>
              <div style={{ marginTop: '6px' }}>
                <Link to="/watch/v_pl8_1" className="playlist-play-all-action-btn">
                  <FaPlay size={12} style={{ marginRight: '8px' }} />
                  Play All (Start from Daddy Cool)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Active Tab Video Grid - Clicking ANY video starts playing it! */}
      <section className="video-grid-section" style={{ marginTop: '16px' }}>
        <div className="video-grid">
          {activeTab === 'cn' && (
            cnVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'bollywood-mix' && (
            bollywoodMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'vailiyaan-mix' && (
            vailiyaanMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'classics-mix' && (
            classicsMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'ramayana-mix' && (
            ramayanaMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'manwa-mix' && (
            manwaMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'saj-ke-mix' && (
            sajKeMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'kaari-mix' && (
            kaariMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'rock-party-mix' && (
            rockPartyMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'daddy-cool-mix' && (
            daddyCoolMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'chikni-mix' && (
            chikniMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'pokito-mix' && (
            pokitoMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'one-bottle-mix' && (
            oneBottleMixVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'watch-later' && (
            watchLaterVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'liked' && (
            likedVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))
          )}

          {activeTab === 'all' && (
            [...cnVideos, ...bollywoodMixVideos, ...vailiyaanMixVideos, ...classicsMixVideos, ...ramayanaMixVideos, ...manwaMixVideos, ...sajKeMixVideos, ...kaariMixVideos, ...rockPartyMixVideos, ...daddyCoolMixVideos, ...chikniMixVideos, ...pokitoMixVideos, ...oneBottleMixVideos, ...watchLaterVideos, ...likedVideos]
              .filter((v, idx, arr) => arr.findIndex((t) => t.id === v.id) === idx)
              .map((video) => (
                <VideoCard key={video.id} video={video} />
              ))
          )}
        </div>
      </section>
    </div>
  );
}

export default Playlists;
