import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { MdCheck, MdExplore } from 'react-icons/md';

function Subscriptions() {
  const navigate = useNavigate();
  const { channels, subscribedChannels, toggleSubscribe } = useApp();
  const subbedChannelsList = channels.filter((ch) => subscribedChannels.includes(ch.name));

  return (
    <div className="page-container subscriptions-page-container">
      <div className="page-header-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2>Subscribed Channels</h2>
          <p>Creators and channels you are actively subscribed to on PheW TuBe ({subbedChannelsList.length} subscriptions)</p>
        </div>
        <button
          className="explore-more-btn"
          onClick={() => navigate('/channels')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-secondary, #27272a)',
            color: '#f4f4f5',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <MdExplore size={16} color="#38bdf8" />
          <span>Browse All Channels ({channels.length})</span>
        </button>
      </div>

      {subbedChannelsList.length > 0 ? (
        <section className="subscribed-channels-section" style={{ marginTop: '20px' }}>
          <div className="section-header-row">
            <h3 className="section-title">Your Subscriptions ({subbedChannelsList.length})</h3>
            <span className="channels-count-tag">Active Creators</span>
          </div>

          <div className="subscribed-channels-tiles-grid">
            {subbedChannelsList.map((ch) => (
              <div 
                key={ch.id} 
                className="subscribed-channel-tile"
                onClick={() => navigate(`/channel/${ch.id}`)}
                title={`Visit ${ch.name}'s channel page`}
              >
                <div className="sub-tile-avatar-wrapper">
                  <img src={ch.thumbnail} alt={ch.name} className="sub-tile-avatar" />
                  <span className="sub-tile-online-dot" title="Active creator"></span>
                </div>

                <div className="sub-tile-info">
                  <h4 className="sub-tile-name" title={ch.name}>
                    {ch.name}
                  </h4>
                  <span className="sub-tile-subs">{ch.subscribers}</span>
                  {ch.videosCount && (
                    <span style={{ fontSize: '11px', color: '#71717a' }}>{ch.videosCount}</span>
                  )}
                </div>

                <div className="sub-tile-actions">
                  <button 
                    className="sub-tile-action-btn subbed"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSubscribe(ch.name);
                    }}
                    title="Click to unsubscribe"
                  >
                    <MdCheck size={16} />
                    <span>Subscribed</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="empty-subbed-channels-notice" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <p style={{ fontSize: '16px', color: '#a1a1aa', marginBottom: '16px' }}>
            You haven't subscribed to any channels yet.
          </p>
          <button
            className="explore-more-btn"
            onClick={() => navigate('/channels')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#ef4444',
              color: '#ffffff',
              border: 'none',
              padding: '10px 22px',
              borderRadius: '24px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <MdExplore size={18} />
            <span>Discover Channels</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default Subscriptions;
