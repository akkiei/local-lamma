export const LightTheme = {
  // Surfaces
  surface: "#f7f9fb",
  surfaceContainerLowest: "#ffffff",
  surfaceContainerLow: "#f2f4f6",
  surfaceContainer: "#eceef0",
  surfaceContainerHigh: "#e6e8ea",
  surfaceContainerHighest: "#e0e3e5",
  // Text
  onSurface: "#191c1e",
  onSurfaceVariant: "#444749",
  // Brand
  primary: "#515f74",
  onPrimary: "#ffffff",
  primaryContainer: "#f9f9ff",
  tertiary: "#4c6451",
  tertiaryFixed: "#ceead2",
  // Borders
  outline: "#747779",
  outlineVariant: "#c4c7c9",
  // Shadow
  shadow: "rgba(25, 28, 30, 0.06)",
  // Glass
  glassBackground: "rgba(255, 255, 255, 0.72)",
  glowA: "rgba(197, 234, 255, 0.35)",
  glowB: "rgba(125, 211, 252, 0.20)",
  error: "#ba1a1a",
  secondary: "#505f76",
  onSecondary: "#ffffff",
  onTertiary: "#ffffff",
} as const;

export const DarkTheme = {
  // Surfaces — Atmospheric Precision (deep slate/ice)
  surface: "#0c1324",
  surfaceContainerLowest: "#111827",
  surfaceContainerLow: "#151e2e",
  surfaceContainer: "#1a2336",
  surfaceContainerHigh: "#1f2940",
  surfaceContainerHighest: "#252f47",
  // Text
  onSurface: "#e8edf5",
  onSurfaceVariant: "#a8b4c8",
  // Brand
  primary: "#c5eaff",
  onPrimary: "#001e30",
  primaryContainer: "#7dd3fc",
  secondary: "#505f76",
  onSecondary: "#ffffff",
  onTertiary: "#ffffff",
  tertiary: "#ffdfba", // amber spark
  tertiaryFixed: "#5a3200",
  // Borders
  outline: "#6b7a8f",
  outlineVariant: "#2d3a4f",
  // Shadow
  shadow: "rgba(197, 234, 255, 0.06)",
  // Glass
  glassBackground: "rgba(15, 25, 45, 0.75)",
  glowA: "rgba(197, 234, 255, 0.08)",
  glowB: "rgba(125, 211, 252, 0.06)",
  error: "#ffb4ab",
} as const;

export type Theme = typeof LightTheme;
