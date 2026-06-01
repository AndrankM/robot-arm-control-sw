"""
Motor Control Module
Handles stepper motors (via SERVO42C) and servo motors
Controls GPIO pins and PWM signals
"""

import time
import logging
from typing import Dict, List
try:
    import RPi.GPIO as GPIO
except ImportError:
    # Mock GPIO for development on non-RPi systems
    import sys
    from unittest.mock import MagicMock
    GPIO = MagicMock()

from config import GPIO_PINS, STEPPER_CONFIG, SERVO_CONFIG, JOINT_LIMITS, HOMING

logger = logging.getLogger(__name__)

class StepperMotor:
    """Controls a stepper motor via SERVO42C driver"""
    
    def __init__(self, name: str, pins: Dict[str, int]):
        """
        Initialize stepper motor
        
        Args:
            name: Motor name (base, shoulder, elbow, wrist)
            pins: Dict with 'step', 'dir', 'enable' pin numbers
        """
        self.name = name
        self.pins = pins
        self.current_position = 0  # steps
        self.is_moving = False
        self.homed = False
        
    def initialize(self):
        """Setup GPIO pins"""
        GPIO.setmode(GPIO.BCM)
        GPIO.setup(self.pins['step'], GPIO.OUT)
        GPIO.setup(self.pins['dir'], GPIO.OUT)
        GPIO.setup(self.pins['enable'], GPIO.OUT)
        GPIO.output(self.pins['enable'], GPIO.LOW)  # Active low
        logger.info(f"Stepper '{self.name}' initialized")
        
    def enable(self):
        """Enable motor"""
        GPIO.output(self.pins['enable'], GPIO.LOW)
        
    def disable(self):
        """Disable motor"""
        GPIO.output(self.pins['enable'], GPIO.HIGH)
        
    def set_direction(self, direction: int):
        """Set motor direction (1 or -1)"""
        GPIO.output(self.pins['dir'], GPIO.HIGH if direction > 0 else GPIO.LOW)
        
    def step(self, steps: int, frequency: int = 1000):
        """
        Move motor by N steps
        
        Args:
            steps: Number of steps (positive or negative)
            frequency: Pulse frequency in Hz
        """
        if steps == 0:
            return
            
        direction = 1 if steps > 0 else -1
        self.set_direction(direction)
        self.enable()
        
        abs_steps = abs(steps)
        pulse_duration = 1 / (2 * frequency)
        
        for _ in range(abs_steps):
            GPIO.output(self.pins['step'], GPIO.HIGH)
            time.sleep(pulse_duration)
            GPIO.output(self.pins['step'], GPIO.LOW)
            time.sleep(pulse_duration)
            
        self.current_position += steps
        
    def home(self, timeout: int = 10):
        """Home motor using end switch"""
        logger.info(f"Homing {self.name}...")
        # TODO: Implement end-switch detection
        self.current_position = 0
        self.homed = True
        
    def cleanup(self):
        """Cleanup GPIO"""
        self.disable()

class ServoMotor:
    """Controls a servo motor via PWM"""
    
    def __init__(self, name: str, pin: int, config: Dict):
        """
        Initialize servo motor
        
        Args:
            name: Motor name (gripper, head_pan)
            pin: GPIO pin number for PWM
            config: Config dict with min/max angles
        """
        self.name = name
        self.pin = pin
        self.config = config
        self.current_angle = config['neutral_angle']
        self.pwm = None
        
    def initialize(self):
        """Setup PWM"""
        GPIO.setmode(GPIO.BCM)
        GPIO.setup(self.pin, GPIO.OUT)
        self.pwm = GPIO.PWM(self.pin, 50)  # 50Hz for standard servo
        self.pwm.start(0)
        logger.info(f"Servo '{self.name}' initialized")
        
    def set_angle(self, angle: float):
        """
        Set servo angle
        
        Args:
            angle: Target angle in degrees
        """
        # Clamp angle
        angle = max(self.config['min_angle'], min(angle, self.config['max_angle']))
        
        # Convert angle to PWM duty cycle (0-180° → 2.5%-12.5% duty)
        duty_cycle = 2.5 + (angle / 180) * 10
        self.pwm.ChangeDutyCycle(duty_cycle)
        self.current_angle = angle
        
    def cleanup(self):
        """Cleanup PWM"""
        if self.pwm:
            self.pwm.stop()

class MotorController:
    """High-level motor control interface"""
    
    def __init__(self):
        self.steppers: Dict[str, StepperMotor] = {}
        self.servos: Dict[str, ServoMotor] = {}
        self.is_homed = False
        self.emergency_stop_active = False
        
    def initialize(self):
        """Initialize all motors"""
        logger.info("Initializing motor controller...")
        
        # Setup steppers
        for name, pins in GPIO_PINS['stepper'].items():
            self.steppers[name] = StepperMotor(name, pins)
            self.steppers[name].initialize()
            
        # Setup servos
        for name, pin in GPIO_PINS['servo'].items():
            config = SERVO_CONFIG.get(name, {})
            self.servos[name] = ServoMotor(name, pin, config)
            self.servos[name].initialize()
            
        logger.info("Motor controller ready")
        
    def get_current_positions(self) -> Dict:
        """Get current position of all joints"""
        return {
            'steppers': {name: motor.current_position for name, motor in self.steppers.items()},
            'servos': {name: motor.current_angle for name, motor in self.servos.items()}
        }
        
    def move_joint(self, joint_name: str, target_value: float, speed: int = 1000):
        """
        Move a joint to target position/angle
        
        Args:
            joint_name: Name of joint (e.g., 'base', 'gripper')
            target_value: Target position (steps for stepper, degrees for servo)
            speed: Speed (steps/sec for stepper, degrees/sec for servo)
        """
        if joint_name in self.steppers:
            motor = self.steppers[joint_name]
            steps_to_move = int(target_value) - motor.current_position
            motor.step(steps_to_move, frequency=speed)
        elif joint_name in self.servos:
            motor = self.servos[joint_name]
            motor.set_angle(target_value)
            
    def home_all_joints(self):
        """Home all joints using end switches"""
        logger.info("Starting homing sequence...")
        try:
            for name, motor in self.steppers.items():
                motor.home(timeout=HOMING['timeout'])
            self.is_homed = True
            logger.info("Homing complete")
        except Exception as e:
            logger.error(f"Homing failed: {e}")
            raise
            
    def emergency_stop(self):
        """Trigger emergency stop"""
        logger.warning("EMERGENCY STOP ACTIVATED!")
        self.emergency_stop_active = True
        for motor in self.steppers.values():
            motor.disable()
        # Optionally move servos to safe position
        
    def reset_emergency_stop(self):
        """Reset emergency stop"""
        logger.info("Resetting emergency stop")
        self.emergency_stop_active = False
        for motor in self.steppers.values():
            motor.enable()
            
    def cleanup(self):
        """Cleanup all GPIO and connections"""
        logger.info("Cleaning up motor controller...")
        for motor in self.steppers.values():
            motor.cleanup()
        for motor in self.servos.values():
            motor.cleanup()
        GPIO.cleanup()
