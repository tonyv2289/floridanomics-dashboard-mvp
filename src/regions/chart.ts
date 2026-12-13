// Marker coordinates are inside a benchmark county in the county map's own
// coordinate system. Labels use the larger chart frame, including the margins.
type Position = { label: string; pin: [number, number]; text: [number, number] };
export const locations: Record<string, Position> = {
  "space-coast": { label: "Space Coast", pin: [422, 189], text: [496, 219] },
  "orlando-osceola": { label: "Orlando", pin: [387, 174], text: [289, 224] },
  "tampa-bay": { label: "Tampa Bay", pin: [325, 222], text: [268, 284] },
  "south-florida": { label: "South Florida", pin: [437, 339], text: [497, 390] },
  northeast: { label: "Northeast", pin: [363, 56], text: [476, 89] },
  "north-central": { label: "North Central", pin: [325, 103], text: [246, 162] },
  panhandle: { label: "Panhandle", pin: [76, 36], text: [137, 22] },
  southwest: { label: "Southwest", pin: [356, 310], text: [309, 362] },
};

export const art = import.meta.glob<string>("../briefing/landmarks/*.webp", { eager: true, import: "default" });
