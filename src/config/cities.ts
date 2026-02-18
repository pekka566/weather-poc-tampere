/**
 * Default city and structure for future city selection.
 * Tampere: lat 61.4978, lon 23.7610 (Open Weather city id 634963 for Tampere, FI)
 */
export const DEFAULT_CITY = {
  name: 'Tampere',
  country: 'FI',
  lat: 61.4978,
  lon: 23.7610,
  id: 634963,
} as const

export type City = typeof DEFAULT_CITY
