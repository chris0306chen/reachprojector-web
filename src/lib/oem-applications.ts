import { russianApplications } from './oem-applications-ru'

export type OemApplication = {
  slug: string
  title: string
  summary: string
  fit: string
  requirements: string[]
  integration: string[]
  questions: string[]
  typicalSpecs?: string
}

export type OemReferenceConfiguration = {
  model: string
  resolution?: string
  brightnessLm?: number
  throwRatio?: string
  throwDistance?: string
  engineSizeMm?: string
  driverBoardIncluded?: string
  inputInterface?: string
  power?: string
  focusType?: string
  typicalApplications?: string
}

export const oemApplications: OemApplication[] = [
  {
    slug: 'embedded-display',
    title: 'Embedded Display Modules',
    summary: 'Projection assemblies for equipment manufacturers building display capability into their own hardware.',
    fit: 'For a short-throw projection module, divide the lens-to-surface distance by the image width to estimate the throw ratio. Specify the closest focus distance separately. For an HDMI driver board, include your video source, input timing and the space available for cables and cooling.',
    requirements: ['Optical envelope and mounting points', 'Target image size and throw distance', 'Resolution and brightness target', 'Input interface and control method', 'Power budget and thermal path'],
    integration: ['Mechanical clearance and lens protection', 'Power conversion and heat removal', 'Focus, image flip and installation orientation', 'Controller, firmware and test-pattern workflow'],
    questions: ['What equipment will contain the module?', 'What are the maximum module dimensions?', 'What image size and working distance are required?', 'How many samples and pilot units are expected?'],
  },
  {
    slug: '3d-printing',
    title: '3D Printing Projection',
    summary: 'Projection engines for resin-curing and imaging systems.',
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

export function getOemApplication(slug: string, locale = 'en') {
  return (locale === 'ru' ? russianApplications : oemApplications).find((application) => application.slug === slug)
}

// Populated only from supplier-confirmed source data. Keep empty until that file is supplied.
export const oemReferenceConfigurations: OemReferenceConfiguration[] = []

export const customerReferencedPlatform = {
  model: 'TI DLP230KP',
  status: 'Compact HD DMD platform for embedded projection development.',
  summary: 'DLP230KP is a digital micromirror device (DMD) platform for compact projection designs. A complete assembly pairs the DMD with the controller, illumination, optics, power and thermal architecture selected for the application.',
  confirmedPublicNotes: [
    'DLP230KP is a 0.23-inch HD DMD platform with 1280 × 720 maximum display resolution and a 960 × 540 micromirror array.',
    'The platform uses the DLPC3434 display controller and supports DLPA2000, DLPA2005 or DLPA3000 power / LED drivers.',
    'A complete projection assembly requires a compatible optical engine, controller, illumination, power and thermal design.',
  ],
  requiredConfirmation: [
    'Complete optical-engine supplier and exact module part number',
    'Illumination source, brightness, throw distance and focus range',
    'Optical-engine dimensions and mounting drawing',
    'Controller board, input interface and power requirements',
    'Sample availability, pricing, MOQ and technical documents',
  ],
}
