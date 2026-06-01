"""
Configuration file for Robot Arm Control System
Defines GPIO pins, motor limits, and system parameters
"""

# ============ GPIO PIN MAPPING ============
GPIO_PINS = {
    'stepper': {
        'base': {'step': 17, 'dir': 27, 'enable': 22},
        'shoulder': {'step': 23, 'dir': 24, 'enable': 25},
        'elbow': {'step': 10, 'dir': 9, 'enable': 11},
        'wrist': {'step': 8, 'dir': 7, 'enable': 12}
    },
    'servo': {
        'gripper': 18,  # PWM pin for gripper servo
        'head_pan': 19  # PWM pin for head pan servo
    },
    'end_switches': {
        'base': 4,
        'shoulder': 5,
        'elbow': 6,
        'wrist': 13,
        'gripper': 14,
        'head_pan': 15
    },
    'emergency_stop': 16
}

# ============ MOTOR SPECIFICATIONS ============
STEPPER_CONFIG = {
    'steps_per_revolution': 200,  # SERVO42C: adjust based on your motor
    'microsteps': 16,  # Adjust based on driver setting
    'frequency': 1000,  # Hz - pulse frequency
    'acceleration': 100,  # steps/sec²
    'max_speed': 2000  # steps/sec
}

SERVO_CONFIG = {
    'gripper': {
        'min_angle': 0,
        'max_angle': 180,
        'neutral_angle': 90,
        'speed': 60  # degrees/sec
    },
    'head_pan': {
        'min_angle': -90,
        'max_angle': 90,
        'neutral_angle': 0,
        'speed': 60
    }
}

# ============ JOINT LIMITS ============
JOINT_LIMITS = {
    'base': {'min': -180, 'max': 180},  # degrees
    'shoulder': {'min': -90, 'max': 90},
    'elbow': {'min': -90, 'max': 90},
    'wrist': {'min': -180, 'max': 180},
    'gripper': {'min': 0, 'max': 100},  # percentage open
    'head_pan': {'min': -90, 'max': 90}
}

# ============ HOMING PARAMETERS ============
HOMING = {
    'speed': 500,  # steps/sec during homing
    'timeout': 10,  # seconds
    'direction': {  # Direction to move for homing
        'base': 1,
        'shoulder': 1,
        'elbow': 1,
        'wrist': 1,
        'gripper': -1,
        'head_pan': -1
    }
}

# ============ COMMUNICATION ============
FLASK_CONFIG = {
    'host': '0.0.0.0',  # Listen on all interfaces
    'port': 5000,
    'debug': True
}

# ============ URDF ============
URDF_PATH = 'robot_urdf/robot.urdf'
