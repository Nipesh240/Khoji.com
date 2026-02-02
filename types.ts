
export interface LocationPoint {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  speed: number | null;
}

export interface Buddy {
  id: string; // email or phone
  type: 'email' | 'phone';
  name: string;
  location: LocationPoint;
  status: 'online' | 'offline';
  lastSeen: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface AIInsight {
  text: string;
  sources: GroundingSource[];
}

export interface TrackingStats {
  distance: number;
  duration: number;
  avgSpeed: number;
}
