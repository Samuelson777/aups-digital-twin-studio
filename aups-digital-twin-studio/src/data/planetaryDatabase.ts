import { PlanetEnvironment, PlanetKey, EngineeringMaterial, MaterialKey } from '../types/simulation';

export const PLANETARY_DATABASE: Record<PlanetKey, PlanetEnvironment> = {
  deepspace: {
    key: 'deepspace',
    name: 'Deep Space / Cislunar Vacuum',
    composition: 'Hard Vacuum / Cosmic Rays',
    gravityG: 0.0,
    surfacePressureKPa: 0.0,
    freestreamDensityKgM3: 0.0,
    entryVelocityKmS: 0.0,
    suttonGravesK: 0.0,
    suttonGravesM: 0.5,
    suttonGravesN: 3.0,
    ambientTempK: 3.0,
    recommendedBFieldTesla: 8.5,
    recommendedSuitPressureKPa: 34.3,
    anchoringMode: 'Pneumatic Harpoon + Microgravity Thruster Hold',
    captainAdvisory:
      'Midcourse interplanetary cruise active. Direct Fusion Drive operating at peak 60,250 s variable specific impulse. Z-Pinch Li-6 nozzle liner in standby tritium-breeding mode. Bio-Suit SMA coils locked at 34.3 kPa via Rubitherm RT82 PCM.'
  },
  earth: {
    key: 'earth',
    name: 'Earth',
    composition: 'N2 / O2 (78% / 21%)',
    gravityG: 1.0,
    surfacePressureKPa: 101.325,
    freestreamDensityKgM3: 9.7752e-4,
    entryVelocityKmS: 11.2,
    suttonGravesK: 1.7415e-4,
    suttonGravesM: 0.5,
    suttonGravesN: 3.0,
    ambientTempK: 288.15,
    recommendedBFieldTesla: 12.0,
    recommendedSuitPressureKPa: 23.0,
    anchoringMode: 'Deployable High-Load Grippers + Active Strut Leveling',
    captainAdvisory:
      'Earth N2/O2 atmospheric entry configured (Sutton-Graves k = 1.7415e-4). MEESST High-Temperature Superconductor (HTS) coils energized to 12.0 T, expanding bow-shock standoff distance and eliminating radio blackout.'
  },
  mars: {
    key: 'mars',
    name: 'Mars',
    composition: 'CO2 / N2 (95% / 2.6%)',
    gravityG: 0.38,
    surfacePressureKPa: 0.636,
    freestreamDensityKgM3: 9.7752e-4,
    entryVelocityKmS: 5.6,
    suttonGravesK: 1.9027e-4,
    suttonGravesM: 0.5,
    suttonGravesN: 3.04,
    ambientTempK: 210.0,
    recommendedBFieldTesla: 14.2,
    recommendedSuitPressureKPa: 30.0,
    anchoringMode: 'Counter-Rotating Helical Regolith Augers',
    captainAdvisory:
      'Mars CO2/N2 entry corridor active (k = 1.9027e-4, n = 3.04). Upper-atmospheric MHD Lorentz plasma drag engaged for shallow-trajectory deceleration. Tensegrity 12-DOF struts pre-tensioned for 15 m/s impact survival and helical regolith anchoring.'
  },
  venus: {
    key: 'venus',
    name: 'Venus',
    composition: 'Supercritical CO2 / N2',
    gravityG: 0.9,
    surfacePressureKPa: 9200.0,
    freestreamDensityKgM3: 1.85e-3,
    entryVelocityKmS: 10.4,
    suttonGravesK: 1.9027e-4,
    suttonGravesM: 0.5,
    suttonGravesN: 3.04,
    ambientTempK: 737.0,
    recommendedBFieldTesla: 22.0,
    recommendedSuitPressureKPa: 34.3,
    anchoringMode: 'Basalt Rock Deployable Grippers + Granular Pad',
    captainAdvisory:
      'Extreme Venusian aerothermal and high-pressure regime (9.2 MPa, 737 K). MEESST HTS magnetic field raised to 22.0 T for maximum shock-standoff expansion. Suit microfluidic cooling loop at maximum flow rate with Kevlar/RT82 thermal barrier.'
  },
  titan: {
    key: 'titan',
    name: 'Titan',
    composition: 'N2 / CH4 (97% / 2.7%)',
    gravityG: 0.14,
    surfacePressureKPa: 146.7,
    freestreamDensityKgM3: 1.25e-3,
    entryVelocityKmS: 6.1,
    suttonGravesK: 1.68e-4,
    suttonGravesM: 0.5,
    suttonGravesN: 3.0,
    ambientTempK: 94.0,
    recommendedBFieldTesla: 9.5,
    recommendedSuitPressureKPa: 29.0,
    anchoringMode: 'Granular-Filled Conformable Anchors + CPG Rolling',
    captainAdvisory:
      'Titan cryogenic N2/CH4 mission profile (94 K, 0.14g). Tensegrity Central Pattern Generator (CPG) rolling locomotion enabled for hydrocarbon dune traversal. Rubitherm RT82 phase-change layer trapping 60°C heat around Bio-Suit SMA coils.'
  },
  europa: {
    key: 'europa',
    name: 'Europa',
    composition: 'Thin O2 Exosphere / Jovian Radiation',
    gravityG: 0.134,
    surfacePressureKPa: 1.0e-10,
    freestreamDensityKgM3: 0.0,
    entryVelocityKmS: 0.0,
    suttonGravesK: 0.0,
    suttonGravesM: 0.5,
    suttonGravesN: 3.0,
    ambientTempK: 102.0,
    recommendedBFieldTesla: 25.0,
    recommendedSuitPressureKPa: 34.3,
    anchoringMode: 'Cryo-Ice Pneumatic Harpoons + Helical Screws',
    captainAdvisory:
      'Airless Jovian moon descent under intense magnetospheric radiation. Bimodal Nuclear Thermal / VASIMR propulsive landing active. 8-Ring HTS coils operating at 25.0 T for active radiation shielding; pneumatic harpoons armed for ice anchoring.'
  }
};

export const ENGINEERING_MATERIALS: Record<MaterialKey, EngineeringMaterial> = {
  ti6al4v: {
    key: 'ti6al4v',
    name: 'Ti-6Al-4V Grade 5 (Aerospace Structural)',
    yieldStrengthMPa: 880,
    youngsModulusGPa: 114,
    densityKgM3: 4430,
    maxOperatingTempK: 673,
    thermalConductivityWMK: 6.7,
    baseOperatingStressMPa: 184.2
  },
  hts: {
    key: 'hts',
    name: 'Yttrium-HTS Superconducting Mesh (LN2 Cooled)',
    yieldStrengthMPa: 650,
    youngsModulusGPa: 155,
    densityKgM3: 6300,
    maxOperatingTempK: 93,
    thermalConductivityWMK: 14.2,
    baseOperatingStressMPa: 218.5
  },
  csic: {
    key: 'csic',
    name: 'Noncatalytic C-SiC Ceramic Composite (MEESST Hull)',
    yieldStrengthMPa: 380,
    youngsModulusGPa: 230,
    densityKgM3: 2200,
    maxOperatingTempK: 1925,
    thermalConductivityWMK: 18.5,
    baseOperatingStressMPa: 136.0
  },
  inconel: {
    key: 'inconel',
    name: 'Inconel 718 Superalloy (NTP / Z-Pinch Thrust Mount)',
    yieldStrengthMPa: 1100,
    youngsModulusGPa: 200,
    densityKgM3: 8190,
    maxOperatingTempK: 973,
    thermalConductivityWMK: 11.4,
    baseOperatingStressMPa: 308.4
  },
  alli: {
    key: 'alli',
    name: 'Al-Li 2195 Cryogenic Propellant Tankage',
    yieldStrengthMPa: 550,
    youngsModulusGPa: 76,
    densityKgM3: 2710,
    maxOperatingTempK: 420,
    thermalConductivityWMK: 130.0,
    baseOperatingStressMPa: 162.0
  },
  niti: {
    key: 'niti',
    name: 'NiTi Shape Memory Alloy (SMA) Bio-Suit Micro-Springs',
    yieldStrengthMPa: 890,
    youngsModulusGPa: 83,
    densityKgM3: 6450,
    maxOperatingTempK: 343,
    thermalConductivityWMK: 18.0,
    baseOperatingStressMPa: 94.5
  },
  kevlar: {
    key: 'kevlar',
    name: 'Kevlar + Rubitherm RT82 PCM Bio-Suit Armor',
    yieldStrengthMPa: 1200,
    youngsModulusGPa: 70,
    densityKgM3: 1440,
    maxOperatingTempK: 355,
    thermalConductivityWMK: 0.25,
    baseOperatingStressMPa: 108.0
  },
  cnt: {
    key: 'cnt',
    name: 'Carbon Nanotube (CNT) Tensegrity Tensile Cable',
    yieldStrengthMPa: 2800,
    youngsModulusGPa: 450,
    densityKgM3: 1350,
    maxOperatingTempK: 1200,
    thermalConductivityWMK: 350.0,
    baseOperatingStressMPa: 412.0
  }
};