/** Accounts and events that the app loads in test mode. They are shared, so tests only read them. */
export const sampleUsers = {
  customer: 'asha@example.com',
  organiser: 'organiser@example.com',
  gate: 'gate@example.com',
  admin: 'admin@example.com',
} as const;

export const sampleEvents = {
  raga: 'Monsoon Raga Live',
  dhol: 'Dhol Night Pune',
  strings: 'Strings at Sunset',
} as const;
