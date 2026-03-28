# Collaboration Directive: r02 × r06
**Agent Pair:** ML/Algorithm (r02) + Signal Processing (r06)  
**Focus Domain:** Algorithm Prototype Implementation  
**Cycle:** 3

---

## Mission
Build and validate the hybrid detection pipeline on desktop before edge deployment.

## Critical Questions
1. **Background subtraction baseline**
   - Rolling average vs median filter vs MOG2?
   - Adaptation rate for changing lighting
   - Computational cost target: <2ms on desktop (proportionally faster on Jetson)

2. **Nano-detector architecture**
   - Base: YOLOv8-nano vs MobileNet-SSD vs custom?
   - Input resolution: 320×320 vs 416×416 vs 640×640?
   - Training strategy: synthetic pre-train → real fine-tune

3. **Centroid refinement accuracy**
   - Gaussian fit vs parabolic interpolation vs raw CNN output?
   - Sub-pixel target: <0.3 pixel RMS error
   - Validation against ground truth synthetic data

4. **Latency profiling**
   - Per-stage timing breakdown
   - Bottleneck identification
   - Optimization opportunities before Jetson port

---

## Deliverables for Next Cycle
- [ ] Python prototype with:
  - Background subtraction module
  - Nano-detector (trained on Cycle 3 synthetic data from r02+r03)
  - Centroid refinement module
- [ ] Latency profiling report (desktop CPU/GPU)
- [ ] Accuracy report on synthetic test set:
  - Detection rate vs particle size
  - False positive rate
  - Centroid accuracy (RMS error in pixels)

---

## Blocker Risk Assessment
- HIGH: If nano-detector fails to generalize from synthetic to real
- MEDIUM: If latency on desktop >50ms (implies Jetson will struggle)
- LOW: Training convergence (standard supervised learning)

---

**Success Metric:** <50ms total pipeline on desktop, <0.3 pixel centroid RMS, >90% detection

**Next Sync:** Profiling results guide Cycle 4 optimization priorities
