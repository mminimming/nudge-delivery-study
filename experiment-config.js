// Research settings. The 2-day price provisionally follows the current Flexible fee.
window.DELIVERY_EXPERIMENT_CONFIG = {
  version: '4.2-Bilingual-Sequential12',
  taskCount: 12,
  assignmentUnit: 'task',
  alternativeOfferFee: null,
  alternativeOfferPricing: 'same_as_flexible',
  baseFees: { express: 500, flexible: 400 },
  monetaryDiscount: 100,
  // Reuses the six 2-hour windows in delivery-engine.js.
  expressWindows: [
    { id: 'slot_10', start: 600, end: 720, label: '10:00–12:00' },
    { id: 'slot_12', start: 720, end: 840, label: '12:00–14:00' },
    { id: 'slot_14', start: 840, end: 960, label: '14:00–16:00' },
    { id: 'slot_16', start: 960, end: 1080, label: '16:00–18:00' },
    { id: 'slot_18', start: 1080, end: 1200, label: '18:00–20:00' },
    { id: 'slot_20', start: 1200, end: 1320, label: '20:00–22:00' },
  ],
  messages: {
    environmental: {
      en: 'Flexible delivery allows more efficient delivery planning and may reduce environmental impact.',
      ja: 'おまかせ配送は効率的な配送計画を可能にし、環境負荷の軽減につながる可能性があります。',
    },
    driver_workload: {
      en: 'Flexible delivery allows more flexible scheduling and may ease drivers’ workload.',
      ja: 'おまかせ配送は配送計画の柔軟性を高め、配送員の作業負担の軽減につながる可能性があります。',
    },
  },
};
