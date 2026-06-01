"""
Main Flask application for Robot Arm Control System
Handles HTTP and WebSocket connections
"""

from flask import Flask, render_template, jsonify
from flask_socketio import SocketIO, emit, on_error_default
from flask_cors import CORS
import logging
from datetime import datetime

# Import robot control modules
from robot.motor_control import MotorController
from robot.kinematics import KinematicsEngine
from robot.motion import MotionPlanner
from api.handlers import setup_websocket_handlers

# ============ APP SETUP ============
app = Flask(__name__, template_folder='../frontend/build', static_folder='../frontend/build/static')
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# ============ LOGGING ============
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# ============ ROBOT INITIALIZATION ============
motor_controller = MotorController()
kinematics = KinematicsEngine()
motion_planner = MotionPlanner(motor_controller)

# Store in app context for access in handlers
app.motor_controller = motor_controller
app.kinematics = kinematics
app.motion_planner = motion_planner
app.socketio = socketio

# ============ ROUTES ============

@app.route('/')
def index():
    """Serve React frontend"""
    return app.send_static_file('index.html')

@app.route('/api/robot/status', methods=['GET'])
def robot_status():
    """Get current robot state"""
    try:
        status = {
            'timestamp': datetime.now().isoformat(),
            'joints': motor_controller.get_current_positions(),
            'is_homed': motor_controller.is_homed,
            'emergency_stop': motor_controller.emergency_stop_active
        }
        return jsonify(status), 200
    except Exception as e:
        logger.error(f"Error getting robot status: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/robot/home', methods=['POST'])
def home_robot():
    """Trigger homing sequence"""
    try:
        motor_controller.home_all_joints()
        return jsonify({'status': 'homing_complete'}), 200
    except Exception as e:
        logger.error(f"Error during homing: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/profiles', methods=['GET'])
def list_profiles():
    """Get list of saved motion profiles"""
    try:
        profiles = motion_planner.list_profiles()
        return jsonify({'profiles': profiles}), 200
    except Exception as e:
        logger.error(f"Error listing profiles: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/profiles/<profile_name>', methods=['GET'])
def load_profile(profile_name):
    """Load a motion profile"""
    try:
        profile = motion_planner.load_profile(profile_name)
        return jsonify(profile), 200
    except Exception as e:
        logger.error(f"Error loading profile: {e}")
        return jsonify({'error': str(e)}), 500

# ============ WEBSOCKET EVENTS ============
setup_websocket_handlers(socketio, app)

# ============ ERROR HANDLING ============
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    logger.error(f"Internal error: {error}")
    return jsonify({'error': 'Internal server error'}), 500

@socketio.on_error_default
def default_error_handler(e):
    logger.error(f"WebSocket error: {e}")

# ============ MAIN ============
if __name__ == '__main__':
    try:
        logger.info("Starting Robot Arm Control System...")
        motor_controller.initialize()
        logger.info("Motor controller initialized")
        
        socketio.run(app, host='0.0.0.0', port=5000, debug=True, allow_unsafe_werkzeug=True)
    except KeyboardInterrupt:
        logger.info("Shutting down...")
        motor_controller.cleanup()
    except Exception as e:
        logger.error(f"Fatal error: {e}")
        motor_controller.cleanup()
