// --- GAME DATA DEFINITIONS ---
const CLASSES = {
  ranger: {
    id: 'ranger',
    name: 'Ranger: Keen Eye',
    short: 'Ranger',
    tag: 'RNG',
    color: 'text-gem',
    perk: '+6% crit, +5% gold',
    lore: 'Precision reps pierce boss armor with sharp critical hits.',
    critBonus: 0.06,
    goldMult: 1.05,
    powerMult: 1.0,
    xpMult: 1.0,
    critDmgMult: 2.0
  },
  knight: {
    id: 'knight',
    name: 'Knight: Bulwark',
    short: 'Knight',
    tag: 'KNT',
    color: 'text-gold',
    perk: '+8% power, +4%/day streak',
    lore: 'Unbroken daily discipline Forges heavier strikes.',
    critBonus: 0.0,
    goldMult: 1.0,
    powerMult: 1.08,
    xpMult: 1.0,
    critDmgMult: 2.0
  },
  monk: {
    id: 'monk',
    name: 'Monk: Inner Calm',
    short: 'Monk',
    tag: 'MNK',
    color: 'text-gem',
    perk: '+5% XP, +8% gold',
    lore: 'Controlled tempo yields richer experience and loot.',
    critBonus: 0.02,
    goldMult: 1.08,
    powerMult: 1.0,
    xpMult: 1.05,
    critDmgMult: 2.0
  },
  berserker: {
    id: 'berserker',
    name: 'Berserker: Blood Rage',
    short: 'Berserker',
    tag: 'BSK',
    color: 'text-ember',
    perk: '+3% crit, 2.4x crit dmg',
    lore: 'Fierce strikes reward deep, explosive pushup sets.',
    critBonus: 0.03,
    goldMult: 1.0,
    powerMult: 1.03,
    xpMult: 1.0,
    critDmgMult: 2.4
  }
};

const STAGES = [
  { id: 1, name: 'Field Slime', quote: 'A timid blob in the grass.', baseHpMult: 0.4, xp: 61, gold: 6, color: '#38BDF8', type: 'slime' },
  { id: 2, name: 'Forest Goblin', quote: 'Quick hands, weak chin.', baseHpMult: 0.7, xp: 85, gold: 9, color: '#4ADE80', type: 'goblin' },
  { id: 3, name: 'Moss Golem', quote: 'Ancient stone bound by roots.', baseHpMult: 1.0, xp: 115, gold: 14, color: '#A3E635', type: 'golem' },
  { id: 4, name: 'River Drake', quote: 'Mist rises where its tail strikes.', baseHpMult: 1.35, xp: 150, gold: 19, color: '#4CC9F0', type: 'drake' },
  { id: 5, name: 'Stone Sentinel', quote: 'Guardian of the old bridge.', baseHpMult: 1.75, xp: 195, gold: 25, color: '#A6A2BE', type: 'sentinel' },
  { id: 6, name: 'Meadow Warden', quote: 'Master of Sunlit Meadow.', baseHpMult: 2.3, xp: 280, gold: 40, color: '#FF7A00', type: 'warden' }
];

const PRACTICE_EXERCISES = [
  { name: 'Push-ups', desc: 'Camera + form check', tier: 'Standard', icon: 'pushup' },
  { name: 'Squats', desc: 'Knee depth tracked', tier: 'Standard', icon: 'squat' },
  { name: 'Sit-ups', desc: 'Core crunch angle', tier: 'Core', icon: 'situp' },
  { name: 'Plank', desc: 'Form-gated timer', tier: 'Hold', icon: 'plank' },
  { name: 'Pull-ups', desc: 'Upper back & arms', tier: 'Advanced', icon: 'pullup' },
  { name: 'Dips', desc: 'Chest & triceps', tier: 'Advanced', icon: 'dip' }
];

const DEEDS_DATA = [
  { id: 'first_blood', title: 'First Blood', desc: 'Complete your very first rep in battle or practice.', req: 1, type: 'lifetimeReps', rewardGems: 5, titleReward: 'Slime Hunter' },
  { id: 'fifty_club', title: 'Iron Arms', desc: 'Accumulate 50 lifetime reps.', req: 50, type: 'lifetimeReps', rewardGems: 10, titleReward: 'Iron Squire' },
  { id: 'century', title: 'Centurion of Sweat', desc: 'Accumulate 100 lifetime reps.', req: 100, type: 'lifetimeReps', rewardGems: 20, titleReward: 'Centurion' },
  { id: 'boss_slayer', title: 'Meadow Conqueror', desc: 'Defeat Stage 3 Moss Golem.', req: 4, type: 'unlockedStage', rewardGems: 15, titleReward: 'Golem Breaker' },
  { id: 'chapter_master', title: 'Warden Bane', desc: 'Clear all 6 stages of Sunlit Meadow.', req: 7, type: 'unlockedStage', rewardGems: 35, titleReward: 'Meadow Warden' },
  { id: 'speed_demon', title: 'Lightning Tempo', desc: 'Score at least 15 reps in 40s Time Attack.', req: 15, type: 'timeAttackBest', rewardGems: 15, titleReward: 'Swift Striker' }
];

const BAZAAR_ITEMS = [
  { id: 'elixir_xp', name: 'Ember Elixir', desc: '2x XP on your next completed battle.', cost: 45, currency: 'gold', kind: 'consumable' },
  { id: 'whetstone', name: 'Whetstone Charm', desc: '+25% damage on your next campaign battle.', cost: 40, currency: 'gold', kind: 'consumable' },
  { id: 'skin_crimson', name: 'Crimson Crest Avatar', desc: 'Unlock the Crimson Crest hero portrait.', cost: 15, currency: 'gems', kind: 'skin', avatarIdx: 2 },
  { id: 'skin_astral', name: 'Astral Warden Avatar', desc: 'Unlock the Astral Warden hero portrait.', cost: 25, currency: 'gems', kind: 'skin', avatarIdx: 3 }
];

const FANTASY_NAMES = ['Graystone', 'Ashford', 'Valen', 'Kaelen', 'Thorn', 'Bram', 'Riven', 'Solis', 'Draven', 'Garrick'];

// --- STATE MANAGEMENT ---
const STORAGE_KEY = 'pushup_rpg_personal_v1';

const DEFAULT_STATE = {
  onboarded: false,
  heroName: 'Graystone',
  heroClass: 'berserker',
  avatarIdx: 0,
  unlockedAvatars: [0, 1],
  title: 'Novice Squire',
  calibrationReps: 8,
  preferredVariant: 'full',
  trialReps: 0,
  weeklyGoalDays: 4,
  reminderTime: 'Evening',
  nudgeEnabled: true,
  gold: 40,
  gems: 0,
  xp: 0,
  level: 1,
  lifetimeReps: 0,
  unlockedStage: 1,
  selectedStage: 1,
  exerciseMode: 'Push-ups',
  timeAttackBest: 0,
  dailyReps: 0,
  dailyQuestClaimed: false,
  tributeClaimedDate: '',
  tributeDay: 1,
  lastActiveDate: '',
  history: {},
  upgrades: { power: 1, crit: 1, xp: 1 },
  claimedDeeds: [],
  buffs: { doubleXp: false, powerBoost: false },
  cameraStats: { totalCamReps: 0, perfectFormReps: 0, angleSum: 0, angleCount: 0 }
};

let state = loadState();
let obStep = 1;
let activeHeroSubTab = 'skills';
let resetConfirmArmed = false;

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDateKeyOffset(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getStreakDays() {
  let streak = 0;
  const todayDone = (state.history[getDateKeyOffset(0)] || 0) > 0;
  let offset = todayDone ? 0 : 1;
  while ((state.history[getDateKeyOffset(offset)] || 0) > 0) {
    streak += 1;
    offset += 1;
  }
  return streak;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const base = structuredClone(DEFAULT_STATE);
    const merged = {
      ...base,
      ...parsed,
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
      buffs: { ...base.buffs, ...(parsed.buffs || {}) },
      cameraStats: { ...base.cameraStats, ...(parsed.cameraStats || {}) },
      unlockedAvatars: Array.isArray(parsed.unlockedAvatars) ? parsed.unlockedAvatars : [0, 1]
    };
    const today = getTodayStr();
    if (merged.lastActiveDate !== today) {
      merged.dailyReps = 0;
      merged.dailyQuestClaimed = false;
      merged.lastActiveDate = today;
    }
    return merged;
  } catch (e) {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  state.lastActiveDate = getTodayStr();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// --- SVG GENERATORS ---
function getMonsterSVG(type, color) {
  if (type === 'slime') {
    return `<svg viewBox="0 0 100 100" aria-hidden="true" class="w-full h-full">
      <path d="M50 14 Q58 6 66 12 Q60 22 50 22 Z" fill="#4ADE80"/>
      <path d="M22 72 C18 48, 32 24, 50 24 C68 24, 82 48, 78 72 C76 82, 24 82, 22 72 Z" fill="${color}" stroke="#0A0A0F" stroke-width="3"/>
      <ellipse cx="38" cy="40" rx="6" ry="3" fill="#FFF" opacity="0.5" transform="rotate(-25 38 40)"/>
      <circle cx="40" cy="54" r="5" fill="#0A0A0F"/><circle cx="41" cy="52" r="1.8" fill="#FFF"/>
      <circle cx="60" cy="54" r="5" fill="#0A0A0F"/><circle cx="61" cy="52" r="1.8" fill="#FFF"/>
      <path d="M35 47 L44 50 M65 47 L56 50" stroke="#0A0A0F" stroke-width="3" stroke-linecap="round"/>
      <path d="M45 63 Q50 67 55 63" stroke="#0A0A0F" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </svg>`;
  }
  if (type === 'goblin') {
    return `<svg viewBox="0 0 100 100" aria-hidden="true" class="w-full h-full">
      <polygon points="15,42 30,36 28,52" fill="${color}" stroke="#0A0A0F" stroke-width="3"/>
      <polygon points="85,42 70,36 72,52" fill="${color}" stroke="#0A0A0F" stroke-width="3"/>
      <rect x="28" y="26" width="44" height="48" rx="18" fill="${color}" stroke="#0A0A0F" stroke-width="3"/>
      <circle cx="41" cy="48" r="5" fill="#FACC15"/><circle cx="41" cy="48" r="2" fill="#0A0A0F"/>
      <circle cx="59" cy="48" r="5" fill="#FACC15"/><circle cx="59" cy="48" r="2" fill="#0A0A0F"/>
      <path d="M36 41 L46 44 M64 41 L54 44" stroke="#0A0A0F" stroke-width="3" stroke-linecap="round"/>
      <path d="M38 62 L44 58 L50 62 L56 58 L62 62" stroke="#0A0A0F" stroke-width="2.5" fill="none"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="w-full h-full">
    <polygon points="50,12 82,32 76,78 24,78 18,32" fill="${color}" stroke="#0A0A0F" stroke-width="3.5"/>
    <polygon points="34,46 46,50 36,54" fill="#F5C451"/>
    <polygon points="66,46 54,50 64,54" fill="#F5C451"/>
    <rect x="36" y="62" width="28" height="6" rx="3" fill="#0A0A0F"/>
  </svg>`;
}

function getAvatarSVG(idx) {
  const palettes = [
    { skin: '#8D5524', hair: '#1E1B2E', accent: '#FF7A00' },
    { skin: '#E0AC69', hair: '#F5C451', accent: '#4CC9F0' },
    { skin: '#C68642', hair: '#FF3E00', accent: '#F5C451' },
    { skin: '#F1C27D', hair: '#4CC9F0', accent: '#FF7A00' }
  ];
  const p = palettes[idx % palettes.length];
  return `<svg viewBox="0 0 64 64" aria-hidden="true" class="w-12 h-12">
    <circle cx="32" cy="34" r="16" fill="${p.skin}"/>
    <path d="M16 30 C16 14, 48 14, 48 30 C44 22, 20 22, 16 30 Z" fill="${p.hair}"/>
    <rect x="17" y="24" width="30" height="4" rx="2" fill="${p.accent}"/>
    <circle cx="26" cy="34" r="2.2" fill="#0A0A0F"/>
    <circle cx="38" cy="34" r="2.2" fill="#0A0A0F"/>
    <path d="M28 42 Q32 45 36 42" stroke="#0A0A0F" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`;
}

function getClassCrestSVG(classId) {
  if (classId === 'ranger') {
    return `<svg viewBox="0 0 48 48" aria-hidden="true" class="w-10 h-10"><path d="M12 36L36 12M36 12H22M36 12V26" stroke="#4CC9F0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="32" r="4" fill="#F5C451"/></svg>`;
  }
  if (classId === 'knight') {
    return `<svg viewBox="0 0 48 48" aria-hidden="true" class="w-10 h-10"><path d="M24 6L38 12V24C38 33 31 39 24 42C17 39 10 33 10 24V12L24 6Z" fill="#161624" stroke="#F5C451" stroke-width="3"/><path d="M24 14V34M16 22H32" stroke="#FF7A00" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  if (classId === 'monk') {
    return `<svg viewBox="0 0 48 48" aria-hidden="true" class="w-10 h-10"><circle cx="24" cy="24" r="14" stroke="#4CC9F0" stroke-width="3" fill="none"/><circle cx="24" cy="24" r="6" fill="#FF7A00"/></svg>`;
  }
  return `<svg viewBox="0 0 48 48" aria-hidden="true" class="w-10 h-10"><path d="M24 6C18 15 12 20 12 30C12 37 17 42 24 42C31 42 36 37 36 30C36 22 31 17 29 14C28 18 26 20 24 20C25 14 24 10 24 6Z" fill="#FF3E00"/><path d="M24 20C20 25 18 28 18 33C18 37 21 40 24 40C27 40 30 37 30 33C30 28 28 25 24 20Z" fill="#F5C451"/></svg>`;
}

function getPracticeIconSVG(type) {
  const stroke = '#FF7A00';
  if (type === 'pushup') {
    return `<svg viewBox="0 0 32 32" aria-hidden="true" class="w-6 h-6"><line x1="4" y1="24" x2="28" y2="24" stroke="#4CC9F0" stroke-width="2"/><line x1="6" y1="16" x2="22" y2="12" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/><line x1="22" y1="12" x2="24" y2="24" stroke="#F4F2F8" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  if (type === 'squat') {
    return `<svg viewBox="0 0 32 32" aria-hidden="true" class="w-6 h-6"><circle cx="16" cy="7" r="3" fill="#F5C451"/><path d="M16 11V18L10 24M16 18L22 24" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
  }
  if (type === 'plank') {
    return `<svg viewBox="0 0 32 32" aria-hidden="true" class="w-6 h-6"><circle cx="16" cy="17" r="9" stroke="#4CC9F0" stroke-width="2.5" fill="none"/><path d="M16 12V17L20 19" stroke="#F5C451" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  }
  return `<svg viewBox="0 0 32 32" aria-hidden="true" class="w-6 h-6"><path d="M7 22L16 10L25 22" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
}

// --- RPG MATH & FORMULAS ---
function getHeroPower() {
  const cls = CLASSES[state.heroClass] || CLASSES.berserker;
  const base = 10;
  const upgBonus = 1 + (state.upgrades.power - 1) * 0.12;
  const streakBonus = cls.id === 'knight' ? 1 + Math.min(0.28, getStreakDays() * 0.04) : 1;
  return Math.round(base * cls.powerMult * upgBonus * streakBonus);
}

function getCritChance() {
  const cls = CLASSES[state.heroClass] || CLASSES.berserker;
  const base = 0.05 + (state.upgrades.crit - 1) * 0.04 + cls.critBonus;
  return Math.min(0.65, base);
}

function getStageMaxHP(stageObj) {
  const power = getHeroPower();
  const targetReps = Math.max(3, Math.round(state.calibrationReps * stageObj.baseHpMult));
  return targetReps * power;
}

function getXpRequired(lvl) {
  return 180 + (lvl - 1) * 90;
}

function awardRewards(xpGain, goldGain) {
  const cls = CLASSES[state.heroClass] || CLASSES.berserker;
  const xpMult = cls.xpMult * (1 + (state.upgrades.xp - 1) * 0.05) * (state.buffs.doubleXp ? 2 : 1);
  if (state.buffs.doubleXp) {
    state.buffs.doubleXp = false;
  }
  const finalXp = Math.round(xpGain * xpMult);
  const finalGold = Math.round(goldGain * cls.goldMult);

  state.xp += finalXp;
  state.gold += finalGold;

  let req = getXpRequired(state.level);
  while (state.xp >= req) {
    state.xp -= req;
    state.level += 1;
    req = getXpRequired(state.level);
    showToast(`Level Up! You reached Level ${state.level}!`);
  }
  saveState();
  return { finalXp, finalGold };
}

// --- ONBOARDING LOGIC (SCREENS 1-4) ---
function renderOnboarding() {
  setTrialVariant(state.preferredVariant || 'full');
  const tCount = document.getElementById('trial-rep-count');
  const bCount = document.getElementById('trial-btn-count');
  if (tCount) tCount.textContent = camState.trialReps;
  if (bCount) bCount.textContent = camState.trialReps;

  const list = document.getElementById('ob-class-list');
  const activeCls = CLASSES[state.heroClass] || CLASSES.berserker;
  document.getElementById('ob-class-sprite').innerHTML = getClassCrestSVG(activeCls.id);
  document.getElementById('ob-class-preview-name').textContent = activeCls.name;
  document.getElementById('ob-class-preview-perk').textContent = activeCls.perk;
  document.getElementById('ob-class-preview-lore').textContent = activeCls.lore;

  list.innerHTML = Object.values(CLASSES).map(c => {
    const selected = state.heroClass === c.id;
    return `
      <button onclick="selectObClass('${c.id}')" class="min-h-[68px] text-left p-3 rounded-2xl border transition flex items-center gap-2.5 ${selected ? 'bg-cardHover border-ember' : 'bg-card border-stroke hover:bg-cardHover'}">
        <div class="w-10 h-10 rounded-xl bg-void border border-stroke flex items-center justify-center shrink-0">${getClassCrestSVG(c.id)}</div>
        <div class="min-w-0">
          <div class="font-bold text-xs text-white truncate">${c.short}</div>
          <div class="text-[11px] text-muted truncate">${c.perk}</div>
        </div>
      </button>
    `;
  }).join('');

  document.getElementById('ob-name-input').value = state.heroName || 'Graystone';
  document.getElementById('ob-slime-preview').innerHTML = `<div class="w-12 h-12">${getMonsterSVG('slime', '#38BDF8')}</div>`;
  updateObReps(state.calibrationReps);
  updateObHeroCard();
  selectObTime(state.reminderTime || 'Evening');
  updateObNudgeUI();
}

function selectObClass(id) {
  state.heroClass = id;
  renderOnboarding();
}

function updateObReps(val) {
  const n = parseInt(val, 10) || 8;
  state.calibrationReps = n;
  document.getElementById('ob-rep-display').textContent = n;
  document.getElementById('ob-rep-slider').value = n;

  let badge = 'Beginner';
  let tier = 'Building strength, where most beginners land.';
  if (n >= 11 && n < 25) {
    badge = 'Warrior';
    tier = 'Seasoned warrior, foes will bring tougher armor.';
  } else if (n >= 25) {
    badge = 'Legendary Hero';
    tier = 'Titan strength, bosses scaled for elite endurance.';
  }
  document.getElementById('ob-tier-badge').textContent = badge;
  document.getElementById('ob-rep-tier').textContent = tier;

  const totalChapterReps = STAGES.reduce((acc, s) => acc + Math.max(3, Math.round(n * s.baseHpMult)), 0);
  document.getElementById('ob-chapter-reps').textContent = `${totalChapterReps} reps total`;
  selectObFreq(state.weeklyGoalDays);
  updateObHeroCard();
}

function updateObHeroCard() {
  const nameVal = document.getElementById('ob-name-input').value.trim() || 'Graystone';
  const cls = CLASSES[state.heroClass] || CLASSES.berserker;
  document.getElementById('ob-mini-avatar').innerHTML = getAvatarSVG(state.avatarIdx);
  document.getElementById('ob-card-name').textContent = nameVal;
  document.getElementById('ob-card-class').textContent = `Lv. ${state.level} ${cls.short}`;
  document.getElementById('ob-card-power').textContent = `${getHeroPower()} PWR`;
}

function generateRandomName() {
  const pick = FANTASY_NAMES[Math.floor(Math.random() * FANTASY_NAMES.length)];
  document.getElementById('ob-name-input').value = pick;
  state.heroName = pick;
  updateObNextLabel();
  updateObHeroCard();
}

function selectObFreq(days) {
  state.weeklyGoalDays = days;
  document.querySelectorAll('.ob-freq-btn').forEach(btn => {
    const active = parseInt(btn.dataset.freq, 10) === days;
    btn.className = `ob-freq-btn min-h-[44px] py-2 rounded-xl border text-sm font-bold transition ${active ? 'border-ember bg-ember text-void' : 'border-stroke bg-void text-muted'}`;
  });
  const weeklyEst = Math.round(state.calibrationReps * 3.5 * days);
  const word = days === 3 ? 'Three' : days === 4 ? 'Four' : 'Five';
  document.getElementById('ob-weekly-est').textContent = `${word} evenings a week. About ${weeklyEst} honest reps.`;
}

function selectObTime(t) {
  state.reminderTime = t;
  document.querySelectorAll('.ob-time-btn').forEach(btn => {
    const active = btn.dataset.time === t;
    btn.className = `ob-time-btn min-h-[44px] py-2 rounded-xl border text-xs font-bold transition ${active ? 'border-ember bg-ember text-void' : 'border-stroke bg-void text-muted'}`;
  });
}

function toggleObNudge() {
  state.nudgeEnabled = !state.nudgeEnabled;
  updateObNudgeUI();
}

function updateObNudgeUI() {
  const btn = document.getElementById('ob-nudge-btn');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(state.nudgeEnabled));
  btn.textContent = state.nudgeEnabled ? 'Nudge On' : 'Nudge Off';
  btn.className = state.nudgeEnabled
    ? 'min-h-[44px] px-3.5 py-2 rounded-xl bg-ember/15 border border-ember text-xs font-extrabold text-ember'
    : 'min-h-[44px] px-3.5 py-2 rounded-xl bg-void border border-stroke text-xs font-bold text-muted';
}

function updateObStepUI() {
  [1, 2, 3, 4].forEach(s => {
    document.getElementById(`ob-step-${s}`).classList.toggle('hidden', s !== obStep);
  });
  if (obStep !== 1 && typeof stopTrialCamera === 'function') {
    stopTrialCamera();
  }
  const backBtn = document.getElementById('ob-back-btn');
  backBtn.classList.toggle('invisible', obStep === 1 && !state.onboarded);
  const dots = document.getElementById('ob-dots').children;
  for (let i = 0; i < 4; i++) {
    dots[i].className = i + 1 === obStep ? 'h-2 w-7 rounded-full bg-ember transition-all' : 'h-2 w-2 rounded-full bg-stroke transition-all';
  }
  updateObNextLabel();
}

function updateObNextLabel() {
  const btnSpan = document.querySelector('#ob-next-btn span');
  const nameVal = document.getElementById('ob-name-input').value.trim() || 'Graystone';
  if (obStep === 1) btnSpan.textContent = 'Next: Choose Class';
  else if (obStep === 2) btnSpan.textContent = 'Next: Calibrate Strength';
  else if (obStep === 3) btnSpan.textContent = `Continue as ${nameVal}`;
  else btnSpan.textContent = 'Enter Sunlit Meadow';
}

document.getElementById('ob-name-input').addEventListener('input', () => {
  updateObNextLabel();
  updateObHeroCard();
});

function obNextStep() {
  if (obStep === 3) {
    const val = document.getElementById('ob-name-input').value.trim();
    state.heroName = val || 'Graystone';
  }
  if (obStep < 4) {
    obStep++;
    updateObStepUI();
  } else {
    finishOnboarding(false);
  }
}

function obPrevStep() {
  if (obStep > 1) {
    obStep--;
    updateObStepUI();
  } else if (state.onboarded) {
    finishOnboarding(true);
  }
}

function finishOnboarding(skipped) {
  if (typeof stopTrialCamera === 'function') stopTrialCamera();
  if (!skipped) {
    const val = document.getElementById('ob-name-input').value.trim();
    if (val) state.heroName = val;
  }
  state.onboarded = true;
  saveState();
  document.getElementById('view-onboarding').classList.add('hidden');
  document.getElementById('main-content').classList.remove('hidden');
  document.getElementById('bottom-nav').classList.remove('hidden');
  refreshAllUI();
}

// --- NAVIGATION & DASHBOARD (SCREEN 5) ---
function switchTab(tabName) {
  ['today', 'adventure', 'hero'].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tabName);
  });
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('text-ember', active);
    btn.classList.toggle('text-muted', !active);
  });
  refreshAllUI();
}

function switchHeroSubTab(sub) {
  activeHeroSubTab = sub;
  ['skills', 'deeds', 'bazaar', 'analytics'].forEach(panel => {
    document.getElementById(`hero-panel-${panel}`).classList.toggle('hidden', panel !== sub);
  });
  document.querySelectorAll('.hero-sub-btn').forEach(btn => {
    const active = btn.dataset.subtab === sub;
    btn.className = `hero-sub-btn min-h-[44px] rounded-xl text-xs font-extrabold ${active ? 'bg-ember text-void' : 'text-muted hover:text-white'}`;
  });
}

function setExerciseMode(mode) {
  state.exerciseMode = mode;
  saveState();
  refreshAllUI();
}

function renderPracticeGrid() {
  const grid = document.getElementById('practice-grid');
  grid.innerHTML = PRACTICE_EXERCISES.map(ex => `
    <button onclick="startPractice('${ex.name}')" class="min-h-[68px] fantasy-card hover:bg-cardHover rounded-2xl p-3.5 flex items-center gap-3 text-left transition">
      <div class="w-10 h-10 rounded-xl bg-void border border-stroke flex items-center justify-center shrink-0">
        ${getPracticeIconSVG(ex.icon)}
      </div>
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="text-sm font-bold text-white truncate">${ex.name}</span>
        </div>
        <div class="text-[11px] text-muted truncate">${ex.tier}: ${ex.desc}</div>
      </div>
    </button>
  `).join('');
}

function refreshAllUI() {
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'GOOD MORNING' : hr < 18 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
  document.getElementById('greeting-text').textContent = greet;
  document.getElementById('dash-lvl-pill').textContent = `LV ${state.level}`;

  const streak = getStreakDays();
  document.getElementById('dash-streak').textContent = `${streak}d`;
  document.getElementById('dash-hero-name').textContent = state.heroName;
  document.getElementById('dash-gold').textContent = state.gold;
  document.getElementById('dash-gems').textContent = state.gems;
  document.getElementById('adv-gold').textContent = state.gold;
  document.getElementById('adv-gems').textContent = state.gems;
  document.getElementById('hero-gold-inline').textContent = state.gold;

  const isPush = state.exerciseMode === 'Push-ups';
  document.getElementById('toggle-pushups').className = `min-h-[36px] px-3 py-1 rounded-lg transition ${isPush ? 'bg-ember text-void' : 'text-muted hover:text-white'}`;
  document.getElementById('toggle-squats').className = `min-h-[36px] px-3 py-1 rounded-lg transition ${!isPush ? 'bg-ember text-void' : 'text-muted hover:text-white'}`;

  const currentStageIdx = Math.min(STAGES.length - 1, Math.max(0, state.unlockedStage - 1));
  const stage = STAGES[currentStageIdx];
  const maxHp = getStageMaxHP(stage);
  const estReps = Math.ceil(maxHp / getHeroPower());

  document.getElementById('dash-enemy-name').textContent = stage.name;
  document.getElementById('dash-enemy-stage').textContent = `Sunlit Meadow: Stage ${stage.id} of ${STAGES.length}`;
  document.getElementById('dash-enemy-quote').textContent = stage.quote;
  document.getElementById('dash-enemy-sprite').innerHTML = `<div class="w-16 h-16">${getMonsterSVG(stage.type, stage.color)}</div>`;
  document.getElementById('dash-boss-hp').textContent = `${maxHp} HP`;
  document.getElementById('dash-est-reps').textContent = `~${estReps} reps`;
  document.getElementById('dash-reward-xp').textContent = `+${stage.xp} XP`;
  document.getElementById('dash-reward-gold').textContent = `+${stage.gold} Gold`;

  document.getElementById('dash-ta-record').textContent = `Best: ${state.timeAttackBest}`;
  document.getElementById('dash-ta-desc').textContent = `Beat your 40-second ${state.exerciseMode.toLowerCase()} record`;

  const dqVal = Math.min(40, state.dailyReps);
  document.getElementById('dq-counter').textContent = `${dqVal}/40`;
  document.getElementById('dq-bar').style.width = `${(dqVal / 40) * 100}%`;
  document.getElementById('dq-claim-area').classList.toggle('hidden', !(state.dailyReps >= 40 && !state.dailyQuestClaimed));

  const today = getTodayStr();
  const tributeBtn = document.getElementById('tribute-btn');
  document.getElementById('tribute-day').textContent = state.tributeDay;
  if (state.tributeClaimedDate === today) {
    tributeBtn.textContent = 'Claimed';
    tributeBtn.disabled = true;
    tributeBtn.className = 'min-h-[44px] px-4 py-2 rounded-xl bg-void border border-stroke text-muted font-bold text-xs shrink-0';
  } else {
    tributeBtn.textContent = 'Claim';
    tributeBtn.disabled = false;
    tributeBtn.className = 'min-h-[44px] px-4 py-2 rounded-xl bg-gold/15 border border-gold/50 text-gold font-extrabold text-xs hover:bg-gold hover:text-void transition shrink-0';
  }

  renderPracticeGrid();
  renderAdventureMap();
  renderHeroTab();
}

function claimDailyQuest() {
  if (state.dailyReps >= 40 && !state.dailyQuestClaimed) {
    state.dailyQuestClaimed = true;
    const r = awardRewards(40, 50);
    showToast(`Daily Quest Complete! +${r.finalGold} Gold & +${r.finalXp} XP`);
    refreshAllUI();
  }
}

function claimDailyTribute() {
  const today = getTodayStr();
  if (state.tributeClaimedDate === today) return;
  state.tributeClaimedDate = today;
  const bonusGold = 15 + state.tributeDay * 5;
  state.tributeDay += 1;
  awardRewards(20, bonusGold);
  showToast(`Daily Tribute Claimed! +${bonusGold} Gold`);
  refreshAllUI();
}

// --- SCREEN 6: ADVENTURE MAP ---
function renderAdventureMap() {
  const container = document.getElementById('adventure-nodes');
  const offsets = ['self-center', 'self-end mr-10', 'self-start ml-10', 'self-end mr-8', 'self-start ml-12', 'self-center'];
  const activeSelection = Math.min(STAGES.length, state.selectedStage);

  container.innerHTML = STAGES.map((s, idx) => {
    const unlocked = s.id <= state.unlockedStage;
    const completed = s.id < state.unlockedStage;
    const isFrontier = s.id === state.unlockedStage;
    const selected = s.id === activeSelection;

    return `
      <div class="${offsets[idx]} flex items-center gap-3">
        <button onclick="selectAdventureStage(${s.id})" aria-label="Stage ${s.id}: ${s.name}" class="relative w-14 h-14 rounded-full flex items-center justify-center border-2 transition ${
          isFrontier ? 'bg-emberDeep border-white pulse-danger scale-110' :
          selected ? 'bg-ember border-white scale-105' :
          completed ? 'bg-card border-gold text-gold' :
          unlocked ? 'bg-card border-ember' : 'bg-void border-stroke opacity-80'
        }">
          ${unlocked ? (completed ? '<span class="font-black text-base">OK</span>' : '<span class="text-white font-black text-sm">VS</span>') : '<span class="text-[11px] font-bold text-muted">LOCK</span>'}
          <span class="absolute -bottom-2 bg-void border border-stroke px-1.5 py-0.2 rounded text-[10px] font-extrabold text-white">S${s.id}</span>
        </button>
        ${selected ? `<div class="w-11 h-11">${getMonsterSVG(s.type, s.color)}</div>` : ''}
      </div>
    `;
  }).join('');

  const selStage = STAGES.find(s => s.id === activeSelection) || STAGES[0];
  const maxHp = getStageMaxHP(selStage);
  const estReps = Math.ceil(maxHp / getHeroPower());
  document.getElementById('adv-sel-label').textContent = `STAGE ${selStage.id}: ${selStage.name.toUpperCase()}`;
  document.getElementById('adv-sel-meta').textContent = `HP: ${maxHp} | ~${estReps} reps | +${selStage.xp} XP | +${selStage.gold} Gold`;
}

function selectAdventureStage(id) {
  if (id > state.unlockedStage) {
    showToast(`Defeat Stage ${state.unlockedStage} first to unlock!`);
    return;
  }
  state.selectedStage = id;
  saveState();
  renderAdventureMap();
}

function battleSelectedStage() {
  startBattleSession('campaign', state.selectedStage);
}

// --- SCREEN 7: HERO HUB (SKILLS, DEEDS, BAZAAR, ANALYTICS) ---
function renderHeroTab() {
  const cls = CLASSES[state.heroClass] || CLASSES.berserker;
  const streak = getStreakDays();
  document.getElementById('hero-avatar-svg').innerHTML = getAvatarSVG(state.avatarIdx);
  document.getElementById('hero-name-display').textContent = state.heroName;
  document.getElementById('hero-lifetime-reps').textContent = state.lifetimeReps;
  document.getElementById('hero-streak-badge').textContent = `${streak}d streak`;
  document.getElementById('hero-title-badge').textContent = state.title;
  document.getElementById('hero-class-badge').textContent = `${cls.short} (${cls.tag})`;

  const req = getXpRequired(state.level);
  document.getElementById('hero-lvl').textContent = state.level;
  document.getElementById('hero-next-lvl').textContent = state.level + 1;
  document.getElementById('hero-xp').textContent = state.xp;
  document.getElementById('hero-xp-req').textContent = req;
  document.getElementById('hero-xp-bar').style.width = `${Math.min(100, (state.xp / req) * 100)}%`;

  // Active Buffs Strip
  const buffBox = document.getElementById('hero-active-buffs');
  const activeBuffs = [];
  if (state.buffs.doubleXp) activeBuffs.push('<span class="px-2.5 py-1 rounded-lg bg-gem/15 border border-gem/50 text-[11px] font-bold text-gem">2x XP Elixir Ready</span>');
  if (state.buffs.powerBoost) activeBuffs.push('<span class="px-2.5 py-1 rounded-lg bg-ember/15 border border-ember/50 text-[11px] font-bold text-ember">+25% Damage Charm Ready</span>');
  if (activeBuffs.length) {
    buffBox.innerHTML = activeBuffs.join('');
    buffBox.classList.remove('hidden');
  } else {
    buffBox.classList.add('hidden');
  }

  // Skills Costs
  const pCost = 25 + (state.upgrades.power - 1) * 15;
  const cCost = 30 + (state.upgrades.crit - 1) * 20;
  const xCost = 30 + (state.upgrades.xp - 1) * 20;

  document.getElementById('attr-power-val').textContent = `Lv. ${state.upgrades.power} (+${(state.upgrades.power - 1) * 12}% dmg)`;
  document.getElementById('attr-crit-val').textContent = `Lv. ${state.upgrades.crit} (${Math.round(getCritChance() * 100)}% crit)`;
  document.getElementById('attr-xp-val').textContent = `Lv. ${state.upgrades.xp} (+${(state.upgrades.xp - 1) * 5}% XP)`;
  document.getElementById('btn-upg-power').textContent = `${pCost} G`;
  document.getElementById('btn-upg-crit').textContent = `${cCost} G`;
  document.getElementById('btn-upg-xp').textContent = `${xCost} G`;

  renderDeedsTab();
  renderBazaarTab();
  renderAnalyticsTab();
  switchHeroSubTab(activeHeroSubTab);
}

function renderDeedsTab() {
  const container = document.getElementById('deeds-list');
  container.innerHTML = DEEDS_DATA.map(d => {
    const currVal = state[d.type] || 0;
    const done = currVal >= d.req;
    const claimed = state.claimedDeeds.includes(d.id);
    const pct = Math.min(100, Math.round((currVal / d.req) * 100));

    return `
      <div class="fantasy-card ${done && !claimed ? 'border-gem' : ''} rounded-2xl p-4">
        <div class="flex items-start justify-between gap-3 mb-2">
          <div>
            <div class="font-bold text-sm text-white flex items-center gap-2 flex-wrap">
              <span>${d.title}</span>
              <span class="text-[11px] px-2 py-0.5 rounded-md bg-void border border-stroke text-muted">${d.titleReward}</span>
            </div>
            <p class="text-xs text-muted mt-0.5">${d.desc}</p>
          </div>
          <span class="text-xs font-extrabold text-gem shrink-0">+${d.rewardGems} D</span>
        </div>
        <div class="w-full h-2 bg-void rounded-full overflow-hidden mb-2">
          <div class="h-full bg-gem rounded-full" style="width: ${pct}%"></div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold text-muted">${Math.min(currVal, d.req)} / ${d.req}</span>
          ${
            claimed
              ? '<span class="text-xs font-bold text-gold">Earned</span>'
              : done
                ? `<button onclick="claimDeed('${d.id}')" class="min-h-[44px] px-4 py-1.5 rounded-xl bg-gem text-void font-extrabold text-xs">Claim +${d.rewardGems} D</button>`
                : '<span class="text-[11px] text-muted">In Progress</span>'
          }
        </div>
      </div>
    `;
  }).join('');
}

function claimDeed(id) {
  const deed = DEEDS_DATA.find(d => d.id === id);
  if (!deed || state.claimedDeeds.includes(id)) return;
  const currVal = state[deed.type] || 0;
  if (currVal < deed.req) return;
  state.claimedDeeds.push(id);
  state.gems += deed.rewardGems;
  state.title = deed.titleReward;
  saveState();
  showToast(`Deed Earned! Title "${deed.titleReward}" & +${deed.rewardGems} Gems!`);
  refreshAllUI();
}

function renderBazaarTab() {
  document.getElementById('bazaar-gold').textContent = `${state.gold} G`;
  document.getElementById('bazaar-gems').textContent = `${state.gems} D`;
  const list = document.getElementById('bazaar-list');

  list.innerHTML = BAZAAR_ITEMS.map(item => {
    const ownedSkin = item.kind === 'skin' && state.unlockedAvatars.includes(item.avatarIdx);
    const activeBuff = (item.id === 'elixir_xp' && state.buffs.doubleXp) || (item.id === 'whetstone' && state.buffs.powerBoost);
    const canAfford = (item.currency === 'gold' ? state.gold : state.gems) >= item.cost;
    const priceTag = `${item.cost} ${item.currency === 'gold' ? 'G' : 'D'}`;

    let btnLabel = priceTag;
    let disabled = false;
    if (ownedSkin) {
      btnLabel = state.avatarIdx === item.avatarIdx ? 'Equipped' : 'Equip';
    } else if (activeBuff) {
      btnLabel = 'Active';
      disabled = true;
    }

    return `
      <div class="fantasy-card rounded-2xl p-4 flex items-center justify-between gap-3">
        <div>
          <div class="font-bold text-sm text-white">${item.name}</div>
          <p class="text-xs text-muted mt-0.5">${item.desc}</p>
        </div>
        <button onclick="buyBazaarItem('${item.id}')" ${disabled ? 'disabled' : ''} class="min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-xs shrink-0 transition ${
          ownedSkin
            ? 'bg-gem/15 border border-gem text-gem'
            : activeBuff
              ? 'bg-void border border-stroke text-muted'
              : canAfford
                ? 'bg-gold/15 border border-gold/50 text-gold hover:bg-gold hover:text-void'
                : 'bg-void border border-stroke text-muted'
        }">${btnLabel}</button>
      </div>
    `;
  }).join('');
}

function buyBazaarItem(id) {
  const item = BAZAAR_ITEMS.find(x => x.id === id);
  if (!item) return;

  if (item.kind === 'skin' && state.unlockedAvatars.includes(item.avatarIdx)) {
    state.avatarIdx = item.avatarIdx;
    saveState();
    showToast(`Equipped ${item.name}!`);
    refreshAllUI();
    return;
  }

  if (item.id === 'elixir_xp' && state.buffs.doubleXp) return;
  if (item.id === 'whetstone' && state.buffs.powerBoost) return;

  if (item.currency === 'gold') {
    if (state.gold < item.cost) {
      showToast('Not enough Gold!');
      return;
    }
    state.gold -= item.cost;
  } else {
    if (state.gems < item.cost) {
      showToast('Not enough Gems! Claim Deeds to earn Gems.');
      return;
    }
    state.gems -= item.cost;
  }

  if (item.id === 'elixir_xp') state.buffs.doubleXp = true;
  if (item.id === 'whetstone') state.buffs.powerBoost = true;
  if (item.kind === 'skin') {
    if (!state.unlockedAvatars.includes(item.avatarIdx)) {
      state.unlockedAvatars.push(item.avatarIdx);
    }
    state.avatarIdx = item.avatarIdx;
  }

  saveState();
  showToast(`Purchased ${item.name}!`);
  refreshAllUI();
}

function renderAnalyticsTab() {
  const chart = document.getElementById('week-chart');
  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  let total7 = 0;
  const daysArr = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const reps = state.history[key] || 0;
    total7 += reps;
    daysArr.push({ letter: dayLetters[d.getDay()], reps, isToday: i === 0 });
  }
  document.getElementById('week-total-reps').textContent = total7;
  const maxDay = Math.max(10, ...daysArr.map(x => x.reps));

  chart.innerHTML = daysArr.map(item => {
    const hPct = Math.max(8, Math.round((item.reps / maxDay) * 100));
    return `
      <div class="flex flex-col items-center gap-1.5 h-full justify-end">
        <div class="w-full max-w-[24px] rounded-t-md transition-all ${item.reps > 0 ? 'bg-ember' : 'bg-stroke'}" style="height: ${hPct}%"></div>
        <span class="text-[11px] font-bold ${item.isToday ? 'text-ember' : 'text-muted'}">${item.letter}</span>
      </div>
    `;
  }).join('');

  const cs = state.cameraStats || { totalCamReps: 0, perfectFormReps: 0, angleSum: 0, angleCount: 0 };
  document.getElementById('ana-cam-reps').textContent = cs.totalCamReps;
  const rate = cs.totalCamReps > 0 ? Math.round((cs.perfectFormReps / cs.totalCamReps) * 100) : 0;
  document.getElementById('ana-form-rate').textContent = `${rate}%`;
  const avgDepth = cs.angleCount > 0 ? `${Math.round(cs.angleSum / cs.angleCount)}°` : '-';
  document.getElementById('ana-avg-depth').textContent = avgDepth;
}

function upgradeAttribute(attr) {
  const base = attr === 'power' ? 25 : 30;
  const step = attr === 'power' ? 15 : 20;
  const cost = base + (state.upgrades[attr] - 1) * step;

  if (state.gold < cost) {
    showToast('Not enough Gold! Defeat foes to earn more.');
    return;
  }
  state.gold -= cost;
  state.upgrades[attr] += 1;
  saveState();
  showToast(`Upgraded ${attr.toUpperCase()} to Level ${state.upgrades[attr]}!`);
  refreshAllUI();
}

function cycleAvatar() {
  const unlocked = state.unlockedAvatars && state.unlockedAvatars.length ? state.unlockedAvatars : [0, 1];
  const idx = unlocked.indexOf(state.avatarIdx);
  state.avatarIdx = unlocked[(idx + 1) % unlocked.length];
  saveState();
  renderHeroTab();
}

function promptRenameHero() {
  const box = document.getElementById('hero-name-display');
  const current = state.heroName;
  box.innerHTML = `<input id="inline-rename" type="text" maxlength="18" class="bg-void border border-ember rounded-lg px-2 py-0.5 text-white text-base w-36" />`;
  const inp = document.getElementById('inline-rename');
  inp.value = current;
  inp.focus();
  const saveRename = () => {
    state.heroName = inp.value.trim() || current;
    saveState();
    refreshAllUI();
  };
  inp.addEventListener('blur', saveRename);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') saveRename(); });
}

function openClassModal() {
  const list = document.getElementById('modal-class-list');
  list.innerHTML = Object.values(CLASSES).map(c => `
    <button onclick="switchHeroClass('${c.id}')" class="min-h-[56px] w-full text-left p-3.5 rounded-2xl border ${state.heroClass === c.id ? 'border-ember bg-cardHover' : 'border-stroke bg-void'} flex items-center justify-between gap-2">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-lg bg-card border border-stroke flex items-center justify-center shrink-0">${getClassCrestSVG(c.id)}</div>
        <div>
          <div class="font-bold text-sm text-white">${c.name}</div>
          <div class="text-xs text-muted">${c.perk}</div>
        </div>
      </div>
      ${state.heroClass === c.id ? '<span class="text-xs font-extrabold text-ember">Active</span>' : ''}
    </button>
  `).join('');
  document.getElementById('class-modal').classList.remove('hidden');
}

function closeClassModal() {
  document.getElementById('class-modal').classList.add('hidden');
}

function switchHeroClass(id) {
  state.heroClass = id;
  saveState();
  closeClassModal();
  refreshAllUI();
  showToast(`Switched path to ${CLASSES[id].name}`);
}

// --- INTERACTIVE BATTLE & SESSION FLOW ---
let battleState = {
  active: false,
  mode: 'campaign',
  exercise: 'Push-ups',
  variant: 'full',
  stageObj: null,
  maxHp: 30,
  currHp: 30,
  reps: 0,
  timerSeconds: 40,
  timerInterval: null,
  timerPaused: false,
  plankFormValid: false,
  cameraOn: false,
  poseDetector: null,
  poseState: 'up',
  lastRepTime: 0
};

function startPractice(exerciseName) {
  startBattleSession('practice', null, exerciseName);
}

function toggleBattleTimerPause() {
  if (!battleState.active) return;
  battleState.timerPaused = !battleState.timerPaused;
  const btn = document.getElementById('timer-pause-btn');
  if (btn) {
    btn.textContent = battleState.timerPaused ? 'Resume Timer' : 'Pause';
  }
}

function startBattleSession(mode, stageId = null, customExercise = null) {
  if (typeof stopTrialCamera === 'function') stopTrialCamera();
  battleState.active = true;
  battleState.mode = mode;
  battleState.exercise = customExercise || state.exerciseMode;
  battleState.variant = state.preferredVariant || 'full';
  battleState.reps = 0;
  battleState.poseState = 'up';
  battleState.timerPaused = false;
  battleState.plankFormValid = false;

  clearInterval(battleState.timerInterval);
  if (typeof resetCameraSessionTracking === 'function') {
    resetCameraSessionTracking();
  }
  setBattleVariant(battleState.variant);
  document.getElementById('cam-tune-panel').classList.add('hidden');

  const enemyHud = document.getElementById('battle-enemy-hud');
  const timerHud = document.getElementById('battle-timer-hud');
  const variantToggle = document.getElementById('battle-variant-toggle');
  const manualBtn = document.getElementById('manual-rep-btn');
  const pauseBtn = document.getElementById('timer-pause-btn');

  variantToggle.classList.toggle('hidden', battleState.exercise !== 'Push-ups');

  if (mode === 'campaign') {
    const sId = stageId || Math.min(STAGES.length, state.unlockedStage);
    const sObj = STAGES.find(s => s.id === sId) || STAGES[0];
    battleState.stageObj = sObj;
    battleState.maxHp = getStageMaxHP(sObj);
    battleState.currHp = battleState.maxHp;

    enemyHud.classList.remove('hidden');
    timerHud.classList.add('hidden');
    document.getElementById('battle-boss-name').textContent = `${sObj.name} (${battleState.exercise})`;
    document.getElementById('battle-monster-svg').innerHTML = getMonsterSVG(sObj.type, sObj.color);
    updateBattleHPUI();
    manualBtn.innerHTML = `<span>+1 REP: STRIKE FOE</span>`;
  } else if (mode === 'timeattack') {
    battleState.stageObj = null;
    battleState.timerSeconds = 40.0;
    battleState.timerPaused = true;
    enemyHud.classList.add('hidden');
    timerHud.classList.remove('hidden');
    document.getElementById('timer-hud-label').textContent = `40S TIME ATTACK: ${battleState.exercise.toUpperCase()}`;
    document.getElementById('battle-timer-val').textContent = '40.0s';
    pauseBtn.textContent = 'Start Timer';
    document.getElementById('battle-monster-svg').innerHTML = `<div class="text-4xl font-black text-ember">40s</div>`;
    manualBtn.innerHTML = `<span>+1 REP (FAST TAP)</span>`;

    battleState.timerInterval = setInterval(() => {
      if (battleState.timerPaused) return;
      battleState.timerSeconds -= 0.1;
      if (battleState.timerSeconds <= 0) {
        battleState.timerSeconds = 0;
        document.getElementById('battle-timer-val').textContent = '0.0s';
        clearInterval(battleState.timerInterval);
        exitBattleScreen(true);
      } else {
        document.getElementById('battle-timer-val').textContent = `${battleState.timerSeconds.toFixed(1)}s`;
      }
    }, 100);
  } else if (mode === 'practice') {
    battleState.stageObj = null;
    enemyHud.classList.add('hidden');

    if (battleState.exercise === 'Plank') {
      battleState.timerSeconds = 0;
      battleState.timerPaused = true;
      timerHud.classList.remove('hidden');
      document.getElementById('timer-hud-label').textContent = 'PLANK ENDURANCE TIMER';
      document.getElementById('battle-timer-val').textContent = '0.0s';
      pauseBtn.textContent = 'Start Hold';
      document.getElementById('battle-monster-svg').innerHTML = `<div class="text-3xl font-black text-gem">HOLD</div>`;
      manualBtn.innerHTML = `<span>+5 SECONDS HOLD</span>`;

      battleState.timerInterval = setInterval(() => {
        const cameraHoldActive = battleState.cameraOn && camState.activeEngine === 'mediapipe' && battleState.plankFormValid;
        if (battleState.timerPaused && !cameraHoldActive) return;
        if (battleState.cameraOn && camState.activeEngine === 'mediapipe' && !battleState.plankFormValid) return;

        battleState.timerSeconds += 0.1;
        battleState.reps = Math.floor(battleState.timerSeconds);
        document.getElementById('battle-timer-val').textContent = `${battleState.timerSeconds.toFixed(1)}s`;
        document.getElementById('battle-rep-count').textContent = battleState.reps;
      }, 100);
    } else {
      timerHud.classList.add('hidden');
      document.getElementById('battle-monster-svg').innerHTML = `<div class="text-2xl font-black text-ember">${battleState.exercise.toUpperCase()}</div>`;
      manualBtn.innerHTML = `<span>+1 ${battleState.exercise.toUpperCase()} REP</span>`;
    }
  }

  document.getElementById('battle-rep-count').textContent = '0';
  document.getElementById('battle-rep-label').textContent = battleState.exercise === 'Plank' ? 'SECONDS HELD' : `${battleState.exercise.toUpperCase()} COUNTED`;
  document.getElementById('battle-screen').classList.remove('hidden');
}

function setBattleVariant(v) {
  battleState.variant = v;
  document.getElementById('var-full-btn').className = `min-h-[36px] px-3 py-1 rounded-lg ${v === 'full' ? 'bg-ember text-void' : 'text-muted'}`;
  document.getElementById('var-knee-btn').className = `min-h-[36px] px-3 py-1 rounded-lg ${v === 'knee' ? 'bg-ember text-void' : 'text-muted'}`;
}

function updateBattleHPUI() {
  document.getElementById('battle-hp-curr').textContent = Math.max(0, battleState.currHp);
  document.getElementById('battle-hp-max').textContent = battleState.maxHp;
  const pct = Math.max(0, (battleState.currHp / battleState.maxHp) * 100);
  document.getElementById('battle-hp-bar').style.width = `${pct}%`;
}

function spawnFloatingDamage(dmg, isCrit) {
  const layer = document.getElementById('damage-layer');
  const el = document.createElement('div');
  el.className = `damage-floater font-black ${isCrit ? 'text-3xl text-gold' : 'text-2xl text-white'}`;
  el.textContent = isCrit ? `CRIT -${dmg}!` : `-${dmg}`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 850);
}

function renderVictoryCameraStats() {
  const box = document.getElementById('vic-camera-stats');
  if (!box || typeof camState === 'undefined' || camState.camReps <= 0) {
    if (box) box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  document.getElementById('vic-cam-reps').textContent = camState.camReps;
  document.getElementById('vic-perfect-reps').textContent = `${camState.perfectReps}/${camState.camReps}`;
  const avg = camState.minAngles.length
    ? Math.round(camState.minAngles.reduce((a, b) => a + b, 0) / camState.minAngles.length)
    : null;
  document.getElementById('vic-avg-angle').textContent = avg !== null ? `${avg}°` : '-';
}

function registerRep(fromManual = false) {
  if (!battleState.active) return;
  const now = Date.now();
  if (!fromManual && now - battleState.lastRepTime < 550) return;
  battleState.lastRepTime = now;

  if (battleState.mode === 'timeattack' && battleState.timerPaused) {
    battleState.timerPaused = false;
    const pauseBtn = document.getElementById('timer-pause-btn');
    if (pauseBtn) pauseBtn.textContent = 'Pause';
  }

  if (battleState.exercise === 'Plank' && battleState.mode === 'practice') {
    battleState.timerSeconds += 5;
    battleState.reps = Math.floor(battleState.timerSeconds);
    document.getElementById('battle-rep-count').textContent = battleState.reps;
    document.getElementById('battle-timer-val').textContent = `${battleState.timerSeconds.toFixed(1)}s`;
    return;
  }

  battleState.reps += 1;
  document.getElementById('battle-rep-count').textContent = battleState.reps;

  const today = getTodayStr();
  state.lifetimeReps += 1;
  state.dailyReps += 1;
  state.history[today] = (state.history[today] || 0) + 1;
  saveState();

  const monsterBox = document.getElementById('battle-monster-box');
  monsterBox.classList.remove('animate-hit');
  void monsterBox.offsetWidth;
  monsterBox.classList.add('animate-hit');

  if (battleState.mode === 'campaign' && battleState.stageObj) {
    const cls = CLASSES[state.heroClass] || CLASSES.berserker;
    const variantMult = battleState.variant === 'knee' ? 0.75 : 1.0;
    const buffMult = state.buffs.powerBoost ? 1.25 : 1.0;
    const isCrit = Math.random() < getCritChance();
    let dmg = Math.max(1, Math.round(getHeroPower() * variantMult * buffMult * (isCrit ? cls.critDmgMult : 1)));

    if (!fromManual && isCrit && typeof playCameraTone === 'function') {
      playCameraTone('crit');
    }

    battleState.currHp -= dmg;
    updateBattleHPUI();
    spawnFloatingDamage(dmg, isCrit);

    if (battleState.currHp <= 0) {
      setTimeout(() => completeCampaignVictory(), 350);
    }
  }
}

function completeCampaignVictory() {
  if (!battleState.active) return;
  const sObj = battleState.stageObj;
  const repsDone = battleState.reps;
  stopBattleCamera();
  clearInterval(battleState.timerInterval);
  battleState.active = false;
  document.getElementById('battle-screen').classList.add('hidden');

  if (state.buffs.powerBoost) state.buffs.powerBoost = false;

  if (sObj.id === state.unlockedStage && state.unlockedStage <= STAGES.length) {
    state.unlockedStage += 1;
    state.selectedStage = Math.min(STAGES.length, state.unlockedStage);
  }

  const rewards = awardRewards(sObj.xp, sObj.gold);

  document.getElementById('vic-subtitle').textContent = 'STAGE CLEARED';
  document.getElementById('vic-title').textContent = `${sObj.name} Defeated`;
  document.getElementById('vic-desc').textContent = `You struck down ${sObj.name} with ${repsDone} ${battleState.exercise.toLowerCase()}!`;
  document.getElementById('vic-reps').textContent = repsDone;
  document.getElementById('vic-xp').textContent = `+${rewards.finalXp}`;
  document.getElementById('vic-gold').textContent = `+${rewards.finalGold}`;
  renderVictoryCameraStats();
  document.getElementById('victory-modal').classList.remove('hidden');
  refreshAllUI();
}

function exitBattleScreen(saveSession) {
  stopBattleCamera();
  clearInterval(battleState.timerInterval);
  const repsDone = battleState.reps;
  const mode = battleState.mode;
  const exercise = battleState.exercise;
  battleState.active = false;
  document.getElementById('battle-screen').classList.add('hidden');

  if (saveSession && repsDone > 0) {
    if (mode === 'timeattack') {
      const isNewBest = repsDone > state.timeAttackBest;
      if (isNewBest) state.timeAttackBest = repsDone;
      const rewards = awardRewards(repsDone * 3, Math.ceil(repsDone * 0.8));

      document.getElementById('vic-subtitle').textContent = isNewBest ? 'NEW PERSONAL RECORD' : 'TIME ATTACK COMPLETE';
      document.getElementById('vic-title').textContent = `${repsDone} Reps in 40s`;
      document.getElementById('vic-desc').textContent = isNewBest ? 'You shattered your previous 40-second record!' : `Personal Best: ${state.timeAttackBest} reps`;
      document.getElementById('vic-reps').textContent = repsDone;
      document.getElementById('vic-xp').textContent = `+${rewards.finalXp}`;
      document.getElementById('vic-gold').textContent = `+${rewards.finalGold}`;
      renderVictoryCameraStats();
      document.getElementById('victory-modal').classList.remove('hidden');
    } else if (mode === 'practice') {
      const xpGain = exercise === 'Plank' ? Math.max(5, Math.round(repsDone * 0.8)) : repsDone * 2;
      const goldGain = exercise === 'Plank' ? Math.max(1, Math.floor(repsDone / 10)) : Math.max(1, Math.floor(repsDone / 3));
      const rewards = awardRewards(xpGain, goldGain);
      document.getElementById('vic-subtitle').textContent = 'PRACTICE COMPLETE';
      document.getElementById('vic-title').textContent = `${exercise} Session`;
      document.getElementById('vic-desc').textContent = 'Every honest rep strengthens your hero.';
      document.getElementById('vic-reps').textContent = exercise === 'Plank' ? `${repsDone}s` : repsDone;
      document.getElementById('vic-xp').textContent = `+${rewards.finalXp}`;
      document.getElementById('vic-gold').textContent = `+${rewards.finalGold}`;
      renderVictoryCameraStats();
      document.getElementById('victory-modal').classList.remove('hidden');
    }
  }
  refreshAllUI();
}

function closeVictoryModal() {
  document.getElementById('victory-modal').classList.add('hidden');
}

// --- BACKUP, IMPORT/EXPORT & SETTINGS ---
function openBackupModal() {
  resetConfirmArmed = false;
  document.getElementById('reset-confirm-btn').textContent = 'Reset All Progress';
  document.getElementById('backup-modal').classList.remove('hidden');
  if (typeof refreshCameraPermissionUI === 'function') {
    refreshCameraPermissionUI();
  }
}

function closeBackupModal() {
  document.getElementById('backup-modal').classList.add('hidden');
}

function exportSaveJSON() {
  const dataStr = JSON.stringify(state, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pushup-rpg-${state.heroName.toLowerCase()}-${getTodayStr()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Save file downloaded!');
}

function importSaveJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (typeof imported.lifetimeReps !== 'number') throw new Error('Invalid format');
      state = { ...structuredClone(DEFAULT_STATE), ...imported };
      saveState();
      closeBackupModal();
      refreshAllUI();
      showToast(`Welcome back, ${state.heroName}! Save restored.`);
    } catch (err) {
      showToast('Invalid backup JSON file.');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function recalibrateFromSettings() {
  closeBackupModal();
  obStep = 1;
  document.getElementById('main-content').classList.add('hidden');
  document.getElementById('bottom-nav').classList.add('hidden');
  document.getElementById('view-onboarding').classList.remove('hidden');
  renderOnboarding();
  updateObStepUI();
}

function confirmResetProgress() {
  const btn = document.getElementById('reset-confirm-btn');
  if (!resetConfirmArmed) {
    resetConfirmArmed = true;
    btn.textContent = 'Tap again to permanently wipe save';
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
  state = structuredClone(DEFAULT_STATE);
  closeBackupModal();
  recalibrateFromSettings();
  showToast('All progress reset.');
}

// --- TOAST HELPER ---
function showToast(msg) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'bg-card border border-ember/60 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl text-center transition-all';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 250);
  }, 2600);
}

// --- KEYBOARD ACCESSIBILITY (R-32: ESCAPE CLOSES MODALS/OVERLAYS) ---
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!document.getElementById('backup-modal').classList.contains('hidden')) {
    closeBackupModal();
  } else if (!document.getElementById('class-modal').classList.contains('hidden')) {
    closeClassModal();
  } else if (!document.getElementById('victory-modal').classList.contains('hidden')) {
    closeVictoryModal();
  } else if (!document.getElementById('battle-screen').classList.contains('hidden')) {
    exitBattleScreen(false);
  }
});

// --- APP BOOTSTRAP ---
window.addEventListener('DOMContentLoaded', () => {
  if (!state.onboarded) {
    document.getElementById('view-onboarding').classList.remove('hidden');
    document.getElementById('main-content').classList.add('hidden');
    document.getElementById('bottom-nav').classList.add('hidden');
    renderOnboarding();
    updateObStepUI();
  } else {
    document.getElementById('view-onboarding').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('bottom-nav').classList.remove('hidden');
    refreshAllUI();
  }
});
