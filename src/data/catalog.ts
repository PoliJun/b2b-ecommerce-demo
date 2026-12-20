export type SpecRow = { label: string; value: string };

export type Machine = {
  slug: string;
  model: string;
  family: string;
  familySlug: string;
  name: string;
  summary: string;
  jobs: string[];
  photo: string;
  photoAlt: string;
  weightClass: string;
  specs: SpecRow[];
  standardFit: string[];
  options: string[];
  documents: { label: string; href: string }[];
};

export type Family = {
  slug: string;
  name: string;
  short: string;
  job: string;
  intro: string;
};

export const seedFamilies: Family[] = [
  {
    slug: "wheel-loaders",
    name: "Wheel Loaders",
    short: "Load, carry, and stockpile",
    job: "Yards, quarries, batching plants, and ports that need a bucket on rubber.",
    intro:
      "Northyard wheel loaders are built for buyers who need a stated operating weight, a stated bucket, and a cab that can be changed before shipment. Rated load and dump height are listed on each model page. Price is quoted after the configuration, destination, and Incoterm are known.",
  },
  {
    slug: "backhoe-loaders",
    name: "Backhoe Loaders",
    short: "Dig and load with one machine",
    job: "Municipal work, farm drainage, and small civil jobs that need a loader and a hoe.",
    intro:
      "A backhoe loader covers trench work and loading without a second machine on site. Dig depth, loader bucket, and stabilizer layout are on the model page. Side-shift, extendable dipper, and cab options are quoted, not assumed.",
  },
  {
    slug: "mini-excavators",
    name: "Mini Excavators",
    short: "Tight sites and utility trenches",
    job: "Urban utilities, orchards, and indoor demolition where a full-size excavator will not fit.",
    intro:
      "These units are specified by operating weight, tail swing, and dig depth. Rubber or steel tracks, canopy or cab, and auxiliary hydraulics are configuration items. Send the trench width and the access gate with the quote request.",
  },
  {
    slug: "skid-steers",
    name: "Skid Steers",
    short: "Attachments in a small footprint",
    job: "Farms, warehouses, and contractors who change buckets, forks, and sweepers on one carrier.",
    intro:
      "Rated operating capacity and hydraulic flow decide which attachments the machine can run. The model page lists the standard bucket and the auxiliary circuit. Tell us the attachments you already own.",
  },
];

export const seedMachines: Machine[] = [
  {
    slug: "ny-l30",
    model: "NY-L30",
    family: "Wheel Loaders",
    familySlug: "wheel-loaders",
    name: "NY-L30 compact wheel loader",
    summary:
      "A 3-ton class loader for yards, farms, and municipal depots. Narrow enough for a village road, with a cab that can be swapped for a canopy.",
    jobs: ["Farm loading", "Municipal yards", "Small batching plants"],
    photo: "/images/ny-l30.jpg",
    photoAlt: "Yellow compact wheel loader parked on packed dirt in a machinery yard",
    weightClass: "3 t",
    specs: [
      { label: "Operating weight", value: "3,200 kg" },
      { label: "Rated load", value: "1,000 kg" },
      { label: "Bucket capacity", value: "0.5 m³" },
      { label: "Engine", value: "Diesel, 37 kW" },
      { label: "Dump height", value: "2,450 mm" },
      { label: "Max. travel speed", value: "24 km/h" },
      { label: "Hydraulic pump", value: "Gear pump, 63 L/min" },
      { label: "Tire size", value: "16/70-20" },
    ],
    standardFit: [
      "ROPS/FOPS cab with heater",
      "Standard 0.5 m³ bucket",
      "Mechanical quick coupler",
      "Work lights, front and rear",
    ],
    options: [
      "Canopy instead of cab",
      "Air conditioning",
      "Hydraulic quick coupler",
      "0.6 m³ light-material bucket",
      "Pallet forks",
      "Solid tires",
    ],
    documents: [
      { label: "NY-L30 specification sheet", href: "/docs/ny-l30.html" },
    ],
  },
  {
    slug: "ny-l50",
    model: "NY-L50",
    family: "Wheel Loaders",
    familySlug: "wheel-loaders",
    name: "NY-L50 wheel loader",
    summary:
      "A 5-ton class loader for aggregate yards and contractors who load trucks all day. The bucket and axle can be specified for rock or for light material.",
    jobs: ["Aggregate yards", "Road base", "Truck loading"],
    photo: "/images/ny-l50.jpg",
    photoAlt: "Yellow mid-size wheel loader with raised bucket in a machinery yard",
    weightClass: "5 t",
    specs: [
      { label: "Operating weight", value: "10,200 kg" },
      { label: "Rated load", value: "3,000 kg" },
      { label: "Bucket capacity", value: "1.8 m³" },
      { label: "Engine", value: "Diesel, 92 kW" },
      { label: "Dump height", value: "2,950 mm" },
      { label: "Breakout force", value: "96 kN" },
      { label: "Hydraulic pump", value: "Piston pump, 160 L/min" },
      { label: "Tire size", value: "17.5-25" },
    ],
    standardFit: [
      "Enclosed cab with heater",
      "1.8 m³ general-purpose bucket",
      "Limited-slip axles",
      "Rear camera provision",
    ],
    options: [
      "Air conditioning",
      "2.2 m³ light-material bucket",
      "Rock bucket with teeth",
      "Ride control",
      "Third hydraulic function",
      "Weighing system",
    ],
    documents: [
      { label: "NY-L50 specification sheet", href: "/docs/ny-l50.html" },
    ],
  },
  {
    slug: "ny-l80",
    model: "NY-L80",
    family: "Wheel Loaders",
    familySlug: "wheel-loaders",
    name: "NY-L80 wheel loader",
    summary:
      "An 8-ton class loader for quarries and ports. Dump height and axle choice should be confirmed against the truck body you load.",
    jobs: ["Quarries", "Ports", "Heavy stockpiles"],
    photo: "/images/ny-l80.jpg",
    photoAlt: "Large yellow wheel loader with wide bucket in a machinery yard",
    weightClass: "8 t",
    specs: [
      { label: "Operating weight", value: "16,800 kg" },
      { label: "Rated load", value: "5,000 kg" },
      { label: "Bucket capacity", value: "3.0 m³" },
      { label: "Engine", value: "Diesel, 162 kW" },
      { label: "Dump height", value: "3,150 mm" },
      { label: "Breakout force", value: "158 kN" },
      { label: "Hydraulic pump", value: "Piston pump, 280 L/min" },
      { label: "Tire size", value: "23.5-25" },
    ],
    standardFit: [
      "Enclosed cab with air conditioning",
      "3.0 m³ rock bucket",
      "Heavy-duty axles",
      "Engine pre-cleaner",
    ],
    options: [
      "3.5 m³ light-material bucket",
      "High-lift arms",
      "Auto-lube",
      "Weighing system",
      "Rear camera and radar",
      "Cold-start kit",
    ],
    documents: [
      { label: "NY-L80 specification sheet", href: "/docs/ny-l80.html" },
    ],
  },
  {
    slug: "ny-b70",
    model: "NY-B70",
    family: "Backhoe Loaders",
    familySlug: "backhoe-loaders",
    name: "NY-B70 backhoe loader",
    summary:
      "A compact backhoe for municipal crews and farms. Dig depth is 4.2 m with the standard dipper.",
    jobs: ["Municipal repair", "Farm drainage", "Utility trenches"],
    photo: "/images/ny-b70.jpg",
    photoAlt: "Compact yellow backhoe loader parked in a machinery yard",
    weightClass: "7 t",
    specs: [
      { label: "Operating weight", value: "7,200 kg" },
      { label: "Engine", value: "Diesel, 55 kW" },
      { label: "Loader bucket", value: "1.0 m³" },
      { label: "Loader dump height", value: "2,650 mm" },
      { label: "Backhoe dig depth", value: "4,200 mm" },
      { label: "Backhoe bucket", value: "0.18 m³" },
      { label: "Drive", value: "4WD" },
      { label: "Stabilizers", value: "Independent, flip-over pads" },
    ],
    standardFit: [
      "ROPS cab",
      "1.0 m³ loader bucket",
      "600 mm digging bucket",
      "Pilot controls on the hoe",
    ],
    options: [
      "Air conditioning",
      "Extendable dipper, +900 mm",
      "Hydraulic breaker line",
      "6-in-1 loader bucket",
      "Front counterweight kit",
      "Road lights and beacon",
    ],
    documents: [
      { label: "NY-B70 specification sheet", href: "/docs/ny-b70.html" },
    ],
  },
  {
    slug: "ny-b90",
    model: "NY-B90",
    family: "Backhoe Loaders",
    familySlug: "backhoe-loaders",
    name: "NY-B90 backhoe loader",
    summary:
      "The mid-range backhoe for contractors who trench and load on the same site. Side-shift is optional and should be named on the quote.",
    jobs: ["Civil contractors", "Water lines", "Road shoulders"],
    photo: "/images/ny-b90.jpg",
    photoAlt: "Yellow backhoe loader with front bucket and rear digging arm",
    weightClass: "8 t",
    specs: [
      { label: "Operating weight", value: "8,400 kg" },
      { label: "Engine", value: "Diesel, 68 kW" },
      { label: "Loader bucket", value: "1.1 m³" },
      { label: "Loader dump height", value: "2,740 mm" },
      { label: "Backhoe dig depth", value: "4,500 mm" },
      { label: "Backhoe bucket", value: "0.22 m³" },
      { label: "Drive", value: "4WD, limited-slip rear" },
      { label: "Stabilizers", value: "Independent" },
    ],
    standardFit: [
      "Enclosed cab with heater",
      "1.1 m³ loader bucket",
      "Mechanical hoe controls",
      "Work lights",
    ],
    options: [
      "Pilot hoe controls",
      "Side-shift carriage",
      "Extendable dipper",
      "Air conditioning",
      "Hydraulic breaker line",
      "4-in-1 loader bucket",
    ],
    documents: [
      { label: "NY-B90 specification sheet", href: "/docs/ny-b90.html" },
    ],
  },
  {
    slug: "ny-b110",
    model: "NY-B110",
    family: "Backhoe Loaders",
    familySlug: "backhoe-loaders",
    name: "NY-B110 backhoe loader",
    summary:
      "A heavier backhoe with 5.2 m dig depth. Specified when the trench is deeper than a compact hoe can reach in one pass.",
    jobs: ["Deep utilities", "Quarry support", "Heavy municipal work"],
    photo: "/images/ny-b110.jpg",
    photoAlt: "Large yellow backhoe loader with long rear excavator arm",
    weightClass: "10 t",
    specs: [
      { label: "Operating weight", value: "9,600 kg" },
      { label: "Engine", value: "Diesel, 82 kW" },
      { label: "Loader bucket", value: "1.2 m³" },
      { label: "Loader dump height", value: "2,820 mm" },
      { label: "Backhoe dig depth", value: "5,200 mm" },
      { label: "Backhoe bucket", value: "0.28 m³" },
      { label: "Drive", value: "4WD" },
      { label: "Stabilizers", value: "Independent, long pads" },
    ],
    standardFit: [
      "Enclosed cab with air conditioning",
      "Pilot hoe controls",
      "1.2 m³ loader bucket",
      "Extendable dipper",
    ],
    options: [
      "Side-shift carriage",
      "Hydraulic breaker line",
      "6-in-1 loader bucket",
      "Ride control",
      "Rear camera",
      "Cold-start kit",
    ],
    documents: [
      { label: "NY-B110 specification sheet", href: "/docs/ny-b110.html" },
    ],
  },
  {
    slug: "ny-e18",
    model: "NY-E18",
    family: "Mini Excavators",
    familySlug: "mini-excavators",
    name: "NY-E18 mini excavator",
    summary:
      "A 1.8-ton zero-tail machine for gates, orchards, and indoor work. Confirm the access width before you choose tracks.",
    jobs: ["Utilities", "Orchards", "Indoor demolition"],
    photo: "/images/ny-e18.jpg",
    photoAlt: "Small yellow mini excavator with rubber tracks in a machinery yard",
    weightClass: "1.8 t",
    specs: [
      { label: "Operating weight", value: "1,850 kg" },
      { label: "Engine", value: "Diesel, 11.2 kW" },
      { label: "Bucket capacity", value: "0.04 m³" },
      { label: "Max. dig depth", value: "2,200 mm" },
      { label: "Max. dump height", value: "2,480 mm" },
      { label: "Tail swing", value: "Zero tail" },
      { label: "Tracks", value: "Rubber, 230 mm" },
      { label: "Auxiliary flow", value: "28 L/min" },
    ],
    standardFit: [
      "Canopy",
      "Rubber tracks",
      "Dozer blade",
      "Auxiliary hydraulic line",
    ],
    options: [
      "Enclosed cab with heater",
      "Steel tracks",
      "Quick hitch",
      "Hydraulic breaker",
      "300 mm and 400 mm buckets",
      "Travel alarm",
    ],
    documents: [
      { label: "NY-E18 specification sheet", href: "/docs/ny-e18.html" },
    ],
  },
  {
    slug: "ny-e35",
    model: "NY-E35",
    family: "Mini Excavators",
    familySlug: "mini-excavators",
    name: "NY-E35 mini excavator",
    summary:
      "A 3.5-ton excavator for contractors who still need trailer transport. Dig depth is 3.1 m.",
    jobs: ["House foundations", "Drainage", "Landscaping"],
    photo: "/images/ny-e35.jpg",
    photoAlt: "Yellow 3.5-ton mini excavator with cab and digging bucket",
    weightClass: "3.5 t",
    specs: [
      { label: "Operating weight", value: "3,650 kg" },
      { label: "Engine", value: "Diesel, 18.5 kW" },
      { label: "Bucket capacity", value: "0.11 m³" },
      { label: "Max. dig depth", value: "3,100 mm" },
      { label: "Max. dump height", value: "3,250 mm" },
      { label: "Tail swing", value: "Short tail" },
      { label: "Tracks", value: "Rubber, 300 mm" },
      { label: "Auxiliary flow", value: "55 L/min" },
    ],
    standardFit: [
      "Enclosed cab with heater",
      "Rubber tracks",
      "Dozer blade",
      "Auxiliary hydraulics",
    ],
    options: [
      "Air conditioning",
      "Steel tracks",
      "Hydraulic quick hitch",
      "Thumb",
      "Breaker and auger package",
      "Angle blade",
    ],
    documents: [
      { label: "NY-E35 specification sheet", href: "/docs/ny-e35.html" },
    ],
  },
  {
    slug: "ny-e60",
    model: "NY-E60",
    family: "Mini Excavators",
    familySlug: "mini-excavators",
    name: "NY-E60 compact excavator",
    summary:
      "A 6-ton compact excavator for deeper trenches and heavier buckets. Still movable on a plant trailer in most markets.",
    jobs: ["Utility mains", "Small quarries", "Site preparation"],
    photo: "/images/ny-e60.jpg",
    photoAlt: "Yellow compact excavator with steel tracks and dozer blade",
    weightClass: "6 t",
    specs: [
      { label: "Operating weight", value: "5,950 kg" },
      { label: "Engine", value: "Diesel, 36.5 kW" },
      { label: "Bucket capacity", value: "0.21 m³" },
      { label: "Max. dig depth", value: "3,850 mm" },
      { label: "Max. dump height", value: "3,920 mm" },
      { label: "Tail swing", value: "Conventional tail" },
      { label: "Tracks", value: "Steel, 400 mm" },
      { label: "Auxiliary flow", value: "90 L/min" },
    ],
    standardFit: [
      "Enclosed cab with air conditioning",
      "Steel tracks",
      "Dozer blade",
      "Two-way auxiliary circuit",
    ],
    options: [
      "Rubber pads on steel tracks",
      "Hydraulic quick hitch",
      "Thumb",
      "Long arm, +400 mm dig depth",
      "Breaker package",
      "Rear camera",
    ],
    documents: [
      { label: "NY-E60 specification sheet", href: "/docs/ny-e60.html" },
    ],
  },
  {
    slug: "ny-s50",
    model: "NY-S50",
    family: "Skid Steers",
    familySlug: "skid-steers",
    name: "NY-S50 skid steer",
    summary:
      "A compact skid steer for farms and warehouses. Rated operating capacity is 700 kg.",
    jobs: ["Farms", "Warehouses", "Light construction"],
    photo: "/images/ny-s50.jpg",
    photoAlt: "Small yellow skid steer loader with front bucket",
    weightClass: "700 kg ROC",
    specs: [
      { label: "Operating weight", value: "2,650 kg" },
      { label: "Rated operating capacity", value: "700 kg" },
      { label: "Bucket capacity", value: "0.36 m³" },
      { label: "Engine", value: "Diesel, 36 kW" },
      { label: "Hinge-pin height", value: "2,850 mm" },
      { label: "Hydraulic flow", value: "62 L/min" },
      { label: "Tipping load", value: "1,400 kg" },
      { label: "Controls", value: "Hand and foot" },
    ],
    standardFit: [
      "ROPS cab",
      "Standard 0.36 m³ bucket",
      "Mechanical coupler",
      "Auxiliary hydraulics",
    ],
    options: [
      "Enclosed cab with heater",
      "Pilot joystick controls",
      "Hydraulic coupler",
      "Pallet forks",
      "Sweeper or auger",
      "Solid tires",
    ],
    documents: [
      { label: "NY-S50 specification sheet", href: "/docs/ny-s50.html" },
    ],
  },
  {
    slug: "ny-s75",
    model: "NY-S75",
    family: "Skid Steers",
    familySlug: "skid-steers",
    name: "NY-S75 skid steer",
    summary:
      "A mid-size skid steer with 950 kg rated capacity. High-flow hydraulics are optional and should be named if you run a cold planer or mulcher.",
    jobs: ["Contractors", "Feed yards", "Road patching"],
    photo: "/images/ny-s75.jpg",
    photoAlt: "Mid-size yellow skid steer loader parked in a machinery yard",
    weightClass: "950 kg ROC",
    specs: [
      { label: "Operating weight", value: "3,150 kg" },
      { label: "Rated operating capacity", value: "950 kg" },
      { label: "Bucket capacity", value: "0.42 m³" },
      { label: "Engine", value: "Diesel, 48 kW" },
      { label: "Hinge-pin height", value: "3,050 mm" },
      { label: "Hydraulic flow", value: "78 L/min" },
      { label: "High-flow option", value: "112 L/min" },
      { label: "Controls", value: "Pilot joysticks" },
    ],
    standardFit: [
      "Enclosed cab with heater",
      "Pilot joysticks",
      "0.42 m³ bucket",
      "Auxiliary hydraulics",
    ],
    options: [
      "Air conditioning",
      "High-flow hydraulics",
      "Hydraulic coupler",
      "Two-speed travel",
      "Ride control",
      "Rear camera",
    ],
    documents: [
      { label: "NY-S75 specification sheet", href: "/docs/ny-s75.html" },
    ],
  },
  {
    slug: "ny-s95",
    model: "NY-S95",
    family: "Skid Steers",
    familySlug: "skid-steers",
    name: "NY-S95 skid steer",
    summary:
      "The largest Northyard skid steer, rated at 1,200 kg. Specified when the attachment is heavy or the daily cycle is long.",
    jobs: ["Heavy attachments", "Recycling yards", "Road crews"],
    photo: "/images/ny-s95.jpg",
    photoAlt: "Large yellow skid steer loader with wide front bucket",
    weightClass: "1,200 kg ROC",
    specs: [
      { label: "Operating weight", value: "3,850 kg" },
      { label: "Rated operating capacity", value: "1,200 kg" },
      { label: "Bucket capacity", value: "0.50 m³" },
      { label: "Engine", value: "Diesel, 55 kW" },
      { label: "Hinge-pin height", value: "3,200 mm" },
      { label: "Hydraulic flow", value: "86 L/min" },
      { label: "High-flow option", value: "130 L/min" },
      { label: "Controls", value: "Pilot joysticks" },
    ],
    standardFit: [
      "Enclosed cab with air conditioning",
      "Pilot joysticks",
      "0.50 m³ bucket",
      "Two-speed travel",
    ],
    options: [
      "High-flow hydraulics",
      "Hydraulic coupler",
      "Ride control",
      "Self-level bucket",
      "Rear camera",
      "Cold-start kit",
    ],
    documents: [
      { label: "NY-S95 specification sheet", href: "/docs/ny-s95.html" },
    ],
  },
];

export function getFamily(families: Family[], slug: string) {
  return families.find((family) => family.slug === slug);
}

export function getMachine(machines: Machine[], familySlug: string, slug: string) {
  return machines.find(
    (machine) => machine.familySlug === familySlug && machine.slug === slug,
  );
}

export function machinesInFamily(machines: Machine[], familySlug: string) {
  return machines.filter((machine) => machine.familySlug === familySlug);
}

export function searchMachines(
  machines: Machine[],
  query: {
    family?: string;
    weightClass?: string;
    job?: string;
    q?: string;
  },
) {
  const family = query.family?.trim().toLowerCase();
  const weightClass = query.weightClass?.trim().toLowerCase();
  const job = query.job?.trim().toLowerCase();
  const q = query.q?.trim().toLowerCase();

  return machines.filter((machine) => {
    if (family) {
      const familyMatch =
        machine.familySlug.includes(family) ||
        machine.family.toLowerCase().includes(family);
      if (!familyMatch) return false;
    }
    if (weightClass && !machine.weightClass.toLowerCase().includes(weightClass)) {
      return false;
    }
    if (job) {
      const jobMatch = machine.jobs.some((item) => item.toLowerCase().includes(job));
      if (!jobMatch) return false;
    }
    if (q) {
      const haystack = [
        machine.model,
        machine.name,
        machine.summary,
        machine.family,
        machine.weightClass,
        ...machine.jobs,
        ...machine.specs.map((spec) => `${spec.label} ${spec.value}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function machinePublicRecord(machine: Machine) {
  return {
    model: machine.model,
    slug: machine.slug,
    family: machine.family,
    familySlug: machine.familySlug,
    name: machine.name,
    summary: machine.summary,
    jobs: machine.jobs,
    weightClass: machine.weightClass,
    specs: machine.specs,
    standardFit: machine.standardFit,
    options: machine.options,
    documents: machine.documents,
    url: `/machines/${machine.familySlug}/${machine.slug}`,
    price: "Price on request",
  };
}
