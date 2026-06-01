"""
WebSocket Handlers for Real-time Robot Control
Handles all WebSocket events from connected clients
"""

import logging
from flask_socketio import emit, join_room, leave_room
import threading

logger = logging.getLogger(__name__)

def setup_websocket_handlers(socketio, app):
    """Setup all WebSocket event handlers"""
    
    # ============ CONNECTION EVENTS ============
    
    @socketio.on('connect')
    def handle_connect():
        logger.info(f"Client connected: {request.sid}")
        emit('connection_response', {'data': 'Connected to robot control system'})
        
    @socketio.on('disconnect')
    def handle_disconnect():
        logger.info(f"Client disconnected: {request.sid}")
        
    # ============ MANUAL CONTROL ============
    
    @socketio.on('move_joint')
    def handle_move_joint(data):
        """
        Real-time joint movement
        
        Expected data: {
            'joint': 'base',
            'value': 100,
            'speed': 500
        }
        """
        try:
            joint = data['joint']
            value = data['value']
            speed = data.get('speed', 1000)
            
            if app.motor_controller.emergency_stop_active:
                emit('error', {'message': 'Emergency stop active!'})
                return
                
            app.motor_controller.move_joint(joint, value, speed)
            emit('joint_moved', {'joint': joint, 'value': value}, broadcast=True)
            
        except Exception as e:
            logger.error(f"Move joint error: {e}")
            emit('error', {'message': str(e)})
            
    @socketio.on('set_joint_angle')
    def handle_set_joint_angle(data):
        """Set joint to absolute angle/position"""
        try:
            joint = data['joint']
            angle = data['angle']
            
            app.motor_controller.move_joint(joint, angle)
            current_pos = app.motor_controller.get_current_positions()
            emit('state_update', current_pos, broadcast=True)
            
        except Exception as e:
            logger.error(f"Set joint angle error: {e}")
            emit('error', {'message': str(e)})
            
    # ============ KINEMATICS ============
    
    @socketio.on('set_end_effector_position')
    def handle_set_end_effector(data):
        """
        Move end effector to 3D position using inverse kinematics
        
        Expected data: {
            'x': 0.3,
            'y': 0.2,
            'z': 0.5
        }
        """
        try:
            target_pos = [data['x'], data['y'], data['z']]
            current_pos = app.motor_controller.get_current_positions()
            
            # Get current joint angles
            current_angles = [
                current_pos['steppers']['base'],
                current_pos['steppers']['shoulder'],
                current_pos['steppers']['elbow'],
                current_pos['steppers']['wrist']
            ]
            
            # Calculate IK
            joint_angles = app.kinematics.inverse_kinematics(target_pos, current_angles)
            
            if joint_angles is None:
                emit('error', {'message': 'Target position unreachable'})
                return
                
            # Move to calculated angles
            joints = ['base', 'shoulder', 'elbow', 'wrist']
            for joint, angle in zip(joints, joint_angles):
                app.motor_controller.move_joint(joint, angle)
                
            emit('end_effector_moved', {'position': target_pos}, broadcast=True)
            
        except Exception as e:
            logger.error(f"IK calculation error: {e}")
            emit('error', {'message': str(e)})
            
    # ============ HOMING ============
    
    @socketio.on('home')
    def handle_home():
        """Start homing sequence"""
        try:
            def homing_thread():
                app.motor_controller.home_all_joints()
                emit('homing_complete', broadcast=True)
                
            thread = threading.Thread(target=homing_thread, daemon=True)
            thread.start()
            emit('homing_started', broadcast=True)
            
        except Exception as e:
            logger.error(f"Homing error: {e}")
            emit('error', {'message': str(e)})
            
    # ============ MOTION RECORDING & PLAYBACK ============
    
    @socketio.on('record_waypoint')
    def handle_record_waypoint():
        """Record current position as waypoint"""
        try:
            waypoint = app.motion_planner.record_waypoint()
            emit('waypoint_recorded', waypoint, broadcast=True)
        except Exception as e:
            logger.error(f"Record waypoint error: {e}")
            emit('error', {'message': str(e)})
            
    @socketio.on('save_profile')
    def handle_save_profile(data):
        """Save motion profile"""
        try:
            from robot.motion import MotionProfile
            
            profile_name = data['name']
            waypoints = data['waypoints']
            
            profile = MotionProfile(profile_name, waypoints)
            success = app.motion_planner.save_profile(profile)
            
            if success:
                emit('profile_saved', {'name': profile_name}, broadcast=True)
            else:
                emit('error', {'message': 'Failed to save profile'})
                
        except Exception as e:
            logger.error(f"Save profile error: {e}")
            emit('error', {'message': str(e)})
            
    @socketio.on('play_profile')
    def handle_play_profile(data):
        """Play motion profile"""
        try:
            profile_name = data['name']
            
            def playback_thread():
                success = app.motion_planner.play_profile(profile_name)
                if success:
                    emit('playback_complete', broadcast=True)
                else:
                    emit('error', {'message': 'Playback failed'})
                    
            thread = threading.Thread(target=playback_thread, daemon=True)
            thread.start()
            emit('playback_started', broadcast=True)
            
        except Exception as e:
            logger.error(f"Play profile error: {e}")
            emit('error', {'message': str(e)})
            
    @socketio.on('stop_playback')
    def handle_stop_playback():
        """Stop current playback"""
        try:
            app.motion_planner.stop_playback()
            emit('playback_stopped', broadcast=True)
        except Exception as e:
            logger.error(f"Stop playback error: {e}")
            emit('error', {'message': str(e)})
            
    # ============ EMERGENCY STOP ============
    
    @socketio.on('emergency_stop')
    def handle_emergency_stop():
        """Trigger emergency stop"""
        try:
            app.motor_controller.emergency_stop()
            emit('emergency_stop_active', broadcast=True)
            logger.warning("EMERGENCY STOP triggered via WebSocket")
        except Exception as e:
            logger.error(f"Emergency stop error: {e}")
            
    @socketio.on('reset_emergency_stop')
    def handle_reset_emergency_stop():
        """Reset emergency stop"""
        try:
            app.motor_controller.reset_emergency_stop()
            emit('emergency_stop_reset', broadcast=True)
        except Exception as e:
            logger.error(f"Reset emergency stop error: {e}")
            emit('error', {'message': str(e)})
            
    # ============ STATE QUERIES ============
    
    @socketio.on('get_robot_state')
    def handle_get_state():
        """Get current robot state"""
        try:
            state = {
                'positions': app.motor_controller.get_current_positions(),
                'is_homed': app.motor_controller.is_homed,
                'emergency_stop': app.motor_controller.emergency_stop_active
            }
            emit('robot_state', state)
        except Exception as e:
            logger.error(f"Get state error: {e}")
            emit('error', {'message': str(e)})
            
    @socketio.on('get_profiles')
    def handle_get_profiles():
        """Get list of available profiles"""
        try:
            profiles = app.motion_planner.list_profiles()
            emit('profiles_list', {'profiles': profiles})
        except Exception as e:
            logger.error(f"Get profiles error: {e}")
            emit('error', {'message': str(e)})
            
    # ============ ERROR HANDLING ============
    
    @socketio.on_error_default
    def default_error_handler(e):
        logger.error(f"WebSocket error: {e}")
        emit('error', {'message': 'Internal error'})
