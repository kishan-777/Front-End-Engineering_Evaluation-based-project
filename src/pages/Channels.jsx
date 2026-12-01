import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { MdCheck, MdVerified, MdSearch } from 'react-icons/md';
import { FiExternalLink } from 'react-icons/fi';

function Channels() {
  const navigate = useNavigate();
  const { channels, subscribedChannels, toggleSubscribe } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChannels = channels.filter((ch) => 
    ch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ch.handle && ch.handle.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (ch.description && ch.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="page-container" style={{ paddingBottom: '40px' }}>
      <div className="page-header-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2>Explore All Creators & Channels ({channels.length})</h2>
          <p>Browse, follow, and discover official creators across all categories on PheW TuBe</p>
        </div>

        {/* Search Channels Filter */}
        <div style={{ position: 'relative', width: '280px' }}>
          <MdSearch size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
          <input
            type="text"
            placeholder="Filter channels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-secondary, #27272a)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '20px',
              padding: '8px 14px 8px 36px',
              fontSize: '13px',
              outline: 'none'
            }}
          />
        </div>
      </div>

      <div 
        className="channels-directory-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
          marginTop: '24px'
        }}
      >
        {filteredChannels.map((channel) => {
          const isSubbed = subscribedChannels.includes(channel.name);
          return (
            <div
              key={channel.id}
              onClick={() => navigate(`/channel/${channel.id}`)}
              style={{
                background: 'var(--card-bg, #18181b)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0px)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <img
                src={channel.thumbnail}
                alt={channel.name}
                style={{
                  width: '76px',
                  height: '76px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  marginBottom: '12px',
                  border: '2px solid rgba(255, 255, 255, 0.1)'
                }}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px' }}>
                <h4 style={{ margin: 0, fontSize: '15px', color: '#f4f4f5', fontWeight: 700 }}>
                  {channel.name}
                </h4>
                {channel.verified && <MdVerified color="#38bdf8" size={15} />}
              </div>

              <span style={{ fontSize: '12px', color: '#a1a1aa', marginBottom: '6px' }}>
                {channel.handle || `@${channel.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`} • {channel.subscribers}
              </span>

              {channel.videosCount && (
                <span style={{ fontSize: '11px', color: '#71717a', marginBottom: '12px' }}>
                  {channel.videosCount}
                </span>
              )}

              <p style={{
                fontSize: '12px',
                color: '#a1a1aa',
                lineHeight: 1.4,
                margin: '0 0 16px 0',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                minHeight: '34px'
              }}>
                {channel.description || 'Official creator channel on PheW TuBe.'}
              </p>

              <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: 'auto' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSubscribe(channel.name);
                  }}
                  style={{
                    flex: 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '20px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: 'none',
                    background: isSubbed ? 'rgba(255, 255, 255, 0.12)' : '#ffffff',
                    color: isSubbed ? '#f4f4f5' : '#09090b',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {isSubbed ? <><MdCheck size={14} /> Subscribed</> : 'Subscribe'}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(channel.channelUrl, '_blank');
                  }}
                  title={`Open ${channel.name} on YouTube`}
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: 'none',
                    color: '#a1a1aa',
                    padding: '8px 12px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FiExternalLink size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Channels;
