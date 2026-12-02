/* ============================================================================
   FitOne — iPhone Gym & Daily Challenge PWA Engine
   Zero-dependency, offline-first, timestamp-accurate timers, localStorage sync
   ============================================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'fitone_pwa_state_v1';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 76; // r=76 => 477.522

  // --------------------------------------------------------------------------
  // Built-in Catalogs
  // --------------------------------------------------------------------------

  const DAILY_CHALLENGES = [
    {
      id: 'explosive-pushups',
      title: '50 EXPLOSIVE PUSH-UPS',
      movement: 'EXPLOSIVE PUSH-UPS',
      muscle: 'Chest & Triceps',
      sets: 5,
      targetReps: 10,
      unit: 'REPS',
      restSec: 45,
      tip: 'Brace your core, lower your chest with control, and drive up fast with locked-in posture.'
    },
    {
      id: 'air-squats',
      title: '75 POWER AIR SQUATS',
      movement: 'POWER AIR SQUATS',
      muscle: 'Quads & Glutes',
      sets: 5,
      targetReps: 15,
      unit: 'REPS',
      restSec: 45,
      tip: 'Sit hips back and down below parallel, keep knees tracking over toes, drive through midfoot.'
    },
    {
      id: 'core-plank',
      title: '5 × 45S PLANK CIRCUIT',
      movement: 'FOREARM PLANK HOLD',
      muscle: 'Core Stability',
      sets: 5,
      targetReps: 45,
      unit: 'SECS',
      restSec: 30,
      tip: 'Squeeze glutes, tuck ribs slightly, and keep a straight line from crown of head to heels.'
    },
    {
      id: 'walking-lunges',
      title: '60 WALKING LUNGES',
      movement: 'ALTERNATING LUNGES',
      muscle: 'Legs & Balance',
      sets: 5,
      targetReps: 12,
      unit: 'REPS',
      restSec: 45,
      tip: 'Take a controlled stride, gently kiss the back knee near the floor, and push through the front heel.'
    },
    {
      id: 'burpee-finisher',
      title: '40 ATHLETIC BURPEES',
      movement: 'ATHLETIC BURPEES',
      muscle: 'Full Body Conditioning',
      sets: 5,
      targetReps: 8,
      unit: 'REPS',
      restSec: 60,
      tip: 'Keep a steady breathing rhythm; land softly with bent knees on every jump.'
    },
    {
      id: 'mountain-climbers',
      title: '150 MOUNTAIN CLIMBERS',
      movement: 'MOUNTAIN CLIMBERS',
      muscle: 'Core & Cardio',
      sets: 5,
      targetReps: 30,
      unit: 'REPS',
      restSec: 35,
      tip: 'Stack shoulders directly over wrists and drive knees rapidly without bouncing your hips.'
    },
    {
      id: 'diamond-pushups',
      title: '40 DIAMOND PUSH-UPS',
      movement: 'DIAMOND PUSH-UPS',
      muscle: 'Triceps & Inner Chest',
      sets: 5,
      targetReps: 8,
      unit: 'REPS',
      restSec: 45,
      tip: 'Keep elbows tucked close to your ribs and press evenly through your palms.'
    },
    {
      id: 'glute-bridges',
      title: '75 GLUTE BRIDGES',
      movement: 'SINGLE / DOUBLE GLUTE BRIDGES',
      muscle: 'Posterior Chain',
      sets: 5,
      targetReps: 15,
      unit: 'REPS',
      restSec: 35,
      tip: 'Pause for a full second at peak hip extension and avoid overarching your lower back.'
    },
    {
      id: 'pike-pushups',
      title: '45 PIKE PUSH-UPS',
      movement: 'PIKE PUSH-UPS',
      muscle: 'Shoulders & Upper Chest',
      sets: 5,
      targetReps: 9,
      unit: 'REPS',
      restSec: 50,
      tip: 'Hinge hips high into an inverted V and lower the top of your head slightly forward of your hands.'
    },
    {
      id: 'jump-squats',
      title: '50 JUMP SQUATS',
      movement: 'EXPLOSIVE JUMP SQUATS',
      muscle: 'Lower Body Power',
      sets: 5,
      targetReps: 10,
      unit: 'REPS',
      restSec: 50,
      tip: 'Absorb every landing silently into a quarter squat before exploding upward again.'
    }
  ];

  const EXERCISE_LIBRARY = [
    // Chest
    { name: 'Barbell Bench Press', muscle: 'Chest' },
    { name: 'Incline Dumbbell Press', muscle: 'Chest' },
    { name: 'Dumbbell Bench Press', muscle: 'Chest' },
    { name: 'Cable Chest Fly', muscle: 'Chest' },
    { name: 'Machine Chest Press', muscle: 'Chest' },
    { name: 'Weighted Dips', muscle: 'Chest' },
    { name: 'Push-Ups', muscle: 'Chest' },
    // Back
    { name: 'Deadlift', muscle: 'Back' },
    { name: 'Pull-Ups', muscle: 'Back' },
    { name: 'Lat Pulldown', muscle: 'Back' },
    { name: 'Seated Cable Row', muscle: 'Back' },
    { name: 'Barbell Bent-Over Row', muscle: 'Back' },
    { name: 'One-Arm Dumbbell Row', muscle: 'Back' },
    { name: 'Chest-Supported Row', muscle: 'Back' },
    { name: 'Face Pulls', muscle: 'Back' },
    // Legs
    { name: 'Barbell Back Squat', muscle: 'Legs' },
    { name: 'Goblet Squat', muscle: 'Legs' },
    { name: 'Romanian Deadlift', muscle: 'Legs' },
    { name: 'Leg Press', muscle: 'Legs' },
    { name: 'Bulgarian Split Squat', muscle: 'Legs' },
    { name: 'Walking Lunges', muscle: 'Legs' },
    { name: 'Leg Extension', muscle: 'Legs' },
    { name: 'Lying Leg Curl', muscle: 'Legs' },
    { name: 'Hip Thrust', muscle: 'Legs' },
    { name: 'Standing Calf Raise', muscle: 'Legs' },
    // Shoulders
    { name: 'Overhead Barbell Press', muscle: 'Shoulders' },
    { name: 'Seated Dumbbell Shoulder Press', muscle: 'Shoulders' },
    { name: 'Dumbbell Lateral Raise', muscle: 'Shoulders' },
    { name: 'Cable Lateral Raise', muscle: 'Shoulders' },
    { name: 'Rear Delt Fly', muscle: 'Shoulders' },
    { name: 'Arnold Press', muscle: 'Shoulders' },
    // Arms
    { name: 'Barbell Bicep Curl', muscle: 'Arms' },
    { name: 'Dumbbell Bicep Curl', muscle: 'Arms' },
    { name: 'Hammer Curls', muscle: 'Arms' },
    { name: 'Incline Dumbbell Curl', muscle: 'Arms' },
    { name: 'Tricep Rope Pushdown', muscle: 'Arms' },
    { name: 'Overhead Tricep Extension', muscle: 'Arms' },
    { name: 'Skull Crushers', muscle: 'Arms' },
    // Core
    { name: 'Hanging Leg Raise', muscle: 'Core' },
    { name: 'Cable Crunch', muscle: 'Core' },
    { name: 'Ab Wheel Rollout', muscle: 'Core' },
    { name: 'Plank Hold (sec)', muscle: 'Core' },
    { name: 'Russian Twists', muscle: 'Core' },
    // Cardio / Conditioning
    { name: 'Kettlebell Swing', muscle: 'Cardio' },
    { name: 'Sled Push', muscle: 'Cardio' },
    { name: 'Assault Bike (cal)', muscle: 'Cardio' },
    { name: 'Rowing Erg (500m)', muscle: 'Cardio' }
  ];

  const DEFAULT_ROUTINES = [
    {
      id: 'push-day',
      emoji: '🔥',
      name: 'Push Day',
      focus: 'Chest, Shoulders & Triceps',
      exercises: [
        { name: 'Barbell Bench Press', muscle: 'Chest', defaultSets: 4, defaultReps: 8, defaultWeight: 135 },
        { name: 'Incline Dumbbell Press', muscle: 'Chest', defaultSets: 3, defaultReps: 10, defaultWeight: 50 },
        { name: 'Seated Dumbbell Shoulder Press', muscle: 'Shoulders', defaultSets: 3, defaultReps: 10, defaultWeight: 40 },
        { name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', defaultSets: 3, defaultReps: 15, defaultWeight: 15 },
        { name: 'Tricep Rope Pushdown', muscle: 'Arms', defaultSets: 3, defaultReps: 12, defaultWeight: 45 }
      ]
    },
    {
      id: 'pull-day',
      emoji: '⚡',
      name: 'Pull Day',
      focus: 'Back, Rear Delts & Biceps',
      exercises: [
        { name: 'Lat Pulldown', muscle: 'Back', defaultSets: 4, defaultReps: 10, defaultWeight: 110 },
        { name: 'Seated Cable Row', muscle: 'Back', defaultSets: 4, defaultReps: 10, defaultWeight: 105 },
        { name: 'One-Arm Dumbbell Row', muscle: 'Back', defaultSets: 3, defaultReps: 10, defaultWeight: 55 },
        { name: 'Face Pulls', muscle: 'Back', defaultSets: 3, defaultReps: 15, defaultWeight: 35 },
        { name: 'Dumbbell Bicep Curl', muscle: 'Arms', defaultSets: 3, defaultReps: 12, defaultWeight: 30 }
      ]
    },
    {
      id: 'leg-day',
      emoji: '🦵',
      name: 'Leg Day',
      focus: 'Quads, Hamstrings & Calves',
      exercises: [
        { name: 'Barbell Back Squat', muscle: 'Legs', defaultSets: 4, defaultReps: 8, defaultWeight: 185 },
        { name: 'Romanian Deadlift', muscle: 'Legs', defaultSets: 3, defaultReps: 10, defaultWeight: 135 },
        { name: 'Leg Press', muscle: 'Legs', defaultSets: 3, defaultReps: 12, defaultWeight: 270 },
        { name: 'Walking Lunges', muscle: 'Legs', defaultSets: 3, defaultReps: 12, defaultWeight: 35 },
        { name: 'Standing Calf Raise', muscle: 'Legs', defaultSets: 4, defaultReps: 15, defaultWeight: 90 }
      ]
    },
    {
      id: 'upper-power',
      emoji: '💪',
      name: 'Upper Power',
      focus: 'Heavy Compound Upper Body',
      exercises: [
        { name: 'Barbell Bench Press', muscle: 'Chest', defaultSets: 4, defaultReps: 6, defaultWeight: 155 },
        { name: 'Pull-Ups', muscle: 'Back', defaultSets: 4, defaultReps: 8, defaultWeight: 0 },
        { name: 'Overhead Barbell Press', muscle: 'Shoulders', defaultSets: 3, defaultReps: 8, defaultWeight: 95 },
        { name: 'Barbell Bent-Over Row', muscle: 'Back', defaultSets: 4, defaultReps: 8, defaultWeight: 135 },
        { name: 'Hammer Curls', muscle: 'Arms', defaultSets: 3, defaultReps: 12, defaultWeight: 30 }
      ]
    },
    {
      id: 'full-body-30',
      emoji: '⏱️',
      name: 'Full Body 30m',
      focus: 'Fast Total-Body Express',
      exercises: [
        { name: 'Goblet Squat', muscle: 'Legs', defaultSets: 3, defaultReps: 12, defaultWeight: 50 },
        { name: 'Dumbbell Bench Press', muscle: 'Chest', defaultSets: 3, defaultReps: 10, defaultWeight: 55 },
        { name: 'One-Arm Dumbbell Row', muscle: 'Back', defaultSets: 3, defaultReps: 10, defaultWeight: 50 },
        { name: 'Kettlebell Swing', muscle: 'Cardio', defaultSets: 3, defaultReps: 15, defaultWeight: 45 },
        { name: 'Plank Hold (sec)', muscle: 'Core', defaultSets: 3, defaultReps: 45, defaultWeight: 0 }
      ]
    }
  ];

  const WARMUP_ITEMS = [
    { id: 'w1', name: 'Arm Circles & Band Pull-Aparts', dur: '60s' },
    { id: 'w2', name: 'World\'s Greatest Stretch (L/R)', dur: '60s' },
    { id: 'w3', name: 'Bodyweight Squats + Hip Openers', dur: '45s' },
    { id: 'w4', name: 'Scapular Push-Ups & Dead Hangs', dur: '45s' }
  ];

  const BADGE_DEFS = [
    { id: 'first-rep', icon: '⚡', title: 'First Rep', desc: 'Log your first completed session', check: (s) => s.history.length >= 1 },
    { id: 'streak-3', icon: '🔥', title: '3-Day Ignition', desc: 'Hit a 3-day active streak', check: (s, m) => m.bestStreak >= 3 },
    { id: 'streak-7', icon: '🏆', title: '7-Day Starter', desc: 'Train 7 consecutive days', check: (s, m) => m.bestStreak >= 7 },
    { id: 'streak-14', icon: '🦾', title: '14-Day Machine', desc: 'Maintain a 14-day streak', check: (s, m) => m.bestStreak >= 14 },
    { id: 'volume-10k', icon: '🏋️', title: '10K Volume Club', desc: 'Lift 10,000+ total weight', check: (s, m) => m.lifetimeVolume >= 10000 },
    { id: 'ten-workouts', icon: '🎯', title: 'Consistency Pro', desc: 'Complete 10 total workouts', check: (s) => s.history.length >= 10 }
  ];

  // --------------------------------------------------------------------------
  // State Management
  // --------------------------------------------------------------------------

  function defaultState() {
    return {
      profile: {
        name: 'Athlete',
        unit: 'lbs',
        weeklyGoal: 4,
        defaultRestSec: 90,
        soundEnabled: true,
        autoRest: true,
        installBannerDismissed: false
      },
      customExercises: [],
      exerciseVideos: {},
      routines: structuredClone(DEFAULT_ROUTINES),
      history: [],
      warmupsDone: { date: todayKey(), ids: [] },
      challengeOffset: { date: todayKey(), offset: 0 },
      activeSession: null // { type: 'challenge' | 'gym', ... }
    };
  }

  let state = loadState();
  let currentTab = 'today';
  let calViewYear = new Date().getFullYear();
  let calViewMonth = new Date().getMonth();
  let selectedCalDate = null;

  // Picker modal callback mode: 'gym' or 'routine'
  let pickerMode = 'gym';
  let pickerSelectedMuscle = 'All';
  let editingRoutineId = null;
  let editingRoutineExercises = [];
  let lastCelebrationSummary = null;
  let activeDemoContext = null;

  let wakeLockSentinel = null;
  let audioCtx = null;
  let restChimePlayedForEndAt = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        routines: Array.isArray(parsed.routines) && parsed.routines.length ? parsed.routines : base.routines,
        history: Array.isArray(parsed.history) ? parsed.history : [],
        customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
        exerciseVideos: parsed.exerciseVideos && typeof parsed.exerciseVideos === 'object' ? parsed.exerciseVideos : {}
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  // --------------------------------------------------------------------------
  // Date, Math & Formatting Helpers
  // --------------------------------------------------------------------------

  function todayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(dateObj, delta) {
    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    d.setDate(d.getDate() + delta);
    return d;
  }

  function dayOfYear(d = new Date()) {
    const start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }

  function formatMMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatNumber(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function formatCompactVolume(vol) {
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(1)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}k`;
    return `${Math.round(vol)}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function estimate1RM(weight, reps) {
    const w = Number(weight) || 0;
    const r = Number(reps) || 0;
    if (w <= 0 || r <= 0) return 0;
    if (r === 1) return w;
    return Math.round(w * (1 + r / 30));
  }

  function getTodayChallenge(dayShift = 0) {
    const now = addDays(new Date(), dayShift);
    const doy = dayOfYear(now);
    const offset = dayShift === 0 && state.challengeOffset?.date === todayKey()
      ? state.challengeOffset.offset
      : 0;
    const idx = (doy + offset) % DAILY_CHALLENGES.length;
    return {
      ...DAILY_CHALLENGES[idx],
      challengeNumber: doy + 100
    };
  }

  function getUnit() {
    return state.profile.unit || 'lbs';
  }

  // --------------------------------------------------------------------------
  // Audio Chimes (Web Audio API — zero audio file downloads!)
  // --------------------------------------------------------------------------

  function playTone(freqs, duration = 0.14, gainPeak = 0.14) {
    if (!state.profile.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + duration + 0.02);
      });
    } catch {
      // Ignore if audio blocked before gesture
    }
  }

  const SFX = {
    check: () => playTone([587.33, 880], 0.11, 0.1),
    restDone: () => playTone([659.25, 880, 1174.66], 0.18, 0.14),
    pr: () => playTone([523.25, 659.25, 783.99, 1046.5], 0.18, 0.15),
    finish: () => playTone([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.22, 0.16)
  };

  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      if (state.activeSession && !wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      } else if (!state.activeSession && wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch {
      // iOS Safari may decline when low power mode is on
    }
  }

  // --------------------------------------------------------------------------
  // Analytics: Streaks, Volume, PRs, XP & Levels
  // --------------------------------------------------------------------------

  function computeMetrics() {
    const trainedDates = new Set(state.history.map((h) => h.date));
    const today = todayKey();
    const yesterday = todayKey(addDays(new Date(), -1));

    // Current streak
    let currentStreak = 0;
    let cursor = trainedDates.has(today)
      ? new Date()
      : (trainedDates.has(yesterday) ? addDays(new Date(), -1) : null);

    if (cursor) {
      while (trainedDates.has(todayKey(cursor))) {
        currentStreak++;
        cursor = addDays(cursor, -1);
      }
    }

    // Best streak
    const sortedDates = [...trainedDates].sort();
    let bestStreak = 0;
    let run = 0;
    let prevDate = null;
    for (const dk of sortedDates) {
      const d = parseDateKey(dk);
      if (prevDate && Math.round((d - prevDate) / 86400000) === 1) {
        run++;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prevDate = d;
    }

    // 30-day & lifetime volume + XP
    const cutoff30 = todayKey(addDays(new Date(), -30));
    let volume30d = 0;
    let lifetimeVolume = 0;
    let totalXp = 0;
    const prs = {}; // exerciseName -> { weight, reps, e1rm, date }

    for (const session of state.history) {
      const vol = Number(session.totalVolume) || 0;
      lifetimeVolume += vol;
      if (session.date >= cutoff30) volume30d += vol;
      totalXp += Number(session.xp) || 120;

      if (Array.isArray(session.exercises)) {
        for (const ex of session.exercises) {
          for (const set of ex.sets || []) {
            if (!set.done) continue;
            const w = Number(set.weight) || 0;
            const r = Number(set.reps) || 0;
            if (w > 0 && r > 0) {
              const e1rm = estimate1RM(w, r);
              const existing = prs[ex.name];
              if (!existing || e1rm > existing.e1rm || (e1rm === existing.e1rm && w > existing.weight)) {
                prs[ex.name] = { weight: w, reps: r, e1rm, date: session.date };
              }
            }
          }
        }
      }
    }

    // This week (Mon-Sun or Sun-Sat: use rolling Sunday-Saturday current week)
    const now = new Date();
    const startOfWeek = addDays(now, -now.getDay());
    const weekDays = [];
    let weekWorkouts = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(startOfWeek, i);
      const dk = todayKey(d);
      const done = trainedDates.has(dk);
      if (done) weekWorkouts++;
      weekDays.push({
        key: dk,
        label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i],
        dayNum: d.getDate(),
        done,
        isToday: dk === today
      });
    }

    const level = Math.floor(totalXp / 500) + 1;
    const ranks = ['ROOKIE', 'CONTENDER', 'IRON REGULAR', 'ATHLETE', 'ELITE', 'APEX LEGEND'];
    const rankName = ranks[Math.min(ranks.length - 1, Math.floor((level - 1) / 2))];

    return {
      trainedDates,
      currentStreak,
      bestStreak,
      volume30d,
      lifetimeVolume,
      totalXp,
      level,
      rankName,
      prs,
      weekDays,
      weekWorkouts
    };
  }

  function getPreviousSetHint(exerciseName, setIndex) {
    // Find most recent logged gym session containing exerciseName
    for (const h of state.history) {
      if (h.type !== 'gym' || !Array.isArray(h.exercises)) continue;
      const match = h.exercises.find((e) => e.name.toLowerCase() === exerciseName.toLowerCase());
      if (!match) continue;
      const doneSets = (match.sets || []).filter((s) => s.done);
      const ref = doneSets[setIndex] || doneSets[doneSets.length - 1];
      if (ref) {
        return ref.weight > 0 ? `${ref.weight}×${ref.reps}` : `BW×${ref.reps}`;
      }
    }
    return '—';
  }

  function getHistoricalBestE1RM(exerciseName) {
    const { prs } = computeMetrics();
    return prs[exerciseName]?.e1rm || 0;
  }

  // --------------------------------------------------------------------------
  // Navigation & UI Helpers
  // --------------------------------------------------------------------------

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab-panel').forEach((el) => {
      el.classList.toggle('active', el.id === `tab-${tab}`);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const isAct = btn.dataset.tab === tab;
      btn.classList.toggle('active', isAct);
      if (isAct) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    document.getElementById('main-scroll').scrollTop = 0;
    renderAll();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function isStandalonePWA() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIOSBrowser() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  // --------------------------------------------------------------------------
  // Render: Active Pill + Today Tab
  // --------------------------------------------------------------------------

  function renderActiveSessionPill() {
    const pill = document.getElementById('active-session-pill');
    const s = state.activeSession;
    if (!s || currentTab === 'workout') {
      pill.classList.add('hidden');
      return;
    }
    pill.classList.remove('hidden');
    document.getElementById('active-pill-title').textContent =
      s.type === 'challenge' ? `CHALLENGE: ${s.title}` : `GYM: ${s.title}`;
    document.getElementById('active-pill-timer').textContent = formatMMSS(getSessionElapsedSec(s));
  }

  function renderTodayTab(metrics) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
    document.getElementById('today-date-sub').textContent = dateStr;
    document.getElementById('header-streak-count').textContent = metrics.currentStreak;
    document.getElementById('sound-quick-icon').textContent = state.profile.soundEnabled ? '🔊' : '🔇';

    // iOS Install Nudge
    const installBanner = document.getElementById('ios-install-banner');
    const showInstallNudge = !isStandalonePWA() && !state.profile.installBannerDismissed && (isIOSBrowser() || window.innerWidth <= 500);
    installBanner.classList.toggle('hidden', !showInstallNudge);

    // Weekly momentum card
    const goal = state.profile.weeklyGoal || 4;
    document.getElementById('weekly-goal-headline').textContent =
      `${metrics.weekWorkouts} of ${goal} workouts this week`;
    document.getElementById('weekly-xp-badge').textContent =
      `LVL ${metrics.level} • ${formatNumber(metrics.totalXp)} XP`;

    const weekDots = document.getElementById('week-dots-row');
    weekDots.innerHTML = metrics.weekDays.map((d) => `
      <div class="week-dot-cell">
        <span class="week-dot-lbl">${d.label}</span>
        <div class="week-dot-circle ${d.done ? 'done' : ''} ${d.isToday ? 'today' : ''}">
          ${d.done ? '✓' : d.dayNum}
        </div>
      </div>
    `).join('');

    // Daily Micro-Challenge Hero Card
    const ch = getTodayChallenge(0);
    const activeCh = state.activeSession?.type === 'challenge' && state.activeSession.challengeId === ch.id
      ? state.activeSession
      : null;
    const completedToday = state.history.some(
      (h) => h.type === 'challenge' && h.date === todayKey() && h.challengeId === ch.id
    );

    const setsDone = completedToday ? ch.sets : (activeCh ? activeCh.completedSets : 0);
    const pct = Math.round((setsDone / ch.sets) * 100);

    document.getElementById('challenge-tag').textContent = completedToday
      ? `✓ CHALLENGE #${ch.challengeNumber} COMPLETE`
      : `TODAY'S CHALLENGE #${ch.challengeNumber}`;
    document.getElementById('challenge-title').textContent = ch.title;
    document.getElementById('challenge-desc').textContent =
      `${ch.sets} sets × ${ch.targetReps} ${ch.unit.toLowerCase()} • ${ch.restSec}s rest • ${ch.muscle}`;
    document.getElementById('challenge-progress-label').textContent =
      completedToday ? 'All 5 sets crushed today!' : `${setsDone} of ${ch.sets} sets completed`;
    document.getElementById('challenge-progress-pct').textContent = `${pct}%`;
    document.getElementById('challenge-progress-fill').style.width = `${pct}%`;

    const chipsEl = document.getElementById('challenge-protocol-chips');
    let chipsHtml = '';
    for (let i = 1; i <= ch.sets; i++) {
      const isDone = i <= setsDone;
      const isLast = i === ch.sets;
      chipsHtml += `<span class="proto-chip ${isDone ? 'done' : (isLast ? 'burnout' : '')}">
        ${isDone ? '✓ ' : ''}Set ${i}${isLast ? ' Burnout' : ''}
      </span>`;
    }
    chipsEl.innerHTML = chipsHtml;

    const btnLbl = document.getElementById('btn-start-challenge-label');
    if (activeCh) {
      btnLbl.textContent = `RESUME CHALLENGE (SET ${activeCh.currentSet} OF ${ch.sets})`;
    } else if (completedToday) {
      btnLbl.textContent = 'RUN AGAIN FOR BONUS XP';
    } else {
      btnLbl.textContent = "START TODAY'S CHALLENGE";
    }

    // Routines Grid
    renderRoutineCards(document.getElementById('routines-grid'));

    // Warmup Checklist (reset daily)
    if (state.warmupsDone.date !== todayKey()) {
      state.warmupsDone = { date: todayKey(), ids: [] };
      saveState();
    }
    const doneSet = new Set(state.warmupsDone.ids);
    document.getElementById('warmup-counter').textContent = `${doneSet.size}/${WARMUP_ITEMS.length}`;
    document.getElementById('warmup-list').innerHTML = WARMUP_ITEMS.map((item) => {
      const checked = doneSet.has(item.id);
      return `
        <button type="button" class="warmup-item ${checked ? 'checked' : ''}" data-warmup-id="${item.id}">
          <span class="warmup-check">${checked ? '✓' : ''}</span>
          <span class="warmup-name">${escapeHtml(item.name)}</span>
          <span class="warmup-dur mono">${item.dur}</span>
        </button>
      `;
    }).join('');
  }

  function renderRoutineCards(container) {
    container.innerHTML = state.routines.map((r) => `
      <button type="button" class="routine-card" data-start-routine="${escapeHtml(r.id)}">
        <div class="routine-card-top">
          <span class="routine-emoji" aria-hidden="true">${escapeHtml(r.emoji || '🏋️')}</span>
          <span class="routine-ex-count mono">${r.exercises.length} EX</span>
        </div>
        <div class="routine-name">${escapeHtml(r.name)}</div>
        <div class="routine-focus">${escapeHtml(r.focus || 'Custom Split')}</div>
        <div class="routine-start-tag">START &rsaquo;</div>
      </button>
    `).join('');
  }

  // --------------------------------------------------------------------------
  // Render: Workout Tab (Idle / Active Challenge / Active Gym)
  // --------------------------------------------------------------------------

  function getSessionElapsedSec(s) {
    if (!s) return 0;
    const liveMs = s.isPaused ? 0 : (Date.now() - s.resumedAt);
    return Math.floor((s.accumulatedMs + Math.max(0, liveMs)) / 1000);
  }

  function renderWorkoutTab() {
    const idleView = document.getElementById('workout-idle-view');
    const chView = document.getElementById('challenge-active-view');
    const gymView = document.getElementById('gym-active-view');

    const s = state.activeSession;
    if (!s) {
      idleView.classList.remove('hidden');
      chView.classList.add('hidden');
      gymView.classList.add('hidden');
      renderRoutineCards(document.getElementById('idle-routines-list'));
      return;
    }

    idleView.classList.add('hidden');
    if (s.type === 'challenge') {
      chView.classList.remove('hidden');
      gymView.classList.add('hidden');
      renderActiveChallenge(s);
    } else {
      chView.classList.add('hidden');
      gymView.classList.remove('hidden');
      renderActiveGym(s);
    }
  }

  function renderActiveChallenge(s) {
    document.getElementById('ch-live-clock').textContent = formatMMSS(getSessionElapsedSec(s));
    const pauseIcon = s.isPaused ? '▶' : '⏸';
    document.getElementById('btn-ch-pause-top').textContent = pauseIcon;
    document.getElementById('btn-ch-pause').textContent = s.isPaused ? '▶ RESUME' : '⏸ PAUSE';

    const pct = Math.round((s.completedSets / s.totalSets) * 100);
    document.getElementById('ch-set-label').textContent = `SET ${s.currentSet} OF ${s.totalSets}`;
    document.getElementById('ch-pct-label').textContent = `${pct}%`;

    const segs = document.getElementById('ch-segments');
    let segHtml = '';
    for (let i = 1; i <= s.totalSets; i++) {
      const cls = i <= s.completedSets ? 'done' : (i === s.currentSet ? 'active' : '');
      segHtml += `<div class="segment-bar ${cls}"></div>`;
    }
    segs.innerHTML = segHtml;

    document.getElementById('ch-movement-name').textContent = s.movement;
    document.getElementById('ch-form-tip').textContent = s.tip;
    document.getElementById('ch-target-hint').textContent = `Target: ${s.targetReps} ${s.unit.toLowerCase()}`;
    document.getElementById('ch-rep-val').textContent = s.currentReps;
    document.getElementById('ch-rep-unit').textContent = s.unit;

    const completeBtn = document.getElementById('btn-ch-complete-set');
    const restControls = document.getElementById('ch-rest-controls');
    const statePill = document.getElementById('ch-rest-state-pill');
    const ringEl = document.getElementById('ch-ring-progress');

    if (s.restEndAt && !s.isPaused) {
      const remaining = Math.max(0, Math.ceil((s.restEndAt - Date.now()) / 1000));
      if (remaining > 0) {
        restControls.classList.remove('hidden');
        statePill.textContent = 'RESTING';
        statePill.className = 'state-pill rest';
        ringEl.classList.add('resting');
        const total = Math.max(1, s.restTotalSec || s.restSec);
        const frac = remaining / total;
        ringEl.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
        ringEl.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - frac)}`;
        document.getElementById('ch-ring-label').textContent = 'REST TIMER';
        document.getElementById('ch-ring-time').textContent = formatMMSS(remaining);
        document.getElementById('ch-ring-sub').textContent = `NEXT UP: SET ${s.currentSet} OF ${s.totalSets}`;
        completeBtn.textContent = `SKIP REST & START SET ${s.currentSet}`;
        return;
      } else {
        // Rest finished naturally
        if (restChimePlayedForEndAt !== s.restEndAt) {
          restChimePlayedForEndAt = s.restEndAt;
          SFX.restDone();
          showToast(`Rest complete! Go crush Set ${s.currentSet}!`);
        }
        s.restEndAt = null;
        s.setStartedAt = Date.now();
        saveState();
      }
    }

    // Active work set clock
    restControls.classList.add('hidden');
    statePill.textContent = s.isPaused ? 'PAUSED' : 'WORK SET';
    statePill.className = 'state-pill active';
    ringEl.classList.remove('resting');

    const setSec = s.isPaused
      ? Math.floor((s.setAccumulatedMs || 0) / 1000)
      : Math.floor(((s.setAccumulatedMs || 0) + Math.max(0, Date.now() - (s.setStartedAt || Date.now()))) / 1000);
    const sweep = (setSec % 60) / 60;
    ringEl.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    ringEl.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - Math.max(0.06, sweep))}`;
    document.getElementById('ch-ring-label').textContent = 'SET CLOCK';
    document.getElementById('ch-ring-time').textContent = formatMMSS(setSec);
    document.getElementById('ch-ring-sub').textContent =
      s.currentSet === s.totalSets ? 'FINAL BURNOUT SET!' : 'TAP COMPLETE WHEN DONE';
    completeBtn.textContent =
      s.currentSet === s.totalSets
        ? `🏆 FINISH CHALLENGE (${s.currentReps} ${s.unit})`
        : `✓ COMPLETE SET ${s.currentSet} (${s.currentReps} ${s.unit})`;
  }

  function computeLiveGymStats(s) {
    let totalVolume = 0;
    let setsDone = 0;
    let totalSets = 0;
    let totalReps = 0;
    for (const ex of s.exercises) {
      for (const set of ex.sets) {
        totalSets++;
        if (set.done) {
          setsDone++;
          const w = Number(set.weight) || 0;
          const r = Number(set.reps) || 0;
          totalReps += r;
          totalVolume += w * r;
        }
      }
    }
    return { totalVolume, setsDone, totalSets, totalReps };
  }

  function renderActiveGym(s) {
    const unit = getUnit();
    document.getElementById('gym-session-title-top').textContent = (s.title || 'GYM WORKOUT').toUpperCase();
    document.getElementById('gym-live-clock').textContent = formatMMSS(getSessionElapsedSec(s));
    const nameInput = document.getElementById('gym-workout-name-input');
    if (document.activeElement !== nameInput) {
      nameInput.value = s.title;
    }

    const stats = computeLiveGymStats(s);
    document.getElementById('gym-hud-volume').textContent = `${formatNumber(stats.totalVolume)} ${unit}`;
    document.getElementById('gym-hud-sets').textContent = `${stats.setsDone} / ${stats.totalSets}`;
    document.getElementById('gym-hud-reps').textContent = formatNumber(stats.totalReps);

    updateGymRestBar(s);

    const container = document.getElementById('gym-exercises-container');
    if (!s.exercises.length) {
      container.innerHTML = `
        <div class="card empty-hint">
          Tap <strong>+ ADD EXERCISE</strong> below to start logging sets, weight, and reps.
        </div>
      `;
      return;
    }

    container.innerHTML = s.exercises.map((ex, exIdx) => {
      const prevBestE1RM = getHistoricalBestE1RM(ex.name);
      const hasPr = ex.sets.some((st) => st.done && st.weight > 0 && estimate1RM(st.weight, st.reps) > prevBestE1RM && prevBestE1RM > 0);
      const rowsHtml = ex.sets.map((set, setIdx) => {
        const prev = getPreviousSetHint(ex.name, setIdx);
        const tagText = set.tag === 'W' ? 'W' : (set.tag === 'D' ? 'D' : String(setIdx + 1));
        const tagCls = set.tag === 'W' ? 'warmup' : (set.tag === 'D' ? 'drop' : '');
        return `
          <div class="set-row ${set.done ? 'done' : ''}">
            <button type="button" class="set-num-btn ${tagCls}" data-cycle-tag="${exIdx}:${setIdx}" title="Tap to cycle Normal / Warmup / Drop set">${tagText}</button>
            <span class="set-prev mono">${escapeHtml(prev)}</span>
            <input type="number" inputmode="decimal" step="any" min="0" class="set-input" data-set-field="weight" data-idx="${exIdx}:${setIdx}" value="${set.weight === '' ? '' : set.weight}" placeholder="0" aria-label="Weight in ${unit}" />
            <input type="number" inputmode="numeric" min="0" class="set-input" data-set-field="reps" data-idx="${exIdx}:${setIdx}" value="${set.reps === '' ? '' : set.reps}" placeholder="0" aria-label="Reps" />
            <button type="button" class="set-check-btn ${set.done ? 'done' : ''}" data-toggle-set="${exIdx}:${setIdx}" aria-label="Complete set">✓</button>
          </div>
        `;
      }).join('');

      return `
        <article class="exercise-card">
          <div class="exercise-card-header">
            <div>
              <div class="exercise-name">${escapeHtml(ex.name)}</div>
              <div class="exercise-meta">${escapeHtml(ex.muscle || 'Strength')} ${hasPr ? '<span class="pr-inline-tag">🏆 NEW PR</span>' : ''}</div>
            </div>
            <div class="exercise-header-actions">
              <button type="button" class="btn-demo-pill" data-open-demo="${escapeHtml(ex.name)}" data-demo-muscle="${escapeHtml(ex.muscle || 'Strength')}" title="Watch exercise form demo">▶ Demo</button>
              <button type="button" class="icon-btn-sm danger-text" data-remove-ex="${exIdx}" title="Remove exercise" aria-label="Remove ${escapeHtml(ex.name)}">&times;</button>
            </div>
          </div>

          <div class="set-table-head">
            <span>SET</span>
            <span>PREV</span>
            <span>${unit.toUpperCase()}</span>
            <span>REPS</span>
            <span>DONE</span>
          </div>

          ${rowsHtml}

          <div class="exercise-card-footer">
            <button type="button" class="btn-chip-outline" data-add-set="${exIdx}">+ Add Set</button>
            ${ex.sets.length > 1 ? `<button type="button" class="ghost-link-btn" data-remove-last-set="${exIdx}">- Remove Set</button>` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  function updateGymRestBar(s) {
    const bar = document.getElementById('gym-rest-bar');
    if (!s || s.type !== 'gym' || !s.restEndAt) {
      bar.classList.add('hidden');
      return;
    }
    const remaining = Math.max(0, Math.ceil((s.restEndAt - Date.now()) / 1000));
    if (remaining <= 0) {
      if (restChimePlayedForEndAt !== s.restEndAt) {
        restChimePlayedForEndAt = s.restEndAt;
        SFX.restDone();
        showToast('⏱ Rest timer done — time for your next set!');
      }
      s.restEndAt = null;
      saveState();
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    document.getElementById('gym-rest-countdown').textContent = formatMMSS(remaining);
    const pct = Math.min(100, (remaining / Math.max(1, s.restTotalSec || 90)) * 100);
    document.getElementById('gym-rest-fill').style.width = `${pct}%`;
  }

  // --------------------------------------------------------------------------
  // Render: Progress Tab
  // --------------------------------------------------------------------------

  function renderProgressTab(metrics) {
    const unit = getUnit();
    document.getElementById('progress-level-pill').textContent = `LVL ${metrics.level} • ${metrics.rankName}`;
    document.getElementById('stat-total-workouts').textContent = state.history.length;
    document.getElementById('stat-current-streak').textContent = `${metrics.currentStreak}d`;
    document.getElementById('stat-month-volume').textContent = formatCompactVolume(metrics.volume30d);
    document.getElementById('stat-volume-unit-lbl').textContent = `Total ${unit}`;

    renderCalendar(metrics);
    renderWeeklyBars();
    renderPRs(metrics, unit);
    renderBadges(metrics);
    renderHistoryList(unit);

    const tomorrowCh = getTodayChallenge(1);
    document.getElementById('tomorrow-teaser-title').textContent = tomorrowCh.title;
    document.getElementById('tomorrow-teaser-sub').textContent =
      `${tomorrowCh.sets} sets × ${tomorrowCh.targetReps} ${tomorrowCh.unit.toLowerCase()} • ${tomorrowCh.muscle}`;
  }

  function renderCalendar(metrics) {
    const monthDate = new Date(calViewYear, calViewMonth, 1);
    const monthLabel = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
    document.getElementById('cal-month-label').textContent = monthLabel;

    const firstDayIdx = monthDate.getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
    const today = todayKey();

    let trainedCount = 0;
    let html = '';
    for (let i = 0; i < firstDayIdx; i++) {
      html += '<div class="cal-day empty"></div>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dk = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const trained = metrics.trainedDates.has(dk);
      if (trained) trainedCount++;
      const cls = [
        'cal-day',
        trained ? 'trained' : '',
        dk === today ? 'today' : '',
        selectedCalDate === dk ? 'selected' : ''
      ].filter(Boolean).join(' ');
      html += `<button type="button" class="${cls}" data-cal-date="${dk}">${day}</button>`;
    }

    document.getElementById('cal-grid').innerHTML = html;
    document.getElementById('cal-month-summary').textContent =
      `${trainedCount} training ${trainedCount === 1 ? 'day' : 'days'} this month`;

    const detailEl = document.getElementById('cal-selected-day-detail');
    if (selectedCalDate) {
      const sessions = state.history.filter((h) => h.date === selectedCalDate);
      detailEl.classList.remove('hidden');
      if (!sessions.length) {
        detailEl.innerHTML = `<strong>${selectedCalDate}</strong> — Rest day.`;
      } else {
        detailEl.innerHTML = `<strong>${selectedCalDate}</strong>: ` +
          sessions.map((x) => `${escapeHtml(x.title)} (${formatMMSS(x.durationSec)})`).join(' &bull; ');
      }
    } else {
      detailEl.classList.add('hidden');
    }
  }

  function renderWeeklyBars() {
    const now = new Date();
    const days = [];
    let maxSets = 1;
    let weekSetsTotal = 0;

    for (let i = 6; i >= 0; i--) {
      const d = addDays(now, -i);
      const dk = todayKey(d);
      const sets = state.history
        .filter((h) => h.date === dk)
        .reduce((acc, h) => acc + (Number(h.setsCompleted) || 0), 0);
      weekSetsTotal += sets;
      if (sets > maxSets) maxSets = sets;
      days.push({
        label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        sets
      });
    }

    document.getElementById('chart-week-total').textContent = `${weekSetsTotal} ${weekSetsTotal === 1 ? 'set' : 'sets'}`;
    document.getElementById('weekly-bars').innerHTML = days.map((d) => {
      const hPct = d.sets > 0 ? Math.max(12, Math.round((d.sets / maxSets) * 100)) : 0;
      return `
        <div class="bar-col">
          <span class="bar-val mono">${d.sets || ''}</span>
          <div class="bar-track">
            <div class="bar-fill ${d.sets === 0 ? 'zero' : ''}" style="height: ${hPct}%"></div>
          </div>
          <span class="bar-day">${d.label}</span>
        </div>
      `;
    }).join('');
  }

  function renderPRs(metrics, unit) {
    const el = document.getElementById('prs-list');
    const entries = Object.entries(metrics.prs)
      .sort((a, b) => b[1].e1rm - a[1].e1rm)
      .slice(0, 6);

    if (!entries.length) {
      el.innerHTML = '<div class="empty-hint">Complete a weighted gym set to automatically track your personal records.</div>';
      return;
    }

    el.innerHTML = entries.map(([name, pr]) => `
      <div class="pr-row">
        <div>
          <div class="pr-ex-name">${escapeHtml(name)}</div>
          <div class="pr-ex-sub">Best set: ${pr.weight} ${unit} × ${pr.reps} (${pr.date})</div>
        </div>
        <span class="pr-val-badge mono">${pr.e1rm} ${unit}</span>
      </div>
    `).join('');
  }

  function renderBadges(metrics) {
    document.getElementById('badges-grid').innerHTML = BADGE_DEFS.map((b) => {
      const unlocked = b.check(state, metrics);
      return `
        <div class="badge-card ${unlocked ? 'unlocked' : ''}">
          <span class="badge-icon" aria-hidden="true">${b.icon}</span>
          <div class="badge-title">${escapeHtml(b.title)}</div>
          <div class="badge-desc">${unlocked ? '✓ Unlocked' : escapeHtml(b.desc)}</div>
        </div>
      `;
    }).join('');
  }

  function renderHistoryList(unit) {
    const el = document.getElementById('history-list');
    if (!state.history.length) {
      el.innerHTML = `
        <div class="card empty-hint">
          No workouts logged yet. Start Today's Challenge or a Gym Split to build your streak!
        </div>
      `;
      return;
    }

    el.innerHTML = state.history.slice(0, 20).map((h) => {
      const preview = h.type === 'gym' && Array.isArray(h.exercises)
        ? h.exercises.map((e) => {
            const done = (e.sets || []).filter((s) => s.done).length;
            return `${e.name} (${done}s)`;
          }).join(' • ')
        : `${h.setsCompleted} sets • ${h.totalReps} reps`;

      return `
        <article class="history-item">
          <div class="history-top">
            <div>
              <div class="history-title">${escapeHtml(h.title)}</div>
              <div class="history-date">${h.date} &bull; ${formatMMSS(h.durationSec)}</div>
            </div>
            <button type="button" class="ghost-link-btn danger-text" data-delete-history="${escapeHtml(h.id)}" title="Delete log">Delete</button>
          </div>
          <div class="history-chips">
            <span class="history-chip mono">${h.setsCompleted} sets</span>
            <span class="history-chip mono">${h.totalReps} reps</span>
            ${h.totalVolume > 0 ? `<span class="history-chip mono">${formatNumber(h.totalVolume)} ${unit}</span>` : ''}
            <span class="history-chip">+${h.xp || 120} XP</span>
          </div>
          <div class="history-exercises-preview">${escapeHtml(preview)}</div>
        </article>
      `;
    }).join('');
  }

  // --------------------------------------------------------------------------
  // Render: Profile Tab
  // --------------------------------------------------------------------------

  function renderProfileTab(metrics) {
    const nameInput = document.getElementById('input-athlete-name');
    if (document.activeElement !== nameInput) {
      nameInput.value = state.profile.name || 'Athlete';
    }
    const initial = (state.profile.name || 'A').trim().charAt(0).toUpperCase() || 'A';
    document.getElementById('profile-avatar-initials').textContent = initial;
    document.getElementById('profile-rank-sub').textContent =
      `LEVEL ${metrics.level} ${metrics.rankName} • ${formatNumber(metrics.totalXp)} XP`;

    const badge = document.getElementById('pwa-status-badge');
    if (isStandalonePWA()) {
      badge.textContent = '✓ IPHONE APP';
      badge.classList.add('installed');
      document.getElementById('profile-ios-guide').classList.add('hidden');
    } else {
      badge.textContent = 'SAFARI WEB';
      badge.classList.remove('installed');
      document.getElementById('profile-ios-guide').classList.remove('hidden');
    }

    document.getElementById('unit-lbs').classList.toggle('active', getUnit() === 'lbs');
    document.getElementById('unit-kg').classList.toggle('active', getUnit() === 'kg');
    document.getElementById('pref-weekly-goal').textContent = state.profile.weeklyGoal;
    document.getElementById('select-rest-seconds').value = String(state.profile.defaultRestSec || 90);
    document.getElementById('toggle-sound').checked = !!state.profile.soundEnabled;
    document.getElementById('toggle-auto-rest').checked = !!state.profile.autoRest;

    const listEl = document.getElementById('profile-routines-list');
    listEl.innerHTML = state.routines.map((r) => `
      <div class="profile-routine-row">
        <div>
          <div class="setting-title">${escapeHtml(r.emoji || '🏋️')} ${escapeHtml(r.name)}</div>
          <div class="setting-sub">${r.exercises.length} exercises &bull; ${escapeHtml(r.focus || 'Custom')}</div>
        </div>
        <div class="profile-routine-actions">
          <button type="button" class="btn-chip-outline" data-edit-routine="${escapeHtml(r.id)}">Edit</button>
          <button type="button" class="btn-chip-outline danger-text" data-delete-routine="${escapeHtml(r.id)}">&times;</button>
        </div>
      </div>
    `).join('');
  }

  function renderAll() {
    const metrics = computeMetrics();
    renderActiveSessionPill();
    if (currentTab === 'today') renderTodayTab(metrics);
    if (currentTab === 'workout') renderWorkoutTab();
    if (currentTab === 'progress') renderProgressTab(metrics);
    if (currentTab === 'profile') renderProfileTab(metrics);
  }

  // --------------------------------------------------------------------------
  // Session Lifecycle Actions (Challenge & Gym)
  // --------------------------------------------------------------------------

  function startDailyChallenge() {
    const ch = getTodayChallenge(0);
    if (state.activeSession && state.activeSession.type === 'challenge' && state.activeSession.challengeId === ch.id) {
      switchTab('workout');
      return;
    }
    if (state.activeSession) {
      if (!confirm('Replace your currently active workout session?')) return;
    }
    const now = Date.now();
    state.activeSession = {
      type: 'challenge',
      challengeId: ch.id,
      title: ch.title,
      movement: ch.movement,
      muscle: ch.muscle,
      totalSets: ch.sets,
      targetReps: ch.targetReps,
      unit: ch.unit,
      restSec: ch.restSec,
      tip: ch.tip,
      currentSet: 1,
      completedSets: 0,
      currentReps: ch.targetReps,
      repsLog: [],
      startedAt: now,
      resumedAt: now,
      accumulatedMs: 0,
      setStartedAt: now,
      setAccumulatedMs: 0,
      restEndAt: null,
      restTotalSec: ch.restSec,
      isPaused: false
    };
    saveState();
    syncWakeLock();
    switchTab('workout');
  }

  function startGymWorkout(routine = null) {
    if (state.activeSession) {
      if (!confirm('You already have an active session. Start a new one and replace it?')) return;
    }
    const now = Date.now();
    const exercises = routine
      ? routine.exercises.map((ex) => ({
          name: ex.name,
          muscle: ex.muscle || 'Strength',
          sets: Array.from({ length: ex.defaultSets || 3 }, () => ({
            weight: ex.defaultWeight ?? '',
            reps: ex.defaultReps ?? 10,
            done: false,
            tag: ''
          }))
        }))
      : [];

    state.activeSession = {
      type: 'gym',
      routineId: routine?.id || null,
      title: routine ? routine.name : 'Gym Session',
      exercises,
      startedAt: now,
      resumedAt: now,
      accumulatedMs: 0,
      restEndAt: null,
      restTotalSec: state.profile.defaultRestSec || 90,
      isPaused: false
    };
    saveState();
    syncWakeLock();
    switchTab('workout');
  }

  function completeChallengeSet() {
    const s = state.activeSession;
    if (!s || s.type !== 'challenge') return;

    // If currently resting, tapping primary CTA skips rest
    if (s.restEndAt && s.restEndAt > Date.now()) {
      s.restEndAt = null;
      s.setStartedAt = Date.now();
      s.setAccumulatedMs = 0;
      saveState();
      renderWorkoutTab();
      return;
    }

    s.repsLog.push(s.currentReps);
    s.completedSets = s.currentSet;
    SFX.check();

    if (s.currentSet >= s.totalSets) {
      finishChallengeSession();
      return;
    }

    s.currentSet++;
    s.currentReps = s.targetReps;
    s.setAccumulatedMs = 0;
    s.restTotalSec = s.restSec;
    s.restEndAt = Date.now() + s.restSec * 1000;
    saveState();
    renderWorkoutTab();
  }

  function finishChallengeSession() {
    const s = state.activeSession;
    const durationSec = Math.max(10, getSessionElapsedSec(s));
    const totalReps = s.repsLog.reduce((a, b) => a + b, 0);
    const estKcal = Math.max(25, Math.round(durationSec * 0.16 + totalReps * 0.45));
    const xp = 150;

    const record = {
      id: `ch_${Date.now()}`,
      type: 'challenge',
      challengeId: s.challengeId,
      title: s.title,
      date: todayKey(),
      durationSec,
      setsCompleted: s.completedSets,
      totalReps,
      totalVolume: 0,
      estKcal,
      xp,
      recap: s.repsLog.map((r, i) => ({ label: `Set ${i + 1}`, value: `${r} ${s.unit.toLowerCase()}` }))
    };

    state.history.unshift(record);
    state.activeSession = null;
    saveState();
    syncWakeLock();
    SFX.finish();
    openCelebrationModal(record, []);
    switchTab('today');
  }

  function finishGymSession() {
    const s = state.activeSession;
    if (!s || s.type !== 'gym') return;

    const stats = computeLiveGymStats(s);
    if (stats.setsDone === 0) {
      showToast('Check off at least 1 completed set before finishing!');
      return;
    }

    // Detect PRs against existing history BEFORE pushing new record
    const existingPrs = computeMetrics().prs;
    const newPrs = [];
    for (const ex of s.exercises) {
      let bestNew = 0;
      let bestSet = null;
      for (const set of ex.sets) {
        if (!set.done || !set.weight) continue;
        const e1rm = estimate1RM(set.weight, set.reps);
        if (e1rm > bestNew) {
          bestNew = e1rm;
          bestSet = set;
        }
      }
      const oldBest = existingPrs[ex.name]?.e1rm || 0;
      if (bestNew > oldBest && bestSet) {
        newPrs.push(`${ex.name}: ${bestSet.weight} ${getUnit()} × ${bestSet.reps} (Est. 1RM ${bestNew})`);
      }
    }

    const durationSec = Math.max(15, getSessionElapsedSec(s));
    const estKcal = Math.max(40, Math.round((durationSec / 60) * 6.5 + stats.setsDone * 4));
    const xp = 120 + stats.setsDone * 12 + newPrs.length * 40;

    const completedExercises = s.exercises
      .map((ex) => ({
        name: ex.name,
        muscle: ex.muscle,
        sets: ex.sets.filter((st) => st.done).map((st) => ({
          weight: Number(st.weight) || 0,
          reps: Number(st.reps) || 0,
          done: true,
          tag: st.tag || ''
        }))
      }))
      .filter((ex) => ex.sets.length > 0);

    const record = {
      id: `gym_${Date.now()}`,
      type: 'gym',
      title: (s.title || 'Gym Session').trim(),
      date: todayKey(),
      durationSec,
      setsCompleted: stats.setsDone,
      totalReps: stats.totalReps,
      totalVolume: stats.totalVolume,
      estKcal,
      xp,
      exercises: completedExercises,
      recap: completedExercises.map((ex) => {
        const topSet = ex.sets.reduce((best, cur) => (cur.weight > best.weight ? cur : best), ex.sets[0]);
        const topTxt = topSet.weight > 0 ? `Top ${topSet.weight}×${topSet.reps}` : `${ex.sets.length} sets`;
        return { label: ex.name, value: `${ex.sets.length}s • ${topTxt}` };
      })
    };

    state.history.unshift(record);
    state.activeSession = null;
    saveState();
    syncWakeLock();
    SFX.finish();
    openCelebrationModal(record, newPrs);
    switchTab('today');
  }

  function discardActiveSession() {
    if (!state.activeSession) return;
    if (!confirm('Discard this workout without saving?')) return;
    state.activeSession = null;
    saveState();
    syncWakeLock();
    showToast('Workout discarded');
    renderAll();
  }

  // --------------------------------------------------------------------------
  // Celebration Modal + Confetti
  // --------------------------------------------------------------------------

  function openCelebrationModal(record, newPrs) {
    lastCelebrationSummary = record;
    const metrics = computeMetrics();
    const unit = getUnit();

    document.getElementById('celeb-kicker').textContent = newPrs.length ? '🏆 NEW PR UNLOCKED' : 'LEVEL UP';
    document.getElementById('celeb-title').textContent =
      record.type === 'challenge' ? 'CHALLENGE CRUSHED!' : 'WORKOUT CRUSHED!';
    document.getElementById('celeb-subtitle').textContent =
      `${record.title} saved to your FitOne log.`;

    document.getElementById('celeb-streak-val').textContent =
      `${metrics.currentStreak} ${metrics.currentStreak === 1 ? 'DAY' : 'DAYS'} STREAK`;
    document.getElementById('celeb-streak-note').textContent =
      metrics.currentStreak >= metrics.bestStreak ? 'NEW PERSONAL RECORD' : `BEST: ${metrics.bestStreak} DAYS`;
    document.getElementById('celeb-xp-val').textContent = `+${record.xp} XP`;

    document.getElementById('celeb-duration').textContent = formatMMSS(record.durationSec);
    if (record.totalVolume > 0) {
      document.getElementById('celeb-primary-metric-lbl').textContent = 'TOTAL VOLUME';
      document.getElementById('celeb-primary-metric-val').textContent = `${formatNumber(record.totalVolume)} ${unit}`;
    } else {
      document.getElementById('celeb-primary-metric-lbl').textContent = 'TOTAL REPS';
      document.getElementById('celeb-primary-metric-val').textContent = `${record.totalReps} reps`;
    }
    document.getElementById('celeb-sets-reps').textContent = `${record.setsCompleted} / ${record.totalReps}`;
    document.getElementById('celeb-kcal').textContent = `${record.estKcal} kcal`;

    const prBox = document.getElementById('celeb-prs-box');
    if (newPrs.length) {
      prBox.classList.remove('hidden');
      prBox.innerHTML = `🏆 New PRs:<br>${newPrs.map((p) => escapeHtml(p)).join('<br>')}`;
    } else {
      prBox.classList.add('hidden');
    }

    document.getElementById('celeb-recap-list').innerHTML = (record.recap || []).map((row) => `
      <div class="recap-line">
        <span>${escapeHtml(row.label)}</span>
        <span class="mono">${escapeHtml(row.value)}</span>
      </div>
    `).join('');

    document.getElementById('modal-celebration').classList.remove('hidden');
    launchConfetti();
  }

  function shareLastWorkout() {
    const r = lastCelebrationSummary;
    if (!r) return;
    const metrics = computeMetrics();
    const volPart = r.totalVolume > 0 ? ` | ${formatNumber(r.totalVolume)} ${getUnit()} lifted` : '';
    const text = `⚡ FitOne: Crushed ${r.title} in ${formatMMSS(r.durationSec)} (${r.setsCompleted} sets, ${r.totalReps} reps${volPart}) — 🔥 ${metrics.currentStreak}-day streak!`;
    if (navigator.share) {
      navigator.share({ title: 'FitOne Workout', text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showToast('Workout recap copied to clipboard!'));
    } else {
      showToast(text);
    }
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#CCFF00', '#00E676', '#FF5A1F', '#F8FAFC', '#FFB300'];
    const particles = Array.from({ length: 70 }, () => ({
      x: canvas.width * 0.5 + (Math.random() - 0.5) * 140,
      y: canvas.height * 0.28,
      vx: (Math.random() - 0.5) * 11,
      vy: -(Math.random() * 9 + 4),
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      alpha: 1
    }));

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        if (frame > 45) p.alpha = Math.max(0, p.alpha - 0.025);
        if (p.alpha > 0 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }
      if (alive && frame < 110) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // Exercise Picker & Routine Editor Modals
  // --------------------------------------------------------------------------

  function openExercisePicker(mode) {
    pickerMode = mode;
    pickerSelectedMuscle = 'All';
    document.getElementById('picker-search-input').value = '';
    renderExercisePicker();
    document.getElementById('modal-exercise-picker').classList.remove('hidden');
  }

  function getAllExercises() {
    return [...state.customExercises, ...EXERCISE_LIBRARY];
  }

  function renderExercisePicker() {
    const muscles = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];
    document.getElementById('picker-muscle-chips').innerHTML = muscles.map((m) => `
      <button type="button" class="filter-chip ${pickerSelectedMuscle === m ? 'active' : ''}" data-pick-muscle="${m}">${m}</button>
    `).join('');

    const q = document.getElementById('picker-search-input').value.trim().toLowerCase();
    const filtered = getAllExercises().filter((ex) => {
      const mOk = pickerSelectedMuscle === 'All' || ex.muscle === pickerSelectedMuscle;
      const qOk = !q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q);
      return mOk && qOk;
    });

    const listEl = document.getElementById('picker-list');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-hint">No matches. Tap <strong>+ Create Custom Exercise</strong> below to add "${escapeHtml(q)}".</div>`;
    } else {
      listEl.innerHTML = filtered.map((ex) => `
        <div class="picker-row-wrap">
          <button type="button" class="picker-item" data-choose-ex="${escapeHtml(ex.name)}" data-choose-muscle="${escapeHtml(ex.muscle)}">
            <div>
              <div class="picker-ex-name">${escapeHtml(ex.name)}</div>
              <div class="picker-ex-muscle">${escapeHtml(ex.muscle)}</div>
            </div>
            <span class="pct-label">+</span>
          </button>
          <button type="button" class="picker-demo-btn" data-open-demo="${escapeHtml(ex.name)}" data-demo-muscle="${escapeHtml(ex.muscle)}" title="Watch form demo for ${escapeHtml(ex.name)}" aria-label="Watch form demo for ${escapeHtml(ex.name)}">▶</button>
        </div>
      `).join('');
    }
  }

  // --------------------------------------------------------------------------
  // Exercise Form Demo Player Modal (YouTube / Shorts / Vimeo / MP4 + Cues)
  // --------------------------------------------------------------------------

  function lookupDemoInfo(exerciseName, muscle, fallbackTip) {
    const demos = window.FITONE_DEMOS || {};
    const exact = demos[exerciseName]
      || Object.entries(demos).find(([k]) => k.toLowerCase() === String(exerciseName || '').toLowerCase())?.[1]
      || null;
    const muscleCues = (window.FITONE_MUSCLE_CUES || {})[muscle] || {
      cues: [
        fallbackTip || 'Brace your core and control both the lowering and lifting phases of each rep.',
        'Use a smooth, repeatable range of motion with stable joint alignment.',
        'Exhale cleanly through the hardest part of the movement.'
      ],
      avoid: 'Using jerky momentum or sacrificing posture for extra weight.'
    };
    return {
      ytId: exact?.ytId || null,
      author: exact?.author || '',
      videoTitle: exact?.title || '',
      cues: exact?.cues || muscleCues.cues,
      avoid: exact?.avoid || muscleCues.avoid
    };
  }

  function openFormDemo(exerciseName, muscle = 'Strength', fallbackTip = '') {
    activeDemoContext = { name: exerciseName, muscle, fallbackTip };
    renderFormDemoModal();
    document.getElementById('modal-form-demo').classList.remove('hidden');
  }

  function closeFormDemo() {
    document.getElementById('modal-form-demo').classList.add('hidden');
    // Unload iframe / video so playback and audio stop immediately
    document.getElementById('demo-video-stage').innerHTML = '';
    activeDemoContext = null;
  }

  function renderFormDemoModal() {
    if (!activeDemoContext) return;
    const { name, muscle, fallbackTip } = activeDemoContext;
    const info = lookupDemoInfo(name, muscle, fallbackTip);
    const customRaw = state.exerciseVideos?.[name] || '';
    const parsedCustom = customRaw && window.parseFitOneVideoUrl ? window.parseFitOneVideoUrl(customRaw) : null;

    document.getElementById('demo-muscle-tag').textContent = (muscle || 'STRENGTH').toUpperCase();
    document.getElementById('demo-modal-title').textContent = name.toUpperCase();

    const stage = document.getElementById('demo-video-stage');
    const creditEl = document.getElementById('demo-source-credit');
    const ytExtLink = document.getElementById('demo-yt-external');
    const speedBar = document.getElementById('demo-speed-bar');
    const urlInput = document.getElementById('demo-custom-url-input');
    const resetBtn = document.getElementById('btn-demo-reset-url');

    urlInput.value = customRaw;
    resetBtn.classList.toggle('hidden', !customRaw);
    speedBar.classList.add('hidden');

    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' proper form tutorial')}`;
    const isOffline = navigator.onLine === false;

    if (isOffline) {
      stage.innerHTML = `
        <div class="video-fallback">
          <div class="video-fallback-icon">📶</div>
          <div class="video-fallback-title">Offline Gym Mode</div>
          <div class="video-fallback-sub">No internet detected — use your offline step-by-step form cues below.</div>
        </div>
      `;
      creditEl.textContent = 'Offline • Coaching Cues Ready';
      ytExtLink.href = parsedCustom?.url || (info.ytId ? `https://www.youtube.com/watch?v=${info.ytId}` : ytSearchUrl);
    } else if (parsedCustom?.kind === 'mp4') {
      stage.innerHTML = `
        <video id="demo-html5-video" src="${escapeHtml(parsedCustom.url)}" controls playsinline webkit-playsinline loop preload="metadata"></video>
      `;
      creditEl.textContent = '★ Your Custom Video Clip';
      ytExtLink.href = parsedCustom.url;
      ytExtLink.textContent = 'Open Clip ↗';
      speedBar.classList.remove('hidden');
      document.querySelectorAll('[data-vid-speed]').forEach((b) => {
        b.classList.toggle('active', b.dataset.vidSpeed === '1');
      });
    } else if (parsedCustom?.kind === 'youtube' || (!parsedCustom && info.ytId)) {
      const vidId = parsedCustom ? parsedCustom.id : info.ytId;
      const thumbUrl = `https://i.ytimg.com/vi/${encodeURIComponent(vidId)}/hqdefault.jpg`;
      stage.innerHTML = `
        <button type="button" class="video-poster-btn" data-play-yt="${escapeHtml(vidId)}" aria-label="Play ${escapeHtml(name)} tutorial video">
          <img class="video-poster-img" src="${thumbUrl}" alt="${escapeHtml(name)} form preview" loading="eager" />
          <div class="video-poster-scrim">
            <div class="video-play-orb">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" style="margin-left:3px;">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
            <span class="video-play-caption">TAP TO PLAY VIDEO</span>
          </div>
        </button>
      `;
      creditEl.textContent = parsedCustom
        ? '★ Your Custom YouTube Video'
        : `▶ Verified Tutorial • ${info.author || 'YouTube'}`;
      ytExtLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(vidId)}`;
      ytExtLink.textContent = 'YouTube ↗';
    } else if (parsedCustom?.kind === 'vimeo') {
      const embedSrc = `https://player.vimeo.com/video/${encodeURIComponent(parsedCustom.id)}`;
      stage.innerHTML = `
        <iframe src="${embedSrc}" title="${escapeHtml(name)} form demo" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
      `;
      creditEl.textContent = '★ Your Custom Vimeo Video';
      ytExtLink.href = parsedCustom.url;
      ytExtLink.textContent = 'Vimeo ↗';
    } else {
      const extUrl = parsedCustom?.url || ytSearchUrl;
      stage.innerHTML = `
        <div class="video-fallback">
          <div class="video-fallback-icon">▶</div>
          <div class="video-fallback-title">Custom Exercise Video</div>
          <div class="video-fallback-sub">Paste any YouTube, Shorts, or .mp4 URL below to embed it here — or search YouTube directly.</div>
          <a href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn-chip-volt" style="margin-top:4px;">Search YouTube ↗</a>
        </div>
      `;
      creditEl.textContent = parsedCustom ? '★ Custom External Link' : 'No default video yet';
      ytExtLink.href = extUrl;
      ytExtLink.textContent = 'YouTube ↗';
    }

    document.getElementById('demo-cues-list').innerHTML = info.cues
      .map((c) => `<li>${escapeHtml(c)}</li>`)
      .join('');
    document.getElementById('demo-avoid-box').innerHTML =
      `<strong>Avoid:</strong> ${escapeHtml(info.avoid)}`;
  }

  function saveCustomDemoUrl() {
    if (!activeDemoContext) return;
    const raw = document.getElementById('demo-custom-url-input').value.trim();
    if (!raw) {
      resetCustomDemoUrl();
      return;
    }
    const parsed = window.parseFitOneVideoUrl ? window.parseFitOneVideoUrl(raw) : null;
    if (!parsed) {
      showToast('Paste a valid YouTube, Shorts, Vimeo, or .mp4 URL');
      return;
    }
    state.exerciseVideos[activeDemoContext.name] = raw;
    saveState();
    renderFormDemoModal();
    showToast(`Saved custom video for ${activeDemoContext.name}`);
  }

  function resetCustomDemoUrl() {
    if (!activeDemoContext) return;
    delete state.exerciseVideos[activeDemoContext.name];
    saveState();
    renderFormDemoModal();
    showToast('Restored default tutorial video');
  }

  function handleExerciseChosen(name, muscle) {
    if (pickerMode === 'gym' && state.activeSession?.type === 'gym') {
      // Pre-fill weight from last logged history if available
      let lastWeight = '';
      let lastReps = 10;
      for (const h of state.history) {
        const found = (h.exercises || []).find((e) => e.name.toLowerCase() === name.toLowerCase());
        if (found && found.sets?.length) {
          lastWeight = found.sets[0].weight ?? '';
          lastReps = found.sets[0].reps ?? 10;
          break;
        }
      }
      state.activeSession.exercises.push({
        name,
        muscle,
        sets: [
          { weight: lastWeight, reps: lastReps, done: false, tag: '' },
          { weight: lastWeight, reps: lastReps, done: false, tag: '' },
          { weight: lastWeight, reps: lastReps, done: false, tag: '' }
        ]
      });
      saveState();
      document.getElementById('modal-exercise-picker').classList.add('hidden');
      renderWorkoutTab();
      showToast(`Added ${name}`);
    } else if (pickerMode === 'routine') {
      editingRoutineExercises.push({ name, muscle, defaultSets: 3, defaultReps: 10, defaultWeight: 0 });
      document.getElementById('modal-exercise-picker').classList.add('hidden');
      renderRoutineEditorList();
    }
  }

  function openRoutineEditor(routineId = null) {
    editingRoutineId = routineId;
    const existing = routineId ? state.routines.find((r) => r.id === routineId) : null;
    document.getElementById('routine-modal-title').textContent = existing ? 'EDIT ROUTINE' : 'NEW GYM ROUTINE';
    document.getElementById('routine-name-input').value = existing ? existing.name : '';
    document.getElementById('routine-focus-input').value = existing ? existing.focus : '';
    editingRoutineExercises = existing ? structuredClone(existing.exercises) : [];
    renderRoutineEditorList();
    document.getElementById('modal-routine-editor').classList.remove('hidden');
  }

  function renderRoutineEditorList() {
    const el = document.getElementById('routine-editor-exercises');
    if (!editingRoutineExercises.length) {
      el.innerHTML = '<div class="empty-hint">Add exercises to build your reusable gym split.</div>';
      return;
    }
    el.innerHTML = editingRoutineExercises.map((ex, i) => `
      <div class="routine-editor-row">
        <div>
          <div class="setting-title">${escapeHtml(ex.name)}</div>
          <div class="setting-sub">${ex.defaultSets} sets × ${ex.defaultReps} reps</div>
        </div>
        <button type="button" class="icon-btn-sm danger-text" data-remove-routine-ex="${i}">&times;</button>
      </div>
    `).join('');
  }

  function saveRoutineFromModal() {
    const name = document.getElementById('routine-name-input').value.trim();
    const focus = document.getElementById('routine-focus-input').value.trim() || 'Custom Gym Split';
    if (!name) {
      showToast('Enter a routine name first');
      return;
    }
    if (!editingRoutineExercises.length) {
      showToast('Add at least one exercise');
      return;
    }

    if (editingRoutineId) {
      const idx = state.routines.findIndex((r) => r.id === editingRoutineId);
      if (idx >= 0) {
        state.routines[idx] = { ...state.routines[idx], name, focus, exercises: editingRoutineExercises };
      }
    } else {
      state.routines.push({
        id: `custom_${Date.now()}`,
        emoji: '🏋️',
        name,
        focus,
        exercises: editingRoutineExercises
      });
    }
    saveState();
    document.getElementById('modal-routine-editor').classList.add('hidden');
    showToast(`Saved routine "${name}"`);
    renderAll();
  }

  // --------------------------------------------------------------------------
  // Sample Streak Loader & Data Backup
  // --------------------------------------------------------------------------

  function loadSampleData() {
    if (state.history.length && !confirm('Add 10 sample workouts to preview streaks, charts & PRs?')) return;
    const now = new Date();
    const samples = [
      { daysAgo: 0, type: 'gym', title: 'Push Day', dur: 2640, ex: [
        { name: 'Barbell Bench Press', muscle: 'Chest', sets: [{ weight: 185, reps: 8, done: true }, { weight: 195, reps: 6, done: true }, { weight: 195, reps: 6, done: true }, { weight: 175, reps: 10, done: true }] },
        { name: 'Incline Dumbbell Press', muscle: 'Chest', sets: [{ weight: 65, reps: 10, done: true }, { weight: 65, reps: 10, done: true }, { weight: 65, reps: 9, done: true }] },
        { name: 'Tricep Rope Pushdown', muscle: 'Arms', sets: [{ weight: 55, reps: 12, done: true }, { weight: 55, reps: 12, done: true }, { weight: 55, reps: 12, done: true }] }
      ]},
      { daysAgo: 1, type: 'challenge', title: '50 EXPLOSIVE PUSH-UPS', dur: 402, sets: 5, reps: 50 },
      { daysAgo: 2, type: 'gym', title: 'Pull Day', dur: 2880, ex: [
        { name: 'Lat Pulldown', muscle: 'Back', sets: [{ weight: 130, reps: 10, done: true }, { weight: 140, reps: 8, done: true }, { weight: 140, reps: 8, done: true }] },
        { name: 'Seated Cable Row', muscle: 'Back', sets: [{ weight: 125, reps: 10, done: true }, { weight: 125, reps: 10, done: true }, { weight: 135, reps: 8, done: true }] },
        { name: 'Dumbbell Bicep Curl', muscle: 'Arms', sets: [{ weight: 35, reps: 12, done: true }, { weight: 35, reps: 12, done: true }, { weight: 35, reps: 10, done: true }] }
      ]},
      { daysAgo: 3, type: 'gym', title: 'Leg Day', dur: 3120, ex: [
        { name: 'Barbell Back Squat', muscle: 'Legs', sets: [{ weight: 225, reps: 8, done: true }, { weight: 245, reps: 6, done: true }, { weight: 245, reps: 6, done: true }] },
        { name: 'Romanian Deadlift', muscle: 'Legs', sets: [{ weight: 185, reps: 10, done: true }, { weight: 185, reps: 10, done: true }, { weight: 185, reps: 10, done: true }] }
      ]},
      { daysAgo: 4, type: 'challenge', title: '75 POWER AIR SQUATS', dur: 365, sets: 5, reps: 75 },
      { daysAgo: 5, type: 'gym', title: 'Upper Power', dur: 2520, ex: [
        { name: 'Barbell Bench Press', muscle: 'Chest', sets: [{ weight: 175, reps: 8, done: true }, { weight: 185, reps: 6, done: true }, { weight: 185, reps: 6, done: true }] },
        { name: 'Overhead Barbell Press', muscle: 'Shoulders', sets: [{ weight: 115, reps: 8, done: true }, { weight: 115, reps: 8, done: true }, { weight: 115, reps: 7, done: true }] }
      ]},
      { daysAgo: 6, type: 'challenge', title: '40 ATHLETIC BURPEES', dur: 440, sets: 5, reps: 40 }
    ];

    for (const s of samples) {
      const dk = todayKey(addDays(now, -s.daysAgo));
      if (s.type === 'gym') {
        let vol = 0, sets = 0, reps = 0;
        s.ex.forEach((e) => e.sets.forEach((st) => { sets++; reps += st.reps; vol += st.weight * st.reps; }));
        state.history.push({
          id: `demo_${s.daysAgo}_${Date.now()}`,
          type: 'gym',
          title: s.title,
          date: dk,
          durationSec: s.dur,
          setsCompleted: sets,
          totalReps: reps,
          totalVolume: vol,
          estKcal: 260,
          xp: 220,
          exercises: s.ex
        });
      } else {
        state.history.push({
          id: `demo_${s.daysAgo}_${Date.now()}`,
          type: 'challenge',
          title: s.title,
          date: dk,
          durationSec: s.dur,
          setsCompleted: s.sets,
          totalReps: s.reps,
          totalVolume: 0,
          estKcal: 95,
          xp: 150
        });
      }
    }
    state.history.sort((a, b) => b.date.localeCompare(a.date));
    saveState();
    showToast('Loaded 7-day sample streak & PR history!');
    switchTab('progress');
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitone-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  }

  function importBackup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!imported || !Array.isArray(imported.history)) throw new Error('Invalid');
        state = { ...defaultState(), ...imported };
        saveState();
        renderAll();
        showToast('FitOne backup restored!');
      } catch {
        showToast('Could not read that backup file.');
      }
    };
    reader.readAsText(file);
  }

  // --------------------------------------------------------------------------
  // Event Wiring
  // --------------------------------------------------------------------------

  function bindEvents() {
    // Bottom Navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Active session resume pill
    document.getElementById('active-session-pill').addEventListener('click', () => switchTab('workout'));

    // Today tab buttons
    document.getElementById('btn-sound-quick').addEventListener('click', () => {
      state.profile.soundEnabled = !state.profile.soundEnabled;
      saveState();
      renderAll();
      showToast(state.profile.soundEnabled ? 'Sounds enabled' : 'Sounds muted');
    });

    document.getElementById('btn-dismiss-install').addEventListener('click', () => {
      state.profile.installBannerDismissed = true;
      saveState();
      document.getElementById('ios-install-banner').classList.add('hidden');
    });

    document.getElementById('btn-swap-challenge').addEventListener('click', () => {
      if (state.challengeOffset.date !== todayKey()) {
        state.challengeOffset = { date: todayKey(), offset: 1 };
      } else {
        state.challengeOffset.offset = (state.challengeOffset.offset + 1) % DAILY_CHALLENGES.length;
      }
      saveState();
      renderAll();
      showToast('Swapped today\'s daily challenge');
    });

    document.getElementById('btn-today-challenge-demo').addEventListener('click', () => {
      const ch = getTodayChallenge(0);
      openFormDemo(ch.movement, ch.muscle, ch.tip);
    });
    document.getElementById('btn-ch-watch-demo').addEventListener('click', () => {
      const s = state.activeSession;
      if (s && s.type === 'challenge') {
        openFormDemo(s.movement, s.muscle, s.tip);
      }
    });
    document.getElementById('btn-demo-close').addEventListener('click', closeFormDemo);
    document.getElementById('btn-demo-save-url').addEventListener('click', saveCustomDemoUrl);
    document.getElementById('btn-demo-reset-url').addEventListener('click', resetCustomDemoUrl);
    document.getElementById('modal-form-demo').addEventListener('click', (e) => {
      if (e.target.id === 'modal-form-demo') closeFormDemo();
    });

    document.getElementById('btn-start-challenge').addEventListener('click', startDailyChallenge);
    document.getElementById('btn-idle-start-challenge').addEventListener('click', startDailyChallenge);
    document.getElementById('btn-quick-empty-gym').addEventListener('click', () => startGymWorkout(null));
    document.getElementById('btn-idle-start-gym').addEventListener('click', () => startGymWorkout(null));
    document.getElementById('btn-new-routine-home').addEventListener('click', () => openRoutineEditor(null));
    document.getElementById('btn-new-routine-profile').addEventListener('click', () => openRoutineEditor(null));

    // Delegated clicks across app
    document.addEventListener('click', (e) => {
      const t = e.target;

      // Open Exercise Form Demo Modal
      const demoBtn = t.closest('[data-open-demo]');
      if (demoBtn) {
        openFormDemo(demoBtn.dataset.openDemo, demoBtn.dataset.demoMuscle || 'Strength');
        return;
      }

      // Tap lite-YouTube poster to launch inline iframe player
      const playYtBtn = t.closest('[data-play-yt]');
      if (playYtBtn) {
        const vidId = playYtBtn.dataset.playYt;
        const embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vidId)}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
        const stage = document.getElementById('demo-video-stage');
        stage.innerHTML = `
          <iframe src="${embedSrc}" title="Exercise form demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
        `;
        return;
      }

      // MP4 slow-mo speed selector inside demo modal
      const speedBtn = t.closest('[data-vid-speed]');
      if (speedBtn) {
        const vid = document.getElementById('demo-html5-video');
        if (vid) vid.playbackRate = Number(speedBtn.dataset.vidSpeed) || 1;
        document.querySelectorAll('[data-vid-speed]').forEach((b) => {
          b.classList.toggle('active', b === speedBtn);
        });
        return;
      }

      // Start routine card
      const routineBtn = t.closest('[data-start-routine]');
      if (routineBtn) {
        const r = state.routines.find((x) => x.id === routineBtn.dataset.startRoutine);
        if (r) startGymWorkout(r);
        return;
      }

      // Warmup toggle
      const warmupBtn = t.closest('[data-warmup-id]');
      if (warmupBtn) {
        const id = warmupBtn.dataset.warmupId;
        const idx = state.warmupsDone.ids.indexOf(id);
        if (idx >= 0) state.warmupsDone.ids.splice(idx, 1);
        else {
          state.warmupsDone.ids.push(id);
          SFX.check();
        }
        saveState();
        renderAll();
        return;
      }

      // Gym workout delegated actions
      const toggleSetBtn = t.closest('[data-toggle-set]');
      if (toggleSetBtn && state.activeSession?.type === 'gym') {
        const [exIdx, setIdx] = toggleSetBtn.dataset.toggleSet.split(':').map(Number);
        const ex = state.activeSession.exercises[exIdx];
        const set = ex?.sets[setIdx];
        if (!set) return;
        set.done = !set.done;
        if (set.done) {
          const prevBest = getHistoricalBestE1RM(ex.name);
          const curE1RM = estimate1RM(set.weight, set.reps);
          if (prevBest > 0 && curE1RM > prevBest) {
            SFX.pr();
            showToast(`🏆 New PR on ${ex.name}!`);
          } else {
            SFX.check();
          }
          if (state.profile.autoRest) {
            const restSec = state.profile.defaultRestSec || 90;
            state.activeSession.restTotalSec = restSec;
            state.activeSession.restEndAt = Date.now() + restSec * 1000;
          }
        }
        saveState();
        renderWorkoutTab();
        return;
      }

      const cycleTagBtn = t.closest('[data-cycle-tag]');
      if (cycleTagBtn && state.activeSession?.type === 'gym') {
        const [exIdx, setIdx] = cycleTagBtn.dataset.cycleTag.split(':').map(Number);
        const set = state.activeSession.exercises[exIdx]?.sets[setIdx];
        if (!set) return;
        set.tag = set.tag === '' ? 'W' : (set.tag === 'W' ? 'D' : '');
        saveState();
        renderWorkoutTab();
        return;
      }

      const addSetBtn = t.closest('[data-add-set]');
      if (addSetBtn && state.activeSession?.type === 'gym') {
        const exIdx = Number(addSetBtn.dataset.addSet);
        const ex = state.activeSession.exercises[exIdx];
        const prev = ex.sets[ex.sets.length - 1] || { weight: '', reps: 10 };
        ex.sets.push({ weight: prev.weight, reps: prev.reps, done: false, tag: '' });
        saveState();
        renderWorkoutTab();
        return;
      }

      const remLastSetBtn = t.closest('[data-remove-last-set]');
      if (remLastSetBtn && state.activeSession?.type === 'gym') {
        const exIdx = Number(remLastSetBtn.dataset.removeLastSet);
        const ex = state.activeSession.exercises[exIdx];
        if (ex.sets.length > 1) ex.sets.pop();
        saveState();
        renderWorkoutTab();
        return;
      }

      const remExBtn = t.closest('[data-remove-ex]');
      if (remExBtn && state.activeSession?.type === 'gym') {
        const exIdx = Number(remExBtn.dataset.removeEx);
        state.activeSession.exercises.splice(exIdx, 1);
        saveState();
        renderWorkoutTab();
        return;
      }

      // Calendar day click
      const calBtn = t.closest('[data-cal-date]');
      if (calBtn) {
        selectedCalDate = selectedCalDate === calBtn.dataset.calDate ? null : calBtn.dataset.calDate;
        renderAll();
        return;
      }

      // Delete history log
      const delHistBtn = t.closest('[data-delete-history]');
      if (delHistBtn) {
        if (!confirm('Delete this workout from history?')) return;
        state.history = state.history.filter((h) => h.id !== delHistBtn.dataset.deleteHistory);
        saveState();
        renderAll();
        return;
      }

      // Close modal button
      const closeModalBtn = t.closest('[data-close-modal]');
      if (closeModalBtn) {
        document.getElementById(closeModalBtn.dataset.closeModal).classList.add('hidden');
        return;
      }

      // Exercise picker muscle chip
      const muscleChip = t.closest('[data-pick-muscle]');
      if (muscleChip) {
        pickerSelectedMuscle = muscleChip.dataset.pickMuscle;
        renderExercisePicker();
        return;
      }

      // Exercise picker choose item
      const chooseEx = t.closest('[data-choose-ex]');
      if (chooseEx) {
        handleExerciseChosen(chooseEx.dataset.chooseEx, chooseEx.dataset.chooseMuscle);
        return;
      }

      // Profile routine actions
      const editR = t.closest('[data-edit-routine]');
      if (editR) {
        openRoutineEditor(editR.dataset.editRoutine);
        return;
      }

      const delR = t.closest('[data-delete-routine]');
      if (delR) {
        if (state.routines.length <= 1) {
          showToast('Keep at least one routine');
          return;
        }
        if (!confirm('Delete this gym routine?')) return;
        state.routines = state.routines.filter((r) => r.id !== delR.dataset.deleteRoutine);
        saveState();
        renderAll();
        return;
      }

      const remRoutineEx = t.closest('[data-remove-routine-ex]');
      if (remRoutineEx) {
        editingRoutineExercises.splice(Number(remRoutineEx.dataset.removeRoutineEx), 1);
        renderRoutineEditorList();
      }
    });

    // Live inputs inside gym exercise cards
    document.getElementById('gym-exercises-container').addEventListener('input', (e) => {
      const inp = e.target.closest('[data-set-field]');
      if (!inp || state.activeSession?.type !== 'gym') return;
      const [exIdx, setIdx] = inp.dataset.idx.split(':').map(Number);
      const field = inp.dataset.setField;
      const set = state.activeSession.exercises[exIdx]?.sets[setIdx];
      if (!set) return;
      set[field] = inp.value === '' ? '' : Number(inp.value);
      saveState();
      // Update HUD numbers immediately without re-rendering inputs (keeps focus on iPhone!)
      const stats = computeLiveGymStats(state.activeSession);
      document.getElementById('gym-hud-volume').textContent = `${formatNumber(stats.totalVolume)} ${getUnit()}`;
      document.getElementById('gym-hud-reps').textContent = formatNumber(stats.totalReps);
    });

    document.getElementById('gym-workout-name-input').addEventListener('input', (e) => {
      if (state.activeSession?.type !== 'gym') return;
      state.activeSession.title = e.target.value;
      document.getElementById('gym-session-title-top').textContent = (e.target.value || 'GYM WORKOUT').toUpperCase();
      saveState();
    });

    // Challenge Runner Controls
    document.getElementById('btn-ch-rep-dec').addEventListener('click', () => {
      const s = state.activeSession;
      if (!s || s.type !== 'challenge') return;
      s.currentReps = Math.max(1, s.currentReps - 1);
      saveState();
      renderWorkoutTab();
    });

    document.getElementById('btn-ch-rep-inc').addEventListener('click', () => {
      const s = state.activeSession;
      if (!s || s.type !== 'challenge') return;
      s.currentReps++;
      saveState();
      renderWorkoutTab();
    });

    document.getElementById('btn-ch-complete-set').addEventListener('click', completeChallengeSet);

    const toggleChPause = () => {
      const s = state.activeSession;
      if (!s || s.type !== 'challenge') return;
      const now = Date.now();
      if (!s.isPaused) {
        s.accumulatedMs += Math.max(0, now - s.resumedAt);
        s.setAccumulatedMs = (s.setAccumulatedMs || 0) + Math.max(0, now - (s.setStartedAt || now));
        if (s.restEndAt) {
          s.pausedRestRemainingMs = Math.max(0, s.restEndAt - now);
          s.restEndAt = null;
        }
        s.isPaused = true;
      } else {
        s.resumedAt = now;
        s.setStartedAt = now;
        if (s.pausedRestRemainingMs > 0) {
          s.restEndAt = now + s.pausedRestRemainingMs;
          s.pausedRestRemainingMs = 0;
        }
        s.isPaused = false;
      }
      saveState();
      renderWorkoutTab();
    };

    document.getElementById('btn-ch-pause').addEventListener('click', toggleChPause);
    document.getElementById('btn-ch-pause-top').addEventListener('click', toggleChPause);
    document.getElementById('btn-ch-end').addEventListener('click', discardActiveSession);
    document.getElementById('btn-ch-end-top').addEventListener('click', discardActiveSession);

    document.getElementById('btn-ch-rest-minus').addEventListener('click', () => {
      const s = state.activeSession;
      if (s?.restEndAt) {
        s.restEndAt = Math.max(Date.now(), s.restEndAt - 15000);
        saveState();
        renderWorkoutTab();
      }
    });
    document.getElementById('btn-ch-rest-plus').addEventListener('click', () => {
      const s = state.activeSession;
      if (s?.restEndAt) {
        s.restEndAt += 15000;
        s.restTotalSec = (s.restTotalSec || 45) + 15;
        saveState();
        renderWorkoutTab();
      }
    });
    document.getElementById('btn-ch-skip-rest').addEventListener('click', () => {
      const s = state.activeSession;
      if (s) {
        s.restEndAt = null;
        s.setStartedAt = Date.now();
        s.setAccumulatedMs = 0;
        saveState();
        renderWorkoutTab();
      }
    });

    // Gym Controls
    document.getElementById('btn-open-exercise-picker').addEventListener('click', () => openExercisePicker('gym'));
    document.getElementById('btn-gym-finish-top').addEventListener('click', finishGymSession);
    document.getElementById('btn-gym-finish-bottom').addEventListener('click', finishGymSession);
    document.getElementById('btn-gym-cancel').addEventListener('click', discardActiveSession);
    document.getElementById('btn-gym-discard-bottom').addEventListener('click', discardActiveSession);

    document.getElementById('btn-gym-manual-rest').addEventListener('click', () => {
      const s = state.activeSession;
      if (!s || s.type !== 'gym') return;
      const restSec = state.profile.defaultRestSec || 90;
      s.restTotalSec = restSec;
      s.restEndAt = Date.now() + restSec * 1000;
      saveState();
      updateGymRestBar(s);
    });
    document.getElementById('btn-gym-rest-minus').addEventListener('click', () => {
      const s = state.activeSession;
      if (s?.restEndAt) {
        s.restEndAt = Math.max(Date.now(), s.restEndAt - 15000);
        saveState();
        updateGymRestBar(s);
      }
    });
    document.getElementById('btn-gym-rest-plus').addEventListener('click', () => {
      const s = state.activeSession;
      if (s?.restEndAt) {
        s.restEndAt += 15000;
        s.restTotalSec = (s.restTotalSec || 90) + 15;
        saveState();
        updateGymRestBar(s);
      }
    });
    document.getElementById('btn-gym-rest-skip').addEventListener('click', () => {
      if (state.activeSession) {
        state.activeSession.restEndAt = null;
        saveState();
        updateGymRestBar(state.activeSession);
      }
    });

    // Exercise Picker Search & Custom Add
    document.getElementById('picker-search-input').addEventListener('input', renderExercisePicker);
    document.getElementById('btn-add-custom-exercise').addEventListener('click', () => {
      const prefill = document.getElementById('picker-search-input').value.trim();
      const name = prompt('Exercise name:', prefill);
      if (!name || !name.trim()) return;
      const cleanName = name.trim();
      const muscle = pickerSelectedMuscle === 'All' ? 'Custom' : pickerSelectedMuscle;
      state.customExercises.unshift({ name: cleanName, muscle });
      saveState();
      handleExerciseChosen(cleanName, muscle);
    });

    // Routine Editor Modal
    document.getElementById('btn-routine-add-ex').addEventListener('click', () => openExercisePicker('routine'));
    document.getElementById('btn-save-routine').addEventListener('click', saveRoutineFromModal);

    // Calendar month nav
    document.getElementById('btn-cal-prev').addEventListener('click', () => {
      calViewMonth--;
      if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
      selectedCalDate = null;
      renderAll();
    });
    document.getElementById('btn-cal-next').addEventListener('click', () => {
      calViewMonth++;
      if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
      selectedCalDate = null;
      renderAll();
    });

    // Profile preferences
    document.getElementById('input-athlete-name').addEventListener('input', (e) => {
      state.profile.name = e.target.value;
      const initial = (e.target.value || 'A').trim().charAt(0).toUpperCase() || 'A';
      document.getElementById('profile-avatar-initials').textContent = initial;
      saveState();
    });

    document.getElementById('unit-lbs').addEventListener('click', () => {
      state.profile.unit = 'lbs';
      saveState();
      renderAll();
    });
    document.getElementById('unit-kg').addEventListener('click', () => {
      state.profile.unit = 'kg';
      saveState();
      renderAll();
    });

    document.getElementById('btn-goal-dec').addEventListener('click', () => {
      state.profile.weeklyGoal = Math.max(1, (state.profile.weeklyGoal || 4) - 1);
      saveState();
      renderAll();
    });
    document.getElementById('btn-goal-inc').addEventListener('click', () => {
      state.profile.weeklyGoal = Math.min(7, (state.profile.weeklyGoal || 4) + 1);
      saveState();
      renderAll();
    });

    document.getElementById('select-rest-seconds').addEventListener('change', (e) => {
      state.profile.defaultRestSec = Number(e.target.value) || 90;
      saveState();
    });

    document.getElementById('toggle-sound').addEventListener('change', (e) => {
      state.profile.soundEnabled = e.target.checked;
      saveState();
    });

    document.getElementById('toggle-auto-rest').addEventListener('change', (e) => {
      state.profile.autoRest = e.target.checked;
      saveState();
    });

    document.getElementById('btn-export-data').addEventListener('click', exportBackup);
    document.getElementById('btn-import-data').addEventListener('click', () => {
      document.getElementById('import-file-input').click();
    });
    document.getElementById('import-file-input').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) importBackup(f);
      e.target.value = '';
    });

    document.getElementById('btn-load-demo').addEventListener('click', loadSampleData);
    document.getElementById('btn-reset-data').addEventListener('click', () => {
      if (!confirm('Reset all FitOne workout history, PRs, and custom routines?')) return;
      state = defaultState();
      saveState();
      renderAll();
      showToast('All FitOne data reset');
    });

    // Celebration Modal Buttons
    const closeCeleb = () => document.getElementById('modal-celebration').classList.add('hidden');
    document.getElementById('btn-celeb-close').addEventListener('click', closeCeleb);
    document.getElementById('btn-celeb-home').addEventListener('click', closeCeleb);
    document.getElementById('btn-celeb-share').addEventListener('click', shareLastWorkout);
    document.getElementById('btn-celeb-share-top').addEventListener('click', shareLastWorkout);

    // Re-sync WakeLock on visibility change (iOS Safari releases wake lock on lock)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        syncWakeLock();
        tickTimers();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Live 1-Second Heartbeat (Updates Clocks Without Disrupting Inputs)
  // --------------------------------------------------------------------------

  function tickTimers() {
    const s = state.activeSession;
    if (!s) return;

    const elapsedStr = formatMMSS(getSessionElapsedSec(s));
    document.getElementById('active-pill-timer').textContent = elapsedStr;

    if (currentTab === 'workout') {
      if (s.type === 'challenge') {
        renderActiveChallenge(s);
      } else {
        document.getElementById('gym-live-clock').textContent = elapsedStr;
        updateGymRestBar(s);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Service Worker Registration
  // --------------------------------------------------------------------------

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // --------------------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------------------

  bindEvents();
  renderAll();
  syncWakeLock();
  registerServiceWorker();
  setInterval(tickTimers, 500);
})();
