import React, { useState } from 'react';
import RobotAPI from '../services/robotAPI';

interface EmergencyStopProps {
  robotAPI: RobotAPI;
  onEmergencyStop?: () => void;
}

const EmergencyStop: React.FC<EmergencyStopProps> = ({ robotAPI, onEmergencyStop }) => {
  const [isActive, setIsActive] = useState(false);
  const [lastActivated, setLastActivated] = useState<Date | null>(null);

  const handleEmergencyStop = () => {
    robotAPI.emergencyStop();
    setIsActive(true);
    setLastActivated(new Date());
    if (onEmergencyStop) {
      onEmergencyStop();
    }
  };

  const handleResetEmergencyStop = () => {
    robotAPI.resetEmergencyStop();
    setIsActive(false);
  };

  return (
    <div className="emergency-stop-container">
      <div className={`emergency-stop ${isActive ? 'active' : ''}`}>
        <button
          onClick={handleEmergencyStop}
          disabled={isActive}
          className="emergency-button"
          title="Press to trigger emergency stop"
        >
          <span className="button-text">🛑</span>
          <span className="button-label">EMERGENCY STOP</span>
        </button>
      </div>

      {isActive && (
        <div className="emergency-status">
          <div className="status-message">
            <span className="warning-icon">⚠️</span>
            EMERGENCY STOP ACTIVE
          </div>
          <p className="status-time">
            Activated: {lastActivated?.toLocaleTimeString()}
          </p>
          <button
            onClick={handleResetEmergencyStop}
            className="reset-button"
          >
            Reset Emergency Stop
          </button>
        </div>
      )}

      <style>{`
        .emergency-stop-container {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 1000;
        }

        .emergency-stop {
          margin-bottom: 15px;
        }

        .emergency-button {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          border: 4px solid #fff;
          background: linear-gradient(135deg, #ff0000, #cc0000);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          font-weight: bold;
          color: white;
          font-size: 48px;
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
          transition: all 0.3s;
        }

        .emergency-button:hover:not(:disabled) {
          transform: scale(1.1);
          box-shadow: 0 12px 24px rgba(255, 0, 0, 0.5);
        }

        .emergency-button:active:not(:disabled) {
          transform: scale(0.95);
        }

        .emergency-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          background: linear-gradient(135deg, #ff6666, #ff3333);
          animation: pulse 1s infinite;
        }

        .button-text {
          font-size: 48px;
          line-height: 1;
        }

        .button-label {
          font-size: 10px;
          text-align: center;
          line-height: 1.2;
        }

        .emergency-status {
          background-color: #fff3cd;
          border: 2px solid #ff0000;
          border-radius: 8px;
          padding: 15px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
          min-width: 250px;
        }

        .status-message {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 16px;
          font-weight: bold;
          color: #ff0000;
          margin-bottom: 10px;
        }

        .warning-icon {
          font-size: 24px;
          animation: blink 1s infinite;
        }

        .status-time {
          margin: 8px 0;
          font-size: 12px;
          color: #666;
        }

        .reset-button {
          width: 100%;
          padding: 10px;
          background-color: #ffc107;
          border: none;
          border-radius: 4px;
          font-weight: bold;
          cursor: pointer;
          font-size: 14px;
          margin-top: 10px;
          transition: all 0.3s;
        }

        .reset-button:hover {
          background-color: #e0a800;
        }

        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 8px 16px rgba(255, 0, 0, 0.5);
          }
          50% {
            box-shadow: 0 8px 24px rgba(255, 0, 0, 0.8);
          }
        }

        @keyframes blink {
          0%, 50%, 100% {
            opacity: 1;
          }
          25%, 75% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
};

export default EmergencyStop;
