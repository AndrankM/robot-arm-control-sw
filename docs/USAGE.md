# Robot Arm Control System - Usage Guide

## Main Interface

### Control Sections

#### 1. **3D Visualizer**
- Displays real-time 3D model of robot arm
- Shows current joint positions
- Visualizes end effector position
- Use "Home All Joints" button to initialize

#### 2. **Manual Control Panel**
- **Movement Speed**: Adjust speed for all joints (100-5000 steps/sec)
- **Joint Sliders**: Control each joint individually
  - Base Rotation: -180° to +180°
  - Shoulder: -90° to +90°
  - Elbow: -90° to +90°
  - Wrist: -180° to +180°
  - Gripper: 0% to 100% open
  - Head Pan: -90° to +90°
- **Reset Buttons**: Return each joint to neutral position

#### 3. **Teach & Playback**
Record motion sequences by recording waypoints and save them as profiles

**Steps to Record a Motion:**
1. Click "Start Recording"
2. Move robot to desired positions using manual controls
3. Click "Record Waypoint" at each key position
4. Click "Stop Recording" when done
5. Enter profile name
6. Click "Save Profile"

**Playback Sequence:**
1. Go to "Motion Presets" section
2. Select profile from dropdown
3. Click "Play Profile"
4. Motion will execute automatically

#### 4. **Motion Presets**
- View and play saved motion profiles
- Refresh list to see newly saved profiles
- Stop playback at any time

#### 5. **Emergency Stop**
- **Big Red Button** (top right): Press immediately to stop all motors
- Provides audio/visual feedback
- Shows when activated and when reset

---

## Workflow Examples

### Example 1: Basic Homing
```
1. Connect to robot (wait for connection confirmation)
2. Click "Home All Joints"
3. Watch motors move until end switches trigger
4. Status will show "✅ Homed"
```

### Example 2: Manual Control
```
1. Adjust "Movement Speed" to desired value (default: 1000)
2. Move "Base Rotation" slider left/right
3. Move "Shoulder" slider to extend/retract arm
4. Use "Elbow" and "Wrist" sliders for fine positioning
5. Open/close gripper with "Gripper" slider
6. Click "Reset" buttons to return to neutral
```

### Example 3: Record & Playback Motion
```
1. Start Recording
2. Move arm to Position A using sliders
3. Click "Record Waypoint" 
4. Move arm to Position B
5. Click "Record Waypoint"
6. Move arm to Position C
7. Click "Record Waypoint"
8. Click "Stop Recording"
9. Enter name: "Pick_and_Place"
10. Click "Save Profile"
11. Now motion is saved and can be replayed from "Motion Presets"
```

### Example 4: Point-and-Click Control (IK)
```
Future feature - allows clicking 3D position in visualizer
to automatically calculate joint angles needed
```

---

## Real-Time Feedback

### Status Bar (Top)
- **✅ Homed / ⚠️ Not Homed**: Shows if robot has been homed
- **✅ Emergency Stop / 🛑 Active**: Shows emergency stop status

### 3D Visualizer
- Updates in real-time as you move sliders
- Red sphere = end effector position
- Blue cylinders = arm links

### Connection Status
- Check browser console for connection messages
- Should see "Connected to robot control system"
- If disconnected, will auto-reconnect

---

## Advanced Features

### Motion Profiles

**Auto-Save Features:**
- Profiles stored as JSON files in `motion_profiles/` directory
- Can be backed up and transferred between robots
- Load profiles on different robots for same motions

**Interpolation:**
- Between waypoints is automatic smooth motion
- Speed determined by motion planner

**Profile Management:**
- Edit profile JSON directly for precise timing
- Add more waypoints by editing the file

### Speed Control

**Impact of Speed Setting:**
- **100-500**: Safe, slow, smooth motion
- **500-1500**: Standard operation, good control
- **1500-3000**: Fast motion, less precise
- **3000+**: Maximum speed, may skip steps

---

## Safety Features

### Emergency Stop
- **ALWAYS** within easy reach (top right corner)
- Big, red, hard to miss
- Disables all motors immediately
- Does not power off Raspberry Pi

### Joint Limits
- Software enforces min/max angles
- Prevents physical collisions
- Shows "unreachable" if target out of range

### End Switches
- Provide physical stops during homing
- Prevent overtravel damage
- Recalibrate if homing fails

### Watchdog
- Connection heartbeat monitors communication
- Auto-disconnect if no response for 30 seconds
- Manual reconnect required

---

## Troubleshooting

### Motor Won't Move
- Check "Emergency Stop" is not active
- Verify joint is not at limit
- Check robot is "Homed"
- Look at backend logs for errors

### Motion Stutters
- Reduce movement speed
- Close other browser tabs
- Move WebSocket server closer (lower latency)
- Check CPU on Raspberry Pi

### Saved Profile Doesn't Play
- Verify profile file exists in `motion_profiles/`
- Check browser console for errors
- Try re-saving the profile
- Verify robot is homed

### UI Not Responding
- Check connection status
- Reload browser page
- Restart backend server
- Check firewall rules

### IK Unreachable Error
- Target position may be outside workspace
- Try position closer to robot base
- Check URDF is loaded correctly
- Verify joint angles are valid

---

## Tips & Best Practices

✅ **DO:**
- Home robot before operating
- Test motion at low speed first
- Save important motion profiles
- Keep emergency stop accessible
- Monitor first playback of new motions

❌ **DON'T:**
- Use full speed without testing
- Force joints beyond limits
- Ignore unreachable warnings
- Leave robot running unattended
- Edit URDF without verification

---

## Network Setup

### Connect from Different Device

1. Find Raspberry Pi IP address
   - On RPi terminal: `hostname -I`
   - Example: `192.168.1.100`

2. Update frontend connection
   - Edit `frontend/src/services/robotAPI.ts`
   - Change: `const serverUrl = 'http://192.168.1.100:5000'`

3. Access from any browser
   - Go to: `http://192.168.1.100:5000`
   - Should see full robot control interface

---

## Support & Help

For detailed information on:
- **Setup**: See `SETUP.md`
- **Calibration**: See `CALIBRATION.md`
- **API Reference**: Check backend code comments
- **Issues**: Check browser console and backend logs
