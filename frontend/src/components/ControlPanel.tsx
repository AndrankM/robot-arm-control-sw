import React, { useState, useEffect } from 'react';
import RobotAPI from '../services/robotAPI';

interface ControlPanelProps {
  robotAPI: RobotAPI;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ robotAPI }) => {
  const [jointValues, setJointValues] = useState({
    base: 0,
    shoulder: 0,
    elbow: 0,
    wrist: 0,
    gripper: 50,
    head_pan: 0
  });

  const [speed, setSpeed] = useState(1000);
  const [selectedJoint, setSelectedJoint] = useState('base');

  const joints = [
    { name: 'base', label: 'Base Rotation', min: -180, max: 180 },
    { name: 'shoulder', label: 'Shoulder', min: -90, max: 90 },
    { name: 'elbow', label: 'Elbow', min: -90, max: 90 },
    { name: 'wrist', label: 'Wrist', min: -180, max: 180 },
    { name: 'gripper', label: 'Gripper', min: 0, max: 100 },
    { name: 'head_pan', label: 'Head Pan', min: -90, max: 90 }
  ];

  const handleJointChange = (jointName: string, value: number) => {
    setJointValues(prev => ({
      ...prev,
      [jointName]: value
    }));
    robotAPI.setJointAngle(jointName, value);
  };

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSpeed(parseInt(e.target.value));
  };

  const handleResetJoint = (jointName: string) => {
    const joint = joints.find(j => j.name === jointName);
    if (joint) {
      const midpoint = (joint.min + joint.max) / 2;
      handleJointChange(jointName, midpoint);
    }
  };

  return (
    <div className="control-panel">
      <h2>Manual Control Panel</h2>

      <div className="speed-control">
        <label>Movement Speed:</label>
        <input
          type="range"
          min="100"
          max="5000"
          value={speed}
          onChange={handleSpeedChange}
          className="slider"
        />
        <span>{speed} steps/sec</span>
      </div>

      <div className="joint-controls">
        {joints.map(joint => (
          <div key={joint.name} className="joint-control">
            <label>{joint.label}</label>
            <div className="slider-group">
              <span className="min-value">{joint.min}°</span>
              <input
                type="range"
                min={joint.min}
                max={joint.max}
                value={jointValues[joint.name as keyof typeof jointValues]}
                onChange={(e) => handleJointChange(joint.name, parseInt(e.target.value))}
                className="slider"
              />
              <span className="max-value">{joint.max}°</span>
            </div>
            <div className="value-display">
              <span>Value: {jointValues[joint.name as keyof typeof jointValues]}°</span>
              <button 
                onClick={() => handleResetJoint(joint.name)}
                className="reset-btn"
              >
                Reset
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .control-panel {
          border: 2px solid #333;
          border-radius: 8px;
          padding: 20px;
          background-color: #f9f9f9;
          max-width: 600px;
          margin: 20px;
        }

        .control-panel h2 {
          color: #333;
          margin-top: 0;
        }

        .speed-control {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
          padding: 15px;
          background-color: #e8f4f8;
          border-radius: 6px;
        }

        .joint-controls {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .joint-control {
          padding: 15px;
          background-color: white;
          border: 1px solid #ddd;
          border-radius: 6px;
        }

        .joint-control label {
          display: block;
          font-weight: bold;
          margin-bottom: 10px;
          color: #333;
        }

        .slider-group {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .slider {
          flex: 1;
          cursor: pointer;
        }

        .min-value, .max-value {
          font-size: 12px;
          color: #666;
          min-width: 40px;
        }

        .value-display {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          color: #666;
        }

        .reset-btn {
          padding: 5px 15px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }

        .reset-btn:hover {
          background-color: #0056b3;
        }
      `}</style>
    </div>
  );
};

export default ControlPanel;
