/**
 * APP.JS (2D FREEFORM DRAG TEXT & EMOJI REPOSITIONING)
 * Main UI Controller for GRET Studio & Card Viewer
 */

// Global State
let cardData = {
  title: "Happy Birthday Celebration!",
  audio: {
    preset: "preset-birthday",
    blob: null,
    dataUrl: null,
    startTime: 0,
    duration: 15
  },
  scenes: []
};

let activeSceneIndex = 0;
let audioEngine = null;
let studioAnimEngine = null;
let playerAnimEngine = null;
let photoCropper = null;

// Viewer Player State
let playerCardData = null;
let playerSceneIndex = 0;
let playerTimer = null;
let playerProgressInterval = null;

// Initialize App on DOM Load
document.addEventListener("DOMContentLoaded", () => {
  audioEngine = new GretAudioEngine();
  studioAnimEngine = new GretAnimationEngine('particle-canvas');
  playerAnimEngine = new GretAnimationEngine('player-particle-canvas');
  photoCropper = new GretPhotoCropper('cropper-canvas');

  // Load default template (Birthday)
  loadTemplate('birthday');

  // Setup Drag and Drop listeners for .gret files
  setupDragAndDrop();
});

// Switch Main Navigation View
function switchView(viewName) {
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.app-view').forEach(view => view.classList.remove('active'));

  if (viewName === 'studio') {
    document.getElementById('tab-studio').classList.add('active');
    document.getElementById('view-studio').classList.add('active');
    refreshStudioStage();
  } else if (viewName === 'viewer') {
    document.getElementById('tab-viewer').classList.add('active');
    document.getElementById('view-viewer').classList.add('active');
    prepareCardViewer(cardData);
  }
}

// Switch Guided Studio Workflow Step
function switchStudioStep(stepId) {
  document.querySelectorAll('.step-tab').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

  const activeBtn = document.getElementById(`step-btn-${stepId}`);
  const activePane = document.getElementById(`step-pane-${stepId}`);

  if (activeBtn) activeBtn.classList.add('active');
  if (activePane) activePane.classList.add('active');

  if (stepId === 'audio' && audioEngine) {
    audioEngine.renderWaveform('waveform-canvas');
  }
}

// Open / Close Template Modal
function openTemplateModal() {
  document.getElementById('template-modal').classList.add('active');
}
function closeTemplateModal() {
  document.getElementById('template-modal').classList.remove('active');
}

// Load Pre-defined Template
function loadTemplate(templateType) {
  closeTemplateModal();

  if (templateType === 'birthday') {
    cardData = {
      title: "Birthday Joy & Celebration",
      audio: { preset: "preset-birthday", startTime: 0, duration: 15 },
      scenes: [
        {
          id: "scene_1",
          duration: 5,
          transition: "zoom",
          bgColor: "#1a1c2e",
          heading: "Happy Birthday! 🎂",
          subtitle: "Wishing you a fantastic day filled with joy, laughter, and warm smiles!",
          font: "'Outfit', sans-serif",
          textColor: "#ffffff",
          textAnim: "bounce",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "confetti",
          emojis: [
            { char: "🎂", x: 20, y: 15 },
            { char: "🎉", x: 68, y: 18 },
            { char: "🎈", x: 45, y: 75 }
          ]
        },
        {
          id: "scene_2",
          duration: 5,
          transition: "slide-left",
          bgColor: "#2d123d",
          heading: "Make a Wish! ✨",
          subtitle: "May all your dreams and aspirations come true in this wonderful year ahead.",
          font: "'Pacifico', cursive",
          textColor: "#00e5ff",
          textAnim: "glow",
          textX: 10,
          textY: 30,
          textAlign: "center",
          particles: "fireworks",
          emojis: [
            { char: "✨", x: 15, y: 15 },
            { char: "🎁", x: 70, y: 65 },
            { char: "🥳", x: 25, y: 75 }
          ]
        },
        {
          id: "scene_3",
          duration: 5,
          transition: "heart-pulse",
          bgColor: "#3b0c29",
          heading: "Cheers to You! 🥂",
          subtitle: "Sent with lots of love and warmest wishes on your special day!",
          font: "'Dancing Script', cursive",
          textColor: "#ff2a6d",
          textAnim: "slide-up",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "hearts",
          emojis: [
            { char: "💖", x: 20, y: 20 },
            { char: "👑", x: 70, y: 20 },
            { char: "🔥", x: 45, y: 75 }
          ]
        }
      ]
    };
  } else if (templateType === 'anniversary') {
    cardData = {
      title: "Golden Anniversary Serenade",
      audio: { preset: "preset-classical", startTime: 0, duration: 10 },
      scenes: [
        {
          id: "scene_1",
          duration: 5,
          transition: "flip",
          bgColor: "#1c180a",
          heading: "Happy Anniversary! 💍",
          subtitle: "Celebrating another beautiful year of togetherness, love, and sweet memories.",
          font: "'Dancing Script', cursive",
          textColor: "#ffd700",
          textAnim: "glow",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "stars",
          emojis: [
            { char: "💍", x: 30, y: 20 },
            { char: "✨", x: 65, y: 25 }
          ]
        },
        {
          id: "scene_2",
          duration: 5,
          transition: "fade",
          bgColor: "#2a101d",
          heading: "Forever & Always ❤️",
          subtitle: "Here's to the journey you have shared and the lifetime of love ahead.",
          font: "'Outfit', sans-serif",
          textColor: "#ffffff",
          textAnim: "slide-up",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "hearts",
          emojis: [
            { char: "❤️", x: 20, y: 15 },
            { char: "💖", x: 70, y: 15 },
            { char: "🌸", x: 45, y: 75 }
          ]
        }
      ]
    };
  } else if (templateType === 'romantic') {
    cardData = {
      title: "Love & Romance Card",
      audio: { preset: "preset-romantic", startTime: 0, duration: 10 },
      scenes: [
        {
          id: "scene_1",
          duration: 5,
          transition: "heart-pulse",
          bgColor: "#290819",
          heading: "To My Special One 💖",
          subtitle: "You make every moment brighter and every single day sweeter.",
          font: "'Dancing Script', cursive",
          textColor: "#ff758c",
          textAnim: "typewriter",
          textX: 10,
          textY: 30,
          textAlign: "center",
          particles: "hearts",
          emojis: [
            { char: "💖", x: 25, y: 15 },
            { char: "❤️", x: 65, y: 20 }
          ]
        },
        {
          id: "scene_2",
          duration: 5,
          transition: "zoom",
          bgColor: "#190829",
          heading: "With All My Heart 🌸",
          subtitle: "Sending you endless love and warm hugs today and always!",
          font: "'Pacifico', cursive",
          textColor: "#ffffff",
          textAnim: "bounce",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "stars",
          emojis: [
            { char: "🌸", x: 20, y: 15 },
            { char: "✨", x: 70, y: 20 },
            { char: "👑", x: 45, y: 75 }
          ]
        }
      ]
    };
  } else if (templateType === 'cyber') {
    cardData = {
      title: "Cyber Neon Party",
      audio: { preset: "preset-synthwave", startTime: 0, duration: 12 },
      scenes: [
        {
          id: "scene_1",
          duration: 6,
          transition: "sparkle-burst",
          bgColor: "#081d29",
          heading: "LEVEL UP! ⚡",
          subtitle: "Get ready to celebrate in futuristic high voltage neon style!",
          font: "'Press Start 2P', cursive",
          textColor: "#00e5ff",
          textAnim: "glow",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "fireworks",
          emojis: [
            { char: "⚡", x: 20, y: 15 },
            { char: "🔥", x: 70, y: 15 },
            { char: "🥳", x: 45, y: 75 }
          ]
        },
        {
          id: "scene_2",
          duration: 6,
          transition: "slide-left",
          bgColor: "#1f0829",
          heading: "PARTY MODE ON 🚀",
          subtitle: "Turn up the beats and shine bright like neon lights!",
          font: "'Outfit', sans-serif",
          textColor: "#ff2a6d",
          textAnim: "bounce",
          textX: 10,
          textY: 35,
          textAlign: "center",
          particles: "confetti",
          emojis: [
            { char: "🚀", x: 25, y: 20 },
            { char: "⭐", x: 65, y: 20 },
            { char: "🎉", x: 45, y: 75 }
          ]
        }
      ]
    };
  }

  activeSceneIndex = 0;
  document.getElementById('card-title').value = cardData.title;
  selectAudioScenario(cardData.audio.preset || 'preset-birthday');
  renderSceneTimeline();
  refreshStudioStage();
  updateSizeEstimate();
}

// Render Scene List Timeline
function renderSceneTimeline() {
  const container = document.getElementById('scene-list-container');
  container.innerHTML = '';

  cardData.scenes.forEach((scene, index) => {
    const item = document.createElement('div');
    item.className = `scene-card-item ${index === activeSceneIndex ? 'active' : ''}`;
    item.onclick = () => selectScene(index);

    const bgSource = scene.bgImageBase64 || scene.bgImageUrl;
    const bgStyle = bgSource 
      ? `background-image: url('${bgSource}')` 
      : `background-color: ${scene.bgColor}`;

    item.innerHTML = `
      <div class="scene-thumb" style="${bgStyle}">
        <span>${index + 1}</span>
      </div>
      <div class="scene-info">
        <div class="scene-title">${scene.heading || 'Untitled Scene'}</div>
        <div class="scene-duration">${scene.duration}s • ${scene.transition}</div>
      </div>
      <div class="scene-item-actions">
        ${cardData.scenes.length > 1 ? `<button onclick="deleteScene(event, ${index})" title="Delete Scene"><i class="fa-solid fa-trash"></i></button>` : ''}
      </div>
    `;
    container.appendChild(item);
  });
}

// Select Active Scene
function selectScene(index) {
  activeSceneIndex = index;
  renderSceneTimeline();
  populateInspectorForm();
  refreshStudioStage();
}

// Add New Scene
function addNewScene() {
  const newIndex = cardData.scenes.length + 1;
  cardData.scenes.push({
    id: `scene_${newIndex}`,
    duration: 5,
    transition: "fade",
    bgColor: "#1a1c2e",
    heading: `Scene ${newIndex} Heading`,
    subtitle: "Write your greeting message here...",
    font: "'Outfit', sans-serif",
    textColor: "#ffffff",
    textAnim: "bounce",
    textX: 10,
    textY: 35,
    textAlign: "center",
    particles: "confetti",
    emojis: [{ char: "✨", x: 45, y: 20 }]
  });
  selectScene(cardData.scenes.length - 1);
  autoCropMusicToCard();
  updateSizeEstimate();
}

// Delete Scene
function deleteScene(event, index) {
  event.stopPropagation();
  if (cardData.scenes.length <= 1) return;
  cardData.scenes.splice(index, 1);
  if (activeSceneIndex >= cardData.scenes.length) {
    activeSceneIndex = cardData.scenes.length - 1;
  }
  renderSceneTimeline();
  refreshStudioStage();
  autoCropMusicToCard();
  updateSizeEstimate();
}

// Populate Inspector Form
function populateInspectorForm() {
  const s = cardData.scenes[activeSceneIndex];
  if (!s) return;

  document.getElementById('input-heading').value = s.heading || '';
  document.getElementById('input-subtitle').value = s.subtitle || '';
  document.getElementById('select-font').value = s.font || "'Outfit', sans-serif";
  document.getElementById('input-text-color').value = s.textColor || '#ffffff';
  document.getElementById('input-bg-color').value = s.bgColor || '#1a1c2e';
  document.getElementById('input-duration').value = s.duration || 5;
  document.getElementById('select-transition').value = s.transition || 'fade';
  document.getElementById('select-text-anim').value = s.textAnim || 'typewriter';
  document.getElementById('select-particles').value = s.particles || 'none';

  const posX = (s.textX !== undefined) ? s.textX : 10;
  const posY = (s.textY !== undefined) ? s.textY : 35;
  
  document.getElementById('input-text-x').value = posX;
  document.getElementById('text-x-val').textContent = `${posX}%`;
  document.getElementById('input-text-y').value = posY;
  document.getElementById('text-y-val').textContent = `${posY}%`;
  document.getElementById('select-text-align').value = s.textAlign || 'center';

  const cropGroup = document.getElementById('crop-launcher-group');
  if (cropGroup) {
    cropGroup.style.display = (s.bgImageUrl || s.bgImageBase64) ? 'block' : 'none';
  }

  renderEmojiChips();
}

// Update Active Scene from Inspector Controls
function updateActiveSceneFromInput() {
  const s = cardData.scenes[activeSceneIndex];
  if (!s) return;

  s.heading = document.getElementById('input-heading').value;
  s.subtitle = document.getElementById('input-subtitle').value;
  s.font = document.getElementById('select-font').value;
  s.textColor = document.getElementById('input-text-color').value;
  s.bgColor = document.getElementById('input-bg-color').value;
  s.duration = parseFloat(document.getElementById('input-duration').value) || 5;
  s.transition = document.getElementById('select-transition').value;
  s.textAnim = document.getElementById('select-text-anim').value;
  s.particles = document.getElementById('select-particles').value;

  const posX = parseFloat(document.getElementById('input-text-x').value) || 10;
  const posY = parseFloat(document.getElementById('input-text-y').value) || 35;
  s.textX = posX;
  s.textY = posY;
  document.getElementById('text-x-val').textContent = `${posX}%`;
  document.getElementById('text-y-val').textContent = `${posY}%`;

  s.textAlign = document.getElementById('select-text-align').value || 'center';

  renderSceneTimeline();
  refreshStudioStage();
  updateSizeEstimate();
}

// Handle Photo Upload
function handleBgImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const s = cardData.scenes[activeSceneIndex];
    s.bgImageBase64 = e.target.result;
    s.bgImageUrl = e.target.result;

    document.getElementById('bg-upload-placeholder').innerHTML = `
      <i class="fa-solid fa-circle-check" style="color: var(--accent);"></i>
      <span>Image Uploaded!</span>
      <small>${file.name}</small>
    `;

    document.getElementById('crop-launcher-group').style.display = 'block';

    renderSceneTimeline();
    refreshStudioStage();
    updateSizeEstimate();

    openPhotoCropperModal();
  };
  reader.readAsDataURL(file);
}

// Photo Cropper Controllers
function openPhotoCropperModal() {
  const s = cardData.scenes[activeSceneIndex];
  if (!s || (!s.bgImageBase64 && !s.bgImageUrl)) return;

  document.getElementById('crop-image-modal').classList.add('active');
  document.getElementById('crop-zoom-slider').value = 1;

  photoCropper.loadImage(s.bgImageBase64 || s.bgImageUrl).then(() => {
    photoCropper.setAspectRatio(9 / 16);
  });
}

// Close photo cropper
function closePhotoCropperModal() {
  document.getElementById('crop-image-modal').classList.remove('active');
}

function setCropAspect(ratio) {
  document.querySelectorAll('.aspect-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  photoCropper.setAspectRatio(ratio);
}

function handleCropZoomChange() {
  const val = document.getElementById('crop-zoom-slider').value;
  photoCropper.setZoom(val);
}

function rotatePhotoCropper() {
  photoCropper.rotate();
}

function resetPhotoCropper() {
  document.getElementById('crop-zoom-slider').value = 1;
  photoCropper.reset();
}

function applyPhotoCrop() {
  const croppedDataUrl = photoCropper.getCroppedDataUrl();
  if (croppedDataUrl) {
    const s = cardData.scenes[activeSceneIndex];
    s.bgImageBase64 = croppedDataUrl;
    s.bgImageUrl = croppedDataUrl;

    renderSceneTimeline();
    refreshStudioStage();
    updateSizeEstimate();
  }
  closePhotoCropperModal();
}

// Add Floating Emoji with Default Position
function addEmojiToActiveScene(emojiChar) {
  const s = cardData.scenes[activeSceneIndex];
  if (!s) return;
  if (!s.emojis) s.emojis = [];
  if (s.emojis.length >= 8) return;

  const newIdx = s.emojis.length;
  s.emojis.push({
    char: emojiChar,
    x: 20 + (newIdx * 20) % 65,
    y: 15 + (newIdx * 18) % 60
  });

  renderEmojiChips();
  refreshStudioStage();
}

function removeEmojiFromActiveScene(index) {
  const s = cardData.scenes[activeSceneIndex];
  if (!s || !s.emojis) return;
  s.emojis.splice(index, 1);
  renderEmojiChips();
  refreshStudioStage();
}

function renderEmojiChips() {
  const container = document.getElementById('scene-emojis-container');
  if (!container) return;
  container.innerHTML = '';

  const s = cardData.scenes[activeSceneIndex];
  if (!s || !s.emojis) return;

  s.emojis.forEach((emojiObj, idx) => {
    const char = typeof emojiObj === 'object' ? emojiObj.char : emojiObj;
    const chip = document.createElement('div');
    chip.className = 'emoji-chip';
    chip.innerHTML = `${char} <button onclick="removeEmojiFromActiveScene(${idx})">&times;</button>`;
    container.appendChild(chip);
  });
}

// Refresh Preview Stage & Bind Interactive Drag-and-Drop Repositioning
function refreshStudioStage() {
  const s = cardData.scenes[activeSceneIndex];
  if (!s) return;

  document.getElementById('active-scene-badge').textContent = `Scene ${activeSceneIndex + 1} of ${cardData.scenes.length}`;

  const stageBg = document.getElementById('stage-bg');
  const bgSource = s.bgImageBase64 || s.bgImageUrl;
  if (bgSource) {
    stageBg.style.backgroundImage = `url('${bgSource}')`;
  } else {
    stageBg.style.backgroundImage = 'none';
    stageBg.style.backgroundColor = s.bgColor;
  }

  const textGroup = document.getElementById('stage-text-group');
  const headingEl = document.getElementById('stage-heading');
  const subtitleEl = document.getElementById('stage-subtitle');

  headingEl.textContent = s.heading;
  subtitleEl.textContent = s.subtitle;
  headingEl.style.fontFamily = s.font;
  subtitleEl.style.fontFamily = s.font;
  headingEl.style.color = s.textColor;

  // Apply Custom 2D Text Position & Alignment
  const posX = (s.textX !== undefined) ? s.textX : 10;
  const posY = (s.textY !== undefined) ? s.textY : 35;
  const align = s.textAlign || 'center';

  textGroup.style.left = `${posX}%`;
  textGroup.style.top = `${posY}%`;
  textGroup.style.textAlign = align;

  // Bind 2D Freeform Drag Listener to Text Group
  makeTextDraggable2D(textGroup);

  // Render Interactive Emojis with Drag Reposition Handles
  const emojiContainer = document.getElementById('stage-emoji-container');
  emojiContainer.innerHTML = '';

  if (s.emojis) {
    s.emojis.forEach((emojiObj, i) => {
      const char = typeof emojiObj === 'object' ? emojiObj.char : emojiObj;
      const posX = typeof emojiObj === 'object' ? emojiObj.x : (15 + (i * 25) % 70);
      const posY = typeof emojiObj === 'object' ? emojiObj.y : (15 + (i * 20) % 65);

      const el = document.createElement('div');
      el.className = 'floating-emoji';
      el.textContent = char;
      el.title = "Drag to reposition emoji";
      el.style.left = `${posX}%`;
      el.style.top = `${posY}%`;

      makeEmojiDraggable(el, i);
      emojiContainer.appendChild(el);
    });
  }

  GretAnimationEngine.applySceneTransition(document.getElementById('card-stage'), s.transition);
  GretAnimationEngine.applyTextAnimation(headingEl, subtitleEl, s.textAnim);
  studioAnimEngine.startParticles(s.particles);
}

/**
 * Interactive 2D Freeform Drag-and-Drop Repositioning Logic for Text Group
 */
function makeTextDraggable2D(el) {
  let isDragging = false;
  let startX = 0, startY = 0;
  let initLeftPct = 10, initTopPct = 35;

  const stage = document.getElementById('card-stage');

  function onPointerDown(e) {
    e.preventDefault();
    isDragging = true;
    el.classList.add('dragging');

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    startX = clientX;
    startY = clientY;

    const s = cardData.scenes[activeSceneIndex];
    initLeftPct = (s.textX !== undefined) ? s.textX : 10;
    initTopPct = (s.textY !== undefined) ? s.textY : 35;

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchend', onPointerUp);
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    if (e.cancelable) e.preventDefault();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - startX;
    const deltaY = clientY - startY;

    const stageRect = stage.getBoundingClientRect();
    const deltaLeftPct = (deltaX / stageRect.width) * 100;
    const deltaTopPct = (deltaY / stageRect.height) * 100;

    const newLeftPct = Math.max(0, Math.min(75, initLeftPct + deltaLeftPct));
    const newTopPct = Math.max(0, Math.min(80, initTopPct + deltaTopPct));

    el.style.left = `${newLeftPct.toFixed(1)}%`;
    el.style.top = `${newTopPct.toFixed(1)}%`;

    // Save 2D position into active scene state
    const s = cardData.scenes[activeSceneIndex];
    s.textX = parseFloat(newLeftPct.toFixed(1));
    s.textY = parseFloat(newTopPct.toFixed(1));

    // Update inspector sliders
    const sliderX = document.getElementById('input-text-x');
    const labelX = document.getElementById('text-x-val');
    const sliderY = document.getElementById('input-text-y');
    const labelY = document.getElementById('text-y-val');

    if (sliderX) sliderX.value = newLeftPct;
    if (labelX) labelX.textContent = `${newLeftPct.toFixed(1)}%`;
    if (sliderY) sliderY.value = newTopPct;
    if (labelY) labelY.textContent = `${newTopPct.toFixed(1)}%`;
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    el.classList.remove('dragging');

    window.removeEventListener('mousemove', onPointerMove);
    window.removeEventListener('touchmove', onPointerMove);
    window.removeEventListener('mouseup', onPointerUp);
    window.removeEventListener('touchend', onPointerUp);
  }

  el.addEventListener('mousedown', onPointerDown);
  el.addEventListener('touchstart', onPointerDown, { passive: false });
}

/**
 * Interactive Drag-and-Drop Repositioning Logic for Emojis
 */
function makeEmojiDraggable(el, emojiIndex) {
  let isDragging = false;
  let startX = 0, startY = 0;
  let initLeftPct = 0, initTopPct = 0;

  const stage = document.getElementById('card-stage');

  function onPointerDown(e) {
    e.preventDefault();
    isDragging = true;
    el.classList.add('dragging');

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    startX = clientX;
    startY = clientY;

    const s = cardData.scenes[activeSceneIndex];
    const emObj = s.emojis[emojiIndex];
    initLeftPct = typeof emObj === 'object' ? emObj.x : 20;
    initTopPct = typeof emObj === 'object' ? emObj.y : 20;

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchend', onPointerUp);
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    if (e.cancelable) e.preventDefault();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - startX;
    const deltaY = clientY - startY;

    const stageRect = stage.getBoundingClientRect();
    const deltaLeftPct = (deltaX / stageRect.width) * 100;
    const deltaTopPct = (deltaY / stageRect.height) * 100;

    const newLeftPct = Math.max(0, Math.min(88, initLeftPct + deltaLeftPct));
    const newTopPct = Math.max(0, Math.min(88, initTopPct + deltaTopPct));

    el.style.left = `${newLeftPct.toFixed(1)}%`;
    el.style.top = `${newTopPct.toFixed(1)}%`;

    const s = cardData.scenes[activeSceneIndex];
    if (typeof s.emojis[emojiIndex] === 'object') {
      s.emojis[emojiIndex].x = parseFloat(newLeftPct.toFixed(1));
      s.emojis[emojiIndex].y = parseFloat(newTopPct.toFixed(1));
    } else {
      s.emojis[emojiIndex] = {
        char: s.emojis[emojiIndex],
        x: parseFloat(newLeftPct.toFixed(1)),
        y: parseFloat(newTopPct.toFixed(1))
      };
    }
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    el.classList.remove('dragging');

    window.removeEventListener('mousemove', onPointerMove);
    window.removeEventListener('touchmove', onPointerMove);
    window.removeEventListener('mouseup', onPointerUp);
    window.removeEventListener('touchend', onPointerUp);

    updateSizeEstimate();
  }

  el.addEventListener('mousedown', onPointerDown);
  el.addEventListener('touchstart', onPointerDown, { passive: false });
}

// AUDIO ENGINE SCENARIO SELECTOR
function selectAudioScenario(presetKey) {
  document.querySelectorAll('.preset-card').forEach(btn => btn.classList.remove('active'));
  const btn = document.querySelector(`.preset-card[onclick*="${presetKey}"]`);
  if (btn) btn.classList.add('active');

  cardData.audio.preset = presetKey;
  cardData.audio.blob = null;
  audioEngine.loadOpenSourcePreset(presetKey);
}

function handleAudioFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  cardData.audio.blob = file;
  cardData.audio.preset = null;
  audioEngine.loadAudioFile(file).then(dur => {
    document.getElementById('audio-start-slider').max = dur;
    document.getElementById('audio-end-slider').max = dur;
    autoCropMusicToCard();
  });
}

function handleManualCropChange() {
  const startVal = parseFloat(document.getElementById('audio-start-slider').value) || 0;
  const endVal = parseFloat(document.getElementById('audio-end-slider').value) || 15;

  document.getElementById('start-val').textContent = `${startVal.toFixed(1)}s`;
  document.getElementById('end-val').textContent = `${endVal.toFixed(1)}s`;

  audioEngine.setManualCrop(startVal, endVal);

  cardData.audio.startTime = audioEngine.startTime;
  cardData.audio.duration = audioEngine.cropDuration;
}

function autoCropMusicToCard() {
  const totalCardDur = cardData.scenes.reduce((sum, sc) => sum + (parseFloat(sc.duration) || 5), 0);

  audioEngine.autoCropToDuration(totalCardDur);

  document.getElementById('audio-start-slider').value = audioEngine.startTime;
  document.getElementById('audio-end-slider').value = audioEngine.startTime + audioEngine.cropDuration;
  document.getElementById('start-val').textContent = `${audioEngine.startTime.toFixed(1)}s`;
  document.getElementById('end-val').textContent = `${(audioEngine.startTime + audioEngine.cropDuration).toFixed(1)}s`;

  cardData.audio.startTime = audioEngine.startTime;
  cardData.audio.duration = audioEngine.cropDuration;
}

function toggleAudioPreview() {
  audioEngine.togglePreview();
}

// ESTIMATE .GRET FILE SIZE
function updateSizeEstimate() {
  let estBytes = 3000;
  cardData.scenes.forEach(sc => {
    if (sc.bgImageBase64) estBytes += sc.bgImageBase64.length * 0.4;
    else estBytes += 1500;
  });
  if (cardData.audio.blob) estBytes += cardData.audio.blob.size;
  else if (audioEngine.audioFileBlob) estBytes += audioEngine.audioFileBlob.size;
  else estBytes += 400000;

  const estMB = (estBytes / (1024 * 1024)).toFixed(2);
  document.getElementById('size-text').textContent = `${estMB} MB`;
  return estMB;
}

// CUSTOM EXPORT & RENAME MODAL CONTROLLERS
function openExportModal() {
  const title = document.getElementById('card-title').value || "My_Custom_Greeting";
  // Allow all characters except invalid filesystem characters: \ / : * ? " < > |
  const sanitizedTitle = title.replace(/[\\/:*?"<>|]/g, '_').trim();

  document.getElementById('export-filename-input').value = sanitizedTitle;
  document.getElementById('export-summary-title').textContent = title;
  document.getElementById('export-summary-scenes').textContent = `${cardData.scenes.length} Scenes`;
  document.getElementById('export-summary-size').textContent = `~${updateSizeEstimate()} MB (≤ 5 MB limit)`;

  document.getElementById('export-modal').classList.add('active');
}

// Close export modal
function closeExportModal() {
  document.getElementById('export-modal').classList.remove('active');
}

async function confirmExportGretCard() {
  let customFilename = document.getElementById('export-filename-input').value.trim();
  if (!customFilename) customFilename = "My_Digital_Greeting";

  if (customFilename.toLowerCase().endsWith('.gret')) {
    customFilename = customFilename.substring(0, customFilename.length - 5);
  }
  // Allow Unicode and spaces; strip only invalid filesystem characters
  customFilename = customFilename.replace(/[\\/:*?"<>|]/g, '_').trim();

  const confirmBtn = document.getElementById('confirm-export-btn');
  confirmBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Packing & Saving...`;

  cardData.title = document.getElementById('card-title').value || "Digital Greeting Card";

  if (audioEngine && audioEngine.audioFileBlob) {
    cardData.audio.blob = audioEngine.audioFileBlob;
  }

  try {
    const result = await GretContainer.pack(cardData);
    
    if (window.Android && typeof window.Android.saveGretFile === 'function') {
      const base64Data = await GretContainer.blobToDataUrl(result.blob);
      window.Android.saveGretFile(base64Data, `${customFilename}.gret`);
      closeExportModal();
    } else {
      // Create Object URL with application/octet-stream MIME type
      const downloadUrl = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${customFilename}.gret`;
      document.body.appendChild(a);
      a.click();
      
      // Delay cleaning to let mobile downloads start properly
      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      }, 200);

      closeExportModal();
      alert(`🎉 .gret card successfully saved as "${customFilename}.gret"!\nFile Size: ${result.sizeMB} MB (Within 5 MB limit)`);
    }
  } catch (err) {
    alert(`Error exporting .gret card: ${err.message}`);
  } finally {
    confirmBtn.innerHTML = `<i class="fa-solid fa-download"></i> Download .GRET File`;
  }
}

// FILE DRAG & DROP & OPENING .GRET ARCHIVE
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file) unpackAndPlayGret(file);
}

function setupDragAndDrop() {
  const overlay = document.getElementById('drag-overlay');

  window.addEventListener('dragover', (e) => {
    e.preventDefault();
    overlay.classList.add('active');
  });

  overlay.addEventListener('dragleave', () => {
    overlay.classList.remove('active');
  });

  window.addEventListener('drop', (e) => {
    e.preventDefault();
    overlay.classList.remove('active');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      unpackAndPlayGret(e.dataTransfer.files[0]);
    }
  });
}

async function unpackAndPlayGret(file) {
  try {
    const loadedCard = await GretContainer.unpack(file);
    cardData = loadedCard;
    playerCardData = loadedCard;
    activeSceneIndex = 0;

    document.getElementById('card-title').value = cardData.title;

    if (cardData.audio) {
      if (cardData.audio.blob) {
        await audioEngine.loadAudioFile(cardData.audio.blob);
      } else if (cardData.audio.preset) {
        await audioEngine.loadOpenSourcePreset(cardData.audio.preset);
      }
    }

    renderSceneTimeline();
    populateInspectorForm();
    refreshStudioStage();
    updateSizeEstimate();

    switchView('viewer');
  } catch (err) {
    alert(`Failed to open .gret card: ${err.message}`);
  }
}

// CARD VIEWER PLAYER ENGINE
function prepareCardViewer(dataToPlay) {
  playerCardData = dataToPlay || cardData;
  playerSceneIndex = 0;

  document.getElementById('viewer-title').textContent = playerCardData.title;
  document.getElementById('player-start-overlay').style.display = 'flex';

  const progressContainer = document.getElementById('player-progress-bars');
  progressContainer.innerHTML = '';
  playerCardData.scenes.forEach((_, idx) => {
    const track = document.createElement('div');
    track.className = 'progress-bar-track';
    track.innerHTML = `<div class="progress-bar-fill" id="pbar-${idx}"></div>`;
    progressContainer.appendChild(track);
  });

  renderPlayerScene(0);
}

function startCardPlayback() {
  document.getElementById('player-start-overlay').style.display = 'none';

  if (playerCardData.audio) {
    const audioSrc = playerCardData.audio.dataUrl || playerCardData.audio.blobUrl;
    if (audioSrc) {
      const audio = new Audio(audioSrc);
      audio.currentTime = playerCardData.audio.startTime || 0;
      audio.play().catch(e => {});
    } else if (playerCardData.audio.blob) {
      GretContainer.blobToDataUrl(playerCardData.audio.blob).then(b64 => {
        const audio = new Audio(b64);
        audio.currentTime = playerCardData.audio.startTime || 0;
        audio.play().catch(e => {});
      }).catch(() => {
        const audioUrl = URL.createObjectURL(playerCardData.audio.blob);
        const audio = new Audio(audioUrl);
        audio.currentTime = playerCardData.audio.startTime || 0;
        audio.play().catch(e => {});
      });
    } else {
      audioEngine.play();
    }
  }

  playCurrentPlayerScene();
}

function renderPlayerScene(index) {
  const s = playerCardData.scenes[index];
  if (!s) return;

  const bgEl = document.getElementById('player-bg');
  const bgSource = s.bgImageBase64 || s.bgImageUrl;
  if (bgSource) {
    bgEl.style.backgroundImage = `url('${bgSource}')`;
  } else {
    bgEl.style.backgroundImage = 'none';
    bgEl.style.backgroundColor = s.bgColor;
  }

  const textWrapper = document.getElementById('player-text-wrapper');
  const headingEl = document.getElementById('player-heading');
  const subtitleEl = document.getElementById('player-subtitle');

  headingEl.textContent = s.heading;
  subtitleEl.textContent = s.subtitle;
  headingEl.style.fontFamily = s.font;
  subtitleEl.style.fontFamily = s.font;
  headingEl.style.color = s.textColor;

  const posX = (s.textX !== undefined) ? s.textX : 10;
  const posY = (s.textY !== undefined) ? s.textY : 35;
  const align = s.textAlign || 'center';

  textWrapper.style.position = 'absolute';
  textWrapper.style.left = `${posX}%`;
  textWrapper.style.top = `${posY}%`;
  textWrapper.style.width = '80%';
  textWrapper.style.textAlign = align;

  // Render Player Emojis at Custom Repositioned x,y Locations
  const emojiWrapper = document.getElementById('player-emoji-wrapper');
  emojiWrapper.innerHTML = '';
  if (s.emojis) {
    s.emojis.forEach((emojiObj, i) => {
      const char = typeof emojiObj === 'object' ? emojiObj.char : emojiObj;
      const posX = typeof emojiObj === 'object' ? emojiObj.x : (15 + (i * 25) % 70);
      const posY = typeof emojiObj === 'object' ? emojiObj.y : (15 + (i * 20) % 65);

      const el = document.createElement('div');
      el.className = 'floating-emoji';
      el.textContent = char;
      el.style.left = `${posX}%`;
      el.style.top = `${posY}%`;
      emojiWrapper.appendChild(el);
    });
  }

  GretAnimationEngine.applySceneTransition(document.getElementById('player-container'), s.transition);
  GretAnimationEngine.applyTextAnimation(headingEl, subtitleEl, s.textAnim);
  playerAnimEngine.startParticles(s.particles);
}

function playCurrentPlayerScene() {
  if (playerTimer) clearTimeout(playerTimer);
  if (playerProgressInterval) clearInterval(playerProgressInterval);

  const s = playerCardData.scenes[playerSceneIndex];
  if (!s) return;

  renderPlayerScene(playerSceneIndex);

  playerCardData.scenes.forEach((_, idx) => {
    const fill = document.getElementById(`pbar-${idx}`);
    if (fill) {
      if (idx < playerSceneIndex) fill.style.width = '100%';
      else if (idx > playerSceneIndex) fill.style.width = '0%';
    }
  });

  const durationMs = (parseFloat(s.duration) || 5) * 1000;
  let elapsed = 0;
  const step = 50;

  playerProgressInterval = setInterval(() => {
    elapsed += step;
    const pct = Math.min(100, (elapsed / durationMs) * 100);
    const currentFill = document.getElementById(`pbar-${playerSceneIndex}`);
    if (currentFill) currentFill.style.width = `${pct}%`;
  }, step);

  playerTimer = setTimeout(() => {
    clearInterval(playerProgressInterval);
    nextViewerScene();
  }, durationMs);
}

function nextViewerScene() {
  if (playerSceneIndex < playerCardData.scenes.length - 1) {
    playerSceneIndex++;
    playCurrentPlayerScene();
  } else {
    document.getElementById('player-start-overlay').style.display = 'flex';
    document.getElementById('player-start-overlay').querySelector('h3').textContent = 'Replay Greeting Card';
    audioEngine.stop();
  }
}

function prevViewerScene() {
  if (playerSceneIndex > 0) {
    playerSceneIndex--;
    playCurrentPlayerScene();
  }
}

function toggleViewerFullscreen() {
  const container = document.getElementById('player-container');
  if (!document.fullscreenElement) {
    container.requestFullscreen().catch(e => {});
  } else {
    document.exitFullscreen().catch(e => {});
  }
}

function toggleAspect() {
  document.getElementById('stage-wrapper').classList.toggle('landscape');
}

function refreshCanvas() {
  refreshStudioStage();
}
