import React, { useEffect, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import RobotVisualizer from './components/RobotVisualizer';
import MotionRecorder from './components/MotionRecorder';
import PresetSelector from './components/PresetSelector';
import EmergencyStop from './components/EmergencyStop';
import RobotAPI from './services/robotAPI';
import './App.css';

const App: React.FC = () => {
  const [robotAPI, setRobotAPI] = useState<RobotAPI | null>(null);
  interface RobotState {
    positions: { steppers: Record<string, number>; servos: Record<string, number> };
    is_homed: boolean;
    emergency_stop: boolean;
  }

  const [robotState, setRobotState] = useState<RobotState>({
    positions: { steppers: {}, servos: {} },
    is_homed: false,
    emergency_stop: false
  });

  useEffect(() => {
    // Initialize robot API
    const api = new RobotAPI('http://localhost:5000');
    setRobotAPI(api);

    // Listen for state updates
    api.on('state_update', (state: any) => {
      setRobotState(state);
    });

    api.on('robot_state', (state: any) => {
      setRobotState(state);
    });

    api.on('emergency_stop_active', () => {
      setRobotState(prev => ({ ...prev, emergency_stop: true }));
    });

    api.on('emergency_stop_reset', () => {
      setRobotState(prev => ({ ...prev, emergency_stop: false }));
    });

    api.on('homing_complete', () => {
      setRobotState(prev => ({ ...prev, is_homed: true }));
    });

    // Request initial state
    setTimeout(() => api.getRobotState(), 1000);

    return () => {
      api.disconnect();
    };
  }, []);

  const handleHome = () => {
    if (robotAPI) {
      robotAPI.home();
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🤖 Robot Arm Control System</h1>
          <div className="status-bar">
            <span className={`status-item ${robotState.is_homed ? 'active' : ''}`}>
              {robotState.is_homed ? '✅' : '⚠️'} Homed
            </span>
            <span className={`status-item ${robotState.emergency_stop ? 'critical' : ''}`}>
              {robotState.emergency_stop ? '🛑' : '✅'} Emergency Stop
            </span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="main-content">
          <div className="visualizer-section">
            <RobotVisualizer
              jointAngles={{
                base: robotState.positions.steppers?.base || 0,
                shoulder: robotState.positions.steppers?.shoulder || 0,
                elbow: robotState.positions.steppers?.elbow || 0,
                wrist: robotState.positions.steppers?.wrist || 0
              }}
            />
            <div className="home-section">
              <button className="home-button" onClick={handleHome}>
                🏠 Home All Joints
              </button>
            </div>
          </div>

          <div className="controls-section">
            {robotAPI && <ControlPanel robotAPI={robotAPI} />}
            {robotAPI && <MotionRecorder robotAPI={robotAPI} />}
            {robotAPI && <PresetSelector robotAPI={robotAPI} />}
          </div>
        </div>
      </main>

      {robotAPI && <EmergencyStop robotAPI={robotAPI} />}

      <footer className="app-footer">
        <p>Robot Arm Control System v0.1.0</p>
        <p>Raspberry Pi + SERVO42C Motor Drivers</p>
      </footer>
    </div>
  );
};

export default App;
