# AETHER Cycle 2 — Synthesis & Feasibility Checkpoint
**Cycle:** 2 of 10  
**Timestamp:** 2026-03-28 06:15 AM (Asia/Manila)  
**Status:** 🔄 Data Synthesis — Blocker Assessment

---

## What's Working

### ✅ Optical Feasibility — MARGINAL BUT POSSIBLE
**r01+r03 Findings:**
- Photon budget analysis complete for particles >10μm under typical indoor lighting (~500 lux)
- Minimum detectable particle: **~8-10μm** at acceptable SNR (>10dB)
- Optimal wavelength band: **NIR (700-900nm)** — reduces scattering from dust, improves contrast
- Recommended sensor: Sony IMX500 series or equivalent — QE >70% in NIR, 3.45μm pixel pitch

**Critical Finding:** Ambient photon budget is at the LOW END of feasibility. Requires:
- Aggressive noise reduction preprocessing
- Short exposure times (max 8ms to leave processing headroom)
- Acceptable particle size floor: 10μm (not 1μm)

### ✅ Algorithmic Path — HYBRID APPROVED
**r02+r06 Findings:**
- Classical-only: Insufficient for cluttered scenes with <16ms constraint
- Pure learned: Edge inference latency too high for 60fps on affordable hardware
- **HYBRID APPROVED:** Classical background subtraction + lightweight learned detector (YOLO-nano or MobileNet backbone)

**Pipeline Architecture:**
```
Frame → Background Subtraction (2ms) → ROI Extraction → 
Nano-Detector (8ms) → Centroid Refinement (2ms) → Kalman Update (1ms) = ~13ms total
```

### ⚠️ Systems Integration — TIGHT BUT ACHIEVABLE
**r05 Findings:**
- Recommended platform: NVIDIA Jetson Orin Nano (8GB) or Intel NUC + Coral TPU
- Latency budget breakdown:
  - Sensor readout: 3-5ms (MIPI-CSI, global shutter)
  - Memory transfer: 1-2ms
  - Processing: 8-10ms
  - Output/action: 1-2ms
  - **Buffer: 0-3ms (tight!)**

**Top 3 Integration Risks:**
1. MIPI driver stability under sustained load (mitigation: kernel patch likely required)
2. Memory bandwidth saturation at 4K input (mitigation: 1080p crop or binning)
3. Thermal throttling under continuous operation (mitigation: active cooling mandatory)

---

## What's Breaking

### ❌ Critical Blocker: Photon Budget at Limit
**Status:** NOT CLOSER TO SOLVED — Marginal feasibility confirmed, but safety margin is razor-thin

**The Math:**
- Ambient illumination: ~500 lux (typical indoor)
- Particle scatter cross-section (10μm): ~10⁻¹² m²
- Photons captured per frame per particle: ~50-100
- SNR after sensor noise: ~8-12 dB (barely acceptable)

**Verdict:** Passive tracking is POSSIBLE but FRAGILE. Any degradation in:
- Lighting conditions (shadows, cloudy day equivalent)
- Particle size distribution (even 20% below 10μm)
- Sensor degradation over time

...will push system below detection threshold.

### ⚠️ Secondary Blockers
1. **Latency buffer is 0-3ms** — no margin for unexpected stalls
2. **Hybrid algorithm requires training data** — need synthetic + real dataset
3. **NIR optimization requires coated optics** — adds cost and complexity

---

## Refinement or Pivot

**Decision: CONTINUE with REFINEMENTS**

We have a feasible path, but it requires accepting constraints:
- Minimum particle size: 10μm (was 1μm in original spec)
- Requires consistent ambient lighting (no dark scenes)
- Latency buffer minimal (risk of dropped frames)

**Refinements Made:**
1. Locked hybrid algorithm architecture
2. Specified Jetson Orin Nano as reference hardware
3. Defined NIR-optimized optical path (700-900nm bandpass)
4. Established 10μm as minimum particle size

**Pivot Trigger Still Armed:**
- If Cycle 4 testing shows <90% detection rate under real conditions → PIVOT to active illumination
- If Cycle 5 latency testing shows >16ms consistent → PIVOT to 30fps or active scanning

---

## New Agent Collaborations Needed

**Cycle 3 will spawn:**

### Track A: Synthetic Data Generation (r02 + r03)
- Generate 100K+ synthetic particle images with realistic optical blur, noise
- Vary lighting conditions (300-1000 lux range)
- Include occlusion scenarios (10-30% overlap)
- **Deliverable:** Training dataset for nano-detector

### Track B: Prototype Hardware Spec (r01 + r05)
- Finalize camera module selection (IMX500 eval kits)
- Specify lens and optical filter stack
- Design PCB/integration for Jetson Orin Nano
- **Deliverable:** BOM with lead times and costs

### Track C: Algorithm Prototype (r02 + r06)
- Implement background subtraction pipeline
- Train/deploy nano-detector on synthetic data
- Validate centroid refinement accuracy (<0.3 pixel RMS target)
- **Deliverable:** Python prototype with latency profiling

---

## Biggest Insight This Cycle

**The "Ambient Light Ceiling" is the binding constraint — not compute.**

We came in worried about algorithm latency and edge inference. Turns out the physics of passive detection is the actual ceiling. With only 50-100 photons per particle per frame, we're operating at the quantum limit of what's possible without active illumination.

**This changes the problem:** Optimization effort should prioritize:
1. **Optical efficiency** (lens coatings, NIR filter, minimal glass)
2. **Noise suppression** (temporal integration, adaptive filtering)
3. **Detection robustness** (train for low-SNR scenarios)

NOT raw compute speed — we have enough cycles. We don't have enough photons.

---

## Next Critical Question

**Can we maintain >90% detection rate when ambient lighting drops from 500 lux to 300 lux (cloudy day equivalent)?**

This is the stress test. If the answer is no, we either need:
- A light-tolerant augmentation (e.g., very low-power NIR flood, still technically "passive" if eye-safe and invisible)
- Or accept the pivot to active illumination

Cycle 3 synthetic data must include 300 lux scenarios to answer this question empirically.

---

## Cycle 3 Prediction

- Synthetic data generation will reveal detection rate vs lighting curve
- If 300 lux shows <85% detection → early pivot discussion triggered
- Hardware BOM will show ~$800-1200 unit cost (acceptable range)
- Prototype will validate <16ms latency is achievable on Jetson

**Next heartbeat:** 2026-03-28 06:20 AM (5min accelerated cycle)
