# CSE 168 Projects

**Collaborators:** Phoebe Royer & Jacob R. Leenerts

This repository contains three projects from CSE 168 (Winter 2024). Each project lives on its own branch.

---

## Projects

### 1. AR Final Project — Augmented Reality Presentation Loader

**Branch:** [`ar-final-project`](../../tree/ar-final-project)

A visual augmented reality presentation object loader for an enhanced presenting experience. The presenter can project 3D object assets into an augmented reality space through a WebXR-compatible browser or headset. Objects anchor to real-world surfaces and can be manipulated and shared with viewers.

**Key Features:**
- 3D model placement via hit-testing and anchors
- GLTF/GLB model loading with PBR materials
- Video content integration
- Multi-user presenter/viewer architecture
- Works on any WebXR-compatible device or browser

**Built with:** WebXR, JavaScript, gl-matrix, Three.js

---

### 2. AR Fruit Ninja

**Branch:** [`ar-fruit-ninja`](../../tree/ar-fruit-ninja)

A Fruit Ninja-style game built for augmented reality using Unity and AR Foundation. Fruits spawn into the AR environment and the player slices them using hand-tracked blade mechanics.

**Key Features:**
- AR plane detection and environment integration
- Hand-tracked blade slicing mechanic
- Multiple fruit types (apple, kiwi, lemon, orange, watermelon)
- Score tracking and game flow
- Meta Quest / Oculus headset support

**Built with:** Unity, C#, AR Foundation, Meta XR SDK

---

### 3. VR Jenga

**Branch:** [`vr-jenga`](../../tree/vr-jenga)

A virtual reality Jenga game built with Three.js and WebXR. Players can interact with a physics-based Jenga tower using VR controllers in an immersive 3D environment.

**Key Features:**
- Realistic physics simulation with Rapier physics engine
- VR controller interaction for pulling and placing blocks
- WebXR support for VR headsets
- Orbit controls for non-VR desktop viewing

**Built with:** Three.js, WebXR, Rapier Physics, JavaScript
