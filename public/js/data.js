(function (root) {
  const INFO = {
    'model-exhibo': { team: '5', fee: 200, feeNote: 'per team', first: 'Certificate + memento + ₹4,000', second: 'Certificate + memento + ₹2,500', coords: [{ name: 'Md. Arshad', phone: '9381474790' }, { name: 'Md. Samiya', phone: '9951783074' }] },
    'master-builder': { team: '2', fee: 150, feeNote: 'per team', first: 'Certificate + medal + ₹1,000', second: 'Certificate + medal + ₹500', coords: [{ name: 'S. Rishi Adarsh', phone: '6304049818' }, { name: 'P. Bhumika', phone: '8143285502' }] },
    'autocad': { team: '1', fee: 100, feeNote: '', first: 'Certificate + memento', second: '', coords: [{ name: 'K. Uttej', phone: '8340821141' }, { name: 'I. Mercy', phone: '8712381004' }] },
    'geo-mensura': { team: '2', fee: 150, feeNote: '', first: 'Certificate + medal + ₹1,000', second: 'Certificate + medal + ₹500', coords: [{ name: 'P. Ganesh', phone: '9515697039' }, { name: 'S. Sritha', phone: '9121791767' }] },
    'presentations': { team: '1', fee: 100, feeNote: '', first: 'Certificate + memento', second: 'Certificate + memento', coords: [{ name: 'K. Hemanth', phone: '7674955920' }, { name: 'B. Praneetha', phone: '8328131139' }] },
    'poster-presentation': { team: '2', fee: 100, feeNote: '', first: 'Certificate + memento', second: 'Certificate + memento', coords: [{ name: 'M.V.V.S. Goutham', phone: '9989322599' }, { name: 'T. Deepthi', phone: '8309692402' }] },
    'elevate': { team: '1', fee: 100, feeNote: '', first: 'Certificate + memento', second: 'To be announced', coords: [{ name: 'M. Sankalp Chowdary', phone: '7382977389' }, { name: 'Y. Niharika', phone: '8019128836' }] },
    'lab-tour': { team: '1', fee: 100, feeNote: '', first: 'Certificate + lab manual', second: '', coords: [{ name: 'M. Ajay Raju', phone: '7702874667' }, { name: 'M. Gayatri', phone: '9110536189' }] },
    'cultivo': { team: 'TBA', fee: 0 }
  };
  const WS_FEE = { 'elements-of-engineering': 0, 'beyond-concrete-and-steel': 0 };
  const common = ['Carry your Soudha ID card and a college ID card.', 'Report to the venue 15 minutes before the slot.', 'Detailed rules are announced by the student co-ordinators before the event.'];
  const ev = (id, cat, name, icon, tag, desc) => Object.assign({ id, cat, name, icon, tag, desc, rounds: 'TBA', when: '22–23 Dec 2026 · slot to be announced', venue: 'JNTUK Campus, Kakinada', prizes: '', feeNote: '', coords: null, instructions: common }, INFO[id]);
  const DATA = {
    fees: { base: 100, stay: 200, food: { 1: 250, 2: 450 } },
    days: ['22 Dec', '23 Dec'],
    help: { name: 'Sisirsh', phone: '7702721192', display: '+91 7702 721 192' },
    contacts: [
      { name: 'Nara Venkata Sudheer', phone: '9951535101' },
      { name: 'Merugupalla Ajay Raju', phone: '7702874667' },
      { name: 'Rachakulla Chandrika', phone: '6281664812' },
      { name: 'Nelapudi Giri Nandhini', phone: '8919551896' },
      { name: 'Shaik Mahaboob Sharif', phone: '8019924388' },
      { name: 'Kondepudi Sion Rani', phone: '9000770510' }
    ],
    events: [
      ev('elevate', 'technical', 'Elevate', 'fa-arrow-trend-up', 'Rise above, innovate beyond!', 'Pitch ideas and innovations that take civil engineering a level higher.'),
      ev('geo-mensura', 'technical', 'Geo Mensura', 'fa-map-location-dot', 'Mapping precision, shaping the world!', 'A surveying challenge scored on accuracy and speed in the field.'),
      ev('autocad', 'technical', 'AutoCAD', 'fa-drafting-compass', 'Design the future, one line at a time!', 'Draft civil drawings against a timed brief and a surprise round.'),
      ev('presentations', 'technical', 'Presentations', 'fa-person-chalkboard', 'Present. Persuade. Prevail!', 'Present your technical topic before a panel of faculty and experts.'),
      ev('model-exhibo', 'technical', 'Model Exhibo', 'fa-building', 'Where creativity meets engineering brilliance!', 'Exhibit a working model or prototype and defend it in front of the jury.'),
      ev('lab-tour', 'technical', 'Lab Tour', 'fa-flask', 'Unlock the wonders of Civil Engineering!', 'Walk through the department labs and see the equipment behind the theory.'),
      ev('poster-presentation', 'technical', 'Poster Presentation', 'fa-chart-simple', 'Visualize ideas, inspire minds!', 'Show your research and ideas in a single, well-designed poster.'),
      ev('master-builder', 'technical', 'Master Builder', 'fa-helmet-safety', 'Crafting concepts into reality!', 'Build the strongest structure from limited materials, then test it.'),
      ev('cultivo', 'nonTechnical', 'Cultivo & More', 'fa-masks-theater', 'Step onto the stage and express yourself!', 'The cultural side of Soudha: performances, games and a lot more.')
    ],
    workshops: [
      { id: 'elements-of-engineering', cat: 'workshop', name: 'Elements of Engineering', icon: 'fa-gears', tag: 'THE MAKING OF AN ENGINEER', desc: 'Focuses on developing engineering knowledge, practical skills, creativity, ethics and problem-solving abilities. It highlights the role of engineers in innovation, social responsibility and sustainable development.', team: 'Individual', rounds: '1 session', fee: WS_FEE['elements-of-engineering'], feeNote: '', when: '22–23 Dec 2026 · slot to be announced', venue: 'JNTUK Campus, Kakinada', first: 'Participation certificate', second: '', coords: null, instructions: ['Carry your Soudha ID card and a college ID card.', 'Be seated 15 minutes before the session starts.', 'Bring a notebook for the session.'],
        speakers: [{ name: 'Dr. KVSG Murali Krishna', role: 'Professor of Civil Engineering & Former Vice Chancellor (i/c), JNTUK Kakinada', topic: 'Elements of Engineering: The making of an Engineer', summary: 'Engineering knowledge, practical skills, creativity, ethics and problem-solving, and the role of engineers in innovation, social responsibility and sustainable development.', img: 'assets/speakers/murali-krishna.jpg' }] },
      { id: 'beyond-concrete-and-steel', cat: 'workshop', name: 'Beyond Concrete and Steel', icon: 'fa-satellite', tag: 'DATA · SATELLITES · AI', desc: 'Data, Satellites and AI: The New Frontiers of Civil Engineering. Two expert talks on catastrophe modelling and on sensing soil moisture from space.', team: 'Individual', rounds: '2 talks', fee: WS_FEE['beyond-concrete-and-steel'], feeNote: '', when: '22–23 Dec 2026 · slot to be announced', venue: 'JNTUK Campus, Kakinada', first: 'Participation certificate', second: '', coords: null, instructions: ['Carry your Soudha ID card and a college ID card.', 'Be seated 15 minutes before the session starts.', 'Bring a notebook for the session.'],
        speakers: [
          { name: 'Dr. Ila Chawla', role: 'Assistant Manager, Property Research, Gallagher Re, Mumbai', topic: '1. Mitigating Risk through Catastrophe Modelling: An Industry Perspective', summary: 'Understanding extreme natural hazards through advanced risk assessment, predictive modelling and engineering solutions to build safer, disaster-resilient communities.', img: 'assets/speakers/ila-chawla.jpg' },
          { name: 'Dr. Karthikeyan Lanka', role: 'Associate Professor, IIT Bombay (CSRE and Centre for Climate Studies)', topic: '2. Sensing Soil Moisture from Space and Forecasting Droughts with AI', summary: 'Exploring satellite remote sensing and artificial intelligence to monitor soil moisture, forecast droughts and develop sustainable water resource management strategies.', img: 'assets/speakers/karthikeyan-lanka.jpg' }] }
    ]
  };
  DATA.events.forEach(e => { e.img = 'assets/events/' + e.id.slice(0, 2) + '.jpg'; });
  DATA.workshops.forEach(e => { e.img = 'assets/workshops/' + e.id.slice(0, 2) + '.jpg'; });
  DATA.events.filter(e => e.feeNote).forEach(e => { e.instructions = ['The entry fee is for the whole team. One member selects this event and pays it.'].concat(e.instructions); });
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.SOUDHA = DATA;
})(this);
