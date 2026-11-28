/* Placement Weeks: pure game engine (no DOM). Works in browser (global Engine) and Node (module.exports). */
(function (root) {
  'use strict';

  const VARS = ['i', 'r', 'k', 't', 'v'];
  const LABEL = { i: 'Interest', r: 'Rapport', k: 'Knowledge', t: 'Thinking', v: 'Relevance' };
  const HIDDEN = ['k', 't', 'v'];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const r1 = (x) => Math.round(x * 10) / 10;

  function rnd(S) {
    S.seed = (Math.imul(S.seed, 1664525) + 1013904223) >>> 0;
    return S.seed / 4294967296;
  }

  const TOTAL_BLOCKS = 14, LESSON_BLOCKS = 2, ADMIN_BLOCKS = 2, MAX_OVERTIME = 4;

  const WEEKS = [
    { n: 1, title: 'Before 1492', sub: 'Spain and the Atlantic world', type: 'Narrative background',
      openings: { question: '“Here is a world map from 1490. What is missing, and what do the sailors think is out there?”', story: 'Start with a Genoese sailor in Lisbon, collecting pilots’ stories about winds and islands in the Atlantic.', straight: 'State the aim: by the end you can describe Spain, Portugal and the Atlantic world in 1490.' },
      brief: 'Your first lesson. The class knows next to nothing. Goal: build a shared picture of Spain, Portugal and the Atlantic world before Columbus, so everyone can describe it by the end.' },
    { n: 2, title: 'Why sail west?', sub: 'Causes of the voyages', type: 'Causal analysis',
      openings: { question: '“Spain has just finished a long war and is short of money. Why back a stranger’s risky plan?”', story: 'Start with Columbus waiting years at court, until a royal adviser changes Queen Isabella’s mind.', straight: 'State the aim: explain the motives, then sort them into God, gold and glory.' },
      brief: 'Today students need to explain why Spain backed Columbus. Causation is where historical thinking begins to matter.' },
    { n: 3, title: 'Voyages and encounters', sub: 'What happened after landfall', type: 'Narrative of events',
      openings: { question: '“You are on the beach in October 1492. What do you see, and who is telling us this?”', story: 'Start from the first landfall, told through the ship’s log, and ask what the people on the shore might have seen.', straight: 'State the aim: trace the voyages and follow the plants, animals and diseases that crossed.' },
      brief: 'A story-rich lesson on the voyages, first encounters and the movement of plants, animals and diseases.' },
    { n: 4, title: 'Winners and losers', sub: 'Consequences of the Columbian Exchange', type: 'Evaluation and contested values',
      openings: { question: '“Who gained from the Columbian Exchange, and who paid for it?”', story: 'Place a sugar plantation worker, an Andean potato farmer and a Spanish silver merchant side by side.', straight: 'State the aim: weigh gains and losses, then justify your own judgement.' },
      brief: 'The hardest lesson: students weigh who gained, who lost, and how we judge. The answers are contested, so the class needs evidence and a safe space to disagree.' }
  ];

  const ASSETS = {
    base:       { name: 'Read the textbook and teacher guide', cost: 1,   blurb: 'Solid, safe grounding in the content.' },
    depth:      { name: 'Read academic articles', cost: 3,   blurb: 'Deep content knowledge. Slow, but it grows your own skill.', skill: 0.6 },
    sources:    { name: 'Build a source pack', cost: 2,   blurb: 'Unlocks source enquiry and source questions at full strength.' },
    guide:      { name: 'Study guides and likely misconceptions', cost: 1, blurb: 'Helps you anticipate where students will stumble.' },
    slides_pub: { name: 'Use the publisher’s ready-made slides', cost: 0.5, blurb: 'Almost no effort. Fit to your class is low.' },
    slides_web: { name: 'Collect slides from the web', cost: 1.5, blurb: 'Lots of material, mixed quality. Can stand in for sources, weakly.' },
    design:     { name: 'Design your own drama, debate and discussion activities', cost: 2,   blurb: 'Best fit for this class. Comes with roles, tasks and a backup plan.' }
  };
  const CONTENT_ASSETS = ['base', 'depth', 'slides_pub', 'slides_web', 'design'];

  const NOTES = {
    retrieval: 'Retrieval practice (Roediger and Karpicke, 2006): recalling information strengthens memory more than re-reading. But low-stakes recall mostly shows facts, not understanding.',
    cogload: 'Cognitive load: novices cope better with a clear roadmap and one idea at a time. Long stretches of the same input lose the quieter students.',
    situational: 'Situational interest (Hidi and Renninger) can be triggered fast by games and puzzles, but it fades unless it links to content and personal meaning. Public rankings can also discourage weaker students.',
    scaffolding: 'Scaffolding (Wood, Bruner and Ross, 1976): tasks above students’ current level need structure and support, or they stall.',
    sourcing: 'Historical thinking (for example Wineburg): sourcing, corroborating and contextualising evidence can be taught, but it needs good materials, preparation and teacher modelling.',
    feedback: 'Feedback (Hattie and Timperley, 2007): comments on how to improve are more useful than grades or model answers alone. But detailed comments cost teacher time.',
    discussion: 'Dialogic talk needs content to talk about. Discussion before students know anything tends to circle.',
    roleplay: 'Role play can build empathy and perspective-taking, but without evidence it can fix invented “facts” and embarrass shy students.',
    debate: 'Classroom debate trains argument and perspective-taking, but it needs evidence behind it or it turns into opinions on repeat. Quiet students get sidelined easily.',
    participation: 'Structured group roles reduce free-riding and help quieter students take part. Open discussion favours the confident few.',
    media: 'Film and documentary are interpretations. Without a viewing task or critical framing, students absorb both the story and its bias.',
    slides: 'Reading ready-made slides aloud rarely fits your class. Adapting resources to your students matters more than the amount of material.',
    workload: 'Workload and wellbeing: sustained overtime lowers teaching quality and is a main reason teachers leave early in their careers.',
    safeguarding: 'Safeguarding: every adult in school must pass welfare concerns on promptly through the designated process. It is never optional and never yours to investigate.',
    assessment: 'Formative assessment gives you information to adapt your teaching, but the task decides what you can see. Recall tasks show knowledge, reasoning tasks show thinking, and confident students can make a whole class look better than it is.',
    homework: 'Homework type shapes what students think history is. Repeated recall homework can narrow their view of the subject.',
    project: 'Authentic tasks connect history to the present, but widen differences in home resources. Scaffold them and make criteria clear.',
    novelty: 'Using the same activity again and again reduces its novelty effect. Spikes of enjoyment fade quickly; lasting interest needs meaningful, varied engagement.',
    depth: 'Subject knowledge: wide reading lets you explain causes, answer follow-up questions and tie parts of a lesson together.',
    unprepared: 'Preparation: even a basic plan changes how a lesson feels. Students quickly sense when the teacher is improvising on thin knowledge.',
    behaviour: 'Behaviour: low-level disruption left alone tends to spread; a calm private conversation usually repairs more than a referral.',
    parent: 'Communication with parents: prompt, polite replies and mentor support protect relationships, and no placement teacher is expected to handle complaints alone.',
    tech: 'Contingency planning: technology fails. A backup activity that needs no screen is a basic professional habit.',
    creative: 'Novelty without content: a lesson made only of clever activities can transform learning or flop. Without secure subject knowledge to anchor it, the outcome depends on luck. Content knowledge is what turns a creative idea into learning.',
    roadmap: 'Cognitive load again: stating the aim and structure early helps novices and students who struggle, but can feel flat for confident, active students.'
  };

  /* ---------- line helper ---------- */
  function L(text, d, tone, note, extra) {
    return { text: text, d: d || {}, tone: tone || 'info', note: note || null, extra: extra || null };
  }

  /* ---------- options ---------- */
  const O = {};
  function def(o) { o.topic = o.topic || [1, 1, 1, 1]; o.energy = o.energy || 0; o.prep = o.prep || 0; o.mark = o.mark || 0; O[o.id] = o; }

  // Openings
  def({ id: 'question', cat: 'opening', name: 'An intriguing question', blurb: '“How many of today’s dinner ingredients came from the Americas?”',
    d: { i: 2, t: 1, v: 1 }, prep: 0.5,
    fx(c) {
      const o = [];
      if (c.has('depth') || c.has('design')) o.push(L('You return to the opening question at the end, and students see the lesson hang together.', { t: 1 }, 'good', 'depth'));
      if (c.w === 4) o.push(L('An open question suits a contested topic.', { t: 1 }, 'good'));
      if (c.skill < 3 && !c.has('guide') && !c.has('design')) o.push(L('The question is hard to answer cold. The opening drifts and eats into the lesson.', { r: -1 }, 'bad', 'scaffolding', { halfSlot: true }));
      return o;
    } });
  def({ id: 'story', cat: 'opening', name: 'A case or story', blurb: 'Start with a sailor, a queen’s adviser or an Indigenous witness.',
    d: { i: 2, r: 1, k: 1 }, prep: 1,
    fx(c) {
      const o = [];
      if (c.has('sources')) o.push(L('You build the story from a real source, which becomes the first text in your enquiry.', {}, 'good', 'sourcing', { sourceBonus: true }));
      else if (c.has('slides_web') && !c.has('depth')) o.push(L('A detail taken from a website is wrong, and a student says so.', { r: -1 }, 'bad', 'slides'));
      const consolidates = c.plan.slots.some(function (s) { return s === 'lecture' || s === 'discussion'; });
      if (!consolidates) o.push(L('Students remember the story but cannot say how it fits together.', { k: -1 }, 'bad', 'cogload'));
      return o;
    } });
  def({ id: 'straight', cat: 'opening', name: 'Straight to the point', blurb: 'State the aims and outline, then begin.',
    d: { i: -1, k: 2, t: 1 }, prep: 0,
    fx(c) {
      const o = [];
      if (c.plan.slots[0] === 'lecture') o.push(L('The roadmap makes the lecture easier to follow.', { k: 1 }, 'good', 'roadmap'));
      if (c.comp.weak > 0.33) o.push(L('Students who struggle like knowing exactly what is coming.', { k: 1 }, 'good', 'roadmap'));
      if (c.comp.active > 0.4) o.push(L('The livelier students find it flat.', { i: -1 }, 'bad', 'roadmap'));
      if ((c.S.usage.straight || []).length >= 2) o.push(L('Three flat openings in a row. Interest is slipping.', { i: -1 }, 'bad', 'novelty'));
      return o;
    } });

  // Classroom activities
  def({ id: 'lecture', cat: 'slot', name: 'Teacher input', blurb: 'Explain it clearly and in order.',
    d: { i: -1, k: 3 }, energy: 0.5, topic: [1, 0.9, 1, 0.8],
    fx(c) {
      const o = [];
      if (c.has('slides_pub') && !c.has('base') && !c.has('design') && !c.has('depth')) o.push(L('You mostly read the publisher’s slides aloud. Students can tell.', { k: -1, r: -1 }, 'bad', 'slides'));
      if (c.uses >= 1) o.push(L('A second block of teacher talk. The quieter students drift.', { i: -1 }, 'bad', 'cogload'));
      if (c.has('depth')) o.push(L('Your wider reading lets you explain causes and handle side-questions.', { t: 1, r: 1 }, 'good', 'depth'));
      return o;
    } });
  def({ id: 'kahoot', cat: 'slot', name: 'Kahoot quiz', blurb: 'Fast, loud, competitive. Also a rough read on what they remember.',
    d: { i: 2, r: 1, k: 1 }, prep: 0.5, topic: [1, 0.8, 1, 0.7], tech: true, reveals: [{ v: 'k', noise: 1 }], assess: true,
    fx(c) {
      const o = [];
      if (c.prevId === 'lecture') o.push(L('Quizzing straight after the input makes the facts stick.', { k: 1 }, 'good', 'retrieval'));
      if (c.has('guide')) o.push(L('Your questions target real misconceptions, so students must think.', { t: 1 }, 'good', 'retrieval'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('The public leaderboard discourages weaker students.', { r: -1 }, 'bad', 'situational'));
      if (c.size >= 28) o.push(L('A big room loves the buzz of a shared quiz.', { i: 1 }, 'good', 'situational'));
      if (c.techHit) o.push(L('The Wi-Fi flickers and the quiz stutters.', {}, 'bad', 'tech'));
      return o;
    } });
  def({ id: 'video', cat: 'slot', name: 'Film clip', blurb: 'A documentary or animation extract.',
    d: { i: 1, r: 1, k: 1, v: 1 }, prep: 0.5, topic: [1, 1, 1.2, 0.9], tech: true,
    fx(c) {
      const o = [];
      if (c.has('design') || c.has('guide')) o.push(L('A viewing task keeps students watching with a purpose.', { k: 1 }, 'good', 'media'));
      else o.push(L('No viewing task. Students watch, enjoy and forget.', { k: -1 }, 'bad', 'media'));
      if (c.w >= 3 && !c.has('depth') && !c.has('sources')) o.push(L('The film’s one-sided story goes unchallenged and sticks.', { t: -1 }, 'bad', 'media'));
      if (c.has('depth')) o.push(L('You pause the clip and ask whose story this is.', { t: 1 }, 'good', 'media'));
      if (c.techHit) o.push(L('The clip buffers and attention drifts.', {}, 'bad', 'tech'));
      return o;
    } });
  def({ id: 'discussion', cat: 'slot', name: 'Group discussion', blurb: 'Small groups with a question to argue over.',
    d: { i: 1, r: 1, t: 2, v: 1 }, prep: 1, energy: 1, topic: [0.8, 1.2, 0.9, 1.3],
    requires(a) { return a.has('design'); }, needShort: 'needs design', needLabel: 'Needs activity design in prep',
    fx(c) {
      const o = [];
      const scaffolded = c.prev.some(function (x) { return x === 'lecture' || x === 'sources' || x === 'video'; }) || c.openingId === 'story';
      if (scaffolded) o.push(L('Earlier input gives students something to argue with.', { t: 1 }, 'good', 'discussion'));
      else if (c.W.k < 4) o.push(L('Students have too little to talk about. The discussion circles.', { t: -1 }, 'bad', 'discussion'));
      if (c.has('design')) o.push(L('Roles in each group draw in the quieter students.', { r: 1 }, 'good', 'participation'));
      else if (c.comp.quiet > 0.33) o.push(L('The same few voices dominate.', { r: -1 }, 'bad', 'participation'));
      if (c.size >= 28 && !c.has('design')) o.push(L('Groups of six or seven hide students. Some barely speak.', { r: -1 }, 'bad', 'participation'));
      if (c.size <= 15) o.push(L('In a small class every student has to speak, and ideas build quickly.', { t: 1 }, 'good', 'discussion'));
      return o;
    } });
  def({ id: 'sources', cat: 'slot', name: 'Source enquiry', blurb: 'Students interrogate original evidence.',
    d: { k: 1, t: 3, v: 1 }, energy: 1, topic: [0.8, 1.2, 1, 1.1],
    requires(a) { return a.has('sources') || a.has('slides_web'); }, needShort: 'needs sources', needLabel: 'Needs a source pack (or web slides) in prep',
    mult(c) { return (!c.has('sources') && c.has('slides_web')) ? 0.5 : 1; },
    fx(c) {
      const o = [];
      const webOnly = !c.has('sources') && c.has('slides_web');
      if (webOnly) o.push(L('The extracts come from the web: mixed quality, thin on provenance.', {}, 'bad', 'sourcing'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('The texts are too hard for some students, who disengage.', { i: -1, r: -1 }, 'bad', 'scaffolding'));
      const scaffold = c.prev.some(function (x) { return x === 'lecture' || x === 'video'; }) || c.openingId === 'story';
      if (!scaffold) o.push(L('Students meet the material cold and skim it.', { t: -1 }, 'bad', 'sourcing'));
      if (c.has('depth')) o.push(L('You model asking who wrote it, why, and for whom.', { t: 1 }, 'good', 'sourcing'));
      if (c.flags.sourceBonus) o.push(L('The opening story’s source anchors the enquiry.', { t: 1 }, 'good', 'sourcing'));
      return o;
    } });
  def({ id: 'roleplay', cat: 'slot', name: 'Role play', blurb: 'Crown, sailors, Indigenous leaders: everyone plays a part.',
    d: { i: 2, r: 1, t: 1, v: 1 }, prep: 2, energy: 2, topic: [0.5, 0.8, 1, 1.5],
    requires(a) { return a.has('design'); }, needShort: 'needs design', needLabel: 'Needs activity design in prep',
    fx(c) {
      const o = [];
      if (c.has('sources')) o.push(L('Lines grounded in sources keep the role play honest.', { t: 1 }, 'good', 'roleplay'));
      else if (c.skill < 4 && !c.has('design')) o.push(L('Invented details turn into “facts”.', { k: -1 }, 'bad', 'roleplay'));
      if (c.comp.quiet > 0.33 && !c.has('design')) o.push(L('Some students are pushed on stage and shrink.', { r: -1 }, 'bad', 'participation'));
      if (c.w === 4) o.push(L('Weighing the Crown, the sailors and Indigenous peoples brings the present into the room.', { v: 2 }, 'good', 'roleplay'));
      if (c.w === 1) o.push(L('A role play on a background topic feels forced.', {}, 'bad', 'roleplay'));
      if (c.size >= 28 && !c.has('design')) o.push(L('With thirty students the noise climbs and control slips.', { r: -1 }, 'bad', 'roleplay'));
      if (c.size <= 15) o.push(L('A small cast means everyone gets a part.', { r: 1 }, 'good', 'participation'));
      return o;
    } });

  def({ id: 'debate', cat: 'slot', name: 'Debate', blurb: 'Two sides, one motion. Bring receipts (evidence).',
    d: { i: 1, r: 0.5, t: 2.5, v: 1 }, prep: 2, energy: 2, topic: [0.4, 1, 0.9, 1.5],
    requires(a) { return a.has('design'); }, needShort: 'needs design', needLabel: 'Needs activity design in prep',
    fx(c) {
      const o = [];
      if (c.has('sources')) o.push(L('Every argument comes with receipts from the source pack. Proper reasoning.', { t: 1 }, 'good', 'debate'));
      else if (c.skill < 4) o.push(L('Both sides shout opinions with zero evidence. It stops being a debate and becomes an argument.', { t: -1 }, 'bad', 'debate'));
      if (c.comp.quiet > 0.33) o.push(L('The quiet students cannot get a word in. A handful of voices run the whole thing.', { r: -1 }, 'bad', 'participation'));
      if (c.w === 4) o.push(L('Weighing gains against losses is exactly what this lesson is about.', { v: 1, t: 1 }, 'good', 'debate'));
      if (c.w === 1) o.push(L('A debate in the background lesson feels forced.', {}, 'bad', 'debate'));
      if (c.size >= 28) o.push(L('Thirty students all debating at once. Chaos.', { r: -1 }, 'bad', 'debate'));
      if (c.size <= 15) o.push(L('In a small class, everyone has to pick a side.', { t: 1 }, 'good', 'debate'));
      return o;
    } });

  // In-lesson assessment
  def({ id: 'quiz', cat: 'slot', name: 'Mini quiz', blurb: 'Ten questions on paper. Shows what students actually know.',
    d: { i: -1, k: 2 }, mark: 0.2, reveals: [{ v: 'k', noise: 0 }], assess: true,
    fx(c) {
      const o = [];
      if (c.prevId === 'lecture' || c.prevId === 'video') o.push(L('Retrieval right after teaching strengthens memory.', { k: 1 }, 'good', 'retrieval'));
      if (c.comp.weak > 0.35) o.push(L('Low scores sting for students who struggle.', { i: -1 }, 'bad', 'assessment'));
      o.push(L('You now see exactly what the class remembers. It tells you little about their thinking.', {}, 'info', 'assessment'));
      return o;
    } });

  // Homework
  def({ id: 'recall', cat: 'homework', name: 'Learn and recall', blurb: 'Fill-in, key terms and dates.',
    d: { i: -1, k: 2 }, mark: 0.5, reveals: [{ v: 'k', noise: 1.5 }],
    fx(c) {
      const o = [];
      if (c.comp.weak > 0.35) o.push(L('Students who struggle gain most from clear recall tasks.', { k: 1 }, 'good', 'homework'));
      if (c.lessonUsed('quiz')) o.push(L('Practising before a quiz lifts the scores.', { k: 1 }, 'good', 'retrieval'));
      if ((c.S.usage.recall || []).length >= 2) o.push(L('History is becoming “just learning stuff” for them.', { i: -1 }, 'bad', 'homework'));
      return o;
    } });
  def({ id: 'sourceq', cat: 'homework', name: 'Source questions', blurb: 'Analyse one extract at home.',
    d: { k: 1, t: 2 }, mark: 1, reveals: [{ v: 't', noise: 1.5 }], feedbackCost: 1,
    requires(a) { return a.has('sources') || a.has('slides_web'); }, needShort: 'needs sources', needLabel: 'Needs a source pack (or web slides) in prep',
    fx(c) {
      const o = [];
      if (c.lessonUsed('sources')) o.push(L('You practised this in class, so it transfers.', { t: 1 }, 'good', 'sourcing'));
      if (c.feedback === 'comments') o.push(L('Your written comments make students feel seen.', { r: 1 }, 'good', 'feedback'));
      else o.push(L('Model answers only: students learn the formula, not the thinking.', { t: -1 }, 'bad', 'feedback'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('Some students cannot start and feel defeated.', { r: -1 }, 'bad', 'scaffolding'));
      return o;
    } });
  def({ id: 'essay', cat: 'homework', name: 'Short essay (practice)', blurb: 'An argument with evidence. For practice and feedback, not marks.',
    d: { i: -1, k: 1, t: 2, v: 1 }, mark: 2, reveals: [{ v: 't', noise: 1.5 }, { v: 'v', noise: 1.5 }], feedbackCost: 1,
    fx(c) {
      const o = [];
      if (c.feedback === 'comments') o.push(L('Individual comments show students how to improve.', { t: 1, r: 1 }, 'good', 'feedback'));
      else o.push(L('Score only: students learn little about how to improve.', { t: -1 }, 'bad', 'feedback'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('Weaker students cannot get words on the page and lose confidence.', { r: -1 }, 'bad', 'scaffolding'));
      return o;
    } });
  def({ id: 'project', cat: 'homework', name: 'Mini project', blurb: 'Trace where one food on your plate really came from.',
    d: { i: 1, r: 1, t: 1, v: 2 }, prep: 1, mark: 2, reveals: [{ v: 'v', noise: 0.5 }],
    fx(c) {
      const o = [];
      if (c.openingId === 'question') o.push(L('It links neatly to the opening question.', { v: 1 }, 'good', 'project'));
      if (c.comp.weak > 0.35 && !c.has('design')) o.push(L('Home resources differ widely, and some students cannot do it.', { r: -1 }, 'bad', 'project'));
      o.push(L('Students will present next lesson.', {}, 'info', 'project', { rapportBonus: 1 }));
      return o;
    } });

  // Post assessment
  def({ id: 'essay_test', cat: 'post', name: 'Graded essay', blurb: 'A marked piece of extended writing.',
    d: { i: -1, r: -1, k: 1, t: 1 }, mark: 2, reveals: [{ v: 't', noise: 0 }], assess: true,
    fx(c) {
      const o = [];
      if (c.has('guide') || c.has('design')) o.push(L('You published the mark scheme first, so it feels fair.', { r: 1, t: 1 }, 'good', 'assessment'));
      else if (c.comp.weak > 0.35) o.push(L('Weaker students score low and their confidence takes a knock.', { i: -1, r: -1 }, 'bad', 'assessment'));
      o.push(L('You can now see how students really reason.', {}, 'info', 'assessment'));
      return o;
    } });

  def({ id: 'exam', cat: 'post', name: 'Written test', blurb: 'A paper covering the whole unit.',
    d: { i: -1, r: -1, k: 2, t: 0.5 }, mark: 2, reveals: [{ v: 'k', noise: 0 }, { v: 't', noise: 1 }], assess: true,
    fx(c) {
      const o = [];
      if (c.has('guide')) o.push(L('You built the paper from your study guides. Full coverage, fair difficulty.', { k: 1 }, 'good', 'assessment'));
      if (c.comp.weak > 0.35) o.push(L('Students who struggle score low and their confidence takes a hit.', { i: -1, r: -1 }, 'bad', 'assessment'));
      o.push(L('The paper shows what they know. It barely shows how they think.', {}, 'info', 'assessment'));
      return o;
    } });

  const SLOT_IDS = Object.keys(O).filter(function (k) { return O[k].cat === 'slot'; });

  /* ---------- events ---------- */
  const EV = {
    welfare: { id: 'welfare', title: 'A worrying remark', tag: 'Plot twist',
      text: 'After class a student says something that worries you about their welfare at home. Your school’s policy is clear: tell the Designated Safeguarding Lead today.',
      options: [{ id: 'report', label: 'Report to the Designated Safeguarding Lead today', blocks: 1.5, energy: -1, passion: -0.3,
        result: 'You pass on exactly what you heard and when. The DSL takes it from here. It is not yours to investigate.', note: 'safeguarding' }],
      mandatory: true },
    behaviour: { id: 'behaviour', title: 'A student keeps disrupting', tag: 'Plot twist',
      text: 'One student has been calling out and distracting others for two lessons. How do you respond?',
      options: [
        { id: 'restorative', label: 'Talk to the student privately after class', blocks: 1, energy: -0.5, d: { r: 1 }, result: 'The student is calmer next lesson and a little warmer towards you.', note: 'behaviour' },
        { id: 'refer', label: 'Refer to the head of year', blocks: 0.5, d: { r: -0.5 }, result: 'It works, but students see you passing the buck.', note: 'behaviour' },
        { id: 'ignore', label: 'Hope it settles by itself', blocks: 0, passion: -0.5, d: { i: -1 }, result: 'It does not. The disruption spreads and the mood dips.', note: 'behaviour' }] },
    parent: { id: 'parent', title: 'An email from a parent', tag: 'Plot twist',
      text: 'A parent writes: “Is this much homework really necessary?” The tone is sharp.',
      options: [
        { id: 'reply', label: 'Reply carefully yourself', blocks: 1, passion: -0.3, d: { r: 0.5 }, result: 'A polite, specific reply calms things down.', note: 'parent' },
        { id: 'mentor', label: 'Ask your mentor to help with the wording', blocks: 0.5, skill: 0.2, result: 'Your mentor explains school policy and sharpens your reply.', note: 'parent' },
        { id: 'ignore', label: 'Leave it for now', blocks: 0, passion: -0.5, d: { r: -1 }, result: 'The parent escalates to the head of year. Trust takes a dent.', note: 'parent' }] },
    cover: { id: 'cover', title: 'Can you cover a lesson?', tag: 'Plot twist',
      text: 'A colleague is ill and the department needs cover for a free period.',
      options: [
        { id: 'accept', label: 'Say yes', blocks: 2, passion: -0.3, skill: 0.4, result: 'You gain classroom experience and goodwill, at a cost to your week.', note: 'workload' },
        { id: 'decline', label: 'Politely decline', blocks: 0, passion: 0.2, result: 'Your mentor understands. You protect your time.', note: 'workload' }] },
    tech: { id: 'tech', title: 'The IT is unreliable', tag: 'Plot twist',
      text: 'The projector and Wi-Fi are unreliable this week. Anything that depends on screens may stutter unless you have your own materials.',
      options: [{ id: 'ok', label: 'Understood', blocks: 0, result: 'You note it and plan accordingly.', note: 'tech' }], flag: 'tech' },
    observation: { id: 'observation', title: 'Your mentor will observe', tag: 'Plot twist',
      text: 'Your mentor will watch this lesson and give feedback. A good lesson lifts your spirits. A poor one weighs on you.',
      options: [{ id: 'ok', label: 'Understood', blocks: 0, result: 'You will be observed this week.', note: null }], flag: 'observed' }
  };

  /* ---------- classes ---------- */
  const CLASSES = {
    quiet: { id: 'quiet', name: 'Quiet', comp: { weak: 0.17, quiet: 0.5, active: 0.33 }, start: { i: 4.5, r: 4.5, k: 1.5, t: 1.5, v: 1 },
      blurb: 'Polite, watchful, allergic to volunteering.' },
    lively: { id: 'lively', name: 'Lively', comp: { weak: 0.3, quiet: 0.12, active: 0.58 }, start: { i: 6, r: 3.5, k: 1, t: 1, v: 1 },
      blurb: 'Loud, quick and easily led. Tons of energy, and the marking piles up fast.' },
    mixed: { id: 'mixed', name: 'Mixed ability', comp: { weak: 0.4, quiet: 0.28, active: 0.32 }, start: { i: 5, r: 4, k: 1, t: 1, v: 1 },
      blurb: 'Some are already confident, some are miles behind. A few need extra help just to get started.' }
  };
  const SIZES = [15, 30];
  function className(S) { return S.size + ' students · ' + CLASSES[S.classId].name; }
  const FLOOR = { k: 5, t: 4 };

  /* ---------- game creation ---------- */
  function createGame(classId, seed, size) {
    const C = CLASSES[classId];
    const S = {
      seed: (seed == null ? Math.floor(Math.random() * 1e9) : seed) >>> 0,
      classId: classId, size: size || 24, week: 1,
      cls: Object.assign({}, C.start),
      known: { k: null, t: null, v: null },
      res: { energy: 7, passion: 7, skill: 2 },
      comp: null, carry: { marking: 0, rapportBonus: 0 },
      usage: {}, history: [], notes: {}, lifeTotal: 0, overtimeTotal: 0, eventLog: [],
      burnout: false, finished: false, welfareWeek: 2, weekEvents: [], eventChoices: {}
    };
    const j = function () { return (rnd(S) - 0.5) * 0.08; };
    const weak = Math.max(0.05, C.comp.weak + j()), quiet = Math.max(0.05, C.comp.quiet + j());
    S.comp = { weak: Math.round(weak * 100) / 100, quiet: Math.round(quiet * 100) / 100, active: Math.max(0.1, Math.round((1 - weak - quiet) * 100) / 100) };
    S.welfareWeek = rnd(S) < 0.5 ? 2 : 3;
    startWeek(S);
    return S;
  }

  function pickOne(S, arr) { return arr[Math.floor(rnd(S) * arr.length) % arr.length]; }

  function startWeek(S) {
    const w = S.week, ev = [];
    const used = S.history.reduce(function (a, h) { return a.concat(h.eventIds); }, []);
    function add(id) { if (ev.indexOf(id) < 0) ev.push(id); }
    if (w === 2) { add(S.welfareWeek === 2 ? 'welfare' : 'behaviour'); if (rnd(S) < 0.5) add('cover'); }
    if (w === 3) { add('observation'); if (S.welfareWeek === 3) add('welfare'); add(pickOne(S, ['parent', 'cover', 'behaviour'].filter(function (x) { return used.indexOf(x) < 0 && ev.indexOf(x) < 0; }).concat(['parent']))); }
    if (w === 4) { add(pickOne(S, ['tech', 'parent'])); if (rnd(S) < 0.5) add('behaviour'); }
    S.weekEvents = ev;
    S.eventChoices = {};
    ev.forEach(function (id) { if (EV[id].options.length === 1) S.eventChoices[id] = EV[id].options[0].id; });
  }

  /* ---------- budget ---------- */
  function prepBlocks(plan) {
    let total = 0, assets = 0, activity = 0;
    (plan.prep || []).forEach(function (a) { assets += ASSETS[a].cost; });
    const hasDesign = (plan.prep || []).indexOf('design') >= 0;
    const seen = {};
    [plan.opening].concat(plan.slots || []).concat([plan.homework, plan.post]).forEach(function (id) {
      if (!id || seen[id]) return; seen[id] = 1;
      const p = O[id].prep || 0;
      activity += Math.max(0, p - (hasDesign && p > 0 ? 0.5 : 0));
    });
    total = assets + activity;
    return { assets: assets, activity: activity, total: total };
  }
  function markBlocks(plan, size) {
    let m = 0;
    [plan.homework, plan.post].forEach(function (id) { if (id) { m += O[id].mark; if (plan.feedback === 'comments' && O[id].feedbackCost) m += O[id].feedbackCost; } });
    (plan.slots || []).forEach(function (id) { if (id && O[id].mark) m += O[id].mark; });
    return r1(m * (0.5 + 0.5 * (size || 20) / 20));
  }
  function eventCost(S) {
    let b = 0;
    S.weekEvents.forEach(function (id) {
      const oid = S.eventChoices[id]; if (!oid) return;
      const o = EV[id].options.filter(function (x) { return x.id === oid; })[0]; b += o.blocks || 0;
    });
    return b;
  }
  function budget(S, plan) {
    const ev = eventCost(S), marking = S.carry.marking;
    const free = TOTAL_BLOCKS - LESSON_BLOCKS - ADMIN_BLOCKS - marking - ev;
    const p = prepBlocks(plan);
    const life = Math.max(0, r1(free - p.total)), overtime = Math.max(0, r1(p.total - free));
    return { total: TOTAL_BLOCKS, lesson: LESSON_BLOCKS, admin: ADMIN_BLOCKS, marking: marking, events: ev, free: r1(free), prep: r1(p.total), prepAssets: r1(p.assets), prepActivity: r1(p.activity), life: life, overtime: overtime, markNext: markBlocks(plan, S.size) };
  }
  function allowed(id, prep) {
    const o = O[id]; if (!o || !o.requires) return true;
    return o.requires({ has: function (a) { return (prep || []).indexOf(a) >= 0; } });
  }
  function validate(S, plan) {
    const errs = [];
    const has = function (a) { return (plan.prep || []).indexOf(a) >= 0; };
    if (!plan.opening) errs.push('Choose an opening.');
    if (!plan.slots || plan.slots.some(function (s) { return !s; })) errs.push('Fill all three lesson slots.');
    [plan.opening].concat(plan.slots || []).concat([plan.homework, plan.post]).forEach(function (id) {
      if (id && O[id].requires && !O[id].requires({ has: has })) errs.push(O[id].name + ': ' + O[id].needLabel + '.');
    });
    S.weekEvents.forEach(function (id) { if (!S.eventChoices[id]) errs.push('Respond to: ' + EV[id].title + '.'); });
    const b = budget(S, plan);
    if (b.overtime > MAX_OVERTIME) errs.push('You cannot work more than ' + MAX_OVERTIME + ' blocks of overtime.');
    return { ok: errs.length === 0, errs: errs, budget: b };
  }

  /* ---------- lesson resolution ---------- */
  function applyD(W, d) { VARS.forEach(function (v) { if (d[v]) W[v] = clamp(r1(W[v] + d[v]), 0, 10); }); }
  const SC = { i: 0.55, r: 0.55, k: 0.42, t: 0.42, v: 0.5 };
  // scale an item-level delta and apply diminishing returns on gains; returns the actual change applied
  function applyItemD(W, d) {
    const out = {};
    VARS.forEach(function (v) {
      if (!d[v]) return;
      let x = d[v] * SC[v];
      if (v === 'i' && x < 0) x *= 0.75;
      if (x > 0) x = x * Math.max(0.25, 1 - W[v] / 13);
      x = r1(x);
      if (x === 0) x = d[v] > 0 ? 0.1 : -0.1;
      const nv = clamp(r1(W[v] + x), 0, 10);
      out[v] = r1(nv - W[v]); W[v] = nv;
    });
    return out;
  }
  function addD(a, d) { VARS.forEach(function (v) { if (d[v]) a[v] = r1((a[v] || 0) + d[v]); }); }

  function resolveWeek(S, plan) {
    const val = validate(S, plan);
    if (!val.ok) throw new Error(val.errs.join(' '));
    const w = S.week, bud = val.budget;
    const before = Object.assign({}, S.cls);
    const rep = { week: w, before: before, eventLines: [], items: [], notes: [], reveals: [], signals: [], budget: bud, plan: JSON.parse(JSON.stringify(plan)), eventIds: S.weekEvents.slice() };
    const W = Object.assign({}, S.cls);
    const flags = { tech: false, observed: false, sourceBonus: false, halfSlot: false, bias: 0 };
    let eResEnergy = 0, eResPassion = 0, eResSkill = 0, nuisance = 0;

    // events
    S.weekEvents.forEach(function (id) {
      const e = EV[id], oid = S.eventChoices[id], o = e.options.filter(function (x) { return x.id === oid; })[0];
      if (e.flag) flags[e.flag] = true;
      if (o.d) applyD(W, o.d);
      eResEnergy += o.energy || 0; eResPassion += o.passion || 0; eResSkill += o.skill || 0;
      if (o.passion && o.passion < 0) nuisance += 1;
      S.eventLog.push({ week: w, id: id, choice: oid });
      rep.eventLines.push({ title: e.title, tag: e.tag, choice: o.label, result: o.result, d: o.d || {}, passion: o.passion || 0, skill: o.skill || 0, energy: o.energy || 0 });
      if (o.note) S.notes[o.note] = (S.notes[o.note] || []).concat([w]);
    });

    const assets = plan.prep || [];
    const has = function (a) { return assets.indexOf(a) >= 0; };
    const skill = S.res.skill;
    const q = clamp(0.75 + 0.05 * skill, 0.75, 1.15);
    const hasContent = CONTENT_ASSETS.some(has);
    const unprepared = !hasContent;
    const webGood = has('slides_web') ? rnd(S) < 0.5 : null;
    const webOnly = has('slides_web') && !has('base') && !has('depth') && !has('design');
    const fit = has('design') ? 1.1 : (has('base') || has('depth') ? 1 : (webOnly ? (webGood ? 1.0 : 0.75) : 0.9));
    let teachEnergy = 1 + (S.size >= 28 ? 0.3 : S.size <= 15 ? -0.2 : 0);

    function runItem(id, ctx, slotIndex) {
      const o = O[id];
      const uses = ctx.lessonIds.filter(function (x) { return x === id; }).length;
      const repF = [1, 0.5, 0][Math.min(uses, 2)];
      const lastWeekUsed = (S.usage[id] || []).indexOf(w - 1) >= 0;
      const techHit = !!(flags.tech && o.tech && !has('design'));
      const c = { S: S, W: W, w: w, size: S.size, plan: plan, has: has, skill: skill, comp: S.comp, flags: flags, feedback: plan.feedback,
        openingId: plan.opening, prev: ctx.lessonIds.slice(), prevId: ctx.lessonIds[ctx.lessonIds.length - 1], uses: uses, techHit: techHit,
        lessonUsed: function (x) { return ctx.lessonIds.indexOf(x) >= 0; } };
      const extraMult = o.mult ? o.mult(c) : 1;
      let mult = q * fit * repF * (o.topic[w - 1] || 1) * extraMult * (techHit ? 0.5 : 1) * (unprepared ? 0.7 : 1);
      if (slotIndex === 2 && flags.halfSlot) mult *= 0.5;
      const rawBase = {};
      VARS.forEach(function (v) {
        let x = o.d[v] || 0;
        if (x > 0) { x = x * mult; if (v === 'i' && lastWeekUsed) x *= 0.7; }
        if (x) rawBase[v] = x;
      });
      const dBase = applyItemD(W, rawBase);
      const lines = o.fx ? o.fx(c) : [];
      const dTot = Object.assign({}, dBase);
      lines.forEach(function (ln) {
        ln.d = applyItemD(W, ln.d); addD(dTot, ln.d);
        if (ln.note) { S.notes[ln.note] = (S.notes[ln.note] || []).concat([w]); }
        if (ln.extra) {
          if (ln.extra.halfSlot) flags.halfSlot = true;
          if (ln.extra.sourceBonus) flags.sourceBonus = true;
          if (ln.extra.bias) flags.bias = ln.extra.bias;
          if (ln.extra.rapportBonus) S.carry.rapportBonus = ln.extra.rapportBonus;
        }
      });
      teachEnergy += o.energy || 0;
      ctx.lessonIds.push(id);
      rep.items.push({ id: id, cat: o.cat, name: o.name, base: dBase, lines: lines, total: dTot, repeated: uses > 0 });
      if (o.reveals) ctx.reveals = ctx.reveals.concat(o.reveals.map(function (r) { return { v: r.v, noise: r.noise, bias: (id === 'exit' ? flags.bias : 0) }; }));
    }

    const ctx = { lessonIds: [], reveals: [] };
    if (unprepared) { rep.notes.push('unprepared'); S.notes.unprepared = (S.notes.unprepared || []).concat([w]); applyD(W, { r: -1 }); rep.unpreparedHit = true; }
    if (webGood !== null) {
      const wl = webGood ? L('The slides from the web are clear and on point. Lucky find.', applyItemD(W, { k: 1, t: 0.5, r: 0.5 }), 'good', 'slides')
                         : L('The web slides are full of errors, and you only spot them mid-lesson. You patch them live.', applyItemD(W, { k: -1, r: -1 }), 'bad', 'slides');
      S.notes.slides = (S.notes.slides || []).concat([w]);
      rep.items.push({ id: 'webslides', cat: 'prep', name: 'Slides from the web', base: {}, lines: [wl], total: wl.d, repeated: false });
    }
    runItem(plan.opening, ctx, -1);
    plan.slots.forEach(function (id, idx) { runItem(id, ctx, idx); });
    const afterLesson = Object.assign({}, W);
    if (plan.homework) runItem(plan.homework, ctx, 3);
    if (plan.post) runItem(plan.post, ctx, 3);
    // creativity gamble: several student-centred activities with no content anchor
    const CENTRED = ['video', 'roleplay', 'debate', 'discussion'];
    const centred = plan.slots.filter(function (id) { return CENTRED.indexOf(id) >= 0; }).length + (plan.homework === 'project' ? 1 : 0);
    const anchored = plan.slots.some(function (id) { return id === 'lecture' || id === 'sources'; }) || has('depth');
    if (centred >= 2 && !anchored) {
      const pClick = (has('design') || has('guide')) ? 0.45 : 0.35, pFlat = (has('design') || has('guide')) ? 0.30 : 0.25;
      const roll = rnd(S); let out = 'flop';
      if (roll < pClick) out = 'click'; else if (roll < pClick + pFlat) out = 'flat';
      let ln;
      if (out === 'click') ln = L('It clicks. Students are still talking about it in the corridor.', applyItemD(W, { i: 2, r: 1.5, k: 1.5, t: 2.5, v: 1.5 }), 'good', 'creative');
      else if (out === 'flop') ln = L('Lovely activities, but nobody can say what they learned.', applyItemD(W, { k: -2.5, t: -1.5, r: -1 }), 'bad', 'creative');
      else ln = L('Fine. Neither a masterpiece nor a disaster.', {}, 'info', 'creative');
      S.notes.creative = (S.notes.creative || []).concat([w]);
      rep.gamble = out;
      rep.items.push({ id: 'gamble', cat: 'gamble', name: 'The creative gamble', base: {}, lines: [ln], total: ln.d, repeated: false });
    }
    const hwUsed = [plan.opening].concat(plan.slots).concat([plan.homework, plan.post]).filter(Boolean);
    hwUsed.forEach(function (id) { S.usage[id] = (S.usage[id] || []).concat([w]); });

    // rapport bonus carried from a project presented this week
    if (S.carry.rapportBonus && w > 1 && S.history.length && S.history[S.history.length - 1].plan.homework === 'project') {
      applyD(W, { r: S.carry.rapportBonus });
      rep.presentBonus = S.carry.rapportBonus;
    }
    S.carry.rapportBonus = (plan.homework === 'project') ? 1 : 0;

    // reveals
    const byVar = {};
    ctx.reveals.forEach(function (r) { if (!byVar[r.v] || r.noise < byVar[r.v].noise) byVar[r.v] = r; });
    Object.keys(byVar).forEach(function (v) {
      const r = byVar[v];
      const shown = clamp(r1(W[v] + (r.bias || 0) + (rnd(S) * 2 - 1) * r.noise), 0, 10);
      S.known[v] = { val: shown, week: w, exact: r.noise === 0 };
      rep.reveals.push({ v: v, val: shown, exact: r.noise === 0 });
    });

    // signals (fuzzy)
    if (W.i >= 7) rep.signals.push('Students are leaning in. The room buzzes.');
    else if (W.i <= 3.5) rep.signals.push('Heads drop and there are glances at the clock.');
    if (W.r >= 6.5) rep.signals.push('Students joke with you and ask questions freely.');
    else if (W.r <= 3) rep.signals.push('The atmosphere is guarded, and few students volunteer.');
    if (W.k < 3) rep.signals.push('Many students struggle to recall the key terms.');
    else if (W.k >= 6) rep.signals.push('Most students answer factual questions confidently.');
    if (W.t < 3) rep.signals.push('Answers stay at “what happened”, rarely “why”.');
    else if (W.t >= 5.5) rep.signals.push('A few students start challenging each other’s reasoning.');

    // resources
    const gain = (W.i - before.i) + (W.r - before.r);
    const learn = (W.k - before.k) + (W.t - before.t) + (W.v - before.v);
    let bonusP = 0;
    if (gain >= 2) bonusP += 0.8; else if (gain >= 0.8) bonusP += 0.4; else if (gain <= -0.8) bonusP -= 1;
    if (learn >= 2.5) bonusP += 0.4;
    let obs = 0;
    if (flags.observed) { obs = (gain + learn >= 5) ? 1 : (gain + learn <= 2 ? -1 : 0); rep.observation = obs; }
    const workBlocks = bud.prep + S.carry.marking + bud.events;
    const eDelta = 4.0 - 0.35 * workBlocks - 1.0 * bud.overtime - teachEnergy + 0.5 * bud.life + eResEnergy;
    const pDelta = 0.35 * bud.life - 0.5 * bud.overtime - 0.6 - 0.2 * nuisance + eResPassion + bonusP + obs;
    let sDelta = 0.35 + eResSkill;
    (plan.prep || []).forEach(function (a) { sDelta += ASSETS[a].skill || 0; });
    if (plan.feedback === 'comments' && (plan.homework === 'essay' || plan.homework === 'sourceq')) sDelta += 0.2;
    S.res.energy = clamp(r1(S.res.energy + eDelta), 0, 10);
    S.res.passion = clamp(r1(S.res.passion + pDelta), 0, 10);
    S.res.skill = clamp(r1(S.res.skill + sDelta), 0, 10);
    rep.resDelta = { energy: r1(eDelta), passion: r1(pDelta), skill: r1(sDelta) };
    rep.res = Object.assign({}, S.res);
    if (bud.overtime > 0) S.notes.workload = (S.notes.workload || []).concat([w]);
    S.lifeTotal = r1(S.lifeTotal + bud.life); S.overtimeTotal = r1(S.overtimeTotal + bud.overtime);

    S.cls = W;
    rep.after = Object.assign({}, W);
    rep.afterLesson = afterLesson;
    S.carry.marking = bud.markNext;
    if (S.res.energy <= 0 || S.res.passion <= 0) { S.burnout = true; rep.burnout = S.res.energy <= 0 ? 'energy' : 'passion'; }
    S.history.push(rep);
    return rep;
  }

  function advance(S) {
    if (S.burnout || S.week >= 4) { S.finished = true; return; }
    S.week += 1;
    const c = S.cls;
    c.i = r1(5 + (c.i - 5) * 0.6);
    c.r = r1(4.5 + (c.r - 4.5) * 0.8);
    c.k = r1(c.k * 0.92); c.t = r1(c.t * 0.95); c.v = r1(c.v * 0.95);
    startWeek(S);
  }

  function evaluate(S) {
    const rows = [];
    rows.push({ label: 'Students’ knowledge', actual: S.cls.k, target: FLOOR.k, ok: S.cls.k >= FLOOR.k });
    rows.push({ label: 'Students’ historical thinking', actual: S.cls.t, target: FLOOR.t, ok: S.cls.t >= FLOOR.t });
    const pass = !S.burnout && rows.every(function (r) { return r.ok; });
    return { rows: rows, pass: pass, status: S.burnout ? 'ended' : (pass ? 'passed' : 'notyet') };
  }

  /* ---------- behaviour profile (for reports and simulation) ---------- */
  function profile(S) {
    const H = S.history, n = Math.max(1, H.length);
    const P = { weeks: H.length, prepAvg: 0, lifeAvg: 0, overtimeAvg: 0, transmit: 0, engage: 0, inquire: 0, checks: 0, variety: 0,
      hw: { none: 0, recall: 0, sourceq: 0, essay: 0, project: 0 }, comments: 0, commentable: 0, post: 0,
      depthW: 0, sourcesW: 0, designW: 0, guideW: 0, borrowedW: 0, unpreparedW: 0,
      openings: { question: 0, story: 0, straight: 0 }, good: 0, bad: 0,
      badNotes: {}, cover: 0, behaviour: { restorative: 0, refer: 0, ignore: 0 }, parent: { reply: 0, mentor: 0, ignore: 0 }, mentorObsPositive: 0 };
    const seen = {};
    H.forEach(function (rep) {
      const pl = rep.plan;
      P.prepAvg += rep.budget.prep / n; P.lifeAvg += rep.budget.life / n; P.overtimeAvg += rep.budget.overtime / n;
      P.openings[pl.opening]++;
      pl.slots.forEach(function (id) {
        if (id === 'lecture') P.transmit++;
        else if (id === 'video' || id === 'roleplay') P.engage++;
        else if (id === 'sources' || id === 'discussion' || id === 'debate') P.inquire++;
        else if (id === 'quiz' || id === 'kahoot') P.checks++;
        seen[id] = 1;
      });
      P.hw[pl.homework || 'none']++;
      if (pl.homework && O[pl.homework].feedbackCost) { P.commentable++; if (pl.feedback === 'comments') P.comments++; }
      if (pl.post) { P.post++; P.checks++; }
      const has = function (a) { return pl.prep.indexOf(a) >= 0; };
      if (has('depth')) P.depthW++; if (has('sources')) P.sourcesW++; if (has('design')) P.designW++; if (has('guide')) P.guideW++;
      if ((has('slides_pub') || has('slides_web')) && !has('base') && !has('design') && !has('depth')) P.borrowedW++;
      if (rep.unpreparedHit) P.unpreparedW++;
      if (rep.observation === 1) P.mentorObsPositive++;
      rep.items.forEach(function (it) { it.lines.forEach(function (l) {
        if (l.tone === 'good') P.good++;
        if (l.tone === 'bad') { P.bad++; if (l.note) P.badNotes[l.note] = (P.badNotes[l.note] || 0) + 1; }
      }); });
    });
    P.variety = Object.keys(seen).length;
    S.eventLog.forEach(function (e) {
      if (e.id === 'cover' && e.choice === 'accept') P.cover++;
      if (e.id === 'behaviour') P.behaviour[e.choice]++;
      if (e.id === 'parent') P.parent[e.choice]++;
    });
    return P;
  }

  /* ---------- teacher types and external feedback ---------- */
  const CENT = {"F": ["prep", "ot", "life", "depthW", "designW", "borrowedW", "transmit", "engage", "inquire", "hwNone", "restor", "i", "r", "k", "t"], "mu": [4.173396464646461, 0.8970454545454647, 15.71899999999981, 0.8924242424242425, 1.0942424242424242, 0.5286363636363637, 3.9296969696969697, 3.4496969696969697, 1.0993939393939394, 1.143939393939394, 0.40454545454545454, 3.970318181818168, 5.228772727272736, 5.433196969696959, 3.978757575757596], "sd": [2.1599111516435565, 1.5379242408865645, 9.44715443388549, 1.2134112463415383, 1.255375184091245, 0.9979211528674584, 3.5213930490822283, 3.54899258947088, 1.5872979516714154, 1.30565539057528, 0.5781191609362308, 2.3844431204032137, 1.9821860477939346, 2.437424018275365, 2.0187297926099674], "cent": {"Slacker": [-1.1956802618237128, -0.5832832532949461, 1.5799113660226385, -0.7354672582069219, -0.87164573436628, 2.286116122309154, 1.1516189683398073, -0.5841179576369262, -0.692619768227062, 2.084057267868909, -0.3970556073141019, -0.9930976454093009, -1.2637256713249827, 0.17359981704610045, -1.0602826838241488], "Idol": [-0.8485402111340736, -0.5776479518696491, 0.7360770253094618, -0.7354672582069219, -0.87164573436628, 0.24186643971830227, -0.826291450326831, 1.7644358332975008, -0.6264696167136431, 0.6199139108500273, 0.9319668248243871, 1.0199510026911058, 0.3326599640471688, -1.906533400913306, -1.4754777583383136], "Grinder": [1.6551957495359702, 1.7637114191599512, -1.483533138443919, 0.8509693318641915, 0.7068996214598842, -0.5297376071419709, -0.5460993067875516, -0.5897533596547653, 0.5400830552134375, -0.7650865620056515, -0.23272962329697866, 0.09625524280753388, 0.1506218885925868, 0.10665755938257025, 1.1563752115090986], "Artiste": [-0.2535118775124002, -0.5388510689801045, 0.10703399354200845, -0.7354672582069219, 0.9777349894906168, -0.5297376071419709, -1.026023012106521, 1.478439180892165, 0.5442830648333379, -0.14215547375351587, 0.17376096874537927, 1.490850611797092, 1.2625255882745283, -1.345695405656646, 0.044950257619711116], "Textbook": [-1.0827319430247222, -0.5832832532949461, 1.3226381291967255, -0.7354672582069219, -0.87164573436628, -0.5297376071419709, 1.2671035680418066, -0.817047907707611, -0.692619768227062, -0.4855334711711903, -0.15489099928886665, -1.4572870923549612, -0.2855127522309326, 1.316473049516226, -0.8709722233228588]}};
  const TYPES = {
    slacker: { name: 'Clock-Out Champ', tag: 'Bell rings. Lanyard off. Legend.',
      mentor: 'Your timing is immaculate. Every lesson ends exactly when you do. What did students take away?',
      pupil: 'Class is chill. We finish early. We never really talk about anything.',
      colleague: 'Never stays for a meeting. Never causes a problem. We genuinely don’t know what you do.',
      blind: 'Efficient is not the same as effective. Minimal prep means minimal thinking for students.' },
    idol: { name: 'Pupil Magnet', tag: 'Everyone loves you. Nobody can say what happened in 1492.',
      mentor: 'The corridor lights up when you walk by. Now, what did they learn?',
      pupil: 'Best teacher ever!! Wait, what was the lesson about again?',
      colleague: 'Your students are the loudest in the corridor. They’re also the ones asking us what you taught them.',
      blind: 'Being liked is a means, not the goal. Rapport only helps if learning is built on it.' },
    grinder: { name: 'Grindset Goblin', tag: 'Slept 4 hours. Read 11 papers. Colour-coded the handout.',
      mentor: 'Your plans are superb. Please eat something.',
      pupil: 'Miss is so smart. Also always tired. Can we do a fun one?',
      colleague: 'We all know you’re in the building at 7am. Take a day off. That’s an order from a friend.',
      blind: 'You can’t pour from an empty cup. Overtime buys depth at the price of everything else.' },
    artiste: { name: 'Pinterest Teacher', tag: 'Sometimes a masterpiece. Sometimes a very expensive craft project.',
      mentor: 'Some lessons are unforgettable. For others I’m not sure what we were doing. Where is the content anchor?',
      pupil: 'The role play was SO good. Wait, what was the point of it?',
      colleague: 'Your displays are gorgeous. We borrowed three ideas and a glue stick.',
      blind: 'Creativity needs a content anchor. Without one, every lesson is a coin flip.' },
    textbook: { name: 'Human PowerPoint', tag: 'Page 47. Then page 48.',
      mentor: 'Content is accurate and clear. Students are asleep.',
      pupil: 'He knows everything. Honestly, same energy every lesson.',
      colleague: 'Reliable. Nobody has ever complained. Nobody has ever asked for more.',
      blind: 'Knowledge without thinking: students can recall it, but they can’t argue with it.' },
    hex: { name: 'Built Different', tag: 'Slept 8 hours. Students learn. We need to talk.',
      mentor: 'I have no notes. That worries me. Teach me.',
      pupil: 'It’s fun AND I actually get it? Who is this?',
      colleague: 'What’s your secret? Are you sleeping?',
      blind: 'You might just have got a kind class. Try a different one next.' },
    out: { name: 'Out of Battery', tag: 'Placement over. Please recharge.',
      mentor: 'I’m sending you home. This isn’t a failure of effort. It’s a failure of design.',
      pupil: 'Miss left. We got a cover teacher and a worksheet.',
      colleague: 'We’ve all been there. Come back next term.',
      blind: 'Running yourself to zero is not a teaching method.' }
  };
  const STYLE_KEYS = { Slacker: 'slacker', Idol: 'idol', Grinder: 'grinder', Artiste: 'artiste', Textbook: 'textbook' };

  function features(S) {
    const P = profile(S), N = S.cls;
    return { prep: P.prepAvg, ot: S.overtimeTotal, life: S.lifeTotal, depthW: P.depthW, designW: P.designW, borrowedW: P.borrowedW,
      transmit: P.transmit, engage: P.engage, inquire: P.inquire, hwNone: P.hw.none, restor: P.behaviour.restorative, i: N.i, r: N.r, k: N.k, t: N.t };
  }
  function styleBlend(S) {
    const f = features(S);
    const z = CENT.F.map(function (n, i) { return (f[n] - CENT.mu[i]) / CENT.sd[i]; });
    const d = {}; let sum = 0;
    Object.keys(CENT.cent).forEach(function (a) {
      const c = CENT.cent[a];
      d[a] = Math.sqrt(z.reduce(function (x, v, i) { return x + (v - c[i]) * (v - c[i]); }, 0));
      d[a] = Math.exp(-d[a] / 1.6); sum += d[a];
    });
    return Object.keys(d).map(function (a) { return { key: STYLE_KEYS[a], pct: d[a] / sum }; }).sort(function (a, b) { return b.pct - a.pct; });
  }

  function report(S) {
    const ev = evaluate(S), P = profile(S), N = S.cls, R = S.res;
    const blend = styleBlend(S);
    const top = blend[0].key;
    const hex = ev.status === 'passed' && R.energy >= 4 && R.passion >= 6 && N.k >= 5.5 && N.t >= 5 && (N.i + N.r) / 2 >= 4.5;
    const headKey = ev.status === 'ended' ? 'out' : (hex ? 'hex' : top);
    const T = TYPES[headKey];
    const notes = S.notes;
    // blend shown as whole percentages that add to 100
    const pcts = blend.map(function (b) { return Math.round(b.pct * 100); });
    const bl = blend.slice(0, 3).map(function (b, i) { return { key: b.key, name: TYPES[b.key].name, pct: pcts[i] }; });

    // mentor
    const rating = ev.status === 'ended' ? 'Placement incomplete' : (hex ? 'Outstanding' : (ev.pass ? 'Secure' : 'Developing'));
    const mentor = [T.mentor];
    if (P.unpreparedW > 0) mentor.push('In ' + (P.unpreparedW === 1 ? 'one lesson' : P.unpreparedW + ' lessons') + ' the plan looked thin and students noticed.');
    if (P.mentorObsPositive > 0) mentor.push('Your observed lesson was a real strength.');
    else if (S.history.some(function (h) { return h.observation === -1; })) mentor.push('The observed lesson did not show your best. Plan for observations.');
    if (P.checks === 0) mentor.push('You never checked what students had learned. How would you know?');
    else if (P.checks >= 8) mentor.push('You checked understanding often, and it shows.');

    // pupils (three voices)
    const lively = headKey === 'hex' || headKey === 'out' ? (N.i >= 5.5 ? 'Your lessons were the best bit of my week.' : 'Some lessons were good. Some, I zoned out.') : T.pupil;
    let quiet;
    if (N.r >= 6) quiet = 'I actually said something out loud this month. That is new.';
    else if (notes.participation) quiet = 'The same three people answered everything. I stayed invisible.';
    else if (N.r < 4) quiet = 'I was never sure you’d listen if I got it wrong.';
    else quiet = 'It was okay. I like it when you give us a minute to think first.';
    let weak;
    if (N.k >= 5 && N.t >= 4) weak = 'I didn’t think I’d keep up, but I did. Mostly.';
    else if (notes.scaffolding) weak = 'Some tasks I couldn’t even start, so I copied the person next to me.';
    else if (N.k < 3) weak = 'I still can’t put the events in order.';
    else weak = 'I got there in the end, but I needed longer.';
    const pupils = [{ who: 'A lively student', text: lively }, { who: 'A quiet student', text: quiet }, { who: 'A student who struggles', text: weak }];

    // colleagues
    const colleagues = [T.colleague];
    if (P.cover > 0) colleagues.push('Thanks for covering a lesson. People noticed.');
    if (P.behaviour.restorative > 0) colleagues.push('The student you spoke to privately has turned a corner.');
    if (P.behaviour.ignore > 0) colleagues.push('Head of year says one behaviour issue was left to simmer. It spread.');
    else if (P.behaviour.refer > 0 && !P.behaviour.restorative) colleagues.push('You referred a behaviour issue on. Fair, but students saw it.');
    if (P.parent.ignore > 0) colleagues.push('A parent’s email sat too long and the head of year had to step in.');
    if (P.borrowedW >= 2) colleagues.push('Someone’s old slides turned up in your lessons. Bring biscuits.');
    if (S.eventLog.some(function (e) { return e.id === 'welfare'; })) colleagues.push('You passed on the safeguarding concern the same day. Exactly right.');

    return { status: ev.status, pass: ev.pass, head: { key: headKey, name: T.name, tag: T.tag }, blend: bl, style: TYPES[top].name,
      rating: rating, mentor: mentor, pupils: pupils, colleagues: colleagues, blind: T.blind, rows: ev.rows };
  }

  const api = { VARS: VARS, LABEL: LABEL, HIDDEN: HIDDEN, WEEKS: WEEKS, ASSETS: ASSETS, OPTIONS: O, EVENTS: EV, CLASSES: CLASSES, FLOOR: FLOOR, profile: profile, NOTES: NOTES, SLOT_IDS: SLOT_IDS,
    TOTAL_BLOCKS: TOTAL_BLOCKS, MAX_OVERTIME: MAX_OVERTIME,
    createGame: createGame, SIZES: SIZES, className: className, allowed: allowed, budget: budget, validate: validate, resolveWeek: resolveWeek, advance: advance, evaluate: evaluate, openingText: function (w, id) { return WEEKS[w - 1].openings[id]; }, rnd: rnd, report: report, TYPES: TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : this);
