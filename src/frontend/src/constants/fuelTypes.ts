// Biodiesel blend fuel type options
export const FUEL_TYPES = [
  'B0',
  'B30',
  'B35',
  'B40',
  ...Array.from({ length: 51 }, (_, i) => `B${50 + i}`), // B50 to B100
];

/**
 * Get selectable fuel type options, optionally including a legacy value
 * for display-only editing continuity
 */
export function getFuelTypeOptions(currentValue?: string): string[] {
  if (currentValue && !FUEL_TYPES.includes(currentValue)) {
    // Include legacy value for existing records
    return [currentValue, ...FUEL_TYPES];
  }
  return FUEL_TYPES;
}
