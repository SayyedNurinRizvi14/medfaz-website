(function() {
  const dept = {
    stethoscope: "diagnostics",
    bp: "diagnostics",
    thermo: "diagnostics",
    ir: "diagnostics",
    n95: "protection",
    masks: "protection",
    syringe: "care",
    firstaid: "firstaid"
  };
  products.forEach(p => {
    p.dept = dept[p.id] || (p.group === "Protection" ? "protection" : p.group === "Diagnostics" ? "diagnostics" : "care");
    p.cut = true;
  });
  const more = [ {
    id: "pulse-oximeter",
    name: "Fingertip Pulse Oximeter",
    group: "Diagnostics",
    dept: "diagnostics",
    tag: "New",
    img: "sub-pulse-oximeter.jpg",
    cut: false,
    line: "SpO2 and pulse rate · OLED display",
    desc: "A fingertip oximeter that reads blood oxygen saturation and pulse rate in seconds, with a bright display that turns for easy reading.",
    specs: [ [ "Reads", "SpO2 and pulse rate" ], [ "Display", "Dual-colour OLED" ], [ "Power", "2 x AAA batteries" ] ]
  }, {
    id: "glucometer",
    name: "Blood Glucose Meter Kit",
    group: "Diagnostics",
    dept: "diagnostics",
    tag: "",
    img: "sub-glucometer.jpg",
    cut: false,
    line: "Meter, strips and lancets",
    desc: "A complete kit for blood glucose testing at the clinic or at home: meter, test strips, lancing device and lancets in one case.",
    specs: [ [ "In the kit", "Meter, 25 strips, 25 lancets" ], [ "Result time", "About 5 seconds" ], [ "Memory", "Last 500 readings" ] ]
  }, {
    id: "patient-monitor",
    name: "Multi-Parameter Patient Monitor",
    group: "Care",
    dept: "care",
    tag: "Hospital grade",
    img: "sub-patient-monitor.jpg",
    cut: false,
    line: "ECG, SpO2, NIBP, temperature",
    desc: "A bedside monitor for wards and ICUs that tracks ECG, blood oxygen, blood pressure and temperature on one clear screen.",
    specs: [ [ "Parameters", "ECG, SpO2, NIBP, temp" ], [ "Screen", "12.1 inch colour" ], [ "Alarms", "Audio and visual" ] ]
  }, {
    id: "surgical-set",
    name: "General Surgery Instrument Set",
    group: "Surgical",
    dept: "surgical",
    tag: "",
    img: "cat-surgical.jpg",
    cut: false,
    line: "Stainless steel · Autoclavable",
    desc: "Forceps, scissors, needle holders and retractors in surgical-grade stainless steel, ready for autoclave sterilisation.",
    specs: [ [ "Material", "Surgical stainless steel" ], [ "Sterilisation", "Autoclavable" ], [ "Use", "General surgery" ] ]
  }, {
    id: "nitrile-gloves",
    name: "Nitrile Examination Gloves",
    group: "Protection",
    dept: "protection",
    tag: "Best seller",
    img: "cat-protection.jpg",
    cut: false,
    line: "Powder-free · Box of 100",
    desc: "Powder-free nitrile gloves with textured fingertips for a secure grip, suitable for people with latex allergies.",
    specs: [ [ "Material", "Nitrile, latex-free" ], [ "Pack", "Box of 100" ], [ "Sizes", "S, M, L, XL" ] ]
  }, {
    id: "wheelchair",
    name: "Folding Wheelchair",
    group: "Mobility",
    dept: "mobility",
    tag: "",
    img: "cat-mobility.jpg",
    cut: false,
    line: "Steel frame · Folds flat",
    desc: "A sturdy folding wheelchair with padded seat, removable footrests and brakes on both wheels, for hospital and home use.",
    specs: [ [ "Frame", "Powder-coated steel" ], [ "Seat width", "18 inch" ], [ "Capacity", "Up to 100 kg" ] ]
  }, {
    id: "lab-glassware",
    name: "Laboratory Glassware Set",
    group: "Laboratory",
    dept: "lab",
    tag: "",
    img: "cat-laboratory.jpg",
    cut: false,
    line: "Borosilicate glass · 12 pieces",
    desc: "Beakers, flasks and measuring cylinders in heat-resistant borosilicate glass, for the sample room and pathology lab.",
    specs: [ [ "Material", "Borosilicate 3.3" ], [ "Pieces", "12" ], [ "Use", "Lab and pathology" ] ]
  }, {
    id: "ward-care",
    name: "Ward Care Essentials",
    group: "Care",
    dept: "care",
    tag: "",
    img: "cat-patient-care.jpg",
    cut: false,
    line: "Bedside supplies bundle",
    desc: "The everyday supplies a ward runs on, bundled for restocking: dressings, disposable underpads, kidney trays and more.",
    specs: [ [ "Contents", "Dressings, underpads, trays" ], [ "Pack", "Ward bundle" ], [ "Use", "Inpatient wards" ] ]
  } ];
  more.forEach(p => {
    if (!products.some(x => x.id === p.id)) products.push(p);
  });
  window.DEPTS = [ {
    id: "all",
    name: "All products"
  }, {
    id: "diagnostics",
    name: "Diagnostics"
  }, {
    id: "surgical",
    name: "Surgical"
  }, {
    id: "care",
    name: "Patient care"
  }, {
    id: "protection",
    name: "Protection"
  }, {
    id: "mobility",
    name: "Mobility"
  }, {
    id: "lab",
    name: "Laboratory"
  }, {
    id: "firstaid",
    name: "First aid"
  } ];
})();