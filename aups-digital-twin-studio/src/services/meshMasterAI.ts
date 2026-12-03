import {
  AssemblyType,
  EngineeringMaterial,
  MeshCheckResult,
  SimulationType,
  AuditLogRecord
} from '../types/simulation';

export function executeMeshMasterAICheck(
  assembly: AssemblyType,
  material: EngineeringMaterial,
  simType: SimulationType,
  customCadFileName?: string
): MeshCheckResult {
  const baseElements: Record<AssemblyType, number> = {
    spaceship: 28450,
    tensegrity: 14620,
    suit: 21380
  };

  const elementCount = customCadFileName ? 34120 : baseElements[assembly];
  const elementType =
    simType === 'Thermal'
      ? '10-Node Quadratic Coupled Thermo-Magneto Tetrahedra (C3D10MT)'
      : '10-Node Quadratic Structural Tetrahedra (C3D10)';

  const warnings: string[] = [];
  if (assembly === 'spaceship') {
    warnings.push(
      'Local Lorentz magnetic-pressure gradient on HTS Nozzle Ring #1 mount fillet — adaptive h-refinement (0.8 mm) applied.'
    );
  } else if (assembly === 'tensegrity') {
    warnings.push(
      'High tensile cable-to-strut eyelet contact stress under 15 m/s impact — 12-DOF continuum bar discretization verified.'
    );
  } else {
    warnings.push(
      'Concave joint curvature K variation at knee/elbow flex zones — SMP 13°C crystallization cuff reinforcement active.'
    );
  }

  if (material.maxOperatingTempK < 500 && simType === 'Thermal') {
    warnings.push(
      `${material.name} operating limit (${material.maxOperatingTempK} K) requires active MEESST MHD standoff or microfluidic cooling.`
    );
  }

  const score = Number((9.3 + (material.yieldStrengthMPa > 600 ? 0.4 : 0.1)).toFixed(1));

  return {
    score,
    elementCount,
    elementType,
    estimatedComputeCredits: 1,
    stressConcentratorWarnings: warnings,
    summary: `Validated ${elementCount.toLocaleString()} ${elementType}. Cost-to-accuracy score ${score}/10 (1 compute credit).`
  };
}

export function createAuditLogEntry(params: {
  resourceType: AssemblyType | 'CAD_UPLOAD' | 'AI_ENGINE';
  simulationType: SimulationType;
  materialName: string;
  planetName: string;
  meshDensityElements: number;
  maxStressMPa: number;
  safetyFactor: number;
  status: string;
}): AuditLogRecord {
  return {
    id: `AUD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    userId: 'CAPT-AETHELGARD-01',
    companyId: 'AUPS-AERO-CORP',
    ...params
  };
}