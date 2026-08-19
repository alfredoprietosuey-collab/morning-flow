const exercises = [
  { name: 'Lymphatic Hops', video: 'videos/01-lymphatic-hops.mp4' },
  { name: 'Body Wave', video: 'videos/02-body-wave.mp4' },
  { name: 'Arm Swings', video: 'videos/03-arm-swings.mp4' },
  { name: 'Trunk Twists', video: 'videos/04-trunk-twists.mp4' },
  { name: 'Dead Arms', video: 'videos/05-dead-arms.mp4' },
  { name: 'Golf Swings', video: 'videos/06-golf-swings.mp4' },
  { name: 'March Slap', video: 'videos/07-march-slap.mp4' },
  { name: 'Trunk Twists II', video: 'videos/08-trunk-twists-ii.mp4' },
  { name: 'Ballerina', video: 'videos/09-ballerina.mp4' },
  { name: 'Swing Step Backs', video: 'videos/10-swing-step-backs.mp4' },
  { name: 'Chop Lunges', video: 'videos/11-chop-lunges.mp4' },
  { name: 'Horse Stance', video: 'videos/12-horse-stance.mp4' }
];

const EXERCISE_SECONDS = 60;
const BREAK_SECONDS = 5;

const els = {
  startScreen: document.querySelector('#startScreen'),
  workoutScreen: document.querySelector('#workoutScreen'),
  finishScreen: document.querySelector('#finishScreen'),
  startBtn: document.querySelector('#startBtn'),
  restartBtn: document.querySelector('#restartBtn'),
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
  phase: 'exercise',
  running: false,
  remainingMs: EXERCISE_SECONDS * 1000,
  endAt: 0,
  lastBeepSecond: null
};

let timerId = null;
let audioContext = null;
let wakeLock = null;

function phaseDurationMs() {
  return (state.phase === 'exercise' ? EXERCISE_SECONDS : BREAK_SECONDS) * 1000;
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
    const breaksAfter = exercisesAfter;
    return currentRemaining + (exercisesAfter * EXERCISE_SECONDS) + (breaksAfter * BREAK_SECONDS);
  }
  const nextIndex = state.current + 1;
  const exercisesIncludingNext = exercises.length - nextIndex;
  const breaksAfterThis = Math.max(0, exercisesIncludingNext - 1);
  return currentRemaining + (exercisesIncludingNext * EXERCISE_SECONDS) + (breaksAfterThis * BREAK_SECONDS);
}

function setVideo(index) {
  const item = exercises[index];
  if (!item) return;
  if (!els.video.src.endsWith(item.video)) {
    els.video.src = item.video;
    els.video.load();
  }
  els.video.play().catch(() => {});
}

function render() {
  const isBreak = state.phase === 'break';
  const shownIndex = isBreak ? Math.min(state.current + 1, exercises.length - 1) : state.current;
  const item = exercises[shownIndex];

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
    els.timer.textContent = formatTime(state.remainingMs);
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
  timerId = setInterval(tick, 100);
  els.video.play().catch(() => {});
  render();
}

function pauseClock() {
  if (!state.running) return;
  state.remainingMs = Math.max(0, state.endAt - Date.now());
  state.running = false;
  clearInterval(timerId);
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
  state.remainingMs = EXERCISE_SECONDS * 1000;
  state.lastBeepSecond = null;
  setVideo(state.current);
  startClock();
}

function startBreak() {
  state.phase = 'break';
  state.remainingMs = BREAK_SECONDS * 1000;
  state.lastBeepSecond = null;
  setVideo(state.current + 1);
  startClock();
}

function advancePhase() {
  clearInterval(timerId);
  beep(920, 0.12);

  if (state.phase === 'exercise') {
    if (state.current >= exercises.length - 1) {
      finishWorkout();
    } else {
      startBreak();
    }
  } else {
    startExercise(state.current + 1);
  }
}

function goPrevious() {
  const target = state.phase === 'break' ? state.current : Math.max(0, state.current - 1);
  startExercise(target);
}

function goNext() {
  if (state.phase === 'break') {
    startExercise(Math.min(state.current + 1, exercises.length - 1));
  } else if (state.current < exercises.length - 1) {
    startExercise(state.current + 1);
  } else {
    finishWorkout();
  }
}

function finishWorkout() {
  clearInterval(timerId);
  state.running = false;
  els.video.pause();
  els.workoutScreen.classList.add('hidden');
  els.finishScreen.classList.remove('hidden');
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
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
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

els.startBtn.addEventListener('click', beginWorkout);
els.restartBtn.addEventListener('click', beginWorkout);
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

render();
