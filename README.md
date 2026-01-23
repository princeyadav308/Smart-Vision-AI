# 🚢 Smart Vision AI - Maritime Safety System

A sophisticated AI-powered computer vision system designed to enhance safety protocols in maritime environments. This application utilizes Google's Gemini AI to perform real-time visual analysis of camera feeds, detecting safety violations, hazards, and ensuring crew compliance with safety standards.

![Dashboard Preview](assets/screenshots/dashboard_preview.png)
*(Smart Vision AI Dashboard)*

## 🌟 Key Features

### 🛡️ AI-Powered Safety Monitoring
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

### 📊 Real-Time Analytics Dashboard
- **Live Video Feed**: Low-latency video streaming with analyzing overlays.
- **Safety Score Gauge**: Dynamic safety rating (0-100%) based on active alerts and compliance history.
- **Violation Statistics**: Interactive bar charts and activity graphs showing violation trends by type and time.
- **Live Alert Feed**: Instant notifications for all detected events with severity levels (Low, Medium, High, Critical).
  
  ![Live Alert Feed](assets/screenshots/live_alert_feed.png)

### 🤖 Interactive AI Assistant
- **Built-in Chatbot**: Context-aware AI assistant that can answer questions about current safety status, historical data, and specific regulations.
- **Alert Analysis**: "Analyze" button for specific alerts to get detailed AI-generated insights and recommendations.

### 🚨 Auditory & Visual Alerts
- **Audio Alarm System**: Distinct warning sounds based on alert severity (Beeps for warnings, Sirens for critical hazards).
- **Visual Indicators**: Screen flashing and color-coded status indicators for immediate awareness.
- **Evidence Capture**: Automated screenshots of violations for documentation and review.

### 🔐 Secure Access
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

## 🚀 Getting Started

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

## 🔑 Default Credentials (Demo)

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
