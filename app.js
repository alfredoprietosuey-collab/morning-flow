const morningExercises = [
  { name: 'Lymphatic Hops', video: 'videos/01-lymphatic-hops.mp4', loopStart: 0.35 },
  { name: 'Body Wave', video: 'videos/02-body-wave.mp4', loopStart: 0.45 },
  { name: 'Arm Swings', video: 'videos/03-arm-swings.mp4', loopStart: 0.35 },
  { name: 'Trunk Twists', video: 'videos/04-trunk-twists.mp4', loopStart: 0.45 },
  { name: 'Dead Arms', video: 'videos/05-dead-arms.mp4', loopStart: 0.45 },
  { name: 'Golf Swings', video: 'videos/06-golf-swings.mp4', loopStart: 0.45 },
  { name: 'March Slap', video: 'videos/07-march-slap.mp4', loopStart: 0.50 },
  { name: 'Trunk Twists II', video: 'videos/08-trunk-twists-ii.mp4', loopStart: 0.45 },
  { name: 'Ballerina', video: 'videos/09-ballerina.mp4', loopStart: 0.45 },
  { name: 'Swing Step Backs', video: 'videos/10-swing-step-backs.mp4', loopStart: 0.55 },
  { name: 'Chop Lunges', video: 'videos/11-chop-lunges.mp4', loopStart: 0.55 },
  { name: 'Horse Stance', video: 'videos/12-horse-stance.mp4', loopStart: 0.45 }
];

const routines = {
  morning: {
    name: 'Morning Flow', exercises: morningExercises, exerciseSeconds: 60, breakSeconds: 5,
    heading: 'One minute.<br />One movement.',
    description: '60 seconds per exercise with a 5-second preview break before the next movement.',
    finishDescription: '12 exercises. 12 minutes of movement.',
    streakKey: 'morningFlowCompletions'
  },
  fuerte: {
    name: 'Fuerte Flow', exerciseSeconds: 40, breakSeconds: 15,
    heading: 'Fuerza con bandas',
    description: 'Espalda, pecho y brazos. Haz repeticiones controladas durante 40 segundos y descansa 15 entre ejercicios.',
    finishDescription: 'Has completado 7 ejercicios de fuerza con bandas.',
    streakKey: 'fuerteFlowCompletions',
    exercises: [
      { name: 'Remo con banda', guide: 'Pisa el centro de la banda con ambos pies. Inclina un poco el torso y lleva los codos hacia atrás.' },
      { name: 'Press de pecho', guide: 'Pasa la banda por detrás de la parte alta de la espalda. Empuja las manos al frente y vuelve despacio.' },
      { name: 'Aperturas con banda', guide: 'Sujeta la banda frente al pecho. Separa las manos con los codos ligeramente flexionados.' },
      { name: 'Curl de bíceps', guide: 'Pisa la banda y mantén los codos cerca del cuerpo. Sube las manos hacia los hombros y baja despacio.' },
      { name: 'Press de hombros', guide: 'Pisa la banda, empieza con las manos a la altura de los hombros y empuja hacia arriba.' },
      { name: 'Extensión de tríceps', guide: 'Sujeta un extremo de la banda a la altura del pecho. Con la otra mano estira hacia abajo sin mover el codo. Cambia de brazo a mitad.' },
      { name: 'Elevaciones laterales', guide: 'Pisa la banda y empieza con las manos a los lados. Eleva los brazos hasta la altura de los hombros y baja despacio.' }
    ]
  },
  belly: {
    name: 'Belly Flow', repetitions: 20, breakSeconds: 10,
    heading: 'Core sentado',
    description: 'Haz 20 repeticiones por ejercicio, con 10 segundos de descanso entre ejercicios. En los movimientos laterales, hacer los dos lados cuenta como una repetición.',
    finishDescription: 'Has completado los 3 ejercicios de Belly Flow.',
    streakKey: 'bellyFlowCompletions',
    exercises: [
      { name: 'Aperturas de piernas en V', video: 'videos/belly-v.mp4', guide: 'Empieza con las piernas juntas entre los bloques. Elévalas, ábrelas hacia los lados y vuelve a juntarlas en el centro.' },
      { name: 'Elevaciones laterales con piernas juntas', video: 'videos/belly-together.mp4', guide: 'Lleva las dos piernas juntas por encima de un bloque, vuelve al centro y repite hacia el otro lado.' },
      { name: 'Elevaciones alternas de pierna', video: 'videos/belly-alternate.mp4', guide: 'Con una pierna en el centro, pasa la otra por encima del bloque de su lado y tráela de vuelta. Alterna izquierda y derecha.' }
    ]
  }
};

let routine = routines.morning;
let exercises = routine.exercises;

const els = {
  startScreen: document.querySelector('#startScreen'),
  workoutScreen: document.querySelector('#workoutScreen'),
  finishScreen: document.querySelector('#finishScreen'),
  startBtn: document.querySelector('#startBtn'),
  restartBtn: document.querySelector('#restartBtn'),
  completeBtn: document.querySelector('#completeBtn'),
  startStreak: document.querySelector('#startStreak span'),
  streakCount: document.querySelector('#streakCount'),
  streakUnit: document.querySelector('#streakUnit'),
  weekRow: document.querySelector('#weekRow'),
  streakMessage: document.querySelector('#streakMessage'),
  todayBadge: document.querySelector('#todayBadge'),
  video: document.querySelector('#exerciseVideo'),
  exerciseName: document.querySelector('#exerciseName'),
  timer: document.querySelector('#timer'),
  counter: document.querySelector('#counter'),
  phaseLabel: document.querySelector('#phaseLabel'),
  breakOverlay: document.querySelector('#breakOverlay'),
  nextExerciseName: document.querySelector('#nextExerciseName'),
  breakCountdown: document.querySelector('#breakCountdown'),
  progressBar: document.querySelector('#progressBar'),
  remainingLabel: document.querySelector('#remainingLabel'),
  statusLabel: document.querySelector('#statusLabel'),
  prevBtn: document.querySelector('#prevBtn'),
  nextBtn: document.querySelector('#nextBtn'),
  pauseBtn: document.querySelector('#pauseBtn'),
  fullscreenBtn: document.querySelector('#fullscreenBtn')
};

let state = {
  current: 0,
  completedReps: 0,
  phase: 'exercise',
  running: false,
  remainingMs: routine.exerciseSeconds * 1000,
  endAt: 0,
  lastBeepSecond: null
};

let timerId = null;
let audioContext = null;
let wakeLock = null;
let activeVideoIndex = 0;

function phaseDurationMs() {
  return (state.phase === 'exercise' ? routine.exerciseSeconds : routine.breakSeconds) * 1000;
}

function formatTime(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatCompact(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')} left`;
}

function totalRemainingSeconds() {
  const currentRemaining = Math.max(0, Math.ceil(state.remainingMs / 1000));
  if (state.phase === 'exercise') {
    const exercisesAfter = exercises.length - state.current - 1;
    return currentRemaining + (exercisesAfter * routine.exerciseSeconds) + (exercisesAfter * routine.breakSeconds);
  }
  const nextIndex = state.current + 1;
  const exercisesIncludingNext = exercises.length - nextIndex;
  const breaksAfterThis = Math.max(0, exercisesIncludingNext - 1);
  return currentRemaining + (exercisesIncludingNext * routine.exerciseSeconds) + (breaksAfterThis * routine.breakSeconds);
}

function cleanLoopStart(index = activeVideoIndex) {
  return exercises[index]?.loopStart || 0;
}

function seekToCleanStart() {
  if (!Number.isFinite(els.video.duration) || els.video.duration <= 0) return;
  const maxStart = Math.max(0, els.video.duration - 0.15);
  els.video.currentTime = Math.min(cleanLoopStart(), maxStart);
}

function setVideo(index) {
  const item = exercises[index];
  if (!item) return;
  activeVideoIndex = index;
  els.video.classList.toggle('hidden', !item.video);
  if (!item.video) {
    if (els.video.hasAttribute('src')) {
      els.video.removeAttribute('src');
      els.video.load();
    }
    return;
  }

  if (els.video.getAttribute('src') !== item.video) {
    els.video.src = item.video;
    els.video.load();
  } else {
    seekToCleanStart();
    if (state.running) els.video.play().catch(() => {});
  }
}

function isRepExercise() {
  return routine.repetitions && state.phase === 'exercise';
}

function render() {
  const isBreak = state.phase === 'break';
  const shownIndex = isBreak ? Math.min(state.current + 1, exercises.length - 1) : state.current;
  const item = exercises[shownIndex];

  const guide = document.querySelector('#exerciseGuide');
  guide.classList.toggle('hidden', isBreak || !item.guide || Boolean(item.video));
  guide.textContent = item.guide || '';
  els.exerciseName.textContent = item.name;
  els.counter.textContent = `${String(shownIndex + 1).padStart(2, '0')} / ${String(exercises.length).padStart(2, '0')}`;
  els.phaseLabel.textContent = isBreak ? 'BREAK' : 'EXERCISE';
  els.statusLabel.textContent = state.running ? (isBreak ? 'Get ready' : 'Move') : 'Paused';
  els.pauseBtn.textContent = state.running ? 'Pause' : 'Resume';

  if (isBreak) {
    els.breakOverlay.classList.remove('hidden');
    els.nextExerciseName.textContent = item.name;
    els.breakCountdown.textContent = Math.max(1, Math.ceil(state.remainingMs / 1000));
    els.timer.textContent = `00:${String(Math.max(0, Math.ceil(state.remainingMs / 1000))).padStart(2, '0')}`;
  } else {
    els.breakOverlay.classList.add('hidden');
    els.timer.textContent = isRepExercise()
      ? `${Math.min(state.completedReps + 1, routine.repetitions)} / ${routine.repetitions}`
      : formatTime(state.remainingMs);
  }

  if (routine.repetitions) {
    const progress = isBreak ? 1 - state.remainingMs / phaseDurationMs() : state.completedReps / routine.repetitions;
    els.progressBar.style.width = `${progress * 100}%`;
    els.remainingLabel.textContent = isBreak ? 'Descanso' : 'Repetición';
    return;
  }

  const elapsed = phaseDurationMs() - state.remainingMs;
  const progress = Math.min(100, Math.max(0, (elapsed / phaseDurationMs()) * 100));
  els.progressBar.style.width = `${progress}%`;
  els.remainingLabel.textContent = formatCompact(totalRemainingSeconds());
}

function startClock() {
  state.running = true;
  state.endAt = Date.now() + state.remainingMs;
  clearInterval(timerId);
  if (!isRepExercise()) timerId = setInterval(tick, 100);
  if (exercises[activeVideoIndex].video) els.video.play().catch(() => {});
  render();
}

function pauseClock() {
  if (!state.running) return;
  state.remainingMs = Math.max(0, state.endAt - Date.now());
  state.running = false;
  clearInterval(timerId);
  els.video.pause();
  render();
}

function tick() {
  if (!state.running) return;
  state.remainingMs = Math.max(0, state.endAt - Date.now());

  const seconds = Math.ceil(state.remainingMs / 1000);
  if (seconds <= 3 && seconds >= 1 && seconds !== state.lastBeepSecond) {
    beep(seconds === 1 ? 760 : 620, 0.08);
    state.lastBeepSecond = seconds;
  }

  render();
  if (state.remainingMs <= 0) advancePhase();
}

function startExercise(index) {
  state.current = Math.max(0, Math.min(index, exercises.length - 1));
  state.phase = 'exercise';
  state.completedReps = 0;
  state.remainingMs = (routine.exerciseSeconds || 0) * 1000;
  state.lastBeepSecond = null;
  setVideo(state.current);
  startClock();
}

function startBreak() {
  state.phase = 'break';
  state.remainingMs = routine.breakSeconds * 1000;
  state.lastBeepSecond = null;
  setVideo(state.current + 1);
  startClock();
}

function advancePhase() {
  clearInterval(timerId);
  beep(920, 0.12);
  if (state.phase === 'exercise') {
    if (state.current >= exercises.length - 1) finishWorkout();
    else startBreak();
  } else {
    startExercise(state.current + 1);
  }
}

function goPrevious() {
  const target = state.phase === 'break' ? state.current : Math.max(0, state.current - 1);
  startExercise(target);
}

function goNext() {
  if (state.phase === 'break') startExercise(Math.min(state.current + 1, exercises.length - 1));
  else if (state.current < exercises.length - 1) startExercise(state.current + 1);
  else finishWorkout();
}

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getCompletions() {
  try {
    const parsed = JSON.parse(localStorage.getItem(routine.streakKey) || '[]');
    return Array.isArray(parsed) ? [...new Set(parsed)].sort() : [];
  } catch (_) {
    return [];
  }
}

function saveCompletions(days) {
  localStorage.setItem(routine.streakKey, JSON.stringify([...new Set(days)].sort()));
}

function getStreak(days = getCompletions()) {
  const completed = new Set(days);
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!completed.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (completed.has(dateKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function renderStreak() {
  const days = getCompletions();
  const completed = new Set(days);
  const streak = getStreak(days);
  const today = dateKey();
  const doneToday = completed.has(today);

  els.startStreak.textContent = streak;
  els.streakCount.textContent = streak;
  els.streakUnit.textContent = streak === 1 ? 'day' : 'days';
  els.completeBtn.textContent = doneToday ? '✓ Completed today' : '✓ Mark today complete';
  els.completeBtn.disabled = doneToday;
  els.completeBtn.classList.toggle('is-complete', doneToday);
  els.todayBadge.classList.toggle('is-complete', doneToday);
  els.streakMessage.textContent = doneToday ? 'Nice. Come back tomorrow to keep it alive.' : 'Check off today and start your streak.';

  els.weekRow.innerHTML = '';
  const formatter = new Intl.DateTimeFormat('en', { weekday: 'short' });
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - offset);
    const key = dateKey(d);
    const isDone = completed.has(key);
    const day = document.createElement('div');
    day.className = `week-day${isDone ? ' done' : ''}${key === today ? ' today' : ''}`;
    day.innerHTML = `<span>${formatter.format(d).slice(0, 1)}</span><div>${isDone ? '✓' : ''}</div>`;
    els.weekRow.appendChild(day);
  }
}

function markTodayComplete() {
  const days = getCompletions();
  const today = dateKey();
  if (!days.includes(today)) {
    days.push(today);
    saveCompletions(days);
    beep(1220, 0.16);
    setTimeout(() => beep(1480, 0.18), 170);
  }
  renderStreak();
}

function finishWorkout() {
  clearInterval(timerId);
  state.running = false;
  els.video.pause();
  els.workoutScreen.classList.add('hidden');
  els.finishScreen.classList.remove('hidden');
  wakeLock?.release().catch(() => {});
  renderStreak();
  beep(1040, 0.18);
  setTimeout(() => beep(1240, 0.2), 220);
}

function initAudio() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioContext = new AudioCtx();
  }
  if (audioContext?.state === 'suspended') audioContext.resume();
}

function beep(frequency = 700, duration = 0.08) {
  if (!audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.13, audioContext.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration + 0.02);
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
  } catch (_) {}
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  } catch (_) {}
}

function beginWorkout() {
  initAudio();
  requestWakeLock();
  els.startScreen.classList.add('hidden');
  els.finishScreen.classList.add('hidden');
  els.workoutScreen.classList.remove('hidden');
  startExercise(0);
}

// We deliberately do not use the native `loop` attribute. Each source clip contains
// a fraction of a second from the previous Instagram segment. When a clip ends, we
// jump back to the first clean frame of that exercise instead of frame 0.
els.video.loop = false;
els.video.removeAttribute('loop');
els.video.addEventListener('loadedmetadata', () => {
  seekToCleanStart();
  if (state.running) els.video.play().catch(() => {});
});
els.video.addEventListener('ended', () => {
  if (!state.running || !els.video.ended) return;
  if (isRepExercise()) {
    state.completedReps += 1;
    if (state.completedReps === routine.repetitions) {
      advancePhase();
      return;
    }
    render();
  }
  seekToCleanStart();
  els.video.play().catch(() => {});
});

const routineMenu = document.querySelector('#routineMenu');
const menuBtn = document.querySelector('#menuBtn');

function selectRoutine(key) {
  routine = routines[key];
  exercises = routine.exercises;
  const seconds = exercises.length * (routine.exerciseSeconds || 0) + (exercises.length - 1) * routine.breakSeconds;
  const duration = formatTime(seconds * 1000).replace(/^0/, '');
  const isMorning = key === 'morning';
  els.workoutScreen.classList.toggle('rep-workout', Boolean(routine.repetitions));
  document.querySelector('#routineTitle').textContent = routine.name.toUpperCase();
  const heading = document.querySelector('#routineHeading');
  heading.innerHTML = routine.heading;
  document.querySelector('#routineMeta').textContent = `${exercises.length} ${isMorning ? 'EXERCISES' : 'EJERCICIOS'} · ${routine.repetitions ? `${routine.repetitions} REPETICIONES CADA UNO` : duration}`;
  document.querySelector('#routineDescription').textContent = routine.description;
  document.querySelector('#finishHeading').innerHTML = isMorning ? '12:55.<br />Done.' : routine.repetitions ? '¡Hecho!' : `${duration}.<br />¡Hecho!`;
  document.querySelector('#finishDescription').textContent = routine.finishDescription;
  document.querySelector('#bellyDemo').classList.toggle('hidden', key !== 'belly');
  renderStreak();
  routineMenu.classList.add('hidden');
  menuBtn.classList.remove('hidden');
  els.startScreen.classList.remove('hidden');
  heading.focus();
}

document.querySelectorAll('[data-routine]').forEach(button => {
  button.addEventListener('click', () => selectRoutine(button.dataset.routine));
});

menuBtn.addEventListener('click', () => {
  clearInterval(timerId);
  state.running = false;
  els.video.pause();
  wakeLock?.release().catch(() => {});
  els.startScreen.classList.add('hidden');
  els.workoutScreen.classList.add('hidden');
  els.finishScreen.classList.add('hidden');
  menuBtn.classList.add('hidden');
  routineMenu.classList.remove('hidden');
  routineMenu.querySelector('h1').focus();
});

els.startBtn.addEventListener('click', beginWorkout);
els.restartBtn.addEventListener('click', beginWorkout);
els.completeBtn.addEventListener('click', markTodayComplete);
els.pauseBtn.addEventListener('click', () => state.running ? pauseClock() : startClock());
els.prevBtn.addEventListener('click', goPrevious);
els.nextBtn.addEventListener('click', goNext);
els.fullscreenBtn.addEventListener('click', toggleFullscreen);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.running) requestWakeLock();
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

renderStreak();
render();
