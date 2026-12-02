export type OemApplication = {
  slug: string
  title: string
  summary: string
  fit: string
  requirements: string[]
  integration: string[]
  questions: string[]
}

export const oemApplications: OemApplication[] = [
  {
    slug: 'embedded-display',
    title: 'Embedded Display Modules',
    summary: 'Projection assemblies for equipment manufacturers building display capability into their own hardware.',
    fit: 'Start with the available envelope, image size, throw distance and control interface. A module is selected only after those constraints are understood.',
    requirements: ['Optical envelope and mounting points', 'Target image size and throw distance', 'Resolution and brightness target', 'Input interface and control method', 'Power budget and thermal path'],
    integration: ['Mechanical clearance and lens protection', 'Power conversion and heat removal', 'Focus, image flip and installation orientation', 'Controller, firmware and test-pattern workflow'],
    questions: ['What equipment will contain the module?', 'What are the maximum module dimensions?', 'What image size and working distance are required?', 'How many samples and pilot units are expected?'],
  },
  {
    slug: '3d-printing',
    title: '3D Printing Projection',
    summary: 'Technical sourcing for projection engines used in resin-curing and imaging systems, subject to optical and wavelength verification.',
    fit: 'Suitability depends on the light source, wavelength, pixel size, exposure profile, resin and build area. Those facts must be confirmed before a recommendation.',
    requirements: ['Light source and wavelength', 'Pixel size and projected build area', 'Exposure control and uniformity', 'Optical working distance', 'Controller and image input'],
    integration: ['Optical alignment and calibration', 'Thermal management around the light source', 'Exposure timing and grayscale control', 'Safety enclosure and service access'],
    questions: ['Which resin and wavelength are required?', 'What pixel size and build area are needed?', 'What exposure and calibration controls are available?', 'Is the requirement a lab sample or a production design-in?'],
  },
  {
    slug: 'industrial-work-guidance',
    title: 'Industrial Work Guidance',
    summary: 'Projection for visual instructions, positioning, assembly guidance and process communication in work environments.',
    fit: 'The selection depends on ambient light, working distance, duty cycle, mounting direction and the stability of the projected image during operation.',
    requirements: ['Ambient light and contrast target', 'Working distance and projected area', 'Continuous operating duty cycle', 'Mounting orientation and vibration', 'Trigger, network or control interface'],
    integration: ['Enclosure and heat dissipation', 'Calibration and repeatable alignment', 'Image rotation and orientation', 'Service access and replacement planning'],
    questions: ['Where will the module be installed?', 'What lighting and environmental conditions apply?', 'How long must it run continuously?', 'What control signal or software will drive it?'],
  },
  {
    slug: 'interactive-education',
    title: 'Interactive Education Equipment',
    summary: 'Projection modules for interactive learning systems, classroom devices and collaborative display equipment.',
    fit: 'Short-throw geometry, brightness, latency and compatibility with the interactive sensing system are the first selection filters.',
    requirements: ['Throw ratio and image size', 'Brightness under classroom lighting', 'Input latency and refresh mode', 'Interactive sensor or camera compatibility', 'Operating system and controller path'],
    integration: ['Short-throw mechanical alignment', 'Touch or camera calibration', 'Audio and external display connectivity', 'Thermal design for classroom duty cycles'],
    questions: ['Which interactive sensor or camera is used?', 'What screen size and installation distance are available?', 'What latency and refresh requirements apply?', 'Is the device designed for fixed installation or mobile use?'],
  },
  {
    slug: 'logo-projection',
    title: 'Logo Projection',
    summary: 'Compact projection for branding, signage, product presentation and spatial effects.',
    fit: 'A useful match starts with the logo image size, projection distance, focus range, content update method and installation angle.',
    requirements: ['Logo image size and projection distance', 'Focus range and optical sharpness', 'Brightness and ambient-light conditions', 'Content format and update path', 'Rotation, flip and installation orientation'],
    integration: ['Mounting and cable routing', 'Content playback and update workflow', 'Heat removal for continuous operation', 'Service access and replacement planning'],
    questions: ['What logo size and distance are required?', 'Is the content fixed or updated electronically?', 'What installation angle and orientation apply?', 'How many samples are needed for evaluation?'],
  },
]

export function getOemApplication(slug: string) {
  return oemApplications.find((application) => application.slug === slug)
}

export const customerReferencedEngine = {
  model: 'Ongine OPD25',
  status: 'Customer-referenced model — supplier verification required',
  summary: 'The model was named in a customer sourcing request for a compact RGB projection prototype. No public datasheet or official OPD25 listing was found in the sources reviewed.',
  publicReferences: [
    { label: 'Ongine Technology product page', url: 'https://www.ongine.com.cn/index.php/en/product' },
    { label: 'TI partner listing for Ongine DLP3010 modules', url: 'https://www.ti.com/tool/ONGIN-3P-DLP3010-D' },
  ],
  confirmedPublicNotes: [
    'TI publicly lists Ongine OPD20, OPD22, OPD27 and OPD51P as 720p DLP3010 optical modules for mobile projectors.',
    'The public sources reviewed do not confirm OPD25 specifications, controller compatibility, availability or production status.',
  ],
  requiredConfirmation: [
    'Exact manufacturer part number and revision',
    'Resolution, brightness, throw distance and focus range',
    'Optical-engine dimensions and mounting drawing',
    'Controller board, input interface and power requirements',
    'Sample availability, pricing, MOQ and technical documents',
  ],
}
