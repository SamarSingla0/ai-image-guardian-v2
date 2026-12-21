import React, { useContext, useEffect, useState } from 'react';
import api from '../api';
import './Dashboard.css';
import AuthContext from '../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('stats/');
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching stats', err);
        setError('Could not load your stats.');
      }
    };

    fetchStats();
  }, []);

  const username = user?.username || 'Current user';

  return (
    <div className="container profile-page">
      <div className="profile-card">
        <h1>User overview</h1>
        <p className="profile-intro">A quick summary of your account and moderation activity.</p>

        <div className="profile-user">
          <div className="profile-avatar">{username.charAt(0)}</div>
          <div>
            <div className="profile-username">{username}</div>
            <div className="profile-caption">AI Guardian account</div>
          </div>
        </div>

        {error && <p className="profile-error" role="alert">{error}</p>}
        {!stats && !error && <p className="profile-caption">Loading stats…</p>}

        {stats && (
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-label">Total images scanned</div>
              <div className="stat-value">{stats.total_uploads}</div>
            </div>
            <div className="stat-box stat-safe">
              <div className="stat-label">Safe images</div>
              <div className="stat-value">{stats.safe_images}</div>
            </div>
            <div className="stat-box stat-flagged">
              <div className="stat-label">Flagged images</div>
              <div className="stat-value">{stats.flagged_images}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
