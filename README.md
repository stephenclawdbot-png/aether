# AETHER

**Status**: Pending Hardware  
**Version**: Research Phase  
**Last Updated**: 2026-03-28

## Vision

AETHER is a research initiative to create a true volumetric display without screens, glasses, or projectors. Pure ambient light manifesting in space—visible from any angle, physically present.

## Overview

The AETHER project explores novel approaches to free-space volumetric display technology. Unlike conventional displays that project onto surfaces or require AR/VR headsets, AETHER aims to create self-luminous volumes of light that occupy real 3D space.

### Key Challenges

1. **Particle Tracking**: Real-time tracking of 100,000+ invisible passive particles in a 3D volume
2. **Scale Requirements**: Sub-millisecond processing for individual particle tracking
3. **Passive Particle Compatibility**: Particles have no emission and no intrinsic contrast

## Technical Approach: SH-PTV

**Sparse Holographic Particle Tracking Velocimetry (SH-PTV)**

A combination of:
- **Digital Inline Holographic Microscopy (DIHM)**
- **Learned sparse reconstruction**
- **GPU-accelerated 3D particle detection**

### Why This Approach?

1. **Scale-appropriate**: Single hologram encodes 3D information for thousands of particles simultaneously
2. **Passive-particle compatible**: Requires only scattering (Re > 0.1), no emission needed
3. **Computationally tractable**: FFT-based reconstruction + sparse CNN = O(N log N) complexity
4. **Proven at scale**: Commercial systems track 10K-100K particles at 30-60 FPS

## Specifications

| Parameter | Target Specification |
|-----------|---------------------|
| Volume Size | 10 cm × 10 cm × 5 cm (5000 cm³) |
| Particle Count | 100,000 |
| Particle Density | 20 particles/cm³ |
| Inter-particle Spacing | ~2.7 mm (mean) |
| Required Resolution | 50 μm (lateral), 200 μm (axial) |
| Laser | λ=532nm, 100mW CW |

## Project Structure

```
aether/
├── CYCLE3_HYPOTHESIS.md       # Technical hypothesis document
├── CYCLE_01_ANALYSIS.md       # Initial cycle analysis
├── CYCLE_02_ANALYSIS.md       # Second cycle findings
├── CYCLE_03_ANALYSIS.md       # Third cycle analysis
├── CYCLE_LOG.md               # Development log
├── coind_simulation.py         # Coincidence detection simulation
├── coind_simulation_results.png
├── particle_reconstruction_prototype.py
└── r*_*.md                     # Research directive files
```

## How It Works

### Recording Phase

```
Laser (λ=532nm, 100mW CW) → Beam Expander → Sample Volume → Recording Camera
                                       ↑
                                (Particles scatter light)
```

**Principle**: Particles scatter incident light, creating interference with the unscattered reference beam. This encodes 3D position in the resulting hologram fringe pattern.

**Key Insight**: Each particle creates a characteristic Fresnel zone pattern where:
- **Center location** encodes lateral (x,y) position
- **Ring spacing** encodes axial (z) position via: Δr² = λz/n

### Reconstruction Pipeline

1. **Capture hologram** with high-speed camera
2. **FFT-based backpropagation** to multiple z-planes
3. **Sparse CNN** extracts particle locations from each plane
4. **3D triangulation** across planes to determine precise (x,y,z)
5. **Particle tracking** over time for velocity/trajectory

## Current Status

### Completed
- ✅ Theoretical framework established
- ✅ Simulation prototype developed
- ✅ Initial hardware requirements defined

### In Progress
- 🔄 Hardware component selection
- 🔄 Optical system design
- 🔄 Particle tracking algorithm optimization

### Blocked
- ⏸️ Waiting for specialized optical components
- ⏸️ Custom PCB design for control electronics

## Dependencies

- Python 3.9+
- NumPy (for numerical operations)
- CuPy (optional, for GPU acceleration)
- PyTorch (for learned reconstruction)
- OpenCV (for camera interface)

## Running Simulations

```bash
python3 coind_simulation.py
```

This will generate particle tracking visualizations and performance metrics.

## Next Steps

1. **Hardware Acquisition**: Source laser, cameras, and optical components
2. **Prototype Construction**: Build proof-of-concept optical bench
3. **Algorithm Development**: Implement real-time reconstruction pipeline
4. **Integration Testing**: Combine optical and computational subsystems

## Research Papers & References

See `CYCLE3_HYPOTHESIS.md` for detailed technical references and bibliography.

## Contributing

This is a research project in active development. For questions or contributions, refer to the CYCLE_LOG.md for current research direction.

## License

Research use only. See LICENSE for details.

---

*Part of the Alix Research ecosystem*
