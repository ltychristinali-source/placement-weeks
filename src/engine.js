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
      brief: 'Your first lesson. The class knows almost nothing yet, so start by building a shared picture of Spain, Portugal and the Atlantic world before Columbus.' },
    { n: 2, title: 'Why sail west?', sub: 'Causes of the voyages', type: 'Causal analysis',
      openings: { question: '“Spain has just finished a long war and is short of money. Why back a stranger’s risky plan?”', story: 'Start with Columbus waiting years at court, until a royal adviser changes Queen Isabella’s mind.', straight: 'State the aim: explain the motives, then sort them into God, gold and glory.' },
      brief: 'Today pupils need to explain why Spain backed Columbus. Causation is where historical thinking begins to matter.' },
    { n: 3, title: 'Voyages and encounters', sub: 'What happened after landfall', type: 'Narrative of events',
      openings: { question: '“You are on the beach in October 1492. What do you see, and who is telling us this?”', story: 'Start from the first landfall, told through the ship’s log, and ask what the people on the shore might have seen.', straight: 'State the aim: trace the voyages and follow the plants, animals and diseases that crossed.' },
      brief: 'A story-rich lesson on the voyages, first encounters and the movement of plants, animals and diseases.' },
    { n: 4, title: 'Winners and losers', sub: 'Consequences of the Columbian Exchange', type: 'Evaluation and contested values',
      openings: { question: '“Who gained from the Columbian Exchange, and who paid for it?”', story: 'Place a sugar plantation worker, an Andean potato farmer and a Spanish silver merchant side by side.', straight: 'State the aim: weigh gains and losses, then justify your own judgement.' },
      brief: 'The hardest lesson: pupils weigh who gained, who lost, and how we judge. The answers are contested, so the class needs evidence and a safe space to disagree.' }
  ];

  const ASSETS = {
    base:       { name: 'Read the textbook and teacher guide', cost: 1,   blurb: 'Solid, safe grounding in the content.' },
    depth:      { name: 'Read academic articles', cost: 3,   blurb: 'Deep content knowledge. Slow, but it grows your own skill.', skill: 0.6 },
    sources:    { name: 'Build a source pack', cost: 2,   blurb: 'Unlocks source enquiry and source questions at full strength.' },
    guide:      { name: 'Study guides and likely misconceptions', cost: 1, blurb: 'Helps you anticipate where pupils will stumble.' },
    slides_pub: { name: 'Use the publisher’s ready-made slides', cost: 0.5, blurb: 'Almost no effort. Fit to your class is low.' },
    slides_web: { name: 'Collect slides from the web', cost: 1.5, blurb: 'Lots of material, mixed quality. Can stand in for sources, weakly.' },
    design:     { name: 'Design your own materials', cost: 2,   blurb: 'Best fit to your class. Also gives you roles, tasks and backup plans.' }
  };
  const CONTENT_ASSETS = ['base', 'depth', 'slides_pub', 'slides_web', 'design'];

  const NOTES = {
    retrieval: 'Retrieval practice (Roediger and Karpicke, 2006): recalling information strengthens memory more than re-reading. But low-stakes recall mostly shows facts, not understanding.',
    cogload: 'Cognitive load: novices cope better with a clear roadmap and one idea at a time. Long stretches of the same input lose the quieter pupils.',
    situational: 'Situational interest (Hidi and Renninger) can be triggered fast by games and puzzles, but it fades unless it links to content and personal meaning. Public rankings can also discourage weaker pupils.',
    scaffolding: 'Scaffolding (Wood, Bruner and Ross, 1976): tasks above pupils’ current level need structure and support, or they stall.',
    sourcing: 'Historical thinking (for example Wineburg): sourcing, corroborating and contextualising evidence can be taught, but it needs good materials, preparation and teacher modelling.',
    feedback: 'Feedback (Hattie and Timperley, 2007): comments on how to improve are more useful than grades or model answers alone. But detailed comments cost teacher time.',
    discussion: 'Dialogic talk needs content to talk about. Discussion before pupils know anything tends to circle.',
    roleplay: 'Role play can build empathy and perspective-taking, but without evidence it can fix invented “facts” and embarrass shy pupils.',
    participation: 'Structured group roles reduce free-riding and help quieter pupils take part. Open discussion favours the confident few.',
    media: 'Film and documentary are interpretations. Without a viewing task or critical framing, pupils absorb both the story and its bias.',
    slides: 'Reading ready-made slides aloud rarely fits your class. Adapting resources to your pupils matters more than the amount of material.',
    workload: 'Workload and wellbeing: sustained overtime lowers teaching quality and is a main reason teachers leave early in their careers.',
    safeguarding: 'Safeguarding: every adult in school must pass welfare concerns on promptly through the designated process. It is never optional and never yours to investigate.',
    assessment: 'Formative assessment gives you information to adapt your teaching, but the task decides what you can see. Recall tasks show knowledge, reasoning tasks show thinking, and confident pupils can make a whole class look better than it is.',
    homework: 'Homework type shapes what pupils think history is. Repeated recall homework can narrow their view of the subject.',
    project: 'Authentic tasks connect history to the present, but widen differences in home resources. Scaffold them and make criteria clear.',
    novelty: 'Using the same activity again and again reduces its novelty effect. Spikes of enjoyment fade quickly; lasting interest needs meaningful, varied engagement.',
    depth: 'Subject knowledge: wide reading lets you explain causes, answer follow-up questions and tie parts of a lesson together.',
    unprepared: 'Preparation: even a basic plan changes how a lesson feels. Pupils quickly sense when the teacher is improvising on thin knowledge.',
    behaviour: 'Behaviour: low-level disruption left alone tends to spread; a calm private conversation usually repairs more than a referral.',
    parent: 'Communication with parents: prompt, polite replies and mentor support protect relationships, and no placement teacher is expected to handle complaints alone.',
    tech: 'Contingency planning: technology fails. A backup activity that needs no screen is a basic professional habit.',
    creative: 'Novelty without content: a lesson made only of clever activities can transform learning or flop. Without secure subject knowledge to anchor it, the outcome depends on luck. Content knowledge is what turns a creative idea into learning.',
    roadmap: 'Cognitive load again: stating the aim and structure early helps novices and pupils who struggle, but can feel flat for confident, active pupils.'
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
      if (c.has('depth') || c.has('design')) o.push(L('You return to the opening question at the end, and pupils see the lesson hang together.', { t: 1 }, 'good', 'depth'));
      if (c.w === 4) o.push(L('An open question suits a contested topic.', { t: 1 }, 'good'));
      if (c.skill < 3 && !c.has('guide') && !c.has('design')) o.push(L('The question is hard to answer cold. The opening drifts and eats into the lesson.', { r: -1 }, 'bad', 'scaffolding', { halfSlot: true }));
      return o;
    } });
  def({ id: 'story', cat: 'opening', name: 'A case or story', blurb: 'Start with a sailor, a queen’s adviser or an Indigenous witness.',
    d: { i: 2, r: 1, k: 1 }, prep: 1,
    fx(c) {
      const o = [];
      if (c.has('sources')) o.push(L('You build the story from a real source, which becomes the first text in your enquiry.', {}, 'good', 'sourcing', { sourceBonus: true }));
      else if (c.has('slides_web') && !c.has('depth')) o.push(L('A detail taken from a website is wrong, and a pupil says so.', { r: -1 }, 'bad', 'slides'));
      const consolidates = c.plan.slots.some(function (s) { return s === 'lecture' || s === 'discussion'; });
      if (!consolidates) o.push(L('Pupils remember the story but cannot say how it fits together.', { k: -1 }, 'bad', 'cogload'));
      return o;
    } });
  def({ id: 'straight', cat: 'opening', name: 'Straight to the point', blurb: 'State the aims and outline, then begin.',
    d: { i: -1, k: 2, t: 1 }, prep: 0,
    fx(c) {
      const o = [];
      if (c.plan.slots[0] === 'lecture') o.push(L('The roadmap makes the lecture easier to follow.', { k: 1 }, 'good', 'roadmap'));
      if (c.comp.weak > 0.33) o.push(L('Pupils who struggle like knowing exactly what is coming.', { k: 1 }, 'good', 'roadmap'));
      if (c.comp.active > 0.4) o.push(L('The livelier pupils find it flat.', { i: -1 }, 'bad', 'roadmap'));
      if ((c.S.usage.straight || []).length >= 2) o.push(L('Three flat openings in a row. Interest is slipping.', { i: -1 }, 'bad', 'novelty'));
      return o;
    } });

  // Classroom activities
  def({ id: 'lecture', cat: 'slot', name: 'Teacher input', blurb: 'Explain it clearly and in order.',
    d: { i: -1, k: 3 }, energy: 0.5, topic: [1, 0.9, 1, 0.8],
    fx(c) {
      const o = [];
      if (c.has('slides_pub') && !c.has('base') && !c.has('design') && !c.has('depth')) o.push(L('You mostly read the publisher’s slides aloud. Pupils can tell.', { k: -1, r: -1 }, 'bad', 'slides'));
      if (c.uses >= 1) o.push(L('A second block of teacher talk. The quieter pupils drift.', { i: -1 }, 'bad', 'cogload'));
      if (c.has('depth')) o.push(L('Your wider reading lets you explain causes and handle side-questions.', { t: 1, r: 1 }, 'good', 'depth'));
      return o;
    } });
  def({ id: 'kahoot', cat: 'slot', name: 'Kahoot quiz', blurb: 'Fast, competitive and loud.',
    d: { i: 2, r: 1, k: 1 }, prep: 0.5, topic: [1, 0.8, 1, 0.7], tech: true,
    fx(c) {
      const o = [];
      if (c.prevId === 'lecture') o.push(L('Quizzing straight after the input makes the facts stick.', { k: 1 }, 'good', 'retrieval'));
      if (c.has('guide')) o.push(L('Your questions target real misconceptions, so pupils must think.', { t: 1 }, 'good', 'retrieval'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('The public leaderboard discourages weaker pupils.', { r: -1 }, 'bad', 'situational'));
      if (c.size >= 28) o.push(L('A big room loves the buzz of a shared quiz.', { i: 1 }, 'good', 'situational'));
      if (c.techHit) o.push(L('The Wi-Fi flickers and the quiz stutters.', {}, 'bad', 'tech'));
      return o;
    } });
  def({ id: 'video', cat: 'slot', name: 'Film clip', blurb: 'A documentary or animation extract.',
    d: { i: 1, r: 1, k: 1, v: 1 }, prep: 0.5, topic: [1, 1, 1.2, 0.9], tech: true,
    fx(c) {
      const o = [];
      if (c.has('design') || c.has('guide')) o.push(L('A viewing task keeps pupils watching with a purpose.', { k: 1 }, 'good', 'media'));
      else o.push(L('No viewing task. Pupils watch, enjoy and forget.', { k: -1 }, 'bad', 'media'));
      if (c.w >= 3 && !c.has('depth') && !c.has('sources')) o.push(L('The film’s one-sided story goes unchallenged and sticks.', { t: -1 }, 'bad', 'media'));
      if (c.has('depth')) o.push(L('You pause the clip and ask whose story this is.', { t: 1 }, 'good', 'media'));
      if (c.techHit) o.push(L('The clip buffers and attention drifts.', {}, 'bad', 'tech'));
      return o;
    } });
  def({ id: 'discussion', cat: 'slot', name: 'Group discussion', blurb: 'Small groups with a question to argue over.',
    d: { i: 1, r: 1, t: 2, v: 1 }, prep: 1, energy: 1, topic: [0.8, 1.2, 0.9, 1.3],
    fx(c) {
      const o = [];
      const scaffolded = c.prev.some(function (x) { return x === 'lecture' || x === 'sources' || x === 'video'; }) || c.openingId === 'story';
      if (scaffolded) o.push(L('Earlier input gives pupils something to argue with.', { t: 1 }, 'good', 'discussion'));
      else if (c.W.k < 4) o.push(L('Pupils have too little to talk about. The discussion circles.', { t: -1 }, 'bad', 'discussion'));
      if (c.has('design')) o.push(L('Roles in each group draw in the quieter pupils.', { r: 1 }, 'good', 'participation'));
      else if (c.comp.quiet > 0.33) o.push(L('The same few voices dominate.', { r: -1 }, 'bad', 'participation'));
      if (c.size >= 28 && !c.has('design')) o.push(L('Groups of six or seven hide pupils. Some barely speak.', { r: -1 }, 'bad', 'participation'));
      if (c.size <= 15) o.push(L('In a small class every pupil has to speak, and ideas build quickly.', { t: 1 }, 'good', 'discussion'));
      return o;
    } });
  def({ id: 'sources', cat: 'slot', name: 'Source enquiry', blurb: 'Pupils interrogate original evidence.',
    d: { k: 1, t: 3, v: 1 }, energy: 1, topic: [0.8, 1.2, 1, 1.1],
    requires(a) { return a.has('sources') || a.has('slides_web'); },
    mult(c) { return (!c.has('sources') && c.has('slides_web')) ? 0.5 : 1; },
    fx(c) {
      const o = [];
      const webOnly = !c.has('sources') && c.has('slides_web');
      if (webOnly) o.push(L('The extracts come from the web: mixed quality, thin on provenance.', {}, 'bad', 'sourcing'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('The texts are too hard for some pupils, who disengage.', { i: -1, r: -1 }, 'bad', 'scaffolding'));
      const scaffold = c.prev.some(function (x) { return x === 'lecture' || x === 'video'; }) || c.openingId === 'story';
      if (!scaffold) o.push(L('Pupils meet the material cold and skim it.', { t: -1 }, 'bad', 'sourcing'));
      if (c.has('depth')) o.push(L('You model asking who wrote it, why, and for whom.', { t: 1 }, 'good', 'sourcing'));
      if (c.flags.sourceBonus) o.push(L('The opening story’s source anchors the enquiry.', { t: 1 }, 'good', 'sourcing'));
      return o;
    } });
  def({ id: 'roleplay', cat: 'slot', name: 'Role play or debate', blurb: 'Crown, sailors, Indigenous leaders: argue it out.',
    d: { i: 2, r: 1, t: 1, v: 1 }, prep: 2, energy: 2, topic: [0.5, 0.8, 1, 1.5],
    fx(c) {
      const o = [];
      if (c.has('sources')) o.push(L('Lines grounded in sources keep the role play honest.', { t: 1 }, 'good', 'roleplay'));
      else if (c.skill < 4 && !c.has('design')) o.push(L('Invented details turn into “facts”.', { k: -1 }, 'bad', 'roleplay'));
      if (c.comp.quiet > 0.33 && !c.has('design')) o.push(L('Some pupils are pushed on stage and shrink.', { r: -1 }, 'bad', 'participation'));
      if (c.w === 4) o.push(L('Weighing the Crown, the sailors and Indigenous peoples brings the present into the room.', { v: 2 }, 'good', 'roleplay'));
      if (c.w === 1) o.push(L('A role play on a background topic feels forced.', {}, 'bad', 'roleplay'));
      if (c.size >= 28 && !c.has('design')) o.push(L('With thirty pupils the noise climbs and control slips.', { r: -1 }, 'bad', 'roleplay'));
      if (c.size <= 15) o.push(L('A small cast means everyone gets a part.', { r: 1 }, 'good', 'participation'));
      return o;
    } });

  // In-lesson assessment
  def({ id: 'quiz', cat: 'slot', name: 'Mini quiz', blurb: 'Ten questions on paper. Shows what pupils actually know.',
    d: { i: -1, k: 2 }, mark: 0.2, reveals: [{ v: 'k', noise: 0 }], assess: true,
    fx(c) {
      const o = [];
      if (c.prevId === 'lecture' || c.prevId === 'video') o.push(L('Retrieval right after teaching strengthens memory.', { k: 1 }, 'good', 'retrieval'));
      if (c.comp.weak > 0.35) o.push(L('Low scores sting for pupils who struggle.', { i: -1 }, 'bad', 'assessment'));
      o.push(L('You now see exactly what the class remembers. It tells you little about their thinking.', {}, 'info', 'assessment'));
      return o;
    } });
  def({ id: 'exit', cat: 'slot', name: 'Exit ticket and questioning', blurb: 'A quick check as pupils leave.',
    d: { r: 1, k: 1 }, mark: 0.2, reveals: [{ v: 'k', noise: 1.5 }], assess: true,
    fx(c) {
      const o = [];
      if (c.skill >= 3 || c.has('guide')) o.push(L('You cold-call across the room, not just the confident hands.', {}, 'good', 'assessment'));
      else if (c.comp.quiet > 0.33 || c.size >= 28) o.push(L(c.size >= 28 ? 'In a crowd of thirty, a few loud answers make the whole class look better than it is.' : 'Quiet pupils say little, so the picture looks rosier than it is.', {}, 'bad', 'assessment', { bias: 1.5 }));
      return o;
    } });

  // Homework
  def({ id: 'recall', cat: 'homework', name: 'Learn and recall', blurb: 'Fill-in, key terms and dates.',
    d: { i: -1, k: 2 }, mark: 0.5, reveals: [{ v: 'k', noise: 1.5 }],
    fx(c) {
      const o = [];
      if (c.comp.weak > 0.35) o.push(L('Pupils who struggle gain most from clear recall tasks.', { k: 1 }, 'good', 'homework'));
      if (c.lessonUsed('quiz')) o.push(L('Practising before a quiz lifts the scores.', { k: 1 }, 'good', 'retrieval'));
      if ((c.S.usage.recall || []).length >= 2) o.push(L('History is becoming “just learning stuff” for them.', { i: -1 }, 'bad', 'homework'));
      return o;
    } });
  def({ id: 'sourceq', cat: 'homework', name: 'Source questions', blurb: 'Analyse one extract at home.',
    d: { k: 1, t: 2 }, mark: 1, reveals: [{ v: 't', noise: 1.5 }], feedbackCost: 1,
    requires(a) { return a.has('sources') || a.has('slides_web'); },
    fx(c) {
      const o = [];
      if (c.lessonUsed('sources')) o.push(L('You practised this in class, so it transfers.', { t: 1 }, 'good', 'sourcing'));
      if (c.feedback === 'comments') o.push(L('Your written comments make pupils feel seen.', { r: 1 }, 'good', 'feedback'));
      else o.push(L('Model answers only: pupils learn the formula, not the thinking.', { t: -1 }, 'bad', 'feedback'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('Some pupils cannot start and feel defeated.', { r: -1 }, 'bad', 'scaffolding'));
      return o;
    } });
  def({ id: 'essay', cat: 'homework', name: 'Short essay (practice)', blurb: 'An argument with evidence. For practice and feedback, not marks.',
    d: { i: -1, k: 1, t: 2, v: 1 }, mark: 2, reveals: [{ v: 't', noise: 1.5 }, { v: 'v', noise: 1.5 }], feedbackCost: 1,
    fx(c) {
      const o = [];
      if (c.feedback === 'comments') o.push(L('Individual comments show pupils how to improve.', { t: 1, r: 1 }, 'good', 'feedback'));
      else o.push(L('Score only: pupils learn little about how to improve.', { t: -1 }, 'bad', 'feedback'));
      if (c.comp.weak > 0.35 && !c.has('guide')) o.push(L('Weaker pupils cannot get words on the page and lose confidence.', { r: -1 }, 'bad', 'scaffolding'));
      return o;
    } });
  def({ id: 'project', cat: 'homework', name: 'Mini project', blurb: 'Trace where one food on your plate really came from.',
    d: { i: 1, r: 1, t: 1, v: 2 }, prep: 1, mark: 2, reveals: [{ v: 'v', noise: 0.5 }],
    fx(c) {
      const o = [];
      if (c.openingId === 'question') o.push(L('It links neatly to the opening question.', { v: 1 }, 'good', 'project'));
      if (c.comp.weak > 0.35 && !c.has('design')) o.push(L('Home resources differ widely, and some pupils cannot do it.', { r: -1 }, 'bad', 'project'));
      o.push(L('Pupils will present next lesson.', {}, 'info', 'project', { rapportBonus: 1 }));
      return o;
    } });

  // Post assessment
  def({ id: 'essay_test', cat: 'post', name: 'Graded essay', blurb: 'A marked piece of extended writing.',
    d: { i: -1, r: -1, k: 1, t: 1 }, mark: 2, reveals: [{ v: 't', noise: 0 }], assess: true,
    fx(c) {
      const o = [];
      if (c.has('guide') || c.has('design')) o.push(L('You published the mark scheme first, so it feels fair.', { r: 1, t: 1 }, 'good', 'assessment'));
      else if (c.comp.weak > 0.35) o.push(L('Weaker pupils score low and their confidence takes a knock.', { i: -1, r: -1 }, 'bad', 'assessment'));
      o.push(L('You can now see how pupils really reason.', {}, 'info', 'assessment'));
      return o;
    } });

  const SLOT_IDS = Object.keys(O).filter(function (k) { return O[k].cat === 'slot'; });

  /* ---------- events ---------- */
  const EV = {
    welfare: { id: 'welfare', title: 'A worrying remark', tag: 'Safeguarding',
      text: 'After class a pupil says something that worries you about their welfare at home. Your school’s policy is clear: tell the Designated Safeguarding Lead today.',
      options: [{ id: 'report', label: 'Report to the Designated Safeguarding Lead today', blocks: 1.5, energy: -1, passion: -0.3,
        result: 'You pass on exactly what you heard and when. The DSL takes it from here. It is not yours to investigate.', note: 'safeguarding' }],
      mandatory: true },
    behaviour: { id: 'behaviour', title: 'A pupil keeps disrupting', tag: 'Behaviour',
      text: 'One pupil has been calling out and distracting others for two lessons. How do you respond?',
      options: [
        { id: 'restorative', label: 'Talk to the pupil privately after class', blocks: 1, energy: -0.5, d: { r: 1 }, result: 'The pupil is calmer next lesson and a little warmer towards you.', note: 'behaviour' },
        { id: 'refer', label: 'Refer to the head of year', blocks: 0.5, d: { r: -0.5 }, result: 'It works, but pupils see you passing the buck.', note: 'behaviour' },
        { id: 'ignore', label: 'Hope it settles by itself', blocks: 0, passion: -0.5, d: { i: -1 }, result: 'It does not. The disruption spreads and the mood dips.', note: 'behaviour' }] },
    parent: { id: 'parent', title: 'An email from a parent', tag: 'Parents',
      text: 'A parent writes: “Is this much homework really necessary?” The tone is sharp.',
      options: [
        { id: 'reply', label: 'Reply carefully yourself', blocks: 1, passion: -0.3, d: { r: 0.5 }, result: 'A polite, specific reply calms things down.', note: 'parent' },
        { id: 'mentor', label: 'Ask your mentor to help with the wording', blocks: 0.5, skill: 0.2, result: 'Your mentor explains school policy and sharpens your reply.', note: 'parent' },
        { id: 'ignore', label: 'Leave it for now', blocks: 0, passion: -0.5, d: { r: -1 }, result: 'The parent escalates to the head of year. Trust takes a dent.', note: 'parent' }] },
    cover: { id: 'cover', title: 'Can you cover a lesson?', tag: 'Cover',
      text: 'A colleague is ill and the department needs cover for a free period.',
      options: [
        { id: 'accept', label: 'Say yes', blocks: 2, passion: -0.3, skill: 0.4, result: 'You gain classroom experience and goodwill, at a cost to your week.', note: 'workload' },
        { id: 'decline', label: 'Politely decline', blocks: 0, passion: 0.2, result: 'Your mentor understands. You protect your time.', note: 'workload' }] },
    tech: { id: 'tech', title: 'The IT is unreliable', tag: 'Technology',
      text: 'The projector and Wi-Fi are unreliable this week. Anything that depends on screens may stutter unless you have your own materials.',
      options: [{ id: 'ok', label: 'Understood', blocks: 0, result: 'You note it and plan accordingly.', note: 'tech' }], flag: 'tech' },
    observation: { id: 'observation', title: 'Your mentor will observe', tag: 'Observation',
      text: 'Your mentor will watch this lesson and give feedback. A good lesson lifts your spirits. A poor one weighs on you.',
      options: [{ id: 'ok', label: 'Understood', blocks: 0, result: 'You will be observed this week.', note: null }], flag: 'observed' }
  };

  /* ---------- classes ---------- */
  const CLASSES = {
    small: { id: 'small', name: 'Small and quiet', size: 12, comp: { weak: 0.17, quiet: 0.5, active: 0.33 }, start: { i: 4.5, r: 4.5, k: 1.5, t: 1.5, v: 1 },
      blurb: 'Twelve pupils. Polite, watchful and slow to volunteer. In a room this small, everyone notices everything you do.' },
    big: { id: 'big', name: 'Big and lively', size: 30, comp: { weak: 0.3, quiet: 0.12, active: 0.58 }, start: { i: 6, r: 3.5, k: 1, t: 1, v: 1 },
      blurb: 'Thirty pupils. Loud, quick and easily led. Plenty of energy, and marking piles up fast.' },
    mixed: { id: 'mixed', name: 'Mixed ability', size: 24, comp: { weak: 0.4, quiet: 0.28, active: 0.32 }, start: { i: 5, r: 4, k: 1, t: 1, v: 1 },
      blurb: 'Twenty-four pupils. Some are confident already, some are far behind. A few will need extra support to get started.' }
  };
  const FLOOR = { k: 5, t: 4 };

  /* ---------- game creation ---------- */
  function createGame(classId, seed) {
    const C = CLASSES[classId];
    const S = {
      seed: (seed == null ? Math.floor(Math.random() * 1e9) : seed) >>> 0,
      classId: classId, size: C.size, week: 1,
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
  function validate(S, plan) {
    const errs = [];
    const has = function (a) { return (plan.prep || []).indexOf(a) >= 0; };
    if (!plan.opening) errs.push('Choose an opening.');
    if (!plan.slots || plan.slots.some(function (s) { return !s; })) errs.push('Fill all three lesson slots.');
    [plan.opening].concat(plan.slots || []).concat([plan.homework, plan.post]).forEach(function (id) {
      if (id && O[id].requires && !O[id].requires({ has: has })) errs.push(O[id].name + ' needs a source pack (or web slides).');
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
    const fit = has('design') ? 1.1 : (has('base') || has('depth') ? 1 : 0.9);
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
    runItem(plan.opening, ctx, -1);
    plan.slots.forEach(function (id, idx) { runItem(id, ctx, idx); });
    const afterLesson = Object.assign({}, W);
    if (plan.homework) runItem(plan.homework, ctx, 3);
    if (plan.post) runItem(plan.post, ctx, 3);
    // creativity gamble: several student-centred activities with no content anchor
    const CENTRED = ['kahoot', 'video', 'roleplay', 'discussion'];
    const centred = plan.slots.filter(function (id) { return CENTRED.indexOf(id) >= 0; }).length + (plan.homework === 'project' ? 1 : 0);
    const anchored = plan.slots.some(function (id) { return id === 'lecture' || id === 'sources'; }) || has('depth');
    if (centred >= 2 && !anchored) {
      const pClick = (has('design') || has('guide')) ? 0.45 : 0.35, pFlat = (has('design') || has('guide')) ? 0.30 : 0.25;
      const roll = rnd(S); let out = 'flop';
      if (roll < pClick) out = 'click'; else if (roll < pClick + pFlat) out = 'flat';
      let ln;
      if (out === 'click') ln = L('It clicks. Pupils are still talking about it in the corridor.', applyItemD(W, { i: 2, r: 1.5, k: 1.5, t: 2.5, v: 1.5 }), 'good', 'creative');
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
    if (W.i >= 7) rep.signals.push('Pupils are leaning in. The room buzzes.');
    else if (W.i <= 3.5) rep.signals.push('Heads drop and there are glances at the clock.');
    if (W.r >= 6.5) rep.signals.push('Pupils joke with you and ask questions freely.');
    else if (W.r <= 3) rep.signals.push('The atmosphere is guarded, and few pupils volunteer.');
    if (W.k < 3) rep.signals.push('Many pupils struggle to recall the key terms.');
    else if (W.k >= 6) rep.signals.push('Most pupils answer factual questions confidently.');
    if (W.t < 3) rep.signals.push('Answers stay at “what happened”, rarely “why”.');
    else if (W.t >= 5.5) rep.signals.push('A few pupils start challenging each other’s reasoning.');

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
    rows.push({ label: 'Pupils’ knowledge', actual: S.cls.k, target: FLOOR.k, ok: S.cls.k >= FLOOR.k });
    rows.push({ label: 'Pupils’ historical thinking', actual: S.cls.t, target: FLOOR.t, ok: S.cls.t >= FLOOR.t });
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
        else if (id === 'kahoot' || id === 'video' || id === 'roleplay') P.engage++;
        else if (id === 'sources' || id === 'discussion') P.inquire++;
        else if (id === 'quiz' || id === 'exit') P.checks++;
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
  const CENT = {"F": ["prep", "ot", "life", "depthW", "designW", "borrowedW", "transmit", "engage", "inquire", "hwNone", "restor", "i", "r", "k", "t"], "mu": [4.667600694444442, 1.0267416666666682, 13.207891666666624, 1.04375, 1.2246666666666666, 0.45408333333333334, 3.2595, 3.54225, 2.031416666666667, 1.0403333333333333, 0.40258333333333335, 4.208983333333327, 5.41207500000002, 5.454691666666642, 4.766975000000032], "sd": [1.8497519617367697, 1.5545189136963888, 7.940844428489899, 1.2389522212920732, 1.3453097133793983, 0.8961352175766504, 3.1445709441757503, 3.253569569566157, 2.2970480326531955, 1.1966090525377444, 0.5805256189150242, 2.172335756139078, 1.8816278497101864, 1.9638681198572328, 1.7018960562008683], "cent": {"Slacker": [-1.5442930116401632, -0.6604883720747093, 2.060457819989247, -0.8424457231381436, -0.9103232173878401, 2.5954974439644096, 1.2441018937456714, -0.31931595266462875, -0.8843596815519279, 2.3535952091959254, -0.3891588231521896, -1.0400402701478184, -1.158965449518921, 0.1329731177089811, -1.6474615609558958], "Idol": [-0.5096197535607926, -0.6181387211612993, 0.5083348968342676, -0.8424457231381436, -0.9103232173878401, 0.3469528488205773, -0.8711840338898937, 2.0555116025663454, -0.6304105585727461, 0.7588109065983915, 0.8309997887229926, 1.4322601794898633, 0.06710058705432066, -2.260772140675146, -1.1438076136166477], "Grinder": [1.5313070363147052, 1.8510067485495931, -1.399459688039747, 0.8390826663591486, 0.6865829165437513, -0.5067129652166501, -0.4477028371520342, -0.5949106948376762, 0.12926010359640253, -0.7426541398646404, -0.15948190797568576, -0.07103720786741072, 0.34292558617938096, 0.11693334412057425, 1.0309237121781607], "Artiste": [-0.4996334296620581, -0.6346497243022239, 0.4279907966890735, -0.8424457231381436, 0.8191422309973488, -0.5067129652166501, -0.9660565422955002, 1.5079079234157904, 0.336047246593736, 0.0011142597747407208, 0.2740332694199644, 1.625447013284171, 1.1054745320585198, -1.4828855549008824, 0.03585706646279661], "Textbook": [-1.5343817728835276, -0.6604883720747093, 1.8564912669038234, -0.8424457231381436, -0.9103232173878401, -0.5067129652166501, 1.521299222774334, -0.7885441753979209, -0.8843596815519279, -0.43762552652938835, -0.16809479229480478, -1.7526372964708858, -0.32148138827054606, 1.5495651851041394, -1.5279869710756908]}};
  const TYPES = {
    slacker: { name: 'Clock-Out Champ', tag: 'Bell rings. Lanyard off. Legend.',
      mentor: 'Your timing is immaculate. Every lesson ends exactly when you do. What did pupils take away?',
      pupil: 'Class is chill. We finish early. We never really talk about anything.',
      colleague: 'Never stays for a meeting. Never causes a problem. We genuinely don’t know what you do.',
      blind: 'Efficient is not the same as effective. Minimal prep means minimal thinking for pupils.' },
    idol: { name: 'Pupil Magnet', tag: 'Everyone loves you. Nobody can say what happened in 1492.',
      mentor: 'The corridor lights up when you walk by. Now, what did they learn?',
      pupil: 'Best teacher ever!! Wait, what was the lesson about again?',
      colleague: 'Your pupils are the loudest in the corridor. They’re also the ones asking us what you taught them.',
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
      mentor: 'Content is accurate and clear. Pupils are asleep.',
      pupil: 'He knows everything. Honestly, same energy every lesson.',
      colleague: 'Reliable. Nobody has ever complained. Nobody has ever asked for more.',
      blind: 'Knowledge without thinking: pupils can recall it, but they can’t argue with it.' },
    hex: { name: 'Built Different', tag: 'Slept 8 hours. Pupils learn. We need to talk.',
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
    if (P.unpreparedW > 0) mentor.push('In ' + (P.unpreparedW === 1 ? 'one lesson' : P.unpreparedW + ' lessons') + ' the plan looked thin and pupils noticed.');
    if (P.mentorObsPositive > 0) mentor.push('Your observed lesson was a real strength.');
    else if (S.history.some(function (h) { return h.observation === -1; })) mentor.push('The observed lesson did not show your best. Plan for observations.');
    if (P.checks === 0) mentor.push('You never checked what pupils had learned. How would you know?');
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
    const pupils = [{ who: 'A lively pupil', text: lively }, { who: 'A quiet pupil', text: quiet }, { who: 'A pupil who struggles', text: weak }];

    // colleagues
    const colleagues = [T.colleague];
    if (P.cover > 0) colleagues.push('Thanks for covering a lesson. People noticed.');
    if (P.behaviour.restorative > 0) colleagues.push('The pupil you spoke to privately has turned a corner.');
    if (P.behaviour.ignore > 0) colleagues.push('Head of year says one behaviour issue was left to simmer. It spread.');
    else if (P.behaviour.refer > 0 && !P.behaviour.restorative) colleagues.push('You referred a behaviour issue on. Fair, but pupils saw it.');
    if (P.parent.ignore > 0) colleagues.push('A parent’s email sat too long and the head of year had to step in.');
    if (P.borrowedW >= 2) colleagues.push('Someone’s old slides turned up in your lessons. Bring biscuits.');
    if (S.eventLog.some(function (e) { return e.id === 'welfare'; })) colleagues.push('You passed on the safeguarding concern the same day. Exactly right.');

    return { status: ev.status, pass: ev.pass, head: { key: headKey, name: T.name, tag: T.tag }, blend: bl, style: TYPES[top].name,
      rating: rating, mentor: mentor, pupils: pupils, colleagues: colleagues, blind: T.blind, rows: ev.rows };
  }

  const api = { VARS: VARS, LABEL: LABEL, HIDDEN: HIDDEN, WEEKS: WEEKS, ASSETS: ASSETS, OPTIONS: O, EVENTS: EV, CLASSES: CLASSES, FLOOR: FLOOR, profile: profile, NOTES: NOTES, SLOT_IDS: SLOT_IDS,
    TOTAL_BLOCKS: TOTAL_BLOCKS, MAX_OVERTIME: MAX_OVERTIME,
    createGame: createGame, budget: budget, validate: validate, resolveWeek: resolveWeek, advance: advance, evaluate: evaluate, openingText: function (w, id) { return WEEKS[w - 1].openings[id]; }, rnd: rnd, report: report, TYPES: TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : this);
