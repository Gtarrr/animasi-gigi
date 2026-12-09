/**
 * app.js - Controller Utama Aplikasi EduGigi 3D (DentaSphere)
 * Menghubungkan 3D Scene, Audio Controller, dan Database Edukasi ke Antarmuka Pengguna
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inisialisasi 3D Scene
  const scene3d = new Dental3DScene('webgl-canvas-container');

  // 2. State Aplikasi
  let activeTab = 'arch';
  let currentToothType = 'molar'; // 'incisor' | 'canine' | 'premolar' | 'molar'
  let currentSpeechPart = null;
  let timerInterval = null;
  let timerSecondsRemaining = 120; // 2 Menit (120 detik)
  let isTimerRunning = false;
  let currentQuadrant = 0; // 0, 1, 2, 3
  let currentCariesStage = 0; // 0, 1, 2, 3
  let currentTreatmentProc = 'filling'; // 'filling' | 'root_canal' | 'extraction'
  let currentTreatmentStep = 0; // 0..3
  let activeHabitsSet = new Set();
  let selectedSymptomsSet = new Set();
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnsweredCurrent = false;

  // 3. Elemen DOM
  const drawer = document.getElementById('info-drawer');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const ttsSpeakBtn = document.getElementById('tts-speak-btn');
  const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  const voiceToggleBtn = document.getElementById('voice-toggle-btn');

  // HUD Elements
  const hudArchMode = document.getElementById('hud-arch-mode');
  const hudViewToggle = document.getElementById('hud-view-toggle');
  const hudQuickSelect = document.getElementById('hud-quick-select');
  const hudHintText = document.getElementById('hud-hint-text');
  const hudCleanMode = document.getElementById('hud-clean-mode');
  const hudGuideMode = document.getElementById('hud-guide-mode');
  const hudCariesMode = document.getElementById('hud-caries-mode');
  const hudQuizMode = document.getElementById('hud-quiz-mode');
  const hudHabitsMode = document.getElementById('hud-habits-mode');
  const hudSymptomsMode = document.getElementById('hud-symptoms-mode');
  const hudTreatmentMode = document.getElementById('hud-treatment-mode');
  const cleanProgressFill = document.getElementById('clean-progress-fill');
  const cleanScoreText = document.getElementById('clean-score-text');
  const cleanResetBtn = document.getElementById('clean-reset-btn');

  // Landing Arch & Tooth Type Selector Elements
  const toothTypeCards = document.querySelectorAll('.tooth-type-card');
  const miniTypeBtns = document.querySelectorAll('.mini-type-btn');
  const btnBackToArch = document.getElementById('btn-back-to-arch');

  // Caries HUD Elements
  const cariesStepBtns = document.querySelectorAll('.caries-step-btn');
  const cariesBadge = document.getElementById('caries-stage-badge');
  const cariesTitle = document.getElementById('caries-stage-title');
  const cariesSymptom = document.getElementById('caries-stage-symptom');
  const cariesDesc = document.getElementById('caries-stage-desc');
  const cariesAction = document.getElementById('caries-stage-action');

  // Quiz HUD Elements
  const quizProgressText = document.getElementById('quiz-progress-text');
  const quizQuestionText = document.getElementById('quiz-question-text');
  const quizHintText = document.getElementById('quiz-hint-text');
  const quizFeedbackBanner = document.getElementById('quiz-feedback-banner');
  const quizHintBtn = document.getElementById('quiz-hint-btn');
  const quizNextBtn = document.getElementById('quiz-next-btn');

  // Timer Guide Elements
  const timerDisplay = document.getElementById('timer-display');
  const timerStartBtn = document.getElementById('timer-start-btn');
  const timerResetBtn = document.getElementById('timer-reset-btn');
  const guideStepTitle = document.getElementById('guide-step-title');
  const guideStepDesc = document.getElementById('guide-step-desc');
  const quadrantBoxes = document.querySelectorAll('.quadrant-box');

  // Modals
  const mythModal = document.getElementById('myth-modal');
  const mythModalClose = document.getElementById('myth-modal-close');
  const victoryModal = document.getElementById('victory-modal');
  const victoryCloseBtn = document.getElementById('victory-close-btn');

  // View Mode Pills
  const pillFull = document.getElementById('pill-view-full');
  const pillCross = document.getElementById('pill-view-cross');
  const viewTogglePill = document.querySelector('#hud-view-toggle .toggle-pill');
  const viewportContainer = document.getElementById('viewport-container');

  // Quick Select Chips
  const partChips = document.querySelectorAll('.part-chip');

  // ============================================================
  // INTEGRASI SCENE 3D CALLBACK
  // ============================================================

  // Saat salah satu dari 4 jenis gigi di Kerangka Rahang 3D diklik
  scene3d.onToothTypeSelectCallback = (toothType) => {
    selectToothTypeAndOpenAnatomy(toothType);
  };

  // Saat gigi di Kerangka Rahang 3D di-hover, sinkronkan highlight pada kartu kiri bawah
  scene3d.onToothTypeHoverCallback = (toothType) => {
    toothTypeCards.forEach(card => {
      card.classList.toggle('active', card.getAttribute('data-tooth-type') === toothType);
    });
  };

  // Saat bagian anatomi 3D diklik
  scene3d.onPartSelectCallback = (partId) => {
    if (activeTab === 'quiz') {
      handleQuizPartGuess(partId);
    } else {
      openAnatomyDrawer(partId);
    }
  };

  // Saat progres pembersihan plak bertambah
  scene3d.onPlaqueProgressCallback = (percentClean, remaining) => {
    if (cleanProgressFill) cleanProgressFill.style.width = `${percentClean}%`;
    if (cleanScoreText) cleanScoreText.textContent = `${percentClean}% Bersih`;
  };

  // Saat semua plak selesai dibersihkan (100%)
  scene3d.onPlaqueCompleteCallback = () => {
    showVictoryDialog(
      '🎉✨',
      'Gigi Bersih Sempurna!',
      'Luar biasa! Anda telah berhasil membersihkan seluruh lapisan plak kuman. Di kehidupan nyata, lakukan penyikatan teratur 2 kali sehari dan flossing agar senyum Anda tetap sehat dan berkilau!'
    );
  };

  function showVictoryDialog(icon, title, desc) {
    if (!victoryModal) return;
    const iconEl = victoryModal.querySelector('.victory-icon');
    const titleEl = victoryModal.querySelector('.victory-title');
    const descEl = victoryModal.querySelector('.victory-desc');
    if (iconEl) iconEl.textContent = icon;
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;
    openModal(victoryModal, victoryCloseBtn);
  }

  // ============================================================
  // MODAL: BUKA/TUTUP, ANIMASI TUTUP & FOKUS KEYBOARD (dipakai semua modal)
  // ============================================================
  const MODAL_CLOSE_MS = 250; // samakan dengan durasi animasi .closing di style.css
  const FOCUSABLE_SELECTOR = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const modalReturnFocus = new Map(); // modal -> elemen yang difokus sebelum modal dibuka
  const modalCloseTimers = new Map();
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function isModalOpen(modal) {
    return !!modal && modal.style.display === 'flex' && !modal.classList.contains('closing');
  }

  /** Modal paling atas yang sedang terbuka (modal kemenangan tampil di atas Mitos/Fakta) */
  function getTopOpenModal() {
    if (isModalOpen(victoryModal)) return victoryModal;
    if (isModalOpen(mythModal)) return mythModal;
    return null;
  }

  function getFocusableIn(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
      .filter(el => el.getClientRects().length > 0);
  }

  // Selama ada modal terbuka, konten di belakangnya tidak bisa difokus/diklik
  // dan tidak dibacakan pembaca layar
  function updateBackgroundInert() {
    const anyOpen = isModalOpen(victoryModal) || isModalOpen(mythModal);
    document.querySelectorAll('#app-container > .navbar, #viewport-container').forEach(el => {
      el.inert = anyOpen;
    });
  }

  function openModal(modal, initialFocusEl) {
    clearTimeout(modalCloseTimers.get(modal));
    const wasOpen = modal.style.display === 'flex';
    modal.classList.remove('closing');
    if (!wasOpen) {
      const prev = document.activeElement;
      modalReturnFocus.set(modal, (prev && prev !== document.body) ? prev : null);
    }
    modal.style.display = 'flex';
    updateBackgroundInert();
    const target = initialFocusEl || getFocusableIn(modal)[0];
    if (target) target.focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!isModalOpen(modal)) return;
    modal.classList.add('closing');
    updateBackgroundInert();

    const finish = () => {
      modal.classList.remove('closing');
      modal.style.display = 'none';
      updateBackgroundInert();
      // Kembalikan fokus ke modal lain yang masih terbuka, atau ke tombol pembuka modal
      const stillOpen = getTopOpenModal();
      const back = modalReturnFocus.get(modal);
      modalReturnFocus.delete(modal);
      if (stillOpen) {
        const t = getFocusableIn(stillOpen)[0];
        if (t) t.focus({ preventScroll: true });
      } else if (back && back.isConnected && back.getClientRects().length > 0) {
        back.focus({ preventScroll: true });
      }
    };

    if (reducedMotionQuery.matches) {
      finish();
    } else {
      modalCloseTimers.set(modal, setTimeout(finish, MODAL_CLOSE_MS));
    }
  }

  /** Jika isi modal dirender ulang dan fokus "jatuh" ke luar modal, pindahkan ke `el` */
  function keepFocusInModal(modal, el) {
    if (el && isModalOpen(modal) && !modal.contains(document.activeElement)) {
      el.focus({ preventScroll: true });
    }
  }

  // Tombol Tab berputar hanya di dalam modal yang sedang terbuka
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const modal = getTopOpenModal();
    if (!modal) return;
    const items = getFocusableIn(modal);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!modal.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ============================================================
  // PEMILIHAN 4 JENIS UTAMA GIGI MANUSIA (DARI LANDING ARCH / MINI BAR)
  // ============================================================
  function selectToothTypeAndOpenAnatomy(toothType, openOverviewDrawer = true) {
    currentToothType = toothType;
    scene3d.setToothType(toothType);

    // Sinkronkan tombol mini-pills di kiri atas & kartu di Landing HUD
    miniTypeBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-type') === toothType);
    });
    toothTypeCards.forEach(card => {
      card.classList.toggle('active', card.getAttribute('data-tooth-type') === toothType);
    });

    // Jika sedang di Landing Page ('arch'), beralih ke tab 'explore' (Anatomi 3D)
    if (activeTab === 'arch') {
      switchTab('explore');
    } else if (activeTab === 'quiz') {
      // Jika pengguna mengganti jenis gigi saat sedang di tab Kuis 3D, acak ulang 6 soal untuk jenis gigi baru tersebut
      startQuizSession();
      return;
    } else if (activeTab === 'caries') {
      // setToothType() membangun ulang mesh karies & mereset stadium ke 0 di scene.
      // Terapkan kembali stadium yang sedang dipilih agar model 3D tetap sesuai dengan panel UI.
      scene3d.setCariesStage(currentCariesStage);
      return;
    } else if (activeTab === 'clean') {
      // setToothType() menebar ulang seluruh plak, jadi progres di UI juga harus kembali ke 0%.
      resetCleanProgressUI();
      return;
    } else if (activeTab === 'habits') {
      applyHabitsState();
      return;
    } else if (activeTab === 'symptoms') {
      evaluateSymptoms();
      return;
    } else if (activeTab === 'treatment') {
      selectTreatmentStep(currentTreatmentProc, currentTreatmentStep);
      return;
    }

    if (openOverviewDrawer && activeTab === 'explore') {
      openToothTypeOverviewDrawer(toothType);
    }
  }

  function openToothTypeOverviewDrawer(toothType) {
    const tData = DENTAL_DATA.toothTypes[toothType];
    if (!tData) return;

    currentSpeechPart = { speechText: tData.speechText };

    document.getElementById('drawer-badge').textContent = `${tData.badge} • ${tData.count}`;
    document.getElementById('drawer-title').textContent = tData.name;
    document.getElementById('drawer-latin').textContent = `${tData.latinName} (${tData.rootsCount})`;
    document.getElementById('drawer-summary').textContent = tData.summary;

    const detailsList = document.getElementById('drawer-details-list');
    detailsList.innerHTML = '';
    tData.characteristics.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      detailsList.appendChild(li);
    });

    const issuesList = document.getElementById('drawer-issues-list');
    issuesList.innerHTML = `
      <div class="issue-card" style="background: #f0f9ff; border-color: #bae6fd;">
        <strong style="color: #0369a1;">🔍 Fungsi Utama: ${tData.functionTitle}</strong>
        <p style="color: #0c4a6e;">Klik bagian <strong>Email, Dentin, Pulpa, Gusi, Akar,</strong> atau <strong>Tulang Rahang</strong> pada model 3D di tengah untuk melihat struktur jaringan internal gigi ${tData.name} ini.</p>
      </div>
    `;

    const careList = document.getElementById('drawer-care-list');
    careList.innerHTML = '';
    [
      "Gunakan tombol 'Tampilan Utuh' atau 'Penampang Melintang' di kiri atas untuk membedah struktur gigi ini.",
      "Gunakan tombol Seri / Taring / Premolar / Molar di kiri atas untuk membandingkan bentuk mahkota & jumlah akarnya."
    ].forEach(tip => {
      const li = document.createElement('li');
      li.textContent = tip;
      careList.appendChild(li);
    });

    partChips.forEach(c => c.classList.remove('active'));
    // Sorotan bagian dari jenis gigi sebelumnya tidak relevan lagi untuk model yang baru
    scene3d.clearHighlight();
    resetSpeakButton();
    drawer.classList.add('open');

    if (window.dentalAudio && window.dentalAudio.canSpeak()) {
      readCurrentPartSpeech(true);
    }
  }

  // Event Listener Kartu 4 Jenis Gigi di Landing Page
  toothTypeCards.forEach(card => {
    const type = card.getAttribute('data-tooth-type');
    card.addEventListener('mouseenter', () => {
      scene3d.highlightArchToothType(type);
      if (window.dentalAudio) window.dentalAudio.playHover();
    });
    card.addEventListener('mouseleave', () => {
      scene3d.highlightArchToothType(null);
    });
    card.addEventListener('click', () => {
      selectToothTypeAndOpenAnatomy(type, true);
    });
  });

  // Event Listener Mini Bar Pemilih Jenis Gigi di Kiri Atas
  miniTypeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      selectToothTypeAndOpenAnatomy(type, true);
      if (window.dentalAudio) {
        window.dentalAudio.playClick();
        window.dentalAudio.playWhoosh();
      }
    });
  });

  // Tombol Kembali ke Kerangka Rahang 3D
  if (btnBackToArch) {
    btnBackToArch.addEventListener('click', () => {
      switchTab('arch');
    });
  }

  // ============================================================
  // FUNGSI DRAWER INFORMASI ANATOMI
  // ============================================================
  function openAnatomyDrawer(partId) {
    const data = DENTAL_DATA.anatomy[partId];
    if (!data) return;

    currentSpeechPart = data;

    // Isi Konten Drawer
    document.getElementById('drawer-badge').textContent = data.category;
    document.getElementById('drawer-title').textContent = data.name;
    document.getElementById('drawer-latin').textContent = data.latinName;
    document.getElementById('drawer-summary').textContent = data.summary;

    // List Karakteristik & Fungsi
    const detailsList = document.getElementById('drawer-details-list');
    detailsList.innerHTML = '';
    data.details.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      detailsList.appendChild(li);
    });

    // List Masalah Umum
    const issuesList = document.getElementById('drawer-issues-list');
    issuesList.innerHTML = '';
    data.issues.forEach(issue => {
      const card = document.createElement('div');
      card.className = 'issue-card';
      card.innerHTML = `<strong>⚠️ ${issue.name}</strong><p>${issue.desc}</p>`;
      issuesList.appendChild(card);
    });

    // List Tips Perawatan
    const careList = document.getElementById('drawer-care-list');
    careList.innerHTML = '';
    data.careTips.forEach(tip => {
      const li = document.createElement('li');
      li.textContent = tip;
      careList.appendChild(li);
    });

    // Update Chip Aktif
    partChips.forEach(chip => {
      if (chip.getAttribute('data-part') === partId) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });

    // Reset State Tombol Suara
    resetSpeakButton();

    // Tampilkan Drawer
    drawer.classList.add('open');

    // Jika fitur suara aktif, bacakan narasi bagian baru (menggantikan narasi sebelumnya)
    if (window.dentalAudio && window.dentalAudio.canSpeak()) {
      readCurrentPartSpeech(true);
    }
  }

  // playSound = false saat dipanggil dari switchTab(), yang sudah memutar bunyi kliknya sendiri
  function closeAnatomyDrawer(playSound = true) {
    drawer.classList.remove('open');
    if (window.dentalAudio) {
      window.dentalAudio.stopSpeech();
      if (playSound) window.dentalAudio.playClick();
    }
    resetSpeakButton();
    scene3d.clearHighlight();
    partChips.forEach(c => c.classList.remove('active'));
  }

  drawerCloseBtn.addEventListener('click', () => closeAnatomyDrawer(true));

  function resetSpeakButton() {
    if (!ttsSpeakBtn) return;
    ttsSpeakBtn.classList.remove('speaking');
    ttsSpeakBtn.innerHTML = `<span>🔊</span> Dengarkan Penjelasan`;
  }

  // Narasi Suara
  // forceRestart = true  -> dipakai saat membuka bagian baru: hentikan narasi lama & bacakan yang baru
  // forceRestart = false -> dipakai tombol "Dengarkan/Hentikan": berperilaku sebagai toggle
  function readCurrentPartSpeech(forceRestart = false) {
    if (!currentSpeechPart || !window.dentalAudio) return;

    if (!forceRestart && window.dentalAudio.isSpeaking()) {
      window.dentalAudio.stopSpeech();
      resetSpeakButton();
      return;
    }

    // Narasi dinonaktifkan / browser tidak mendukung TTS: jangan ubah tombol ke status "speaking"
    if (!window.dentalAudio.canSpeak()) {
      resetSpeakButton();
      return;
    }

    ttsSpeakBtn.classList.add('speaking');
    ttsSpeakBtn.innerHTML = `<span>⏹️</span> Hentikan Narasi`;

    window.dentalAudio.speak(
      currentSpeechPart.speechText,
      () => {
        ttsSpeakBtn.classList.add('speaking');
      },
      resetSpeakButton
    );
  }

  ttsSpeakBtn.addEventListener('click', () => {
    readCurrentPartSpeech(false);
  });

  // ============================================================
  // QUICK SELECT CHIPS (Bawah Layar)
  // ============================================================
  partChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const partId = chip.getAttribute('data-part');
      scene3d.selectPart(partId);
    });
    chip.addEventListener('mouseenter', () => {
      if (window.dentalAudio) window.dentalAudio.playHover();
    });
  });

  // ============================================================
  // VIEW MODE SWITCHER (Utuh vs Penampang)
  // ============================================================
  pillFull.addEventListener('click', () => {
    pillFull.classList.add('active');
    pillCross.classList.remove('active');
    scene3d.updateViewMode('full');
    if (window.dentalAudio) {
      window.dentalAudio.playClick();
      window.dentalAudio.playWhoosh();
    }
  });

  pillCross.addEventListener('click', () => {
    pillCross.classList.add('active');
    pillFull.classList.remove('active');
    scene3d.updateViewMode('cross_section');
    if (window.dentalAudio) {
      window.dentalAudio.playClick();
      window.dentalAudio.playWhoosh();
    }
  });

  // ============================================================
  // CAMERA CONTROLS BUTTONS (Pojok Kanan Bawah)
  // ============================================================
  document.getElementById('btn-reset-cam').addEventListener('click', () => {
    scene3d.resetCamera();
  });

  const btnAutoRotate = document.getElementById('btn-auto-rotate');
  btnAutoRotate.addEventListener('click', () => {
    scene3d.controls.autoRotate = !scene3d.controls.autoRotate;
    btnAutoRotate.classList.toggle('active', scene3d.controls.autoRotate);
    if (window.dentalAudio) window.dentalAudio.playClick();
  });

  function syncAutoRotateButton() {
    btnAutoRotate.classList.toggle('active', scene3d.controls.autoRotate);
  }

  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    scene3d.zoomBy(0.85);
    if (window.dentalAudio) window.dentalAudio.playClick();
  });

  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    scene3d.zoomBy(1.18);
    if (window.dentalAudio) window.dentalAudio.playClick();
  });

  // ============================================================
  // NAV TABS SWITCHING
  // ============================================================
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      switchTab(targetTab);
    });
    btn.addEventListener('mouseenter', () => {
      if (window.dentalAudio) window.dentalAudio.playHover();
    });
  });

  function setActiveTabButton(tab) {
    tabBtns.forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
  }

  function switchTab(tab) {
    // Hentikan timer jika sedang berjalan dan pengguna pindah dari tab guide
    if (tab !== 'guide' && isTimerRunning) {
      clearInterval(timerInterval);
      isTimerRunning = false;
      if (timerStartBtn) timerStartBtn.innerHTML = `<span>▶️</span> Lanjutkan`;
    }

    if (window.dentalAudio) {
      window.dentalAudio.playClick();
      window.dentalAudio.playWhoosh();
    }

    // Mitos vs Fakta hanya berupa modal di atas mode yang sedang aktif:
    // mode 3D & HUD tidak diubah, sehingga saat modal ditutup pengguna kembali ke tab asalnya.
    if (tab === 'myths') {
      setActiveTabButton('myths');
      openMythModal();
      return;
    }

    activeTab = tab;
    setActiveTabButton(tab);

    // Reset HUDs
    if (hudArchMode) hudArchMode.style.display = 'none';
    if (hudViewToggle) hudViewToggle.style.display = 'none';
    if (hudQuickSelect) hudQuickSelect.style.display = 'none';
    hudCleanMode.style.display = 'none';
    hudGuideMode.style.display = 'none';
    if (hudCariesMode) hudCariesMode.style.display = 'none';
    if (hudQuizMode) hudQuizMode.style.display = 'none';
    if (hudHabitsMode) hudHabitsMode.style.display = 'none';
    if (hudSymptomsMode) hudSymptomsMode.style.display = 'none';
    if (hudTreatmentMode) hudTreatmentMode.style.display = 'none';
    closeAnatomyDrawer(false);

    const syncViewPills = (mode) => {
      pillFull.classList.toggle('active', mode === 'full');
      pillCross.classList.toggle('active', mode === 'cross_section');
    };

    const setHint = (msg) => {
      if (hudHintText) {
        hudHintText.innerHTML = `<span>🖱️</span><span>${msg}</span>`;
      }
    };

    // Tombol Utuh/Penampang tidak relevan di Karies, Plak, Kebiasaan, Keluhan, & Perawatan (diatur otomatis)
    if (viewTogglePill) {
      const hideViewPill = (tab === 'caries' || tab === 'clean' || tab === 'habits' || tab === 'symptoms' || tab === 'treatment');
      viewTogglePill.style.display = hideViewPill ? 'none' : '';
    }

    if (tab === 'arch') {
      scene3d.setAppMode('arch');
      if (hudArchMode) hudArchMode.style.display = 'flex';
      setHint('Putar 360° • Sorot atau klik salah satu dari 4 jenis gigi manusia untuk melihat anatomi detailnya');
    } else if (tab === 'explore') {
      scene3d.setAppMode('explore');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      if (hudQuickSelect) hudQuickSelect.style.display = 'block';
      syncViewPills(scene3d.viewMode);
      setHint('Putar 360° • Zoom • Klik bagian gigi atau ganti jenis gigi (Seri, Taring, Premolar, Molar) di kiri atas');
    } else if (tab === 'caries') {
      scene3d.setAppMode('caries');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      syncViewPills('cross_section');
      if (hudCariesMode) hudCariesMode.style.display = 'flex';
      selectCariesStage(0);
      setHint('Pilih Stadium 0 s/d 3 di panel kiri bawah untuk mengamati penetrasi karies hingga abses akar');
    } else if (tab === 'clean') {
      scene3d.setAppMode('clean');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      syncViewPills('full');
      hudCleanMode.style.display = 'flex';
      resetCleanSimulation();
      setHint('Tahan & geser kursor/jari di permukaan gigi untuk menyikat seluruh noda plak kuman hingga 100%');
    } else if (tab === 'guide') {
      scene3d.setAppMode('guide');
      hudGuideMode.style.display = 'flex';
      setupBrushingGuideStep(currentQuadrant);
      setHint('Simulasi Kerangka Gigi & Lidah 3D • Klik kotak kuadran (KA, KiA, KiB, KB) di panel kiri untuk melihat gerakan sikat tiap kuadran');
    } else if (tab === 'habits') {
      scene3d.setAppMode('habits');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      if (hudHabitsMode) hudHabitsMode.style.display = 'flex';
      applyHabitsState();
      setHint('Ubah kebiasaan sehari-hari di panel kiri untuk melihat dampaknya pada email, plak, dan gusi di model 3D');
    } else if (tab === 'symptoms') {
      scene3d.setAppMode('symptoms');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      if (hudSymptomsMode) hudSymptomsMode.style.display = 'flex';
      evaluateSymptoms();
      setHint('Pilih keluhan yang dirasakan untuk melihat gambaran kondisi gigi 3D (hanya bersifat edukasi)');
    } else if (tab === 'treatment') {
      scene3d.setAppMode('treatment');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      if (hudTreatmentMode) hudTreatmentMode.style.display = 'flex';
      selectTreatmentProcedure(currentTreatmentProc);
      setHint('Pilih prosedur (Tambal Gigi, Saluran Akar, atau Cabut Gigi) lalu ikuti tiap tahapan animasi 3D-nya');
    } else if (tab === 'quiz') {
      scene3d.setAppMode('quiz');
      if (hudViewToggle) hudViewToggle.style.display = 'block';
      syncViewPills('cross_section');
      if (hudQuizMode) hudQuizMode.style.display = 'flex';
      startQuizSession();
      setHint('Baca pertanyaan di kiri bawah lalu klik langsung bagian anatomi gigi 3D yang dimaksud');
    }

    // setAppMode() menyalakan/mematikan auto-rotate; samakan status tombol 🔄
    syncAutoRotateButton();

    // Penanda mode untuk CSS (mis. tata letak panel pada ponsel landscape)
    viewportContainer.dataset.mode = tab;

    // HUD mode baru sudah tampil: ukur ulang area yang tertutup, lalu bingkai ulang model
    // agar seluruh gigi & pin hotspot tidak tertutup panel (desktop maupun ponsel)
    updateSceneSafeInsets();
    scene3d.frameModeView();
  }

  // ============================================================
  // AREA AMAN KANVAS (tidak tertutup HUD)
  // ============================================================
  const HUD_CONTENT_SELECTORS = [
    '#hud-view-toggle .top-left-controls',
    '.hud-hint .hint-pill',
    '#hud-quick-select .quick-parts-list',
    '#hud-quiz-mode',
    '#hud-caries-mode',
    '#hud-clean-mode',
    '#hud-guide-mode',
    '#hud-habits-mode',
    '#hud-symptoms-mode',
    '#hud-treatment-mode',
    '#hud-arch-mode'
  ];

  /**
   * Menghitung berapa piksel di bagian atas & bawah kanvas yang tertutup panel HUD
   * pada kolom tengah layar (tempat model 3D berada), lalu mengirimkannya ke scene.
   * Panel di pinggir kiri/kanan (desktop) tidak dihitung karena tidak menutupi model.
   */
  function updateSceneSafeInsets() {
    const canvasRect = document.getElementById('webgl-canvas-container').getBoundingClientRect();
    const bandLeft = canvasRect.left + canvasRect.width * 0.35;
    const bandRight = canvasRect.left + canvasRect.width * 0.65;
    const canvasMidY = canvasRect.top + canvasRect.height / 2;
    const margin = 12;
    let top = 0;
    let bottom = 0;

    HUD_CONTENT_SELECTORS.forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return; // tersembunyi
      if (r.right < bandLeft || r.left > bandRight) return; // tidak menutupi kolom tengah
      if ((r.top + r.bottom) / 2 < canvasMidY) {
        top = Math.max(top, r.bottom - canvasRect.top + margin);
      } else {
        bottom = Math.max(bottom, canvasRect.bottom - r.top + margin);
      }
    });

    scene3d.setSafeInsets({ top, bottom });
  }

  // Saat ukuran layar berubah: ukur ulang area aman. Bingkai ulang kamera hanya jika lebar
  // atau tinggi berubah signifikan (rotasi layar), bukan karena bilah alamat browser ponsel
  // muncul/hilang saat menggulir, agar kamera tidak melompat ketika pengguna sedang memutar model.
  let lastViewport = { w: window.innerWidth, h: window.innerHeight };
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      updateSceneSafeInsets();
      const w = window.innerWidth, h = window.innerHeight;
      if (w !== lastViewport.w || Math.abs(h - lastViewport.h) > 150) {
        scene3d.frameModeView();
      }
      lastViewport = { w, h };
    }, 200);
  });

  // ============================================================
  // PANEL BAWAH (BOTTOM SHEET) PONSEL: CIUTKAN / BUKA
  // ============================================================
  // Pada ponsel, panel mode tampil di bagian bawah layar. Tombol pegangan di atas panel
  // menciutkannya (hanya bagian .sheet-peek yang tetap tampil) agar model 3D terlihat lebih luas.
  document.querySelectorAll('.mode-hud-card').forEach(card => {
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'sheet-handle';
    handle.setAttribute('aria-expanded', 'true');
    handle.setAttribute('aria-label', 'Ciutkan panel');
    handle.innerHTML = '<span class="sheet-grip" aria-hidden="true"></span>';
    handle.addEventListener('click', () => {
      const collapsed = card.classList.toggle('collapsed');
      handle.setAttribute('aria-expanded', String(!collapsed));
      handle.setAttribute('aria-label', collapsed ? 'Buka panel' : 'Ciutkan panel');
      if (window.dentalAudio) window.dentalAudio.playClick();
      requestAnimationFrame(() => {
        updateSceneSafeInsets();
        scene3d.frameModeView();
      });
    });
    card.prepend(handle);
  });

  // Bingkai awal halaman (mode Rahang) setelah tata letak & font siap
  requestAnimationFrame(() => {
    updateSceneSafeInsets();
    scene3d.frameModeView();
  });

  // ============================================================
  // FITUR SIMULASI BERSIHKAN PLAK
  // ============================================================
  const toolBrushBtn = document.getElementById('tool-brush-btn');
  const toolOrbitBtn = document.getElementById('tool-orbit-btn');

  if (toolBrushBtn && toolOrbitBtn) {
    toolBrushBtn.addEventListener('click', () => {
      toolBrushBtn.classList.add('active');
      toolOrbitBtn.classList.remove('active');
      scene3d.setCleanTool('brush');
      if (window.dentalAudio) window.dentalAudio.playClick();
    });

    toolOrbitBtn.addEventListener('click', () => {
      toolOrbitBtn.classList.add('active');
      toolBrushBtn.classList.remove('active');
      scene3d.setCleanTool('orbit');
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  }

  function resetCleanSimulation() {
    scene3d.setupPlaqueSimulation();
    if (toolBrushBtn && toolOrbitBtn) {
      toolBrushBtn.classList.add('active');
      toolOrbitBtn.classList.remove('active');
      scene3d.setCleanTool('brush');
    }
    resetCleanProgressUI();
  }

  function resetCleanProgressUI() {
    if (cleanProgressFill) cleanProgressFill.style.width = '0%';
    if (cleanScoreText) cleanScoreText.textContent = '0% Bersih';
  }

  cleanResetBtn.addEventListener('click', () => {
    resetCleanSimulation();
    if (window.dentalAudio) window.dentalAudio.playClick();
  });

  function closeVictoryModal() {
    if (!isModalOpen(victoryModal)) return;
    closeModal(victoryModal);
    if (window.dentalAudio) window.dentalAudio.playClick();
  }

  victoryCloseBtn.addEventListener('click', closeVictoryModal);
  const victoryModalClose = document.getElementById('victory-modal-close');
  if (victoryModalClose) victoryModalClose.addEventListener('click', closeVictoryModal);
  // Klik area redup di luar kartu menutup modal (sama seperti modal Mitos/Fakta)
  victoryModal.addEventListener('click', (e) => {
    if (e.target === victoryModal) closeVictoryModal();
  });

  // ============================================================
  // FITUR PANDUAN MENYIKAT 2 MENIT (TIMER & KUADRAN)
  // ============================================================
  function setupBrushingGuideStep(quadrantIndex) {
    currentQuadrant = quadrantIndex;
    const guideData = DENTAL_DATA.brushingGuide[quadrantIndex];
    if (!guideData) return;

    guideStepTitle.textContent = `${guideData.title} (${guideData.angle})`;
    guideStepDesc.textContent = guideData.instruction;

    quadrantBoxes.forEach((box, idx) => {
      box.classList.toggle('active', idx === quadrantIndex);
    });

    // Arahkan kamera secara halus & pindahkan sikat 3D ke kuadran yang aktif
    scene3d.setGuideQuadrant(quadrantIndex);
  }

  function updateTimerUI() {
    const mins = Math.floor(timerSecondsRemaining / 60);
    const secs = timerSecondsRemaining % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function startTimer() {
    if (isTimerRunning) {
      // Pause
      clearInterval(timerInterval);
      isTimerRunning = false;
      timerStartBtn.innerHTML = `<span>▶️</span> Lanjutkan`;
      return;
    }

    // Jika sesi sebelumnya sudah selesai (00:00), mulai sesi baru dari 2 menit & kuadran pertama
    if (timerSecondsRemaining <= 0) {
      timerSecondsRemaining = 120;
      updateTimerUI();
      setupBrushingGuideStep(0);
    }

    isTimerRunning = true;
    timerStartBtn.innerHTML = `<span>⏸️</span> Jeda`;
    if (window.dentalAudio) window.dentalAudio.playClick();

    timerInterval = setInterval(() => {
      if (timerSecondsRemaining > 0) {
        timerSecondsRemaining--;
        updateTimerUI();

        // Ganti kuadran tepat saat melewati batas 30 detik. Dicek hanya di batas tersebut
        // agar kuadran yang dipilih manual (klik kotak KA/KiA/KiB/KB) tidak langsung ditimpa.
        const elapsed = 120 - timerSecondsRemaining;
        const newQuadrant = Math.min(3, Math.floor(elapsed / 30));

        if (elapsed % 30 === 0 && elapsed < 120 && newQuadrant !== currentQuadrant) {
          setupBrushingGuideStep(newQuadrant);
          if (window.dentalAudio) window.dentalAudio.playQuadrantBeep();
        }
      } else {
        // Timer Selesai
        clearInterval(timerInterval);
        isTimerRunning = false;
        timerStartBtn.innerHTML = `<span>▶️</span> Mulai Sikat`;
        if (window.dentalAudio) window.dentalAudio.playVictory();
        showVictoryDialog(
          '⏱️✨',
          '2 Menit Menyikat Gigi Selesai!',
          'Selamat! Anda telah menyelesaikan 2 menit menyikat seluruh 4 kuadran gigi dan lidah secara menyeluruh. Lakukan rutin setiap pagi setelah sarapan dan malam sebelum tidur!'
        );
      }
    }, 1000);
  }

  function resetTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    timerSecondsRemaining = 120;
    updateTimerUI();
    setupBrushingGuideStep(0);
    timerStartBtn.innerHTML = `<span>▶️</span> Mulai Sikat`;
    if (window.dentalAudio) window.dentalAudio.playClick();
  }

  timerStartBtn.addEventListener('click', startTimer);
  timerResetBtn.addEventListener('click', resetTimer);

  // Klik manual pada kotak indikator kuadran untuk berpindah sudut pandang
  quadrantBoxes.forEach((box, idx) => {
    box.style.cursor = 'pointer';
    box.addEventListener('click', () => {
      setupBrushingGuideStep(idx);
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  });

  // ============================================================
  // FITUR SIMULASI PERKEMBANGAN KARIES (STADIUM 0 - 3)
  // ============================================================
  function selectCariesStage(stageIdx) {
    const info = DENTAL_DATA.cariesStages[stageIdx];
    if (!info) return;
    currentCariesStage = stageIdx;

    cariesStepBtns.forEach(btn => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-stage')) === stageIdx);
    });

    if (cariesBadge) {
      cariesBadge.textContent = info.badge;
      cariesBadge.setAttribute('data-severity', String(stageIdx));
    }
    if (cariesTitle) cariesTitle.textContent = info.title;
    if (cariesSymptom) cariesSymptom.textContent = `⚠️ Gejala: ${info.symptom}`;
    if (cariesDesc) cariesDesc.textContent = info.desc;
    if (cariesAction) cariesAction.innerHTML = `🛡️ <strong>Solusi Medis:</strong> ${info.action}`;

    scene3d.setCariesStage(stageIdx);

    // Fokuskan kamera sesuai stadium karies (menyesuaikan ukuran layar)
    scene3d.focusCariesStage(stageIdx);
  }

  cariesStepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const stage = Number(btn.getAttribute('data-stage'));
      selectCariesStage(stage);
      if (window.dentalAudio) {
        window.dentalAudio.playClick();
        window.dentalAudio.playWhoosh();
      }
    });
  });

  // ============================================================
  // FITUR KUIS INTERAKTIF ANATOMI 3D (10 SOAL PER JENIS GIGI -> ACAK 6 SOAL)
  // ============================================================
  const QUIZ_QUESTIONS_PER_ROUND = 6;
  let activeQuizSet = [];

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuizSession() {
    const bankByType = DENTAL_DATA.quizQuestionsByToothType || {};
    const pool = bankByType[currentToothType] || bankByType.molar || [];
    activeQuizSet = shuffleArray(pool).slice(0, QUIZ_QUESTIONS_PER_ROUND);
    quizIndex = 0;
    quizScore = 0;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const total = activeQuizSet.length;
    const q = activeQuizSet[quizIndex];
    if (!q) return;

    const toothInfo = DENTAL_DATA.toothTypes[currentToothType];
    const toothShortName = toothInfo ? toothInfo.name.split(' (')[0] : 'Gigi';

    quizAnsweredCurrent = false;
    scene3d.clearHighlight();

    if (quizProgressText) {
      quizProgressText.textContent = `${toothShortName} • Soal ${quizIndex + 1}/${total} • Skor: ${quizScore}`;
    }
    if (quizQuestionText) quizQuestionText.textContent = q.question;
    if (quizHintText) {
      quizHintText.textContent = `💡 Petunjuk: ${q.hint}`;
      quizHintText.style.display = 'none';
    }
    if (quizFeedbackBanner) {
      quizFeedbackBanner.style.display = 'none';
      quizFeedbackBanner.classList.remove('correct', 'wrong');
    }
    if (quizNextBtn) quizNextBtn.style.display = 'none';
    if (quizHintBtn) quizHintBtn.style.display = 'inline-block';
  }

  function handleQuizPartGuess(partId) {
    if (quizAnsweredCurrent) return;
    const total = activeQuizSet.length;
    const q = activeQuizSet[quizIndex];
    if (!q) return;

    const toothInfo = DENTAL_DATA.toothTypes[currentToothType];
    const toothShortName = toothInfo ? toothInfo.name.split(' (')[0] : 'Gigi';
    const partData = DENTAL_DATA.anatomy[partId];
    const partName = partData ? partData.name : partId;

    if (partId === q.targetPart) {
      quizAnsweredCurrent = true;
      quizScore++;
      if (window.dentalAudio) window.dentalAudio.playSparkle();

      if (quizProgressText) {
        quizProgressText.textContent = `${toothShortName} • Soal ${quizIndex + 1}/${total} • Skor: ${quizScore}`;
      }
      if (quizFeedbackBanner) {
        quizFeedbackBanner.classList.remove('wrong'); quizFeedbackBanner.classList.add('correct');
        quizFeedbackBanner.innerHTML = `✅ <strong>Benar! (${partName})</strong> — ${q.explanation}`;
        quizFeedbackBanner.style.display = 'block';
      }
      if (quizHintBtn) quizHintBtn.style.display = 'none';
      if (quizNextBtn) {
        quizNextBtn.style.display = 'inline-flex';
        quizNextBtn.innerHTML = (quizIndex < total - 1) ? `Soal Berikutnya ➡️` : `Lihat Hasil Akhir 🏆`;
      }
    } else {
      if (window.dentalAudio) window.dentalAudio.playError();
      if (quizFeedbackBanner) {
        quizFeedbackBanner.classList.remove('correct'); quizFeedbackBanner.classList.add('wrong');
        quizFeedbackBanner.innerHTML = `❌ Itu adalah <strong>${partName}</strong>. Coba klik bagian lainnya atau gunakan tombol Petunjuk!`;
        quizFeedbackBanner.style.display = 'block';
      }
    }
  }

  if (quizHintBtn) {
    quizHintBtn.addEventListener('click', () => {
      if (quizHintText) quizHintText.style.display = 'block';
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', () => {
      const total = activeQuizSet.length;
      const toothInfo = DENTAL_DATA.toothTypes[currentToothType];
      const toothLabel = toothInfo ? toothInfo.name : 'Anatomi Gigi';
      if (quizIndex < total - 1) {
        quizIndex++;
        renderQuizQuestion();
        scene3d.frameAnatomyView();
        if (window.dentalAudio) window.dentalAudio.playClick();
      } else {
        if (window.dentalAudio) window.dentalAudio.playVictory();
        showVictoryDialog(
          '🏆🦷',
          `Kuis ${toothLabel} Selesai! Skor: ${quizScore} / ${total}`,
          `Anda telah menyelesaikan 6 soal acak dari 10 bank soal untuk ${toothLabel}. Coba ulangi kuis untuk mendapatkan kombinasi soal baru atau pilih jenis gigi lain (Seri, Taring, Premolar, Molar) di kiri atas!`
        );
        startQuizSession();
      }
    });
  }

  // ============================================================
  // FITUR SIMULASI KEBIASAAN KESEHATAN GIGI
  // ============================================================
  const habitsListContainer = document.getElementById('habits-list-container');
  const habitsScoreText = document.getElementById('habits-score-text');
  const habitsScoreFill = document.getElementById('habits-score-fill');
  const habitsRiskBadge = document.getElementById('habits-risk-badge');
  const habitsSummaryBox = document.getElementById('habits-summary-box');
  const habitPresetHealthy = document.getElementById('habit-preset-healthy');
  const habitPresetRisky = document.getElementById('habit-preset-risky');

  function initHabitsMode() {
    const cfg = DENTAL_DATA.habitsConfig;
    if (!cfg || !habitsListContainer) return;

    cfg.habits.forEach(h => {
      if (h.defaultActive) activeHabitsSet.add(h.id);
    });
    renderHabitsChecklist();
  }

  function renderHabitsChecklist() {
    const cfg = DENTAL_DATA.habitsConfig;
    if (!cfg || !habitsListContainer) return;
    habitsListContainer.innerHTML = '';

    cfg.habits.forEach(h => {
      const isActive = activeHabitsSet.has(h.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `habit-toggle-item ${h.isPositive ? 'positive' : 'negative'} ${isActive ? 'active' : ''}`;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.innerHTML = `
        <span class="item-check-box">${isActive ? '✓' : ''}</span>
        <span class="item-text-wrap">
          <span class="item-title">${h.label}</span>
          <span class="item-sub">${h.desc}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        if (activeHabitsSet.has(h.id)) {
          activeHabitsSet.delete(h.id);
        } else {
          activeHabitsSet.add(h.id);
        }
        renderHabitsChecklist();
        applyHabitsState();
        if (window.dentalAudio) window.dentalAudio.playClick();
      });
      habitsListContainer.appendChild(btn);
    });
  }

  function applyHabitsState() {
    const cfg = DENTAL_DATA.habitsConfig;
    if (!cfg) return;

    let score = 50;
    let plaque = 0.25;
    let wear = 0.0;
    let gumInflam = 0.15;

    cfg.habits.forEach(h => {
      if (!activeHabitsSet.has(h.id)) return;
      score += h.scoreDelta || 0;
      plaque += h.plaqueDelta || 0;
      wear += h.enamelWearDelta || 0;
      gumInflam += h.gumInflamDelta || 0;
    });

    score = Math.max(0, Math.min(100, score));
    plaque = Math.max(0, Math.min(1, plaque));
    wear = Math.max(0, Math.min(1, wear));
    gumInflam = Math.max(0, Math.min(1, gumInflam));

    if (habitsScoreText) habitsScoreText.textContent = `${score} / 100`;
    if (habitsScoreFill) habitsScoreFill.style.width = `${score}%`;

    if (habitsRiskBadge) {
      if (score >= 80) {
        habitsRiskBadge.textContent = 'Risiko Rendah (Sehat)';
        habitsRiskBadge.setAttribute('data-severity', '0');
      } else if (score >= 50) {
        habitsRiskBadge.textContent = 'Risiko Sedang';
        habitsRiskBadge.setAttribute('data-severity', '1');
      } else {
        habitsRiskBadge.textContent = 'Risiko Tinggi';
        habitsRiskBadge.setAttribute('data-severity', '3');
      }
    }

    if (habitsSummaryBox) {
      if (score >= 80) {
        habitsSummaryBox.textContent = '✨ Pola kebiasaan sangat baik! Email tetap kuat terlindungi fluoride, plak minimal, dan gusi sehat merah muda.';
      } else if (score >= 50) {
        habitsSummaryBox.textContent = '⚠️ Kondisi cukup rentan: penumpukan plak mulai terjadi. Kurangi konsumsi manis/asam dan lengkapi dengan flossing malam hari.';
      } else {
        habitsSummaryBox.textContent = '🚨 Risiko tinggi karies & radang gusi! Lapisan plak menebal, email kusam/terkikis, dan gusi meradang kemerahan.';
      }
    }

    scene3d.setHabitsVisual({ score, plaqueLevel: plaque, enamelWear: wear, gumInflam });
  }

  if (habitPresetHealthy) {
    habitPresetHealthy.addEventListener('click', () => {
      activeHabitsSet = new Set(['brush_2x', 'flossing', 'dental_checkup']);
      renderHabitsChecklist();
      applyHabitsState();
      if (window.dentalAudio) window.dentalAudio.playSparkle();
    });
  }

  if (habitPresetRisky) {
    habitPresetRisky.addEventListener('click', () => {
      activeHabitsSet = new Set(['sweet_soda', 'hard_brush', 'smoking_ice']);
      renderHabitsChecklist();
      applyHabitsState();
      if (window.dentalAudio) window.dentalAudio.playError();
    });
  }

  initHabitsMode();

  // ============================================================
  // FITUR CEK KELUHAN EDUKATIF
  // ============================================================
  const symptomsChecklistContainer = document.getElementById('symptoms-checklist-container');
  const symptomsResetBtn = document.getElementById('symptoms-reset-btn');
  const symptomResultBadge = document.getElementById('symptom-result-badge');
  const symptomResultTitle = document.getElementById('symptom-result-title');
  const symptomResultSummary = document.getElementById('symptom-result-summary');
  const symptomResultAction = document.getElementById('symptom-result-action');
  const symptomGotoTreatmentBtn = document.getElementById('symptom-goto-treatment-btn');
  let lastSuggestedTreatment = null;

  function renderSymptomsChecklist() {
    const data = DENTAL_DATA.symptomChecker;
    if (!data || !symptomsChecklistContainer) return;
    symptomsChecklistContainer.innerHTML = '';

    data.symptoms.forEach(s => {
      const isChecked = selectedSymptomsSet.has(s.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `symptom-check-item ${isChecked ? 'active' : ''}`;
      btn.setAttribute('aria-pressed', String(isChecked));
      btn.innerHTML = `
        <span class="item-check-box">${isChecked ? '✓' : ''}</span>
        <span class="item-text-wrap">
          <span class="item-title">${s.label}</span>
          <span class="item-sub">${s.category}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        if (selectedSymptomsSet.has(s.id)) {
          selectedSymptomsSet.delete(s.id);
        } else {
          selectedSymptomsSet.add(s.id);
        }
        renderSymptomsChecklist();
        evaluateSymptoms();
        if (window.dentalAudio) window.dentalAudio.playClick();
      });
      symptomsChecklistContainer.appendChild(btn);
    });
  }

  function evaluateSymptoms() {
    const conds = DENTAL_DATA.symptomChecker && DENTAL_DATA.symptomChecker.conditions;
    if (!conds) return;

    let key = 'healthy';
    if (selectedSymptomsSet.has('severe_loose')) {
      key = 'extraction_indicated';
    } else if (selectedSymptomsSet.has('throbbing_night') || selectedSymptomsSet.has('swelling_pus')) {
      key = 'pulpitis_abscess';
    } else if (selectedSymptomsSet.has('sensitive_cold') || selectedSymptomsSet.has('pain_chew')) {
      key = 'dentin_caries';
    } else if (selectedSymptomsSet.has('gum_bleed')) {
      key = 'gingivitis';
    } else if (selectedSymptomsSet.has('spot_dark')) {
      key = 'enamel_caries';
    }

    const profile = conds[key];
    if (!profile) return;

    if (symptomResultBadge) {
      symptomResultBadge.textContent = profile.badge;
      symptomResultBadge.setAttribute('data-severity', String(profile.severity));
    }
    if (symptomResultTitle) symptomResultTitle.textContent = profile.title;
    if (symptomResultSummary) symptomResultSummary.textContent = profile.summary;
    if (symptomResultAction) symptomResultAction.innerHTML = `🛡️ <strong>Saran Medis:</strong> ${profile.recommendation}`;

    lastSuggestedTreatment = profile.suggestedTreatment;
    if (symptomGotoTreatmentBtn) {
      if (lastSuggestedTreatment && DENTAL_DATA.treatmentJourneys[lastSuggestedTreatment]) {
        const procName = DENTAL_DATA.treatmentJourneys[lastSuggestedTreatment].name;
        symptomGotoTreatmentBtn.style.display = 'inline-flex';
        symptomGotoTreatmentBtn.textContent = `Lihat Perjalanan: ${procName} ➡️`;
      } else {
        symptomGotoTreatmentBtn.style.display = 'none';
      }
    }

    if (activeTab === 'symptoms') {
      scene3d.setSymptomVisual(profile);
    }
  }

  if (symptomsResetBtn) {
    symptomsResetBtn.addEventListener('click', () => {
      selectedSymptomsSet.clear();
      renderSymptomsChecklist();
      evaluateSymptoms();
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  }

  if (symptomGotoTreatmentBtn) {
    symptomGotoTreatmentBtn.addEventListener('click', () => {
      if (lastSuggestedTreatment) {
        currentTreatmentProc = lastSuggestedTreatment;
        currentTreatmentStep = 0;
      }
      switchTab('treatment');
    });
  }

  renderSymptomsChecklist();

  // ============================================================
  // FITUR PERJALANAN PERAWATAN 3D (TAMBAL, SALURAN AKAR, CABUT)
  // ============================================================
  const treatmentProcBtns = document.querySelectorAll('.proc-btn');
  const treatmentStepPills = document.querySelectorAll('#treatment-step-pills .caries-step-btn');
  const treatmentBadge = document.getElementById('treatment-badge');
  const treatmentIndication = document.getElementById('treatment-indication');
  const treatmentStepTitle = document.getElementById('treatment-step-title');
  const treatmentStepDesc = document.getElementById('treatment-step-desc');
  const treatmentStepNote = document.getElementById('treatment-step-note');
  const treatmentPrevBtn = document.getElementById('treatment-prev-btn');
  const treatmentNextBtn = document.getElementById('treatment-next-btn');

  function selectTreatmentProcedure(procId) {
    if (!DENTAL_DATA.treatmentJourneys[procId]) procId = 'filling';
    currentTreatmentProc = procId;
    currentTreatmentStep = 0;

    treatmentProcBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-proc') === procId);
    });

    selectTreatmentStep(procId, 0);
  }

  function selectTreatmentStep(procId, stepIdx) {
    const proc = DENTAL_DATA.treatmentJourneys[procId];
    if (!proc) return;
    const step = proc.steps[stepIdx] || proc.steps[0];
    currentTreatmentStep = stepIdx;

    treatmentStepPills.forEach(btn => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-step')) === stepIdx);
    });

    if (treatmentBadge) {
      treatmentBadge.textContent = proc.badge;
      treatmentBadge.setAttribute('data-severity', procId === 'extraction' ? '3' : (procId === 'root_canal' ? '2' : '1'));
    }
    if (treatmentIndication) {
      treatmentIndication.innerHTML = `<strong>${proc.name}:</strong> ${proc.indication}`;
    }
    if (treatmentStepTitle) treatmentStepTitle.textContent = step.title;
    if (treatmentStepDesc) treatmentStepDesc.textContent = step.desc;
    if (treatmentStepNote) treatmentStepNote.innerHTML = `🔎 <strong>Catatan Visual:</strong> ${step.note}`;

    if (treatmentPrevBtn) treatmentPrevBtn.disabled = (stepIdx === 0);
    if (treatmentNextBtn) {
      treatmentNextBtn.textContent = (stepIdx < proc.steps.length - 1) ? 'Tahap Berikutnya ➡️' : 'Ulangi dari Tahap 1 🔄';
    }

    scene3d.setTreatmentStep(procId, stepIdx);
  }

  treatmentProcBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectTreatmentProcedure(btn.getAttribute('data-proc'));
      if (window.dentalAudio) {
        window.dentalAudio.playClick();
        window.dentalAudio.playWhoosh();
      }
    });
  });

  treatmentStepPills.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-step'));
      selectTreatmentStep(currentTreatmentProc, idx);
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  });

  if (treatmentPrevBtn) {
    treatmentPrevBtn.addEventListener('click', () => {
      if (currentTreatmentStep > 0) {
        selectTreatmentStep(currentTreatmentProc, currentTreatmentStep - 1);
        if (window.dentalAudio) window.dentalAudio.playClick();
      }
    });
  }

  if (treatmentNextBtn) {
    treatmentNextBtn.addEventListener('click', () => {
      const proc = DENTAL_DATA.treatmentJourneys[currentTreatmentProc];
      const total = proc ? proc.steps.length : 4;
      const nextIdx = (currentTreatmentStep + 1) % total;
      selectTreatmentStep(currentTreatmentProc, nextIdx);
      if (window.dentalAudio) {
        if (nextIdx === total - 1) {
          window.dentalAudio.playSparkle();
        } else {
          window.dentalAudio.playClick();
        }
      }
    });
  }

  // ============================================================
  // MODAL KUIS MITOS VS FAKTA & DAFTAR EDUKASI
  // ============================================================
  const mythTabQuiz = document.getElementById('myth-tab-quiz');
  const mythTabList = document.getElementById('myth-tab-list');
  const mythQuizContainer = document.getElementById('myth-quiz-container');
  const mythsListContainer = document.getElementById('myths-list-container');

  let mythQuizSet = [];
  let mythQuizIdx = 0;
  let mythQuizScore = 0;
  let mythQuizAnswered = false;

  function switchMythModalMode(mode) {
    const isQuiz = (mode === 'quiz');
    if (mythTabQuiz) mythTabQuiz.classList.toggle('active', isQuiz);
    if (mythTabList) mythTabList.classList.toggle('active', !isQuiz);
    if (mythQuizContainer) mythQuizContainer.style.display = isQuiz ? 'flex' : 'none';
    if (mythsListContainer) mythsListContainer.style.display = isQuiz ? 'none' : 'flex';
  }

  function startMythQuiz() {
    mythQuizSet = shuffleArray(DENTAL_DATA.mythsAndFacts);
    mythQuizIdx = 0;
    mythQuizScore = 0;
    mythQuizAnswered = false;
    renderMythQuizQuestion();
  }

  function renderMythQuizQuestion() {
    if (!mythQuizContainer) return;
    if (mythQuizIdx >= mythQuizSet.length) {
      if (window.dentalAudio) window.dentalAudio.playVictory();
      mythQuizContainer.innerHTML = `
        <div class="myth-quiz-card" style="text-align: center; align-items: center;">
          <div style="font-size: 2.6rem;">🏆💡</div>
          <h3 style="font-size: 1.25rem; color: #0f172a;">Kuis Mitos atau Fakta Selesai!</h3>
          <p style="font-size: 0.95rem; color: #475569;">
            Skor Akhir Anda: <strong>${mythQuizScore} / ${mythQuizSet.length}</strong> jawaban benar.
          </p>
          <button type="button" class="action-btn btn-primary" id="myth-quiz-restart-btn" style="max-width: 220px;">
            🔄 Ulangi Kuis
          </button>
        </div>
      `;
      const restartBtn = document.getElementById('myth-quiz-restart-btn');
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          startMythQuiz();
          if (window.dentalAudio) window.dentalAudio.playClick();
        });
      }
      keepFocusInModal(mythModal, restartBtn);
      return;
    }

    const item = mythQuizSet[mythQuizIdx];
    mythQuizAnswered = false;
    mythQuizContainer.innerHTML = `
      <div class="myth-quiz-card">
        <div class="myth-quiz-top">
          <span>Pernyataan ${mythQuizIdx + 1} / ${mythQuizSet.length}</span>
          <span>Skor: ${mythQuizScore}</span>
        </div>
        <div class="myth-quiz-statement">"${item.myth}"</div>
        <div class="myth-quiz-actions">
          <button type="button" class="myth-choice-btn" id="btn-choose-myth">❌ Ini Mitos</button>
          <button type="button" class="myth-choice-btn" id="btn-choose-fact">✅ Ini Fakta</button>
        </div>
        <div class="myth-quiz-feedback" id="myth-quiz-feedback"></div>
        <button type="button" class="action-btn btn-primary" id="myth-quiz-next-btn" style="display: none; align-self: flex-end; max-width: 220px;">
          ${mythQuizIdx < mythQuizSet.length - 1 ? 'Pernyataan Berikutnya ➡️' : 'Lihat Skor Akhir 🏆'}
        </button>
      </div>
    `;

    const btnMyth = document.getElementById('btn-choose-myth');
    const btnFact = document.getElementById('btn-choose-fact');
    const feedbackEl = document.getElementById('myth-quiz-feedback');
    const nextBtn = document.getElementById('myth-quiz-next-btn');

    const handleChoice = (guessedIsMyth) => {
      if (mythQuizAnswered) return;
      mythQuizAnswered = true;
      const isCorrect = (guessedIsMyth === item.isMyth);
      if (isCorrect) {
        mythQuizScore++;
        if (window.dentalAudio) window.dentalAudio.playSparkle();
      } else {
        if (window.dentalAudio) window.dentalAudio.playError();
      }

      btnMyth.disabled = true;
      btnFact.disabled = true;
      if (guessedIsMyth) {
        btnMyth.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
      } else {
        btnFact.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
      }

      if (feedbackEl) {
        feedbackEl.className = `myth-quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`;
        feedbackEl.innerHTML = `
          <strong>${isCorrect ? '✅ Jawaban Tepat!' : '❌ Kurang Tepat!'}</strong><br>
          ${item.fact}<br>
          <span style="display:inline-block; margin-top:4px;">💡 ${item.explanation}</span>
        `;
      }
      if (nextBtn) {
        nextBtn.style.display = 'inline-flex';
        // Tombol pilihan baru saja dinonaktifkan: lanjutkan fokus ke tombol berikutnya
        nextBtn.focus({ preventScroll: true });
      }
    };

    if (btnMyth) btnMyth.addEventListener('click', () => handleChoice(true));
    if (btnFact) btnFact.addEventListener('click', () => handleChoice(false));
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        mythQuizIdx++;
        renderMythQuizQuestion();
        if (window.dentalAudio) window.dentalAudio.playClick();
      });
    }
    keepFocusInModal(mythModal, btnMyth);
  }

  function renderMythsList() {
    if (!mythsListContainer) return;
    mythsListContainer.innerHTML = '';

    DENTAL_DATA.mythsAndFacts.forEach(item => {
      const card = document.createElement('div');
      card.className = 'myth-card';
      card.innerHTML = `
        <div class="myth-header">
          <span class="myth-tag ${item.isMyth ? '' : 'is-fact'}">${item.isMyth ? 'Mitos' : 'Fakta'}</span>
          <div class="myth-question">"${item.myth}"</div>
        </div>
        <div class="fact-response">
          <strong>${item.fact}</strong>
        </div>
        <div class="fact-explanation">
          💡 ${item.explanation}
        </div>
      `;
      mythsListContainer.appendChild(card);
    });
  }

  if (mythTabQuiz) {
    mythTabQuiz.addEventListener('click', () => {
      switchMythModalMode('quiz');
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  }

  if (mythTabList) {
    mythTabList.addEventListener('click', () => {
      switchMythModalMode('list');
      if (window.dentalAudio) window.dentalAudio.playClick();
    });
  }

  function openMythModal() {
    renderMythsList();
    startMythQuiz();
    switchMythModalMode('quiz');
    openModal(mythModal, mythTabQuiz);
  }

  function closeMythModal() {
    if (!isModalOpen(mythModal)) return;
    closeModal(mythModal);
    if (window.dentalAudio) window.dentalAudio.playClick();
    // Kembali ke tab asal (mode 3D tidak pernah diubah saat modal dibuka)
    setActiveTabButton(activeTab);
  }

  mythModalClose.addEventListener('click', closeMythModal);
  mythModal.addEventListener('click', (e) => {
    if (e.target === mythModal) closeMythModal();
  });

  // Tombol Esc menutup modal yang sedang terbuka (modal kemenangan didahulukan karena tampil
  // di atas), atau panel detail anatomi jika tidak ada modal
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const topModal = getTopOpenModal();
    if (topModal === victoryModal) {
      closeVictoryModal();
    } else if (topModal === mythModal) {
      closeMythModal();
    } else if (drawer.classList.contains('open')) {
      closeAnatomyDrawer(true);
    }
  });

  // Logo navbar: muat ulang halaman, bisa juga dengan keyboard (Enter / Spasi)
  const brandEl = document.querySelector('.navbar .brand');
  if (brandEl) {
    brandEl.addEventListener('click', () => location.reload());
    brandEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        location.reload();
      }
    });
  }

  // ============================================================
  // TOGGLE AUDIO & SUARA (Navbar)
  // ============================================================
  sfxToggleBtn.addEventListener('click', () => {
    const isEnabled = window.dentalAudio.toggleSfx();
    sfxToggleBtn.classList.toggle('active', isEnabled);
    sfxToggleBtn.innerHTML = isEnabled ? `<span>🔊</span>` : `<span>🔇</span>`;
    if (isEnabled) window.dentalAudio.playClick();
  });

  voiceToggleBtn.addEventListener('click', () => {
    const isEnabled = window.dentalAudio.toggleVoice();
    voiceToggleBtn.classList.toggle('active', isEnabled);
    voiceToggleBtn.innerHTML = isEnabled ? `<span>🗣️</span>` : `<span>🤫</span>`;
    if (!isEnabled) resetSpeakButton();
    if (window.dentalAudio) window.dentalAudio.playClick();
  });

  // Set default view ke Penampang Melintang & aktifkan indikator auto-rotate di mode awal Landing Arch
  pillCross.classList.add('active');
  pillFull.classList.remove('active');
  btnAutoRotate.classList.add('active');
});

