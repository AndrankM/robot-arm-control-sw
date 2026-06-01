# 🤖 Robot Arm Control System

A comprehensive web-based control system for a 6-DOF robotic arm powered by **Raspberry Pi** and **SERVO42C motor drivers**.

## Features

✨ **Core Features:**
- 🕹️ **Real-time Manual Control** - Sliders for individual joint control
- 🎮 **Inverse Kinematics** - Point-and-click end-effector positioning
- 📹 **3D Visualization** - Real-time robot state visualization with Three.js
- 🎬 **Teach & Playback** - Record motion sequences and replay them
- 💾 **Motion Profiles** - Save and load complex motion patterns
- 🏠 **Automatic Homing** - Home all joints using end switches
- 🛑 **Emergency Stop** - Big red button for immediate motor shutdown
- ⚡ **Speed Control** - Adjustable motion speed for each joint
- 📊 **Real-time Feedback** - Live joint position monitoring
- 🌐 **Network Ready** - Access from any device on local network

## Hardware Requirements

- **Raspberry Pi 4** (or compatible)
- **4x SERVO42C PCBA Motor Drivers** (stepper motor drivers)
- **4x Stepper Motors** (arm joints: base, shoulder, elbow, wrist)
- **2x Servo Motors** (head: gripper + pan/tilt)
- **6x End Switches** (one per joint)
- **Power Supply** (suitable for stepper and servo motors)
- **GPIO Headers** and connecting cables

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Web Browser (React + TypeScript + Three.js)            │
│  • Control Panel                                         │
│  • 3D Visualization                                      │
│  • Motion Recorder                                       │
│  • Preset Selector                                       │
│  • Emergency Stop Button                                 │
└──────────────────────┬──────────────────────────────────┘
                       │ WebSocket
                       │ (Local Network)
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Python Backend (Flask + Flask-SocketIO) on Raspberry Pi│
│  • Motor Control Module                                  │
│  • Kinematics Engine (ikpy)                              │
│  • Motion Planning                                       │
│  • Homing Manager                                        │
└──────────────────────┬──────────────────────────────────┘
                       │ GPIO
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Hardware Layer                                          │
│  • SERVO42C Motor Drivers                                │
│  • Stepper Motors                                        │
│  • Servo Motors                                          │
│  • End Switches                                          │
└─────────────────────────────────────────────────────────┘
```

## Quick Start

### 1. Setup Backend (Raspberry Pi)

```bash
# Clone or download this repository to your RPi
cd Robot\ Control\ SW
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Edit config.py with your GPIO pin configuration
nano config.py

# Run the server
python app.py
```

### 2. Setup Frontend (Development Machine or Browser)

```bash
cd frontend

# Install Node dependencies
npm install

# Update backend URL in src/services/robotAPI.ts
# Change: serverUrl to your RPi's IP address

# Start development server (or build for production)
npm start    # Development
npm run build # Production
```

### 3. Access the UI

Open your browser and navigate to:
- **Local Development**: `http://localhost:3000`
- **On Network**: `http://<raspberry-pi-ip>:5000`

## Project Structure

```
Robot Control SW/
├── backend/                          # Python Flask Backend
│   ├── app.py                        # Main Flask application
│   ├── config.py                     # GPIO and motor configuration
│   ├── requirements.txt              # Python dependencies
│   ├── robot/                        # Robot control modules
│   │   ├── motor_control.py         # Stepper & servo control
│   │   ├── kinematics.py            # Forward/Inverse kinematics
│   │   ├── motion.py                # Motion planning & recording
│   │   ├── homing.py                # Homing routines
│   │   └── __init__.py
│   └── api/                          # API handlers
│       ├── handlers.py               # WebSocket event handlers
│       ├── routes.py                 # REST API routes
│       └── __init__.py
│
├── frontend/                         # React TypeScript Frontend
│   ├── package.json                  # Node dependencies
│   ├── tsconfig.json                # TypeScript config
│   ├── public/
│   │   └── index.html               # HTML entry point
│   └── src/
│       ├── App.tsx                   # Main app component
│       ├── App.css                   # Styling
│       ├── index.tsx                 # React entry
│       ├── index.css                 # Global styles
│       ├── components/               # React components
│       │   ├── ControlPanel.tsx      # Manual joint control
│       │   ├── RobotVisualizer.tsx  # 3D visualization
│       │   ├── MotionRecorder.tsx   # Teach & playback
│       │   ├── PresetSelector.tsx   # Motion profiles
│       │   └── EmergencyStop.tsx    # Emergency stop button
│       └── services/
│           └── robotAPI.ts           # WebSocket API client
│
├── robot_urdf/
│   └── robot.urdf                   # URDF robot definition
│
├── docs/
│   ├── SETUP.md                     # Installation guide
│   ├── CALIBRATION.md               # Calibration procedures
│   └── USAGE.md                      # User guide
│
└── README.md                         # This file
```

## Documentation

- **[SETUP.md](docs/SETUP.md)** - Installation & configuration
- **[CALIBRATION.md](docs/CALIBRATION.md)** - Motor calibration procedures
- **[USAGE.md](docs/USAGE.md)** - User guide & workflows

## Key Technologies

### Backend
- **Python 3.7+**
- **Flask** - Web framework
- **Flask-SocketIO** - Real-time WebSocket communication
- **ikpy** - Inverse kinematics solver
- **RPi.GPIO** - Raspberry Pi GPIO control
- **NumPy/SciPy** - Numerical computation

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Three.js** - 3D visualization
- **Socket.IO Client** - WebSocket communication
- **Zustand** - State management (optional)

## Features Breakdown

### Real-time Manual Control
- Individual slider control for each joint
- Adjustable movement speed
- Soft start/stop for smooth motion

### Inverse Kinematics
- Automatic joint angle calculation from target position
- Visual preview of reachable workspace
- Unreachable target warning

### 3D Visualization
- Real-time robot state display
- End effector position tracking
- Smooth motion interpolation

### Teach & Playback
- Record waypoint sequences
- Automatic smooth interpolation
- Save/load motion profiles as JSON

### Motion Profiles
- Load pre-recorded motions
- Edit profiles via JSON
- Share profiles between robots

### Safety Features
- Emergency stop (disables all motors)
- Joint limit enforcement
- End-switch homing
- Connection watchdog

## Pin Configuration

Default GPIO pins (edit in `backend/config.py`):

**Stepper Motors (SERVO42C):**
- Base: Step=17, Dir=27, Enable=22
- Shoulder: Step=23, Dir=24, Enable=25
- Elbow: Step=10, Dir=9, Enable=11
- Wrist: Step=8, Dir=7, Enable=12

**Servo Motors (PWM):**
- Gripper: GPIO 18
- Head Pan: GPIO 19

**End Switches (Pull-up):**
- Base: GPIO 4
- Shoulder: GPIO 5
- Elbow: GPIO 6
- Wrist: GPIO 13
- Gripper: GPIO 14
- Head Pan: GPIO 15

**Emergency Stop:**
- GPIO 16

## Calibration Steps

1. **Update GPIO Configuration** in `config.py`
2. **Test Individual Motors** using manual control
3. **Verify Motor Directions** and reverse if needed
4. **Configure URDF** from your CAD model
5. **Calibrate IK Solver** with known positions
6. **Set Joint Limits** to prevent collisions
7. **Test Homing Routine** for each joint
8. **Verify End Switches** trigger correctly

See [CALIBRATION.md](docs/CALIBRATION.md) for detailed steps.

## Network Deployment

### Option 1: Standalone RPi
- Backend runs on RPi (0.0.0.0:5000)
- Frontend served from RPi
- Access from any device on network

### Option 2: Separate Machines
- Backend on RPi
- Frontend on PC/device
- Connect via local network

### Option 3: USB Tethered
- RPi connected via USB to PC
- Use localhost:5000 for connection

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Motors won't move | Check emergency stop, verify homing, check GPIO |
| IK unreachable | Target outside workspace, check URDF |
| WebSocket disconnect | Check firewall, verify RPi IP, restart server |
| Stuttering motion | Reduce speed, close other browser tabs |
| End switch not detected | Verify GPIO pins, check continuity |

See [USAGE.md](docs/USAGE.md#troubleshooting) for more solutions.

## Contributing

This is a personal robotics project. Contributions welcome!

1. Test thoroughly on your hardware
2. Document changes and calibration steps
3. Update URDF if you modify robot structure
4. Share improvements back to community

## License

MIT License - Use freely for personal/educational projects

## Support

- 📖 Check documentation in `docs/` folder
- 🔧 Review configuration examples in code comments
- 💬 Check backend logs for detailed error messages
- 🐛 Browser console shows frontend errors

---

**Enjoy your robot arm! 🎉**

Built with ❤️ for makers and robotics enthusiasts.
