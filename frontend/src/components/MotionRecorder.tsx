import React, { useState } from 'react';
import RobotAPI from '../services/robotAPI';

interface MotionRecorderProps {
  robotAPI: RobotAPI;
}

const MotionRecorder: React.FC<MotionRecorderProps> = ({ robotAPI }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [waypoints, setWaypoints] = useState<any[]>([]);
  const [profileName, setProfileName] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);

  const handleStartRecording = () => {
    setIsRecording(true);
    setWaypoints([]);
    setRecordingTime(0);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
  };

  const handleRecordWaypoint = () => {
    robotAPI.recordWaypoint();
    
    robotAPI.on('waypoint_recorded', (waypoint: any) => {
      setWaypoints(prev => [...prev, waypoint]);
    });
  };

  const handleSaveProfile = () => {
    if (!profileName.trim()) {
      alert('Please enter a profile name');
      return;
    }

    if (waypoints.length === 0) {
      alert('No waypoints recorded');
      return;
    }

    robotAPI.saveProfile(profileName, waypoints);
    
    robotAPI.on('profile_saved', () => {
      alert(`Profile '${profileName}' saved successfully!`);
      setProfileName('');
      setWaypoints([]);
    });
  };

  const handleClearWaypoints = () => {
    if (confirm('Clear all waypoints?')) {
      setWaypoints([]);
    }
  };

  return (
    <div className="motion-recorder">
      <h2>Teach & Playback</h2>

      <div className="recording-section">
        <h3>Recording Controls</h3>
        <div className="button-group">
          <button
            onClick={handleStartRecording}
            disabled={isRecording}
            className="btn btn-primary"
          >
            Start Recording
          </button>
          <button
            onClick={handleStopRecording}
            disabled={!isRecording}
            className="btn btn-danger"
          >
            Stop Recording
          </button>
          <button
            onClick={handleRecordWaypoint}
            disabled={!isRecording}
            className="btn btn-success"
          >
            Record Waypoint
          </button>
        </div>

        <div className="recording-info">
          <span>Recording Status: {isRecording ? '🔴 Recording' : '⚪ Stopped'}</span>
          <span>Waypoints: {waypoints.length}</span>
        </div>
      </div>

      <div className="profile-section">
        <h3>Save Profile</h3>
        <div className="input-group">
          <input
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            placeholder="Enter profile name"
            className="text-input"
            disabled={waypoints.length === 0}
          />
          <button
            onClick={handleSaveProfile}
            disabled={waypoints.length === 0}
            className="btn btn-primary"
          >
            Save Profile
          </button>
          <button
            onClick={handleClearWaypoints}
            disabled={waypoints.length === 0}
            className="btn btn-warning"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="waypoints-list">
        <h3>Recorded Waypoints ({waypoints.length})</h3>
        <div className="waypoints-scroll">
          {waypoints.map((wp, idx) => (
            <div key={idx} className="waypoint-item">
              <span className="waypoint-number">#{idx + 1}</span>
              <span className="waypoint-time">{new Date(wp.timestamp).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .motion-recorder {
          border: 2px solid #333;
          border-radius: 8px;
          padding: 20px;
          background-color: #f9f9f9;
          max-width: 500px;
          margin: 20px;
        }

        .motion-recorder h2 {
          color: #333;
          margin-top: 0;
        }

        .motion-recorder h3 {
          color: #555;
          border-bottom: 2px solid #ddd;
          padding-bottom: 10px;
          margin-top: 0;
        }

        .recording-section {
          margin-bottom: 30px;
        }

        .button-group {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
          flex-wrap: wrap;
        }

        .btn {
          padding: 10px 15px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          transition: all 0.3s;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-primary {
          background-color: #007bff;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #0056b3;
        }

        .btn-success {
          background-color: #28a745;
          color: white;
        }

        .btn-success:hover:not(:disabled) {
          background-color: #218838;
        }

        .btn-danger {
          background-color: #dc3545;
          color: white;
        }

        .btn-danger:hover:not(:disabled) {
          background-color: #c82333;
        }

        .btn-warning {
          background-color: #ffc107;
          color: black;
        }

        .btn-warning:hover:not(:disabled) {
          background-color: #e0a800;
        }

        .recording-info {
          display: flex;
          gap: 20px;
          padding: 10px;
          background-color: #e8f4f8;
          border-radius: 4px;
          font-size: 14px;
        }

        .profile-section {
          margin-bottom: 20px;
        }

        .input-group {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
        }

        .text-input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        }

        .text-input:disabled {
          background-color: #f0f0f0;
          cursor: not-allowed;
        }

        .waypoints-list {
          margin-top: 20px;
        }

        .waypoints-scroll {
          max-height: 200px;
          overflow-y: auto;
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 10px;
          background-color: white;
        }

        .waypoint-item {
          display: flex;
          gap: 10px;
          padding: 8px;
          border-bottom: 1px solid #eee;
          font-size: 12px;
        }

        .waypoint-item:last-child {
          border-bottom: none;
        }

        .waypoint-number {
          font-weight: bold;
          color: #007bff;
          min-width: 30px;
        }

        .waypoint-time {
          color: #666;
          flex: 1;
        }
      `}</style>
    </div>
  );
};

export default MotionRecorder;
