# Collaboration Directive: r02 × r03
**Agent Pair:** ML/Algorithm (r02) + Hardware/Physics (r03)  
**Focus Domain:** Synthetic Data Generation & Physics Simulation  
**Cycle:** 3

---

## Mission
Generate physically accurate synthetic training data that covers the edge cases where passive tracking will fail or succeed.

## Critical Questions
1. **What lighting levels define the operational envelope?**
   - 500 lux (typical indoor) — baseline
   - 300 lux (cloudy day / dim room) — stress test for Cycle 3
   - 1000 lux (bright indoor) — contrast ceiling

2. **How does particle size distribution affect training?**
   - Target: 10-100μm range
   - Weight distribution: More samples near 10μm (hardest case)
   - Occlusion scenarios: 10%, 20%, 30% overlap rates

3. **Physics simulation accuracy**
   - Rayleigh/Gans scattering model for small particles
   - Realistic sensor noise (Poisson + readout + dark current)
   - Optical blur matching IMX500 + 16mm lens MTF

---

## Deliverables for Next Cycle
- [ ] Dataset: 100,000 synthetic frames with metadata
  - Ground truth: (x, y, particle_id, size)
  - Varying lighting: 300, 500, 700, 1000 lux
  - With/without occlusion scenarios
- [ ] Detection rate vs lighting curve for baseline algorithm
- [ ] **CRITICAL:** Pass/fail report on 300 lux detection rate
  - If <85% detection: RED FLAG for early pivot

---

## Blocker Risk Assessment
- HIGH: If synthetic data shows 300 lux unrecoverable
- MEDIUM: If optical simulation too simplified vs reality
- LOW: Dataset generation time (automated)

---

**Success Metric:** >90% synthetic detection at 500 lux, quantified degradation at 300 lux

**Next Sync:** Report detection rate curve to r05 before Cycle 4 review
