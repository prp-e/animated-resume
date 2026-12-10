import { Vector3, MathUtils } from './vendor/three.module.min.js';
import { buildWorld, ground, sites, spawn } from './world.js';
import { quests } from './records.js';

const byId = (id) => document.getElementById(id);
const canvas = byId('world');
const overlay = byId('overlay');
const start = byId('start');
const dialogs = ['field-note', 'journal', 'map', 'reset'].map(byId);
const coarse = matchMedia('(pointer: coarse)').matches;
const storageKey = 'ashen-reach.journey.v1';
const keys = new Set();
const trailIds = quests.map(({ id }) => id);
const cameraDirection = new Vector3();
const targetDirection = new Vector3();
const markerPosition = new Vector3();
const bearings = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const questById = new Map(quests.map((quest) => [quest.id, quest]));
const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
let world;
let running = false;
let entered = false;
let drag = null;
let pendingLock = false;
let hadLock = false;
let lockUnavailable = false;
let activeTarget = null;
let tracking = null;
let pulse = 0;
let saved = loadProgress();

function loadProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    const collected = trailIds.filter((id) => data.collected.includes(id));
    return { collected, complete: data.complete === true && collected.length === trailIds.length };
  } catch {
    return { collected: [], complete: false };
  }
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    // The adventure remains playable when browser storage is unavailable.
  }
}

function exitLock() {
  if (document.pointerLockElement === canvas) document.exitPointerLock();
}

function requestLock() {
  if (coarse || lockUnavailable || pendingLock || document.pointerLockElement === canvas) return;
  if (!canvas.requestPointerLock) {
    lockUnavailable = true;
    updateControlText();
    return;
  }
  pendingLock = true;
  try {
    const request = canvas.requestPointerLock();
    if (request?.catch) request.catch(onLockError);
  } catch {
    onLockError();
  }
}

function onLockError() {
  pendingLock = false;
  lockUnavailable = true;
  updateControlText();
}

function updateControlText() {
  byId('controls').textContent = document.pointerLockElement === canvas
    ? 'WASD move  ·  Shift sprint  ·  E / click use  ·  Esc pause'
    : 'WASD move  ·  Drag or ← → look  ·  E use  ·  Esc pause';
}

function clearInput() {
  keys.clear();
  drag = null;
}

function positionPlayer() {
  world.camera.position.set(spawn.x, ground(spawn.x, spawn.z) + 1.68, spawn.z);
  world.camera.rotation.set(-.018, 0, 0, 'YXZ');
}

function showOverlay() {
  running = false;
  clearInput();
  exitLock();
  overlay.hidden = false;
  byId('hud').hidden = true;
  byId('reticle').hidden = true;
  byId('action-hint').hidden = true;
  byId('objective').hidden = true;
  byId('controls').hidden = true;
  byId('touch-controls').hidden = true;
  document.querySelectorAll('.marker').forEach((marker) => { marker.hidden = true; });
  byId('intro-title').textContent = entered ? 'Journey paused' : 'The Ashen Reach';
  byId('intro-kicker').textContent = entered ? 'Ashen Reach' : 'A first-person résumé';
  byId('intro-identity').hidden = entered;
  byId('intro-copy').textContent = entered
    ? 'Return to the valley when you’re ready.'
    : 'A snowstorm has snuffed out the summit beacon. Walk the valley, recover four embers, and discover the engineer’s work along the way.';
  byId('start-controls').textContent = coarse ? 'Hold the arrows to walk · Drag the view to look · Tap Use near an ember' : 'WASD to move · Mouse to look · E to interact';
  start.textContent = entered ? 'Resume exploration' : saved.collected.length > 0 ? 'Return to the valley' : 'Enter the Reach';
  byId('reset-open').hidden = !entered && saved.collected.length === 0;
}

function play({ capture = false } = {}) {
  entered = true;
  overlay.hidden = true;
  byId('hud').hidden = false;
  byId('reticle').hidden = false;
  byId('objective').hidden = false;
  byId('controls').hidden = coarse;
  byId('touch-controls').hidden = !coarse;
  running = true;
  canvas.focus({ preventScroll: true });
  updateControlText();
  if (capture) requestLock();
}

function openDialog(dialog) {
  if (dialogs.some((item) => item.open)) return;
  clearInput();
  dialog.showModal();
  exitLock();
}

function player() { return world.camera.position; }

function objectiveSite() {
  const preferred = sites.find((site) => site.id === tracking);
  if (preferred) return preferred;
  return sites.find((site) => site.id !== 'summit' && !saved.collected.includes(site.id)) ?? sites.at(-1);
}

function updateProgress() {
  world.updateEmbers(saved.collected, saved.complete);
  byId('count').textContent = saved.collected.length + ' / ' + trailIds.length;
  Array.from(byId('embers').children).forEach((icon, index) => {
    icon.classList.toggle('found', index < saved.collected.length);
  });
  const title = byId('objective-title');
  if (saved.complete) title.textContent = 'The beacon is alight';
  else if (saved.collected.length === trailIds.length) title.textContent = 'Climb to the summit beacon';
  else title.textContent = 'Recover the four embers';
}

function resumeRecords(records) {
  return records.map(([name, description, id]) => {
    const article = document.createElement('article');
    article.className = 'record';
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = 'resume.html#' + id;
    link.textContent = name;
    const body = document.createElement('p');
    body.textContent = description;
    heading.append(link);
    article.append(heading, body);
    return article;
  });
}

function fieldNote(target, fresh) {
  const art = byId('note-art');
  const records = byId('note-records');
  const quest = questById.get(target.id);
  art.src = 'art/' + target.id + '.webp';
  byId('note-location').textContent = target.name;
  byId('note-title').textContent = target.beacon ? 'The Reach is alight' : fresh ? 'Ember recovered' : quest.section;
  byId('note-intro').textContent = target.beacon
    ? 'The fire catches. Far below, the four lanterns answer through the snow. Your journal holds the records you recovered across the Reach.'
    : quest.reward;
  records.replaceChildren(...(quest ? resumeRecords(quest.records) : []));
  if (target.beacon) {
    const resume = document.createElement('a');
    resume.href = 'resume.html';
    resume.textContent = 'Read the full résumé';
    records.append(resume);
  }
  openDialog(byId('field-note'));
}

function showJournal() {
  const entries = quests.filter((quest) => saved.collected.includes(quest.id)).map((quest) => {
    const entry = document.createElement('section');
    entry.className = 'journal-section';
    const heading = document.createElement('h3');
    heading.textContent = quest.section;
    entry.append(heading, ...resumeRecords(quest.records));
    return entry;
  });
  if (!entries.length) {
    const message = document.createElement('p');
    message.textContent = 'Approach a marked ember and use it to recover the records for that landmark.';
    entries.push(message);
  }
  byId('journal-entries').replaceChildren(...entries);
  openDialog(byId('journal'));
}

function pinPosition(element, x, z) {
  element.style.setProperty('--x', MathUtils.clamp(50 + x * 2, 4, 96) + '%');
  element.style.setProperty('--y', MathUtils.clamp(12 + (z + 51) * 1.18, 5, 95) + '%');
}

function showMap() {
  const pins = [];
  const descriptions = [];
  sites.forEach((site, index) => {
    const pin = document.createElement('button');
    pin.className = 'map-pin';
    pin.classList.toggle('selected', objectiveSite().id === site.id);
    pin.type = 'button';
    const done = saved.collected.includes(site.id) || site.id === 'summit' && saved.complete;
    pin.setAttribute('aria-label', 'Track ' + site.name + (done ? ', complete' : ''));
    pin.textContent = done ? '✓' : index + 1;
    pinPosition(pin, site.x, site.z);
    pin.addEventListener('click', () => {
      tracking = site.id;
      byId('map').close();
      requestLock();
      byId('announcement').textContent = 'Tracking ' + site.name;
    });
    pins.push(pin);
    const description = document.createElement('span');
    description.textContent = (index + 1) + '. ' + site.name;
    descriptions.push(description);
  });
  byId('map-pins').replaceChildren(...pins);
  byId('map-legend').replaceChildren(...descriptions);
  pinPosition(byId('you-pin'), player().x, player().z);
  openDialog(byId('map'));
}

function lineClear(target, distance) {
  for (let d = .38; d < distance - .90; d += .26) {
    const scale = d / distance;
    const x = MathUtils.lerp(player().x, target.position.x, scale);
    const z = MathUtils.lerp(player().z, target.position.z, scale);
    if (!world.canWalk(x, z)) return false;
  }
  return true;
}

function findTarget() {
  world.camera.getWorldDirection(cameraDirection);
  let nearest = 5.2;
  let match = null;
  for (const target of world.targets) {
    targetDirection.subVectors(target.position, player());
    const distance = targetDirection.length();
    if (distance >= nearest || distance < .001) continue;
    const aim = targetDirection.dot(cameraDirection) / distance;
    if (aim < (distance < 2.8 ? .14 : .976) || !lineClear(target, distance)) continue;
    nearest = distance;
    match = target;
  }
  return match;
}

function use() {
  if (!running || dialogs.some((dialog) => dialog.open)) return;
  const target = findTarget();
  pulse = 1;
  if (!target) return;

  if (target.beacon && saved.collected.length < trailIds.length) {
    const remaining = trailIds.length - saved.collected.length;
    byId('announcement').textContent = 'The beacon needs ' + remaining + ' more ' + (remaining === 1 ? 'ember.' : 'embers.');
    return;
  }

  const fresh = target.beacon ? !saved.complete : !saved.collected.includes(target.id);
  if (target.beacon) saved.complete = true;
  else if (fresh) saved.collected.push(target.id);
  if (tracking === target.id) tracking = null;
  persist();
  updateProgress();
  fieldNote(target, fresh);
}

function rotate(dx, dy) {
  world.camera.rotation.y -= dx;
  world.camera.rotation.x = MathUtils.clamp(world.camera.rotation.x - dy, -1.42, 1.42);
}

function walk(delta) {
  const forward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'));
  const sideways = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
  const turning = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
  if (turning) rotate(turning * delta * 1.85, 0);
  if (!forward && !sideways) return false;
  const pace = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 7.7 : 4.65;
  const step = pace * delta / Math.hypot(forward, sideways);
  const sine = Math.sin(world.camera.rotation.y);
  const cosine = Math.cos(world.camera.rotation.y);
  const x = player().x + (sideways * cosine - forward * sine) * step;
  const z = player().z + (-sideways * sine - forward * cosine) * step;
  if (world.canWalk(x, player().z)) player().x = x;
  if (world.canWalk(player().x, z)) player().z = z;
  player().y = MathUtils.lerp(player().y, ground(player().x, player().z) + 1.68, 1 - Math.exp(-delta * 14));
  return true;
}

function createMarkers() {
  for (const target of world.targets) {
    const marker = document.createElement('div');
    marker.className = 'marker';
    marker.hidden = true;
    const label = document.createElement('span');
    label.textContent = target.name;
    const shape = document.createElement('i');
    shape.textContent = '◇';
    marker.append(label, shape);
    byId('markers').append(marker);
    target.marker = marker;
  }
}

function updateHud() {
  const current = objectiveSite();
  const camera = world.camera;
  const heading = -camera.rotation.y;
  const aim = Math.atan2(current.x - player().x, player().z - current.z);
  const distance = Math.round(Math.hypot(current.x - player().x, current.z - player().z));
  byId('heading').textContent = bearings[((Math.round(heading * 4 / Math.PI) % 8) + 8) % 8];
  byId('direction-arrow').style.transform = 'rotate(' + (aim - heading) + 'rad)';
  byId('distance').textContent = distance + ' m';
  byId('objective-detail').textContent = (saved.complete ? 'Explore the valley' : 'Tracking ' + current.name);
  activeTarget = findTarget();
  const hint = byId('action-hint');
  hint.hidden = !activeTarget;
  byId('reticle').classList.toggle('ready', Boolean(activeTarget) || pulse > .2);
  if (activeTarget) {
    const count = trailIds.length - saved.collected.length;
    let action = activeTarget.activated ? 'Read record' : 'Recover ember';
    if (activeTarget.beacon) action = count ? 'Requires ' + count + ' more ' + (count === 1 ? 'ember' : 'embers') : saved.complete ? 'Read the final record' : 'Light the beacon';
    hint.textContent = (activeTarget.beacon && count > 0 ? '' : coarse ? 'Use · ' : 'E · ') + action;
  }

  for (const target of world.targets) {
    const x = target.x;
    const z = target.z;
    markerPosition.set(x, ground(x, z) + (target.beacon ? 4.9 : 6.35), z + 1.0);
    const projection = markerPosition.project(camera);
    const range = Math.hypot(x - player().x, z - player().z);
    const tracked = target.id === current.id;
    const visible = projection.z < 1 && projection.z > -1 && Math.abs(projection.x) < .84 && Math.abs(projection.y) < .78 && range > 4.5;
    target.marker.hidden = !visible || (!tracked && (range > 23 || target.activated)) || Boolean(activeTarget);
    if (!target.marker.hidden) {
      const px = (projection.x * .5 + .5) * canvas.clientWidth;
      const py = (.5 - projection.y * .5) * canvas.clientHeight;
      target.marker.style.transform = 'translate(' + px + 'px, ' + py + 'px) translateX(-50%)';
    }
  }
}

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  world.renderer.setSize(width, height, false);
  world.camera.aspect = width / Math.max(height, 1);
  world.camera.updateProjectionMatrix();
}

function setupInput() {
  canvas.tabIndex = -1;
  start.addEventListener('click', () => play({ capture: true }));
  byId('menu-open').addEventListener('click', showOverlay);
  byId('map-open').addEventListener('click', showMap);
  byId('journal-open').addEventListener('click', showJournal);
  byId('touch-use').addEventListener('click', use);
  byId('reset-open').addEventListener('click', () => {
    byId('reset').returnValue = '';
    openDialog(byId('reset'));
  });

  byId('reset').addEventListener('close', () => {
    if (byId('reset').returnValue !== 'reset') return;
    saved = { collected: [], complete: false };
    tracking = null;
    entered = false;
    persist();
    updateProgress();
    positionPlayer();
    showOverlay();
    start.focus();
  });
  for (const dialog of dialogs.filter((element) => element.id !== 'reset')) {
    dialog.addEventListener('submit', () => {
      if (running) requestLock();
    });
    dialog.addEventListener('close', () => {
      if (running) canvas.focus({ preventScroll: true });
    });
  }

  document.addEventListener('pointerlockerror', onLockError);
  document.addEventListener('pointerlockchange', () => {
    pendingLock = false;
    updateControlText();
    const locked = document.pointerLockElement === canvas;
    const modal = dialogs.some((dialog) => dialog.open);
    if (!locked) {
      clearInput();
      if (hadLock && running && !modal) {
        showOverlay();
        start.focus();
      }
    } else if (!running || modal) exitLock();
    hadLock = locked;
  });
  document.addEventListener('mousemove', (event) => {
    if (running && document.pointerLockElement === canvas) rotate(event.movementX * .0024, event.movementY * .0024);
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (!running || event.button !== 0) return;
    if (document.pointerLockElement === canvas) {
      use();
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, travel: 0 };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    rotate(dx * .005, dy * .005);
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.travel += Math.hypot(dx, dy);
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.travel < 5) {
      if (findTarget()) use();
      else if (event.pointerType === 'mouse') requestLock();
    }
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  for (const control of document.querySelectorAll('[data-move]')) {
    const code = control.dataset.move;
    control.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      control.setPointerCapture(event.pointerId);
      keys.add(code);
    });
    control.addEventListener('lostpointercapture', () => keys.delete(code));
  }

  window.addEventListener('keydown', (event) => {
    if (!running || dialogs.some((dialog) => dialog.open)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (movementKeys.has(event.code)) {
      event.preventDefault();
      keys.add(event.code);
    } else if (!event.repeat) {
      if (event.code === 'KeyE') use();
      if (event.code === 'KeyM') showMap();
      if (event.code === 'KeyJ') showJournal();
      if (event.code === 'Escape') {
        showOverlay();
        start.focus();
      }
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', clearInput);
  window.addEventListener('resize', resize);
}

function initialize() {
  try {
    world = buildWorld(canvas);
  } catch (error) {
    start.textContent = '3D is unavailable on this device';
    byId('intro-copy').textContent = 'Browser support for WebGL 2 is required to enter the valley. You can still read the full résumé here.';
    byId('start-controls').hidden = true;
    console.error('Ashen Reach could not start', error);
    return;
  }

  let previous = 0;
  let time = 0;
  createMarkers();
  positionPlayer();
  resize();
  updateProgress();
  setupInput();
  showOverlay();
  start.disabled = false;
  world.renderer.setAnimationLoop((now) => {
    const delta = Math.min((now - previous) / 1000, .05);
    previous = now;
    const active = running && !dialogs.some((dialog) => dialog.open);
    const moving = active && walk(delta);
    time += delta;
    pulse = Math.max(0, pulse - delta * 3);
    world.update(time, delta, moving, running);
    world.renderer.render(world.scene, world.camera);
    if (active) updateHud();
  });
}

initialize();
