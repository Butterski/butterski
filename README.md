<div align="center">

<img src="assets/hero.svg" alt="Miłosz Kucharski. I speed up the slow slop. An ASCII animation: loose points settle into a ribbon, then a cube." width="100%">

<a href="https://mkuch.pl"><img src="assets/link-site.svg" alt="Website: mkuch.pl" height="60"></a>&nbsp;<a href="https://mkuch.pl/talks"><img src="assets/link-talks.svg" alt="Talks: mkuch.pl/talks" height="60"></a>&nbsp;<a href="https://orcid.org/0009-0000-1516-0937"><img src="assets/link-orcid.svg" alt="Research: ORCID profile" height="60"></a>

</div>

By day I run governed Azure and Databricks platforms in a bank. The rest of the time I take code that works but wastes CPU, GPU and memory, find where the time goes, and replace the waste with the smallest change that holds up.

## Performance, before and after

| | Before | After | Where |
| --- | --- | --- | --- |
| basal-2.0-4.5B on a 16 GB GPU | out of memory | starts and serves | RTX 4060 Ti · [PR #41](https://github.com/rkinas/basal/pull/41) |
| basal-2.0-mini GPU memory | 16.6 GB | **7.3 GB** | H100 · [PR #35](https://github.com/rkinas/basal/pull/35), [#37](https://github.com/rkinas/basal/pull/37) |
| basal throughput, 16 clients | 66.8 /s | **109.4 /s** | RTX 4060 Ti · [PR #29](https://github.com/rkinas/basal/pull/29) |
| basal `compress`, long documents | 1× | **up to 1.49×** | H100 · [PR #39](https://github.com/rkinas/basal/pull/39) |
| One PDF page to Markdown | 9.49 s, 1,905 MiB | **1.09 ms, 7 MiB** | 1 CPU core · [method](https://github.com/Butterski/rayopdf/blob/master/docs/benchmarks.md) |
| Async test pool utilization | 34.2% | **73.1%** | [upstream PR #86](https://github.com/willemt/pytest-asyncio-cooperative/pull/86) |

> [!NOTE]
> Each number belongs to the hardware and workload in its row. Every result lists its setup, warm and fresh-process cost, and the cases where other tools win.

## Work

- **[basal](https://github.com/rkinas/basal)** (contributor): batching, attention paths, CUDA graph memory and performance regression tests. [Credits](https://github.com/rkinas/basal#contributors)
- **[HLBuilder](https://github.com/Butterski/homelab-builder)**: visual homelab planner with a stateless Go IPAM service. Hundreds of users, live at [hlbldr.com](https://hlbldr.com).
- **[RayoPDF](https://github.com/Butterski/rayopdf)**: PDF to Markdown and JSON in about 1 ms a page. One C++17 binary, fuzz-tested, 0.944 on opendataloader-bench.
- **[RayoMD](https://github.com/Butterski/rayomd)**: Markdown to PDF without a browser. 0.447 ms warm, 21.10 ms as a fresh process.
- **[pytest-poolwatch](https://github.com/Butterski/pytest-poolwatch)**: shows whether your concurrent test pool was actually full. Found a refill bug upstream.

## Research and talks

- *Compliance-First RAG with Inference Isolation* (Springer LNNS, DepCoS-RELCOMEX 2026), sole author.
- Talks on infrastructure and AI. 1st and 3rd place at HackYeah. Slides: [mkuch.pl/talks](https://mkuch.pl/talks).

<div align="center"><br>

**Have code that works but is too slow? Show me where it hurts.** [mkuch.pl](https://mkuch.pl)

</div>
