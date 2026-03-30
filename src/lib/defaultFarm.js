export const DEFAULT_FARM = {
  id: crypto.randomUUID(),
  name: 'New Farm',
  owner: '',
  region: '',
  season: '2025/2026',

  livestock: {
    sheep: {
      enabled: true,
      breeds: [],
      survivalRate: 0.95,
      offtakeRate: 0.80,
      additionalProducts: [],
      purchases: [],
      healthLog: [],
      costs: { feed: 0, vet: 0, shearing: 0, labour: 0, dipping: 0, other: 0 }
    },
    goat: {
      enabled: true,
      breeds: [],
      survivalRate: 0.95,
      offtakeRate: 0.80,
      additionalProducts: [],
      purchases: [],
      healthLog: [],
      costs: { feed: 0, vet: 0, shearing: 0, labour: 0, dipping: 0, other: 0 }
    },
    cattle: {
      enabled: true,
      breeds: [],
      survivalRate: 0.95,
      offtakeRate: 0.80,
      additionalProducts: [],
      purchases: [],
      healthLog: [],
      costs: { feed: 0, vet: 0, shearing: 0, labour: 0, dipping: 0, other: 0 }
    }
  },

  sharedCosts: {
    land: 0,
    insurance: 0,
    vehicle: 0,
    admin: 0,
    debt: 0,
    interestRate: 0.08
  },

  costAlloc: {
    sheep: 0.333,
    goat: 0.333,
    cattle: 0.334
  },

  cashflow: Array.from({ length: 12 }, (_, i) => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return {
      month: months[i],
      receipts: { sheep: 0, goat: 0, cattle: 0, other: 0 },
      payments: { feed: 0, health: 0, labour: 0, fixed: 0, operations: 0, capital: 0 }
    };
  }),

  sales: [],

  // Individual animal register (eartag-based)
  animals: [],

  // Birth / breeding records
  birthRecords: [],

  // Farm employee payroll
  employees: []
};
