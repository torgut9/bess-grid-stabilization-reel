/* ============================================================================
 *  HOW BATTERY STORAGE STABILIZES THE GRID (Grid-Scale BESS & The Duck Curve)
 *  Full-Bleed 3D Cel-Shaded Three.js World (1080x1920, 30 fps)
 *  100% Deterministic: ZERO Math.random(), ZERO Date.now(), ZERO rAF.
 * ============================================================================ */
(function (global) {
  "use strict";

  const C = global.CelStudio3D;
  const DURATION = 95.1;

  // --------------------------------------------------------------------------
  // 1. Continuous C1 / Quintic Camera Spline (Locked to Whisper Timestamps)
  //    Zero dead holds (>2.0s), zero obstacle/ground/river collisions.
  // --------------------------------------------------------------------------
  const CAM_KEYS = [
    // Hook (0.0 - 3.3s): Cutaway Living Room House at (-62, 0, 18) — lights dim/flicker at sunset
    { t: 0.0,  pos: [-62.0, 5.2, 34.5], look: [-62.0, 4.8, 17.0], fov: 54 },
    { t: 1.6,  pos: [-60.2, 5.5, 31.8], look: [-62.0, 5.0, 17.0], fov: 52 },
    { t: 3.2,  pos: [-58.0, 7.0, 33.0], look: [-59.0, 4.8, 15.0], fov: 54 },

    // Hook Part 2 (3.3 - 8.2s): Swoop to Solar Farm (-44, 0, -4) & stacked Duck Curve Monument as sun drops
    { t: 5.2,  pos: [-46.0, 11.5, 22.0], look: [-44.0, 5.2, -6.5], fov: 55 },
    { t: 8.1,  pos: [-42.0, 12.0, 21.0], look: [-44.0, 5.2, -6.5], fov: 55 },

    // Hook Part 3 (8.2 - 15.4s): High aerial sweep to City Skyline (88, 0, -4) — demand spike & blackout trip!
    { t: 10.2, pos: [54.0, 24.0, 36.0],  look: [84.0, 11.0, -3.0], fov: 58 },
    { t: 12.6, pos: [58.0, 21.0, 32.0],  look: [82.0, 9.5, -3.0],  fov: 56 },
    { t: 15.2, pos: [55.0, 23.0, 35.0],  look: [84.0, 10.5, -3.0], fov: 58 },

    // Beat 1: The Duck Curve (15.5 - 27.6s): Centered on vertical 9:16 Duck Curve Billboard + 3D Freq Dial (-44, 0, -6.5)
    { t: 17.2, pos: [-45.5, 8.6, 19.5],  look: [-44.0, 5.6, -6.5], fov: 55 },
    { t: 20.5, pos: [-44.0, 8.2, 18.2],  look: [-44.0, 5.6, -6.5], fov: 54 },
    { t: 23.8, pos: [-42.5, 7.6, 16.8],  look: [-44.0, 5.4, -6.5], fov: 54 },
    { t: 27.4, pos: [-41.5, 9.0, 18.2],  look: [-44.0, 5.5, -6.5], fov: 55 },

    // High aerial arc OVER river & transmission lines (y=25 >> pylon y=13.6) -> Gas Peaker Plant (4, 0, -10)
    { t: 28.3, pos: [-18.0, 25.0, 20.0], look: [-6.0, 6.0, -9.0],  fov: 56 },

    // Beat 2: Old Fix — Gas Peaker Plant (4, 0, -10) + Giant 3D Racing Clock (27.6 - 36.6s)
    { t: 29.6, pos: [-1.0, 10.2, 14.0],  look: [4.0, 5.2, -10.0],  fov: 55 },
    { t: 32.8, pos: [3.5, 9.4, 13.0],    look: [4.2, 5.2, -10.0],  fov: 54 },
    { t: 36.3, pos: [7.5, 11.2, 14.5],   look: [4.5, 5.2, -10.0],  fov: 55 },

    // High-front aerial arc OVER East Pylon (12, 3) -> Hero BESS Yard (28, 0, 4)
    { t: 37.4, pos: [17.0, 24.5, 28.0],  look: [24.0, 5.0, 1.0],   fov: 56 },

    // Beat 3: The Battery Fix — Hero BESS Yard (28, 0, 4) & <200ms Surge to City (36.6 - 52.8s)
    { t: 38.8, pos: [26.0, 12.2, 31.5],  look: [28.0, 4.6, 2.5],   fov: 56 },
    { t: 43.2, pos: [28.0, 10.8, 29.0],  look: [28.0, 4.8, 2.5],   fov: 55 },
    { t: 47.4, pos: [33.5, 11.8, 29.5],  look: [30.0, 4.8, 2.5],   fov: 55 },
    { t: 50.2, pos: [52.0, 21.0, 32.0],  look: [74.0, 9.0, -2.0],  fov: 58 },
    { t: 52.6, pos: [45.0, 17.5, 30.0],  look: [56.0, 7.0, 0.0],   fov: 56 },

    // Beat 4: Inside the Battery — Fly inside Hero Cutaway BESS Container (28, 0, 4) (52.8 - 68.9s)
    { t: 54.6, pos: [24.5, 4.2, 15.2],   look: [25.5, 2.8, 3.0],   fov: 54 },
    { t: 57.4, pos: [24.0, 3.8, 12.8],   look: [25.5, 2.7, 3.2],   fov: 54 },
    { t: 60.2, pos: [31.5, 3.8, 13.8],   look: [32.2, 2.7, 3.2],   fov: 54 },
    { t: 63.8, pos: [32.4, 3.9, 14.2],   look: [32.2, 2.7, 3.2],   fov: 54 },
    { t: 66.2, pos: [28.0, 4.8, 16.5],   look: [28.0, 2.8, 3.2],   fov: 56 },
    { t: 68.7, pos: [25.5, 8.5, 21.0],   look: [26.0, 3.2, 3.2],   fov: 56 },

    // Beat 5: The Daily Cycle (Arbitrage) — Noon Solar->BESS ($20) & 7PM BESS->City ($240) (68.9 - 82.5s)
    { t: 71.2, pos: [14.0, 16.0, 29.5],  look: [23.0, 4.0, 2.5],   fov: 56 },
    { t: 75.8, pos: [18.5, 15.0, 28.0],  look: [25.0, 4.2, 2.5],   fov: 56 },
    { t: 78.2, pos: [36.0, 24.0, 46.0],  look: [56.0, 6.5, 0.0],   fov: 60 },
    { t: 82.2, pos: [42.0, 25.0, 48.0],  look: [58.0, 7.0, 0.0],   fov: 60 },

    // Beat 6: Scale & Panoramic Sunset Recap (82.5 - 95.1s)
    // Diagonal southwest-to-northeast vantage frames Solar -> BESS Yard -> Pylons -> City Skyline!
    { t: 85.2, pos: [34.0, 26.0, 42.0],  look: [32.0, 3.5, -4.0],   fov: 58 },
    { t: 89.2, pos: [14.0, 38.0, 68.0],  look: [30.0, 5.5, -3.0],   fov: 62 },
    { t: 92.2, pos: [-8.0, 46.0, 92.0],  look: [28.0, 5.5, -4.0],   fov: 64 },
    { t: 95.1, pos: [-16.0, 48.0, 102.0], look: [28.0, 5.5, -4.0],  fov: 66 },
  ];

  // --------------------------------------------------------------------------
  // 2. Shared Deterministic Grid Physics & Telemetry State (Single Source of Truth!)
  //    Feeds 3D screens, 3D needles, city lights, power beads, AND 2D HUD pills.
  // --------------------------------------------------------------------------
  function computeGridState(t) {
    // Time-of-day sun height factor: 0 = sunset horizon, 1 = high noon
    let sunElev = 0.25;
    if (t < 8.5) {
      sunElev = C.lerp(0.45, 0.06, C.smoothstep((t - 0.5) / 7.0));
    } else if (t < 15.5) {
      sunElev = 0.08;
    } else if (t < 27.6) {
      // Duck curve sunset sink
      sunElev = C.lerp(0.75, 0.06, C.smoothstep((t - 18.2) / 7.5));
    } else if (t < 68.9) {
      // Crisp golden-blue daylight for Gas Peaker & BESS yard clarity
      sunElev = 0.55;
    } else if (t < 76.4) {
      // Noon solar charging ($20/MWh)
      sunElev = C.lerp(0.55, 1.0, C.smoothstep((t - 69.2) / 2.2));
    } else if (t < 82.5) {
      // 7 PM Peak sunset discharge ($240/MWh)
      sunElev = C.lerp(1.0, 0.14, C.smoothstep((t - 76.4) / 2.2));
    } else {
      // Golden hour panoramic finale
      sunElev = 0.24;
    }

    // Grid Frequency (Hz) — 50.00 Hz nominal
    let freqHz = 50.0;
    if (t >= 3.3 && t < 15.5) {
      // Hook crash -> blackout trip
      freqHz = C.lerp(50.0, 48.78, C.smoothstep((t - 4.0) / 8.2));
    } else if (t >= 15.5 && t < 27.6) {
      // Beat 1: Duck curve frequency slide 50.00 -> 49.40 -> 48.80 Hz
      if (t < 23.6) {
        freqHz = C.lerp(50.0, 49.55, C.smoothstep((t - 19.5) / 4.0));
      } else {
        freqHz = C.lerp(49.55, 48.80, C.smoothstep((t - 23.6) / 3.4));
      }
    } else if (t >= 27.6 && t < 36.6) {
      // Beat 2: Gas peaker too slow -> slides 49.40 -> 48.75 Hz
      freqHz = C.lerp(49.40, 48.75, C.smoothstep((t - 29.0) / 6.2));
    } else if (t >= 36.6 && t < 52.8) {
      // Beat 3: Frequency dips to 49.38 Hz, then BESS snaps back to 50.00 Hz in <200ms at t=43.8s!
      if (t < 43.8) {
        freqHz = C.lerp(49.85, 49.38, C.smoothstep((t - 39.2) / 3.0));
      } else if (t < 44.0) {
        // Ultra-fast 200ms snap!
        freqHz = C.lerp(49.38, 50.00, C.smoothstep((t - 43.8) / 0.2));
      } else {
        freqHz = 50.00;
      }
    } else {
      freqHz = 50.00;
    }

    // Solar MW (0..120 MW)
    const solarMW = Math.round(120 * Math.pow(C.clamp01(sunElev), 0.85));

    // Gas peaker racing clock minutes (0.0 .. 11.4 min) during Beat 2
    const gasClockMin =
      t < 28.8 ? 0.0 : t < 36.8 ? C.lerp(0.0, 11.2, C.smoothstep((t - 28.8) / 7.2)) : 11.2;

    // BESS mode: "IDLE" | "DISCHARGE" | "CHARGE"
    let bessMode = "IDLE";
    let bessMW = 0;
    if (t >= 43.8 && t < 69.0) {
      bessMode = "DISCHARGE";
      bessMW = 100;
    } else if (t >= 69.0 && t < 76.5) {
      bessMode = "CHARGE";
      bessMW = -85;
    } else if (t >= 76.5) {
      bessMode = "DISCHARGE";
      bessMW = 100;
    }

    // Duck curve animation progress (0 = noon, 1 = 7PM peak cliff)
    const duckProg =
      t < 16.0 ? 0.85 : t < 27.6 ? C.lerp(0.18, 1.0, C.smoothstep((t - 18.0) / 8.0)) : 1.0;

    // House bulb flicker during Hook ("At sunset, your lights nearly die!")
    let houseBulb = 0.95;
    if (t >= 0.85 && t < 3.4) {
      const dim = C.smoothstep((t - 0.85) / 0.55);
      const flk = 0.5 + 0.5 * Math.sin(t * 42.0) * Math.cos(t * 27.0);
      houseBulb = C.lerp(0.95, 0.12 + 0.25 * flk, dim);
    } else if (t >= 3.4 && t < 43.8) {
      houseBulb = 0.35;
    } else {
      houseBulb = 1.0;
    }

    // City window glow & blackout trip
    const isTripArc = t >= 12.4 && t <= 14.9;
    let cityGlow = 0.92;
    let cityTripFlicker = false;
    if (t >= 11.8 && t < 15.6) {
      cityGlow = isTripArc ? 0.14 : 0.32;
      cityTripFlicker = true;
    } else if (t >= 15.6 && t < 43.8) {
      cityGlow = 0.55;
    } else if (t >= 43.8 && t < 69.0) {
      cityGlow = 1.05;
    } else if (t >= 69.0 && t < 76.4) {
      cityGlow = 0.45; // Noon daylight
    } else {
      cityGlow = 1.15; // Bright evening peak & sunset finale!
    }

    const acSurge = t >= 8.2 && t <= 15.2;
    const isDangerFreq = freqHz < 49.55;

    return {
      sunElev: sunElev,
      freqHz: freqHz,
      solarMW: solarMW,
      gasClockMin: gasClockMin,
      bessMode: bessMode,
      bessMW: bessMW,
      duckProg: duckProg,
      houseBulb: houseBulb,
      isTripArc: isTripArc,
      cityGlow: cityGlow,
      cityTripFlicker: cityTripFlicker,
      acSurge: acSurge,
      isDangerFreq: isDangerFreq,
    };
  }

  // --------------------------------------------------------------------------
  // 3. Procedural Textures for Solar Panels, BESS Containers & Cell Racks
  // --------------------------------------------------------------------------
  function createSolarPanelTex() {
    return C.makeCanvasTex(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#163A6B";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#9BD2FA";
      ctx.lineWidth = 4;
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "#E2ECF7";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
    });
  }

  function createContainerRibTex(baseHex, stripeHex) {
    return C.makeCanvasTex(512, 256, function (ctx, w, h) {
      ctx.fillStyle = baseHex || "#E4ECF5";
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 28) {
        ctx.fillStyle = "rgba(20, 27, 45, 0.12)";
        ctx.fillRect(x, 0, 10, h);
        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.fillRect(x + 10, 0, 4, h);
      }
      ctx.fillStyle = stripeHex || "#2EA8FF";
      ctx.fillRect(0, h * 0.72, w, 26);
      ctx.fillStyle = "#141B2D";
      ctx.fillRect(0, h * 0.72 - 4, w, 4);
      ctx.fillRect(0, h * 0.72 + 26, w, 4);
      // Bold BESS stencil
      ctx.fillStyle = "#141B2D";
      ctx.font = "900 58px 'Segoe UI', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BESS · 10 MW", w / 2, h * 0.38);
    });
  }

  function createCellRackTex() {
    return C.makeCanvasTex(256, 512, function (ctx, w, h) {
      ctx.fillStyle = "#1E2A3F";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#101726";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      for (let r = 0; r < 8; r++) {
        const y = 20 + r * 58;
        ctx.fillStyle = "#2E405C";
        ctx.fillRect(18, y, w - 36, 46);
        ctx.strokeStyle = "#101726";
        ctx.lineWidth = 4;
        ctx.strokeRect(18, y, w - 36, 46);
        // Glowing cyan lithium-ion module bar
        ctx.fillStyle = "#2EA8FF";
        ctx.fillRect(28, y + 10, w - 90, 26);
        // Green status LED
        ctx.fillStyle = "#22C55E";
        ctx.beginPath();
        ctx.arc(w - 40, y + 23, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Main World Builder: window.initWorld3D(canvas)
  // --------------------------------------------------------------------------
  function initWorld3D(canvas) {
    const core = C.createCelRenderer(canvas, {
      fov: 56,
      clearColor: 0x52b2f8,
      fogColor: 0x9bd7ff,
      fogDensity: 0.00072,
    });
    const scene = core.scene;
    const camera = core.camera;
    const addCel = core.addCel;
    const toon = core.makeToonMat;

    // 4A. Sky, Sun & Fluffy Drifting Clouds
    const sky = C.buildSkyAndClouds(scene, { cloudCount: 15, sunPos: [-110, 80, -175] });

    // 4B. Rolling Terrain, Turquoise River & Clear-Zone Swaying Trees
    const terrain = C.buildRollingTerrainAndRiver(scene, {
      flatZones: [
        { x: -62, z: 18, rx: 18, rz: 16 },  // House
        { x: -44, z: -4, rx: 28, rz: 22 },  // Solar Farm & Duck Curve (generous flat pad!)
        { x: 4,   z: -10, rx: 22, rz: 18 }, // Gas Peaker Plant (generous flat pad!)
        { x: 32,  z: -2, rx: 32, rz: 22 },  // Hero BESS Utility Yard
        { x: 88,  z: -4, rx: 34, rz: 30 },  // City Skyline
      ],
      isTreeBlocked: function (tx, tz) {
        if (Math.hypot(tx + 62, tz - 18) < 16.0) return true;
        // Clear Solar Farm + entire backdrop behind Duck Curve captions/HUD!
        if (tx > -68 && tx < -20 && tz > -42 && tz < 18) return true;
        if (tx > -12 && tx < 62 && tz > -28 && tz < 24) return true;
        if (tx > 54 && tx < 120 && tz > -32 && tz < 26) return true;
        // Keep river banks clear
        const rcx = tz < -19 ? -4 : -4 - 28 * Math.pow(C.clamp01((tz + 19) / 85), 0.72) - Math.sin(C.clamp01((tz + 19) / 85) * Math.PI * 2.1) * 5.2;
        if (Math.abs(tx - rcx) < 7.5) return true;
        // Keep foreground camera flight corridor clear
        if (tz > 10 && tz < 44 && tx > -70 && tx < 85) return true;
        return false;
      },
    });

    // Explicitly flatten terrain mesh vertices under all industrial pads so mountain/abutment hills NEVER slice pads!
    const padBoxes = [
      [-64, -22, -24, 12], // Solar Farm + Duck Curve Monument
      [-10, -22, 18, 6],   // Gas Peaker Plant
      [10, -22, 56, 18],   // Hero BESS Yard + Solar Charging Wing
    ];
    terrain.group.traverse(function (obj) {
      if (obj.isMesh && obj.geometry && obj.geometry.attributes && obj.geometry.attributes.position && obj.geometry.attributes.color) {
        const pa = obj.geometry.attributes.position;
        const ca = obj.geometry.attributes.color;
        let touched = false;
        for (let i = 0; i < pa.count; i++) {
          const vx = pa.getX(i);
          const vy = pa.getY(i);
          const vz = pa.getZ(i);
          let minMask = 1.0;
          for (let b = 0; b < padBoxes.length; b++) {
            const pb = padBoxes[b];
            const dx = Math.max(0, pb[0] - vx, vx - pb[2]);
            const dz = Math.max(0, pb[1] - vz, vz - pb[3]);
            const dist = Math.hypot(dx, dz);
            const m = C.smoothstep(dist / 7.5);
            if (m < minMask) minMask = m;
          }
          if (minMask < 0.999 && vy > 0.0) {
            const ny = vy * minMask;
            pa.setY(i, ny);
            if (ny < 4.5) {
              ca.setXYZ(i, 0.231, 0.612, 0.259); // meadow green
            }
            touched = true;
          }
        }
        if (touched) {
          pa.needsUpdate = true;
          ca.needsUpdate = true;
          obj.geometry.computeVertexNormals();
        }
      }
    });

    // 4C. Zone 1 — Cutaway Living Room House (-62, 0, 18)
    const house = C.buildCutawayHouse(scene, [-62, 0, 18], { switchOnTime: 0.0, bulbOnTime: 0.0 });

    // 4D. Zone 2 — Utility Solar Farm + Compact Vertical 9:16 Duck Curve & Freq Dial Monument (-44, 0, -4)
    const solarGroup = new THREE.Group();
    solarGroup.position.set(-44, 0, -4);
    scene.add(solarGroup);

    addCel(solarGroup, new THREE.BoxGeometry(28, 0.45, 22), toon(0x9aa8b8), { pos: [0, 0.22, 0] });
    const solarPanelMat = toon(0xffffff, {
      map: createSolarPanelTex(),
      emissive: 0x1d78d8,
      emissiveIntensity: 0.3,
    });
    const steelMat = toon(0x4a5b73);
    const panelGeo = new THREE.BoxGeometry(4.2, 0.18, 2.6);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const px = -7.8 + c * 5.2;
        const pz = 2.6 + r * 4.2;
        addCel(solarGroup, new THREE.CylinderGeometry(0.18, 0.22, 1.6, 6), steelMat, { pos: [px, 1.1, pz], edges: false });
        addCel(solarGroup, panelGeo, solarPanelMat, { pos: [px, 2.05, pz], rot: [0.42, 0, 0], hull: 0.05 });
      }
    }

    // Vertical-First 9:16 Duck Curve Billboard (Upper: y = 8.4) centered cleanly at local x = 0, z = -3.0
    const duckGantry = new THREE.Group();
    duckGantry.position.set(0, 0.4, -3.2);
    solarGroup.add(duckGantry);
    addCel(duckGantry, new THREE.BoxGeometry(0.75, 10.6, 0.75), steelMat, { pos: [-4.9, 5.3, 0], hull: 0.06 });
    addCel(duckGantry, new THREE.BoxGeometry(0.75, 10.6, 0.75), steelMat, { pos: [4.9, 5.3, 0], hull: 0.06 });
    addCel(duckGantry, new THREE.BoxGeometry(10.6, 5.6, 0.85), toon(0x1f2b40), { pos: [0, 8.2, 0], hull: 0.08 });

    const duckScreen = C.buildDynamicScreenTexture(512, 288);
    const duckScreenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, 4.9),
      new THREE.MeshBasicMaterial({ map: duckScreen.texture })
    );
    duckScreenMesh.position.set(0, 8.2, 0.48);
    duckGantry.add(duckScreenMesh);

    // Compact 3D Physical Frequency Dial centered cleanly directly BELOW Duck Curve Billboard (local x = 0, y = 3.1, z = -2.2)
    const dialTower = new THREE.Group();
    dialTower.position.set(0, 0.4, -2.2);
    solarGroup.add(dialTower);
    addCel(dialTower, new THREE.CylinderGeometry(0.48, 0.68, 1.6, 10), steelMat, { pos: [0, 0.8, 0], hull: 0.05 });
    addCel(dialTower, new THREE.CylinderGeometry(2.35, 2.35, 0.75, 28), toon(0x1e293b), {
      pos: [0, 3.0, 0],
      rot: [Math.PI / 2, 0, 0],
      hull: 0.08,
    });
    const dialFace = C.buildDynamicScreenTexture(384, 384);
    const dialFaceMesh = new THREE.Mesh(
      new THREE.CircleGeometry(2.08, 28),
      new THREE.MeshBasicMaterial({ map: dialFace.texture })
    );
    dialFaceMesh.position.set(0, 3.0, 0.42);
    dialTower.add(dialFaceMesh);

    // Physical 3D Rotating Frequency Needle (sized to sweep outer arc cleanly without crossing text!)
    const freqNeedlePivot = new THREE.Group();
    freqNeedlePivot.position.set(0, 3.0, 0.56);
    dialTower.add(freqNeedlePivot);
    addCel(freqNeedlePivot, new THREE.BoxGeometry(0.18, 1.38, 0.14), toon(0xff4b4b, { emissive: 0xff2222, emissiveIntensity: 0.4 }), {
      pos: [0, 0.55, 0],
      hull: 0.025,
    });
    addCel(freqNeedlePivot, new THREE.CylinderGeometry(0.26, 0.26, 0.24, 12), toon(0xffc42e), {
      rot: [Math.PI / 2, 0, 0],
      edges: false,
    });

    // 4E. Zone 3 — Old Fix: Gas Peaker Plant & Giant 3D Racing Clock (4, 0, -10)
    const gasGroup = new THREE.Group();
    gasGroup.position.set(4, 0, -10);
    scene.add(gasGroup);

    addCel(gasGroup, new THREE.BoxGeometry(20, 0.4, 14), toon(0x8899ad), { pos: [0, 0.2, 0] });
    // Industrial turbine hall base + cutaway housing
    addCel(gasGroup, new THREE.BoxGeometry(11.5, 1.2, 5.0), toon(0x475569), { pos: [-1.0, 0.9, 0], hull: 0.08 });
    // Intake housing (left)
    addCel(gasGroup, new THREE.BoxGeometry(3.2, 4.4, 4.6), toon(0x64748b), { pos: [-5.2, 3.6, 0], hull: 0.08 });
    // Cutaway turbine casing back half
    addCel(gasGroup, new THREE.CylinderGeometry(2.3, 2.3, 6.2, 18, 1, false, Math.PI, Math.PI), toon(0x3b4d66), {
      pos: [-0.5, 3.6, 0],
      rot: [0, 0, Math.PI / 2],
      hull: 0.08,
    });
    // Spinning 3D Gas Turbine Rotor & Multi-Stage Blades
    const gasRotor = new THREE.Group();
    gasRotor.position.set(-0.5, 3.6, 0);
    gasGroup.add(gasRotor);
    addCel(gasRotor, new THREE.CylinderGeometry(0.55, 0.55, 7.2, 12), toon(0xffffff, { map: C.createShaftStripeTex() }), {
      rot: [0, 0, Math.PI / 2],
      edges: false,
    });
    const bladeMat = toon(0xcbd5e1);
    const hotBladeMat = toon(0xff7849, { emissive: 0xff3d1f, emissiveIntensity: 0.45 });
    for (let st = 0; st < 4; st++) {
      const bx = -2.1 + st * 1.4;
      const bMat = st >= 2 ? hotBladeMat : bladeMat;
      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        addCel(gasRotor, new THREE.BoxGeometry(0.32, 1.85, 0.14), bMat, {
          pos: [bx, Math.sin(ang) * 1.05, Math.cos(ang) * 1.05],
          rot: [ang, 0.35, 0],
          edges: false,
        });
      }
    }
    // Exhaust Stack + Soft Translucent Fading Vapor Plumes
    addCel(gasGroup, new THREE.CylinderGeometry(1.1, 1.5, 13.5, 14), toon(0x64748b), { pos: [6.5, 7.0, -2.5], hull: 0.09 });
    addCel(gasGroup, new THREE.CylinderGeometry(1.18, 1.18, 1.2, 14), toon(0xff4b4b), { pos: [6.5, 12.6, -2.5], edges: false });
    const gasVapor = [];
    const vaporGeo = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 8; i++) {
      const vMat = new THREE.MeshBasicMaterial({ color: 0xe6f0fa, transparent: true, opacity: 0.0, depthWrite: false });
      const vm = new THREE.Mesh(vaporGeo, vMat);
      gasGroup.add(vm);
      gasVapor.push({ mesh: vm, mat: vMat, off: i / 8 });
    }

    // Giant 3D Racing Clock & Frequency Comparison Board at Gas Peaker (local x=2.0, y=6.8, z=-4.5)
    const clockGantry = new THREE.Group();
    clockGantry.position.set(1.5, 0, -4.6);
    gasGroup.add(clockGantry);
    addCel(clockGantry, new THREE.BoxGeometry(0.7, 9.5, 0.7), steelMat, { pos: [-4.8, 4.75, 0] });
    addCel(clockGantry, new THREE.BoxGeometry(0.7, 9.5, 0.7), steelMat, { pos: [4.8, 4.75, 0] });
    addCel(clockGantry, new THREE.BoxGeometry(10.6, 5.2, 0.8), toon(0x1b2436), { pos: [0, 7.4, 0], hull: 0.09 });
    const gasScreen = C.buildDynamicScreenTexture(512, 256);
    const gasScreenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, 4.5),
      new THREE.MeshBasicMaterial({ map: gasScreen.texture })
    );
    gasScreenMesh.position.set(0, 7.4, 0.46);
    clockGantry.add(gasScreenMesh);

    // 4F. Zone 4 — Hero Grid-Scale BESS Utility Yard (28, 0, 4)
    const bessYard = new THREE.Group();
    bessYard.position.set(28, 0, 4);
    scene.add(bessYard);

    // Concrete industrial pad
    addCel(bessYard, new THREE.BoxGeometry(44, 0.4, 30), toon(0x8c9db2), { pos: [4, 0.2, -5] });

    // --- Hero Cutaway BESS Container at local (0, 0.4, 0) = World (28, 0.4, 4) ---
    const heroBess = new THREE.Group();
    heroBess.position.set(0, 0.4, 0);
    bessYard.add(heroBess);

    const wallTex = C.createIndustrialWallTex();
    const backWallMat = toon(0xffffff, { map: wallTex });
    const hazardFloorMat = toon(0xffffff, { map: C.createHazardFloorTex() });
    // Permanent floor, back wall, side walls (rear halves)
    addCel(heroBess, new THREE.BoxGeometry(16.0, 0.35, 5.8), hazardFloorMat, { pos: [0, 0.17, 0] });
    addCel(heroBess, new THREE.BoxGeometry(16.0, 5.2, 0.45), backWallMat, { pos: [0, 2.75, -2.7], hull: 0.07 });
    addCel(heroBess, new THREE.BoxGeometry(0.45, 5.2, 5.8), toon(0x64748b), { pos: [-7.8, 2.75, 0], hull: 0.06 });
    addCel(heroBess, new THREE.BoxGeometry(0.45, 5.2, 5.8), toon(0x64748b), { pos: [7.8, 2.75, 0], hull: 0.06 });

    // Mandatory hallCoverGroup: front wall, roof, front posts -> fades cleanly to opacity=0 BEFORE camera enters!
    const hallCoverGroup = new THREE.Group();
    heroBess.add(hallCoverGroup);
    const coverMats = [];
    function makeCoverMat(hex, mapTex) {
      const m = toon(hex, {
        map: mapTex || null,
        transparent: true,
        opacity: 1.0,
        depthWrite: true,
      });
      coverMats.push(m);
      return m;
    }
    const frontCoverTex = createContainerRibTex("#E9F0F8", "#2EA8FF");
    const coverFrontMat = makeCoverMat(0xffffff, frontCoverTex);
    const coverRoofMat = makeCoverMat(0xdbe6f2, null);
    const coverPostMat = makeCoverMat(0x2ea8ff, null);

    const coverFront = new THREE.Mesh(new THREE.BoxGeometry(16.0, 5.2, 0.4), coverFrontMat);
    coverFront.position.set(0, 2.75, 2.72);
    hallCoverGroup.add(coverFront);
    const coverRoof = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.42, 6.2), coverRoofMat);
    coverRoof.position.set(0, 5.45, 0);
    hallCoverGroup.add(coverRoof);
    [-7.8, 7.8].forEach(function (px) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.4, 0.55), coverPostMat);
      post.position.set(px, 2.75, 2.72);
      hallCoverGroup.add(post);
    });

    // Interior: 4 Lithium-Ion Cell Racks (local x = -6.2 .. -0.2)
    const cellRackMat = toon(0xffffff, {
      map: createCellRackTex(),
      emissive: 0x2ea8ff,
      emissiveIntensity: 0.25,
    });
    const cellRacks = [];
    for (let i = 0; i < 4; i++) {
      const rx = -6.0 + i * 2.05;
      const rack = addCel(heroBess, new THREE.BoxGeometry(1.65, 3.85, 2.2), cellRackMat, {
        pos: [rx, 2.25, -0.85],
        hull: 0.05,
      });
      cellRacks.push(rack);
    }

    // Blue DC Busbar Conduit connecting Cell Racks -> Bi-Directional Inverter
    const dcBusCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.0, 4.45, -0.85),
      new THREE.Vector3(-2.0, 4.45, -0.85),
      new THREE.Vector3(1.5, 4.45, -0.85),
      new THREE.Vector3(3.4, 4.45, -0.85),
      new THREE.Vector3(3.4, 3.6, -0.85),
    ]);
    addCel(heroBess, new THREE.TubeGeometry(dcBusCurve, 32, 0.18, 8, false), toon(0x1d4ed8), { edges: false });

    const dcBeadGeo = new THREE.SphereGeometry(0.26, 8, 8);
    const dcBeadMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const dcBeads = [];
    for (let i = 0; i < 10; i++) {
      const bm = new THREE.Mesh(dcBeadGeo, dcBeadMat);
      heroBess.add(bm);
      dcBeads.push(bm);
    }

    // Interior: Bi-Directional Power Inverter (PCS) at local x = 4.2 -> World (32.2, 2.4, 3.2)
    const inverterGroup = new THREE.Group();
    inverterGroup.position.set(4.2, 0.35, -0.6);
    heroBess.add(inverterGroup);
    addCel(inverterGroup, new THREE.BoxGeometry(4.2, 4.0, 2.6), toon(0x28364d), { pos: [0, 2.0, 0], hull: 0.07 });
    // Cooling fins on side
    for (let f = 0; f < 6; f++) {
      addCel(inverterGroup, new THREE.BoxGeometry(0.18, 3.2, 2.75), toon(0x94a3b8), {
        pos: [-2.2, 2.0, 0],
        edges: false,
      });
    }
    // Live Dynamic 3D Inverter Screen (DC -> 50 Hz AC Phase Sync)
    const invScreen = C.buildDynamicScreenTexture(384, 384);
    const invScreenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.2),
      new THREE.MeshBasicMaterial({ map: invScreen.texture })
    );
    invScreenMesh.position.set(0, 2.1, 1.35);
    inverterGroup.add(invScreenMesh);

    // AC Output Conduit (Gold) exiting Inverter to East Substation Transformer
    const acOutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(6.3, 2.8, -0.6),
      new THREE.Vector3(9.5, 2.8, -0.6),
      new THREE.Vector3(14.0, 3.2, -0.2),
      new THREE.Vector3(18.0, 3.8, 0.0),
    ]);
    addCel(heroBess, new THREE.TubeGeometry(acOutCurve, 24, 0.2, 8, false), toon(0xd97706), { edges: false });
    const acBeadMat = new THREE.MeshBasicMaterial({ color: 0xffd43b });
    const acBeads = [];
    for (let i = 0; i < 8; i++) {
      const bm = new THREE.Mesh(dcBeadGeo, acBeadMat);
      heroBess.add(bm);
      acBeads.push(bm);
    }

    // Capped Local Interior Light (<= 0.60 so zero whiteout!)
    const bessHallLight = new THREE.PointLight(0xd8f0ff, 0.58, 22);
    bessHallLight.position.set(28, 4.8, 5.2);
    scene.add(bessHallLight);

    // Giant 3D BESS Yard Telemetry Signboard above Back of Hero Container (World 28, 8.2, 1.2)
    const yardSignGroup = new THREE.Group();
    yardSignGroup.position.set(0, 5.9, -2.5);
    heroBess.add(yardSignGroup);
    addCel(yardSignGroup, new THREE.BoxGeometry(0.45, 2.2, 0.45), steelMat, { pos: [-4.6, 0.8, 0] });
    addCel(yardSignGroup, new THREE.BoxGeometry(0.45, 2.2, 0.45), steelMat, { pos: [4.6, 0.8, 0] });
    addCel(yardSignGroup, new THREE.BoxGeometry(10.8, 3.6, 0.65), toon(0x141b2d), { pos: [0, 2.5, 0], hull: 0.07 });
    const yardScreen = C.buildDynamicScreenTexture(512, 192);
    const yardScreenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(10.1, 3.0),
      new THREE.MeshBasicMaterial({ map: yardScreen.texture })
    );
    yardScreenMesh.position.set(0, 2.5, 0.38);
    yardSignGroup.add(yardScreenMesh);

    // 8 Additional Utility BESS Containers in Neat Industrial Rows (North & East) for Scale Beat!
    const utilTex = createContainerRibTex("#DCE6F2", "#FFC42E");
    const utilMat = toon(0xffffff, { map: utilTex });
    const utilLightBars = [];
    const utilPositions = [
      [-1, -8.5], [12, -8.5],
      [-1, -14.8], [12, -14.8],
      [25, -8.5], [25, -14.8],
    ];
    utilPositions.forEach(function (up) {
      const cg = new THREE.Group();
      cg.position.set(up[0], 0.4, up[1]);
      bessYard.add(cg);
      addCel(cg, new THREE.BoxGeometry(11.5, 4.4, 4.4), utilMat, { pos: [0, 2.2, 0], hull: 0.07 });
      const barMat = new THREE.MeshBasicMaterial({ color: 0x2ea8ff });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.36, 4.56), barMat);
      bar.position.set(0, 4.2, 0);
      cg.add(bar);
      utilLightBars.push(barMat);
    });

    // Step-Up Substation Transformer at East end of BESS Yard (local 18.5, 0.4, 0 -> World 46.5, 0.4, 4)
    const xfmr = new THREE.Group();
    xfmr.position.set(18.5, 0.4, 0);
    bessYard.add(xfmr);
    addCel(xfmr, new THREE.BoxGeometry(4.4, 4.2, 3.8), toon(0x475569), { pos: [0, 2.1, 0], hull: 0.08 });
    [-1.2, 0, 1.2].forEach(function (bz) {
      addCel(xfmr, new THREE.CylinderGeometry(0.24, 0.32, 2.0, 8), toon(0x2ea8ff), { pos: [0, 5.1, bz], hull: 0.04 });
    });

    // Adjacent Noon-Charge Solar Feeder Wing right next to Hero BESS Yard (local x = -14..-10, z = 0..8)
    // Visually links Solar Panels -> Glowing Cyan/Green Charge Orbs -> BESS Containers in Beat 5 Noon shot!
    const wingSolar = new THREE.Group();
    wingSolar.position.set(-12.5, 0.4, 4.5);
    bessYard.add(wingSolar);
    addCel(wingSolar, new THREE.BoxGeometry(9.0, 0.3, 12.0), toon(0x9aa8b8), { pos: [0, 0.15, 0] });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const px = -2.1 + c * 4.2;
        const pz = -2.4 + r * 4.4;
        addCel(wingSolar, new THREE.CylinderGeometry(0.16, 0.2, 1.4, 6), steelMat, { pos: [px, 0.85, pz], edges: false });
        addCel(wingSolar, panelGeo, solarPanelMat, { pos: [px, 1.75, pz], rot: [0.4, 0, 0], hull: 0.05 });
      }
    }
    const wingChargeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12.5, 2.4, 4.5),
      new THREE.Vector3(-9.5, 3.2, 3.0),
      new THREE.Vector3(-7.8, 3.4, 1.2),
    ]);
    addCel(bessYard, new THREE.TubeGeometry(wingChargeCurve, 20, 0.22, 8, false), toon(0x16a34a), { edges: false });
    const wingChargeBeadMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    const wingChargeBeads = [];
    for (let i = 0; i < 6; i++) {
      const bm = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), wingChargeBeadMat);
      bessYard.add(bm);
      wingChargeBeads.push(bm);
    }

    // 4G. Zone 5 — Dry-Bank Transmission Pylons & Sunlit City Skyline (88, 0, -4)
    // Span 1: Solar Farm (-32, -4) -> West Dry Pylon (-28, -4) -> East Dry Pylon (12, 3) -> BESS (20, 4)
    const solarToBessSpan = C.buildTransmissionSpan(
      scene,
      [
        [new THREE.Vector3(-34, 4.5, -5.5), new THREE.Vector3(-34, 4.5, -4.0), new THREE.Vector3(-34, 4.5, -2.5)],
        { pylon: [-28, -4, 0.12] },
        { pylon: [12, 3, 0.12] },
        [new THREE.Vector3(20, 5.2, 2.5), new THREE.Vector3(20, 5.2, 4.0), new THREE.Vector3(20, 5.2, 5.5)],
      ],
      { terrainHeight: terrain.terrainHeight, beadColor: 0x38bdf8, beadRadius: 0.42 }
    );

    // Span 2: BESS Substation (46.5, 4) -> Dry Pylon (56, 2) -> Dry Pylon (67, 0) -> City Substation (77, -2)
    const bessToCitySpan = C.buildTransmissionSpan(
      scene,
      [
        [new THREE.Vector3(46.5, 6.2, 2.8), new THREE.Vector3(46.5, 6.2, 4.0), new THREE.Vector3(46.5, 6.2, 5.2)],
        { pylon: [56, 2, -0.15] },
        { pylon: [67, 0, -0.15] },
        [new THREE.Vector3(77, 6.0, -3.2), new THREE.Vector3(77, 6.0, -2.0), new THREE.Vector3(77, 6.0, -0.8)],
      ],
      { terrainHeight: terrain.terrainHeight, beadColor: 0xffd43b, beadRadius: 0.44 }
    );

    // City Substation Breaker + Crisp Starburst Arc Flash (77, 0, -2)
    const citySub = new THREE.Group();
    citySub.position.set(77, 0, -2);
    scene.add(citySub);
    addCel(citySub, new THREE.BoxGeometry(4.2, 4.0, 4.2), toon(0x3f4e66), { pos: [0, 2.0, 0], hull: 0.08 });
    const tripArc = C.buildStarburstFlash({ boltCount: 14, sparkCount: 22 });
    tripArc.group.position.set(77, 5.8, -2);
    scene.add(tripArc.group);

    // City Skyline at (88, 0, -4)
    const city = C.buildCitySkyline(scene, [88, 0, -4], { withACs: true });

    // Camera Spline Controller
    const camSpline = C.createCameraSpline(CAM_KEYS, { longFlightDist: 28, driftAmpX: 0.34, driftAmpY: 0.2 });

    // --------------------------------------------------------------------------
    // 5. Dynamic 3D Canvas Screen Renderers (Synced to computeGridState)
    // --------------------------------------------------------------------------
    function drawDuckCurveScreen(st) {
      const pBin = Math.round(st.duckProg * 40);
      const fStr = st.freqHz.toFixed(2);
      const key = "duck|" + pBin + "|" + fStr;
      duckScreen.draw(key, function (ctx, w, h) {
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 3;
        for (let x = 40; x < w - 20; x += 72) {
          ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, h - 36); ctx.stroke();
        }
        for (let y = 56; y < h - 36; y += 46) {
          ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w - 20, y); ctx.stroke();
        }
        // Header (non-overlapping left/right!)
        ctx.fillStyle = "#FFC42E";
        ctx.font = "900 23px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("THE DUCK CURVE", 22, 30);
        ctx.fillStyle = st.isDangerFreq ? "#FF4B4B" : "#22C55E";
        ctx.textAlign = "right";
        ctx.fillText("GRID: " + fStr + " Hz", w - 22, 30);

        const maxU = Math.max(0.15, st.duckProg);
        // Solar curve (cyan dashed)
        ctx.strokeStyle = "#2EA8FF";
        ctx.lineWidth = 6;
        ctx.beginPath();
        for (let i = 0; i <= 50; i++) {
          const u = (i / 50) * maxU;
          const x = 44 + u * (w - 84);
          const solar = Math.sin(Math.min(1, u * 1.35) * Math.PI);
          const y = h - 42 - Math.max(0, solar) * 145;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Net Demand Duck Curve (gold -> red neck!)
        ctx.strokeStyle = st.duckProg > 0.65 ? "#FF4B4B" : "#FFC42E";
        ctx.lineWidth = 9;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = (i / 60) * maxU;
          const x = 44 + u * (w - 84);
          // Classic Duck belly around u=0.45, steep evening ramp u=0.65..1.0
          const belly = -Math.exp(-Math.pow((u - 0.42) / 0.22, 2)) * 0.55;
          const ramp = C.smoothstep((u - 0.56) / 0.36) * 0.85;
          const val = 0.42 + belly + ramp;
          const y = h - 42 - val * 155;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Axis labels
        ctx.fillStyle = "#CBD5E1";
        ctx.font = "800 20px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("NOON (SOLAR HIGH)", 155, h - 12);
        ctx.fillStyle = "#FF6B6B";
        ctx.fillText("SUNSET CLIFF -> 7 PM PEAK", 375, h - 12);
      });
    }

    function drawFreqDialFace(st) {
      const fStr = st.freqHz.toFixed(2);
      const col = st.isDangerFreq ? "#FF4B4B" : "#22C55E";
      dialFace.draw("dial|" + fStr + "|" + col, function (ctx, w, h) {
        const cx = w / 2, cy = h / 2;
        ctx.fillStyle = "#0E1626";
        ctx.fillRect(0, 0, w, h);
        // Red danger arc (left: 48.5 .. 49.5)
        ctx.lineWidth = 26;
        ctx.strokeStyle = "#FF4B4B";
        ctx.beginPath(); ctx.arc(cx, cy, 152, Math.PI * 0.80, Math.PI * 1.32); ctx.stroke();
        // Green safe arc (top: 49.6 .. 50.4)
        ctx.strokeStyle = "#22C55E";
        ctx.beginPath(); ctx.arc(cx, cy, 152, Math.PI * 1.35, Math.PI * 1.65); ctx.stroke();
        // Gold right arc
        ctx.strokeStyle = "#FFC42E";
        ctx.beginPath(); ctx.arc(cx, cy, 152, Math.PI * 1.68, Math.PI * 2.20); ctx.stroke();

        // Positioned well above needle tip & with generous bottom padding
        ctx.fillStyle = "#94A3B8";
        ctx.font = "900 24px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GRID FREQ", cx, cy - 102);

        ctx.fillStyle = col;
        ctx.font = "900 50px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(fStr + " Hz", cx, cy + 84);
      });
    }

    function drawGasRaceScreen(st) {
      const m = Math.floor(st.gasClockMin);
      const s = Math.floor((st.gasClockMin - m) * 60);
      const clkStr = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      const fStr = st.freqHz.toFixed(2);
      gasScreen.draw("gas|" + clkStr + "|" + fStr, function (ctx, w, h) {
        ctx.fillStyle = "#101829";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#FF4B4B";
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);

        ctx.fillStyle = "#FFC42E";
        ctx.font = "900 28px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("GAS PEAKER STARTUP", 26, 48);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 62px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(clkStr + " MIN", 26, 128);

        ctx.fillStyle = "#FF4B4B";
        ctx.font = "900 30px 'Segoe UI', Arial, sans-serif";
        ctx.fillText("TOO SLOW! " + fStr + " Hz", 26, 202);

        // Progress bar cleanly padded inside right bezel (374..470 inside 512)
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(374, 38, 96, 176);
        const pct = C.clamp01(st.gasClockMin / 11.2);
        ctx.fillStyle = "#FF7849";
        ctx.fillRect(382, 206 - pct * 158, 80, pct * 158);
      });
    }

    function drawInverterAndYardScreens(t, st) {
      const phaseBin = Math.floor((t * 15) % 30);
      const fStr = st.freqHz.toFixed(2);
      const mode = st.bessMode;
      invScreen.draw("inv|" + mode + "|" + fStr + "|" + phaseBin, function (ctx, w, h) {
        ctx.fillStyle = "#0E1729";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = mode === "CHARGE" ? "#2EA8FF" : "#FFC42E";
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);

        ctx.fillStyle = mode === "CHARGE" ? "#2EA8FF" : "#FFC42E";
        ctx.fillRect(18, 18, w - 36, 54);
        ctx.fillStyle = "#141B2D";
        ctx.font = "900 30px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(mode === "CHARGE" ? "INVERTER: AC -> DC" : "INVERTER: DC -> AC", w / 2, 54);

        ctx.fillStyle = "#22C55E";
        ctx.font = "900 44px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(fStr + " Hz LOCKED", w / 2, 124);

        ctx.fillStyle = "#94A3B8";
        ctx.font = "800 24px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(mode === "CHARGE" ? "CHARGING · $20/MWh" : "1500V DC -> 50Hz AC", w / 2, 164);

        // Live phase-locked dual sine wave inside 3D inverter screen!
        ctx.strokeStyle = "#2EA8FF";
        ctx.lineWidth = 6;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const x = 28 + u * (w - 56);
          const y = 268 - Math.sin(u * Math.PI * 4 + t * 5.0) * 56;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = "#FFC42E";
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const x = 28 + u * (w - 56);
          const y = 268 - Math.sin(u * Math.PI * 4 + t * 5.0) * 44;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.fillStyle = "#22C55E";
        ctx.font = "900 24px 'Segoe UI', Arial, sans-serif";
        ctx.fillText("PHASE SYNC: 0.0 DEG", w / 2, 358);
      });

      // Yard overhead signboard
      const yLine1 =
        mode === "CHARGE"
          ? "CHARGE: +85 MW ($20/MWh)"
          : mode === "DISCHARGE"
            ? "BESS: +100 MW (< 200 ms!)"
            : "STANDBY · DETECTING DIP";
      const yCol = mode === "CHARGE" ? "#2EA8FF" : mode === "DISCHARGE" ? "#FFC42E" : "#FF4B4B";
      yardScreen.draw("yard|" + yLine1 + "|" + fStr, function (ctx, w, h) {
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = yCol;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = yCol;
        ctx.font = "900 36px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(yLine1, w / 2, 74);
        ctx.fillStyle = st.isDangerFreq ? "#FF4B4B" : "#22C55E";
        ctx.font = "900 48px 'Segoe UI', Arial, sans-serif";
        ctx.fillText("GRID: " + fStr + " Hz", w / 2, 148);
      });
    }

    // --------------------------------------------------------------------------
    // 6. Per-Frame Deterministic Update(t)
    // --------------------------------------------------------------------------
    function update(t) {
      const st = computeGridState(t);

      // Camera spline + damped fault shake during city blackout trip
      const shakeAmp = st.isTripArc ? 0.42 * Math.exp(-(t - 12.4) * 1.4) : 0;
      const camSt = camSpline.evalCamera(camera, t, shakeAmp);

      // Sun position & calibrated warm-to-daylight lighting (always sum <= 1.12, ZERO whiteout!)
      sky.sunDisc.position.set(
        C.lerp(-145, 20, st.sunElev),
        C.lerp(24, 132, st.sunElev),
        -175
      );
      core.lights.sun.intensity = C.lerp(0.46, 0.58, st.sunElev);
      core.lights.sun.color.setHex(st.sunElev < 0.3 ? 0xffcb80 : 0xfff4dc);
      core.lights.hemi.intensity = C.lerp(0.34, 0.40, st.sunElev);

      // Sky & terrain drift
      sky.update(t);
      terrain.update(t);

      // House living room (lights flicker at sunset hook!)
      house.update(t, { switchOn: true, bulbPower: st.houseBulb });

      // Solar panels glow brighter at high sun
      solarPanelMat.emissiveIntensity = C.lerp(0.06, 0.48, st.sunElev);

      // 3D Frequency Dial Needle: 50.00 Hz = 0 rad (straight up), 48.75 Hz = +1.15 rad (left red zone)
      const freqOffset = (50.0 - st.freqHz) / 1.25;
      freqNeedlePivot.rotation.z = C.clamp01(freqOffset) * 1.18;

      // Gas Peaker Rotor (slowly spools up during Beat 2) + Soft Fading Vapor Plumes
      const gasSpinRate = t < 28.5 ? 0.6 : t < 36.8 ? C.lerp(0.6, 4.2, C.smoothstep((t - 28.5) / 7.5)) : 1.2;
      gasRotor.rotation.x = t * gasSpinRate;
      for (let i = 0; i < gasVapor.length; i++) {
        const gv = gasVapor[i];
        const u = (t * 0.28 + gv.off) % 1;
        gv.mesh.position.set(6.5 + u * 2.4, 13.8 + u * 8.5, -2.5 - u * 1.2);
        gv.mesh.scale.setScalar(0.8 + u * 2.2);
        gv.mat.opacity = Math.sin(u * Math.PI) * 0.55;
      }

      // Hero Cutaway BESS hallCoverGroup: opaque >= 19.5u (Beat 3 exterior), completely gone <= 14.5u (Beat 4 interior!)
      const camDistBess = Math.hypot(camSt.pos[0] - 28.0, camSt.pos[2] - 4.0);
      const coverAlpha = C.smoothstep((camDistBess - 14.5) / 5.0);
      hallCoverGroup.visible = coverAlpha > 0.02;
      for (let i = 0; i < coverMats.length; i++) {
        coverMats[i].opacity = coverAlpha;
        coverMats[i].depthWrite = coverAlpha > 0.85;
      }
      // Hide overhead yard signboard during Beat 4 interior/reveal so upper sky behind captions is 100% clean!
      yardSignGroup.visible = camDistBess > 20.5;

      // BESS interior DC & AC energy beads
      const isCharge = st.bessMode === "CHARGE";
      const isActiveBess = st.bessMode !== "IDLE";
      dcBeadMat.color.setHex(isCharge ? 0x22c55e : 0x38bdf8);
      for (let i = 0; i < dcBeads.length; i++) {
        let u = (t * 0.78 + i / dcBeads.length) % 1;
        if (isCharge) u = 1 - u;
        dcBusCurve.getPoint(u, dcBeads[i].position);
        dcBeads[i].visible = isActiveBess || t > 52.0;
      }
      acBeadMat.color.setHex(isCharge ? 0x22c55e : 0xffd43b);
      for (let i = 0; i < acBeads.length; i++) {
        let u = (t * 0.85 + i / acBeads.length) % 1;
        if (isCharge) u = 1 - u;
        acOutCurve.getPoint(u, acBeads[i].position);
        acBeads[i].visible = isActiveBess || t > 52.0;
      }

      // Utility Yard container status bars & Noon solar wing charging beads
      const barHex = isCharge ? 0x22c55e : st.bessMode === "DISCHARGE" ? 0xffc42e : 0x2ea8ff;
      for (let i = 0; i < utilLightBars.length; i++) {
        utilLightBars[i].color.setHex(barHex);
      }
      for (let i = 0; i < wingChargeBeads.length; i++) {
        const u = (t * 0.92 + i / wingChargeBeads.length) % 1;
        wingChargeCurve.getPoint(u, wingChargeBeads[i].position);
        wingChargeBeads[i].visible = isCharge || st.sunElev > 0.45;
      }

      // Transmission spans
      solarToBessSpan.update(t, {
        speed: isCharge ? 0.95 : 0.45,
        scale: st.sunElev > 0.25 ? 1.1 : 0.35,
      });
      bessToCitySpan.update(t, {
        speed: st.bessMode === "DISCHARGE" ? 1.05 : 0.35,
        scale: st.bessMode === "DISCHARGE" ? 1.2 : st.isTripArc ? 0.0 : 0.55,
      });

      // City skyline & blackout arc flash
      tripArc.update(t, st.isTripArc, 12.4);
      city.update(t, {
        windowGlow: st.cityGlow,
        tripFlicker: st.cityTripFlicker,
        acOn: t > 5.0,
        acSurge: st.acSurge,
      });

      // Live Dynamic 3D Screens
      drawDuckCurveScreen(st);
      drawFreqDialFace(st);
      drawGasRaceScreen(st);
      drawInverterAndYardScreens(t, st);

      core.renderer.render(scene, camera);
    }

    // --------------------------------------------------------------------------
    // 7. Synced 2D HUD Pills & Bottom Engineering Oscilloscope Controller
    // --------------------------------------------------------------------------
    function updateHUD(t, h) {
      const st = computeGridState(t);
      const hudRow = h.el("hud-main");
      const p1 = h.el("hud-pill-primary");
      const p2 = h.el("hud-pill-secondary");

      // Upper telemetry strip (hidden during Hook banner 0..3.5s, top Name banners, and Finale >= 92.0s)
      const showTop = h.topClear && t >= 3.5 && t < 92.0;
      hudRow.style.display = showTop ? "flex" : "none";

      if (showTop) {
        p2.style.display = "inline-flex";
        if (t < 15.5) {
          p1.className = "hud-pill cyan";
          p1.textContent = "SOLAR: " + st.solarMW + " MW";
          p2.className = st.isDangerFreq ? "hud-pill red" : "hud-pill gold";
          p2.textContent = "GRID: " + st.freqHz.toFixed(2) + " Hz";
        } else if (t < 27.6) {
          p1.className = "hud-pill cyan";
          p1.textContent = "SOLAR: " + st.solarMW + " MW";
          p2.className = st.isDangerFreq ? "hud-pill red" : "hud-pill green";
          p2.textContent = "FREQ: " + st.freqHz.toFixed(2) + " Hz";
        } else if (t < 36.6) {
          const m = Math.floor(st.gasClockMin);
          const s = Math.floor((st.gasClockMin - m) * 60);
          p1.className = "hud-pill red";
          p1.textContent = "GAS STARTUP: " + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
          p2.className = "hud-pill red";
          p2.textContent = "GRID: " + st.freqHz.toFixed(2) + " Hz";
        } else if (t < 52.8) {
          if (t < 43.8) {
            p1.className = "hud-pill red";
            p1.textContent = "DIP DETECTED: " + st.freqHz.toFixed(2) + " Hz";
            p2.className = "hud-pill cyan";
            p2.textContent = "BESS ARMED";
          } else {
            p1.className = "hud-pill gold";
            p1.textContent = "RESPONSE: < 200 ms";
            p2.className = "hud-pill green";
            p2.textContent = "50.00 Hz LOCKED";
          }
        } else if (t < 68.9) {
          p1.className = "hud-pill cyan";
          p1.textContent = "1500V DC -> 50 Hz AC";
          p2.className = "hud-pill green";
          p2.textContent = "PHASE SYNCED";
        } else if (t < 76.5) {
          p1.className = "hud-pill cyan";
          p1.textContent = "12:00 NOON · CHARGE";
          p2.className = "hud-pill green";
          p2.textContent = "$20 / MWh";
        } else if (t < 82.5) {
          p1.className = "hud-pill gold";
          p1.textContent = "7:00 PM · DISCHARGE";
          p2.className = "hud-pill gold";
          p2.textContent = "$240 / MWh";
        } else {
          p1.className = "hud-pill gold";
          p1.textContent = "100 MW UTILITY BESS";
          p2.className = "hud-pill green";
          p2.textContent = "~75,000 HOMES";
        }
      }

      // Bottom Live Oscilloscope Dock (active during Beat 4 Inverter Phase Sync 59.0..65.2s)
      const showScope = t >= 59.0 && t <= 65.2;
      h.setDisplay("dock-scope", showScope);
      if (showScope) {
        h.el("scope-title").textContent = "BI-DIRECTIONAL INVERTER · PHASE SYNC";
        h.el("scope-status").textContent = "50.00 Hz LOCKED";
        const ph = t * 5.2;
        h.el("scope-wave-1").setAttribute("d", h.sinePath(20, 78, 820, 52, 3.0, ph, 76));
        const w2 = h.el("scope-wave-2");
        w2.setAttribute("opacity", "0.85");
        w2.setAttribute("d", h.sinePath(20, 78, 820, 40, 3.0, ph, 76));
        const dotY = 78 - Math.sin(0.5 * 3.0 * Math.PI * 2 + ph) * 52;
        h.el("scope-dot").setAttribute("cy", dotY.toFixed(1));
      }
    }

    return {
      DURATION: DURATION,
      update: update,
      updateHUD: updateHUD,
      project: core.project,
      projectToScreen: core.projectToScreen,
    };
  }

  global.initWorld3D = initWorld3D;
})(typeof window !== "undefined" ? window : globalThis);
