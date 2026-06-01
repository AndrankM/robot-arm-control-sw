import { io, Socket } from 'socket.io-client';

class RobotAPI {
  private socket: Socket;

  constructor(serverUrl = 'http://localhost:5000') {
    this.socket = io(serverUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.socket.on('connect', () => {
      console.log('Connected to robot control system');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from robot control system');
    });

    this.socket.on('error', (data: unknown) => {
      console.error('Robot error:', data);
    });
  }

  // ========== MANUAL CONTROL ==========

  moveJoint(joint: string, value: number, speed = 1000): void {
    this.socket.emit('move_joint', { joint, value, speed });
  }

  setJointAngle(joint: string, angle: number): void {
    this.socket.emit('set_joint_angle', { joint, angle });
  }

  // ========== KINEMATICS ==========

  setEndEffectorPosition(x: number, y: number, z: number): void {
    this.socket.emit('set_end_effector_position', { x, y, z });
  }

  // ========== HOMING ==========

  home(): void {
    this.socket.emit('home');
  }

  // ========== MOTION RECORDING & PLAYBACK ==========

  recordWaypoint(): void {
    this.socket.emit('record_waypoint');
  }

  saveProfile(name: string, waypoints: unknown[]): void {
    this.socket.emit('save_profile', { name, waypoints });
  }

  playProfile(name: string): void {
    this.socket.emit('play_profile', { name });
  }

  stopPlayback(): void {
    this.socket.emit('stop_playback');
  }

  // ========== EMERGENCY STOP ==========

  emergencyStop(): void {
    this.socket.emit('emergency_stop');
  }

  resetEmergencyStop(): void {
    this.socket.emit('reset_emergency_stop');
  }

  // ========== STATE QUERIES ==========

  getRobotState(): void {
    this.socket.emit('get_robot_state');
  }

  getProfiles(): void {
    this.socket.emit('get_profiles');
  }

  // ========== EVENT LISTENING ==========

  on(event: string, callback: (...args: unknown[]) => void): void {
    this.socket.on(event, callback);
  }

  once(event: string, callback: (...args: unknown[]) => void): void {
    this.socket.once(event, callback);
  }

  off(event: string, callback: (...args: unknown[]) => void): void {
    this.socket.off(event, callback);
  }

  // ========== CONNECTION ==========

  disconnect(): void {
    this.socket.disconnect();
  }

  connect(): void {
    this.socket.connect();
  }
}

export default RobotAPI;
