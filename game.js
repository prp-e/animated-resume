const byId = (id) => document.getElementById(id);
const scene = byId('scene');
const title = byId('scene-title');
const actions = byId('scene-actions');
const feedback = byId('feedback');
const journal = byId('journal');
const reset = byId('reset');
const storageKey = 'ashen-reach.journey.v1';
const questIds = quests.map(({ id }) => id);
const destinations = [...quests, { id: 'summit', label: 'The Summit Beacon', section: 'Finale', glyph: '✦' }];

function readJourney() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const collected = questIds.filter((id) => saved.collected.includes(id));
    const complete = saved.complete === true && collected.length === quests.length;
    return { collected, complete, started: saved.started === true || collected.length > 0 };
  } catch {
    return { collected: [], complete: false, started: false };
  }
}

let journey = readJourney();
let place = 'reach';
let stepIndex = 0;

function saveJourney() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(journey));
  } catch {
    // The full adventure is still playable if storage is unavailable.
  }
}

function button(label, handler, className = 'button primary') {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = label;
  element.addEventListener('click', handler);
  return element;
}

function resumeLink(label, anchor = '') {
  const element = document.createElement('a');
  element.className = 'button quiet';
  element.href = 'resume.html' + anchor;
  element.textContent = label;
  return element;
}

function updateTrail() {
  const total = journey.collected.length;
  byId('progress-label').textContent = total + ' of ' + quests.length + ' embers found';
  byId('journal-count').textContent = total + '/' + quests.length;
  byId('reset-link').hidden = !journey.started;

  Array.from(byId('embers').children).forEach((ember, index) => {
    ember.classList.toggle('lit', index < total);
  });

  byId('trail-stops').replaceChildren(...destinations.map((destination) => {
    const { id, label, section, glyph } = destination;
    const complete = journey.collected.includes(id) || (id === 'summit' && journey.complete);
    const locked = id === 'summit' && total < quests.length;
    const stop = button('', () => visit(id), 'stop');
    stop.dataset.place = id;
    stop.disabled = locked;
    if (place === id) stop.setAttribute('aria-current', 'location');
    stop.classList.toggle('discovered', complete);

    const symbol = document.createElement('span');
    symbol.className = 'stop-symbol';
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = complete ? '✓' : glyph;
    const name = document.createElement('span');
    name.className = 'stop-name';
    name.textContent = label;
    const state = document.createElement('small');
    state.textContent = complete ? section + ' · complete' : locked ? 'Requires all four embers' : section;
    stop.append(symbol, name, state);
    return stop;
  }));
}

function jumpToTrail() {
  byId('trail-title').focus();
}

function nextDestination() {
  return quests.find(({ id }) => !journey.collected.includes(id))?.id ?? 'summit';
}

function renderScene(location, heading, description, controls, status = '') {
  const changingPlace = scene.dataset.place !== place;
  if (changingPlace) {
    scene.dataset.place = place;
    scene.classList.remove('arriving');
    requestAnimationFrame(() => scene.classList.add('arriving'));
  }

  byId('scene-location').textContent = '✦  ' + location;
  title.textContent = heading;
  byId('scene-description').textContent = description;
  byId('scene-coordinate').hidden = place !== 'reach';
  byId('scene-identity').hidden = place !== 'reach';
  actions.replaceChildren(...controls);
  feedback.textContent = status;
  feedback.hidden = !status;
  title.focus();
}

function showOpening(focus = true) {
  const label = journey.complete ? 'Return to the summit' : journey.started ? 'Continue the journey' : 'Begin the journey';
  const controls = [button(label, () => visit(nextDestination())), resumeLink('Skip to résumé')];
  if (focus) renderScene('An interactive résumé', 'The Ashen Reach', 'The summit beacon has gone dark. Follow four trails through the mountains, recover its embers, and discover the work of the engineer who left them behind.', controls);
  else actions.replaceChildren(...controls);
}

function showJournal() {
  const unlocked = quests.filter(({ id }) => journey.collected.includes(id));
  byId('journal-description').textContent = unlocked.length
    ? 'Records you’ve recovered along the trail.'
    : 'Finish a stop on the trail to add its résumé records here.';

  const entries = unlocked.map(({ label, section, records }) => {
    const entry = document.createElement('section');
    entry.className = 'journal-entry';
    const heading = document.createElement('h3');
    heading.textContent = section;
    const location = document.createElement('p');
    location.className = 'entry-place';
    location.textContent = label;
    entry.append(heading, location);

    for (const [name, description, anchor] of records) {
      const record = document.createElement('article');
      const recordTitle = document.createElement('h4');
      const link = document.createElement('a');
      link.textContent = name;
      link.href = 'resume.html#' + anchor;
      const body = document.createElement('p');
      body.textContent = description;
      recordTitle.append(link);
      record.append(recordTitle, body);
      entry.append(record);
    }
    return entry;
  });

  byId('journal-entries').replaceChildren(...entries, resumeLink('Open full résumé'));
  journal.showModal();
}

function showReward(quest, announce = false) {
  const next = nextDestination();
  renderScene(
    quest.label,
    announce ? 'Ember recovered' : quest.section,
    quest.reward,
    [
      button(next === 'summit' ? 'Climb to the beacon' : 'Follow the next trail', () => visit(next)),
      button('Read field journal', showJournal, 'button quiet'),
      button('Choose a trail', jumpToTrail, 'button quiet'),
    ],
    announce ? quest.section + ' added to your journal.' : '',
  );
}

function showChallenge(quest, notice = '') {
  const step = quest.steps[stepIndex];
  const choices = step.options.map((option, index) => button(option, () => {
    if (index !== step.answer) {
      feedback.hidden = false;
      feedback.textContent = 'Try again. ' + step.hint;
      return;
    }
    stepIndex += 1;
    if (stepIndex < quest.steps.length) {
      showChallenge(quest, 'You found the first answer.');
      return;
    }
    journey.collected.push(quest.id);
    saveJourney();
    updateTrail();
    showReward(quest, true);
  }, 'button choice'));

  renderScene(quest.label + ' / ' + (stepIndex + 1) + ' of ' + quest.steps.length, quest.section, step.text, [
    ...choices,
    button('Get a hint', () => {
      feedback.hidden = false;
      feedback.textContent = step.hint;
    }, 'button quiet'),
  ], notice);
}

function showSummit() {
  if (journey.complete) {
    renderScene('The Summit Beacon', 'The Reach is alight', 'Fire rolls up the beacon. One by one, the windows in the valley answer. Your field journal now holds the records you gathered on the mountain.', [
      button('Open your journal', showJournal),
      resumeLink('Read the full résumé'),
    ], 'Journey complete. All four embers recovered.');
    return;
  }
  renderScene('The Northern Range', 'The Summit Beacon', 'At the top of the last stair, the valley lies quiet under snow. Place your four embers in the basin and raise the fire.', [
    button('Light the beacon', () => {
      journey.complete = true;
      saveJourney();
      updateTrail();
      showSummit();
    }),
    button('Back to the trail map', jumpToTrail, 'button quiet'),
  ]);
}

function visit(id) {
  if (id === 'summit' && journey.collected.length < quests.length) return;
  place = id;
  journey.started = true;
  saveJourney();
  updateTrail();

  if (id === 'summit') {
    showSummit();
    return;
  }

  const quest = quests.find((candidate) => candidate.id === id);
  if (journey.collected.includes(id)) {
    showReward(quest);
    return;
  }

  stepIndex = 0;
  renderScene(quest.section, quest.label, quest.setup, [
    button('Help the keeper', () => showChallenge(quest)),
    button('Back to the trail map', jumpToTrail, 'button quiet'),
  ]);
}

byId('map-link').hidden = false;
byId('map-link').addEventListener('click', jumpToTrail);
byId('journal-link').hidden = false;
byId('journal-link').addEventListener('click', showJournal);
byId('reset-link').addEventListener('click', () => {
  reset.returnValue = '';
  reset.showModal();
});
reset.addEventListener('close', () => {
  if (reset.returnValue !== 'reset') return;
  journey = { collected: [], complete: false, started: false };
  place = 'reach';
  saveJourney();
  updateTrail();
  showOpening();
});

updateTrail();
showOpening(false);
