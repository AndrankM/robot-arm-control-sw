import React, { useState, useEffect } from 'react';
import RobotAPI from '../services/robotAPI';

interface PresetSelectorProps {
  robotAPI: RobotAPI;
}

const PresetSelector: React.FC<PresetSelectorProps> = ({ robotAPI }) => {
  const [profiles, setProfiles] = useState<string[]>([]);
  const [selectedProfile, setSelectedProfile] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingProfiles, setLoadingProfiles] = useState(false);

  useEffect(() => {
    loadProfiles();

    // Listen for profile list updates
    robotAPI.on('profiles_list', (data: any) => {
      setProfiles(data.profiles);
      setLoadingProfiles(false);
    });

    return () => {
      robotAPI.off('profiles_list', () => {});
    };
  }, [robotAPI]);

  const loadProfiles = () => {
    setLoadingProfiles(true);
    robotAPI.getProfiles();
  };

  const handlePlayProfile = () => {
    if (!selectedProfile) {
      alert('Please select a profile');
      return;
    }

    robotAPI.playProfile(selectedProfile);
    setIsPlaying(true);

    robotAPI.on('playback_complete', () => {
      setIsPlaying(false);
      alert('Playback completed');
    });

    robotAPI.on('playback_started', () => {
      setIsPlaying(true);
    });
  };

  const handleStopPlayback = () => {
    robotAPI.stopPlayback();
    setIsPlaying(false);
  };

  const handleRefresh = () => {
    loadProfiles();
  };

  return (
    <div className="preset-selector">
      <h2>Motion Presets</h2>

      <div className="profile-controls">
        <button
          onClick={handleRefresh}
          disabled={loadingProfiles}
          className="btn btn-secondary"
        >
          {loadingProfiles ? 'Loading...' : 'Refresh Profiles'}
        </button>
      </div>

      {profiles.length > 0 ? (
        <div className="profile-list">
          <h3>Available Profiles</h3>
          <select
            value={selectedProfile}
            onChange={(e) => setSelectedProfile(e.target.value)}
            disabled={isPlaying}
            className="profile-dropdown"
          >
            <option value="">-- Select a profile --</option>
            {profiles.map(profile => (
              <option key={profile} value={profile}>
                {profile}
              </option>
            ))}
          </select>

          <div className="playback-controls">
            <button
              onClick={handlePlayProfile}
              disabled={!selectedProfile || isPlaying}
              className="btn btn-success"
            >
              ▶ Play Profile
            </button>
            <button
              onClick={handleStopPlayback}
              disabled={!isPlaying}
              className="btn btn-danger"
            >
              ⏹ Stop Playback
            </button>
          </div>

          {isPlaying && (
            <div className="playback-status">
              ▶️ Playing: <strong>{selectedProfile}</strong>
            </div>
          )}
        </div>
      ) : (
        <div className="no-profiles">
          <p>No saved profiles found.</p>
          <p className="hint">Use the Teach & Playback section to record a new motion profile.</p>
        </div>
      )}

      <style>{`
        .preset-selector {
          border: 2px solid #333;
          border-radius: 8px;
          padding: 20px;
          background-color: #f9f9f9;
          max-width: 500px;
          margin: 20px;
        }

        .preset-selector h2 {
          color: #333;
          margin-top: 0;
        }

        .preset-selector h3 {
          color: #555;
          border-bottom: 2px solid #ddd;
          padding-bottom: 10px;
        }

        .profile-controls {
          margin-bottom: 20px;
        }

        .btn-secondary {
          background-color: #6c757d;
          color: white;
          padding: 10px 20px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
        }

        .btn-secondary:hover:not(:disabled) {
          background-color: #5a6268;
        }

        .btn-secondary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .profile-list {
          padding: 15px;
          background-color: white;
          border: 1px solid #ddd;
          border-radius: 4px;
        }

        .profile-dropdown {
          width: 100%;
          padding: 10px;
          margin: 10px 0 20px 0;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
          background-color: white;
          cursor: pointer;
        }

        .profile-dropdown:disabled {
          background-color: #f0f0f0;
          cursor: not-allowed;
        }

        .playback-controls {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
        }

        .btn-success {
          background-color: #28a745;
          color: white;
          padding: 10px 15px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          flex: 1;
        }

        .btn-success:hover:not(:disabled) {
          background-color: #218838;
        }

        .btn-danger {
          background-color: #dc3545;
          color: white;
          padding: 10px 15px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          flex: 1;
        }

        .btn-danger:hover:not(:disabled) {
          background-color: #c82333;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .playback-status {
          padding: 10px;
          background-color: #d4edda;
          border: 1px solid #c3e6cb;
          border-radius: 4px;
          color: #155724;
          font-size: 14px;
        }

        .no-profiles {
          padding: 20px;
          text-align: center;
          background-color: #f8f9fa;
          border: 1px solid #dee2e6;
          border-radius: 4px;
        }

        .no-profiles p {
          margin: 5px 0;
          color: #666;
        }

        .hint {
          font-size: 12px;
          color: #999;
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

export default PresetSelector;
