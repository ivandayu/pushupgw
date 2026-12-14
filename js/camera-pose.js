// --- ON-DEVICE CAMERA, PUSHUP POSE ANALYZER & OFFLINE OPTICAL SENSOR ---

const DEPTH_PRESETS = {
  strict: { downAngle: 85, upAngle: 155, label: 'Strict (85°)' },
  normal: { downAngle: 95, upAngle: 150, label: 'Normal (95°)' },
  easy: { downAngle: 110, upAngle: 145, label: 'Easy (110°)' }
};

const camState = {
  facingMode: 'user',       // 'user' | 'environment'
  sensitivity: 'normal',    // 'strict' | 'normal' | 'easy'
  showSkeleton: true,
  audioEnabled: true,
  trackerMode: 'auto',      // 'auto' | 'optical'
  activeEngine: 'mediapipe', // 'mediapipe' | 'optical'
  contextMode: 'battle',    // 'battle' | 'trial'
  trialActive: false,
  trialReps: 0,
  trialVariant: 'full',
  trialLastRepTime: 0,
  audioCtx: null,
  smoothedAngle: null,
  minAngleInRep: 180,
  downEnteredAt: 0,
  shallowAttempt: false,
  formGoodInRep: true,
  baselineShoulderY: null,
  offscreenCanvas: null,
  offscreenCtx: null,
  opticalSamples: [],
  opticalBaseline: null,
  opticalDownSince: 0,
  camReps: 0,
  perfectReps: 0,
  minAngles: [],
  rafId: null,
  sendingFrame: false
};

function resetCameraSessionTracking() {
  camState.smoothedAngle = null;
  camState.minAngleInRep = 180;
  camState.downEnteredAt = 0;
  camState.shallowAttempt = false;
  camState.formGoodInRep = true;
  camState.baselineShoulderY = null;
  camState.opticalSamples = [];
  camState.opticalBaseline = null;
  camState.opticalDownSince = 0;
  camState.camReps = 0;
  camState.perfectReps = 0;
  camState.minAngles = [];
  updateDepthBar(0, false);
}

// --- WEB AUDIO SYNTH CUES (100% OFFLINE) ---
function ensureAudioContext() {
  if (!camState.audioEnabled) return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!camState.audioCtx) {
    camState.audioCtx = new AudioCtx();
  }
  if (camState.audioCtx.state === 'suspended') {
    camState.audioCtx.resume().catch(() => {});
  }
  return camState.audioCtx;
}

function playCameraTone(type) {
  if (!camState.audioEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'down') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (type === 'rep') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.07);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.19);
  } else if (type === 'crit') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(659.25, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.23);
  } else if (type === 'warn') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.15);
  }
}

// --- ANDROID & WEB CAMERA PERMISSION HELPERS ---
function getCapacitorCameraPlugin() {
  const cap = window.Capacitor;
  if (!cap || !cap.Plugins || !cap.Plugins.Camera) return null;
  const isNative = typeof cap.isNativePlatform === 'function' ? cap.isNativePlatform() : true;
  return isNative ? cap.Plugins.Camera : null;
}

function normalizeCameraPermState(rawState) {
  if (rawState === 'granted' || rawState === 'limited') return 'granted';
  if (rawState === 'denied') return 'denied';
  return 'prompt';
}

async function getCameraPermissionState() {
  const camPlugin = getCapacitorCameraPlugin();
  if (camPlugin && typeof camPlugin.checkPermissions === 'function') {
    try {
      const status = await camPlugin.checkPermissions();
      return normalizeCameraPermState(status && status.camera);
    } catch (e) {
      return 'prompt';
    }
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return 'unavailable';
  }

  if (navigator.permissions && typeof navigator.permissions.query === 'function') {
    try {
      const res = await navigator.permissions.query({ name: 'camera' });
      return normalizeCameraPermState(res && res.state);
    } catch (e) {
      return 'prompt';
    }
  }

  return 'prompt';
}

async function ensureCameraPermission() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return {
      granted: false,
      state: 'unavailable',
      message: 'Camera API unavailable. Requires HTTPS, localhost, or Android app.'
    };
  }

  const camPlugin = getCapacitorCameraPlugin();
  if (camPlugin && typeof camPlugin.checkPermissions === 'function') {
    try {
      let status = await camPlugin.checkPermissions();
      let normalized = normalizeCameraPermState(status && status.camera);

      if (normalized !== 'granted' && typeof camPlugin.requestPermissions === 'function') {
        status = await camPlugin.requestPermissions({ permissions: ['camera'] });
        normalized = normalizeCameraPermState(status && status.camera);
      }

      refreshCameraPermissionUI(normalized);
      if (normalized === 'granted') {
        return { granted: true, state: 'granted' };
      }
      return {
        granted: false,
        state: 'denied',
        message: 'Camera permission denied. Enable Camera in Android App Settings > Permissions.'
      };
    } catch (e) {
      refreshCameraPermissionUI('denied');
      return {
        granted: false,
        state: 'denied',
        message: 'Could not request Android camera permission. Check App Settings > Permissions.'
      };
    }
  }

  const webState = await getCameraPermissionState();
  if (webState === 'denied') {
    refreshCameraPermissionUI('denied');
    return {
      granted: false,
      state: 'denied',
      message: 'Camera permission blocked. Enable Camera in your browser site settings and retry.'
    };
  }

  return { granted: true, state: webState };
}

async function refreshCameraPermissionUI(overrideState) {
  const badge = document.getElementById('settings-cam-perm-badge');
  const btn = document.getElementById('settings-cam-perm-btn');
  if (!badge || !btn) return;

  const permState = overrideState || await getCameraPermissionState();
  if (permState === 'granted') {
    badge.textContent = 'Enabled';
    badge.className = 'px-2 py-0.5 rounded-md bg-gem/15 border border-gem/40 text-[11px] font-bold text-gem';
    btn.textContent = 'Camera Enabled';
    btn.className = 'min-h-[44px] px-3 py-2 rounded-xl bg-void border border-gem/50 text-xs font-bold text-gem shrink-0';
  } else if (permState === 'denied') {
    badge.textContent = 'Denied';
    badge.className = 'px-2 py-0.5 rounded-md bg-ember/15 border border-ember/40 text-[11px] font-bold text-ember';
    btn.textContent = 'Retry Permission';
    btn.className = 'min-h-[44px] px-3 py-2 rounded-xl bg-ember text-void text-xs font-extrabold shrink-0';
  } else if (permState === 'unavailable') {
    badge.textContent = 'Unavailable';
    badge.className = 'px-2 py-0.5 rounded-md bg-void border border-stroke text-[11px] font-bold text-muted';
    btn.textContent = 'Unavailable';
    btn.className = 'min-h-[44px] px-3 py-2 rounded-xl bg-void border border-stroke text-xs font-bold text-muted shrink-0';
  } else {
    badge.textContent = 'Not Enabled';
    badge.className = 'px-2 py-0.5 rounded-md bg-void border border-stroke text-[11px] font-bold text-muted';
    btn.textContent = 'Enable Camera';
    btn.className = 'min-h-[44px] px-3 py-2 rounded-xl bg-ember text-void text-xs font-extrabold shrink-0';
  }
}

async function requestCameraPermissionFromSettings() {
  const perm = await ensureCameraPermission();
  if (!perm.granted) {
    showToast(perm.message);
    await refreshCameraPermissionUI(perm.state);
    return;
  }

  // On web browsers where state is 'prompt', briefly open getUserMedia so the OS/browser prompt appears.
  if (!getCapacitorCameraPlugin() && perm.state !== 'granted') {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: camState.facingMode }, audio: false });
      stream.getTracks().forEach(t => t.stop());
      await refreshCameraPermissionUI('granted');
      showToast('Camera permission enabled.');
      return;
    } catch (err) {
      await refreshCameraPermissionUI('denied');
      showToast('Camera permission denied. Enable Camera in browser settings.');
      return;
    }
  }

  await refreshCameraPermissionUI('granted');
  showToast('Camera permission enabled.');
}

// --- ONBOARDING SCREEN 1 TRIAL CAMERA ---
function setTrialVariant(variant) {
  camState.trialVariant = variant;
  if (typeof state !== 'undefined') {
    state.preferredVariant = variant;
  }
  const fullCard = document.getElementById('trial-var-full');
  const kneeCard = document.getElementById('trial-var-knee');
  const dotFull = document.getElementById('trial-dot-full');
  const dotKnee = document.getElementById('trial-dot-knee');
  const lblKnee = document.getElementById('trial-lbl-knee');

  if (!fullCard || !kneeCard) return;
  if (variant === 'full') {
    fullCard.className = 'fantasy-card rounded-2xl p-3 text-left border-ember bg-cardHover transition';
    kneeCard.className = 'fantasy-card rounded-2xl p-3 text-left transition';
    dotFull.className = 'w-2.5 h-2.5 rounded-full bg-ember';
    dotKnee.className = 'w-2.5 h-2.5 rounded-full bg-stroke';
    lblKnee.className = 'text-sm font-extrabold text-muted';
  } else {
    fullCard.className = 'fantasy-card rounded-2xl p-3 text-left transition';
    kneeCard.className = 'fantasy-card rounded-2xl p-3 text-left border-ember bg-cardHover transition';
    dotFull.className = 'w-2.5 h-2.5 rounded-full bg-stroke';
    dotKnee.className = 'w-2.5 h-2.5 rounded-full bg-ember';
    lblKnee.className = 'text-sm font-extrabold text-white';
  }
}

function registerTrialRep(fromManual = false) {
  const now = Date.now();
  if (!fromManual && now - camState.trialLastRepTime < 550) return;
  camState.trialLastRepTime = now;

  camState.trialReps += 1;
  const c1 = document.getElementById('trial-rep-count');
  const c2 = document.getElementById('trial-btn-count');
  if (c1) c1.textContent = camState.trialReps;
  if (c2) c2.textContent = camState.trialReps;

  if (typeof state !== 'undefined') {
    state.trialReps = (state.trialReps || 0) + 1;
    state.lifetimeReps += 1;
    state.dailyReps += 1;
    const today = typeof getTodayStr === 'function' ? getTodayStr() : '';
    if (today) state.history[today] = (state.history[today] || 0) + 1;
    if (typeof saveState === 'function') saveState();
  }
  playCameraTone('rep');
}

async function toggleTrialCamera() {
  ensureAudioContext();
  if (camState.trialActive) {
    stopTrialCamera();
  } else {
    await startTrialCamera();
  }
}

async function startTrialCamera() {
  const videoEl = document.getElementById('trial-video');
  const canvasEl = document.getElementById('trial-canvas');
  const placeholder = document.getElementById('trial-cam-placeholder');
  const badge = document.getElementById('trial-live-badge');
  const statusText = document.getElementById('trial-status-text');

  const perm = await ensureCameraPermission();
  if (!perm.granted) {
    if (statusText) statusText.textContent = perm.state === 'unavailable' ? 'Camera blocked (use Manual)' : 'Permission denied';
    showToast(perm.message);
    return;
  }

  try {
    if (statusText) statusText.textContent = 'Starting camera...';
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } },
      audio: false
    });
    refreshCameraPermissionUI('granted');
    videoEl.srcObject = stream;
    await videoEl.play();

    camState.contextMode = 'trial';
    camState.trialActive = true;
    battleState.poseState = 'up';
    battleState.variant = camState.trialVariant;
    camState.smoothedAngle = null;
    camState.opticalSamples = [];
    camState.opticalBaseline = null;

    videoEl.classList.remove('hidden');
    canvasEl.classList.remove('hidden');
    placeholder.classList.add('hidden');
    badge.classList.remove('hidden');

    if (typeof window.Pose === 'function') {
      camState.activeEngine = 'mediapipe';
      ensurePoseDetector();
      if (statusText) statusText.textContent = 'AI Pose Active';
      badge.textContent = 'AI Pose: Show torso & arms';
    } else {
      camState.activeEngine = 'optical';
      if (statusText) statusText.textContent = 'Floor Sensor Active';
      badge.textContent = 'Floor Sensor: Dip chest';
    }
    camState.rafId = requestAnimationFrame(processTrialFrame);
  } catch (err) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
    if (denied) refreshCameraPermissionUI('denied');
    if (statusText) statusText.textContent = denied ? 'Permission denied' : 'Camera unavailable';
    showToast(denied ? 'Camera permission denied. Use +1 Rep manual button.' : 'Could not start camera. Use +1 Rep manual button.');
  }
}

async function processTrialFrame() {
  if (!camState.trialActive) return;
  const videoEl = document.getElementById('trial-video');
  if (videoEl && videoEl.readyState >= 2) {
    if (camState.activeEngine === 'mediapipe' && battleState.poseDetector) {
      if (!camState.sendingFrame) {
        camState.sendingFrame = true;
        try {
          await battleState.poseDetector.send({ image: videoEl });
        } catch (e) {
          camState.activeEngine = 'optical';
        } finally {
          camState.sendingFrame = false;
        }
      }
    } else {
      processOpticalFloorSensor(videoEl, 'trial-canvas');
    }
  }
  if (camState.trialActive) {
    camState.rafId = requestAnimationFrame(processTrialFrame);
  }
}

function stopTrialCamera() {
  camState.trialActive = false;
  if (camState.rafId) {
    cancelAnimationFrame(camState.rafId);
    camState.rafId = null;
  }
  const videoEl = document.getElementById('trial-video');
  const canvasEl = document.getElementById('trial-canvas');
  const placeholder = document.getElementById('trial-cam-placeholder');
  const badge = document.getElementById('trial-live-badge');
  const statusText = document.getElementById('trial-status-text');

  if (videoEl && videoEl.srcObject) {
    videoEl.srcObject.getTracks().forEach(t => t.stop());
    videoEl.srcObject = null;
  }
  if (videoEl) videoEl.classList.add('hidden');
  if (canvasEl) canvasEl.classList.add('hidden');
  if (placeholder) placeholder.classList.remove('hidden');
  if (badge) badge.classList.add('hidden');
  if (statusText) statusText.textContent = 'Manual Ready';
}

// --- BATTLE CAMERA UI CONTROLS ---
function toggleCameraAudio() {
  camState.audioEnabled = !camState.audioEnabled;
  const btn = document.getElementById('cam-sound-btn');
  btn.textContent = camState.audioEnabled ? 'SFX' : 'Mute';
  btn.classList.toggle('text-muted', !camState.audioEnabled);
  btn.classList.toggle('text-white', camState.audioEnabled);
  if (camState.audioEnabled) ensureAudioContext();
}

function toggleCameraTunePanel() {
  document.getElementById('cam-tune-panel').classList.toggle('hidden');
}

function setCameraSensitivity(level) {
  if (!DEPTH_PRESETS[level]) return;
  camState.sensitivity = level;
  document.querySelectorAll('.cam-sens-btn').forEach(btn => {
    const active = btn.dataset.sens === level;
    btn.className = `cam-sens-btn min-h-[36px] px-2.5 py-1 rounded-lg font-bold ${active ? 'bg-ember text-void' : 'text-muted hover:text-white'}`;
  });
  showToast(`Pushup depth set to ${DEPTH_PRESETS[level].label}`);
}

function toggleSkeletonOverlay() {
  camState.showSkeleton = !camState.showSkeleton;
  const btn = document.getElementById('cam-skel-btn');
  btn.textContent = camState.showSkeleton ? 'Visible' : 'Hidden';
  btn.className = camState.showSkeleton
    ? 'min-h-[36px] px-3 py-1 rounded-lg bg-void border border-gem/50 text-gem font-bold'
    : 'min-h-[36px] px-3 py-1 rounded-lg bg-void border border-stroke text-muted font-bold';
}

function setCameraTrackerMode(mode) {
  camState.trackerMode = mode;
  document.querySelectorAll('.cam-tmode-btn').forEach(btn => {
    const active = btn.dataset.tmode === mode;
    btn.className = `cam-tmode-btn min-h-[36px] px-2.5 py-1 rounded-lg font-bold ${active ? 'bg-gem text-void' : 'text-muted hover:text-white'}`;
  });
  if (battleState.cameraOn) {
    camState.activeEngine = (mode === 'optical' || typeof window.Pose !== 'function') ? 'optical' : 'mediapipe';
    camState.opticalSamples = [];
    camState.opticalBaseline = null;
    updatePoseHUD(
      camState.activeEngine === 'optical' ? 'Floor Sensor active: chest over lens' : 'AI Pose active: position body',
      'Form: Ready',
      'neutral'
    );
  }
}

async function flipBattleCamera() {
  camState.facingMode = camState.facingMode === 'user' ? 'environment' : 'user';
  if (battleState.cameraOn) {
    stopBattleCamera(true);
    await startBattleCamera();
  }
}

function setArenaCameraLayout(enabled) {
  const monsterBox = document.getElementById('battle-monster-box');
  const monsterSvg = document.getElementById('battle-monster-svg');
  const repBox = document.getElementById('battle-rep-box');
  const repCount = document.getElementById('battle-rep-count');

  if (enabled) {
    monsterBox.className = 'absolute top-16 left-3 z-20 flex items-center bg-void/85 border border-stroke rounded-2xl p-2 pointer-events-none transition-all';
    monsterSvg.className = 'w-12 h-12 flex items-center justify-center';
    repBox.className = 'absolute bottom-3 left-1/2 -translate-x-1/2 z-20 text-center bg-void/85 backdrop-blur-md px-5 py-1.5 rounded-2xl border border-stroke transition-all';
    repCount.className = 'text-4xl font-black text-white leading-none';
  } else {
    monsterBox.className = 'relative z-10 flex flex-col items-center justify-center p-4 transition-all';
    monsterSvg.className = 'w-36 h-36 flex items-center justify-center animate-float';
    repBox.className = 'relative z-10 text-center mt-2 bg-void/85 backdrop-blur-md px-6 py-2 rounded-2xl border border-stroke transition-all';
    repCount.className = 'text-5xl font-black text-white leading-none';
  }
}

function showCameraOverlay(mode, title, desc) {
  const overlay = document.getElementById('cam-state-overlay');
  const iconEl = document.getElementById('cam-state-icon');
  const titleEl = document.getElementById('cam-state-title');
  const descEl = document.getElementById('cam-state-desc');
  const actionsEl = document.getElementById('cam-state-actions');

  if (mode === 'hidden') {
    overlay.classList.add('hidden');
    return;
  }

  overlay.classList.remove('hidden');
  titleEl.textContent = title;
  descEl.textContent = desc;
  if (mode === 'loading') {
    iconEl.textContent = 'WAIT';
    actionsEl.classList.add('hidden');
  } else {
    iconEl.textContent = 'ERR';
    actionsEl.classList.remove('hidden');
  }
}

function updatePoseHUD(mainText, formText, formStatus = 'neutral') {
  if (camState.contextMode === 'trial') {
    const badge = document.getElementById('trial-live-badge');
    const st = document.getElementById('trial-status-text');
    if (badge && mainText) badge.textContent = mainText;
    if (st && formText) st.textContent = formText;
    return;
  }

  const feedbackEl = document.getElementById('pose-feedback-pill');
  const formEl = document.getElementById('pose-form-pill');
  const perfectEl = document.getElementById('pose-perfect-pill');

  if (feedbackEl && mainText) feedbackEl.textContent = mainText;
  if (formEl && formText) formEl.textContent = formText;
  if (perfectEl) perfectEl.textContent = `Perfect: ${camState.perfectReps}`;

  if (formEl) {
    if (formStatus === 'good') {
      formEl.className = 'px-2.5 py-0.5 rounded-lg bg-void/90 border border-gem/60 text-[11px] font-bold text-gem';
    } else if (formStatus === 'warn') {
      formEl.className = 'px-2.5 py-0.5 rounded-lg bg-void/90 border border-ember/70 text-[11px] font-bold text-ember';
    } else {
      formEl.className = 'px-2.5 py-0.5 rounded-lg bg-void/90 border border-stroke text-[11px] font-bold text-muted';
    }
  }
}

function updateDepthBar(pct, targetReached) {
  const bar = document.getElementById('pose-depth-bar');
  if (!bar) return;
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  bar.style.height = `${clamped}%`;
  bar.className = `w-full rounded-full transition-all duration-100 ${targetReached ? 'bg-gold' : clamped > 55 ? 'bg-ember' : 'bg-gem'}`;
}

function ensurePoseDetector() {
  if (!battleState.poseDetector && typeof window.Pose === 'function') {
    battleState.poseDetector = new window.Pose({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
    });
    battleState.poseDetector.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.55,
      minTrackingConfidence: 0.55
    });
    battleState.poseDetector.onResults(onPoseResults);
  }
}

// --- START / STOP BATTLE CAMERA ---
async function toggleBattleCamera() {
  ensureAudioContext();
  if (battleState.cameraOn) {
    stopBattleCamera();
  } else {
    await startBattleCamera();
  }
}

async function startBattleCamera() {
  stopTrialCamera();
  const videoEl = document.getElementById('pose-video');
  const canvasEl = document.getElementById('pose-canvas');
  const hudTop = document.getElementById('pose-hud-top');
  const depthWrap = document.getElementById('pose-depth-wrap');
  const flipBtn = document.getElementById('cam-flip-btn');
  const statusLabel = document.getElementById('cam-status-label');
  const toggleBtn = document.getElementById('cam-toggle-btn');

  const perm = await ensureCameraPermission();
  if (!perm.granted) {
    showCameraOverlay(
      'error',
      perm.state === 'unavailable' ? 'Camera API Unavailable' : 'Camera Permission Required',
      perm.message
    );
    return;
  }

  showCameraOverlay('loading', 'Starting Camera...', 'Initializing video stream and pushup pose tracker.');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: camState.facingMode,
        width: { ideal: 640 },
        height: { ideal: 480 }
      },
      audio: false
    });
    refreshCameraPermissionUI('granted');

    videoEl.srcObject = stream;
    videoEl.classList.toggle('scale-x-[-1]', camState.facingMode === 'user');
    await videoEl.play();

    camState.contextMode = 'battle';
    battleState.cameraOn = true;
    battleState.poseState = 'up';
    camState.smoothedAngle = null;
    camState.minAngleInRep = 180;
    camState.baselineShoulderY = null;
    camState.opticalSamples = [];
    camState.opticalBaseline = null;

    videoEl.classList.remove('hidden');
    canvasEl.classList.remove('hidden');
    hudTop.classList.remove('hidden');
    depthWrap.classList.remove('hidden');
    flipBtn.classList.remove('hidden');
    statusLabel.textContent = 'Cam On';
    toggleBtn.classList.add('border-gem', 'text-gem');
    setArenaCameraLayout(true);

    const canUsePose = camState.trackerMode === 'auto' && typeof window.Pose === 'function';
    if (canUsePose) {
      camState.activeEngine = 'mediapipe';
      ensurePoseDetector();
      updatePoseHUD('AI Pose ready: get into pushup stance', 'Form: Waiting', 'neutral');
    } else {
      camState.activeEngine = 'optical';
      updatePoseHUD('Offline Floor Sensor: chest above camera', 'Calibrating light...', 'neutral');
    }

    showCameraOverlay('hidden');
    camState.rafId = requestAnimationFrame(processCameraFrame);
  } catch (err) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
    if (denied) refreshCameraPermissionUI('denied');
    const msg = denied
      ? 'Camera permission was denied. Enable Camera in Android App Settings or browser settings and retry.'
      : 'Could not access camera device. Ensure no other app is using it.';
    showCameraOverlay('error', 'Camera Unavailable', msg);
  }
}

async function processCameraFrame() {
  if (!battleState.cameraOn || !battleState.active) return;

  const videoEl = document.getElementById('pose-video');
  if (videoEl.readyState >= 2) {
    if (camState.activeEngine === 'mediapipe' && battleState.poseDetector) {
      if (!camState.sendingFrame) {
        camState.sendingFrame = true;
        try {
          await battleState.poseDetector.send({ image: videoEl });
        } catch (e) {
          camState.activeEngine = 'optical';
          updatePoseHUD('AI offline: switched to Floor Sensor', 'Calibrating light...', 'neutral');
        } finally {
          camState.sendingFrame = false;
        }
      }
    } else {
      processOpticalFloorSensor(videoEl, 'pose-canvas');
    }
  }

  if (battleState.cameraOn && battleState.active) {
    camState.rafId = requestAnimationFrame(processCameraFrame);
  }
}

function stopBattleCamera(preserveLayout = false) {
  battleState.cameraOn = false;
  battleState.plankFormValid = false;
  if (camState.rafId) {
    cancelAnimationFrame(camState.rafId);
    camState.rafId = null;
  }

  const videoEl = document.getElementById('pose-video');
  const canvasEl = document.getElementById('pose-canvas');
  const hudTop = document.getElementById('pose-hud-top');
  const depthWrap = document.getElementById('pose-depth-wrap');
  const flipBtn = document.getElementById('cam-flip-btn');
  const statusLabel = document.getElementById('cam-status-label');
  const toggleBtn = document.getElementById('cam-toggle-btn');

  if (videoEl && videoEl.srcObject) {
    videoEl.srcObject.getTracks().forEach(t => t.stop());
    videoEl.srcObject = null;
  }

  if (videoEl) videoEl.classList.add('hidden');
  if (canvasEl) canvasEl.classList.add('hidden');
  if (hudTop) hudTop.classList.add('hidden');
  if (depthWrap) depthWrap.classList.add('hidden');
  if (flipBtn) flipBtn.classList.add('hidden');
  showCameraOverlay('hidden');

  if (statusLabel) statusLabel.textContent = 'Cam Off';
  if (toggleBtn) toggleBtn.classList.remove('border-gem', 'text-gem');
  if (!preserveLayout) setArenaCameraLayout(false);
}

// --- GEOMETRY & COORDINATE PROJECTION HELPERS ---
function calculateAngle(a, b, c) {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) angle = 360 - angle;
  return angle;
}

function smoothAngle(raw) {
  if (camState.smoothedAngle === null) {
    camState.smoothedAngle = raw;
  } else {
    camState.smoothedAngle = 0.38 * raw + 0.62 * camState.smoothedAngle;
  }
  return camState.smoothedAngle;
}

function getCoverTransform(videoEl, canvasEl) {
  const vw = videoEl.videoWidth || canvasEl.width || 1;
  const vh = videoEl.videoHeight || canvasEl.height || 1;
  const cw = canvasEl.width || 1;
  const ch = canvasEl.height || 1;
  const scale = Math.max(cw / vw, ch / vh);
  const offsetX = (vw * scale - cw) / 2;
  const offsetY = (vh * scale - ch) / 2;
  return { vw, vh, cw, ch, scale, offsetX, offsetY, mirror: camState.contextMode === 'trial' || camState.facingMode === 'user' };
}

function projectLandmark(pt, tf) {
  let sx = pt.x * tf.vw * tf.scale - tf.offsetX;
  const sy = pt.y * tf.vh * tf.scale - tf.offsetY;
  if (tf.mirror) sx = tf.cw - sx;
  return { x: sx, y: sy };
}

function avgPoint(a, b) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    visibility: Math.min(a.visibility || 0, b.visibility || 0)
  };
}

function pickBestSide(lm, leftIdx, rightIdx, minVis = 0.45) {
  const lVis = Math.min(...leftIdx.map(i => lm[i]?.visibility || 0));
  const rVis = Math.min(...rightIdx.map(i => lm[i]?.visibility || 0));

  if (lVis >= minVis && rVis >= minVis) {
    return {
      side: 'both',
      vis: (lVis + rVis) / 2,
      left: leftIdx.map(i => lm[i]),
      right: rightIdx.map(i => lm[i])
    };
  }
  if (lVis >= minVis && lVis >= rVis) {
    return { side: 'left', vis: lVis, pts: leftIdx.map(i => lm[i]) };
  }
  if (rVis >= minVis) {
    return { side: 'right', vis: rVis, pts: rightIdx.map(i => lm[i]) };
  }
  return null;
}

// --- MEDIAPIPE FULL-BODY SKELETON + PUSHUP ANALYZER ---
function onPoseResults(results) {
  const isTrial = camState.contextMode === 'trial' && camState.trialActive;
  const isBattle = camState.contextMode === 'battle' && battleState.cameraOn;
  if ((!isTrial && !isBattle) || camState.activeEngine !== 'mediapipe') return;

  const videoEl = document.getElementById(isTrial ? 'trial-video' : 'pose-video');
  const canvasEl = document.getElementById(isTrial ? 'trial-canvas' : 'pose-canvas');
  const ctx = canvasEl.getContext('2d');
  canvasEl.width = canvasEl.clientWidth;
  canvasEl.height = canvasEl.clientHeight;
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

  if (!results.poseLandmarks) {
    battleState.plankFormValid = false;
    updateDepthBar(0, false);
    updatePoseHUD('No body detected: step into view', 'Form: Waiting', 'neutral');
    return;
  }

  const lm = results.poseLandmarks;
  const tf = getCoverTransform(videoEl, canvasEl);
  const exercise = isTrial ? 'Push-ups' : battleState.exercise;

  let analysis = null;
  if (exercise === 'Push-ups') {
    analysis = analyzePushupPose(lm);
  } else if (exercise === 'Squats') {
    analysis = analyzeSquatPose(lm);
  } else if (exercise === 'Sit-ups') {
    analysis = analyzeSitupPose(lm);
  } else if (exercise === 'Plank') {
    analysis = analyzePlankPose(lm);
  } else {
    analysis = analyzeArmRepPose(lm, exercise);
  }

  if (camState.showSkeleton || isTrial) {
    drawPoseSkeleton(ctx, lm, tf, analysis);
  }
}

function analyzePushupPose(lm) {
  const preset = DEPTH_PRESETS[camState.sensitivity] || DEPTH_PRESETS.normal;
  const arms = pickBestSide(lm, [11, 13, 15], [12, 14, 16], 0.45);
  const variant = camState.contextMode === 'trial' ? camState.trialVariant : battleState.variant;

  const endJointLeft = variant === 'knee' ? 25 : 27;
  const endJointRight = variant === 'knee' ? 26 : 28;
  let bodyPick = pickBestSide(lm, [11, 23, endJointLeft], [12, 24, endJointRight], 0.4);
  if (!bodyPick && variant === 'full') {
    bodyPick = pickBestSide(lm, [11, 23, 25], [12, 24, 26], 0.4);
  }

  let bodyAngle = null;
  let formText = 'Form: Side/Front OK';
  let formStatus = 'good';

  if (bodyPick) {
    bodyAngle = bodyPick.side === 'both'
      ? (calculateAngle(...bodyPick.left) + calculateAngle(...bodyPick.right)) / 2
      : calculateAngle(...bodyPick.pts);

    if (bodyAngle >= 150) {
      formText = variant === 'knee' ? 'Knee Plank OK' : 'Plank Straight OK';
      formStatus = 'good';
    } else if (bodyAngle >= 132) {
      formText = 'Tighten core slightly';
      formStatus = 'warn';
    } else {
      formText = 'Keep hips straight!';
      formStatus = 'warn';
      if (battleState.poseState === 'down') camState.formGoodInRep = false;
    }
  } else {
    formText = 'Upper body view';
    formStatus = 'neutral';
  }

  if (!arms) {
    const lSh = lm[11];
    const rSh = lm[12];
    if ((lSh?.visibility || 0) > 0.5 && (rSh?.visibility || 0) > 0.5) {
      const shoulderY = (lSh.y + rSh.y) / 2;
      const shoulderSpan = Math.max(0.08, Math.abs(lSh.x - rSh.x));
      if (camState.baselineShoulderY === null || shoulderY < camState.baselineShoulderY) {
        camState.baselineShoulderY = shoulderY;
      }
      const dropRatio = (shoulderY - camState.baselineShoulderY) / shoulderSpan;
      const pct = Math.max(0, Math.min(100, (dropRatio / 0.48) * 100));
      updateDepthBar(pct, dropRatio >= 0.42);

      if (dropRatio >= 0.42 && battleState.poseState === 'up') {
        battleState.poseState = 'down';
        camState.downEnteredAt = Date.now();
        camState.formGoodInRep = true;
        playCameraTone('down');
      } else if (dropRatio <= 0.16 && battleState.poseState === 'down') {
        const heldMs = Date.now() - camState.downEnteredAt;
        battleState.poseState = 'up';
        if (heldMs >= 110) {
          recordCameraPushupRep(preset.downAngle, true);
        }
      }
      updatePoseHUD(`Close-up Track: Drop ${Math.round(pct)}%`, formText, formStatus);
      return { elbowAngle: null, activePoint: avgPoint(lSh, rSh), targetReached: battleState.poseState === 'down', formStatus };
    }

    updateDepthBar(0, false);
    updatePoseHUD('Show shoulders & arms in frame', 'Form: Waiting', 'neutral');
    return { elbowAngle: null, activePoint: null, targetReached: false, formStatus: 'neutral' };
  }

  const rawAngle = arms.side === 'both'
    ? (calculateAngle(...arms.left) + calculateAngle(...arms.right)) / 2
    : calculateAngle(...arms.pts);
  const activePoint = arms.side === 'both' ? avgPoint(arms.left[1], arms.right[1]) : arms.pts[1];

  const elbowAngle = smoothAngle(rawAngle);
  const depthPct = ((preset.upAngle - elbowAngle) / Math.max(20, preset.upAngle - preset.downAngle)) * 100;
  const isDownDepth = elbowAngle <= preset.downAngle;
  updateDepthBar(depthPct, isDownDepth);

  if (battleState.poseState === 'up') {
    if (elbowAngle < preset.upAngle - 16) {
      camState.shallowAttempt = true;
    }
    if (elbowAngle <= preset.downAngle) {
      battleState.poseState = 'down';
      camState.downEnteredAt = Date.now();
      camState.minAngleInRep = elbowAngle;
      camState.shallowAttempt = false;
      camState.formGoodInRep = bodyAngle === null || bodyAngle >= 132;
      playCameraTone('down');
    } else if (camState.shallowAttempt && elbowAngle >= preset.upAngle) {
      camState.shallowAttempt = false;
      playCameraTone('warn');
      updatePoseHUD(`Go deeper (${Math.round(elbowAngle)}° / target ${preset.downAngle}°)`, formText, 'warn');
      return { elbowAngle, activePoint, targetReached: false, formStatus: 'warn' };
    }
  } else if (battleState.poseState === 'down') {
    if (elbowAngle < camState.minAngleInRep) {
      camState.minAngleInRep = elbowAngle;
    }
    if (elbowAngle >= preset.upAngle) {
      const heldMs = Date.now() - camState.downEnteredAt;
      battleState.poseState = 'up';
      if (heldMs >= 100) {
        recordCameraPushupRep(camState.minAngleInRep, camState.formGoodInRep);
      }
    }
  }

  const phaseHint = battleState.poseState === 'down'
    ? 'Push up!'
    : depthPct > 45
      ? 'Lower deeper'
      : 'Ready';

  updatePoseHUD(
    `Push-up: Elbow ${Math.round(elbowAngle)}° (${phaseHint})`,
    formText,
    formStatus
  );

  return {
    elbowAngle,
    activePoint,
    targetReached: isDownDepth || battleState.poseState === 'down',
    formStatus
  };
}

function recordCameraPushupRep(minAngle, goodForm) {
  if (camState.contextMode === 'trial') {
    registerTrialRep(false);
    return;
  }

  const before = battleState.reps;
  registerRep(false);
  if (battleState.reps > before) {
    camState.camReps += 1;
    camState.minAngles.push(minAngle);
    if (goodForm) camState.perfectReps += 1;

    if (typeof state !== 'undefined') {
      if (!state.cameraStats) {
        state.cameraStats = { totalCamReps: 0, perfectFormReps: 0, angleSum: 0, angleCount: 0 };
      }
      state.cameraStats.totalCamReps += 1;
      if (goodForm) state.cameraStats.perfectFormReps += 1;
      state.cameraStats.angleSum += Math.round(minAngle);
      state.cameraStats.angleCount += 1;
      if (typeof saveState === 'function') saveState();
    }
    playCameraTone('rep');
  }
}

function analyzeSquatPose(lm) {
  const legs = pickBestSide(lm, [23, 25, 27], [24, 26, 28], 0.45);
  if (!legs) {
    updateDepthBar(0, false);
    updatePoseHUD('Step back so hips & knees are visible', 'Form: Waiting', 'neutral');
    return { elbowAngle: null, activePoint: null, targetReached: false, formStatus: 'neutral' };
  }
  const rawAngle = legs.side === 'both'
    ? (calculateAngle(...legs.left) + calculateAngle(...legs.right)) / 2
    : calculateAngle(...legs.pts);
  const kneeAngle = smoothAngle(rawAngle);
  const activePoint = legs.side === 'both' ? avgPoint(legs.left[1], legs.right[1]) : legs.pts[1];

  const depthPct = ((160 - kneeAngle) / 60) * 100;
  updateDepthBar(depthPct, kneeAngle <= 105);

  if (kneeAngle <= 105 && battleState.poseState === 'up') {
    battleState.poseState = 'down';
    camState.downEnteredAt = Date.now();
    camState.minAngleInRep = kneeAngle;
    playCameraTone('down');
  } else if (battleState.poseState === 'down') {
    camState.minAngleInRep = Math.min(camState.minAngleInRep, kneeAngle);
    if (kneeAngle >= 158) {
      battleState.poseState = 'up';
      if (Date.now() - camState.downEnteredAt >= 120) {
        recordCameraPushupRep(camState.minAngleInRep, true);
      }
    }
  }

  updatePoseHUD(`Squat: Knee ${Math.round(kneeAngle)}° (${battleState.poseState.toUpperCase()})`, 'Full squat <105°', 'good');
  return { elbowAngle: kneeAngle, activePoint, targetReached: kneeAngle <= 105, formStatus: 'good' };
}

function analyzeSitupPose(lm) {
  const core = pickBestSide(lm, [11, 23, 25], [12, 24, 26], 0.45);
  if (!core) {
    updateDepthBar(0, false);
    updatePoseHUD('Side view: show shoulder, hip & knee', 'Form: Waiting', 'neutral');
    return { elbowAngle: null, activePoint: null, targetReached: false, formStatus: 'neutral' };
  }
  const rawAngle = core.side === 'both'
    ? (calculateAngle(...core.left) + calculateAngle(...core.right)) / 2
    : calculateAngle(...core.pts);
  const hipAngle = smoothAngle(rawAngle);
  const activePoint = core.side === 'both' ? avgPoint(core.left[1], core.right[1]) : core.pts[1];

  const depthPct = ((125 - hipAngle) / 55) * 100;
  updateDepthBar(depthPct, hipAngle <= 72);

  if (hipAngle <= 72 && battleState.poseState === 'up') {
    battleState.poseState = 'down';
    camState.downEnteredAt = Date.now();
    camState.minAngleInRep = hipAngle;
    playCameraTone('down');
  } else if (battleState.poseState === 'down') {
    camState.minAngleInRep = Math.min(camState.minAngleInRep, hipAngle);
    if (hipAngle >= 118) {
      battleState.poseState = 'up';
      if (Date.now() - camState.downEnteredAt >= 120) {
        recordCameraPushupRep(camState.minAngleInRep, true);
      }
    }
  }

  updatePoseHUD(`Sit-up: Hip ${Math.round(hipAngle)}° (${battleState.poseState.toUpperCase()})`, 'Crunch <72°', 'good');
  return { elbowAngle: hipAngle, activePoint, targetReached: hipAngle <= 72, formStatus: 'good' };
}

function analyzePlankPose(lm) {
  const body = pickBestSide(lm, [11, 23, 27], [12, 24, 28], 0.4) || pickBestSide(lm, [11, 23, 25], [12, 24, 26], 0.4);
  if (!body) {
    battleState.plankFormValid = false;
    updateDepthBar(0, false);
    updatePoseHUD('Show full body side view for Plank', 'Timer Paused', 'warn');
    return { elbowAngle: null, activePoint: null, targetReached: false, formStatus: 'warn' };
  }

  const rawAngle = body.side === 'both'
    ? (calculateAngle(...body.left) + calculateAngle(...body.right)) / 2
    : calculateAngle(...body.pts);
  const bodyAngle = smoothAngle(rawAngle);
  const activePoint = body.side === 'both' ? avgPoint(body.left[1], body.right[1]) : body.pts[1];
  const straight = bodyAngle >= 148;
  battleState.plankFormValid = straight;
  updateDepthBar(straight ? 100 : 35, straight);

  updatePoseHUD(
    `Plank: Body ${Math.round(bodyAngle)}°`,
    straight ? 'Holding Plank OK' : 'Straighten hips!',
    straight ? 'good' : 'warn'
  );
  return { elbowAngle: bodyAngle, activePoint, targetReached: straight, formStatus: straight ? 'good' : 'warn' };
}

function analyzeArmRepPose(lm, exercise) {
  const arms = pickBestSide(lm, [11, 13, 15], [12, 14, 16], 0.45);
  if (!arms) {
    updateDepthBar(0, false);
    updatePoseHUD(`Show shoulders & arms for ${exercise}`, 'Form: Waiting', 'neutral');
    return { elbowAngle: null, activePoint: null, targetReached: false, formStatus: 'neutral' };
  }
  const rawAngle = arms.side === 'both'
    ? (calculateAngle(...arms.left) + calculateAngle(...arms.right)) / 2
    : calculateAngle(...arms.pts);
  const elbowAngle = smoothAngle(rawAngle);
  const activePoint = arms.side === 'both' ? avgPoint(arms.left[1], arms.right[1]) : arms.pts[1];
  const depthPct = ((150 - elbowAngle) / 55) * 100;
  updateDepthBar(depthPct, elbowAngle <= 95);

  if (elbowAngle <= 95 && battleState.poseState === 'up') {
    battleState.poseState = 'down';
    camState.downEnteredAt = Date.now();
    camState.minAngleInRep = elbowAngle;
    playCameraTone('down');
  } else if (battleState.poseState === 'down') {
    camState.minAngleInRep = Math.min(camState.minAngleInRep, elbowAngle);
    if (elbowAngle >= 148) {
      battleState.poseState = 'up';
      if (Date.now() - camState.downEnteredAt >= 120) {
        recordCameraPushupRep(camState.minAngleInRep, true);
      }
    }
  }

  updatePoseHUD(`${exercise}: Elbow ${Math.round(elbowAngle)}°`, 'ROM Tracked', 'good');
  return { elbowAngle, activePoint, targetReached: elbowAngle <= 95, formStatus: 'good' };
}

function drawPoseSkeleton(ctx, lm, tf, analysis) {
  const bonePairs = [
    [11, 13], [13, 15],
    [12, 14], [14, 16],
    [11, 12], [23, 24],
    [11, 23], [12, 24],
    [23, 25], [25, 27],
    [24, 26], [26, 28]
  ];

  const lineColor = analysis && analysis.targetReached
    ? '#F5C451'
    : analysis && analysis.formStatus === 'warn'
      ? '#FF3E00'
      : '#FF7A00';

  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = lineColor;

  bonePairs.forEach(([i, j]) => {
    if ((lm[i]?.visibility || 0) > 0.4 && (lm[j]?.visibility || 0) > 0.4) {
      const p1 = projectLandmark(lm[i], tf);
      const p2 = projectLandmark(lm[j], tf);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  });

  [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach(idx => {
    if ((lm[idx]?.visibility || 0) > 0.4) {
      const p = projectLandmark(lm[idx], tf);
      ctx.fillStyle = (idx === 13 || idx === 14) ? '#FFFFFF' : '#4CC9F0';
      ctx.beginPath();
      ctx.arc(p.x, p.y, (idx === 13 || idx === 14) ? 6 : 4.5, 0, 2 * Math.PI);
      ctx.fill();
    }
  });

  if (analysis && analysis.elbowAngle !== null && analysis.activePoint) {
    const pt = projectLandmark(analysis.activePoint, tf);
    const label = `${Math.round(analysis.elbowAngle)}°`;
    ctx.font = '800 13px Inter, sans-serif';
    const w = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(10, 10, 15, 0.88)';
    ctx.beginPath();
    ctx.roundRect(pt.x + 10, pt.y - 14, w, 24, 8);
    ctx.fill();
    ctx.fillStyle = analysis.targetReached ? '#F5C451' : '#F4F2F8';
    ctx.fillText(label, pt.x + 16, pt.y + 3);
  }
}

// --- OFFLINE FLOOR-PROXIMITY OPTICAL SENSOR FALLBACK ---
function processOpticalFloorSensor(videoEl, canvasId = 'pose-canvas') {
  const canvasEl = document.getElementById(canvasId);
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  canvasEl.width = canvasEl.clientWidth;
  canvasEl.height = canvasEl.clientHeight;
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

  if (!camState.offscreenCanvas) {
    camState.offscreenCanvas = document.createElement('canvas');
    camState.offscreenCanvas.width = 48;
    camState.offscreenCanvas.height = 48;
    camState.offscreenCtx = camState.offscreenCanvas.getContext('2d', { willReadFrequently: true });
  }

  const vw = videoEl.videoWidth || 320;
  const vh = videoEl.videoHeight || 240;
  const cropW = vw * 0.4;
  const cropH = vh * 0.4;
  camState.offscreenCtx.drawImage(
    videoEl,
    (vw - cropW) / 2,
    (vh - cropH) / 2,
    cropW,
    cropH,
    0,
    0,
    48,
    48
  );

  const pixels = camState.offscreenCtx.getImageData(0, 0, 48, 48).data;
  let totalLuma = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    totalLuma += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
  }
  const avgLuma = totalLuma / (48 * 48);

  if (camState.opticalBaseline === null) {
    camState.opticalSamples.push(avgLuma);
    if (camState.opticalSamples.length >= 15) {
      camState.opticalBaseline = camState.opticalSamples.reduce((a, b) => a + b, 0) / camState.opticalSamples.length;
      updatePoseHUD('Floor Sensor Ready: dip chest over lens', 'Offline Optical Mode', 'good');
    } else {
      updatePoseHUD('Calibrating room light... hold still', 'Offline Optical Mode', 'neutral');
    }
  } else {
    if (battleState.poseState === 'up' && avgLuma > camState.opticalBaseline * 0.92) {
      camState.opticalBaseline = 0.96 * camState.opticalBaseline + 0.04 * avgLuma;
    }

    const ratio = avgLuma / Math.max(12, camState.opticalBaseline);
    const depthPct = Math.max(0, Math.min(100, ((1 - ratio) / 0.30) * 100));
    updateDepthBar(depthPct, ratio <= 0.72);

    if (ratio <= 0.72 && battleState.poseState === 'up') {
      battleState.poseState = 'down';
      camState.opticalDownSince = Date.now();
      playCameraTone('down');
    } else if (ratio >= 0.87 && battleState.poseState === 'down') {
      battleState.poseState = 'up';
      if (Date.now() - camState.opticalDownSince >= 110) {
        recordCameraPushupRep(90, true);
      }
    }

    updatePoseHUD(
      `Floor Sensor: ${Math.round(depthPct)}% (${battleState.poseState.toUpperCase()})`,
      'Offline Optical Mode',
      ratio <= 0.72 ? 'good' : 'neutral'
    );
  }

  const rw = canvasEl.width * 0.42;
  const rh = canvasEl.height * 0.32;
  const rx = (canvasEl.width - rw) / 2;
  const ry = (canvasEl.height - rh) / 2;
  ctx.strokeStyle = battleState.poseState === 'down' ? '#F5C451' : '#4CC9F0';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(rx, ry, rw, rh);
  ctx.setLineDash([]);
}
