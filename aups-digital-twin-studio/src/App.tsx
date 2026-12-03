import React, { useState, useMemo } from 'react';
import {
  AssemblyType,
  ViewMode,
  SimulationType,
  PlanetKey,
  MaterialKey,
  MeshCheckResult,
  AuditLogRecord
} from './types/simulation';
import { PLANETARY_DATABASE, ENGINEERING_MATERIALS } from './data/planetaryDatabase';
import { evaluateMultiPhysicsTelemetry } from './physics/multiPhysicsEngine';
import { executeMeshMasterAICheck, createAuditLogEntry } from './services/meshMasterAI';
import { CadViewport3D } from './components/CadViewport3D';

export const App: React.FC = () => {
  const [planetKey, setPlanetKey] = useState<PlanetKey>('mars');
  const [assembly, setAssembly] = useState<AssemblyType>('spaceship');
  const [viewMode, setViewMode] = useState<ViewMode>('fea');
  const [simType, setSimType] = useState<SimulationType>('Static Stress');
  const [materialKey, setMaterialKey] = useState<MaterialKey>('ti6al4v');
  const [explodePercent, setExplodePercent] = useState<number>(0);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [mhdActive, setMhdActive] = useState<boolean>(true);
  const [noseRadiusM, setNoseRadiusM] = useState<number>(3.0);
  const [missionDay, setMissionDay] = useState<number>(60);
  const [customCadName, setCustomCadName] = useState<string | null>(null);

  const planet = PLANETARY_DATABASE[planetKey];
  const material = ENGINEERING_MATERIALS[materialKey];

  const telemetry = useMemo(
    () => evaluateMultiPhysicsTelemetry(planet, material, noseRadiusM, missionDay, simType),
    [planet, material, noseRadiusM, missionDay, simType]
  );

  const [meshResult, setMeshResult] = useState<MeshCheckResult>(() =>
    executeMeshMasterAICheck('spaceship', ENGINEERING_MATERIALS.ti6al4v, 'Static Stress')
  );

  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(() => [
    createAuditLogEntry({
      resourceType: 'spaceship',
      simulationType: 'Static Stress',
      materialName: ENGINEERING_MATERIALS.ti6al4v.name,
      planetName: PLANETARY_DATABASE.mars.name,
      meshDensityElements: 28450,
      maxStressMPa: 184.2,
      safetyFactor: 4.78,
      status: 'VERIFIED (INITIAL BOOT)'
    })
  ]);

  const handleRunMeshCheck = () => {
    const res = executeMeshMasterAICheck(assembly, material, simType, customCadName ?? undefined);
    setMeshResult(res);
    setAuditLogs((prev) => [
      createAuditLogEntry({
        resourceType: 'AI_ENGINE',
        simulationType: simType,
        materialName: material.name,
        planetName: planet.name,
        meshDensityElements: res.elementCount,
        maxStressMPa: telemetry.maxVonMisesStressMPa,
        safetyFactor: telemetry.safetyFactor,
        status: `AI MESH SCORE ${res.score}/10`
      }),
      ...prev.slice(0, 9)
    ]);
  };

  const handleRunSolve = () => {
    setViewMode(simType === 'Thermal' ? 'thermal' : 'fea');
    setAuditLogs((prev) => [
      createAuditLogEntry({
        resourceType: assembly,
        simulationType: simType,
        materialName: material.name,
        planetName: planet.name,
        meshDensityElements: meshResult.elementCount,
        maxStressMPa: telemetry.maxVonMisesStressMPa,
        safetyFactor: telemetry.safetyFactor,
        status: `SOLVED (SF=${telemetry.safetyFactor})`
      }),
      ...prev.slice(0, 9)
    ]);
  };

  const handleCadUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomCadName(file.name);
    setAuditLogs((prev) => [
      createAuditLogEntry({
        resourceType: 'CAD_UPLOAD',
        simulationType: simType,
        materialName: material.name,
        planetName: planet.name,
        meshDensityElements: 34120,
        maxStressMPa: telemetry.maxVonMisesStressMPa,
        safetyFactor: telemetry.safetyFactor,
        status: `UPLOADED ${file.name}`
      }),
      ...prev.slice(0, 9)
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 flex flex-col gap-4 max-w-7xl mx-auto">
      {/* ZONE 1: Explicit Project Objective & Planetary Environment Bar */}
      <header className="p-4 rounded-xl border border-slate-800 bg-slate-900 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-lg md:text-xl font-bold tracking-tight">
              Aethelgard Universal Planetary System (AUPS) — CAD/CAE &amp; AI Digital Twin Studio
            </h1>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono bg-blue-950 text-blue-300 border border-blue-800">
            OBJECTIVE: UNIVERSAL REUSABLE SPACESHIP + SMART-MCP BIO-SUIT + AI CO-PILOT
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          <strong>Project Objective:</strong> Design, simulate, and verify a 100% reusable interplanetary
          spaceship (Direct Fusion Drive + 8-Ring HTS Z-Pinch Li-6 Nozzle + MEESST MHD Heat Shield +
          12-DOF Tensegrity Lander) and an all-environment Mechanical Counter-Pressure (MCP) Bio-Suit
          (SMA micro-springs + Rubitherm RT82 PCM + Kevlar) capable of landing on any planetary body.
        </p>

        {/* Planetary Environment Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2 border-t border-slate-800">
          {(Object.keys(PLANETARY_DATABASE) as PlanetKey[]).map((k) => {
            const p = PLANETARY_DATABASE[k];
            const active = k === planetKey;
            return (
              <button
                key={k}
                onClick={() => setPlanetKey(k)}
                className={`p-2 rounded-lg border text-left transition-all ${
                  active
                    ? 'border-blue-500 bg-blue-950/60 text-white'
                    : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-xs font-bold">{p.name}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {p.gravityG}g | {p.composition.split(' ')[0]}
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* MIDDLE GRID: Zone 2 (Left CAD Controls) | Zone 3 (Center 3D Viewport) | Zone 4 (Right CAE & AI Solver) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ZONE 2: Left CAD Tree & Mode Switcher */}
        <aside className="lg:col-span-3 p-4 rounded-xl border border-slate-800 bg-slate-900 flex flex-col gap-4 text-xs">
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              1. Active 3D CAD Assembly
            </h2>
            <div className="flex flex-col gap-1.5">
              {(
                [
                  { id: 'spaceship', label: 'Universal Spaceship (DFD + MEESST)' },
                  { id: 'tensegrity', label: '12-DOF Tensegrity Planetary Lander' },
                  { id: 'suit', label: 'Smart-MCP Bio-Suit (SMA + RT82 PCM)' }
                ] as { id: AssemblyType; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setAssembly(item.id)}
                  className={`py-2 px-3 rounded-lg border text-left font-medium transition-all ${
                    assembly === item.id
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Upload CAD File (.STL, .OBJ, .GLTF, .GLB) */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Upload Custom CAD (.STL / .OBJ / .GLB)
            </label>
            <input
              type="file"
              accept=".stl,.obj,.gltf,.glb"
              onChange={handleCadUpload}
              className="block w-full text-[11px] text-slate-300 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
            />
          </div>

          {/* 5 Rendering & Analysis Modes */}
          <div className="pt-2 border-t border-slate-800">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              2. Viewport Visualization Mode
            </h2>
            <div className="flex flex-col gap-1.5">
              {(
                [
                  { id: 'wireframe', label: 'Wireframe Mesh Topology' },
                  { id: 'shaded', label: 'Shaded CAD Solid Geometry' },
                  { id: 'fea', label: 'Static Stress FEA (0–500 MPa)' },
                  { id: 'thermal', label: 'Hypersonic MHD Heat Flux' },
                  { id: 'animation', label: 'Dynamic Kinematic Animation' }
                ] as { id: ViewMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setViewMode(m.id)}
                  className={`py-1.5 px-2.5 rounded-lg border text-left transition-all ${
                    viewMode === m.id
                      ? 'border-cyan-500 bg-cyan-950/60 text-cyan-300 font-semibold'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Exploded View & MHD Field Controls */}
          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2.5">
            <div className="flex justify-between">
              <span>Exploded CAD View</span>
              <span className="font-mono text-blue-400">{explodePercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={explodePercent}
              onChange={(e) => setExplodePercent(Number(e.target.value))}
              className="w-full accent-blue-500"
            />

            <div className="flex items-center justify-between pt-1">
              <span>MEESST HTS MHD Shield</span>
              <button
                onClick={() => setMhdActive(!mhdActive)}
                className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold ${
                  mhdActive ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {mhdActive ? `ACTIVE (${planet.recommendedBFieldTesla} T)` : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span>Auto-Orbit Turntable</span>
              <button
                onClick={() => setAutoOrbit(!autoOrbit)}
                className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold ${
                  autoOrbit ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {autoOrbit ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </aside>

        {/* ZONE 3: Center 3D WebGL Viewport & Calibrated Heatmap Bar */}
        <main className="lg:col-span-6 flex flex-col gap-3">
          <CadViewport3D
            assembly={assembly}
            viewMode={viewMode}
            explodePercent={explodePercent}
            autoOrbit={autoOrbit}
            maxStressMPa={telemetry.maxVonMisesStressMPa}
            mhdActive={mhdActive}
            customCadName={customCadName}
          />

          {/* Calibrated 0-500 MPa / Heat Flux Legend */}
          <div className="p-3 rounded-xl border border-slate-800 bg-slate-900 flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-blue-400">0.0 MPa (Elastic Safe)</span>
              <span className="text-emerald-400">250.0 MPa (Nominal Working)</span>
              <span className="text-red-400 font-bold">500.0 MPa (Critical Limit)</span>
            </div>
            <div
              className="w-full h-2.5 rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #1A73E8 0%, #12B5CB 25%, #81C995 50%, #FCC934 75%, #D93025 100%)'
              }}
            />
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-[11px]">
              <div>
                <label className="block text-slate-400 mb-1">
                  Forebody Nose Radius R_n: <strong className="text-white">{noseRadiusM} m</strong>
                </label>
                <input
                  type="range"
                  min={0.1}
                  max={3.0}
                  step={0.1}
                  value={noseRadiusM}
                  onChange={(e) => setNoseRadiusM(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">
                  120-Day Transfer Day: <strong className="text-white">Day {missionDay}</strong>
                </label>
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={1}
                  value={missionDay}
                  onChange={(e) => setMissionDay(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>
            </div>
          </div>
        </main>

        {/* ZONE 4: Right CAE Multi-Physics Solver & Mesh-Master AI Panel */}
        <aside className="lg:col-span-3 p-4 rounded-xl border border-slate-800 bg-slate-900 flex flex-col gap-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              3. Simulation Physics Type
            </label>
            <select
              value={simType}
              onChange={(e) => setSimType(e.target.value as SimulationType)}
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100"
            >
              <option value="Static Stress">Static Stress FEA (0–500 MPa)</option>
              <option value="Thermal">Hypersonic Aerothermal &amp; MHD</option>
              <option value="Vibration">Dynamic Landing &amp; Pulse Vibration</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              4. Engineering Material (8 Options)
            </label>
            <select
              value={materialKey}
              onChange={(e) => setMaterialKey(e.target.value as MaterialKey)}
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100"
            >
              {(Object.keys(ENGINEERING_MATERIALS) as MaterialKey[]).map((k) => (
                <option key={k} value={k}>
                  {ENGINEERING_MATERIALS[k].name}
                </option>
              ))}
            </select>
          </div>

          {/* Material Properties Readout */}
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] flex flex-col gap-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Yield Strength:</span>
              <span className="text-emerald-400 font-bold">{material.yieldStrengthMPa} MPa</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Density:</span>
              <span>{material.densityKgM3.toLocaleString()} kg/m³</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Max Temp Limit:</span>
              <span>{material.maxOperatingTempK} K</span>
            </div>
          </div>

          {/* Mesh-Master AI Edge Check */}
          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            <button
              onClick={handleRunMeshCheck}
              className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all"
            >
              Run Mesh-Master AI Check
            </button>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] flex flex-col gap-1">
              <div className="flex justify-between font-bold text-cyan-400">
                <span>AI Cost/Accuracy Score:</span>
                <span>{meshResult.score} / 10</span>
              </div>
              <p className="text-slate-300 leading-snug">{meshResult.summary}</p>
              {meshResult.stressConcentratorWarnings.map((w, idx) => (
                <p key={idx} className="text-amber-400 text-[10px] leading-snug">
                  • {w}
                </p>
              ))}
            </div>
          </div>

          {/* Run Simulation Solve */}
          <button
            onClick={handleRunSolve}
            className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-md transition-all"
          >
            Run Multi-Physics Solve (1 Credit)
          </button>
        </aside>
      </div>

      {/* ZONE 5: Bottom Telemetry Console, Captain's AI Co-Pilot & Audit Trail */}
      <footer className="p-4 rounded-xl border border-slate-800 bg-slate-900 flex flex-col gap-4 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">DFD Variable Specific Impulse</div>
            <div className="text-base font-bold font-mono text-blue-400">
              {telemetry.dfdSpecificImpulseS.toLocaleString()} s
            </div>
            <div className="text-[10px] text-slate-400">
              Exhaust v_e: {telemetry.exhaustVelocityKmS} km/s
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">MHD Mitigated Heat Flux</div>
            <div className="text-base font-bold font-mono text-amber-400">
              {(mhdActive
                ? telemetry.fayRiddellMhdMitigatedWM2
                : telemetry.fayRiddellUnmitigatedWM2
              ).toLocaleString()}{' '}
              W/m²
            </div>
            <div className="text-[10px] text-slate-400">
              Standoff Ratio Δ_B/Δ_0: {mhdActive ? `${telemetry.shockStandoffRatio}x` : '1.00x'}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Bio-Suit Active MCP Pressure</div>
            <div className="text-base font-bold font-mono text-emerald-400">
              {telemetry.mcpSuitActivePressureKPa} kPa (ΔW_p = 0)
            </div>
            <div className="text-[10px] text-slate-400">
              Hoop Tension T: {telemetry.mcpFabricTensionNM} N/m | SMA: {telemetry.smaActivationTimeS} s
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Closed-Loop ECLSS Recovery</div>
            <div className="text-base font-bold font-mono text-cyan-400">
              {telemetry.scwoWaterRecoveryPercent}% SCWO / {telemetry.roWashWaterRecoveryPercent}% RO
            </div>
            <div className="text-[10px] text-slate-400">
              Anchor: {planet.anchoringMode}
            </div>
          </div>
        </div>

        {/* Captain's Autonomous AI Co-Pilot Banner */}
        <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-800/80 flex items-start gap-3">
          <span className="px-2 py-1 rounded bg-blue-600 text-white font-bold font-mono text-xs">
            AI CO-PILOT
          </span>
          <p className="text-slate-200 leading-relaxed">{planet.captainAdvisory}</p>
        </div>

        {/* Compliance & Audit Trail Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950">
          <table className="w-full text-left border-collapse font-mono text-[11px]">
            <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2">Audit ID</th>
                <th className="p-2">Timestamp</th>
                <th className="p-2">Resource</th>
                <th className="p-2">Sim Type</th>
                <th className="p-2">Material</th>
                <th className="p-2">Planet</th>
                <th className="p-2">Max Stress</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="p-2 text-blue-400">{log.id}</td>
                  <td className="p-2 text-slate-400">{log.timestamp}</td>
                  <td className="p-2 font-bold">{log.resourceType}</td>
                  <td className="p-2">{log.simulationType}</td>
                  <td className="p-2">{log.materialName}</td>
                  <td className="p-2">{log.planetName}</td>
                  <td className="p-2 text-amber-400">{log.maxStressMPa} MPa</td>
                  <td className="p-2 text-emerald-400 font-bold">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </footer>
    </div>
  );
};

export default App;