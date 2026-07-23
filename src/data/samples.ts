export const SAMPLE_SPATIAL_NEWSFEED = `--- SPATIAL COMPUTING WEEKLY BRIEF #42 ---

ITEM 1: Alliance for OpenUSD Releases OpenUSD v24.11 with Real-Time Physics Specification
The Alliance for OpenUSD (AOUSD) announced the release of OpenUSD version 24.11, introducing standardized rigid-body dynamics and real-time material shader definitions across CAD and spatial engines. Nvidia, Apple, and Pixar confirmed immediate integration into Omniverse and VisionOS asset pipelines, eliminating 3D mesh format conversion lag.
Source: https://aousd.org/news/openusd-24-11-spec-release

ITEM 2: Geospatial AI Startup Unveils 1-Centimeter LiDAR Point Cloud Streaming via WebGPU
Spatial computing startup AeroTwin released its WebGPU-powered point cloud engine capable of rendering 100M LiDAR points in browser at 60 FPS without server pre-rendering. Field engineers and spatial nomads can now perform real-time structural audits from mobile devices or lightweight XR glasses over standard 5G connections.
Source: https://aerotwin.io/blog/webgpu-lidar-streaming-v2

ITEM 3: Enterprise Survey: 68% of Automotive Factories Deploying Digital Twin Operations
A new industrial report highlights that 68% of Tier-1 automotive manufacturing plants now utilize real-time spatial digital twins to coordinate autonomous mobile robots (AMRs). Plant managers report an average 22% reduction in downtime through predictive spatial simulation.
Source: https://spatialtechinsights.com/reports/automotive-digital-twins-2026`;

export const TONE_LABELS: Record<string, { label: string; description: string; icon: string }> = {
  visionary: {
    label: 'Visionary Thought Leader',
    description: 'High-level industry impact, future-looking insights, authoritative tone',
    icon: 'Sparkles',
  },
  technical: {
    label: 'Deep-Dive Technical',
    description: 'Focus on architecture, specs, performance benchmarks, and developer workflows',
    icon: 'Code2',
  },
  signal: {
    label: 'Quick Signal / TL;DR',
    description: 'Ultra-concise, high-density key takeaways for fast scanning',
    icon: 'Zap',
  },
  'hot-take': {
    label: 'Counter-Intuitive / Hot Take',
    description: 'Challenges industry conventions, triggers discussions and comments',
    icon: 'Flame',
  },
};

export const VISUAL_STYLE_LABELS: Record<string, { label: string; tag: string; description: string }> = {
  'industrial-ar-field': {
    label: 'Industrial AR Field & Rugged Inspection',
    tag: 'High-resolution 35mm photograph of a real industrial field engineer inspecting a refinery, holding a ruggedized tablet with vibrant AR thermal HUD overlays, pressure callouts, LiDAR heatmap overlay on physical pipes, SpatialNomads watermark --ar 16:9',
    description: 'Realistic industrial photo with thermal & LiDAR AR HUD overlays on real machinery',
  },
  'digital-twin-command': {
    label: 'Digital Twin Command Room',
    tag: 'Editorial photograph of an operations director in a real modern industrial control room, viewing an augmented reality floating 3D holographic digital twin overlaid on a glass table with live metrics, SpatialNomads watermark --ar 16:9',
    description: 'Real control room photography with floating AR digital twin HUD metrics',
  },
  'edge-ai-diagram': {
    label: 'Edge AI & Physical Hardware Field',
    tag: 'Crisp photograph of a real industrial robotic arm on a factory floor, with glowing augmented technical schematics, step-by-step AR workflow cards (1, 2, 3), and NPU latency HUD badges, SpatialNomads watermark --ar 16:9',
    description: 'Real factory floor photo with augmented schematic overlays on physical NPU hardware',
  },
  'temporal-evolution-split': {
    label: 'Temporal Evolution Split (Old vs New)',
    tag: 'Split-screen photograph of a real technician on a factory floor: left side legacy manual tools, right side same real facility with augmented 3D spatial sensing mesh overlays, SpatialNomads watermark --ar 16:9',
    description: 'Realistic split photo comparing legacy tools with augmented spatial sensing',
  },
  'spatial-3dgs-lab': {
    label: '3D Gaussian Splatting & Optical Lab',
    tag: 'High-detail photograph of an optics R&D laboratory engineer, with high-fidelity augmented reality Gaussian Splatting point-cloud overlay floating over real optical equipment, SpatialNomads watermark --ar 16:9',
    description: 'Real R&D lab photo with AR Gaussian Splatting overlays over physical optics',
  },
  'spatial-3d': {
    label: 'Realistic Facility with AR Spatial Overlay',
    tag: 'Cinematic photograph of an automated warehouse, with glowing cyan augmented reality wireframe grid and floating spatial coordinate HUD tags overlaid onto real machinery, SpatialNomads watermark --ar 16:9',
    description: 'Real-world warehouse photo with glowing spatial AR coordinate grids',
  },
  'isometric-vector': {
    label: 'Architectural Photo with Digital Twin Overlay',
    tag: 'High-angle editorial photograph of an industrial facility, with crisp vector digital twin blueprint lines and spatial data nodes overlaid directly onto the real building, SpatialNomads watermark --ar 16:9',
    description: 'Real architectural photo with vector blueprint & digital twin node overlays',
  },
  'photorealistic-lab': {
    label: 'Photorealistic XR & Wearables Lab',
    tag: 'Macro 8k photograph of a real engineer wearing sleek optical smart glasses in a high-tech cleanroom, with lens reflections and floating augmented reality UI widgets in field of view, SpatialNomads watermark --ar 16:9',
    description: '8k photo of real smart glasses with floating augmented AR UI widgets',
  },
  'lidar-pointcloud': {
    label: 'Geospatial Photo with LiDAR Point Cloud Overlay',
    tag: 'Aerial photograph of a real mountain infrastructure site, with glowing spectral rainbow LiDAR elevation point-cloud scan mesh overlaid onto the physical landscape, SpatialNomads watermark --ar 16:9',
    description: 'Real aerial landscape photo with rainbow LiDAR point cloud scan overlays',
  },
};
