
export interface StylePreset {
  id: string;
  name: string;
  description: string;
  prompt: string;
  thumbnail: string;
}

export interface GenerationHistory {
  id: string;
  originalUrl: string;
  resultUrl: string;
  style: string;
  timestamp: number;
}
