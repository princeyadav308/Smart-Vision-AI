# Smart Vision AI - Maritime Safety System

A sophisticated AI-powered computer vision system designed to enhance safety protocols in maritime environments. This application perform real-time visual analysis of camera feeds, detecting safety violations, hazards, and ensuring crew compliance with safety standards.

![Dashboard Preview](assets/screenshots/dashboard_preview.png)
*(Smart Vision AI Dashboard)*

## Key Features

### AI-Powered Safety Monitoring
- **Real-time PPE Detection**: Automatically detects if crew members are wearing required Personal Protective Equipment (Helmets, Vests, Gloves, etc.).
  
  ![PPE Detection](assets/screenshots/image1.png)
  
  *(Example: PPE Violation - Missing Gloves)*

- **Hazard Detection**: Identifies environmental hazards like Fire, Smoke, or Spills (Oil/Chemical).
  
  | Smoke Detection | Fire Detection |
  |----------------|----------------|
  | ![Smoke](assets/screenshots/image6.png) | ![Fire](assets/screenshots/image7.png) |

- **Unattended Area Monitoring**: Alerts if critical zones are left unattended for extended periods.
  
  ![Unattended Area](assets/screenshots/image14.png)

- **Smart Crowd Analysis**: Detects unauthorized gatherings or overcrowding in restricted areas.
- **Weapon Detection**: Identifies firearms and knives.

  | Gun Detection | Knife Detection |
  |--------------|-----------------|
  | ![Gun](assets/screenshots/image15.png) | ![Knife](assets/screenshots/image16.png) |

- **Man Overboard**: Critical safety alert for person overboard.
  
  ![Man Overboard](assets/screenshots/image13.png)

### Real-Time Analytics Dashboard
- **Live Video Feed**: Low-latency video streaming with analyzing overlays.
- **Safety Score Gauge**: Dynamic safety rating (0-100%) based on active alerts and compliance history.
- **Violation Statistics**: Interactive bar charts and activity graphs showing violation trends by type and time.
- **Live Alert Feed**: Instant notifications for all detected events with severity levels (Low, Medium, High, Critical).
  
  ![Live Alert Feed](assets/screenshots/live_alert_feed.png)

### Interactive AI Assistant
- **Built-in Chatbot**: Context-aware AI assistant that can answer questions about current safety status, historical data, and specific regulations.
- **Alert Analysis**: "Analyze" button for specific alerts to get detailed AI-generated insights and recommendations.

### Auditory & Visual Alerts
- **Audio Alarm System**: Distinct warning sounds based on alert severity (Beeps for warnings, Sirens for critical hazards).
- **Visual Indicators**: Screen flashing and color-coded status indicators for immediate awareness.
- **Evidence Capture**: Automated screenshots of violations for documentation and review.

### Secure Access
- **Role-Based Authentication**: Secure login system to prevent unauthorized access.
- **Session Management**: Auto-logout and session persistence.

## 🛠️ Technology Stack

- **Frontend Framework**: [React 18](https://reactjs.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **AI Integration**: [Google Gemini 1.5 Flash API](https://deepmind.google/technologies/gemini/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Hooks & Context

## 🏗️ System Architecture & How It Works

This application moves beyond traditional computer vision pipelines (which often chain multiple specialized models like YOLO for objects + PoseNet for posture) by utilizing a **Unified Multimodal AI Pipeline**. 

### 🔄 End-to-End Data Flow

The system processes visual data in a real-time loop, transforming raw video frames into actionable safety insights.

```mermaid
graph TD
    A[CCTV / Webcams] -->|Raw Video Feed| B(VideoFeed Component)
    B -->|Screen Capture & Compression| C{Scanning Engine}
    C -->|High-Quality JPEG Base64| D[Gemini 1.5 Flash API]
    
    subgraph "Cloud AI Processing"
        D -->|Unified Vision Analysis| E[Multimodal Reasoning]
    end
    
    E -->|Structured JSON Response| F[Response Parsing]
    F -->|Bounding Boxes & Labels| G[Canvas Overlay Layer]
    F -->|Critical Alerts| H[Alert System & Database]
    
    %% Project Specific Styling
    classDef primary fill:#2E90FA,stroke:#B2DDFF,stroke-width:2px,color:white;
    classDef secondary fill:#1D2939,stroke:#98A2B3,stroke-width:2px,color:white;
    classDef accent fill:#F04438,stroke:#FECDCA,stroke-width:2px,color:white;
    
    class D,E primary;
    class A,B,C,F,G secondary;
    class H accent;
```

### 🧠 The Unified Multimodal Pipeline

Unlike legacy systems that require separate models for "Fire Detection", "PPE Detection", and "Weapon Detection", Smart Vision AI uses a single **Large Multimodal Model (LMM)** to perform all these tasks simultaneously in one pass.

1.  **Visual Context Understanding**: The AI doesn't just "see" pixels; it understands the context of a maritime vessel. It knows that a person on deck needs a life vest, whereas a person in the mess hall might not.
2.  **Single-Shot Inference**: We send a single video frame to the AI with a comprehensive `System Instruction`. This instruction acts as a "program" for the AI, defining logic for 10+ distinct safety modules (Fire, PPE, Intrusion, Man Overboard, etc.).
3.  **Complex Reasoning**: The model can perform complex logic that traditional CV struggles with.
    *   *Traditional CV*: Detects "Vest" and "Person". (Doesn't know if the vest is ON the person).
    *   *Smart Vision AI*: "I see a crew member on the main deck. They are wearing a helmet but are missing their high-visibility vest. This constitutes a PPE violation."

### ⚡ Real-Time "Round-Robin" Scanning Engine

To handle multiple camera feeds efficiently without overloading the network or API quotas, the application utilizes a smart **Round-Robin Scanning Engine**:

```mermaid
sequenceDiagram
    participant App as Application
    participant Cam1 as Camera 01
    participant Cam2 as Camera 02
    participant Cam3 as Camera 03
    participant AI as AI Service

    loop Every 500ms
        App->>Cam1: Capture Frame
        App->>AI: Analyze Cam1 Frame
        AI-->>App: Results (Cam1)
        Note right of App: Update Overlay Cam1
        
        App->>Cam2: Capture Frame
        App->>AI: Analyze Cam2 Frame
        AI-->>App: Results (Cam2)
        Note right of App: Update Overlay Cam2
        
        App->>Cam3: Capture Frame
        App->>AI: Analyze Cam3 Frame
        AI-->>App: Results (Cam3)
        Note right of App: Update Overlay Cam3
    end
```

**Tech Behind It:**
- **Canvas Extraction**: Video frames are captured onto an HTML5 Canvas element off-screen.
- **Compression**: Frames are converted to optimized JPEG format to balance quality and transmission speed.
- **State Management**: React State holds the latest detection results for *all* cameras, ensuring that even while the AI analyzes Camera 2, the bounding boxes for Camera 1 remain visible on screen, creating a smooth user experience.

## 📂 Project Structure

```bash
smart-vision-ai/
├── 📁 components/          # UI Components
│   ├── ActivityChart.tsx       # Historical safety trends graph
│   ├── AlertPanel.tsx          # Right-side panel showing live alerts
│   ├── AudioController.tsx     # Manages sound effects for alarms
│   ├── ChatAssistant.tsx       # AI Chat interface
│   ├── LoginPage.tsx           # Authentication screen
│   ├── SafetyGauge.tsx         # Circular safety score indicator
│   ├── VideoFeed.tsx           # Main webcam feed & analysis logic
│   └── ViolationBarChart.tsx   # Bar chart for violation types
├── 📁 services/            # External Services
│   └── geminiService.ts        # Google Gemini API integration
├── 📄 App.tsx              # Main application layout & logic
├── 📄 types.ts             # TypeScript definitions
├── 📄 vite.config.ts       # Vite configuration
└── 📄 tailwind.config.js   # Tailwind styling configuration
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Google Gemini API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/princeyadav308/Smart-Vision-Ai.git
   cd Smart-Vision-Ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   VITE_GOOGLE_GENIMI_API_KEY=your_actual_api_key_here
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   ```

## Default Credentials (Demo)

| Role     | User ID   | Password      |
|----------|-----------|---------------|
| Admin    | `admin`   | `admin123`    |
| Operator | `operator`| `operator123` |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
