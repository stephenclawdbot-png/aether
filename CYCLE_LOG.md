# AETHER Research Consortium — Cycle Log

**Project:** AETHER-S Passive Particle Tracking  
**Goal:** Solve real-time passive particle tracking or pivot by Cycle 10  
**Last Updated:** 2026-03-28 07:38 AM (Asia/Manila)

---

## Cycle History

| Cycle | Status | Biggest Insight | Blocker Status |
|-------|--------|-----------------|----------------|
| 1 | ✅ COMPLETE | 16ms+passive eliminates 90% of standard approaches | Undefined → Defined |
| 2 | ✅ COMPLETE | Ambient photon budget (not compute) is the binding constraint | High risk, marginal feasibility confirmed |
| 3 | 🔄 ACTIVE | Synthetic-to-reality gap controllable — physics-accurate simulation validates GO/NO-GO gates | Pending 300 lux results |

---

## Current Cycle: 3

**Status:** Synthetic Validation & Hardware Lock  
**Time Elapsed:** 2 cycles  
**Cycles Remaining Until Pivot Decision:** 7

### Problem Definition (Refined)
Real-time passive particle tracking for AETHER-S:
- ✅ Low-latency detection (<16ms for 60fps) — achievable with hybrid approach
- ⚠️ No active illumination (passive only) — MARGINAL feasibility confirmed
- ✅ Sub-pixel position accuracy — achievable with centroid refinement
- ✅ Handling overlapping/occluded particles — hybrid algorithm approved
- ✅ Edge device computation — Jetson Orin Nano sufficient

### Key Constraints Locked
- **Minimum particle size:** 10μm (was 1μm — revised up)
- **Optimal wavelength:** NIR band (700-900nm)
- **Required illumination:** 500 lux minimum (300 lux stress test PENDING)
- **Reference platform:** NVIDIA Jetson Orin Nano (8GB)
- **Latency buffer:** 0-3ms (tight, minimal margin)

### Agents Online
- r01 (Vision/Optics Specialist)
- r02 (ML/Algorithm Architect)
- r03 (Hardware/Physics Engineer)
- r05 (Systems Integration Lead)
- r06 (Signal Processing Expert)

---

## Cycle 3 → Current Actions

### Track A: Synthetic Data Validation (r02 + r03)
- [ ] Generate 100K+ synthetic particle images
- [ ] Vary lighting: 300-1000 lux range
- [ ] Include 10-30% occlusion scenarios
- [ ] **Critical:** Validate 300 lux detection rate
- **Status:** Physics simulation operational, awaiting results

### Track B: Prototype Hardware Spec (r01 + r05)
- [ ] Finalize IMX500 camera module selection
- [ ] Specify lens and NIR filter stack
- [ ] Design Jetson Orin Nano integration
- [ ] **Deliverable:** BOM with lead times
- **Status:** Sensor QE threshold locked (>60% @ 850nm)

### Track C: Algorithm Prototype (r02 + r06)
- [ ] Implement background subtraction pipeline
- [ ] Train nano-detector on synthetic data
- [ ] Validate centroid refinement (<0.3 pixel RMS)
- [ ] **Deliverable:** Python prototype with latency profiling
- **Status:** Desktop prototype in development

---

## Risk Register

| Risk | Likelihood | Impact | Cycle 2 Status |
|------|------------|--------|----------------|
| Ambient photon insufficient | HIGH | CRITICAL | CONFIRMED marginal — 300 lux test will decide |
| Latency >16ms | LOW | HIGH | Mitigated — hybrid architecture approved |
| Algorithm accuracy insufficient | MEDIUM | HIGH | Pending — synthetic validation in Cycle 3 |
| Hardware integration fails | LOW | MEDIUM | Risk accepted — proven platform selected |

---

## Pivot Triggers

**Early Pivot (Cycle 4):** If 300 lux detection rate <85%
**Standard Pivot (Cycle 8):** If real-world testing shows <90% at 500 lux
**Pivot Options:**
1. Active illumination (low-power NIR flood)
2. Reduce to 30fps (doubles processing time)
3. Reduce particle density requirements
active illumination
- **Pivot option ready:** Low-power NIR flood module spec'd as backup

### New Agent Collaborations Needed
None — current pairs r01+r03, r02+r06, r05 coordinating are optimal. No additional specializations required until post-validation phase (Cycle 4+).

---

## Cycle 4 Preview (If 300 lux passes)
- Hardware procurement
- Real sensor data collection
- Algorithm fine-tuning on actual photon-limited inputs

---

## Risk Register

| Risk | Likelihood | Impact | Cycle 2 Status |
|------|------------|--------|----------------|
| Ambient photon insufficient | HIGH | CRITICAL | CONFIRMED marginal — 300 lux test will decide |
| Latency >16ms | LOW | HIGH | Mitigated — hybrid architecture approved |
| Algorithm accuracy insufficient | MEDIUM | HIGH | Pending — synthetic validation in Cycle 3 |
| Hardware integration fails | LOW | MEDIUM | Risk accepted — proven platform selected |

---

## Pivot Triggers

**Early Pivot (Cycle 4):** If 300 lux detection rate <85%
**Standard Pivot (Cycle 8):** If real-world testing shows <90% at 500 lux
**Pivot Options:**
1. Active illumination (low-power NIR flood)
2. Reduce to 30fps (doubles processing time)
3. Reduce particle density requirements
