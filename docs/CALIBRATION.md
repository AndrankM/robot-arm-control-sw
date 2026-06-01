# Robot Arm Control System - Calibration Guide

## Motor Calibration

### 1. Verify GPIO Connections

Before running the software:
- Check all stepper motor connections to SERVO42C drivers
- Verify servo motor PWM connections to RPi GPIO
- Test end switches continuity with multimeter
- Check power supply voltage (stepper, servo, RPi)

### 2. Configure GPIO Pins (config.py)

Update `GPIO_PINS` with your actual wiring:

```python
GPIO_PINS = {
    'stepper': {
        'base': {'step': 17, 'dir': 27, 'enable': 22},
        # Update these based on your RPi wiring
    },
    'end_switches': {
        'base': 4,
        # Check which GPIO pins you used
    }
}
```

### 3. Test Individual Motors

Run the test script to verify each motor:

```python
# Create test_motor.py in backend directory
from robot.motor_control import StepperMotor, ServoMotor
import time

# Test stepper
motor = StepperMotor('test', {'step': 17, 'dir': 27, 'enable': 22})
motor.initialize()
motor.enable()
motor.step(100)  # Step 100 times
motor.cleanup()

# Test servo
servo = ServoMotor('test', 18, {'min_angle': 0, 'max_angle': 180, 'neutral_angle': 90, 'speed': 60})
servo.initialize()
servo.set_angle(90)
time.sleep(1)
servo.set_angle(180)
servo.cleanup()
```

### 4. Motor Direction Calibration

If a motor moves in the wrong direction:

**For Stepper Motors:**
- Reverse the DIR pin by swapping its wire connection
- OR modify the direction value in motor control calls

**For Servo Motors:**
- Reverse min/max angles in SERVO_CONFIG
- Update min_angle and max_angle values

### 5. Homing Calibration

Adjust homing behavior in `config.py`:

```python
HOMING = {
    'speed': 500,  # Slower speed for safety during homing
    'timeout': 10,  # Seconds before timeout
    'direction': {
        'base': 1,  # 1 = forward, -1 = reverse
        'shoulder': 1,
        # Set direction toward end switches
    }
}
```

### 6. Joint Limits Configuration

Set valid motion ranges to prevent collisions:

```python
JOINT_LIMITS = {
    'base': {'min': -180, 'max': 180},
    'shoulder': {'min': -90, 'max': 90},
    'elbow': {'min': -90, 'max': 90},
    'wrist': {'min': -180, 'max': 180},
}
```

### 7. URDF Inverse Kinematics Calibration

1. **Export URDF from SolidWorks:**
   - File → Export → URDF
   - Save to `robot_urdf/robot.urdf`

2. **Verify Joint Definitions:**
   - Check that joint names match your config
   - Verify origin and axis values
   - Confirm joint limits in URDF

3. **Test IK Solver:**
   - Use point-and-click control in UI
   - Verify end effector reaches target positions
   - Check for unreachable area warnings

### 8. Speed and Acceleration

Fine-tune motion smoothness:

```python
STEPPER_CONFIG = {
    'frequency': 1000,  # Hz (higher = faster pulses)
    'acceleration': 100,  # steps/sec²
    'max_speed': 2000  # steps/sec
}
```

### 9. Emergency Stop Testing

1. Press Emergency Stop button in UI
2. Verify all motors disable immediately
3. Check for any residual motion
4. Test reset function
5. Verify proper GPIO state

### 10. End Switch Verification

For each joint with an end switch:

1. Manually move joint until switch triggers
2. Check GPIO input reads LOW
3. Update homing timeout if needed
4. Test full homing sequence

## Troubleshooting

### Motor Not Moving
- Check power supply
- Verify GPIO pin numbers
- Test with direct GPIO commands
- Check ENABLE pin state

### Motor Moving Wrong Direction
- See Motor Direction Calibration (section 4)
- Verify DIR pin logic

### IK Not Working
- Check URDF file path in config.py
- Verify URDF is valid XML
- Check joint names match motor names
- Test with simple positions first

### End Switch Not Detected
- Verify GPIO pin number
- Check switch continuity
- Test GPIO read directly
- Check pull-up/pull-down configuration

### WebSocket Connection Failed
- Verify RPi IP address
- Check firewall allows port 5000
- Ensure backend server is running
- Test with `http://ip:5000` in browser

## Performance Tuning

### Reduce Latency
- Increase WebSocket frequency
- Decrease motion interpolation steps
- Use faster GPIO library (if available)

### Increase Accuracy
- Increase stepper frequency (up to motor limit)
- Use higher microstepping (if driver supports)
- Improve end switch repeatability
- Recalibrate URDF measurements

### Stability
- Reduce acceleration for heavy loads
- Increase homing timeout
- Add more interpolation steps
- Use soft start/stop ramps
