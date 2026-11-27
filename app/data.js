// HearthBudget sample household: the Alvarez family (two earners, one child, a dog) in November 2026.
// Every number on the site is computed from these rows — change a transaction and the dashboard,
// budget bars and charts all move. Amounts in US dollars.

export const household = {
  name: 'The Alvarez Family',
  month: 'November 2026',
  members: 'Maya (nurse) · Daniel (teacher) · Sofia, 8 · Biscuit the dog',
  income: [
    { source: 'Maya — hospital nursing (take-home)', amount: 3860, day: 1 },
    { source: 'Daniel — school teaching (take-home)', amount: 2980, day: 1 },
    { source: 'Daniel — Saturday tutoring', amount: 240, day: 15 },
    { source: 'Sold Sofia\'s outgrown bike', amount: 65, day: 9 },
  ],
};

// category: [group, monthly budget] — groups drive the 50/30/20 planner.
export const categories = {
  'Rent': ['Needs', 1650],
  'Utilities': ['Needs', 260],
  'Groceries': ['Needs', 720],
  'Transport': ['Needs', 340],
  'Insurance': ['Needs', 310],
  'Childcare & school': ['Needs', 280],
  'Health & pharmacy': ['Needs', 120],
  'Dining out': ['Wants', 240],
  'Streaming & apps': ['Wants', 55],
  'Fun & hobbies': ['Wants', 180],
  'Clothes': ['Wants', 150],
  'Gifts': ['Wants', 90],
  'Pet care': ['Wants', 85],
  'Emergency fund': ['Savings', 400],
  'Holiday fund': ['Savings', 250],
  'Extra mortgage payment': ['Savings', 300],
};

export const transactions = [
  { day: 1, label: 'Rent — Maple St apartment', category: 'Rent', amount: 1650 },
  { day: 2, label: 'Electricity & water bill', category: 'Utilities', amount: 148 },
  { day: 3, label: 'Weekly shop — FreshMart', category: 'Groceries', amount: 164 },
  { day: 4, label: 'Fuel — Daniel\'s commute', category: 'Transport', amount: 52 },
  { day: 5, label: 'Car & home insurance', category: 'Insurance', amount: 296 },
  { day: 5, label: 'Transfer to emergency fund', category: 'Emergency fund', amount: 400 },
  { day: 6, label: 'Sofia\'s after-school club', category: 'Childcare & school', amount: 120 },
  { day: 7, label: 'Pizza night with neighbours', category: 'Dining out', amount: 58 },
  { day: 8, label: 'Pharmacy — prescriptions & vitamins', category: 'Health & pharmacy', amount: 43 },
  { day: 10, label: 'Weekly shop — FreshMart', category: 'Groceries', amount: 171 },
  { day: 11, label: 'Streaming bundle (video + music)', category: 'Streaming & apps', amount: 27 },
  { day: 12, label: 'Bus passes — Maya', category: 'Transport', amount: 68 },
  { day: 13, label: 'Transfer to holiday fund', category: 'Holiday fund', amount: 250 },
  { day: 14, label: 'Cinema — family matinee', category: 'Fun & hobbies', amount: 39 },
  { day: 15, label: 'Extra mortgage payment', category: 'Extra mortgage payment', amount: 300 },
  { day: 16, label: 'Internet & phones', category: 'Utilities', amount: 89 },
  { day: 17, label: 'Weekly shop — market & bakery', category: 'Groceries', amount: 142 },
  { day: 18, label: 'Winter boots for Sofia', category: 'Clothes', amount: 64 },
  { day: 19, label: 'Dog food & vet check', category: 'Pet care', amount: 71 },
  { day: 20, label: 'Birthday gift — Maya\'s mum', category: 'Gifts', amount: 45 },
  { day: 21, label: 'School meals top-up', category: 'Childcare & school', amount: 86 },
  { day: 22, label: 'Weekly shop — FreshMart', category: 'Groceries', amount: 158 },
  { day: 23, label: 'Date night — ramen bar', category: 'Dining out', amount: 72 },
  { day: 24, label: 'Fuel — weekend trip to the lake', category: 'Transport', amount: 47 },
  { day: 25, label: 'Board game for family night', category: 'Fun & hobbies', amount: 34 },
];

export const bills = [
  { name: 'Rent', amount: 1650, due: '1st', status: 'Paid Nov 1', auto: true },
  { name: 'Car & home insurance', amount: 296, due: '5th', status: 'Paid Nov 5', auto: true },
  { name: 'Electricity & water', amount: 148, due: '2nd', status: 'Paid Nov 2', auto: true },
  { name: 'Internet & phones', amount: 89, due: '16th', status: 'Paid Nov 16', auto: true },
  { name: 'Streaming bundle', amount: 27, due: '11th', status: 'Paid Nov 11', auto: true },
  { name: 'Sofia\'s after-school club', amount: 120, due: '6th', status: 'Paid Nov 6', auto: false },
  { name: 'Council tax (monthly share)', amount: 132, due: '28th', status: 'Due Nov 28', auto: true },
  { name: 'Gym — Maya', amount: 38, due: '30th', status: 'Due Nov 30', auto: true },
];

export const goals = [
  { id: 'emergency', name: 'Emergency fund', target: 10000, saved: 7350, note: 'Goal: 3 months of needs ($10,000). $400 lands here every payday.' },
  { id: 'holiday', name: 'Summer holiday — coastal cottage', target: 1800, saved: 1150, note: 'Book by March to hold the price. $250 a month gets there in June.' },
  { id: 'car', name: 'Next car deposit', target: 4000, saved: 1620, note: 'The current car is 9 years old. Saving from tutoring income.' },
  { id: 'bike', name: 'Sofia\'s new bike', target: 220, saved: 220, note: 'Done! Bought in October — kept here as the family\'s proof the system works.' },
];

// Six finished months, for the trend chart: [month, income, spending, saved]
export const trend = [
  ['Jun', 6980, 5910, 1070],
  ['Jul', 7015, 6240, 775],
  ['Aug', 7240, 6485, 755],
  ['Sep', 7060, 5830, 1230],
  ['Oct', 7110, 5965, 1145],
  ['Nov', 7145, 4594, 950],
];

export const tips = [
  'The 50/30/20 guide: aim for about 50% of take-home pay on needs, 30% on wants, 20% on savings and extra debt payments. It is a compass, not a law — high-rent cities bend the needs share.',
  'Pay yourself first: the Alvarezes move money to savings on the 5th and 15th, right after payday, not from what is left at month end.',
  'A bill calendar beats a good memory: every recurring bill here shows its due day, so nothing lands as a surprise or a late fee.',
  'One honest month of tracking beats a perfect budget nobody follows. Every coffee is in the list — that is why the list works.',
];
