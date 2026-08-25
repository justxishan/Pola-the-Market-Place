// Auth Redesign Batch F1 — Shared domain utilities & constants
//
// The marketplace's existing category list (`data/marketplaceMockData.js`)
// is reusable as-is for the Farmer "what do you grow?" onboarding step
// (F7). Re-exported from here rather than having F7 import across into an
// unrelated `data/` folder — this file is the domain-utility surface every
// onboarding batch imports from.

export { categories } from '../data/marketplaceMockData';
