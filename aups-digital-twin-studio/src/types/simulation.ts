export type AssemblyType = 'spaceship' | 'tensegrity' | 'suit';

export type ViewMode = 'wireframe' | 'shaded' | 'fea' | 'thermal' | 'animation';

export type SimulationType = 'Static Stress' | 'Thermal' | 'Vibration';

export type PlanetKey = 'deepspace' | 'earth' | 'mars' | 'venus' | 'titan' | 'europa';

export type MaterialKey =
  | 'ti6al4v'
  | 'hts'
  | 'csic'
  | 'inconel'
  | 'alli'
  | 'niti'
  | 'kevlar'
  | 'cnt';

export interface PlanetEnvironment {
  key: PlanetKey;
  name: string;
  composition: string;
  gravityG: number; // Relative to Earth 1.0g
  surfacePressureKPa: number;
  freestreamDensityKgM3: number; // At 50 km entry altitude
  entryVelocityKmS: number;
  suttonGravesK: number;
  suttonGravesM: number;
  suttonGravesN: number;
  ambientTempK: number;
  recommendedBFieldTesla: number;
  recommendedSuitPressureKPa: number;
  anchoringMode: string;
  captainAdvisory: string;
}

export interface EngineeringMaterial {
  key: MaterialKey;
  name: string;
  yieldStrengthMPa: number;
  youngsModulusGPa: number;
  densityKgM3: number;
  maxOperatingTempK: number;
  thermalConductivityWMK: number;
  baseOperatingStressMPa: number;
}

export interface MeshCheckResult {
  score: number; // 1-10 Cost-to-Accuracy trade-off score
  elementCount: number;
  elementType: string;
  estimatedComputeCredits: number;
  stressConcentratorWarnings: string[];
  summary: string;
}

export interface PhysicsTelemetry {
  dfdSpecificImpulseS: number;
  exhaustVelocityKmS: number;
  fayRiddellUnmitigatedWM2: number;
  fayRiddellMhdMitigatedWM2: number;
  shockStandoffRatio: number;
  stuartParameterSB: number;
  tensegrityImpactSurvivalMS: number;
  tensegrityMaxStrutBucklingRatio: number;
  mcpSuitActivePressureKPa: number;
  mcpFabricTensionNM: number;
  smaActivationTimeS: number;
  scwoWaterRecoveryPercent: number;
  roWashWaterRecoveryPercent: number;
  maxVonMisesStressMPa: number;
  safetyFactor: number;
}

export interface AuditLogRecord {
  id: string;
  timestamp: string;
  userId: string;
  companyId: string;
  resourceType: AssemblyType | 'CAD_UPLOAD' | 'AI_ENGINE';
  simulationType: SimulationType;
  materialName: string;
  planetName: string;
  meshDensityElements: number;
  maxStressMPa: number;
  safetyFactor: number;
  status: string;
}