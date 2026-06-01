"""
Motion Planning and Execution Module
Handles motion profiles, interpolation, and playback
"""

import json
import logging
import os
from typing import Dict, List
from datetime import datetime
import time

logger = logging.getLogger(__name__)

class MotionProfile:
    """Represents a recorded motion sequence"""
    
    def __init__(self, name: str, waypoints: List[Dict]):
        """
        Initialize motion profile
        
        Args:
            name: Profile name
            waypoints: List of waypoint dicts with joint positions
        """
        self.name = name
        self.waypoints = waypoints
        self.created_at = datetime.now().isoformat()
        self.duration = 0  # seconds
        
    def to_dict(self) -> Dict:
        """Convert to dictionary for JSON serialization"""
        return {
            'name': self.name,
            'created_at': self.created_at,
            'duration': self.duration,
            'waypoints': self.waypoints
        }

class MotionPlanner:
    """Plans and executes motions"""
    
    def __init__(self, motor_controller):
        """
        Initialize motion planner
        
        Args:
            motor_controller: MotorController instance
        """
        self.motor_controller = motor_controller
        self.profiles_dir = 'motion_profiles'
        self.current_profile = None
        self.is_playing = False
        
        # Create profiles directory if it doesn't exist
        os.makedirs(self.profiles_dir, exist_ok=True)
        
    def record_waypoint(self) -> Dict:
        """Record current robot position as waypoint"""
        positions = self.motor_controller.get_current_positions()
        waypoint = {
            'timestamp': datetime.now().isoformat(),
            'positions': positions,
            'duration_since_start': 0  # Updated during playback
        }
        logger.info(f"Waypoint recorded: {waypoint}")
        return waypoint
        
    def save_profile(self, profile: MotionProfile) -> bool:
        """Save motion profile to disk"""
        try:
            filepath = os.path.join(self.profiles_dir, f"{profile.name}.json")
            with open(filepath, 'w') as f:
                json.dump(profile.to_dict(), f, indent=2)
            logger.info(f"Profile saved: {filepath}")
            return True
        except Exception as e:
            logger.error(f"Failed to save profile: {e}")
            return False
            
    def load_profile(self, profile_name: str) -> MotionProfile:
        """Load motion profile from disk"""
        try:
            filepath = os.path.join(self.profiles_dir, f"{profile_name}.json")
            with open(filepath, 'r') as f:
                data = json.load(f)
            profile = MotionProfile(data['name'], data['waypoints'])
            logger.info(f"Profile loaded: {profile_name}")
            return profile
        except Exception as e:
            logger.error(f"Failed to load profile: {e}")
            return None
            
    def list_profiles(self) -> List[str]:
        """List available motion profiles"""
        try:
            files = os.listdir(self.profiles_dir)
            profiles = [f.replace('.json', '') for f in files if f.endswith('.json')]
            return profiles
        except Exception as e:
            logger.error(f"Failed to list profiles: {e}")
            return []
            
    def play_profile(self, profile_name: str) -> bool:
        """Play a motion profile"""
        try:
            profile = self.load_profile(profile_name)
            if not profile:
                return False
                
            self.current_profile = profile
            self.is_playing = True
            
            logger.info(f"Playing profile: {profile_name}")
            # TODO: Implement actual playback with interpolation
            
            self.is_playing = False
            return True
        except Exception as e:
            logger.error(f"Playback failed: {e}")
            self.is_playing = False
            return False
            
    def stop_playback(self):
        """Stop current playback"""
        self.is_playing = False
        logger.info("Playback stopped")
        
    def interpolate_waypoints(self, start: Dict, end: Dict, steps: int) -> List[Dict]:
        """
        Linear interpolation between two waypoints
        
        Args:
            start: Starting waypoint
            end: Ending waypoint
            steps: Number of interpolation steps
            
        Returns:
            List of interpolated waypoints
        """
        interpolated = []
        start_pos = start['positions']
        end_pos = end['positions']
        
        for i in range(steps + 1):
            alpha = i / steps if steps > 0 else 0
            waypoint = {'positions': {}}
            
            # Interpolate stepper positions
            for joint in start_pos.get('steppers', {}):
                start_val = start_pos['steppers'][joint]
                end_val = end_pos['steppers'][joint]
                waypoint['positions'][joint] = start_val + (end_val - start_val) * alpha
                
            # Interpolate servo angles
            for joint in start_pos.get('servos', {}):
                start_val = start_pos['servos'][joint]
                end_val = end_pos['servos'][joint]
                waypoint['positions'][joint] = start_val + (end_val - start_val) * alpha
                
            interpolated.append(waypoint)
            
        return interpolated
