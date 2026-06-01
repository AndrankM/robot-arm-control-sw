"""
Homing Module
Handles homing sequences using end switches
"""

import logging
import time
from typing import Dict
try:
    import RPi.GPIO as GPIO
except ImportError:
    from unittest.mock import MagicMock
    GPIO = MagicMock()

from config import GPIO_PINS, HOMING, STEPPER_CONFIG

logger = logging.getLogger(__name__)

class HomingManager:
    """Manages homing sequences for all joints"""
    
    def __init__(self, motor_controller):
        """
        Initialize homing manager
        
        Args:
            motor_controller: MotorController instance
        """
        self.motor_controller = motor_controller
        self.end_switch_pins = GPIO_PINS['end_switches']
        self.homed_joints = set()
        self.setup_end_switches()
        
    def setup_end_switches(self):
        """Setup end switch GPIO pins as inputs"""
        GPIO.setmode(GPIO.BCM)
        for joint, pin in self.end_switch_pins.items():
            try:
                GPIO.setup(pin, GPIO.IN, pull_up_down=GPIO.PUD_UP)
                logger.info(f"End switch for '{joint}' setup on pin {pin}")
            except Exception as e:
                logger.error(f"Failed to setup end switch for {joint}: {e}")
                
    def home_single_joint(self, joint_name: str, timeout: int = 10) -> bool:
        """
        Home a single joint
        
        Args:
            joint_name: Name of joint to home
            timeout: Timeout in seconds
            
        Returns:
            True if homing successful
        """
        logger.info(f"Homing joint: {joint_name}")
        
        if joint_name not in self.motor_controller.steppers:
            logger.error(f"Joint {joint_name} not found")
            return False
            
        motor = self.motor_controller.steppers[joint_name]
        end_switch_pin = self.end_switch_pins.get(joint_name)
        
        if end_switch_pin is None:
            logger.error(f"End switch pin not defined for {joint_name}")
            return False
            
        try:
            start_time = time.time()
            direction = HOMING['direction'].get(joint_name, 1)
            speed = HOMING['speed']
            
            # Move until end switch is pressed
            motor.enable()
            motor.set_direction(direction)
            
            while time.time() - start_time < timeout:
                # Check end switch
                if GPIO.input(end_switch_pin) == GPIO.LOW:  # End switch pressed
                    logger.info(f"End switch detected for {joint_name}")
                    motor.disable()
                    motor.current_position = 0  # Set home position
                    self.homed_joints.add(joint_name)
                    return True
                    
                # Step the motor
                motor.step(1, frequency=speed)
                time.sleep(0.001)  # Small delay
                
            logger.error(f"Homing timeout for {joint_name}")
            motor.disable()
            return False
            
        except Exception as e:
            logger.error(f"Homing failed for {joint_name}: {e}")
            return False
            
    def home_all_joints(self) -> bool:
        """Home all stepper joints sequentially"""
        logger.info("Starting homing for all joints...")
        all_homed = True
        
        for joint_name in self.motor_controller.steppers.keys():
            if not self.home_single_joint(joint_name):
                all_homed = False
                
        if all_homed:
            logger.info("All joints homed successfully")
            self.motor_controller.is_homed = True
        else:
            logger.warning("Some joints failed to home")
            
        return all_homed
        
    def is_joint_homed(self, joint_name: str) -> bool:
        """Check if joint is homed"""
        return joint_name in self.homed_joints
        
    def cleanup(self):
        """Cleanup GPIO"""
        GPIO.cleanup()
