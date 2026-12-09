/**
 * scene3d.js - Engine 3D Interaktif Berbasis Three.js
 * 1) Mode Landing (Kerangka Rahang & Susunan Gigi Utuh 3D - 32 Gigi Dewasa dengan Highlight 4 Jenis Gigi)
 * 2) Mode Anatomi Spesifik untuk 4 Jenis Utama Gigi Manusia (Seri/Incisor, Taring/Canine, Premolar, Molar)
 *    lengkap dengan Tampilan Utuh 360° & Penampang Melintang (Email, Dentin, Pulpa, Saluran Akar, Gusi, Tulang Rahang)
 * 3) Mode Simulasi Karies (Stadium 0-3), Simulasi Sikat Plak, Panduan 2 Menit (Sikat 3D 45°), & Kuis 3D.
 */

class Dental3DScene {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    // Group Model Utama
    this.archGroup = new THREE.Group();       // Kerangka Rahang Full 32 Gigi (Landing Page)
    this.toothGroup = new THREE.Group();      // Model Anatomi Gigi Tunggal
    this.anatomyModelGroup = new THREE.Group(); // Sub-group mesh anatomi yang dibangun ulang per jenis gigi
    this.plaqueGroup = new THREE.Group();
    this.cariesGroup = new THREE.Group();
    this.habitsGroup = new THREE.Group();
    this.treatmentGroup = new THREE.Group();
    this.guideBrushGroup = new THREE.Group();
    this.particlesGroup = new THREE.Group();

    // State Jenis Gigi & Mode
    this.currentToothType = 'molar';          // 'incisor' | 'canine' | 'premolar' | 'molar'
    this.highlightedArchType = null;          // Jenis gigi yang sedang di-highlight di rahang 3D
    this.viewMode = 'cross_section';          // 'full' | 'cross_section'
    this.appMode = 'arch';                    // 'arch' | 'explore' | 'caries' | 'clean' | 'guide' | 'habits' | 'symptoms' | 'treatment' | 'quiz'
    this.cleanTool = 'brush';                 // 'brush' | 'orbit'
    this.cariesStage = 0;                     // 0 | 1 | 2 | 3
    this.activeQuadrant = 0;                  // 0..3
    this.treatmentProcedure = 'filling';      // 'filling' | 'root_canal' | 'extraction'
    this.treatmentStep = 0;                   // 0..3
    this.extractionLift = 0;                  // animasi pengangkatan gigi 0..2.3
    this.extractionTargetLift = 0;
    this.selectedPartId = null;
    this.hoveredPartId = null;

    // Camera Animation State
    this.isCameraAnimating = false;
    this.cameraStartPos = new THREE.Vector3();
    this.controlsStartTarget = new THREE.Vector3();
    this.cameraTargetPos = new THREE.Vector3(0, 1.3, 7.6);
    this.controlsTargetPos = new THREE.Vector3(0, 0, 0);
    this.cameraAnimProgress = 1.0;

    // Meshes & Hotspots
    this.interactiveMeshes = [];
    this.archToothMeshes = [];
    this.hotspots = [];
    this.archHotspots = [];
    this.highlightedMaterials = new Map(); // material -> { hex, intensity } asli sebelum disorot
    this.safeInsets = { top: 0, bottom: 0 }; // px kanvas yang tertutup HUD (diatur app.js)

    // Data Plak
    this.plaques = [];
    this.initialPlaqueCount = 0;
    this.isBrushing = false;

    // Callbacks
    this.onPartSelectCallback = null;
    this.onToothTypeSelectCallback = null;
    this.onToothTypeHoverCallback = null;
    this.onPlaqueProgressCallback = null;
    this.onPlaqueCompleteCallback = null;

    this.init();
  }

  init() {
    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = null;

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
    this.camera.position.copy(this.cameraTargetPos);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 4. OrbitControls Bebas 360 Derajat
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 15.0;
    this.controls.minPolarAngle = 0.05;
    this.controls.maxPolarAngle = Math.PI - 0.05;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.65;

    this.controls.addEventListener('start', () => {
      this.isCameraAnimating = false;
    });

    // 5. Pencahayaan Studio Multi-Point
    this.setupLighting();

    // 6. Buat Material Bersama
    this.initSharedMaterials();

    // 7. Bangun Kerangka Rahang Gigi Utuh 3D (32 Gigi untuk Landing Page & Panduan 2 Menit)
    this.buildFullDentalArch();
    this.scene.add(this.archGroup);

    // 8. Bangun Model Anatomi Gigi Tunggal + Sub-grup
    this.toothGroup.add(this.anatomyModelGroup);
    this.toothGroup.add(this.plaqueGroup);
    this.toothGroup.add(this.cariesGroup);
    this.toothGroup.add(this.habitsGroup);
    this.toothGroup.add(this.treatmentGroup);
    this.scene.add(this.toothGroup);
    this.scene.add(this.guideBrushGroup);
    this.scene.add(this.particlesGroup);

    this.buildFullDentalAnatomy(this.currentToothType);
    this.setupPlaqueSimulation();
    this.buildCariesMeshes();
    this.buildHabitsMeshes();
    this.buildTreatmentMeshes();
    this.buildGuideToothbrush3D();

    // 9. Setup Hotspots Pin 3D (Anatomi & 4 Jenis Gigi Rahang)
    this.setupHotspots();
    this.setupArchHotspots();

    // 10. Set Default ke Mode Landing Arch
    this.setAppMode('arch');

    // 11. Event Listeners
    this.setupEvents();

    // 12. Start Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.82);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.001;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcbe5f7, 0.78);
    fillLight.position.set(-6, 2, 4);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(0, 5, -7);
    this.scene.add(rimLight);

    const bottomLight = new THREE.DirectionalLight(0xffeedd, 0.45);
    bottomLight.position.set(0, -6, 2);
    this.scene.add(bottomLight);

    this.interiorLight = new THREE.PointLight(0xff5252, 0.9, 4);
    this.interiorLight.position.set(0, 0.3, 0.2);
    this.scene.add(this.interiorLight);
  }

  initSharedMaterials() {
    this.matEnamelFull = new THREE.MeshPhysicalMaterial({
      color: 0xf3f8fb,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
      // transmission sengaja tidak dipakai: di Three.js r128 nilai > 0 memicu render pass
      // tambahan setiap frame (berat di perangkat low-end) dengan efek visual yang nyaris tak terlihat.
      ior: 1.58,
      reflectivity: 0.85
    });

    this.matEnamelCut = new THREE.MeshPhysicalMaterial({
      color: 0xf5fafc,
      roughness: 0.18,
      clearcoat: 0.85,
      side: THREE.DoubleSide
    });

    this.matDentin = new THREE.MeshStandardMaterial({
      color: 0xf3e6b2,
      roughness: 0.52,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    this.matPulp = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.35,
      metalness: 0.05,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide
    });

    this.matNerve = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    this.matRoot = new THREE.MeshStandardMaterial({
      color: 0xecd7bc,
      roughness: 0.58,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    this.matGum = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.45,
      metalness: 0.04,
      side: THREE.DoubleSide
    });

    this.matBone = new THREE.MeshStandardMaterial({
      color: 0xe2dcd4,
      roughness: 0.72,
      metalness: 0.0,
      side: THREE.DoubleSide
    });

    // Warna aksen untuk 4 jenis utama gigi pada kerangka rahang 3D
    this.typeAccentColors = {
      incisor: 0x38bdf8,  // Cyan Biru
      canine: 0xf43f5e,   // Coral Merah
      premolar: 0xa855f7, // Ungu
      molar: 0x10b981     // Hijau Emerald
    };
  }

  /**
   * ============================================================================
   * 1. MEMBANGUN KERANGKA FULL GIGI 3D (LANDING PAGE - 32 GIGI & RAHANG ATAS-BAWAH)
   * ============================================================================
   */
  buildFullDentalArch() {
    while (this.archGroup.children.length > 0) {
      this.archGroup.remove(this.archGroup.children[0]);
    }
    this.archToothMeshes = [];

    this.upperJawGroup = new THREE.Group();
    this.lowerJawGroup = new THREE.Group();

    // Buat lengkung gusi & tulang rahang berbentuk tapal kuda (U-shape parabola)
    const archCurvePoints = [];
    const numCurvePts = 28;
    for (let i = 0; i <= numCurvePts; i++) {
      const t = -Math.PI * 0.46 + (i / numCurvePts) * (Math.PI * 0.92);
      const x = Math.sin(t) * 2.15;
      const z = Math.cos(t) * 2.35 - 0.35;
      archCurvePoints.push(new THREE.Vector3(x, 0, z));
    }
    const archCurve = new THREE.CatmullRomCurve3(archCurvePoints);

    const gumArchMat = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      roughness: 0.38,
      clearcoat: 0.45
    });
    const boneArchMat = new THREE.MeshStandardMaterial({
      color: 0xe2dcd4,
      roughness: 0.72
    });

    // Gusi & Tulang Rahang Atas (Maxilla)
    const upperGumGeom = new THREE.TubeGeometry(archCurve, 48, 0.36, 16, false);
    const upperGumMesh = new THREE.Mesh(upperGumGeom, gumArchMat);
    upperGumMesh.position.y = 0.42;
    upperGumMesh.scale.set(1, 0.75, 1);
    this.upperJawGroup.add(upperGumMesh);

    const upperBoneGeom = new THREE.TubeGeometry(archCurve, 48, 0.39, 16, false);
    const upperBoneMesh = new THREE.Mesh(upperBoneGeom, boneArchMat);
    upperBoneMesh.position.y = 0.78;
    upperBoneMesh.scale.set(0.98, 0.9, 0.98);
    this.upperJawGroup.add(upperBoneMesh);

    // Gusi & Tulang Rahang Bawah (Mandibula)
    const lowerGumGeom = new THREE.TubeGeometry(archCurve, 48, 0.36, 16, false);
    const lowerGumMesh = new THREE.Mesh(lowerGumGeom, gumArchMat);
    lowerGumMesh.position.y = -0.42;
    lowerGumMesh.scale.set(0.96, 0.75, 0.96);
    this.lowerJawGroup.add(lowerGumMesh);

    const lowerBoneGeom = new THREE.TubeGeometry(archCurve, 48, 0.41, 16, false);
    const lowerBoneMesh = new THREE.Mesh(lowerBoneGeom, boneArchMat);
    lowerBoneMesh.position.y = -0.82;
    lowerBoneMesh.scale.set(0.95, 1.0, 0.95);
    this.lowerJawGroup.add(lowerBoneMesh);

    // Susunan 8 gigi per kuadran (kiri & kanan, atas & bawah = 32 gigi)
    // Urutan dari depan tengah ke belakang:
    // 0: Central Incisor, 1: Lateral Incisor, 2: Canine, 3: 1st Premolar, 4: 2nd Premolar, 5: 1st Molar, 6: 2nd Molar, 7: 3rd Molar
    const slotDefinitions = [
      { type: 'incisor', angle: 0.11, scale: [0.22, 0.34, 0.15] },
      { type: 'incisor', angle: 0.31, scale: [0.19, 0.31, 0.14] },
      { type: 'canine', angle: 0.51, scale: [0.22, 0.39, 0.20] },
      { type: 'premolar', angle: 0.72, scale: [0.24, 0.30, 0.25] },
      { type: 'premolar', angle: 0.92, scale: [0.25, 0.30, 0.26] },
      { type: 'molar', angle: 1.15, scale: [0.33, 0.30, 0.32] },
      { type: 'molar', angle: 1.38, scale: [0.31, 0.28, 0.30] },
      { type: 'molar', angle: 1.58, scale: [0.28, 0.26, 0.28] }
    ];

    const jaws = [
      { isUpper: true, group: this.upperJawGroup, yPos: 0.15, archScale: 1.0 },
      { isUpper: false, group: this.lowerJawGroup, yPos: -0.15, archScale: 0.95 }
    ];

    jaws.forEach(jaw => {
      [-1, 1].forEach(side => {
        slotDefinitions.forEach((slot) => {
          const theta = side * slot.angle;
          const x = Math.sin(theta) * 2.15 * jaw.archScale;
          const z = (Math.cos(theta) * 2.35 - 0.35) * jaw.archScale;

          const toothMesh = this.createArchToothMesh(slot.type, slot.scale, jaw.isUpper);
          toothMesh.position.set(x, jaw.yPos, z);

          // Arahkan rotasi mahkota mengikuti garis singgung lengkung rahang
          toothMesh.rotation.y = theta;

          toothMesh.userData = {
            isArchTooth: true,
            toothType: slot.type,
            isUpper: jaw.isUpper,
            side: side,
            angle: slot.angle
          };

          jaw.group.add(toothMesh);
          this.archToothMeshes.push(toothMesh);
        });
      });
    });

    // Bangun Model Lidah 3D (Tongue) di dalam lengkung Rahang Bawah untuk Panduan 2 Menit
    const tongueShape = new THREE.Shape();
    tongueShape.moveTo(-1.08, -0.35);
    tongueShape.bezierCurveTo(-1.12, 0.55, -0.78, 1.52, 0, 1.58);
    tongueShape.bezierCurveTo(0.78, 1.52, 1.12, 0.55, 1.08, -0.35);
    tongueShape.bezierCurveTo(0.45, -0.45, -0.45, -0.45, -1.08, -0.35);
    tongueShape.closePath();

    const tongueGeom = new THREE.ExtrudeGeometry(tongueShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.14,
      bevelThickness: 0.14
    });

    // Buat alur garis tengah lidah (median sulcus) & lengkung organik permukaan lidah
    const tPos = tongueGeom.attributes.position;
    const tv = new THREE.Vector3();
    for (let i = 0; i < tPos.count; i++) {
      tv.fromBufferAttribute(tPos, i);
      const groove = Math.exp(-Math.pow(tv.x * 4.5, 2)) * 0.06;
      if (tv.z > 0.1) tv.z -= groove;
      tPos.setXYZ(i, tv.x, tv.y, tv.z);
    }
    tongueGeom.computeVertexNormals();

    const tongueMat = new THREE.MeshPhysicalMaterial({
      color: 0xe15b76,
      roughness: 0.52,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
      emissive: 0x4c0519,
      emissiveIntensity: 0.15
    });

    this.meshTongue = new THREE.Mesh(tongueGeom, tongueMat);
    // Putar agar permukaan ekstrusi menghadap ke atas (+Y) dan ujung lidah menghadap ke depan (+Z)
    this.meshTongue.rotation.x = Math.PI / 2;
    this.meshTongue.position.set(0, -0.18, 0.0);
    this.meshTongue.receiveShadow = true;
    this.meshTongue.castShadow = true;
    this.meshTongue.visible = false; // Tampil saat Mode Panduan 2 Menit (guide)
    this.lowerJawGroup.add(this.meshTongue);

    // Buka sedikit rahang atas & bawah agar struktur setiap gigi terlihat jelas dan dramatis
    this.upperJawGroup.position.y = 0.26;
    this.upperJawGroup.rotation.x = -0.08;
    this.lowerJawGroup.position.y = -0.26;
    this.lowerJawGroup.rotation.x = 0.10;

    this.archGroup.add(this.upperJawGroup);
    this.archGroup.add(this.lowerJawGroup);
  }

  /**
   * Mengatur buka-tutup rahang & visibilitas lidah antara Landing Page ('arch') dan Panduan 2 Menit ('guide')
   */
  setArchJawOpenState(isWideOpen) {
    if (!this.upperJawGroup || !this.lowerJawGroup) return;
    if (isWideOpen) {
      // Buka mulut lebih lebar pada Panduan 2 Menit agar bagian dalam gigi & permukaan lidah terlihat jelas
      this.upperJawGroup.position.y = 0.52;
      this.upperJawGroup.rotation.x = -0.16;
      this.lowerJawGroup.position.y = -0.52;
      this.lowerJawGroup.rotation.x = 0.16;
      if (this.meshTongue) this.meshTongue.visible = true;
    } else {
      this.upperJawGroup.position.y = 0.26;
      this.upperJawGroup.rotation.x = -0.08;
      this.lowerJawGroup.position.y = -0.26;
      this.lowerJawGroup.rotation.x = 0.10;
      if (this.meshTongue) this.meshTongue.visible = false;
    }
  }

  /**
   * Menyorot gigi pada Kuadran yang sedang disikat di Mode Panduan 2 Menit.
   * Kanan/Kiri mengikuti SUDUT PANDANG PASIEN (konvensi kedokteran gigi / FDI).
   * Model rahang menghadap kamera (gigi depan di +Z), sehingga kanan pasien berada di -X.
   * quadrantIndex: 0 = Kanan Atas (-X, Upper), 1 = Kiri Atas (+X, Upper), 2 = Kiri Bawah (+X, Lower), 3 = Kanan Bawah (-X, Lower)
   */
  highlightArchQuadrant(quadrantIndex) {
    const targetUpper = (quadrantIndex === 0 || quadrantIndex === 1);
    const targetSide = (quadrantIndex === 0 || quadrantIndex === 3) ? -1 : 1;

    this.archToothMeshes.forEach(mesh => {
      const isMatch = (mesh.userData.isUpper === targetUpper && mesh.userData.side === targetSide);
      if (isMatch) {
        mesh.material.emissive.setHex(0x38bdf8);
        mesh.material.emissiveIntensity = 0.42;
      } else {
        mesh.material.emissive.setHex(0x000000);
        mesh.material.emissiveIntensity = 0.0;
      }
    });
  }

  createArchToothMesh(type, scaleArr, isUpper) {
    let geom;
    if (type === 'incisor') {
      // Bentuk pipih pahat (chisel-shaped crown)
      geom = new THREE.BoxGeometry(1, 1.35, 0.7, 8, 8, 4);
      const pos = geom.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        // Pipihkan ujung gigitan
        const tipDir = isUpper ? -1 : 1;
        if (v.y * tipDir > 0.2) {
          v.z *= 0.45;
        }
        // Bulatkan sudut
        v.x *= (1 - 0.12 * v.z * v.z);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geom.computeVertexNormals();
    } else if (type === 'canine') {
      // Bentuk mahkota berujung runcing (pointed cusp)
      geom = new THREE.CylinderGeometry(
        isUpper ? 0.48 : 0.12,
        isUpper ? 0.12 : 0.48,
        1.45,
        20,
        12
      );
      const pos = geom.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const bulge = Math.cos((v.y / 1.45) * Math.PI) * 0.22;
        v.x *= (1 + bulge);
        v.z *= (0.9 + bulge);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geom.computeVertexNormals();
    } else if (type === 'premolar') {
      // Bentuk 2 tonjolan puncak (bicuspid)
      geom = new THREE.CylinderGeometry(0.55, 0.46, 1.25, 24, 16);
      const pos = geom.attributes.position;
      const v = new THREE.Vector3();
      const tipDir = isUpper ? -1 : 1;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (v.y * tipDir > 0.2) {
          const cusp = Math.abs(v.z) * 0.42 - Math.exp(-v.z * v.z * 14) * 0.22;
          v.y += tipDir * cusp;
        }
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geom.computeVertexNormals();
    } else {
      // Molar: 4 tonjolan puncak lebar
      geom = new THREE.CylinderGeometry(0.62, 0.52, 1.25, 28, 16);
      const pos = geom.attributes.position;
      const v = new THREE.Vector3();
      const tipDir = isUpper ? -1 : 1;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const theta = Math.atan2(v.z, v.x);
        const sq = 1.0 + 0.12 * Math.cos(4 * theta);
        v.x *= sq;
        v.z *= sq;
        if (v.y * tipDir > 0.2) {
          const cusp = (Math.abs(v.x) + Math.abs(v.z)) * 0.28 - Math.exp(-(v.x * v.x + v.z * v.z) * 8) * 0.2;
          v.y += tipDir * cusp;
        }
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geom.computeVertexNormals();
    }

    const accentHex = this.typeAccentColors[type] || 0x38bdf8;
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f9fc,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.92,
      emissive: accentHex,
      emissiveIntensity: 0.14
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.scale.set(scaleArr[0] * 2.1, scaleArr[1] * 1.6, scaleArr[2] * 2.1);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Menyorot salah satu dari 4 jenis gigi pada Kerangka Rahang 3D
   */
  highlightArchToothType(toothType) {
    this.highlightedArchType = toothType;
    this.archToothMeshes.forEach(mesh => {
      const t = mesh.userData.toothType;
      const accentHex = this.typeAccentColors[t] || 0x38bdf8;
      if (!toothType) {
        mesh.material.emissive.setHex(accentHex);
        mesh.material.emissiveIntensity = 0.14;
      } else if (t === toothType) {
        mesh.material.emissive.setHex(accentHex);
        mesh.material.emissiveIntensity = 0.65;
      } else {
        mesh.material.emissive.setHex(0x000000);
        mesh.material.emissiveIntensity = 0.0;
      }
    });

    this.archHotspots.forEach(h => {
      if (h.element) {
        h.element.classList.toggle('active', h.id === toothType);
      }
    });
  }

  /**
   * Setup Pin Hotspot 3D pada Kerangka Rahang untuk 4 Jenis Utama Gigi
   */
  setupArchHotspots() {
    this.archHotspots = [
      { id: 'incisor', name: '1. Gigi Seri (Incisor)', badge: '8 Gigi • Memotong', pos: new THREE.Vector3(0.25, -0.35, 1.92) },
      { id: 'canine', name: '2. Gigi Taring (Canine)', badge: '4 Gigi • Merobek', pos: new THREE.Vector3(-1.05, -0.35, 1.62) },
      { id: 'premolar', name: '3. Geraham Kecil (Premolar)', badge: '8 Gigi • Meremukkan', pos: new THREE.Vector3(1.55, 0.45, 1.05) },
      { id: 'molar', name: '4. Geraham Besar (Molar)', badge: '12 Gigi • Menggiling', pos: new THREE.Vector3(-2.02, 0.42, -0.15) }
    ];

    const archHotspotContainer = document.getElementById('arch-hotspots-container');
    if (!archHotspotContainer) return;
    archHotspotContainer.innerHTML = '';

    this.archHotspots.forEach(h => {
      const el = document.createElement('button');
      el.className = `hotspot-pin arch-type-pin type-${h.id}`;
      el.id = `arch-hotspot-${h.id}`;
      el.innerHTML = `
        <span class="hotspot-pulse"></span>
        <span class="hotspot-dot"></span>
        <span class="hotspot-label">
          <strong>${h.name}</strong>
          <small>${h.badge}</small>
        </span>
      `;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.onToothTypeSelectCallback) {
          this.onToothTypeSelectCallback(h.id);
        }
      });
      el.addEventListener('mouseenter', () => {
        this.highlightArchToothType(h.id);
        if (this.onToothTypeHoverCallback) this.onToothTypeHoverCallback(h.id);
        if (window.dentalAudio) window.dentalAudio.playHover();
      });
      el.addEventListener('mouseleave', () => {
        this.highlightArchToothType(null);
        if (this.onToothTypeHoverCallback) this.onToothTypeHoverCallback(null);
      });
      archHotspotContainer.appendChild(el);
      h.element = el;
    });
  }

  /**
   * ============================================================================
   * 2. MEMBANGUN ANATOMI GIGI TUNGGAL SESUAI JENIS GIGI YANG DIPILIH
   *    ('incisor' | 'canine' | 'premolar' | 'molar')
   * ============================================================================
   */
  setToothType(toothType) {
    if (!['incisor', 'canine', 'premolar', 'molar'].includes(toothType)) {
      toothType = 'molar';
    }
    this.currentToothType = toothType;
    this.buildFullDentalAnatomy(toothType);
    this.setupPlaqueSimulation();
    this.buildCariesMeshes();
    this.buildHabitsMeshes();
    this.buildTreatmentMeshes();
  }

  /**
   * Melepas semua anak dari sebuah group sekaligus membebaskan memori GPU geometrinya.
   * disposeMaterials hanya boleh true jika material dibuat khusus untuk group tsb
   * (bukan material bersama seperti this.matGum / this.matRoot).
   */
  disposeGroupChildren(group, disposeMaterials = false) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (disposeMaterials && obj.material) {
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose());
        }
      });
    }
  }

  buildFullDentalAnatomy(toothType = 'molar') {
    // Material anatomi dipakai bersama (this.mat*), jadi hanya geometri yang dibuang
    this.disposeGroupChildren(this.anatomyModelGroup, false);

    const isTwoRooted = (toothType === 'molar');

    // Parameter proporsi geometri berdasarkan jenis gigi
    const crownConfig = {
      incisor: { topR: 0.98, botR: 0.72, height: 1.95 },
      canine: { topR: 1.05, botR: 0.78, height: 2.05 },
      premolar: { topR: 1.15, botR: 0.88, height: 1.85 },
      molar: { topR: 1.35, botR: 1.05, height: 1.85 }
    }[toothType];

    // ==========================================
    // A. KOMPONEN TAMPILAN UTUH (FULL 360°)
    // ==========================================
    const crownGeomFull = new THREE.CylinderGeometry(crownConfig.topR, crownConfig.botR, crownConfig.height, 64, 48);
    this.sculptToothCrownByType(crownGeomFull, toothType, false);
    crownGeomFull.computeVertexNormals();

    this.meshCrownFull = new THREE.Mesh(crownGeomFull, this.matEnamelFull);
    this.meshCrownFull.position.y = 0.85;
    this.meshCrownFull.castShadow = true;
    this.meshCrownFull.receiveShadow = true;
    this.meshCrownFull.userData = { partId: 'enamel', name: 'Email Gigi (Enamel)' };

    // Akar Gigi Penuh (1 Akar Tunggal untuk Seri/Taring/Premolar, 2 Cabang Akar untuk Molar)
    this.rootGroupFull = new THREE.Group();
    if (isTwoRooted) {
      const mesialCurveFull = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, 0, 0),
        new THREE.Vector3(-0.46, -0.7, 0.05),
        new THREE.Vector3(-0.48, -1.6, -0.05),
        new THREE.Vector3(-0.42, -2.5, 0)
      ]);
      const distalCurveFull = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.42, 0, 0),
        new THREE.Vector3(0.44, -0.7, -0.05),
        new THREE.Vector3(0.46, -1.5, 0.04),
        new THREE.Vector3(0.40, -2.4, 0)
      ]);
      const geomRootMFull = new THREE.TubeGeometry(mesialCurveFull, 28, 0.44, 16, false);
      const geomRootDFull = new THREE.TubeGeometry(distalCurveFull, 28, 0.42, 16, false);
      this.rootMF = new THREE.Mesh(geomRootMFull, this.matRoot);
      this.rootDF = new THREE.Mesh(geomRootDFull, this.matRoot);
      this.rootMF.userData = { partId: 'root', name: 'Akar Gigi (Mesial)' };
      this.rootDF.userData = { partId: 'root', name: 'Akar Gigi (Distal)' };
      this.rootGroupFull.add(this.rootMF, this.rootDF);
    } else {
      const rootLen = (toothType === 'canine') ? -2.75 : -2.45;
      const topRad = (toothType === 'premolar') ? 0.68 : 0.58;
      const geomSingleRoot = new THREE.CylinderGeometry(topRad, 0.14, Math.abs(rootLen), 32, 16);
      this.rootSingleF = new THREE.Mesh(geomSingleRoot, this.matRoot);
      this.rootSingleF.position.y = rootLen / 2;
      if (toothType === 'incisor') this.rootSingleF.scale.set(1.0, 1.0, 0.78);
      this.rootSingleF.userData = { partId: 'root', name: 'Akar Gigi Tunggal & Sementum' };
      this.rootGroupFull.add(this.rootSingleF);
    }

    // Gusi Penuh
    const gumRad = isTwoRooted ? 1.26 : 1.02;
    const geomGumFull = new THREE.TorusGeometry(gumRad, 0.42, 20, 48, Math.PI * 2);
    this.meshGumFull = new THREE.Mesh(geomGumFull, this.matGum);
    this.meshGumFull.rotation.x = Math.PI / 2;
    this.meshGumFull.position.y = -0.15;
    this.meshGumFull.scale.set(1.15, 1.02, (toothType === 'incisor') ? 0.74 : 0.88);
    this.meshGumFull.userData = { partId: 'gum', name: 'Gusi (Gingiva)' };

    // Tulang Alveolar Penuh
    const boneTopR = isTwoRooted ? 1.68 : 1.42;
    const boneBotR = isTwoRooted ? 1.95 : 1.68;
    const geomBoneFull = new THREE.CylinderGeometry(boneTopR, boneBotR, 2.5, 36);
    this.meshBoneFull = new THREE.Mesh(geomBoneFull, this.matBone);
    this.meshBoneFull.position.y = -1.68;
    this.meshBoneFull.userData = { partId: 'bone', name: 'Tulang Alveolar (Rahang)' };

    // ==========================================
    // B. KOMPONEN PENAMPANG MELINTANG (CROSS-SECTION)
    // ==========================================
    const crownGeomCut = new THREE.CylinderGeometry(crownConfig.topR, crownConfig.botR, crownConfig.height, 48, 48, false, Math.PI * 0.5, Math.PI);
    this.sculptToothCrownByType(crownGeomCut, toothType, true);
    crownGeomCut.computeVertexNormals();

    this.meshCrownCut = new THREE.Mesh(crownGeomCut, this.matEnamelCut);
    this.meshCrownCut.position.y = 0.85;
    this.meshCrownCut.userData = { partId: 'enamel', name: 'Email Gigi (Enamel)' };

    // Penampang Datar Dentin & Akar + Ruang Pulpa & Saluran Akar sesuai Jenis Gigi
    const { dentinShape, pulpShape, nerveCurves, boneFaceShape, gumFaceShape } = this.buildCrossSectionShapesByType(toothType);

    this.meshDentinAndRootsFace = new THREE.Mesh(new THREE.ShapeGeometry(dentinShape), this.matDentin);
    this.meshDentinAndRootsFace.position.set(0, 0, 0.01);
    this.meshDentinAndRootsFace.userData = { partId: 'dentin', name: 'Dentin (Tulang Gigi & Tubuh Akar)' };

    this.meshPulpAndCanalsFace = new THREE.Mesh(new THREE.ShapeGeometry(pulpShape), this.matPulp);
    this.meshPulpAndCanalsFace.position.set(0, 0, 0.02);
    this.meshPulpAndCanalsFace.userData = { partId: 'pulp', name: 'Pulpa & Saluran Akar (Root Canal)' };

    // Serabut Saraf di Saluran Akar & Kanalis Mandibulae
    this.nerveGroupCut = new THREE.Group();
    nerveCurves.forEach(curve => {
      const nMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.026, 8, false), this.matNerve);
      nMesh.userData = { partId: 'pulp', name: 'Jaringan Saraf Saluran Akar' };
      this.nerveGroupCut.add(nMesh);
    });

    const mandibularNerveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.65, -2.72, 0.03),
      new THREE.Vector3(0, -2.72, 0.03),
      new THREE.Vector3(1.65, -2.72, 0.03)
    ]);
    this.meshMandibularNerve = new THREE.Mesh(new THREE.TubeGeometry(mandibularNerveCurve, 20, 0.045, 8, false), this.matNerve);
    // Kanalis mandibulae berjalan DI DALAM tulang rahang bawah (bukan bagian pulpa gigi),
    // sehingga dikelompokkan ke 'bone' (hotspot: "Tulang Rahang & Saraf")
    this.meshMandibularNerve.userData = { partId: 'bone', name: 'Saraf Utama Rahang (Kanalis Mandibulae)' };
    this.nerveGroupCut.add(this.meshMandibularNerve);

    // Akar 3D Belahan Belakang
    this.rootGroupCut = new THREE.Group();
    if (isTwoRooted) {
      const mesialCurveCut = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.42, 0, 0),
        new THREE.Vector3(-0.46, -0.7, 0.05),
        new THREE.Vector3(-0.48, -1.6, -0.05),
        new THREE.Vector3(-0.42, -2.5, 0)
      ]);
      const distalCurveCut = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.42, 0, 0),
        new THREE.Vector3(0.44, -0.7, -0.05),
        new THREE.Vector3(0.46, -1.5, 0.04),
        new THREE.Vector3(0.40, -2.4, 0)
      ]);
      // Hanya separuh belakang akar (seperti mahkota/akar tunggal potongan): separuh depan tabung
      // diratakan ke bidang potong z = 0. Tabung utuh menutupi penampang Dentin & saluran Pulpa.
      const toBackHalf = (geom) => {
        const pos = geom.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          if (pos.getZ(i) > 0) pos.setZ(i, 0);
        }
        geom.computeVertexNormals();
        return geom;
      };
      const rMCut = new THREE.Mesh(toBackHalf(new THREE.TubeGeometry(mesialCurveCut, 28, 0.44, 16, false)), this.matRoot);
      const rDCut = new THREE.Mesh(toBackHalf(new THREE.TubeGeometry(distalCurveCut, 28, 0.42, 16, false)), this.matRoot);
      rMCut.position.z = -0.01;
      rDCut.position.z = -0.01;
      rMCut.userData = { partId: 'root', name: 'Akar Gigi (Mesial)' };
      rDCut.userData = { partId: 'root', name: 'Akar Gigi (Distal)' };
      this.rootGroupCut.add(rMCut, rDCut);
    } else {
      const rootLen = (toothType === 'canine') ? -2.75 : -2.45;
      const topRad = (toothType === 'premolar') ? 0.68 : 0.58;
      const geomSingleCut = new THREE.CylinderGeometry(topRad, 0.14, Math.abs(rootLen), 32, 16, false, Math.PI * 0.5, Math.PI);
      const rSingleCut = new THREE.Mesh(geomSingleCut, this.matRoot);
      rSingleCut.position.set(0, rootLen / 2, -0.01);
      rSingleCut.userData = { partId: 'root', name: 'Akar Gigi Tunggal' };
      this.rootGroupCut.add(rSingleCut);
    }

    // Gusi Belahan Belakang & Muka Potongan Gusi
    const geomGumCut = new THREE.TorusGeometry(gumRad, 0.42, 20, 36, Math.PI);
    this.meshGumCut = new THREE.Mesh(geomGumCut, this.matGum);
    this.meshGumCut.rotation.x = Math.PI / 2;
    this.meshGumCut.rotation.z = Math.PI;
    this.meshGumCut.position.y = -0.15;
    this.meshGumCut.scale.set(1.15, 1.02, (toothType === 'incisor') ? 0.74 : 0.88);
    this.meshGumCut.userData = { partId: 'gum', name: 'Gusi (Gingiva)' };

    this.meshGumFace = new THREE.Mesh(new THREE.ShapeGeometry(gumFaceShape), this.matGum);
    this.meshGumFace.position.set(0, 0, 0.015);
    this.meshGumFace.userData = { partId: 'gum', name: 'Gusi (Gingiva Penampang)' };

    // Tulang Rahang Belahan Belakang & Muka Potongan Soket
    const geomBoneCut = new THREE.CylinderGeometry(boneTopR, boneBotR, 2.55, 36, 1, false, Math.PI * 0.5, Math.PI);
    this.meshBoneCut = new THREE.Mesh(geomBoneCut, this.matBone);
    this.meshBoneCut.position.y = -1.68;
    this.meshBoneCut.userData = { partId: 'bone', name: 'Tulang Alveolar (Rahang)' };

    this.meshBoneFace = new THREE.Mesh(new THREE.ShapeGeometry(boneFaceShape), this.matBone);
    this.meshBoneFace.position.set(0, 0, 0.005);
    this.meshBoneFace.userData = { partId: 'bone', name: 'Tulang Alveolar (Soket Rahang)' };

    // Masukkan semua komponen ke anatomyModelGroup
    this.anatomyModelGroup.add(
      this.meshCrownFull,
      this.rootGroupFull,
      this.meshGumFull,
      this.meshBoneFull,
      this.meshCrownCut,
      this.meshDentinAndRootsFace,
      this.meshPulpAndCanalsFace,
      this.nerveGroupCut,
      this.rootGroupCut,
      this.meshGumCut,
      this.meshGumFace,
      this.meshBoneCut,
      this.meshBoneFace
    );

    // Kumpulkan mesh interaktif untuk raycaster
    this.interactiveMeshes = [
      this.meshCrownFull,
      this.meshCrownCut,
      this.meshDentinAndRootsFace,
      this.meshPulpAndCanalsFace,
      ...this.nerveGroupCut.children,
      ...this.rootGroupFull.children,
      ...this.rootGroupCut.children,
      this.meshGumFull,
      this.meshGumCut,
      this.meshGumFace,
      this.meshBoneFull,
      this.meshBoneCut,
      this.meshBoneFace
    ];

    this.updateViewMode(this.viewMode);
  }

  /**
   * Memahat geometri mahkota gigi sesuai 4 jenis utama gigi manusia:
   * - incisor: Tepi kunyah pipih seperti pahat (chisel edge)
   * - canine: 1 puncak lancip kokoh (single pointed cusp)
   * - premolar: 2 puncak tonjolan (bicuspid)
   * - molar: 4 puncak tonjolan lebar dengan celah fissure
   */
  sculptToothCrownByType(geometry, toothType, isCut = false) {
    if (toothType === 'molar') {
      this.sculptMolarCrown(geometry, isCut);
      return;
    }

    const pos = geometry.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);

      if (toothType === 'incisor') {
        // Pipihkan arah depan-belakang (Z) semakin ke puncak mahkota (bentuk sekop/pahat)
        const hNorm = Math.max(0, (v.y + 0.9) / 1.85);
        v.z *= (0.85 - 0.58 * Math.pow(hNorm, 1.35));
        v.x *= (0.92 + 0.16 * Math.sin(hNorm * Math.PI * 0.75));
        if (v.y > 0.65) {
          // Sedikit lengkung halus di sudut tepi incisal
          v.y -= Math.pow(Math.abs(v.x), 3) * 0.14;
        }
      } else if (toothType === 'canine') {
        // Bentuk 1 puncak lancip (cone cusp) di bagian atas
        const hNorm = Math.max(0, (v.y + 0.95) / 2.0);
        const bulge = Math.sin(hNorm * Math.PI) * 0.22;
        v.x *= (0.95 + bulge);
        v.z *= (0.88 + bulge);
        if (v.y > 0.35) {
          const distFromCenter = Math.hypot(v.x, v.z);
          const conePeak = Math.max(0, 0.58 - distFromCenter * 0.65);
          v.y += conePeak * ((v.y - 0.35) / 0.65);
        }
      } else if (toothType === 'premolar') {
        // Bentuk 2 tonjolan puncak (Bicuspid: kiri & kanan pada penampang)
        const theta = Math.atan2(v.z, v.x);
        const oval = 1.0 + 0.08 * Math.cos(2 * theta);
        v.x *= 1.05 * oval;
        v.z *= 0.90 * oval;
        if (v.y > 0.35) {
          const normY = (v.y - 0.35) / 0.55;
          const bicuspid = [
            { x: -0.48, z: 0.0, h: 0.42, w: 0.18 },
            { x: 0.48, z: 0.0, h: 0.40, w: 0.18 }
          ];
          let addH = 0;
          bicuspid.forEach(c => {
            const d2 = Math.pow(v.x - c.x, 2) + Math.pow(v.z - c.z, 2);
            addH += c.h * Math.exp(-d2 / c.w);
          });
          const centralGroove = 0.28 * Math.exp(-Math.pow(v.x, 2) / 0.06);
          v.y += (addH - centralGroove) * normY;
        }
      }

      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
  }

  sculptMolarCrown(geometry, isCut = false) {
    const pos = geometry.attributes.position;
    const v = new THREE.Vector3();

    const cusps = [
      { x: 0.65, z: 0.55, h: 0.38, w: 0.22 },
      { x: -0.62, z: 0.52, h: 0.34, w: 0.22 },
      { x: 0.60, z: -0.58, h: 0.44, w: 0.20 },
      { x: -0.60, z: -0.54, h: 0.39, w: 0.20 }
    ];

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);

      const theta = Math.atan2(v.z, v.x);
      const squareFactor = 1.0 + 0.14 * Math.cos(4 * theta) - 0.04 * Math.sin(2 * theta);
      v.x *= 1.12 * squareFactor;
      v.z *= 0.94 * squareFactor;

      if (v.y > -0.7 && v.y < 0.2) {
        const bulge = Math.exp(-Math.pow(v.y + 0.2, 2) / 0.12) * 0.18;
        if (v.z > 0) v.z += bulge;
        v.x += (v.x > 0 ? 1 : -1) * bulge * 0.5;
      }

      if (v.y > 0.4) {
        const normY = (v.y - 0.4) / 0.52;
        let cuspAdd = 0;
        cusps.forEach(c => {
          const distSq = Math.pow(v.x - c.x, 2) + Math.pow(v.z - c.z, 2);
          cuspAdd += c.h * Math.exp(-distSq / c.w);
        });

        const centralFissure = 0.32 * Math.exp(-Math.pow(v.z, 2) / 0.08) * Math.exp(-Math.pow(v.x, 2) / 0.85);
        const transFissure = 0.26 * Math.exp(-Math.pow(v.x, 2) / 0.07) * Math.exp(-Math.pow(v.z, 2) / 0.65);

        v.y += (cuspAdd - (centralFissure + transFissure)) * normY;
      }

      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
  }

  /**
   * Membangun Shape 2D Penampang Melintang (Dentin, Pulpa, Saraf, Gusi, Soket Tulang)
   * yang akurat untuk gigi berakar ganda (Molar) maupun berakar tunggal (Seri, Taring, Premolar).
   */
  buildCrossSectionShapesByType(toothType) {
    if (toothType === 'molar') {
      const dentinShape = new THREE.Shape();
      dentinShape.moveTo(-0.85, 1.50);
      dentinShape.bezierCurveTo(-0.35, 1.55, -0.2, 1.25, 0, 1.25);
      dentinShape.bezierCurveTo(0.2, 1.25, 0.35, 1.55, 0.85, 1.50);
      dentinShape.bezierCurveTo(1.12, 1.05, 1.05, 0.35, 0.88, -0.05);
      dentinShape.bezierCurveTo(0.80, -0.65, 0.68, -1.5, 0.52, -2.42);
      dentinShape.lineTo(0.30, -2.42);
      dentinShape.bezierCurveTo(0.38, -1.6, 0.32, -0.9, 0.16, -0.58);
      dentinShape.bezierCurveTo(0.08, -0.48, -0.08, -0.48, -0.16, -0.58);
      dentinShape.bezierCurveTo(-0.32, -0.9, -0.38, -1.6, -0.30, -2.52);
      dentinShape.lineTo(-0.52, -2.52);
      dentinShape.bezierCurveTo(-0.68, -1.5, -0.80, -0.65, -0.88, -0.05);
      dentinShape.bezierCurveTo(-1.05, 0.35, -1.12, 1.05, -0.85, 1.50);
      dentinShape.closePath();

      const pulpShape = new THREE.Shape();
      pulpShape.moveTo(-0.45, 1.15);
      pulpShape.bezierCurveTo(-0.2, 0.95, 0.2, 0.95, 0.45, 1.15);
      pulpShape.bezierCurveTo(0.38, 0.65, 0.32, 0.25, 0.46, -0.1);
      pulpShape.bezierCurveTo(0.44, -0.8, 0.43, -1.5, 0.42, -2.38);
      pulpShape.lineTo(0.38, -2.38);
      pulpShape.bezierCurveTo(0.38, -1.5, 0.36, -0.8, 0.18, -0.3);
      pulpShape.bezierCurveTo(0.08, -0.22, -0.08, -0.22, -0.18, -0.3);
      pulpShape.bezierCurveTo(-0.36, -0.8, -0.38, -1.5, -0.38, -2.48);
      pulpShape.lineTo(-0.42, -2.48);
      pulpShape.bezierCurveTo(-0.43, -1.5, -0.44, -0.8, -0.46, -0.1);
      pulpShape.bezierCurveTo(-0.32, 0.25, -0.38, 0.65, -0.45, 1.15);
      pulpShape.closePath();

      const nerveCurves = [
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.42, 1.12, 0.03),
          new THREE.Vector3(-0.36, 0.4, 0.03),
          new THREE.Vector3(-0.42, -0.5, 0.03),
          new THREE.Vector3(-0.40, -1.5, 0.03),
          new THREE.Vector3(-0.40, -2.5, 0.03),
          new THREE.Vector3(-0.38, -2.72, 0.03)
        ]),
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.42, 1.12, 0.03),
          new THREE.Vector3(0.36, 0.4, 0.03),
          new THREE.Vector3(0.42, -0.5, 0.03),
          new THREE.Vector3(0.40, -1.4, 0.03),
          new THREE.Vector3(0.40, -2.4, 0.03),
          new THREE.Vector3(0.38, -2.72, 0.03)
        ])
      ];

      const gumFaceShape = new THREE.Shape();
      gumFaceShape.moveTo(-0.85, 0.2);
      gumFaceShape.bezierCurveTo(-0.95, -0.2, -1.15, -0.4, -1.45, -0.4);
      gumFaceShape.lineTo(-1.45, -0.05);
      gumFaceShape.bezierCurveTo(-1.25, 0.1, -1.0, 0.25, -0.85, 0.2);
      gumFaceShape.moveTo(0.85, 0.2);
      gumFaceShape.bezierCurveTo(0.95, -0.2, 1.15, -0.4, 1.45, -0.4);
      gumFaceShape.lineTo(1.45, -0.05);
      gumFaceShape.bezierCurveTo(1.25, 0.1, 1.0, 0.25, 0.85, 0.2);

      const boneFaceShape = new THREE.Shape();
      boneFaceShape.moveTo(-1.65, -0.38);
      boneFaceShape.lineTo(-1.95, -2.9);
      boneFaceShape.lineTo(1.95, -2.9);
      boneFaceShape.lineTo(1.65, -0.38);
      boneFaceShape.lineTo(0.9, -0.38);
      boneFaceShape.bezierCurveTo(0.85, -0.7, 0.72, -1.6, 0.55, -2.48);
      boneFaceShape.lineTo(0.3, -2.48);
      boneFaceShape.bezierCurveTo(0.38, -1.6, 0.32, -0.9, 0.16, -0.58);
      boneFaceShape.bezierCurveTo(0.08, -0.48, -0.08, -0.48, -0.16, -0.58);
      boneFaceShape.bezierCurveTo(-0.32, -0.9, -0.38, -1.6, -0.3, -2.58);
      boneFaceShape.lineTo(-0.55, -2.58);
      boneFaceShape.bezierCurveTo(-0.72, -1.6, -0.85, -0.7, -0.9, -0.38);
      boneFaceShape.closePath();

      return { dentinShape, pulpShape, nerveCurves, boneFaceShape, gumFaceShape };
    }

    // Penampang Akar Tunggal (Seri, Taring, Premolar)
    const apexY = (toothType === 'canine') ? -2.65 : -2.42;
    const neckW = (toothType === 'premolar') ? 0.68 : 0.56;
    const crownW = (toothType === 'premolar') ? 0.86 : 0.74;

    const dentinShape = new THREE.Shape();
    if (toothType === 'canine') {
      // Puncak tunggal meruncing
      dentinShape.moveTo(0, 1.72);
      dentinShape.bezierCurveTo(0.45, 1.45, crownW, 0.95, neckW, -0.05);
    } else if (toothType === 'premolar') {
      // 2 puncak bicuspid
      dentinShape.moveTo(-0.58, 1.48);
      dentinShape.bezierCurveTo(-0.22, 1.48, -0.14, 1.22, 0, 1.22);
      dentinShape.bezierCurveTo(0.14, 1.22, 0.22, 1.48, 0.58, 1.48);
      dentinShape.bezierCurveTo(crownW, 1.05, crownW, 0.38, neckW, -0.05);
    } else {
      // Incisor: tepi atas rata pahat
      dentinShape.moveTo(-0.58, 1.52);
      dentinShape.lineTo(0.58, 1.52);
      dentinShape.bezierCurveTo(crownW, 1.05, crownW, 0.38, neckW, -0.05);
    }
    // Turun ke ujung akar tunggal
    dentinShape.bezierCurveTo(neckW * 0.85, -0.85, 0.34, -1.75, 0.12, apexY);
    dentinShape.lineTo(-0.12, apexY);
    dentinShape.bezierCurveTo(-0.34, -1.75, -neckW * 0.85, -0.85, -neckW, -0.05);
    if (toothType === 'canine') {
      dentinShape.bezierCurveTo(-crownW, 0.95, -0.45, 1.45, 0, 1.72);
    } else {
      dentinShape.bezierCurveTo(-crownW, 0.38, -crownW, 1.05, -0.58, (toothType === 'premolar') ? 1.48 : 1.52);
    }
    dentinShape.closePath();

    // Ruang Pulpa & Saluran Akar Tunggal di Tengah
    const pulpShape = new THREE.Shape();
    const pulpTopY = (toothType === 'canine') ? 1.28 : 1.12;
    pulpShape.moveTo(0, pulpTopY);
    pulpShape.bezierCurveTo(0.24, 0.85, 0.22, 0.25, 0.14, -0.2);
    pulpShape.bezierCurveTo(0.10, -0.95, 0.06, -1.7, 0.03, apexY + 0.04);
    pulpShape.lineTo(-0.03, apexY + 0.04);
    pulpShape.bezierCurveTo(-0.06, -1.7, -0.10, -0.95, -0.14, -0.2);
    pulpShape.bezierCurveTo(-0.22, 0.25, -0.24, 0.85, 0, pulpTopY);
    pulpShape.closePath();

    const nerveCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, pulpTopY - 0.06, 0.03),
        new THREE.Vector3(0, 0.3, 0.03),
        new THREE.Vector3(0, -0.8, 0.03),
        new THREE.Vector3(0, apexY, 0.03),
        new THREE.Vector3(0, -2.72, 0.03)
      ])
    ];

    const gumFaceShape = new THREE.Shape();
    gumFaceShape.moveTo(-neckW, 0.2);
    gumFaceShape.bezierCurveTo(-neckW - 0.15, -0.2, -1.0, -0.4, -1.25, -0.4);
    gumFaceShape.lineTo(-1.25, -0.05);
    gumFaceShape.bezierCurveTo(-1.05, 0.1, -0.8, 0.25, -neckW, 0.2);
    gumFaceShape.moveTo(neckW, 0.2);
    gumFaceShape.bezierCurveTo(neckW + 0.15, -0.2, 1.0, -0.4, 1.25, -0.4);
    gumFaceShape.lineTo(1.25, -0.05);
    gumFaceShape.bezierCurveTo(1.05, 0.1, 0.8, 0.25, neckW, 0.2);

    const boneFaceShape = new THREE.Shape();
    boneFaceShape.moveTo(-1.4, -0.38);
    boneFaceShape.lineTo(-1.68, -2.9);
    boneFaceShape.lineTo(1.68, -2.9);
    boneFaceShape.lineTo(1.4, -0.38);
    boneFaceShape.lineTo(neckW + 0.04, -0.38);
    boneFaceShape.bezierCurveTo(neckW * 0.85, -0.9, 0.36, -1.78, 0.14, apexY - 0.05);
    boneFaceShape.lineTo(-0.14, apexY - 0.05);
    boneFaceShape.bezierCurveTo(-0.36, -1.78, -neckW * 0.85, -0.9, -neckW - 0.04, -0.38);
    boneFaceShape.closePath();

    return { dentinShape, pulpShape, nerveCurves, boneFaceShape, gumFaceShape };
  }

  /**
   * Mengatur Tampilan Utuh vs Penampang Melintang
   */
  updateViewMode(mode) {
    this.viewMode = mode;
    const isFull = (mode === 'full');

    if (this.meshCrownFull) this.meshCrownFull.visible = isFull;
    if (this.rootGroupFull) this.rootGroupFull.visible = isFull;
    if (this.meshGumFull) this.meshGumFull.visible = isFull;
    if (this.meshBoneFull) this.meshBoneFull.visible = isFull;

    if (this.meshCrownCut) this.meshCrownCut.visible = !isFull;
    if (this.meshDentinAndRootsFace) this.meshDentinAndRootsFace.visible = !isFull;
    if (this.meshPulpAndCanalsFace) this.meshPulpAndCanalsFace.visible = !isFull;
    if (this.nerveGroupCut) this.nerveGroupCut.visible = !isFull;
    if (this.rootGroupCut) this.rootGroupCut.visible = !isFull;
    if (this.meshGumCut) this.meshGumCut.visible = !isFull;
    if (this.meshGumFace) this.meshGumFace.visible = !isFull;
    if (this.meshBoneCut) this.meshBoneCut.visible = !isFull;
    if (this.meshBoneFace) this.meshBoneFace.visible = !isFull;

    if (this.interiorLight) {
      this.interiorLight.intensity = isFull ? 0.2 : 0.95;
    }

    this.updateHotspotsVisibility();
  }

  /**
   * Setup Hotspot Pin 3D Anatomi Gigi
   */
  setupHotspots() {
    this.hotspots = [
      { id: 'enamel', name: 'Email Gigi', pos: new THREE.Vector3(0, 1.7, 0.35), minMode: 'both' },
      { id: 'dentin', name: 'Dentin', pos: new THREE.Vector3(0.55, 0.8, 0.05), minMode: 'cross_section' },
      { id: 'pulp', name: 'Pulpa & Saluran Akar', pos: new THREE.Vector3(0, 0.35, 0.05), minMode: 'cross_section' },
      { id: 'gum', name: 'Gusi (Gingiva)', pos: new THREE.Vector3(1.05, -0.15, 0.1), minMode: 'both' },
      { id: 'root', name: 'Akar Gigi & Sementum', pos: new THREE.Vector3(0.32, -1.4, 0.05), minMode: 'both' },
      // Di sisi kiri badan tulang (area yang tidak dipakai pin lain), cukup jauh di bawah pin akar
      // agar labelnya tidak menimpa pin "Akar Gigi"
      { id: 'bone', name: 'Tulang Rahang & Saraf', pos: new THREE.Vector3(-1.15, -2.1, 0.1), minMode: 'both' }
    ];

    const hotspotContainer = document.getElementById('hotspots-container');
    if (!hotspotContainer) return;
    hotspotContainer.innerHTML = '';

    this.hotspots.forEach(h => {
      const el = document.createElement('button');
      el.className = 'hotspot-pin';
      el.id = `hotspot-${h.id}`;
      el.innerHTML = `
        <span class="hotspot-pulse"></span>
        <span class="hotspot-dot"></span>
        <span class="hotspot-label">${h.name}</span>
      `;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectPart(h.id);
      });
      el.addEventListener('mouseenter', () => {
        if (window.dentalAudio) window.dentalAudio.playHover();
      });
      hotspotContainer.appendChild(el);
      h.element = el;
    });

    this.updateHotspotsVisibility();
  }

  updateHotspotsVisibility() {
    const hotspotContainer = document.getElementById('hotspots-container');
    if (hotspotContainer) {
      hotspotContainer.classList.toggle('quiz-hide-labels', this.appMode === 'quiz');
    }

    // Hotspot anatomi tunggal
    this.hotspots.forEach(h => {
      if (!h.element) return;
      // Di Kuis 3D pin disembunyikan: setiap pin menandai satu bagian anatomi, sehingga
      // jawaban bisa ditemukan hanya dengan mencoba keenam pin tanpa mengenali bagiannya
      if (this.appMode !== 'explore') {
        h.element.style.display = 'none';
        return;
      }

      if (h.minMode === 'cross_section' && this.viewMode !== 'cross_section') {
        h.element.style.display = 'none';
      } else {
        h.element.style.display = 'flex';
      }
    });

    // Hotspot 4 jenis gigi pada kerangka rahang 3D (mode 'arch')
    this.archHotspots.forEach(h => {
      if (!h.element) return;
      h.element.style.display = (this.appMode === 'arch') ? 'flex' : 'none';
    });
  }

  /**
   * Menempatkan pin sehingga TITIK-nya (bukan tengah tombol) tepat di koordinat layar (x, y).
   * Pin di sisi kanan layar menampilkan labelnya di sebelah kiri titik agar tidak terpotong
   * tepi layar (ambang berbeda untuk membalik/mengembalikan agar tidak berkedip saat diputar).
   */
  placePinAt(el, x, y) {
    const DOT_OFFSET = 16; // padding-left 10px + setengah lebar titik 6px (lihat .hotspot-pin di CSS)
    const flipped = el.classList.contains('label-left');
    const shouldFlip = flipped ? x > this.width * 0.55 : x > this.width * 0.62;
    if (shouldFlip !== flipped) el.classList.toggle('label-left', shouldFlip);
    const dotX = shouldFlip ? el.offsetWidth - DOT_OFFSET : DOT_OFFSET;
    el.style.transform = `translate(${x - dotX}px, ${y}px) translateY(-50%)`;
  }

  updateHotspotsProjection() {
    const tempV = new THREE.Vector3();
    const halfW = this.width / 2;
    const halfH = this.height / 2;

    if (this.appMode === 'arch') {
      this.archHotspots.forEach(h => {
        if (!h.element || h.element.style.display === 'none') return;
        tempV.copy(h.pos).applyMatrix4(this.archGroup.matrixWorld);
        tempV.project(this.camera);

        if (tempV.z > 1.0) {
          h.element.style.opacity = '0';
          h.element.style.pointerEvents = 'none';
        } else {
          h.element.style.opacity = '1';
          h.element.style.pointerEvents = 'auto';
          this.placePinAt(h.element, (tempV.x * halfW) + halfW, -(tempV.y * halfH) + halfH);
        }
      });
      return;
    }

    if (this.appMode !== 'explore' && this.appMode !== 'quiz') return;

    this.hotspots.forEach(h => {
      if (!h.element || h.element.style.display === 'none') return;

      tempV.copy(h.pos).applyMatrix4(this.toothGroup.matrixWorld);
      tempV.project(this.camera);

      const isBehind = tempV.z > 1.0;
      if (isBehind) {
        h.element.style.opacity = '0';
        h.element.style.pointerEvents = 'none';
      } else {
        h.element.style.opacity = '1';
        h.element.style.pointerEvents = 'auto';
        this.placePinAt(h.element, (tempV.x * halfW) + halfW, -(tempV.y * halfH) + halfH);
      }
    });
  }

  /**
   * SIMULASI PLAK KUMAN
   */
  setupPlaqueSimulation() {
    this.clearPlaques();

    const zScale = (this.currentToothType === 'incisor') ? 0.58 : (this.currentToothType === 'canine' ? 0.78 : 0.95);
    const xScale = (this.currentToothType === 'molar') ? 1.0 : 0.78;

    const plaqueCoords = [
      { pos: new THREE.Vector3(0.0, 1.72, 0.15 * zScale), size: 0.30 },
      { pos: new THREE.Vector3(0.38 * xScale, 1.74, 0.22 * zScale), size: 0.27 },
      { pos: new THREE.Vector3(-0.38 * xScale, 1.74, 0.22 * zScale), size: 0.27 },
      { pos: new THREE.Vector3(0.0, 1.66, -0.08 * zScale), size: 0.28 },

      { pos: new THREE.Vector3(0.42 * xScale, 0.92, 0.98 * zScale), size: 0.30 },
      { pos: new THREE.Vector3(-0.42 * xScale, 0.88, 0.98 * zScale), size: 0.30 },
      { pos: new THREE.Vector3(0.0, 0.85, 1.08 * zScale), size: 0.32 },

      { pos: new THREE.Vector3(0.32 * xScale, 0.38, 1.15 * zScale), size: 0.32 },
      { pos: new THREE.Vector3(-0.32 * xScale, 0.36, 1.15 * zScale), size: 0.32 },
      { pos: new THREE.Vector3(0.0, 0.32, 1.18 * zScale), size: 0.34 },
      { pos: new THREE.Vector3(0.65 * xScale, 0.35, 0.95 * zScale), size: 0.30 },
      { pos: new THREE.Vector3(-0.65 * xScale, 0.32, 0.95 * zScale), size: 0.30 }
    ];

    this.initialPlaqueCount = plaqueCoords.length;

    plaqueCoords.forEach((spot, idx) => {
      const geom = new THREE.DodecahedronGeometry(spot.size, 1);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xa3be28,
        roughness: 0.85,
        metalness: 0.05,
        emissive: 0x4d5b0a,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.95
      });

      const plaqueMesh = new THREE.Mesh(geom, mat);
      plaqueMesh.position.copy(spot.pos);
      plaqueMesh.scale.set(1.25, 0.7, 1.1);
      plaqueMesh.castShadow = true;

      plaqueMesh.userData = {
        isPlaque: true,
        index: idx,
        health: 100,
        initialScale: plaqueMesh.scale.clone(),
        localPos: spot.pos.clone()
      };

      this.plaqueGroup.add(plaqueMesh);
      this.plaques.push(plaqueMesh);
    });

    this.plaqueGroup.visible = (this.appMode === 'clean');
  }

  clearPlaques() {
    while (this.plaqueGroup.children.length > 0) {
      const obj = this.plaqueGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
      this.plaqueGroup.remove(obj);
    }
    this.plaques = [];
  }

  brushAtScreenPoint(clientX, clientY) {
    if (this.appMode !== 'clean' || this.plaques.length === 0) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    const tempV = new THREE.Vector3();
    const halfW = this.width / 2;
    const halfH = this.height / 2;

    let hitAny = false;
    const brushRadius = 60;

    for (let i = this.plaques.length - 1; i >= 0; i--) {
      const plaque = this.plaques[i];

      tempV.copy(plaque.position).applyMatrix4(this.toothGroup.matrixWorld);

      const camDir = new THREE.Vector3().subVectors(this.camera.position, tempV).normalize();
      const plaqueNormal = tempV.clone().normalize();
      if (camDir.dot(plaqueNormal) < -0.15) {
        continue;
      }

      tempV.project(this.camera);

      if (tempV.z > 1.0) continue;

      const screenX = (tempV.x * halfW) + halfW;
      const screenY = -(tempV.y * halfH) + halfH;

      const dist = Math.hypot(localX - screenX, localY - screenY);

      if (dist < brushRadius) {
        hitAny = true;

        plaque.userData.health -= 18;
        const ratio = Math.max(0, plaque.userData.health / 100);

        plaque.scale.copy(plaque.userData.initialScale).multiplyScalar(ratio);
        plaque.material.opacity = 0.25 + ratio * 0.7;

        const worldPos = new THREE.Vector3().copy(plaque.position).applyMatrix4(this.toothGroup.matrixWorld);
        this.spawnFoamParticles(worldPos);

        if (plaque.userData.health <= 0) {
          if (window.dentalAudio) window.dentalAudio.playSparkle();

          this.plaqueGroup.remove(plaque);
          plaque.geometry.dispose();
          plaque.material.dispose();
          this.plaques.splice(i, 1);

          const remaining = this.plaques.length;
          const percentClean = Math.round(((this.initialPlaqueCount - remaining) / this.initialPlaqueCount) * 100);

          if (this.onPlaqueProgressCallback) {
            this.onPlaqueProgressCallback(percentClean, remaining);
          }

          if (remaining === 0) {
            if (window.dentalAudio) window.dentalAudio.playVictory();
            if (this.onPlaqueCompleteCallback) {
              this.onPlaqueCompleteCallback();
            }
          }
        }
      }
    }

    if (hitAny && window.dentalAudio) {
      window.dentalAudio.playBrush();
    }
  }

  spawnFoamParticles(pos) {
    for (let i = 0; i < 3; i++) {
      const geom = new THREE.SphereGeometry(0.045 + Math.random() * 0.04, 8, 8);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9
      });
      const p = new THREE.Mesh(geom, mat);
      p.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.25
      ));
      p.userData = {
        velocity: new THREE.Vector3((Math.random() - 0.5) * 0.03, 0.04 + Math.random() * 0.03, (Math.random() - 0.5) * 0.03),
        life: 1.0
      };
      this.particlesGroup.add(p);
    }
  }

  updateParticles() {
    for (let i = this.particlesGroup.children.length - 1; i >= 0; i--) {
      const p = this.particlesGroup.children[i];
      p.position.add(p.userData.velocity);
      p.userData.life -= 0.045;
      p.material.opacity = p.userData.life;
      p.scale.multiplyScalar(0.95);

      if (p.userData.life <= 0) {
        p.geometry.dispose();
        p.material.dispose();
        this.particlesGroup.remove(p);
      }
    }
  }

  selectPart(partId) {
    this.selectedPartId = partId;

    if ((partId === 'dentin' || partId === 'pulp') && this.viewMode !== 'cross_section') {
      this.updateViewMode('cross_section');
      const pillCross = document.getElementById('pill-view-cross');
      const pillFull = document.getElementById('pill-view-full');
      if (pillCross && pillFull) {
        pillCross.classList.add('active');
        pillFull.classList.remove('active');
      }
    }

    if (window.dentalAudio) {
      window.dentalAudio.playClick();
      window.dentalAudio.playWhoosh();
    }

    this.focusCameraOnPart(partId);
    this.highlightPart(partId);

    if (this.onPartSelectCallback) {
      this.onPartSelectCallback(partId);
    }
  }

  focusCameraOnPart(partId) {
    const targets = {
      enamel: { cam: new THREE.Vector3(0, 1.8, 4.8), look: new THREE.Vector3(0, 1.2, 0) },
      dentin: { cam: new THREE.Vector3(1.2, 0.8, 4.4), look: new THREE.Vector3(0.2, 0.6, 0) },
      pulp: { cam: new THREE.Vector3(0, 0.2, 4.2), look: new THREE.Vector3(0, 0.1, 0) },
      gum: { cam: new THREE.Vector3(1.1, -0.2, 4.8), look: new THREE.Vector3(0.5, -0.2, 0) },
      root: { cam: new THREE.Vector3(0, -1.4, 5.0), look: new THREE.Vector3(0, -1.2, 0) },
      bone: { cam: new THREE.Vector3(0, -2.1, 5.2), look: new THREE.Vector3(0, -1.8, 0) }
    };

    const t = targets[partId];
    if (t) {
      this.animateCameraTo(t.cam, t.look);
    } else {
      this.frameAnatomyView();
    }
  }

  /**
   * Area layar (px dari tepi atas/bawah kanvas) yang tertutup panel HUD di kolom tengah.
   * Diisi oleh app.js setiap kali HUD berubah, dipakai untuk membingkai model anatomi.
   */
  setSafeInsets(insets) {
    this.safeInsets = { top: insets.top || 0, bottom: insets.bottom || 0 };
  }

  /**
   * Menghitung posisi kamera "beranda" mode Anatomi/Kuis agar SELURUH model gigi
   * (mahkota hingga dasar tulang rahang) pas di area kanvas yang tidak tertutup HUD,
   * untuk ukuran layar apa pun (desktop, tablet, ponsel portrait).
   */
  getAnatomyHomeView() {
    // Batas model anatomi (koordinat lokal toothGroup), untuk semua jenis gigi:
    // y dari -2.95 (dasar tulang) s/d 2.25 (puncak mahkota), lebar ±1.95
    return this.fitView(
      new THREE.Vector3(0, -0.35, 0), // pusat model
      new THREE.Vector3(0, 0.1, 1),   // arah pandang: sedikit dari atas
      1.95, 2.6
    );
  }

  frameAnatomyView() {
    const v = this.getAnatomyHomeView();
    this.animateCameraTo(v.cam, v.look);
  }

  /** Layar sempit (ponsel/tablet portrait) atau pendek (ponsel landscape) */
  isCompactLayout() {
    return this.width < 900 || this.height < 500;
  }

  /**
   * Menghitung posisi kamera agar objek berukuran (halfW x halfH) yang berpusat di `center`
   * terlihat utuh di area kanvas yang tidak tertutup HUD (lihat setSafeInsets), dilihat dari
   * arah `dir`. Jarak kamera tidak pernah lebih dekat dari `minDist`.
   */
  fitView(center, dir, halfW, halfH, minDist = 0) {
    const pad = 1.12; // ruang napas di sekitar objek
    const W = this.width, H = this.height;
    const insets = this.safeInsets || { top: 0, bottom: 0 };
    const top = THREE.MathUtils.clamp(insets.top, 0, H * 0.45);
    const bottom = THREE.MathUtils.clamp(insets.bottom, 0, H * 0.45);
    const safeH = Math.max(H - top - bottom, H * 0.3);

    const tanHalf = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const distForHeight = (halfH * pad) / tanHalf * (H / safeH);
    const distForWidth = (halfW * pad) / (tanHalf * (W / H));
    const dist = THREE.MathUtils.clamp(
      Math.max(distForHeight, distForWidth, minDist),
      this.controls.minDistance,
      this.controls.maxDistance
    );

    // Geser titik bidik agar pusat objek jatuh di tengah area aman (bukan tengah kanvas)
    const unitsPerPx = (2 * dist * tanHalf) / H;
    const safeCenterPx = top + safeH / 2;
    const look = center.clone();
    look.y -= (H / 2 - safeCenterPx) * unitsPerPx;

    const cam = look.clone().addScaledVector(dir.clone().normalize(), dist);
    return { cam, look };
  }

  /**
   * Menganimasikan kamera ke sudut pandang yang dirancang untuk layar lebar (cam, look).
   * Pada layar sempit/pendek, kamera dimundurkan & dibidik ulang (fitView) agar objek
   * berukuran halfW x halfH di sekitar `center` tetap utuh dan tidak tertutup panel.
   */
  animateCameraResponsive(cam, look, center, halfW, halfH) {
    if (!this.isCompactLayout()) {
      this.animateCameraTo(cam, look);
      return;
    }
    const dir = cam.clone().sub(look);
    const v = this.fitView(center || look, dir, halfW, halfH, dir.length());
    this.animateCameraTo(v.cam, v.look);
  }

  /** Kamera tiap stadium karies (Stadium 0-1: mahkota, 2: dentin, 3: seluruh gigi hingga apeks) */
  focusCariesStage(stage) {
    if (stage === 2) {
      this.animateCameraResponsive(new THREE.Vector3(0.4, 0.85, 4.4), new THREE.Vector3(0, 0.65, 0),
        new THREE.Vector3(0, 0.65, 0), 1.6, 1.3);
    } else if (stage === 3) {
      this.animateCameraResponsive(new THREE.Vector3(0, -0.45, 5.4), new THREE.Vector3(0, -0.65, 0),
        new THREE.Vector3(0, -0.4, 0), 1.9, 2.55);
    } else {
      this.animateCameraResponsive(new THREE.Vector3(0, 1.35, 4.7), new THREE.Vector3(0, 0.85, 0),
        new THREE.Vector3(0, 0.85, 0), 1.6, 1.3);
    }
  }

  /**
   * Membingkai ulang kamera sesuai mode aktif. Dipanggil app.js setelah HUD berubah
   * (ganti tab, panel diciutkan/dibuka) atau orientasi/ukuran layar berubah.
   */
  frameModeView() {
    switch (this.appMode) {
      case 'arch':
        this.animateCameraResponsive(new THREE.Vector3(0, 1.35, 7.6), new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0, 0.3), 2.7, 1.7);
        break;
      case 'guide':
        this.setGuideQuadrant(this.activeQuadrant);
        break;
      case 'caries':
        this.focusCariesStage(this.cariesStage);
        break;
      case 'clean':
        this.animateCameraResponsive(new THREE.Vector3(0, 0.6, 5.8), new THREE.Vector3(0, 0.4, 0),
          new THREE.Vector3(0, 0.95, 0), 2.2, 1.4);
        break;
      case 'habits':
        this.animateCameraResponsive(new THREE.Vector3(0.3, 0.7, 5.8), new THREE.Vector3(0, 0.25, 0),
          new THREE.Vector3(0, 0.1, 0), 2.0, 2.3);
        break;
      case 'symptoms':
        this.focusCariesStage(this.cariesStage);
        break;
      case 'treatment':
        if (this.treatmentProcedure === 'extraction') {
          this.animateCameraResponsive(new THREE.Vector3(0.4, 0.85, 6.2), new THREE.Vector3(0, 0.15, 0),
            new THREE.Vector3(0, 0.2, 0), 2.1, 2.7);
        } else if (this.treatmentProcedure === 'root_canal') {
          this.animateCameraResponsive(new THREE.Vector3(0, -0.2, 5.6), new THREE.Vector3(0, -0.45, 0),
            new THREE.Vector3(0, -0.35, 0), 1.9, 2.55);
        } else {
          this.animateCameraResponsive(new THREE.Vector3(0.2, 1.25, 4.9), new THREE.Vector3(0, 0.85, 0),
            new THREE.Vector3(0, 0.85, 0), 1.65, 1.35);
        }
        break;
      default: // explore & quiz
        this.frameAnatomyView();
    }
  }

  animateCameraTo(targetCamPos, targetLookPos = new THREE.Vector3(0, 0, 0)) {
    this.cameraStartPos.copy(this.camera.position);
    this.controlsStartTarget.copy(this.controls.target);
    this.cameraTargetPos.copy(targetCamPos);
    this.controlsTargetPos.copy(targetLookPos);

    this.cameraAnimProgress = 0.0;
    this.isCameraAnimating = true;
  }

  /**
   * Zoom halus ke/dari titik fokus kamera (controls.target), bukan ke titik asal dunia,
   * sehingga pandangan tidak bergeser saat kamera sedang menyorot bagian tertentu.
   * factor < 1 = mendekat, factor > 1 = menjauh. Jarak dibatasi min/maxDistance OrbitControls.
   */
  zoomBy(factor) {
    const target = this.controls.target.clone();
    const offset = this.camera.position.clone().sub(target);
    const newDist = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.controls.minDistance,
      this.controls.maxDistance
    );
    offset.setLength(newDist);
    this.animateCameraTo(target.clone().add(offset), target);
  }

  /**
   * SIMULASI PERKEMBANGAN KARIES GIGI (STADIUM 0 - 3)
   */
  buildCariesMeshes() {
    // Material karies dibuat ulang setiap kali dibangun, jadi geometri & material dibuang
    this.disposeGroupChildren(this.cariesGroup, true);

    const isTwoRooted = (this.currentToothType === 'molar');

    const matDecayDark = new THREE.MeshStandardMaterial({
      color: 0x29170b,
      roughness: 0.92,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const matDecayDentin = new THREE.MeshStandardMaterial({
      color: 0x5c2c0c,
      roughness: 0.88,
      emissive: 0x2a1004,
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide
    });

    const matInflamedPulp = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.3,
      emissive: 0xff1e1e,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });

    // Stadium 1: Karies Email di puncak mahkota
    const stage1Geom = new THREE.DodecahedronGeometry(0.21, 1);
    this.meshCariesStage1 = new THREE.Mesh(stage1Geom, matDecayDark);
    this.meshCariesStage1.position.set(0.0, 1.50, 0.03);
    this.meshCariesStage1.scale.set(1.25, 0.72, 0.75);
    this.cariesGroup.add(this.meshCariesStage1);

    // Stadium 2: Karies menembus Dentin menuju atap pulpa
    const dentinShape = new THREE.Shape();
    dentinShape.moveTo(-0.22, 1.45);
    dentinShape.bezierCurveTo(-0.34, 1.15, -0.32, 0.92, 0.0, 0.88);
    dentinShape.bezierCurveTo(0.32, 0.92, 0.34, 1.15, 0.22, 1.45);
    dentinShape.closePath();
    const stage2Geom = new THREE.ShapeGeometry(dentinShape);
    this.meshCariesStage2 = new THREE.Mesh(stage2Geom, matDecayDentin);
    this.meshCariesStage2.position.set(0, 0, 0.028);
    this.cariesGroup.add(this.meshCariesStage2);

    // Stadium 3: Infeksi Pulpa (Pulpitis) & Abses Periapikal di Ujung Akar
    this.cariesStage3Group = new THREE.Group();

    if (isTwoRooted) {
      const pulpStreakShape = new THREE.Shape();
      pulpStreakShape.moveTo(-0.18, 1.12);
      pulpStreakShape.bezierCurveTo(-0.28, 0.65, -0.44, -0.8, -0.42, -2.48);
      pulpStreakShape.lineTo(-0.35, -2.48);
      pulpStreakShape.bezierCurveTo(-0.32, -0.8, -0.1, 0.45, 0.18, 1.05);
      pulpStreakShape.closePath();
      const meshPulpInf = new THREE.Mesh(new THREE.ShapeGeometry(pulpStreakShape), matInflamedPulp);
      meshPulpInf.position.set(0, 0, 0.032);
      this.cariesStage3Group.add(meshPulpInf);

      const abscessGeomM = new THREE.SphereGeometry(0.28, 20, 20);
      this.meshAbscessMesial = new THREE.Mesh(abscessGeomM, matInflamedPulp);
      this.meshAbscessMesial.position.set(-0.42, -2.52, 0.03);
      this.meshAbscessMesial.scale.set(1.15, 0.9, 0.65);
      this.cariesStage3Group.add(this.meshAbscessMesial);

      const abscessGeomD = new THREE.SphereGeometry(0.22, 20, 20);
      this.meshAbscessDistal = new THREE.Mesh(abscessGeomD, matInflamedPulp);
      this.meshAbscessDistal.position.set(0.40, -2.42, 0.03);
      this.meshAbscessDistal.scale.set(1.1, 0.85, 0.65);
      this.cariesStage3Group.add(this.meshAbscessDistal);
    } else {
      const apexY = (this.currentToothType === 'canine') ? -2.65 : -2.42;
      const pulpTopY = (this.currentToothType === 'canine') ? 1.28 : 1.12;

      // Jalur infeksi pulpa (pulpitis) dari ruang pulpa menyusuri saluran akar tunggal hingga apeks,
      // mengikuti bentuk pulpShape pada buildCrossSectionShapesByType()
      const pulpStreakShape = new THREE.Shape();
      pulpStreakShape.moveTo(0, pulpTopY - 0.08);
      pulpStreakShape.bezierCurveTo(0.17, 0.85, 0.15, 0.25, 0.09, -0.2);
      pulpStreakShape.bezierCurveTo(0.06, -0.95, 0.04, -1.7, 0.02, apexY + 0.04);
      pulpStreakShape.lineTo(-0.02, apexY + 0.04);
      pulpStreakShape.bezierCurveTo(-0.04, -1.7, -0.06, -0.95, -0.09, -0.2);
      pulpStreakShape.bezierCurveTo(-0.15, 0.25, -0.17, 0.85, 0, pulpTopY - 0.08);
      pulpStreakShape.closePath();
      const meshPulpInf = new THREE.Mesh(new THREE.ShapeGeometry(pulpStreakShape), matInflamedPulp);
      meshPulpInf.position.set(0, 0, 0.032);
      this.cariesStage3Group.add(meshPulpInf);

      const abscessGeom = new THREE.SphereGeometry(0.30, 20, 20);
      this.meshAbscessMesial = new THREE.Mesh(abscessGeom, matInflamedPulp);
      this.meshAbscessMesial.position.set(0, apexY, 0.03);
      this.meshAbscessMesial.scale.set(1.15, 0.9, 0.65);
      this.meshAbscessDistal = null;
      this.cariesStage3Group.add(this.meshAbscessMesial);
    }

    this.cariesGroup.add(this.cariesStage3Group);
    this.setCariesStage(0);
    this.cariesGroup.visible = (this.appMode === 'caries');
  }

  setCariesStage(stage) {
    this.cariesStage = stage;
    if (this.meshCariesStage1) this.meshCariesStage1.visible = (stage >= 1);
    if (this.meshCariesStage2) this.meshCariesStage2.visible = (stage >= 2);
    if (this.cariesStage3Group) this.cariesStage3Group.visible = (stage >= 3);

    if (this.matPulp) {
      if (stage === 3) {
        this.matPulp.emissive.setHex(0xff1111);
        this.matPulp.emissiveIntensity = 0.85;
      } else {
        this.matPulp.emissive.setHex(0x7f1d1d);
        this.matPulp.emissiveIntensity = 0.45;
      }
    }
  }

  /**
   * Mengembalikan warna/kilau material bersama ke kondisi awal sebelum mode khusus dijalankan
   */
  resetMaterialVisuals() {
    if (this.matEnamelFull) {
      this.matEnamelFull.color.setHex(0xf3f8fb);
      this.matEnamelFull.roughness = 0.16;
      this.matEnamelFull.clearcoat = 0.95;
      this.matEnamelFull.emissive.setHex(0x000000);
      this.matEnamelFull.emissiveIntensity = 0;
    }
    if (this.matEnamelCut) {
      this.matEnamelCut.color.setHex(0xf5fafc);
      this.matEnamelCut.roughness = 0.18;
      this.matEnamelCut.clearcoat = 0.85;
    }
    if (this.matGum) {
      this.matGum.color.setHex(0xf472b6);
      this.matGum.emissive.setHex(0x000000);
      this.matGum.emissiveIntensity = 0;
    }
    if (this.matPulp) {
      this.matPulp.emissive.setHex(0x7f1d1d);
      this.matPulp.emissiveIntensity = 0.45;
    }
    if (this.meshCrownFull) {
      this.meshCrownFull.visible = (this.viewMode === 'full');
      this.meshCrownFull.position.y = 0.85;
      this.meshCrownFull.rotation.set(0, 0, 0);
    }
    if (this.rootGroupFull) {
      this.rootGroupFull.visible = (this.viewMode === 'full');
      this.rootGroupFull.position.y = 0;
      this.rootGroupFull.rotation.set(0, 0, 0);
    }
    this.extractionLift = 0;
    this.extractionTargetLift = 0;
  }

  /**
   * ============================================================================
   * SIMULASI KEBIASAAN (DAMPAK POLA HIDUP PADA EMAIL, PLAK & GUSI 3D)
   * ============================================================================
   */
  buildHabitsMeshes() {
    this.disposeGroupChildren(this.habitsGroup, true);
    this.habitPlaqueSpots = [];

    const xScale = (this.currentToothType === 'molar') ? 1.0 : 0.78;
    const zScale = (this.currentToothType === 'incisor') ? 0.58 : (this.currentToothType === 'canine' ? 0.78 : 0.95);

    const coords = [
      new THREE.Vector3(0.0, 1.72, 0.14 * zScale),
      new THREE.Vector3(0.36 * xScale, 1.72, 0.22 * zScale),
      new THREE.Vector3(-0.36 * xScale, 1.72, 0.22 * zScale),
      new THREE.Vector3(0.35 * xScale, 0.88, 0.96 * zScale),
      new THREE.Vector3(-0.35 * xScale, 0.86, 0.96 * zScale),
      new THREE.Vector3(0.0, 0.82, 1.06 * zScale),
      new THREE.Vector3(0.28 * xScale, 0.34, 1.14 * zScale),
      new THREE.Vector3(-0.28 * xScale, 0.34, 1.14 * zScale),
      new THREE.Vector3(0.0, 0.28, 1.16 * zScale)
    ];

    coords.forEach(pos => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xb6cc29,
        roughness: 0.85,
        emissive: 0x4b5309,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0
      });
      const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mat);
      mesh.position.copy(pos);
      mesh.scale.set(1.2, 0.65, 1.0);
      this.habitsGroup.add(mesh);
      this.habitPlaqueSpots.push(mesh);
    });

    // Indikator abrasi leher gigi akibat sikat terlalu keras / asam
    const wearMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.75,
      transparent: true,
      opacity: 0
    });
    this.habitWearRing = new THREE.Mesh(new THREE.TorusGeometry(0.98 * xScale, 0.08, 12, 36), wearMat);
    this.habitWearRing.rotation.x = Math.PI / 2;
    this.habitWearRing.position.set(0, 0.18, 0.05);
    this.habitWearRing.scale.set(1.05, zScale, 1.0);
    this.habitsGroup.add(this.habitWearRing);

    // Perisai kilau fluoride saat kebiasaan sehat optimal
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      wireframe: true
    });
    this.habitShieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.58, 20, 14), shieldMat);
    this.habitShieldMesh.position.set(0, 0.85, 0);
    this.habitShieldMesh.scale.set(0.95, 1.05, zScale);
    this.habitsGroup.add(this.habitShieldMesh);

    this.habitsGroup.visible = (this.appMode === 'habits');
  }

  /**
   * Menerapkan dampak kebiasaan ke model 3D
   * impact = { score (0..100), plaqueLevel (0..1), enamelWear (0..1), gumInflam (0..1) }
   */
  setHabitsVisual(impact) {
    const score = THREE.MathUtils.clamp(impact.score ?? 50, 0, 100);
    const plaque = THREE.MathUtils.clamp(impact.plaqueLevel ?? 0, 0, 1);
    const wear = THREE.MathUtils.clamp(impact.enamelWear ?? 0, 0, 1);
    const gumInf = THREE.MathUtils.clamp(impact.gumInflam ?? 0, 0, 1);

    if (this.matEnamelFull) {
      const healthyColor = new THREE.Color(0xf3f8fb);
      const stainedColor = new THREE.Color(0xe3d8ad);
      this.matEnamelFull.color.copy(healthyColor).lerp(stainedColor, Math.max(plaque * 0.75, wear * 0.65));
      this.matEnamelFull.roughness = 0.14 + Math.max(plaque, wear) * 0.36;
      this.matEnamelFull.clearcoat = 0.98 - Math.max(plaque, wear) * 0.65;
    }

    if (this.matGum) {
      const healthyGum = new THREE.Color(0xf472b6);
      const inflamedGum = new THREE.Color(0xdc2626);
      this.matGum.color.copy(healthyGum).lerp(inflamedGum, gumInf);
      this.matGum.emissive.setHex(gumInf > 0.3 ? 0x7f1d1d : 0x000000);
      this.matGum.emissiveIntensity = gumInf * 0.4;
    }

    this.habitPlaqueSpots.forEach((spot, idx) => {
      const threshold = idx / this.habitPlaqueSpots.length;
      const active = plaque > threshold * 0.75;
      spot.visible = active && plaque > 0.05;
      spot.material.opacity = active ? THREE.MathUtils.clamp(plaque * 0.95, 0.2, 0.95) : 0;
      const s = 0.65 + plaque * 0.55;
      spot.scale.set(1.2 * s, 0.65 * s, 1.0 * s);
    });

    if (this.habitWearRing) {
      this.habitWearRing.visible = (wear > 0.25);
      this.habitWearRing.material.opacity = THREE.MathUtils.clamp((wear - 0.2) * 1.1, 0, 0.85);
    }

    if (this.habitShieldMesh) {
      this.habitShieldMesh.visible = (score >= 80);
      this.habitShieldMesh.material.opacity = (score >= 80) ? 0.14 : 0;
    }
  }

  /**
   * ============================================================================
   * CEK KELUHAN (VISUALISASI KONDISI GIGI & GUSI BERDASARKAN KELUHAN)
   * ============================================================================
   */
  setSymptomVisual(profile) {
    if (!profile) return;
    this.resetMaterialVisuals();
    this.updateViewMode('cross_section');
    this.cariesGroup.visible = (profile.cariesStage > 0);
    this.setCariesStage(profile.cariesStage || 0);

    if (profile.gumInflamed && this.matGum) {
      this.matGum.color.setHex(0xdc2626);
      this.matGum.emissive.setHex(0x7f1d1d);
      this.matGum.emissiveIntensity = 0.45;
    }
    if (profile.severeDecay && this.matEnamelCut) {
      this.matEnamelCut.color.setHex(0x9a8b78);
      this.matEnamelCut.roughness = 0.65;
    }
    this.focusCariesStage(profile.cariesStage || 0);
  }

  /**
   * ============================================================================
   * PERJALANAN PERAWATAN 3D (TAMBAL GIGI, SALURAN AKAR, CABUT GIGI)
   * ============================================================================
   */
  buildTreatmentMeshes() {
    this.disposeGroupChildren(this.treatmentGroup, true);

    const isTwoRooted = (this.currentToothType === 'molar');
    const apexY = (this.currentToothType === 'canine') ? -2.65 : -2.42;
    const pulpTopY = (this.currentToothType === 'canine') ? 1.28 : 1.12;

    // --- 1. TAMBAL GIGI (FILLING) ---
    this.treatFillingGroup = new THREE.Group();

    // Kavitas bersih (setelah karies dibersihkan)
    const cavityShape = new THREE.Shape();
    cavityShape.moveTo(-0.24, 1.52);
    cavityShape.bezierCurveTo(-0.34, 1.2, -0.28, 0.98, 0.0, 0.94);
    cavityShape.bezierCurveTo(0.28, 0.98, 0.34, 1.2, 0.24, 1.52);
    cavityShape.closePath();
    this.treatCavityMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(cavityShape),
      new THREE.MeshStandardMaterial({ color: 0xd6c79c, roughness: 0.7, side: THREE.DoubleSide })
    );
    this.treatCavityMesh.position.set(0, 0, 0.029);
    this.treatFillingGroup.add(this.treatCavityMesh);

    // Tambalan Resin Komposit (sewarna gigi bersih)
    this.treatCompositeMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(cavityShape),
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.14, clearcoat: 0.95, emissive: 0xbae6fd, emissiveIntensity: 0.12, side: THREE.DoubleSide })
    );
    this.treatCompositeMesh.position.set(0, 0, 0.032);
    this.treatFillingGroup.add(this.treatCompositeMesh);

    // Lampu LED Light-Cure Biru
    this.treatCureLightGroup = new THREE.Group();
    const wandTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.55, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.4 })
    );
    wandTip.position.set(0, 2.35, 0.12);
    const blueBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 1.15, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
    );
    blueBeam.position.set(0, 1.75, 0.12);
    this.treatCureLightGroup.add(wandTip, blueBeam);
    this.treatFillingGroup.add(this.treatCureLightGroup);

    this.treatmentGroup.add(this.treatFillingGroup);

    // --- 2. PERAWATAN SALURAN AKAR (ROOT CANAL) ---
    this.treatRctGroup = new THREE.Group();

    // Lubang akses mahkota ke atap pulpa
    const accessShape = new THREE.Shape();
    accessShape.moveTo(-0.14, 1.65);
    accessShape.lineTo(-0.14, 0.95);
    accessShape.lineTo(0.14, 0.95);
    accessShape.lineTo(0.14, 1.65);
    accessShape.closePath();
    this.treatAccessHole = new THREE.Mesh(
      new THREE.ShapeGeometry(accessShape),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75, side: THREE.DoubleSide })
    );
    this.treatAccessHole.position.set(0, 0, 0.029);
    this.treatRctGroup.add(this.treatAccessHole);

    // Jarum K-File Endodontik (beranimasi naik turun di saluran akar)
    this.treatEndoFileGroup = new THREE.Group();
    const fileHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.08, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 })
    );
    fileHandle.position.set(isTwoRooted ? -0.22 : 0, 2.05, 0.05);
    const fileNeedle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.008, 3.4, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    fileNeedle.position.set(isTwoRooted ? -0.22 : 0, 0.2, 0.05);
    if (isTwoRooted) {
      fileHandle.rotation.z = 0.08;
      fileNeedle.rotation.z = 0.08;
    }
    this.treatEndoFileGroup.add(fileHandle, fileNeedle);
    this.treatRctGroup.add(this.treatEndoFileGroup);

    // Pengisian Saluran Akar dengan Gutta-Percha (oranye-merah muda)
    this.treatGuttaPerchaGroup = new THREE.Group();
    const gpMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.35,
      emissive: 0xe11d48,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide
    });
    if (isTwoRooted) {
      const gpCurveL = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, 0.95, 0.032),
        new THREE.Vector3(-0.34, 0.15, 0.032),
        new THREE.Vector3(-0.46, -1.0, 0.032),
        new THREE.Vector3(-0.42, -2.42, 0.032)
      ]);
      const gpCurveR = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.14, 0.95, 0.032),
        new THREE.Vector3(0.32, 0.15, 0.032),
        new THREE.Vector3(0.44, -1.0, 0.032),
        new THREE.Vector3(0.40, -2.35, 0.032)
      ]);
      this.treatGuttaPerchaGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(gpCurveL, 24, 0.065, 8, false), gpMat),
        new THREE.Mesh(new THREE.TubeGeometry(gpCurveR, 24, 0.06, 8, false), gpMat)
      );
    } else {
      const gpCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, pulpTopY - 0.1, 0.032),
        new THREE.Vector3(0, 0.0, 0.032),
        new THREE.Vector3(0, apexY + 0.08, 0.032)
      ]);
      this.treatGuttaPerchaGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(gpCurve, 24, 0.075, 8, false), gpMat)
      );
    }
    this.treatRctGroup.add(this.treatGuttaPerchaGroup);

    // Tambalan Permanen / Mahkota Penutup
    this.treatCrownSeal = new THREE.Mesh(
      new THREE.ShapeGeometry(accessShape),
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.14, clearcoat: 0.95, side: THREE.DoubleSide })
    );
    this.treatCrownSeal.position.set(0, 0, 0.034);
    this.treatRctGroup.add(this.treatCrownSeal);

    this.treatmentGroup.add(this.treatRctGroup);

    // --- 3. CABUT GIGI (EXTRACTION) ---
    this.treatExtractionGroup = new THREE.Group();

    // Noda kerusakan berat pada mahkota utuh sebelum dicabut
    this.treatSevereDamage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.46, 1),
      new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.95 })
    );
    this.treatSevereDamage.position.set(0.1, 1.55, 0.45);
    this.treatSevereDamage.scale.set(1.2, 0.85, 0.9);
    this.treatExtractionGroup.add(this.treatSevereDamage);

    // Kasa steril putih di atas soket gusi setelah pencabutan
    const gauzeGeom = new THREE.CylinderGeometry(0.85, 0.92, 0.42, 24);
    this.treatGauzeMesh = new THREE.Mesh(
      gauzeGeom,
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
    );
    this.treatGauzeMesh.position.set(0, 0.12, 0);
    this.treatGauzeMesh.scale.set(1.05, 1.0, 0.85);
    this.treatExtractionGroup.add(this.treatGauzeMesh);

    this.treatmentGroup.add(this.treatExtractionGroup);
    this.treatmentGroup.visible = (this.appMode === 'treatment');
  }

  setTreatmentStep(procedureId, stepIdx) {
    this.treatmentProcedure = procedureId;
    this.treatmentStep = stepIdx;
    this.resetMaterialVisuals();

    if (this.treatFillingGroup) this.treatFillingGroup.visible = (procedureId === 'filling');
    if (this.treatRctGroup) this.treatRctGroup.visible = (procedureId === 'root_canal');
    if (this.treatExtractionGroup) this.treatExtractionGroup.visible = (procedureId === 'extraction');

    if (procedureId === 'filling') {
      this.updateViewMode('cross_section');
      this.cariesGroup.visible = (stepIdx === 0);
      this.setCariesStage(stepIdx === 0 ? 2 : 0);
      if (this.treatCavityMesh) this.treatCavityMesh.visible = (stepIdx === 1);
      if (this.treatCompositeMesh) this.treatCompositeMesh.visible = (stepIdx >= 2);
      if (this.treatCureLightGroup) this.treatCureLightGroup.visible = (stepIdx === 3);
    } else if (procedureId === 'root_canal') {
      this.updateViewMode('cross_section');
      this.cariesGroup.visible = (stepIdx <= 1);
      this.setCariesStage(stepIdx === 0 ? 3 : (stepIdx === 1 ? 2 : 0));
      if (this.treatAccessHole) this.treatAccessHole.visible = (stepIdx <= 2);
      if (this.treatEndoFileGroup) this.treatEndoFileGroup.visible = (stepIdx === 1);
      if (this.treatGuttaPerchaGroup) this.treatGuttaPerchaGroup.visible = (stepIdx >= 2);
      if (this.treatCrownSeal) this.treatCrownSeal.visible = (stepIdx === 3);
    } else if (procedureId === 'extraction') {
      this.updateViewMode('full');
      this.cariesGroup.visible = false;
      this.setCariesStage(0);

      if (stepIdx === 0) {
        this.extractionTargetLift = 0;
        if (this.matGum) {
          this.matGum.color.setHex(0xdc2626);
          this.matGum.emissive.setHex(0x7f1d1d);
          this.matGum.emissiveIntensity = 0.35;
        }
        if (this.treatSevereDamage) this.treatSevereDamage.visible = true;
        if (this.treatGauzeMesh) this.treatGauzeMesh.visible = false;
      } else if (stepIdx === 1) {
        this.extractionTargetLift = 0.35;
        if (this.treatSevereDamage) this.treatSevereDamage.visible = true;
        if (this.treatGauzeMesh) this.treatGauzeMesh.visible = false;
      } else if (stepIdx === 2) {
        this.extractionTargetLift = 2.35;
        if (this.treatSevereDamage) this.treatSevereDamage.visible = true;
        if (this.treatGauzeMesh) this.treatGauzeMesh.visible = false;
      } else {
        this.extractionTargetLift = 2.6;
        if (this.meshCrownFull) this.meshCrownFull.visible = false;
        if (this.rootGroupFull) this.rootGroupFull.visible = false;
        if (this.treatSevereDamage) this.treatSevereDamage.visible = false;
        if (this.treatGauzeMesh) this.treatGauzeMesh.visible = true;
      }
    }

    this.frameModeView();
  }

  /**
   * MODEL SIKAT GIGI 3D ANIMASI UNTUK MODE PANDUAN 2 MENIT (SUDUT 45 DERAJAT)
   */
  buildGuideToothbrush3D() {
    while (this.guideBrushGroup.children.length > 0) {
      this.guideBrushGroup.remove(this.guideBrushGroup.children[0]);
    }

    const brushHolder = new THREE.Group();

    const matHandle = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.2,
      clearcoat: 0.8
    });
    const matHead = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.3
    });
    const matBristle = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.5
    });

    const headGeom = new THREE.BoxGeometry(0.95, 0.16, 0.38);
    const meshHead = new THREE.Mesh(headGeom, matHead);
    brushHolder.add(meshHead);

    const handleGeom = new THREE.CylinderGeometry(0.08, 0.11, 2.2, 16);
    const meshHandle = new THREE.Mesh(handleGeom, matHandle);
    meshHandle.rotation.z = Math.PI / 2;
    meshHandle.position.x = 1.45;
    brushHolder.add(meshHandle);

    for (let r = -0.36; r <= 0.36; r += 0.12) {
      for (let c = -0.10; c <= 0.10; c += 0.10) {
        const bGeom = new THREE.CylinderGeometry(0.022, 0.028, 0.28, 8);
        const bMesh = new THREE.Mesh(bGeom, matBristle);
        bMesh.rotation.x = Math.PI / 2;
        bMesh.position.set(r, c, -0.20);
        brushHolder.add(bMesh);
      }
    }

    brushHolder.rotation.x = Math.PI / 4;
    this.guideBrushMesh = brushHolder;
    this.guideBrushGroup.add(brushHolder);
    this.guideBrushGroup.position.set(0.3, 0.35, 1.48);
    this.guideBrushGroup.visible = false;
    this.guideSubPhaseStartTime = performance.now();
  }

  setGuideQuadrant(quadrantIndex) {
    this.activeQuadrant = quadrantIndex;
    this.guideSubPhaseStartTime = performance.now();
    this.highlightArchQuadrant(quadrantIndex);

    // Kanan/Kiri = sudut pandang pasien: sisi kanan pasien berada di -X (lihat highlightArchQuadrant)
    const cameraAngles = [
      // Kuadran 0 (KA - Kanan Atas pasien, -X): menyorot lengkung rahang atas kanan
      { cam: new THREE.Vector3(-3.8, 1.85, 5.5), look: new THREE.Vector3(-0.65, 0.55, 0.5) },
      // Kuadran 1 (KiA - Kiri Atas pasien, +X): menyorot permukaan luar, dalam & kunyah rahang atas kiri
      { cam: new THREE.Vector3(3.8, 1.95, 5.5), look: new THREE.Vector3(0.65, 0.55, 0.4) },
      // Kuadran 2 (KiB - Kiri Bawah pasien, +X): menyorot lengkung rahang bawah kiri
      { cam: new THREE.Vector3(3.7, 0.55, 5.6), look: new THREE.Vector3(0.65, -0.55, 0.5) },
      // Kuadran 3 (KB - Kanan Bawah pasien & Lidah, -X): menyorot rahang bawah kanan sekaligus permukaan lidah
      { cam: new THREE.Vector3(-3.4, 1.45, 5.6), look: new THREE.Vector3(-0.35, -0.45, 0.5) }
    ];
    const target = cameraAngles[quadrantIndex] || cameraAngles[0];
    this.animateCameraResponsive(target.cam, target.look, target.look, 2.9, 1.8);
  }

  resetCamera() {
    // Kembali ke sudut pandang bawaan mode aktif (rahang, kuadran panduan, stadium karies, plak, anatomi)
    this.frameModeView();

    this.selectedPartId = null;
    this.clearHighlight();
    if (window.dentalAudio) window.dentalAudio.playWhoosh();
  }

  highlightPart(partId) {
    this.clearHighlight();

    // Simpan warna emissive asli PER MATERIAL (bukan per mesh), karena beberapa mesh
    // berbagi material yang sama (mis. matGum dipakai gusi utuh, belahan & penampang).
    // Menyimpan per mesh menyebabkan mesh kedua merekam warna yang sudah tersorot,
    // sehingga sorotan tidak pernah hilang saat dibersihkan.
    this.interactiveMeshes.forEach(mesh => {
      if (!mesh.userData || mesh.userData.partId !== partId) return;
      const mat = mesh.material;
      if (!mat || !mat.emissive || this.highlightedMaterials.has(mat)) return;
      this.highlightedMaterials.set(mat, {
        hex: mat.emissive.getHex(),
        intensity: mat.emissiveIntensity || 0
      });
      mat.emissive.setHex(0x0284c7);
      mat.emissiveIntensity = 0.55;
    });

    this.hotspots.forEach(h => {
      if (h.element) {
        h.element.classList.toggle('active', h.id === partId);
      }
    });
  }

  clearHighlight() {
    this.highlightedMaterials.forEach((orig, mat) => {
      mat.emissive.setHex(orig.hex);
      mat.emissiveIntensity = orig.intensity;
    });
    this.highlightedMaterials.clear();

    this.hotspots.forEach(h => {
      if (h.element) h.element.classList.remove('active');
    });
  }

  setAppMode(mode) {
    this.appMode = mode;

    // Tampilkan archGroup pada mode 'arch' (Landing Page) DAN 'guide' (Panduan 2 Menit Full Rahang + Lidah)
    const useFullArch = (mode === 'arch' || mode === 'guide');
    this.archGroup.visible = useFullArch;
    this.toothGroup.visible = !useFullArch;

    // Reset visibilitas grup mode khusus & material
    this.plaqueGroup.visible = false;
    this.cariesGroup.visible = false;
    this.habitsGroup.visible = false;
    this.treatmentGroup.visible = false;
    this.guideBrushGroup.visible = false;
    this.setCariesStage(0);
    this.resetMaterialVisuals();
    this.setArchJawOpenState(mode === 'guide');

    const brushCursor = document.getElementById('brush-cursor-indicator');
    if (brushCursor) brushCursor.style.display = 'none';

    if (mode === 'arch') {
      this.controls.enabled = true;
      this.controls.autoRotate = true;
      this.highlightArchToothType(null);
      this.frameModeView();
    } else if (mode === 'clean') {
      this.cleanTool = 'brush';
      this.updateViewMode('full');
      this.plaqueGroup.visible = true;
      this.controls.autoRotate = false;
      this.controls.enabled = false;
      this.toothGroup.rotation.set(0, 0, 0);
      this.frameModeView();
    } else if (mode === 'caries') {
      this.updateViewMode('cross_section');
      this.cariesGroup.visible = true;
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.toothGroup.rotation.set(0, 0, 0);
      this.frameModeView();
    } else if (mode === 'habits') {
      this.updateViewMode('full');
      this.habitsGroup.visible = true;
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.toothGroup.rotation.set(0, 0, 0);
      this.frameModeView();
    } else if (mode === 'symptoms') {
      this.updateViewMode('cross_section');
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.toothGroup.rotation.set(0, 0, 0);
      this.frameModeView();
    } else if (mode === 'treatment') {
      this.treatmentGroup.visible = true;
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.toothGroup.rotation.set(0, 0, 0);
      this.frameModeView();
    } else if (mode === 'guide') {
      this.archGroup.position.set(0, 0, 0);
      this.guideBrushGroup.visible = true;
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.setGuideQuadrant(0);
    } else if (mode === 'quiz') {
      this.updateViewMode('cross_section');
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.clearHighlight();
      this.frameAnatomyView();
    } else {
      // mode === 'explore'
      this.controls.autoRotate = false;
      this.controls.enabled = true;
      this.frameAnatomyView();
    }

    this.updateHotspotsVisibility();
  }

  setCleanTool(tool) {
    this.cleanTool = tool;
    if (this.appMode === 'clean') {
      this.controls.enabled = (tool !== 'brush');
    }
  }

  /**
   * Mesh interaktif yang BENAR-BENAR tampil di layar. Raycaster Three.js tidak memeriksa
   * visibilitas, dan mesh anak (mis. akar di rootGroupFull) tetap visible=true walau grup
   * induknya disembunyikan. Tanpa ini, akar 3D utuh yang tak terlihat ikut terkena klik di
   * mode Penampang dan 'menutupi' Dentin/Pulpa (jawaban kuis jadi salah).
   */
  getRaycastableMeshes() {
    return this.interactiveMeshes.filter(m => {
      for (let o = m; o; o = o.parent) {
        if (!o.visible) return false;
      }
      return true;
    });
  }

  // --- EVENT HANDLING ---
  setupEvents() {
    window.addEventListener('resize', () => this.onWindowResize());

    const dom = this.renderer.domElement;

    dom.addEventListener('mousemove', (e) => {
      const brushCursor = document.getElementById('brush-cursor-indicator');
      if (brushCursor) {
        if (this.appMode === 'clean' && this.cleanTool === 'brush') {
          brushCursor.style.display = 'block';
          brushCursor.style.left = `${e.clientX}px`;
          brushCursor.style.top = `${e.clientY}px`;
        } else {
          brushCursor.style.display = 'none';
        }
      }

      if (this.appMode === 'clean') {
        if (this.cleanTool === 'brush' && this.isBrushing) {
          this.brushAtScreenPoint(e.clientX, e.clientY);
        }
        return;
      }

      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      // Hover di mode Kerangka Rahang 3D (Landing Page)
      if (this.appMode === 'arch') {
        const intersects = this.raycaster.intersectObjects(this.archToothMeshes, false);
        if (intersects.length > 0) {
          const hitType = intersects[0].object.userData.toothType;
          if (this.hoveredPartId !== hitType) {
            this.hoveredPartId = hitType;
            dom.style.cursor = 'pointer';
            this.highlightArchToothType(hitType);
            if (this.onToothTypeHoverCallback) this.onToothTypeHoverCallback(hitType);
            if (window.dentalAudio) window.dentalAudio.playHover();
          }
        } else if (this.hoveredPartId !== null) {
          this.hoveredPartId = null;
          dom.style.cursor = 'default';
          this.highlightArchToothType(null);
          if (this.onToothTypeHoverCallback) this.onToothTypeHoverCallback(null);
        }
        return;
      }

      if (this.appMode !== 'explore' && this.appMode !== 'quiz') return;

      const visibleMeshes = this.getRaycastableMeshes();
      const intersects = this.raycaster.intersectObjects(visibleMeshes, true);

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        const partId = hit.userData.partId;

        if (this.hoveredPartId !== partId) {
          this.hoveredPartId = partId;
          dom.style.cursor = 'pointer';
          if (window.dentalAudio) window.dentalAudio.playHover();
        }
      } else {
        if (this.hoveredPartId !== null) {
          this.hoveredPartId = null;
          dom.style.cursor = 'default';
        }
      }
    });

    dom.addEventListener('mousedown', (e) => {
      if (this.appMode === 'clean' && this.cleanTool === 'brush') {
        this.isBrushing = true;
        this.brushAtScreenPoint(e.clientX, e.clientY);
      }
    });

    window.addEventListener('mouseup', () => {
      this.isBrushing = false;
    });

    dom.addEventListener('click', (e) => {
      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);

      // Klik pada salah satu gigi di Kerangka Rahang 3D (Landing Page)
      if (this.appMode === 'arch') {
        const intersects = this.raycaster.intersectObjects(this.archToothMeshes, false);
        if (intersects.length > 0) {
          const hitType = intersects[0].object.userData.toothType;
          if (hitType && this.onToothTypeSelectCallback) {
            this.onToothTypeSelectCallback(hitType);
          }
        }
        return;
      }

      if (this.appMode !== 'explore' && this.appMode !== 'quiz') return;

      const visibleMeshes = this.getRaycastableMeshes();
      const intersects = this.raycaster.intersectObjects(visibleMeshes, true);

      if (intersects.length > 0) {
        const hit = intersects[0].object;
        if (hit.userData && hit.userData.partId) {
          this.selectPart(hit.userData.partId);
        }
      }
    });

    dom.addEventListener('touchstart', (e) => {
      if (this.appMode === 'clean' && this.cleanTool === 'brush' && e.touches.length === 1) {
        this.isBrushing = true;
        this.brushAtScreenPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    dom.addEventListener('touchmove', (e) => {
      if (this.appMode === 'clean' && this.cleanTool === 'brush' && this.isBrushing && e.touches.length === 1) {
        this.brushAtScreenPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.isBrushing = false;
    });
  }

  onWindowResize() {
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  animate() {
    requestAnimationFrame(this.animate);

    if (this.isCameraAnimating) {
      this.cameraAnimProgress += 0.045;
      const t = Math.min(1.0, this.cameraAnimProgress);
      const ease = 1 - Math.pow(1 - t, 3);

      this.camera.position.lerpVectors(this.cameraStartPos, this.cameraTargetPos, ease);
      this.controls.target.lerpVectors(this.controlsStartTarget, this.controlsTargetPos, ease);

      if (t >= 1.0) {
        this.isCameraAnimating = false;
      }
    }

    this.controls.update();

    // Animasi mengambang halus (Antigravity float) pada kerangka rahang 3D di Landing Page
    if (this.appMode === 'arch' && this.archGroup.visible) {
      const floatT = performance.now() * 0.0018;
      this.archGroup.position.y = Math.sin(floatT) * 0.08;
    }

    // Animasi denyut abses pada Simulasi Karies Stadium 3
    if (this.appMode === 'caries' && this.cariesStage === 3 && this.meshAbscessMesial) {
      const pulse = 1.0 + Math.sin(performance.now() * 0.006) * 0.14;
      this.meshAbscessMesial.scale.set(1.15 * pulse, 0.9 * pulse, 0.65 * pulse);
      if (this.meshAbscessDistal) {
        this.meshAbscessDistal.scale.set(1.1 * pulse, 0.85 * pulse, 0.65 * pulse);
      }
    }

    // Animasi sikat gigi 3D pada Seluruh Kerangka Gigi & Lidah di setiap Kuadran (Panduan 2 Menit)
    if (this.appMode === 'guide' && this.guideBrushGroup.visible && this.guideBrushMesh) {
      const now = performance.now();
      const elapsedSec = (now - (this.guideSubPhaseStartTime || 0)) / 1000;
      const t = now * 0.0055;

      // Reset rotasi & skala grup sebelum menerapkan orientasi spesifik kuadran
      // (Perkecil sedikit ukuran sikat menjadi 0.72x agar proporsional dengan lengkung 32 gigi)
      this.guideBrushGroup.scale.set(0.72, 0.72, 0.72);
      this.guideBrushGroup.rotation.set(0, 0, 0);
      this.guideBrushMesh.rotation.set(0, 0, 0);
      if (this.meshTongue) {
        this.meshTongue.material.emissiveIntensity = 0.15;
      }

      // Helper posisi pada kurva lengkung rahang: angle Theta (0.15 depan s/d 1.48 geraham belakang)
      const getArchPoint = (side, angle, radialOffset, yLevel, archScale = 1.0) => {
        const theta = side * angle;
        const rX = 2.15 * archScale + radialOffset;
        const rZ = 2.35 * archScale + radialOffset;
        return {
          x: Math.sin(theta) * rX,
          y: yLevel,
          z: Math.cos(theta) * rZ - 0.35 * archScale,
          theta
        };
      };

      if (this.activeQuadrant === 0) {
        // =========================================================================
        // KUADRAN 1: KANAN ATAS (side = +1, Upper Jaw)
        // Arah pegangan sikat gigi alami: Gagang selalu menjulur KELUAR dari mulut (+Z depan),
        // sedangkan kepala sikat masuk ke sisi kanan rahang atas!
        // =========================================================================
        const phase = elapsedSec % 10.0; // 6s menyikat batas gusi miring 45° -> 4s maju-mundur di permukaan kunyah atas
        const archAngle = 0.78 + Math.sin(t * 0.45) * 0.56;

        if (phase < 6.0) {
          // Fase A: Permukaan luar kanan atas — gagang mengarah keluar mulut ke depan (+Z), bulu miring 45° ke gusi atas
          const cycle = (t * 1.3) % (Math.PI * 2);
          const sweepDown = Math.max(0, Math.sin(cycle)) * 0.24;
          const pt = getArchPoint(1, archAngle, 0.44, 0.86 - sweepDown, 1.0);
          this.guideBrushGroup.position.set(
            pt.x + Math.cos(t * 1.6) * 0.04,
            pt.y,
            pt.z + Math.sin(t * 1.6) * 0.04
          );
          // Balik scale.x = -0.72 agar gagang sikat menjulur ke arah DEPAN MULUT (+Z), bukan masuk ke tenggorokan!
          this.guideBrushGroup.scale.set(-0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = pt.theta;
          // Bulu sikat (-Z) menghadap gigi dan dimiringkan 45° ke atas (+Y) menuju gusi atas lalu menyapu turun
          this.guideBrushMesh.rotation.x = Math.PI / 4 - sweepDown * 0.85;
          this.guideBrushMesh.rotation.z = Math.sin(t * 1.6) * 0.04;
        } else {
          // Fase B: Permukaan kunyah (Occlusal) gigi geraham kanan atas — gagang menjulur keluar mulut (+Z)
          const chewAngle = 1.05 + Math.sin(t * 2.4) * 0.35;
          const pt = getArchPoint(1, chewAngle, 0.0, 0.32, 1.0);
          this.guideBrushGroup.position.set(pt.x, pt.y, pt.z);
          this.guideBrushGroup.scale.set(-0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = pt.theta;
          // Bulu menghadap KE ATAS (+Y) menempel ke permukaan kunyah rahang atas
          this.guideBrushMesh.rotation.x = Math.PI / 2;
        }

      } else if (this.activeQuadrant === 1) {
        // =========================================================================
        // KUADRAN 2: KIRI ATAS (side = -1, Upper Jaw)
        // Arah pegangan sikat gigi alami: Gagang selalu menjulur KELUAR dari mulut (+Z depan),
        // sedangkan kepala sikat masuk ke sisi kiri rahang atas!
        // =========================================================================
        const phase = elapsedSec % 12.0; // 4s Permukaan Luar -> 4s Permukaan Dalam -> 4s Permukaan Kunyah
        const archAngle = 0.78 + Math.sin(t * 0.5) * 0.55;

        if (phase < 4.0) {
          // Fase A: Permukaan Luar (Bukal / Dekat Pipi) Kiri Atas — dengan scale positif (+0.72),
          // rotasi Y negatif (pt.theta < 0) otomatis membuat gagang (+X) menjulur keluar ke depan mulut (+Z)!
          const cycle = (t * 1.3) % (Math.PI * 2);
          const sweepDown = Math.max(0, Math.sin(cycle)) * 0.22;
          const pt = getArchPoint(-1, archAngle, 0.44, 0.86 - sweepDown, 1.0);
          this.guideBrushGroup.position.set(pt.x, pt.y, pt.z);
          this.guideBrushGroup.scale.set(0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = pt.theta;
          this.guideBrushMesh.rotation.x = Math.PI / 4 - sweepDown * 0.85;
          this.guideBrushMesh.rotation.z = Math.sin(t * 1.5) * 0.04;
        } else if (phase < 8.0) {
          // Fase B: Permukaan Dalam (Palatal / Dekat Langit-Langit) Kiri Atas — gagang tetap keluar dari depan mulut (+Z)!
          const cycle = (t * 1.3) % (Math.PI * 2);
          const sweepDown = Math.max(0, Math.sin(cycle)) * 0.20;
          const pt = getArchPoint(-1, archAngle, -0.45, 0.82 - sweepDown, 1.0);
          this.guideBrushGroup.position.set(pt.x, pt.y, pt.z);
          // Memakai scale.x = -0.72 + rotasi (pt.theta + Math.PI) menjaga bulu menghadap dinding dalam gigi
          // sekaligus membuat gagang sikat menjulur KELUAR dari mulut (+Z)!
          this.guideBrushGroup.scale.set(-0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = pt.theta + Math.PI;
          this.guideBrushMesh.rotation.x = Math.PI / 4 - sweepDown * 0.75;
        } else {
          // Fase C: Permukaan Kunyah (Occlusal) Geraham Kiri Atas — gagang menjulur keluar ke depan mulut (+Z)
          const chewAngle = 1.05 + Math.sin(t * 2.4) * 0.35;
          const pt = getArchPoint(-1, chewAngle, 0.0, 0.32, 1.0);
          this.guideBrushGroup.position.set(pt.x, pt.y, pt.z);
          this.guideBrushGroup.scale.set(0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = pt.theta;
          // Bulu menghadap KE ATAS (+Y) menempel pada permukaan kunyah rahang atas
          this.guideBrushMesh.rotation.x = Math.PI / 2;
        }

      } else if (this.activeQuadrant === 2) {
        // =========================================================================
        // KUADRAN 3: KIRI BAWAH (side = -1, Lower Jaw)
        // Arah pegangan sikat gigi alami: Gagang selalu menjulur KELUAR dari mulut (+Z depan)!
        // =========================================================================
        const archAngle = 0.78 + Math.sin(t * 0.45) * 0.56;
        const rawCycle = (elapsedSec * 0.85) % 1.0;
        let yPos, radialOut, wristRollX;

        if (rawCycle < 0.72) {
          const p = rawCycle / 0.72;
          const easeP = 1 - Math.pow(1 - p, 2);
          yPos = -0.88 + easeP * 0.44;
          radialOut = 0.42;
          wristRollX = -Math.PI / 4 + easeP * 0.48;
        } else {
          const r = (rawCycle - 0.72) / 0.28;
          yPos = -0.44 - r * 0.44;
          radialOut = 0.42 + Math.sin(r * Math.PI) * 0.16;
          wristRollX = -Math.PI / 4 + (1 - r) * 0.48;
        }

        const pt = getArchPoint(-1, archAngle, radialOut, yPos, 0.95);
        this.guideBrushGroup.position.set(pt.x, pt.y, pt.z);
        // Scale positif (+0.72) di sisi kiri (pt.theta < 0) membuat gagang sikat menjulur keluar ke depan mulut (+Z)
        this.guideBrushGroup.scale.set(0.72, 0.72, 0.72);
        this.guideBrushGroup.rotation.y = pt.theta;
        this.guideBrushMesh.rotation.x = wristRollX;

      } else {
        // =========================================================================
        // KUADRAN 4: KANAN BAWAH & LIDAH (side = +1, Lower Jaw + Tongue Sweep)
        // Arah pegangan sikat gigi alami: Gagang selalu menjulur KELUAR dari mulut (+Z depan)!
        // =========================================================================
        const phase = elapsedSec % 10.0; // 5.5s menyikat sisi kanan bawah -> 4.5s menyikat permukaan lidah dari belakang ke depan
        if (phase < 5.5) {
          // Fase A: Sisi Kanan Bawah — gagang menjulur keluar ke depan mulut (+Z) dengan scale.x = -0.72
          const archAngle = 0.80 + Math.sin(t * 0.5) * 0.56;
          const rawCycle = (elapsedSec * 0.85) % 1.0;
          const p = (rawCycle < 0.72) ? (rawCycle / 0.72) : (1 - (rawCycle - 0.72) / 0.28);
          const radialLift = (rawCycle >= 0.72) ? Math.sin(((rawCycle - 0.72) / 0.28) * Math.PI) * 0.16 : 0;
          const pt = getArchPoint(1, archAngle, 0.42 + radialLift, -0.88 + p * 0.44, 0.95);
          this.guideBrushGroup.position.set(pt.x, pt.y, pt.z);
          this.guideBrushGroup.scale.set(-0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = pt.theta;
          // Bulu miring 45° ke arah gusi bawah (-Y) lalu menyapu naik ke mahkota
          this.guideBrushMesh.rotation.x = -Math.PI / 4 + p * 0.48;
        } else {
          // Fase B: Menyikat Permukaan Lidah 3D dari Belakang ke Depan
          // Gagang sikat dipegang dari DEPAN MULUT (+Z) sedikit menyerong agar natural seperti tangan kanan menyikat lidah!
          if (this.meshTongue) {
            this.meshTongue.material.emissiveIntensity = 0.35;
          }
          const sweepCycle = ((phase - 5.5) / 1.5) % 1.0;
          let zTongue, yTongue;
          if (sweepCycle < 0.75) {
            // Sapuan aktif menempel di atas permukaan lidah dari belakang (z = -0.15) ditarik keluar ke ujung depan (z = 1.25)
            const sp = sweepCycle / 0.75;
            zTongue = -0.15 + sp * 1.40;
            yTongue = -0.36 - sp * 0.08;
          } else {
            // Angkat sikat ke atas saat kembali ke pangkal lidah belakang
            const rp = (sweepCycle - 0.75) / 0.25;
            zTongue = 1.25 - rp * 1.40;
            yTongue = -0.40 + Math.sin(rp * Math.PI) * 0.24;
          }
          this.guideBrushGroup.position.set(0.0, yTongue, zTongue);
          // Putar grup Y = -0.42 * Math.PI agar gagang sikat menjulur KELUAR ke arah depan mulut (+Z, agak menyerong kanan depan)
          this.guideBrushGroup.scale.set(0.72, 0.72, 0.72);
          this.guideBrushGroup.rotation.y = -Math.PI * 0.42;
          // Bulu sikat menghadap LURUS KE BAWAH (-Y) menyentuh permukaan atas lidah
          this.guideBrushMesh.rotation.x = -Math.PI / 2 + 0.12;
        }
      }

      // Animasi di atas disusun dari sudut pandang penonton (kanan = +X). Agar sesuai konvensi
      // kedokteran gigi (kanan/kiri PASIEN, kanan pasien = -X), seluruh gerakan sikat dicerminkan
      // terhadap bidang YZ: posisi x, rotasi y, dan skala x dinegasikan. Arah gagang (keluar mulut,
      // +Z) dan kemiringan bulu 45° tetap terjaga.
      this.guideBrushGroup.position.x *= -1;
      this.guideBrushGroup.rotation.y *= -1;
      this.guideBrushGroup.scale.x *= -1;
    }

    // Animasi Mode Simulasi Kebiasaan (perisai kilau fluoride berputar pelan)
    if (this.appMode === 'habits' && this.habitShieldMesh && this.habitShieldMesh.visible) {
      this.habitShieldMesh.rotation.y = performance.now() * 0.0008;
    }

    // Animasi Mode Cek Keluhan saat kondisi Stadium 3 (abses berdenyut)
    if (this.appMode === 'symptoms' && this.cariesStage === 3 && this.meshAbscessMesial) {
      const pulse = 1.0 + Math.sin(performance.now() * 0.006) * 0.14;
      this.meshAbscessMesial.scale.set(1.15 * pulse, 0.9 * pulse, 0.65 * pulse);
      if (this.meshAbscessDistal) {
        this.meshAbscessDistal.scale.set(1.1 * pulse, 0.85 * pulse, 0.65 * pulse);
      }
    }

    // Animasi Mode Perjalanan Perawatan 3D
    if (this.appMode === 'treatment' && this.treatmentGroup.visible) {
      const now = performance.now();

      // Light-cure biru berdenyut lembut pada Tambal Gigi Langkah 4
      if (this.treatmentProcedure === 'filling' && this.treatCureLightGroup && this.treatCureLightGroup.visible) {
        const beam = this.treatCureLightGroup.children[1];
        if (beam) {
          beam.material.opacity = 0.25 + Math.sin(now * 0.008) * 0.18;
        }
      }

      // Jarum K-File naik-turun membersihkan saluran akar pada Saluran Akar Langkah 2
      if (this.treatmentProcedure === 'root_canal' && this.treatEndoFileGroup && this.treatEndoFileGroup.visible) {
        this.treatEndoFileGroup.position.y = Math.sin(now * 0.008) * 0.18;
      }

      // Animasi goyangan & pengangkatan gigi pada Cabut Gigi
      if (this.treatmentProcedure === 'extraction') {
        this.extractionLift += (this.extractionTargetLift - this.extractionLift) * 0.08;
        const wiggle = (this.treatmentStep === 1) ? Math.sin(now * 0.01) * 0.06 : 0;

        if (this.meshCrownFull) {
          this.meshCrownFull.position.y = 0.85 + this.extractionLift;
          this.meshCrownFull.rotation.z = wiggle;
        }
        if (this.rootGroupFull) {
          this.rootGroupFull.position.y = this.extractionLift;
          this.rootGroupFull.rotation.z = wiggle;
        }
        if (this.treatSevereDamage && this.treatSevereDamage.visible) {
          this.treatSevereDamage.position.y = 1.55 + this.extractionLift;
          this.treatSevereDamage.rotation.z = wiggle;
        }
      }
    }

    this.updateHotspotsProjection();
    this.updateParticles();

    this.renderer.render(this.scene, this.camera);
  }
}

window.Dental3DScene = Dental3DScene;
