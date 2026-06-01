"""
Kinematics Module
Handles forward and inverse kinematics using URDF
"""

import logging
from typing import Dict, List, Tuple
import numpy as np
try:
    import ikpy.chain
    import ikpy.utils
except ImportError:
    ikpy = None

from config import URDF_PATH, JOINT_LIMITS

logger = logging.getLogger(__name__)

class KinematicsEngine:
    """Manages robot kinematics"""
    
    def __init__(self, urdf_path: str = URDF_PATH):
        """
        Initialize kinematics engine
        
        Args:
            urdf_path: Path to URDF file
        """
        self.urdf_path = urdf_path
        self.chain = None
        self.joint_limits = JOINT_LIMITS
        
        try:
            self.load_urdf()
        except Exception as e:
            logger.warning(f"Could not load URDF: {e}. Using mock chain.")
            self.create_mock_chain()
            
    def load_urdf(self):
        """Load URDF and create kinematic chain"""
        if ikpy is None:
            raise ImportError("ikpy not installed")
            
        logger.info(f"Loading URDF from {self.urdf_path}")
        try:
            self.chain = ikpy.chain.Chain.from_urdf_file(self.urdf_path)
            logger.info("URDF loaded successfully")
        except FileNotFoundError:
            logger.error(f"URDF file not found: {self.urdf_path}")
            raise
            
    def create_mock_chain(self):
        """Create mock chain for development"""
        logger.warning("Using mock kinematics chain")
        self.chain = None
        
    def forward_kinematics(self, joint_angles: List[float]) -> np.ndarray:
        """
        Calculate end-effector position from joint angles
        
        Args:
            joint_angles: List of joint angles (in degrees or steps)
            
        Returns:
            End-effector 3D position [x, y, z]
        """
        if self.chain is None:
            logger.warning("Mock chain: returning dummy FK")
            return np.array([0.0, 0.0, 0.5])
            
        try:
            angles_rad = np.radians(joint_angles)
            pose = self.chain.forward_kinematics(angles_rad)
            position = pose[:3, 3]  # Extract translation
            return position
        except Exception as e:
            logger.error(f"FK calculation failed: {e}")
            return None
            
    def inverse_kinematics(self, target_position: List[float], 
                           initial_angles: List[float] = None) -> List[float]:
        """
        Calculate joint angles from end-effector position
        
        Args:
            target_position: Target 3D position [x, y, z]
            initial_angles: Initial joint configuration (optional)
            
        Returns:
            Joint angles required to reach target, or None if unreachable
        """
        if self.chain is None:
            logger.warning("Mock chain: returning dummy IK")
            return [0.0] * 4
            
        try:
            if initial_angles is None:
                initial_angles = self.get_default_pose()
                
            target_matrix = np.eye(4)
            target_matrix[:3, 3] = target_position
            
            ik_angles = self.chain.inverse_kinematics(
                target_matrix,
                initial_angles=np.radians(initial_angles),
                max_iterations=10000
            )
            
            # Convert to degrees and apply limits
            ik_angles_deg = np.degrees(ik_angles)
            ik_angles_deg = self.apply_joint_limits(ik_angles_deg)
            
            return ik_angles_deg.tolist()
        except Exception as e:
            logger.error(f"IK calculation failed: {e}")
            return None
            
    def apply_joint_limits(self, angles: np.ndarray) -> np.ndarray:
        """Clamp angles to joint limits"""
        # TODO: Apply limits based on joint_limits config
        return angles
        
    def get_default_pose(self) -> List[float]:
        """Get default neutral pose"""
        return [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
        
    def get_workspace_bounds(self) -> Dict:
        """Get workspace bounds (reachable area)"""
        # TODO: Calculate based on URDF
        return {
            'x': {'min': -0.5, 'max': 0.5},
            'y': {'min': -0.5, 'max': 0.5},
            'z': {'min': 0.0, 'max': 1.0}
        }
