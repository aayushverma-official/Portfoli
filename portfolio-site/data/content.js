/* =====================================================================
   CONTENT FILE: edit ONLY this file to update the whole website.
   ---------------------------------------------------------------------
   - Replace every [PLACEHOLDER] with your own text.
   - Images: put files in /assets/images and write their path here,
     e.g. "assets/images/bag-cover.jpg". A missing image automatically
     shows a blueprint placeholder, so the site never looks broken.
   - Keep the quotes "" and commas , exactly as they are.
   ===================================================================== */

window.SITE = {

  /* ---------- Site settings ---------- */
  config: {
    centrePiece: "motor",     // "motor" (brushless motor) or "gear": what turns in the middle of the project wheel
    autoRotate: true,         // the wheel slowly turns by itself (disabled automatically for reduced-motion users)
    showLoader: false         // a short loading screen on the first visit
  },

  /* ---------- About you ---------- */
  name: "Aayush Verma",
  initials: "AV",
  title: "Industrial Engineering and Management",
  subtitle: "CAD, robotics and vehicle design",
  tagline: "I model parts in SolidWorks, then build and test them in the workshop.",
  location: "[CITY, COUNTRY]",
  photo: "assets/images/profile.jpg",

  about: [
    "[Write 2–3 lines about yourself. Example: I'm a first-year Mechanical Engineering student at [COLLEGE NAME] who loves turning ideas into CAD models and working prototypes.]",
    "[What you're focused on right now and what kind of internship / team you are looking for.]"
  ],

  quickFacts: [
    { label: "Degree",   value: "[B.E. Mechanical Engineering]" },
    { label: "College",  value: "[COLLEGE NAME]" },
    { label: "Year",     value: "[1st year · 20XX–20XX]" },
    { label: "Status",   value: "Open to internships" }
  ],

  /* ---------- My story (three short chapters: then, now, next) ----------
     current: true marks the chapter you're living right now. */
  story: [
    { label: "Then", when: "[20XX]", title: "[Where it started]", text: "[The first thing you took apart, fixed or built, and why it made you choose mechanical engineering.]" },
    { label: "Now", when: "[20XX]", current: true, title: "First year of mechanical engineering", text: "Most of my time goes into SolidWorks, a design-thinking project and a small robotics build. I'm learning to draw a part properly before I make it." },
    { label: "Next", when: "[20XX]", title: "A place on a Formula Student team", text: "I'm studying chassis and suspension design so I can be useful to a Formula Student team from my first season." }
  ],

  /* ---------- Skills (4 groups; the first and last show twice as wide) ----------
     Items that still read "[ADD SKILL]" stay hidden until you replace them. */
  skills: [
    { group: "CAD and design", items: ["SolidWorks parts and assemblies", "2D drawings with GD&T basics", "AutoCAD drafting", "Fusion 360", "[ADD SKILL]"] },
    { group: "Programming", items: ["C", "Python", "Arduino and embedded basics", "[ADD SKILL]"] },
    { group: "Fabrication", items: ["3D printing (FDM)", "Workshop fitting", "Soldering and wiring", "[ADD SKILL]"] },
    { group: "Engineering process", items: ["Design thinking", "Prototyping and testing", "Technical documentation", "Working in a team"] }
  ],

  /* ---------- Tools row ---------- */
  tools: [
    { name: "SolidWorks", kind: "CAD" },
    { name: "AutoCAD",    kind: "2D CAD" },
    { name: "Fusion 360", kind: "CAD / CAM" },
    { name: "C",          kind: "Language" },
    { name: "Python",     kind: "Language" },
    { name: "Arduino",    kind: "Electronics" }
  ],

  /* ---------- Education & timeline (newest first) ---------- */
  timeline: [
    { date: "[20XX – Present]", title: "B.E. Mechanical Engineering", place: "[COLLEGE NAME]", text: "[CGPA / key subjects / one highlight]", type: "Education" },
    { date: "[20XX]",          title: "[Club / Team name]",           place: "[e.g. Formula Student / Robotics club]", text: "[Your role and what you worked on]", type: "Team" },
    { date: "[20XX]",          title: "[Certification name]",         place: "[Issuer, e.g. Dassault Systèmes / NPTEL]", text: "[What it covered]", type: "Certification" },
    { date: "[20XX]",          title: "[Pre-University / Class 12]",  place: "[SCHOOL NAME]", text: "[Percentage / stream]", type: "Education" }
  ],

  /* ---------- "Currently" row: what you're building or learning ----------
     Entries that still start with "[ADD" stay hidden until you fill them in. */
  building: [
    "Learning SolidWorks Simulation (FEA)",
    "Building a [line follower / micro drone]",
    "Studying Formula Student chassis design",
    "[ADD WHAT YOU'RE LEARNING]"
  ],

  /* ---------- Contact ---------- */
  contact: {
    headline: "Open to internships and student engineering teams",
    note:     "Email is the quickest way to reach me.",
    email:    "[your.email@example.com]",
    linkedin: "https://www.linkedin.com/in/[your-profile]",
    github:   "https://github.com/[your-username]",
    grabcad:  "https://grabcad.com/[your-profile]",
    resume:   "assets/resume.pdf"
  },

  /* ---------- 3D model on the home page ---------- */
  model: {
    src: "assets/models/part.glb",
    name: "[PART NAME]",
    caption: "Modelled in SolidWorks. Drag to orbit, scroll to zoom.",
    specs: [
      { label: "Material", value: "[e.g. AL 6061-T6]" },
      { label: "Mass",     value: "[e.g. 0.42 kg]" },
      { label: "Software", value: "SolidWorks 20XX" }
    ]
  },

  /* ---------- Projects ----------
     category must be one of: "CAD", "Robotics", "Vehicles", "Design"
     status:  "Completed" or "In progress"
  -------------------------------------------------------------- */
  projects: [
    {
      id: "smart-indicator-bag",
      title: "Smart indicator bag for cyclists",
      category: "Design",
      status: "Completed",
      year: "[20XX]",
      cover: "assets/images/bag-cover.jpg",
      summary: "A backpack with built-in turn indicators so cyclists can signal safely at night. Design thinking team project.",
      specs: { Material: "[Fabric + LED strips]", Size: "[e.g. 45 × 30 × 15 cm]", Software: "[SolidWorks, Arduino IDE]", Duration: "[6 weeks]", Team: "[4 members]", Role: "[Your role]" },
      problem: "[What problem were you solving? Who has it and why does it matter? 2–3 lines.]",
      role: "[What YOU did: e.g. user interviews, CAD of the indicator housing, wiring the prototype.]",
      tools: ["SolidWorks", "Arduino", "Design thinking"],
      process: [
        { step: "Sketch",   text: "[Empathy interviews, problem statement, first sketches]" },
        { step: "CAD",      text: "[How you modelled the parts / housing]" },
        { step: "Build",    text: "[Prototype: materials, electronics, assembly]" },
        { step: "Test",     text: "[How you tested it and what changed]" }
      ],
      gallery: ["assets/images/bag-1.jpg", "assets/images/bag-2.jpg", "assets/images/bag-3.jpg"],
      drawing: "assets/images/bag-drawing.jpg",
      results: ["[Result or measurement]", "[What you learned]", "[What you'd improve next time]"],
      links: { grabcad: "", github: "", video: "" }
    },
    {
      id: "robotics-build",
      title: "[Robotics build: line follower or micro drone]",
      category: "Robotics",
      status: "In progress",
      year: "[20XX]",
      cover: "assets/images/robot-cover.jpg",
      summary: "[One line: what the robot does and what makes it interesting.]",
      specs: { Controller: "[Arduino Uno / ESP32]", Sensors: "[IR array / IMU]", Motors: "[N20 gear motors / 8520 coreless]", Mass: "[g]", Software: "[C / Arduino]", Role: "[Your role]" },
      problem: "[Goal of the build: e.g. follow a black line at maximum speed without overshooting corners.]",
      role: "[Chassis CAD, electronics, PID code…]",
      tools: ["Arduino", "C", "SolidWorks", "3D printing"],
      process: [
        { step: "Sketch", text: "[Layout, component selection]" },
        { step: "CAD",    text: "[Chassis / frame design]" },
        { step: "Build",  text: "[Printing, wiring, assembly]" },
        { step: "Test",   text: "[Tuning, track tests, lap times]" }
      ],
      gallery: ["assets/images/robot-1.jpg", "assets/images/robot-2.jpg"],
      drawing: "assets/images/robot-drawing.jpg",
      results: ["[Current status / next milestone]", "[What you learned so far]"],
      links: { grabcad: "", github: "", video: "" }
    },
    {
      id: "formula-student-study",
      title: "Formula Student design study",
      category: "Vehicles",
      status: "In progress",
      year: "[20XX]",
      cover: "assets/images/fs-cover.jpg",
      summary: "Self-learning study of Formula Bharat / FSAE car design: chassis, suspension geometry and CAD.",
      specs: { Focus: "[Chassis / Suspension / Steering]", Rulebook: "[Formula Bharat 20XX]", Software: "SolidWorks", Duration: "[Ongoing]", Team: "Solo", Role: "Designer" },
      problem: "[What you set out to learn or design and why.]",
      role: "[Research, rulebook study, CAD of a space-frame / upright / wishbone…]",
      tools: ["SolidWorks", "Weldments", "Research"],
      process: [
        { step: "Sketch", text: "[Rulebook constraints, reference cars, hand sketches]" },
        { step: "CAD",    text: "[3D sketch / weldments frame, components]" },
        { step: "Analyse",text: "[Basic FEA or hand calculations]" },
        { step: "Review", text: "[What you'd change, feedback]" }
      ],
      gallery: ["assets/images/fs-1.jpg", "assets/images/fs-2.jpg", "assets/images/fs-3.jpg"],
      drawing: "assets/images/fs-drawing.jpg",
      results: ["[Key takeaway]", "[Next step]"],
      links: { grabcad: "", github: "", video: "" }
    },
    {
      id: "solidworks-gallery",
      title: "SolidWorks CAD gallery",
      category: "CAD",
      status: "Completed",
      year: "[20XX]",
      cover: "assets/images/cad-cover.jpg",
      summary: "A collection of parts and assemblies modelled in SolidWorks: gears, couplings, mechanisms and more.",
      specs: { Parts: "[e.g. 12 parts]", Assemblies: "[e.g. 3]", Software: "SolidWorks", Drawings: "[Yes]", Team: "Solo", Role: "Designer" },
      problem: "[Practice goal: e.g. master sketch relations, features, assemblies and drawings.]",
      role: "Modelled every part, assembly and drawing myself.",
      tools: ["SolidWorks", "Drawings", "Rendering"],
      process: [
        { step: "Sketch", text: "[Reference images / drawings]" },
        { step: "CAD",    text: "[Features used: extrude, revolve, sweep, loft, patterns]" },
        { step: "Assemble", text: "[Mates, motion study]" },
        { step: "Render", text: "[PhotoView 360 / Visualize renders]" }
      ],
      gallery: ["assets/images/cad-1.jpg", "assets/images/cad-2.jpg", "assets/images/cad-3.jpg", "assets/images/cad-4.jpg"],
      drawing: "assets/images/cad-drawing.jpg",
      results: ["[Number of models]", "[Most challenging part and why]"],
      links: { grabcad: "", github: "", video: "" }
    }
  ]
};
