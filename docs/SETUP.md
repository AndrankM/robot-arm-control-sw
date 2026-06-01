# Robot Arm Control System - Configuration & Build

## Quick Start

### Backend Setup (Raspberry Pi)

1. **Install Python Dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Configure GPIO Pins** (Edit `backend/config.py`)
   - Update `GPIO_PINS` dictionary based on your actual wiring
   - Set correct stepper motor specs in `STEPPER_CONFIG`
   - Configure servo limits in `SERVO_CONFIG`

3. **Add URDF File**
   - Place your robot's URDF file at `robot_urdf/robot.urdf`
   - Export from SolidWorks or convert from CAD model
   - Update path in `backend/config.py` if different

4. **Run Backend Server**
   ```bash
   python app.py
   ```
   Server will start on http://0.0.0.0:5000

### Frontend Setup (Development Machine or Browser)

1. **Install Node Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure Backend URL** (In `frontend/src/services/robotAPI.ts`)
   - Update `serverUrl` to point to your RPi's IP
   - Example: `http://192.168.1.100:5000`

3. **Build Frontend**
   ```bash
   npm run build
   ```

4. **Copy Build to RPi** (Optional)
   ```bash
   # After npm run build, copy frontend/build to backend's template folder
   # This allows serving from RPi directly
   ```

5. **Run Development Server**
   ```bash
   npm start
   # Runs on http://localhost:3000 (development only)
   ```

## Deployment

### Option 1: Standalone Raspberry Pi
- Backend runs on RPi listening on all interfaces (0.0.0.0:5000)
- Frontend accessed from any device on network via RPi IP
- Frontend build served by Flask backend

### Option 2: Development with Separate Machines
- Backend runs on RPi
- Frontend dev server runs on your PC
- Configure frontend to connect to RPi IP

### Option 3: USB Tethered
- Connect RPi to PC via USB
- Backend and frontend both run locally
- Use localhost:5000 for connection

## Initial Calibration

1. **Home All Joints**
   - Use "Home All Joints" button in UI
   - Verify all end switches are working
   - Check motor movement directions

2. **Test Motor Control**
   - Use sliders to move each joint individually
   - Verify movement directions and speed
   - Adjust motor pins if directions are reversed

3. **Tune IK Solver**
   - Load URDF correctly
   - Test point-and-click control
   - Adjust joint limits if needed

4. **Save Test Motion**
   - Record a simple motion
   - Test playback
   - Verify smooth interpolation

## Project Structure

```
Robot Control SW/
├── backend/
│   ├── app.py                    # Main Flask server
│   ├── config.py                 # GPIO and motor config
│   ├── requirements.txt          # Python dependencies
│   ├── robot/
│   │   ├── motor_control.py      # Stepper & servo control
│   │   ├── kinematics.py         # IK/FK solver
│   │   ├── motion.py             # Motion planning
│   │   ├── homing.py             # Homing routines
│   │   └── __init__.py
│   └── api/
│       ├── handlers.py           # WebSocket handlers
│       ├── routes.py             # REST routes
│       └── __init__.py
│
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.tsx               # Main component
│       ├── App.css
│       ├── index.tsx
│       ├── index.css
│       ├── components/
│       │   ├── ControlPanel.tsx
│       │   ├── RobotVisualizer.tsx
│       │   ├── MotionRecorder.tsx
│       │   ├── PresetSelector.tsx
│       │   └── EmergencyStop.tsx
│       └── services/
│           └── robotAPI.ts
│
├── robot_urdf/
│   └── robot.urdf               # Your robot URDF file
│
├── docs/
│   ├── SETUP.md                 # This file
│   ├── CALIBRATION.md
│   └── USAGE.md
│
└── README.md
```
