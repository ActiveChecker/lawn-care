// North Texas (Plano) Bermuda Grass Care Calendar
// Based on Texas A&M AgriLife Extension recommendations

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export const TREATMENT_TYPES = {
  'fertilizer': { label: 'Fertilizer', color: 'bg-emerald-100 text-emerald-800', icon: '🌱' },
  'pre-emergent': { label: 'Pre-Emergent', color: 'bg-amber-100 text-amber-800', icon: '🛡️' },
  'weed-killer': { label: 'Weed Killer', color: 'bg-red-100 text-red-800', icon: '🌿' },
  'aeration': { label: 'Aeration', color: 'bg-blue-100 text-blue-800', icon: '⚙️' },
  'overseeding': { label: 'Overseeding', color: 'bg-purple-100 text-purple-800', icon: '🌾' },
  'other': { label: 'Other', color: 'bg-gray-100 text-gray-800', icon: '📋' },
}

// Monthly recommendations for Bermuda grass in Plano, TX
export const LAWN_CALENDAR = {
  1: { // January
    status: 'dormant',
    urgency: 'low',
    summary: 'Lawn is dormant. Minimal care needed.',
    tasks: [
      { type: 'other', text: 'Water only if soil is extremely dry (no rain for 3+ weeks)', priority: 'low' },
      { type: 'other', text: 'Avoid foot traffic on dormant grass — can cause damage', priority: 'low' },
      { type: 'other', text: 'Good time to sharpen mower blades and service equipment', priority: 'low' },
      { type: 'other', text: 'Scout for cool-season weeds like Poa annua and henbit', priority: 'medium' },
    ],
    tips: 'Bermuda is fully dormant. No fertilizer — it will only feed weeds. Keep off frozen grass.',
  },
  2: { // February
    status: 'dormant',
    urgency: 'medium',
    summary: 'Prepare for pre-emergent season. Apply before soil hits 55°F.',
    tasks: [
      { type: 'pre-emergent', text: 'Apply pre-emergent herbicide for crabgrass prevention (late Feb if warm)', priority: 'high' },
      { type: 'weed-killer', text: 'Spot-treat winter broadleaf weeds (henbit, chickweed, clover)', priority: 'medium' },
      { type: 'other', text: 'Service lawn equipment — oil change, blade sharpening', priority: 'medium' },
      { type: 'other', text: 'Aerate compacted areas if soil allows (optional)', priority: 'low' },
    ],
    tips: 'Key month: apply pre-emergent before soil temps reach 55°F at 2" depth. Crabgrass germinates at 55°F. Dallas area typically hits this in March.',
  },
  3: { // March
    status: 'waking',
    urgency: 'high',
    summary: 'Critical pre-emergent window. Bermuda starts breaking dormancy.',
    tasks: [
      { type: 'pre-emergent', text: 'Apply pre-emergent if not done in February — MOST IMPORTANT task this month', priority: 'high' },
      { type: 'weed-killer', text: 'Treat any broadleaf weeds with post-emergent (2,4-D based)', priority: 'high' },
      { type: 'other', text: 'Begin mowing once grass starts greening up (set blade to 1.5")', priority: 'medium' },
      { type: 'other', text: 'Start light watering as grass breaks dormancy', priority: 'medium' },
    ],
    tips: 'Do NOT fertilize yet — Bermuda is just waking up. Applying nitrogen too early encourages weeds. Wait until soil temps are consistently above 65°F.',
  },
  4: { // April
    status: 'growing',
    urgency: 'high',
    summary: 'First fertilizer of the year. Bermuda actively growing.',
    tasks: [
      { type: 'fertilizer', text: 'Apply first fertilizer (15-5-10 or 32-0-10) — soil temps should be 65°F+', priority: 'high' },
      { type: 'weed-killer', text: 'Post-emergent weed control for any surviving broadleaf weeds', priority: 'medium' },
      { type: 'other', text: 'Increase mowing to every 7-10 days at 1-1.5" height', priority: 'high' },
      { type: 'other', text: 'Begin regular watering: 1" per week, water deeply 2-3 times per week', priority: 'high' },
      { type: 'aeration', text: 'Ideal time for core aeration if needed', priority: 'low' },
    ],
    tips: 'Great time to fertilize. Use a balanced fertilizer. Bermuda loves warm weather — it will take off this month.',
  },
  5: { // May
    status: 'growing',
    urgency: 'medium',
    summary: 'Second pre-emergent application. Summer weed prevention.',
    tasks: [
      { type: 'pre-emergent', text: 'Apply second round of pre-emergent for summer weeds (sandbur, goosegrass)', priority: 'high' },
      { type: 'fertilizer', text: 'Fertilize if needed (6-8 weeks after April application)', priority: 'medium' },
      { type: 'weed-killer', text: 'Spot-treat any escaped weeds with post-emergent', priority: 'medium' },
      { type: 'other', text: 'Water 1-1.5" per week — deep, infrequent watering builds roots', priority: 'high' },
      { type: 'other', text: 'Watch for chinch bugs and grubs — treat if found', priority: 'medium' },
    ],
    tips: 'Bermuda is in full swing. Deep watering (less frequent but longer) builds a deeper root system.',
  },
  6: { // June
    status: 'peak',
    urgency: 'medium',
    summary: 'Peak growing season. Heat is Bermuda\'s best friend.',
    tasks: [
      { type: 'fertilizer', text: 'Apply fertilizer (monthly during peak season, skip if stressed)', priority: 'high' },
      { type: 'other', text: 'Water 1.5" per week — water early morning only (reduces disease)', priority: 'high' },
      { type: 'other', text: 'Mow every 5-7 days at 1-1.5" height — don\'t let it get away from you', priority: 'high' },
      { type: 'other', text: 'Inspect for chinch bugs (signs: brown patches in sunny areas)', priority: 'medium' },
      { type: 'weed-killer', text: 'Spot-treat any surviving weeds — harder to kill in heat', priority: 'low' },
    ],
    tips: 'Bermuda thrives in heat. Keep mowing frequently and water deeply in the morning. Avoid evening watering — it promotes disease.',
  },
  7: { // July
    status: 'peak',
    urgency: 'medium',
    summary: 'Hottest month. Bermuda loves it. Water is critical.',
    tasks: [
      { type: 'fertilizer', text: 'Apply fertilizer (continue monthly schedule)', priority: 'high' },
      { type: 'other', text: 'Water 1.5-2" per week due to heat and evaporation', priority: 'high' },
      { type: 'other', text: 'Mow every 5-7 days — Bermuda grows fast in July', priority: 'high' },
      { type: 'other', text: 'Treat for grubs if you see signs (dead patches, birds digging)', priority: 'medium' },
      { type: 'other', text: 'Apply preventative grub control if not done yet (peak season)', priority: 'medium' },
    ],
    tips: 'Never remove more than 1/3 of the blade in a single mow. In extreme heat (100°F+), it\'s okay to skip fertilizer to avoid stressing the lawn.',
  },
  8: { // August
    status: 'peak',
    urgency: 'medium',
    summary: 'Still peak season. Prepare to taper off fertilizer.',
    tasks: [
      { type: 'fertilizer', text: 'Last major nitrogen fertilizer application of the year (early Aug)', priority: 'high' },
      { type: 'other', text: 'Continue watering 1.5" per week', priority: 'high' },
      { type: 'other', text: 'Grub treatment deadline — treat by mid-August for best results', priority: 'medium' },
      { type: 'other', text: 'Watch for drought stress — grass may look slightly dull before wilting', priority: 'medium' },
    ],
    tips: 'Avoid heavy nitrogen applications after mid-August. This promotes tender growth that can be damaged by early fall cold fronts.',
  },
  9: { // September
    status: 'slowing',
    urgency: 'medium',
    summary: 'Bermuda slowing down. Transition to fall care.',
    tasks: [
      { type: 'fertilizer', text: 'Apply potassium-rich fertilizer (0-0-50 or winterizer) — no high nitrogen', priority: 'high' },
      { type: 'aeration', text: 'Excellent month for core aeration — Bermuda recovers fast', priority: 'medium' },
      { type: 'other', text: 'Reduce watering to 1" per week as temps cool', priority: 'medium' },
      { type: 'other', text: 'Reduce mowing frequency as growth slows', priority: 'medium' },
    ],
    tips: 'Potassium (K) strengthens the plant for winter dormancy. This is more important than nitrogen now.',
  },
  10: { // October
    status: 'dormant-prep',
    urgency: 'high',
    summary: 'Critical pre-emergent window for winter weeds. Apply winterizer.',
    tasks: [
      { type: 'pre-emergent', text: 'Apply pre-emergent for winter weeds (Poa annua prevention) — CRITICAL this month', priority: 'high' },
      { type: 'fertilizer', text: 'Apply winterizer fertilizer (high potassium, low nitrogen) if not done in Sept', priority: 'high' },
      { type: 'other', text: 'Raise mowing height slightly as Bermuda prepares for dormancy', priority: 'medium' },
      { type: 'other', text: 'Reduce watering — 0.5-0.75" per week as temps drop', priority: 'medium' },
    ],
    tips: 'October pre-emergent prevents Poa annua (annual bluegrass) — the most common winter weed in DFW. Don\'t skip this application.',
  },
  11: { // November
    status: 'dormant',
    urgency: 'low',
    summary: 'Bermuda going dormant. Minimal care needed.',
    tasks: [
      { type: 'other', text: 'Mow one final time before full dormancy (lower blade slightly)', priority: 'medium' },
      { type: 'other', text: 'Water lightly every 2-3 weeks if no rainfall', priority: 'low' },
      { type: 'weed-killer', text: 'Spot-treat winter weeds if pre-emergent missed any', priority: 'low' },
      { type: 'other', text: 'Remove leaves promptly — matted leaves can damage dormant grass', priority: 'medium' },
    ],
    tips: 'No fertilizer needed. Bermuda is dormant and won\'t use nutrients — they\'ll just run off.',
  },
  12: { // December
    status: 'dormant',
    urgency: 'low',
    summary: 'Fully dormant. Rest and plan for next year.',
    tasks: [
      { type: 'other', text: 'Water only during extended dry spells (3+ weeks without rain)', priority: 'low' },
      { type: 'other', text: 'Keep lawn clear of debris and leaves', priority: 'low' },
      { type: 'other', text: 'Plan next year\'s fertilizer schedule and order supplies', priority: 'low' },
      { type: 'other', text: 'Service mower: change oil, sharpen blades, replace air filter', priority: 'medium' },
    ],
    tips: 'Bermuda is asleep. No action needed except keeping the lawn clear and equipment ready for spring.',
  },
}

export const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function getStatusColor(status) {
  const map = {
    dormant: 'bg-gray-100 text-gray-700',
    'dormant-prep': 'bg-orange-100 text-orange-700',
    waking: 'bg-yellow-100 text-yellow-700',
    growing: 'bg-green-100 text-green-700',
    peak: 'bg-emerald-100 text-emerald-700',
    slowing: 'bg-lime-100 text-lime-700',
  }
  return map[status] || 'bg-gray-100 text-gray-700'
}

export function getUrgencyBadge(urgency) {
  const map = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-gray-100 text-gray-600',
  }
  return map[urgency] || 'bg-gray-100 text-gray-600'
}
