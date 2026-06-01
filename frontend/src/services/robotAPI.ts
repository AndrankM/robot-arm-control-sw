"""
Robot Arm Control API Service
Handles WebSocket communication with backend
"""

import io from 'socket.io-client';

class RobotAPI {
  constructor(serverUrl = 'http://localhost:5000') {
    this.socket = io(serverUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });
    
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.socket.on('connect', () => {
      console.log('Connected to robot control system');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from robot control system');
    });

    this.socket.on('error', (data) => {
      console.error('Robot error:', data);
    });
  }

  // ========== MANUAL CONTROL ==========

  moveJoint(joint, value, speed = 1000) {
    this.socket.emit('move_joint', {
      joint: joint,
      value: value,
      speed: speed
    });
  }

  setJointAngle(joint, angle) {
    this.socket.emit('set_joint_angle', {
      joint: joint,
      angle: angle
    });
  }

  // ========== KINEMATICS ==========

  setEndEffectorPosition(x, y, z) {
    this.socket.emit('set_end_effector_position', {
      x: x,
      y: y,
      z: z
    });
  }

  // ========== HOMING ==========

  home() {
    this.socket.emit('home');
  }

  // ========== MOTION RECORDING & PLAYBACK ==========

  recordWaypoint() {
    this.socket.emit('record_waypoint');
  }

  saveProfile(name, waypoints) {
    this.socket.emit('save_profile', {
      name: name,
      waypoints: waypoints
    });
  }

  playProfile(name) {
    this.socket.emit('play_profile', {
      name: name
    });
  }

  stopPlayback() {
    this.socket.emit('stop_playback');
  }

  // ========== EMERGENCY STOP ==========

  emergencyStop() {
    this.socket.emit('emergency_stop');
  }

  resetEmergencyStop() {
    this.socket.emit('reset_emergency_stop');
  }

  // ========== STATE QUERIES ==========

  getRobotState() {
    this.socket.emit('get_robot_state');
  }

  getProfiles() {
    this.socket.emit('get_profiles');
  }

  // ========== EVENT LISTENING ==========

  on(event, callback) {
    this.socket.on(event, callback);
  }

  once(event, callback) {
    this.socket.once(event, callback);
  }

  off(event, callback) {
    this.socket.off(event, callback);
  }

  // ========== CONNECTION ==========

  disconnect() {
    this.socket.disconnect();
  }

  connect() {
    this.socket.connect();
  }
}

export default RobotAPI;
