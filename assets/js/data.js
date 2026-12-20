const IMG = "assets/images/";

const categories = [ {
  id: "diagnostics",
  items: [ "BP monitors", "Pulse oximeters", "Thermometers", "Glucometers" ],
  name: "Diagnostic Devices",
  count: 120,
  img: "cat-diagnostics.jpg",
  note: "BP monitors, oximeters, thermometers"
}, {
  id: "surgical",
  items: [ "Forceps", "Scissors", "Needle holders", "Scalpels" ],
  name: "Surgical Instruments",
  count: 95,
  img: "cat-surgical.jpg",
  note: "Forceps, scissors, needle holders"
}, {
  id: "care",
  items: [ "Hospital beds", "Patient monitors", "Syringes", "Dressings" ],
  name: "Patient Care",
  count: 80,
  img: "cat-patient-care.jpg",
  note: "Beds, monitors, nursing supplies"
}, {
  id: "protection",
  items: [ "N95 respirators", "Surgical masks", "Nitrile gloves", "Face shields" ],
  name: "Protective Wear",
  count: 70,
  img: "cat-protection.jpg",
  note: "Gloves, masks, respirators"
}, {
  id: "mobility",
  items: [ "Wheelchairs", "Walkers", "Crutches", "Commodes" ],
  name: "Mobility Aids",
  count: 40,
  img: "cat-mobility.jpg",
  note: "Wheelchairs, walkers, commodes"
}, {
  id: "lab",
  items: [ "Microscopes", "Glassware", "Centrifuges", "Slides" ],
  name: "Laboratory",
  count: 65,
  img: "cat-laboratory.jpg",
  note: "Microscopes, glassware, reagents"
} ];

const products = [ {
  id: "stethoscope",
  name: "Dual-Head Stethoscope",
  group: "Diagnostics",
  tag: "Best seller",
  img: "p-stethoscope.webp",
  line: "Dual head · Latex-free tubing",
  desc: "A dual-head stethoscope for general examination, with a diaphragm for high-frequency sounds and a bell for low-frequency sounds.",
  specs: [ [ "Chest piece", "Dual head" ], [ "Tubing", "Latex-free PVC" ], [ "Use", "Adult and paediatric" ] ]
}, {
  id: "bp",
  name: "Digital BP Monitor",
  group: "Diagnostics",
  tag: "25% off",
  img: "p-bp-monitor.webp",
  line: "Upper arm · Readings in mmHg",
  desc: "An automatic upper-arm blood pressure monitor that shows systolic, diastolic and pulse readings on a clear digital display.",
  specs: [ [ "Measures", "Systolic, diastolic, pulse" ], [ "Unit", "mmHg" ], [ "Cuff", "Upper arm" ] ]
}, {
  id: "thermo",
  name: "Digital Thermometer",
  group: "Diagnostics",
  img: "p-digital-thermometer.webp",
  line: "Oral / underarm · °C and °F",
  desc: "A fast digital thermometer for oral and underarm use, with a beep when the reading is ready.",
  specs: [ [ "Use", "Oral, underarm" ], [ "Unit", "°C / °F" ], [ "Alert", "Beep on reading" ] ]
}, {
  id: "ir",
  name: "Infrared Thermometer",
  group: "Diagnostics",
  tag: "New",
  img: "p-ir-thermometer.webp",
  line: "Non-contact · Backlit display",
  desc: "A non-contact forehead thermometer for quick screening at reception desks, schools and offices.",
  specs: [ [ "Reading", "Non-contact, forehead" ], [ "Display", "Backlit LCD" ], [ "Unit", "°C / °F" ] ]
}, {
  id: "n95",
  name: "N95 Respirator",
  group: "Protection",
  img: "p-n95-mask.webp",
  line: "≥95% filtration · Ear loops",
  desc: "A foldable respirator with a moulded nose clip for a close fit, made for clinical and everyday protection.",
  specs: [ [ "Filtration", "≥95%" ], [ "Fit", "Adjustable nose clip" ], [ "Straps", "Ear loops" ] ]
}, {
  id: "masks",
  name: "3-Ply Surgical Masks",
  group: "Protection",
  tag: "Bulk",
  img: "p-surgical-masks.webp",
  line: "3-ply · Box of 50",
  desc: "Disposable three-ply masks with a melt-blown filter layer, for clinics, hospitals and pharmacies.",
  specs: [ [ "Layers", "3-ply" ], [ "Filter", "Melt-blown" ], [ "Pack", "Box of 50" ] ]
}, {
  id: "syringe",
  name: "Disposable Syringes",
  group: "Care",
  img: "p-syringe.webp",
  line: "Sterile · Single use",
  desc: "Sterile single-use syringes in common sizes, individually packed for safe handling.",
  specs: [ [ "Sizes", "1 ml to 10 ml" ], [ "Tip", "Luer slip" ], [ "Pack", "Individually sealed" ] ]
}, {
  id: "firstaid",
  name: "First Aid Kit",
  group: "Care",
  img: "p-first-aid-kit.webp",
  line: "Portable · Fully stocked",
  desc: "A portable first aid kit with bandages, dressings and antiseptic supplies for home, office and travel.",
  specs: [ [ "Contents", "Bandages, dressings, antiseptics" ], [ "Bag", "Zip pouch with handle" ], [ "Use", "Home, office, travel" ] ]
} ];

const subcategories = [ {
  name: "Stethoscopes",
  count: 18,
  img: "p-stethoscope.webp",
  cut: true
}, {
  name: "BP Monitors",
  count: 22,
  img: "p-bp-monitor.webp",
  cut: true
}, {
  name: "Pulse Oximeters",
  count: 14,
  img: "sub-pulse-oximeter.jpg"
}, {
  name: "Thermometers",
  count: 16,
  img: "p-digital-thermometer.webp",
  cut: true
}, {
  name: "IR Thermometers",
  count: 9,
  img: "p-ir-thermometer.webp",
  cut: true
}, {
  name: "Glucometers",
  count: 11,
  img: "sub-glucometer.jpg"
}, {
  name: "Patient Monitors",
  count: 7,
  img: "sub-patient-monitor.jpg"
}, {
  name: "N95 Respirators",
  count: 12,
  img: "p-n95-mask.webp",
  cut: true
}, {
  name: "Surgical Masks",
  count: 15,
  img: "p-surgical-masks.webp",
  cut: true
}, {
  name: "Syringes & Needles",
  count: 26,
  img: "p-syringe.webp",
  cut: true
}, {
  name: "First Aid Kits",
  count: 8,
  img: "p-first-aid-kit.webp",
  cut: true
}, {
  name: "Hospital Beds",
  count: 10,
  img: "cat-patient-care.jpg"
}, {
  name: "Wheelchairs",
  count: 12,
  img: "cat-mobility.jpg"
}, {
  name: "Microscopes",
  count: 9,
  img: "cat-laboratory.jpg"
} ];