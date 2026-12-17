// The text and numbers of the profile images. Change them here, then run `npm run build`.

const basal = 'https://github.com/rkinas/basal'
const owner = 'Butterski'
// The list of basal contributions by pull request.
const pulls = `${basal}/blob/main/CONTRIBUTING.md#contributors-by-pull-request`
// My pull requests in the other projects that the card shows.
const elsewhere = `https://github.com/search?q=is%3Apr+author%3A${owner}+repo%3Avllm-project%2Fguidellm+repo%3AEL4CTEO%2Ffast-anything+repo%3AIngenixAI%2FThalamus-Decision+repo%3Awillemt%2Fpytest-asyncio-cooperative&type=pullrequests&s=created&o=desc`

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

// https://github.com/rkinas/basal/pull/26
const cpu = {
  id: 'cpu',
  label: 'Compress on a CPU',
  value: '10.2×',
  unit: 'faster',
  bars: [['before', 439.1, '439 s'], ['after', 43.1, '43 s']],
  scale: 439.1,
  detail: 'basal-2.0-mini · 41 prompts · 6-core Ryzen 5 PRO 4650GE · same top answers',
  source: 'basal PR #26',
  alt: 'Compress on a CPU: 439.1 seconds before, 43.1 after, 10.2 times faster. basal-2.0-mini, a compress request of 41 prompts, 6-core AMD Ryzen 5 PRO 4650GE, the same top answers. Source: basal pull request 26.',
}

// https://github.com/rkinas/basal/pull/16
const split = {
  id: 'split',
  label: 'Sentence splitting of a long text',
  value: '13 s → 4 ms',
  bars: [['before', 12973, '13 s'], ['after', 4.3, '4 ms']],
  scale: 12973,
  detail: 'basal compress · 98k characters, 1,636 sentences · the same units',
  source: 'basal PR #16',
  alt: 'Sentence splitting of a long text: 12,973 milliseconds before, 4.3 after. basal compress, a Polish text of 98 thousand characters and 1,636 sentences, the same units. Source: basal pull request 16.',
}

// https://github.com/rkinas/basal/pull/47
const start = {
  id: 'start',
  label: 'Shorter start after a reboot',
  value: 'Up to 43%',
  states: [['mini', '417 → 238 s'], ['4.5B', '823 → 519 s']],
  detail: 'RTX 4060 Ti 16 GB · compiled code kept outside /tmp · same probabilities',
  source: 'basal PR #47',
  alt: 'Shorter start after a reboot: basal-2.0-mini 417 seconds before, 238 after; basal-2.0-4.5B 823 before, 519 after; up to 43 percent shorter. RTX 4060 Ti 16 GB, the compiled code kept outside /tmp, the same probabilities. Source: basal pull request 47.',
}

// https://github.com/vllm-project/guidellm/pull/1459
const tool = {
  id: 'tool',
  label: 'Parsing a streamed 1 MB tool call',
  value: '229 → 26',
  unit: 'ms',
  bars: [['before', 229.5, '229.5'], ['after', 26.1, '26.1']],
  scale: 229.5,
  detail: 'guidellm · arguments in 64-byte fragments · CPython 3.12, one core · merged',
  source: 'guidellm PR #1459',
  alt: 'Parsing a streamed tool call of 1 MB: 229.5 milliseconds before, 26.1 after, 8.8 times faster. guidellm, arguments in 64-byte fragments, CPython 3.12 on one pinned core. Source: guidellm pull request 1459, merged.',
}

// https://github.com/IngenixAI/Thalamus-Decision/pull/1
const thalamus = {
  id: 'thalamus',
  label: 'Thalamus-Decision-9B on a 16 GB card',
  value: '24 → 16',
  unit: 'GB',
  states: [['before', 'needs a 24 GB GPU'], ['after', 'runs on 16 GB, same logits']],
  detail: 'RTX 4060 Ti 16 GB · weights placed between GPU and host · proposed, PR #1 open',
  source: 'Thalamus-Decision PR #1',
  alt: 'Thalamus-Decision-9B on a 16 GB card: it needed a 24 GB GPU before, it runs on 16 GB with the same logits after. RTX 4060 Ti 16 GB, weights placed between the GPU and host memory. Source: Thalamus-Decision pull request 1, proposed and open.',
}

// https://github.com/EL4CTEO/fast-anything/pull/138
const bench = {
  id: 'bench',
  label: 'Benchmarks with a control row',
  value: '11 PRs',
  unit: 'merged',
  states: [['before', '275× from five runs'], ['after', '234× wall, 95× CPU time']],
  detail: 'fast-anything · rotated rounds, an A/A control, CPU time · the fuzzy-dedupe demo',
  source: 'fast-anything PR #138',
  alt: 'Benchmarks with a control row in fast-anything: its demo reported 275 times from five runs before; with rotated rounds, an A/A control and CPU time it reports 234 times by wall time and 95 times by CPU time. 11 pull requests merged. Source: fast-anything pull request 138.',
}

// https://github.com/Butterski/rayomd#release-by-release
const png = {
  id: 'png',
  label: 'A 1024×1024 PNG into a PDF',
  value: '90.6 → 10.6',
  unit: 'ms',
  bars: [['3.2.0', 90.6, '90.6'], ['5.2.5', 10.6, '10.6']],
  scale: 90.6,
  detail: 'RayoMD 3.2.0 to 5.2.5 · its own PNG decoder and encoder · one pinned core',
  source: `${owner}/rayomd`,
  alt: 'A 1024 by 1024 PNG into a PDF: 90.6 milliseconds in RayoMD 3.2.0, 10.6 in 5.2.5. Its own PNG decoder and encoder, one pinned core. Source: Butterski/rayomd.',
}

// https://doi.org/10.1007/978-3-032-27927-9_23
const paper = {
  id: 'paper',
  label: 'Springer chapter, sole author',
  value: 'Peer-reviewed',
  states: [['topic', 'RAG with inference isolation'], ['corpus', '303 Polish enterprise documents']],
  detail: 'Embedding choice and prompt-injection robustness · LNNS, DepCoS-RELCOMEX 2026',
  source: 'Springer LNNS',
  alt: 'Springer chapter, sole author, peer-reviewed: Compliance-First RAG with Inference Isolation, on embedding choice and prompt-injection robustness in a corpus of 303 Polish enterprise documents. Springer LNNS, DepCoS-RELCOMEX 2026.',
}

// Talks, the newest first. The value is what a visitor can open at the source.

// https://mkuch.pl/talks/4
const loot = {
  id: 'loot',
  label: 'Bank-Grade Loot',
  value: 'Slides',
  states: [['event', 'Game Industry Conference'], ['date', '22 October 2026']],
  detail: 'Preventing dupes in game backends: transactions, locks, idempotency keys, an outbox',
  source: 'mkuch.pl/talks/4',
  alt: 'Talk: Bank-Grade Loot, preventing dupes in game backends with transactions, locks, idempotency keys and a transactional outbox. Game Industry Conference, 22 October 2026. Slides at mkuch.pl/talks/4.',
}

// https://mkuch.pl/talks/3
const homelab = {
  id: 'homelab',
  label: 'Build. Break. Get a job.',
  value: 'Slides',
  states: [['event', 'HackYeah'], ['date', '3 October 2026']],
  detail: 'Homelab as a cheat code on your resume · in Polish',
  source: 'mkuch.pl/talks/3',
  alt: 'Talk: Build. Break. Get a job. Homelab as a cheat code on your resume, in Polish. HackYeah, 3 October 2026. Slides at mkuch.pl/talks/3.',
}

// https://mkuch.pl/talks/2
const vpn = {
  id: 'vpn',
  label: 'The Magic of TUN/TAP',
  value: 'Recording',
  states: [['event', 'Poznań Free Software Fest'], ['date', '30 May 2026']],
  detail: 'Writing a custom VPN in 100 lines of Python: raw IP packets, encrypted, over UDP',
  source: 'mkuch.pl/talks/2',
  alt: 'Talk: The Magic of TUN/TAP, writing a custom VPN in 100 lines of Python with raw IP packets, encrypted and sent over UDP. Poznań Free Software Fest, 30 May 2026. Recording at mkuch.pl/talks/2.',
}

// https://mkuch.pl/talks/1
const docker = {
  id: 'docker',
  label: 'Writing our own Docker',
  value: 'Recording',
  states: [['event', '20th Linux Session'], ['date', '25 April 2026']],
  detail: 'In 100 lines of Python: an isolated container from scratch, to show how containers work',
  source: 'mkuch.pl/talks/1',
  alt: 'Talk: Writing our own Docker in 100 lines of Python, an isolated container built from scratch to show how containers work. 20th Linux Session, 25 April 2026. Recording at mkuch.pl/talks/1.',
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

const gui = {
  id: 'gui',
  name: 'RayoMD GUI',
  does: 'Markdown editor with a live PDF preview, on my own C++ toolkit and software renderer.',
  states: [['in', 'Markdown, as you type'], ['out', 'a live PDF preview']],
  value: 'Native',
  basis: 'Linux, Omarchy and Windows',
  repo: `${owner}/rayomd-gui`,
  alt: 'RayoMD GUI is a Markdown editor with a live PDF preview, built on my own C++ toolkit and software renderer. It is native on Linux, Omarchy and Windows. Repository: Butterski/rayomd-gui.',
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
  note: 'Each result applies to the workload and hardware shown. The times of my projects are fresh processes on an AMD Ryzen 5 PRO 4650GE. Row 1 opens my basal pull requests, row 2 my pull requests in other projects, row 3 my repositories, row 4 mkuch.pl.',
  // The rows under the hero. A row shows its views one after the other and starts with the
  // first. An image in a README has one link, so the link of a row is a page that lists all
  // that the row shows.
  rows: [
    { id: 'basal', href: pulls, views: [memory, throughput, fit, compress, cpu, split, start] },
    { id: 'upstream', href: elsewhere, views: [tool, pool, thalamus, bench] },
    { id: 'projects', href: `https://github.com/${owner}?tab=repositories`, views: [rayopdf, rayomd, png, gui, hlbuilder] },
    { id: 'site', href: profile.href, views: [paper, loot, homelab, vpn, docker] },
  ],
}
