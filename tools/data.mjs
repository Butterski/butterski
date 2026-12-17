// The text and numbers of the profile images. Change them here, then run `npm run build`.

const basal = 'https://github.com/rkinas/basal'
const owner = 'Butterski'
// The list of basal contributions by pull request.
const pulls = `${basal}/blob/main/CONTRIBUTING.md#contributors-by-pull-request`

export const profile = {
  name: 'Miłosz Kucharski',
  role: 'Cloud & Data Platform Engineer',
  headline: ['I speed up', 'the slow slop.'],
  lines: ['Azure & Databricks at Erste Bank Polska.', 'Open-source performance work after hours.'],
  href: 'https://mkuch.pl',
}

// Results. Each result keeps its hardware and its workload in `detail`. The comment above a
// result is its source.

// https://github.com/rkinas/basal/pull/37#issuecomment-6339687829
const memory = {
  id: 'memory',
  label: 'GPU memory after warm-up',
  value: '16.6 → 7.3',
  unit: 'GB',
  // Bars: label, measured value, text beside the bar. `scale` is the value of a full bar.
  bars: [['before', 16.6, '16.6'], ['after', 7.3, '7.3']],
  scale: 16.6,
  detail: 'basal-2.0-mini · compact batches · H100 · validated upstream',
  source: 'basal PR #35 and #37',
  alt: 'GPU memory after warm-up: 16.6 GB before, 7.3 GB after. basal-2.0-mini, compact batches, H100, validated upstream. Source: basal pull requests 35 and 37.',
}

// https://github.com/rkinas/basal/pull/29
const throughput = {
  id: 'throughput',
  label: 'Decision throughput',
  value: '+64%',
  unit: 'decisions/s',
  bars: [['before', 66.8, '66.8'], ['after', 109.4, '109.4']],
  scale: 109.4,
  detail: 'basal-2.0-mini · RTX 4060 Ti 16 GB · 16 clients, single-question workload',
  source: 'basal PR #29',
  alt: 'Decision throughput: 66.8 decisions per second before, 109.4 after, plus 64 percent. basal-2.0-mini, RTX 4060 Ti 16 GB, 16 clients, single-question workload. Source: basal pull request 29.',
}

// https://github.com/rkinas/basal/pull/41
const fit = {
  id: 'fit',
  label: 'basal-2.0-4.5B on a 16 GB card',
  value: 'Now starts',
  // A result without a pair of measured values shows words, not bars.
  states: [['before', 'out of memory at graph capture'], ['after', 'ready, 14,424 MiB after start']],
  detail: 'RTX 4060 Ti 16 GB · memory-aware CUDA graph capture',
  source: 'basal PR #41',
  alt: 'basal-2.0-4.5B on a 16 GB card: out of memory at graph capture before, ready with 14,424 MiB after start now. RTX 4060 Ti 16 GB, memory-aware CUDA graph capture. Source: basal pull request 41.',
}

// https://github.com/rkinas/basal/pull/39#issuecomment-6359074464
const compress = {
  id: 'compress',
  label: 'Faster compress',
  value: 'Up to 1.49×',
  states: [['4.5B', '1.27 to 1.49× faster'], ['mini', '1.18 to 1.30× faster']],
  detail: 'Documents of 1.5k to 6k tokens · H100 · upstream measurements',
  source: 'basal PR #39',
  alt: 'Faster compress: 1.27 to 1.49 times faster on basal-2.0-4.5B, 1.18 to 1.30 times on basal-2.0-mini. Documents of 1.5k to 6k tokens, H100, upstream measurements. Source: basal pull request 39.',
}

// https://github.com/Butterski/pytest-poolwatch#the-diagnostic-that-matters
const pool = {
  id: 'pool',
  label: 'Async test pool utilization',
  value: '34.2 → 73.1%',
  bars: [['before', 34.2, '34.2%'], ['after', 73.1, '73.1%']],
  scale: 100,
  detail: 'pytest-asyncio-cooperative · controlled run · fix proposed upstream, PR #86 open',
  source: `${owner}/pytest-poolwatch`,
  alt: 'Async test pool utilization: 34.2 percent before, 73.1 percent after. pytest-asyncio-cooperative, controlled run, fix proposed upstream in pull request 86, which is open. Source: pytest-poolwatch.',
}

// Projects. A view with `name` is a project.

const rayopdf = {
  id: 'rayopdf',
  name: 'RayoPDF',
  // At most two lines beside the other columns of the wide layout.
  does: 'Rebuilds headings, tables, code and formulas from the page layout. One 2.3 MB executable.',
  // What goes in and what comes out.
  states: [['in', 'PDF'], ['out', 'Markdown, JSON, HTML, text']],
  value: '1.01',
  unit: 'ms',
  // What the value counts.
  basis: 'one-page PDF, start to exit',
  repo: `${owner}/rayopdf`,
  alt: 'RayoPDF turns PDF into Markdown, JSON, HTML and text. It rebuilds headings, tables, code and formulas from the page layout, as one 2.3 MB executable. A one-page PDF takes 1.01 ms, start to exit. Repository: Butterski/rayopdf.',
}

const rayomd = {
  id: 'rayomd',
  name: 'RayoMD',
  does: 'Writes the PDF bytes itself: no browser, LaTeX or Pandoc. Typesets math and draws Mermaid.',
  states: [['in', 'Markdown'], ['out', 'PDF, PDF/A-3b, PDF/UA-1']],
  value: '0.76',
  unit: 'ms',
  basis: 'short note, start to exit',
  repo: `${owner}/rayomd`,
  alt: 'RayoMD turns Markdown into PDF, PDF/A-3b and PDF/UA-1. It writes the PDF bytes itself, without a browser, LaTeX or Pandoc, typesets math and draws Mermaid diagrams. A short note takes 0.76 ms, start to exit. Repository: Butterski/rayomd.',
}

const hlbuilder = {
  id: 'hlbuilder',
  name: 'HLBuilder',
  does: 'Visual homelab planner. Assigns addresses and sizes hardware for the services you run.',
  states: [['in', 'a network drawn on a canvas'], ['out', 'addresses, hardware, config files']],
  value: 'hlbldr.com',
  basis: 'hundreds of users',
  repo: `${owner}/homelab-builder`,
  alt: 'HLBuilder is a visual homelab planner. You draw a network on a canvas. It assigns addresses, sizes hardware for the services you run and writes config files. It runs at hlbldr.com and has hundreds of users. Repository: Butterski/homelab-builder.',
}

export const card = {
  note: 'Each result applies to the workload and hardware shown. The times of my projects are fresh processes on an AMD Ryzen 5 PRO 4650GE. Rows 1 and 2 open my basal pull requests, row 3 my repositories.',
  // The rows under the hero. A row shows its views one after the other and starts with the
  // first. An image in a README has one link, so the link of a row is a page that lists all
  // that the row shows.
  rows: [
    { id: 'memory', href: pulls, views: [memory, fit] },
    { id: 'speed', href: pulls, views: [throughput, compress] },
    { id: 'projects', href: `https://github.com/${owner}?tab=repositories`, views: [rayopdf, rayomd, hlbuilder, pool] },
  ],
}
