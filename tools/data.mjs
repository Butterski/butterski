// The text and numbers of the profile images. Change them here, then run `npm run build`.
// Each result keeps its hardware, its workload and a link to its source.

const basal = 'https://github.com/rkinas/basal'
const owner = 'Butterski'

export const profile = {
  name: 'Miłosz Kucharski',
  role: 'Cloud & Data Platform Engineer',
  headline: ['I speed up', 'the slow slop.'],
  lines: ['Azure & Databricks at Erste Bank Polska.', 'Open-source performance work after hours.'],
  href: 'https://mkuch.pl',
}

export const performance = {
  heading: 'Performance, before and after',
  note: 'Each result applies to the workload and hardware shown. Each row opens its source.',
  // The list of basal contributions by pull request. The heading and the note link to it.
  href: `${basal}/blob/main/CONTRIBUTING.md#contributors-by-pull-request`,
  results: [
    {
      id: 'memory',
      label: 'GPU memory after warm-up',
      value: '16.6 → 7.3',
      unit: 'GB',
      // Bars: label, measured value, text beside the bar. `scale` is the value of a full bar.
      bars: [['before', 16.6, '16.6'], ['after', 7.3, '7.3']],
      scale: 16.6,
      detail: 'basal-2.0-mini · compact batches · H100 · validated upstream',
      source: 'basal PR #35 and #37',
      href: `${basal}/pull/37#issuecomment-6339687829`,
      alt: 'GPU memory after warm-up: 16.6 GB before, 7.3 GB after. basal-2.0-mini, compact batches, H100, validated upstream. Source: basal pull requests 35 and 37.',
    },
    {
      id: 'throughput',
      label: 'Decision throughput',
      value: '+64%',
      unit: 'decisions/s',
      bars: [['before', 66.8, '66.8'], ['after', 109.4, '109.4']],
      scale: 109.4,
      detail: 'basal-2.0-mini · RTX 4060 Ti 16 GB · 16 clients, single-question workload',
      source: 'basal PR #29',
      href: `${basal}/pull/29`,
      alt: 'Decision throughput: 66.8 decisions per second before, 109.4 after, plus 64 percent. basal-2.0-mini, RTX 4060 Ti 16 GB, 16 clients, single-question workload. Source: basal pull request 29.',
    },
    {
      id: 'fit',
      label: 'basal-2.0-4.5B on a 16 GB card',
      value: 'Now starts',
      // Rows without a pair of measured values show words, not bars.
      states: [['before', 'out of memory at graph capture'], ['after', 'ready, 14,424 MiB after start']],
      detail: 'RTX 4060 Ti 16 GB · memory-aware CUDA graph capture',
      source: 'basal PR #41',
      href: `${basal}/pull/41`,
      alt: 'basal-2.0-4.5B on a 16 GB card: out of memory at graph capture before, ready with 14,424 MiB after start now. RTX 4060 Ti 16 GB, memory-aware CUDA graph capture. Source: basal pull request 41.',
    },
    {
      id: 'compress',
      label: 'Faster compress',
      value: 'Up to 1.49×',
      states: [['4.5B', '1.27 to 1.49× faster'], ['mini', '1.18 to 1.30× faster']],
      detail: 'Documents of 1.5k to 6k tokens · H100 · upstream measurements',
      source: 'basal PR #39',
      href: `${basal}/pull/39#issuecomment-6359074464`,
      alt: 'Faster compress: 1.27 to 1.49 times faster on basal-2.0-4.5B, 1.18 to 1.30 times on basal-2.0-mini. Documents of 1.5k to 6k tokens, H100, upstream measurements. Source: basal pull request 39.',
    },
    {
      id: 'pool',
      label: 'Async test pool utilization',
      value: '34.2 → 73.1%',
      bars: [['before', 34.2, '34.2%'], ['after', 73.1, '73.1%']],
      scale: 100,
      detail: 'pytest-asyncio-cooperative · controlled run · fix proposed upstream, PR #86 open',
      source: 'pytest-poolwatch',
      href: 'https://github.com/Butterski/pytest-poolwatch#the-diagnostic-that-matters',
      alt: 'Async test pool utilization: 34.2 percent before, 73.1 percent after. pytest-asyncio-cooperative, controlled run, fix proposed upstream in pull request 86, which is open. Source: pytest-poolwatch.',
    },
  ],
}

// The second card: own projects. Each row says what a project does and opens its repository.
export const projects = {
  heading: 'Projects, and what they do',
  note: 'Each time is the project\'s own measurement of a fresh process on an AMD Ryzen 5 PRO 4650GE. Each row opens its repository.',
  // The heading and the note link to the list of repositories.
  href: `https://github.com/${owner}?tab=repositories`,
  items: [
    {
      id: 'rayopdf',
      name: 'RayoPDF',
      // At most two lines beside the wide layout's other columns.
      does: 'Rebuilds headings, tables, code and formulas from the page layout. One 2.3 MB executable.',
      // What goes in and what comes out. The row shows the outputs one after the other, then
      // all of them in one line.
      input: 'PDF',
      outputs: ['Markdown', 'JSON', 'HTML', 'text'],
      value: '1.01',
      unit: 'ms',
      // What the value counts.
      basis: 'one-page PDF, start to exit',
      // The row shows this name and links to this repository.
      repo: `${owner}/rayopdf`,
      alt: 'RayoPDF turns PDF into Markdown, JSON, HTML and text. It rebuilds headings, tables, code and formulas from the page layout, as one 2.3 MB executable. A one-page PDF takes 1.01 ms, start to exit. Repository: Butterski/rayopdf.',
    },
    {
      id: 'rayomd',
      name: 'RayoMD',
      does: 'Writes the PDF bytes itself: no browser, LaTeX or Pandoc. Typesets math and draws Mermaid.',
      input: 'Markdown',
      outputs: ['PDF', 'PDF/A-3b', 'PDF/UA-1'],
      value: '0.76',
      unit: 'ms',
      basis: 'short note, start to exit',
      repo: `${owner}/rayomd`,
      alt: 'RayoMD turns Markdown into PDF, PDF/A-3b and PDF/UA-1. It writes the PDF bytes itself, without a browser, LaTeX or Pandoc, typesets math and draws Mermaid diagrams. A short note takes 0.76 ms, start to exit. Repository: Butterski/rayomd.',
    },
    {
      id: 'hlbuilder',
      name: 'HLBuilder',
      does: 'Visual homelab planner. Assigns addresses and sizes hardware for the services you run.',
      input: 'a network drawn on a canvas',
      outputs: ['addresses', 'hardware', 'config files'],
      value: 'hlbldr.com',
      basis: 'hundreds of users',
      repo: `${owner}/homelab-builder`,
      alt: 'HLBuilder is a visual homelab planner. You draw a network on a canvas. It assigns addresses, sizes hardware for the services you run and writes config files. It runs at hlbldr.com and has hundreds of users. Repository: Butterski/homelab-builder.',
    },
  ],
}
