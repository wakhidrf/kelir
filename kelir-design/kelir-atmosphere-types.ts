export interface AtmosphereLayer {
  background: string;
  opacity?: number;
  blur?: number;
  size?: string;
  animate?: boolean;
}

export interface AtmosphereConfig {
  layers: AtmosphereLayer[];
}

export const grid = (color: string) =>
  `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;
