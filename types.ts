
export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum DetectionType {
  PPE_COMPLIANCE = 'PPE_COMPLIANCE',
  FIRE_SMOKE = 'FIRE_SMOKE',
  INTRUSION = 'INTRUSION',
  MAN_OVERBOARD = 'MAN_OVERBOARD',
  UNATTENDED_AREA = 'UNATTENDED_AREA',
  UNATTENDED_OBJECT = 'UNATTENDED_OBJECT',
  BLACKOUT = 'BLACKOUT',
  VIOLENCE = 'VIOLENCE',
  OIL_SPILL = 'OIL_SPILL',
  WEAPON_DETECTED = 'WEAPON_DETECTED',
  SAFE = 'SAFE'
}

export enum AlertStatus {
  NEW = 'NEW',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED'
}

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface Detection {
  label: string;
  type: DetectionType;
  severity: Severity;
  confidence: number;
  box_2d?: BoundingBox; // Normalized 0-1000
  description: string;
}

export interface Alert {
  id: string;
  timestamp: number;
  type: DetectionType;
  severity: Severity;
  message: string;
  status: AlertStatus;
  location: string;
  camera: string;
  screenshot?: string; // Base64 image data for violation evidence
}

export interface SafetyStats {
  score: number; // 0-100
  activeAlerts: number;
  history: { time: string; violations: number; safe: number }[];
}

export interface ChatAction {
  label: string;
  action: string;
  style: 'primary' | 'secondary' | 'success' | 'danger';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  actions?: ChatAction[];
}

export interface Camera {
  id: string;
  name: string;
  type: 'LIVE' | 'UPLOAD';
  status: 'ONLINE' | 'OFFLINE' | 'ERROR';
  src?: string; // Blob URL for uploads, undefined for webcam (uses stream)
  lastUpdate?: number;
  isActive?: boolean;
}
