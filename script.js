/**
 * APLIKASI TWIBBON PERAYAAN NATAL 2026 — GBI KARANG MULYA
 * - Interactive Canvas Editor (Drag, Pinch-to-Zoom, Wheel Zoom, Rotate, Flip, Filters)
 * - Smart Inner-Wreath Masking + Background Color Options
 * - Built-in GBI Karang Mulya Twibbon + Add Custom PNG Twibbons (persisted in localStorage)
 * - High-Resolution Export (2x HD PNG) + Mobile Preview Modal + Web Share API + WA Caption
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. ELEMENTS
  // =========================================================================
  const canvas = document.getElementById('twibbonCanvas');
  const ctx = canvas.getContext('2d');
  const canvasWrapper = document.getElementById('canvasWrapper');
  const photoInput = document.getElementById('photoInput');
  const addTwibbonInput = document.getElementById('addTwibbonInput');

  const uploadBtnText = document.getElementById('uploadBtnText');
  const btnSamplePhoto = document.getElementById('btnSamplePhoto');
  const btnDownload = document.getElementById('btnDownload');
  const btnResetPhoto = document.getElementById('btnResetPhoto');

  const zoomRange = document.getElementById('zoomRange');
  const zoomValue = document.getElementById('zoomValue');
  const btnZoomOut = document.getElementById('btnZoomOut');
  const btnZoomIn = document.getElementById('btnZoomIn');

  const rotateRange = document.getElementById('rotateRange');
  const rotateValue = document.getElementById('rotateValue');
  const btnRotateLeft = document.getElementById('btnRotateLeft');
  const btnRotateRight = document.getElementById('btnRotateRight');

  const btnFlipH = document.getElementById('btnFlipH');
  const btnCenter = document.getElementById('btnCenter');
  const btnRemovePhoto = document.getElementById('btnRemovePhoto');

  const filterPills = document.getElementById('filterPills');
  const bgSwatches = document.getElementById('bgSwatches');
  const toggleInnerMask = document.getElementById('toggleInnerMask');
  const maskToggleWrap = document.getElementById('maskToggleWrap');

  const framesList = document.getElementById('framesList');
  const activeFrameTitle = document.getElementById('activeFrameTitle');
  const aspectBadge = document.getElementById('aspectBadge');

  const userNameInput = document.getElementById('userNameInput');
  const captionOutput = document.getElementById('captionOutput');
  const btnCopyCaption = document.getElementById('btnCopyCaption');
  const btnShareWA = document.getElementById('btnShareWA');
  const copyToast = document.getElementById('copyToast');

  // Modals
  const resultModal = document.getElementById('resultModal');
  const closeResultModal = document.getElementById('closeResultModal');
  const resultPreviewImg = document.getElementById('resultPreviewImg');
  const directDownloadLink = document.getElementById('directDownloadLink');
  const btnNativeShare = document.getElementById('btnNativeShare');

  const addFrameModal = document.getElementById('addFrameModal');
  const closeAddFrameModal = document.getElementById('closeAddFrameModal');
  const btnCancelAddFrame = document.getElementById('btnCancelAddFrame');
  const btnConfirmAddFrame = document.getElementById('btnConfirmAddFrame');
  const newFramePreview = document.getElementById('newFramePreview');
  const newFrameName = document.getElementById('newFrameName');

  // =========================================================================
  // 2. STATE
  // =========================================================================
  const CUSTOM_FRAMES_KEY = 'gbi_twibbon_custom_frames_v1';

  const DEFAULT_FRAMES = [
    {
      id: 'gbi-natal-terang',
      name: 'Terang di Tengah Kegelapan (Yoh 1:5)',
      src: 'assets/images/twibbon-terang-di-tengah-kegelapan.png',
      builtIn: true,
      themeLine: '*"Terang di Tengah Kegelapan"* (Yohanes 1:5)',
      hashtag: '#TerangDiTengahKegelapan',
      innerEllipse: null
    },
    {
      id: 'gbi-natal-2026',
      name: 'Terang Berawal dari Keluarga (Luk 2:1-20)',
      src: 'assets/images/twibbon-natal.png',
      builtIn: true,
      themeLine: '*"Terang Berawal dari Keluarga"* (Lukas 2:1-20)',
      hashtag: '#TerangBerawalDariKeluarga',
      // Normalized ellipse inside the golden wreath ring (measured from 1024x576 frame)
      innerEllipse: { cx: 0.513, cy: 0.478, rx: 0.336, ry: 0.448 }
    }
  ];

  const state = {
    frames: [],
    activeFrameId: 'gbi-natal-terang',
    frameImg: null,
    photoImg: null,
    // Photo transform relative to canvas center
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    baseScale: 1,
    rotation: 0,
    flipH: false,
    filter: 'none',
    bgStyle: 'christmas',
    useInnerMask: true,
    pendingCustomFrameDataUrl: null,
    lastExportBlob: null
  };

  // =========================================================================
  // 3. LOAD & MANAGE TWIBBON FRAMES
  // =========================================================================
  function loadCustomFrames() {
    try {
      const raw = localStorage.getItem(CUSTOM_FRAMES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCustomFrames() {
    const customs = state.frames.filter(f => !f.builtIn);
    try {
      localStorage.setItem(CUSTOM_FRAMES_KEY, JSON.stringify(customs));
    } catch {
      // Storage quota exceeded: keep in memory for current session
      showToast('Bingkai aktif untuk sesi ini (ukuran gambar besar).');
    }
  }

  function initFrames() {
    state.frames = [...DEFAULT_FRAMES, ...loadCustomFrames()];
    renderFramesList();
    selectFrame(state.frames[0].id);
  }

  function renderFramesList() {
    framesList.innerHTML = '';
    state.frames.forEach(frame => {
      const item = document.createElement('div');
      item.className = 'frame-item' + (frame.id === state.activeFrameId ? ' active' : '');
      item.innerHTML = `
        <img class="frame-thumb" src="${frame.src}" alt="${escapeHtml(frame.name)}">
        <div class="frame-meta">
          <span class="frame-name" title="${escapeHtml(frame.name)}">${escapeHtml(frame.name)}</span>
          <span class="frame-tag">${frame.builtIn ? 'Resmi' : 'Kustom'}</span>
        </div>
      `;

      if (!frame.builtIn) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'frame-delete';
        delBtn.title = 'Hapus bingkai';
        delBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteCustomFrame(frame.id);
        });
        item.appendChild(delBtn);
      }

      item.addEventListener('click', () => selectFrame(frame.id));
      framesList.appendChild(item);
    });
  }

  function selectFrame(frameId) {
    const frame = state.frames.find(f => f.id === frameId) || state.frames[0];
    if (!frame) return;

    state.activeFrameId = frame.id;
    activeFrameTitle.textContent = frame.name;

    // Show inner mask toggle only when frame defines an inner ellipse
    const hasEllipse = Boolean(frame.innerEllipse);
    maskToggleWrap.style.display = hasEllipse ? 'flex' : 'none';
    state.useInnerMask = hasEllipse;
    toggleInnerMask.checked = hasEllipse;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      state.frameImg = img;
      // Match canvas dimensions to frame's natural aspect ratio (capped around 1280px for smooth live editing)
      const maxDim = 1280;
      const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.round(img.naturalWidth * ratio);
      canvas.height = Math.round(img.naturalHeight * ratio);

      aspectBadge.textContent = formatAspectLabel(img.naturalWidth, img.naturalHeight);

      if (state.photoImg) {
        fitPhotoToCanvas();
      }
      renderCanvas();
    };
    img.src = frame.src;

    renderFramesList();
    updateCaption();
  }

  function deleteCustomFrame(frameId) {
    state.frames = state.frames.filter(f => f.id !== frameId);
    saveCustomFrames();
    if (state.activeFrameId === frameId) {
      selectFrame(state.frames[0].id);
    } else {
      renderFramesList();
    }
  }

  function formatAspectLabel(w, h) {
    const r = w / h;
    if (Math.abs(r - 1) < 0.05) return '1:1 Square';
    if (Math.abs(r - 16 / 9) < 0.08) return '16:9 HD';
    if (Math.abs(r - 4 / 5) < 0.08) return '4:5 Portrait';
    if (Math.abs(r - 9 / 16) < 0.08) return '9:16 Story';
    return `${w}×${h}`;
  }

  // =========================================================================
  // 4. PHOTO UPLOAD & FITTING
  // =========================================================================
  function loadPhotoFromSrc(src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      state.photoImg = img;
      fitPhotoToCanvas();
      setControlsEnabled(true);
      canvasWrapper.classList.add('has-photo');
      uploadBtnText.textContent = 'Ganti Foto';
      renderCanvas();
    };
    img.onerror = () => {
      alert('Gagal memuat foto. Pastikan file berupa gambar JPG, PNG, atau WEBP.');
    };
    img.src = src;
  }

  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar (JPG, PNG, atau WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => loadPhotoFromSrc(ev.target.result);
    reader.readAsDataURL(file);
  }

  function fitPhotoToCanvas() {
    if (!state.photoImg) return;
    const activeFrame = state.frames.find(f => f.id === state.activeFrameId);
    let targetW = canvas.width;
    let targetH = canvas.height;
    let cx = 0;
    let cy = 0;

    if (activeFrame && activeFrame.innerEllipse && state.useInnerMask) {
      targetW = canvas.width * activeFrame.innerEllipse.rx * 2.08;
      targetH = canvas.height * activeFrame.innerEllipse.ry * 2.08;
      cx = (activeFrame.innerEllipse.cx - 0.5) * canvas.width;
      cy = (activeFrame.innerEllipse.cy - 0.5) * canvas.height;
    }

    // Cover fit
    const scaleX = targetW / state.photoImg.naturalWidth;
    const scaleY = targetH / state.photoImg.naturalHeight;
    state.baseScale = Math.max(scaleX, scaleY);
    state.scale = 1;
    state.offsetX = cx;
    state.offsetY = cy;
    state.rotation = 0;
    state.flipH = false;

    syncSliders();
  }

  function setControlsEnabled(enabled) {
    const controls = [
      btnDownload, btnResetPhoto, zoomRange, btnZoomOut, btnZoomIn,
      rotateRange, btnRotateLeft, btnRotateRight, btnFlipH, btnCenter, btnRemovePhoto
    ];
    controls.forEach(el => {
      if (el) el.disabled = !enabled;
    });
  }

  function syncSliders() {
    const pct = Math.round(state.scale * 100);
    zoomRange.value = clamp(pct, 30, 300);
    zoomValue.textContent = `${pct}%`;

    const deg = Math.round(state.rotation);
    rotateRange.value = clamp(deg, -180, 180);
    rotateValue.textContent = `${deg}°`;
  }

  // =========================================================================
  // 5. CANVAS RENDERING (LIVE & HIGH-RES EXPORT)
  // =========================================================================
  function getCssFilter(filterName) {
    switch (filterName) {
      case 'bright': return 'brightness(1.12) contrast(1.04)';
      case 'warm': return 'sepia(0.18) saturate(1.18) brightness(1.05)';
      case 'vivid': return 'contrast(1.14) saturate(1.22)';
      case 'bw': return 'grayscale(1) contrast(1.1)';
      default: return 'none';
    }
  }

  function drawBackground(targetCtx, w, h) {
    if (state.bgStyle === 'transparent') return;

    if (state.bgStyle === 'white') {
      targetCtx.fillStyle = '#ffffff';
      targetCtx.fillRect(0, 0, w, h);
    } else if (state.bgStyle === 'dark') {
      const g = targetCtx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      g.addColorStop(0, '#2a181a');
      g.addColorStop(1, '#0b0506');
      targetCtx.fillStyle = g;
      targetCtx.fillRect(0, 0, w, h);
    } else if (state.bgStyle === 'pine') {
      const g = targetCtx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      g.addColorStop(0, '#1e633c');
      g.addColorStop(1, '#092414');
      targetCtx.fillStyle = g;
      targetCtx.fillRect(0, 0, w, h);
    } else {
      // Christmas burgundy glow
      const g = targetCtx.createRadialGradient(w * 0.5, h * 0.45, w * 0.06, w * 0.5, h * 0.5, w * 0.72);
      g.addColorStop(0, '#8d1922');
      g.addColorStop(0.58, '#4a0c12');
      g.addColorStop(1, '#220407');
      targetCtx.fillStyle = g;
      targetCtx.fillRect(0, 0, w, h);
    }
  }

  function renderToContext(targetCtx, w, h) {
    const scaleFactor = w / canvas.width;
    const activeFrame = state.frames.find(f => f.id === state.activeFrameId);

    targetCtx.clearRect(0, 0, w, h);

    // 1. Background
    drawBackground(targetCtx, w, h);

    // 2. User Photo Layer (underneath Twibbon)
    if (state.photoImg) {
      targetCtx.save();

      if (activeFrame && activeFrame.innerEllipse && state.useInnerMask) {
        const e = activeFrame.innerEllipse;
        targetCtx.beginPath();
        targetCtx.ellipse(e.cx * w, e.cy * h, e.rx * w, e.ry * h, 0, 0, Math.PI * 2);
        targetCtx.clip();
      }

      targetCtx.translate(w / 2 + state.offsetX * scaleFactor, h / 2 + state.offsetY * scaleFactor);
      targetCtx.rotate((state.rotation * Math.PI) / 180);
      const totalScale = state.baseScale * state.scale * scaleFactor;
      targetCtx.scale(state.flipH ? -totalScale : totalScale, totalScale);

      targetCtx.filter = getCssFilter(state.filter);
      targetCtx.drawImage(
        state.photoImg,
        -state.photoImg.naturalWidth / 2,
        -state.photoImg.naturalHeight / 2
      );
      targetCtx.restore();
    } else if (activeFrame && activeFrame.innerEllipse) {
      // Soft subtle inner glow placeholder when no photo yet
      targetCtx.save();
      const e = activeFrame.innerEllipse;
      targetCtx.beginPath();
      targetCtx.ellipse(e.cx * w, e.cy * h, e.rx * w, e.ry * h, 0, 0, Math.PI * 2);
      targetCtx.fillStyle = 'rgba(255, 250, 242, 0.08)';
      targetCtx.fill();
      targetCtx.restore();
    }

    // 3. Twibbon Frame Overlay
    if (state.frameImg) {
      targetCtx.drawImage(state.frameImg, 0, 0, w, h);
    }
  }

  function renderCanvas() {
    renderToContext(ctx, canvas.width, canvas.height);
  }

  // =========================================================================
  // 6. DIRECT CANVAS INTERACTION (DRAG, WHEEL ZOOM, PINCH-TO-ZOOM)
  // =========================================================================
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let initialOffsetX = 0;
  let initialOffsetY = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 1;

  function getCanvasScaleRatio() {
    const rect = canvas.getBoundingClientRect();
    return rect.width > 0 ? canvas.width / rect.width : 1;
  }

  // Click empty canvas -> open file picker
  canvasWrapper.addEventListener('click', () => {
    if (!state.photoImg) {
      photoInput.click();
    }
  });

  // Drag & drop image file onto canvas
  ['dragenter', 'dragover'].forEach(evt => {
    canvasWrapper.addEventListener(evt, (e) => {
      e.preventDefault();
      canvasWrapper.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    canvasWrapper.addEventListener(evt, (e) => {
      e.preventDefault();
      canvasWrapper.classList.remove('drag-over');
    });
  });

  canvasWrapper.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handlePhotoFile(file);
  });

  // Mouse pan
  canvasWrapper.addEventListener('mousedown', (e) => {
    if (!state.photoImg) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    initialOffsetX = state.offsetX;
    initialOffsetY = state.offsetY;
    canvasWrapper.classList.add('dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const ratio = getCanvasScaleRatio();
    state.offsetX = initialOffsetX + (e.clientX - dragStartX) * ratio;
    state.offsetY = initialOffsetY + (e.clientY - dragStartY) * ratio;
    renderCanvas();
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    canvasWrapper.classList.remove('dragging');
  });

  // Wheel zoom
  canvasWrapper.addEventListener('wheel', (e) => {
    if (!state.photoImg) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.06 : -0.06;
    state.scale = clamp(state.scale + delta, 0.3, 3.0);
    syncSliders();
    renderCanvas();
  }, { passive: false });

  // Touch pan & pinch-to-zoom
  canvasWrapper.addEventListener('touchstart', (e) => {
    if (!state.photoImg) return;
    if (e.touches.length === 1) {
      isDragging = true;
      dragStartX = e.touches[0].clientX;
      dragStartY = e.touches[0].clientY;
      initialOffsetX = state.offsetX;
      initialOffsetY = state.offsetY;
      canvasWrapper.classList.add('dragging');
    } else if (e.touches.length === 2) {
      isDragging = false;
      pinchStartDist = getTouchDistance(e.touches);
      pinchStartScale = state.scale;
    }
  }, { passive: true });

  canvasWrapper.addEventListener('touchmove', (e) => {
    if (!state.photoImg) return;
    if (e.touches.length === 1 && isDragging) {
      e.preventDefault();
      const ratio = getCanvasScaleRatio();
      state.offsetX = initialOffsetX + (e.touches[0].clientX - dragStartX) * ratio;
      state.offsetY = initialOffsetY + (e.touches[0].clientY - dragStartY) * ratio;
      renderCanvas();
    } else if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      const dist = getTouchDistance(e.touches);
      state.scale = clamp(pinchStartScale * (dist / pinchStartDist), 0.3, 3.0);
      syncSliders();
      renderCanvas();
    }
  }, { passive: false });

  canvasWrapper.addEventListener('touchend', () => {
    isDragging = false;
    pinchStartDist = 0;
    canvasWrapper.classList.remove('dragging');
  });

  function getTouchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  // =========================================================================
  // 7. CONTROL EVENT LISTENERS
  // =========================================================================
  photoInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handlePhotoFile(file);
    photoInput.value = '';
  });

  btnSamplePhoto.addEventListener('click', () => {
    loadPhotoFromSrc('assets/images/panitia.jpg');
  });

  zoomRange.addEventListener('input', () => {
    state.scale = Number(zoomRange.value) / 100;
    zoomValue.textContent = `${zoomRange.value}%`;
    renderCanvas();
  });

  btnZoomOut.addEventListener('click', () => {
    state.scale = clamp(state.scale - 0.1, 0.3, 3.0);
    syncSliders();
    renderCanvas();
  });

  btnZoomIn.addEventListener('click', () => {
    state.scale = clamp(state.scale + 0.1, 0.3, 3.0);
    syncSliders();
    renderCanvas();
  });

  rotateRange.addEventListener('input', () => {
    state.rotation = Number(rotateRange.value);
    rotateValue.textContent = `${state.rotation}°`;
    renderCanvas();
  });

  btnRotateLeft.addEventListener('click', () => {
    state.rotation = normalizeAngle(state.rotation - 90);
    syncSliders();
    renderCanvas();
  });

  btnRotateRight.addEventListener('click', () => {
    state.rotation = normalizeAngle(state.rotation + 90);
    syncSliders();
    renderCanvas();
  });

  btnFlipH.addEventListener('click', () => {
    state.flipH = !state.flipH;
    renderCanvas();
  });

  btnCenter.addEventListener('click', () => {
    const activeFrame = state.frames.find(f => f.id === state.activeFrameId);
    if (activeFrame && activeFrame.innerEllipse && state.useInnerMask) {
      state.offsetX = (activeFrame.innerEllipse.cx - 0.5) * canvas.width;
      state.offsetY = (activeFrame.innerEllipse.cy - 0.5) * canvas.height;
    } else {
      state.offsetX = 0;
      state.offsetY = 0;
    }
    renderCanvas();
  });

  btnResetPhoto.addEventListener('click', () => {
    state.filter = 'none';
    updateActivePill(filterPills, '.pill', 'none', 'filter');
    fitPhotoToCanvas();
    renderCanvas();
  });

  btnRemovePhoto.addEventListener('click', () => {
    state.photoImg = null;
    canvasWrapper.classList.remove('has-photo');
    uploadBtnText.textContent = 'Pilih Foto';
    setControlsEnabled(false);
    renderCanvas();
  });

  filterPills.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.filter = btn.dataset.filter;
    updateActivePill(filterPills, '.pill', state.filter, 'filter');
    renderCanvas();
  });

  bgSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch');
    if (!btn) return;
    state.bgStyle = btn.dataset.bg;
    updateActivePill(bgSwatches, '.swatch', state.bgStyle, 'bg');
    renderCanvas();
  });

  toggleInnerMask.addEventListener('change', () => {
    state.useInnerMask = toggleInnerMask.checked;
    if (state.photoImg) fitPhotoToCanvas();
    renderCanvas();
  });

  function updateActivePill(container, selector, val, dataKey) {
    container.querySelectorAll(selector).forEach(el => {
      el.classList.toggle('active', el.dataset[dataKey] === val);
    });
  }

  // =========================================================================
  // 8. ADD CUSTOM TWIBBON FRAME FLOW
  // =========================================================================
  addTwibbonInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Pilih file gambar PNG transparan untuk bingkai twibbon.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      state.pendingCustomFrameDataUrl = ev.target.result;
      newFramePreview.src = ev.target.result;
      newFrameName.value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      openModal(addFrameModal);
    };
    reader.readAsDataURL(file);
    addTwibbonInput.value = '';
  });

  btnConfirmAddFrame.addEventListener('click', () => {
    if (!state.pendingCustomFrameDataUrl) return;
    const title = newFrameName.value.trim() || `Twibbon Kustom ${state.frames.length}`;
    const newFrame = {
      id: 'custom-' + Date.now(),
      name: title,
      src: state.pendingCustomFrameDataUrl,
      builtIn: false,
      innerEllipse: null
    };
    state.frames.push(newFrame);
    saveCustomFrames();
    state.pendingCustomFrameDataUrl = null;
    closeModal(addFrameModal);
    selectFrame(newFrame.id);
    showToast(`Bingkai "${title}" berhasil ditambahkan!`);
  });

  [closeAddFrameModal, btnCancelAddFrame].forEach(el => {
    el.addEventListener('click', () => {
      state.pendingCustomFrameDataUrl = null;
      closeModal(addFrameModal);
    });
  });

  // =========================================================================
  // 9. HIGH-RES DOWNLOAD & MOBILE SHARE MODAL
  // =========================================================================
  btnDownload.addEventListener('click', () => {
    if (!state.photoImg || !state.frameImg) return;

    // Export at 2x HD resolution (up to 2048px wide)
    const exportScale = Math.min(2, 2048 / Math.max(canvas.width, canvas.height));
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = Math.round(canvas.width * exportScale);
    exportCanvas.height = Math.round(canvas.height * exportScale);
    const exportCtx = exportCanvas.getContext('2d');

    renderToContext(exportCtx, exportCanvas.width, exportCanvas.height);

    const dataUrl = exportCanvas.toDataURL('image/png');
    const cleanName = (userNameInput.value.trim() || 'GBI-Karang-Mulya')
      .replace(/[^a-zA-Z0-9_-]+/g, '-');
    const filename = `Twibbon-Natal-2026-${cleanName}.png`;

    // Trigger instant download
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Also show result preview modal (fallback for iOS/WhatsApp in-app browser & native share)
    resultPreviewImg.src = dataUrl;
    directDownloadLink.href = dataUrl;
    directDownloadLink.download = filename;

    exportCanvas.toBlob((blob) => {
      state.lastExportBlob = blob;
      if (blob && navigator.canShare) {
        const testFile = new File([blob], filename, { type: 'image/png' });
        btnNativeShare.style.display = navigator.canShare({ files: [testFile] }) ? 'inline-flex' : 'none';
      } else {
        btnNativeShare.style.display = 'none';
      }
    }, 'image/png');

    openModal(resultModal);
  });

  btnNativeShare.addEventListener('click', async () => {
    if (!state.lastExportBlob || !navigator.share) return;
    try {
      const file = new File([state.lastExportBlob], 'Twibbon-Natal-GBI-Karang-Mulya.png', { type: 'image/png' });
      await navigator.share({
        title: 'Twibbon Perayaan Natal GBI Karang Mulya 2026',
        text: captionOutput.value,
        files: [file]
      });
    } catch {
      // User cancelled share dialog
    }
  });

  closeResultModal.addEventListener('click', () => closeModal(resultModal));
  [resultModal, addFrameModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  function openModal(el) {
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeModal(el) {
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  // =========================================================================
  // 10. CAPTION GENERATOR & WHATSAPP SHARE
  // =========================================================================
  function getAppShareUrl() {
    const url = window.location.href.split('?')[0];
    if (url.startsWith('file:///')) return 'https://arnoldusdanar.github.io/undangan_natal/';
    return url;
  }

  function updateCaption() {
    const nama = userNameInput.value.trim();
    const activeFrame = state.frames.find(f => f.id === state.activeFrameId);
    const themeLine = activeFrame?.themeLine || '*"Terang di Tengah Kegelapan"* (Yohanes 1:5)';
    const themeTag = activeFrame?.hashtag || '#TerangDiTengahKegelapan';
    const intro = nama
      ? `Shalom! Saya *${nama}* siap menyambut dan merayakan:`
      : `Shalom! Mari kita bersama-sama menyambut dan merayakan:`;

    captionOutput.value =
`🎄✨ *PERAYAAN NATAL GBI KARANG MULYA 2026* ✨🎄

${intro}
🌟 ${themeLine}

🗓️ Selasa, 1 Desember 2026
⏰ Pukul 17.00 WIB
📍 Gedung Gereja GBI Karang Mulya

Yuk pasang fotomu juga pakai Twibbon resmi di sini:
👉 ${getAppShareUrl()}

Kiranya damai dan sukacita Natal senantiasa menyertai keluarga kita semua. Tuhan Yesus memberkati! 🙏🕊️
#Natal2026 #GBIKarangMulya ${themeTag}`;
  }

  // Auto-fill guest name from URL ?to=... if present
  const urlParams = new URLSearchParams(window.location.search);
  const paramName = urlParams.get('to') || urlParams.get('nama');
  if (paramName) {
    userNameInput.value = decodeURIComponent(paramName).replace(/\+/g, ' ').trim();
  }
  updateCaption();
  userNameInput.addEventListener('input', updateCaption);

  btnCopyCaption.addEventListener('click', () => {
    const text = captionOutput.value;
    navigator.clipboard?.writeText(text)
      .then(() => showToast('✅ Caption berhasil disalin! Siap di-paste ke WA / IG / FB.'))
      .catch(() => {
        captionOutput.select();
        document.execCommand('copy');
        showToast('✅ Caption berhasil disalin!');
      });
  });

  btnShareWA.addEventListener('click', () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(captionOutput.value)}`;
    window.open(waUrl, '_blank');
  });

  function showToast(msg) {
    copyToast.textContent = msg;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      copyToast.textContent = '';
    }, 4000);
  }

  // =========================================================================
  // 11. SUBTLE FALLING SNOW BACKGROUND
  // =========================================================================
  const snowCanvas = document.getElementById('snowCanvas');
  if (snowCanvas) {
    const sCtx = snowCanvas.getContext('2d');
    let sw = (snowCanvas.width = window.innerWidth);
    let sh = (snowCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      sw = snowCanvas.width = window.innerWidth;
      sh = snowCanvas.height = window.innerHeight;
    });

    const count = Math.min(sw > 700 ? 40 : 22, 45);
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * sw,
      y: Math.random() * sh,
      r: Math.random() * 2.2 + 0.8,
      vy: Math.random() * 0.9 + 0.35,
      alpha: Math.random() * 0.5 + 0.2
    }));

    let tick = 0;
    function drawSnow() {
      sCtx.clearRect(0, 0, sw, sh);
      tick += 0.008;
      for (const f of flakes) {
        sCtx.beginPath();
        sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        sCtx.fillStyle = `rgba(255, 248, 235, ${f.alpha})`;
        sCtx.fill();
        f.y += f.vy;
        f.x += Math.sin(tick + f.r) * 0.45;
        if (f.y > sh + 4) {
          f.y = -4;
          f.x = Math.random() * sw;
        }
      }
      requestAnimationFrame(drawSnow);
    }
    drawSnow();
  }

  // =========================================================================
  // 12. HELPERS & INIT
  // =========================================================================
  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function normalizeAngle(deg) {
    let a = ((deg + 180) % 360 + 360) % 360 - 180;
    return a === -180 ? 180 : a;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  initFrames();
});
