export type StudioModelId = "standard" | "hybrid" | "vascular" | "prototype";

export interface StudioModel {
  id: StudioModelId;
  label: string;
  file: string;
  /** Google Drive link for the original file. Null until the project owner provides it. */
  driveUrl: string | null;
  layers: string[];
  description: string;
}

export const STUDIO_MODELS: StudioModel[] = [
  {
    id: "standard",
    label: "Standard Engine",
    file: "/models/normal-system.glb",
    driveUrl: null,
    layers: ["L1 Nano-Ceramic TBC (+ MoSi₂)", "L2 3D Vascular H₂ Layer", "L3 PCM Buffer Ring", "Combustion Core"],
    description:
      "Standard configuration: nano-ceramic thermal barrier coating, 3D vascular cooling layer using liquid hydrogen as regenerative coolant, and a PCM thermal buffer ring around the structural wall.",
  },
  {
    id: "hybrid",
    label: "Hybrid Engine",
    file: "/models/hybrid-system.glb",
    driveUrl: null,
    layers: ["Core Gas Turbine", "LP-Shaft Electric Motor/Generator", "Motor 3D Lattice + PCM Jacket", "Battery Thermal Pack"],
    description:
      "Hybrid-electric configuration: an electric motor/generator on the low-pressure shaft with its own 3D lattice + PCM cooling sleeve, a battery thermal pack, and regular coolant in the 3D layer.",
  },
  {
    id: "vascular",
    label: "Vascular Cooling Layer",
    file: "/models/cooling-3d.glb",
    driveUrl: null,
    layers: ["Inlet Manifold (Aorta)", "Primary Arteries", "Murray-Law Capillaries (≤ 45°)", "Outlet Manifold (Vein)"],
    description:
      "Bio-inspired 3D vascular layer: inlet manifold (aorta), primary and secondary channels (arteries, arterioles), dense hot-zone capillary network, venules and outlet manifold (vein). Branching follows Murray's law at ≤ 45° for additive manufacturing.",
  },
  {
    id: "prototype",
    label: "Prototype",
    file: "/models/cooling-sleeve.glb",
    driveUrl: null,
    layers: ["Nested Soda-Can Chamber", "Copper Helical Regenerative Coil", "K-Type Thermocouples + MAX6675", "Arduino Uno + 16×2 LCD"],
    description:
      "Cooling sleeve of the low-cost test rig (copper helical regenerative coil around a nested soda-can combustion chamber, cartridge heater, dual K-type thermocouples, and Arduino Uno controller). PLA/PETG printed parts are for display only.",
  },
];
