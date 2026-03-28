# Collaboration Directive: r01 × r05
**Agent Pair:** Vision/Optics (r01) + Systems Integration (r05)  
**Focus Domain:** Prototype Hardware Specification  
**Cycle:** 3

---

## Mission
Finalize the hardware BOM and integration plan for the Cycle 4-5 prototype build.

## Critical Questions
1. **Camera module selection**
   - Sony IMX500 eval kit availability and lead time?
   - Alternative: IMX477 (Raspberry Pi HQ cam) with NIR filter?
   - Global shutter requirement vs rolling shutter tradeoffs

2. **Optical path specification**
   - 16mm f/2.8 lens — sufficient FOV for target volume?
   - NIR bandpass filter specs (700nm longpass? 700-900nm bandpass?)
   - Lens coating requirements for NIR transmission

3. **Jetson integration**
   - Orin Nano 8GB sufficient for hybrid pipeline?
   - MIPI-CSI interface compatibility with selected camera
   - Thermal management: heatsink + fan specs
   - Power budget: 15W sustained operation

---

## Deliverables for Next Cycle
- [ ] Finalized BOM with:
  - Part numbers for all components
  - Lead times and supplier information
  - Unit cost breakdown
- [ ] Integration diagram:
  - Camera → Jetson connections
  - Power distribution
  - Mechanical mounting approach
- [ ] Risk assessment:
  - Long lead time items (mitigation: alternatives)
  - Integration unknowns (testing plan)

---

## Blocker Risk Assessment
- HIGH: If IMX500 unavailable (>8 week lead time)
- MEDIUM: If total BOM exceeds $1,500 target
- LOW: MIPI driver issues (community solutions available)

---

**Success Metric:** BOM finalized with <$1,500 cost and <4 week procurement time

**Next Sync:** Hand BOM to r03 for procurement alignment
