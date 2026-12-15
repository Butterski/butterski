<div align="center">

<img src="assets/hero.svg" alt="Miłosz Kucharski. I speed up the slow slop. An ASCII animation: loose points settle into a ribbon, then a cube." width="100%">

**Cloud & Data Platform Engineer** · AI inference performance · native developer tools · Wrocław, Poland

[![mkuch.pl](https://img.shields.io/badge/mkuch.pl-1a1b26?style=for-the-badge&logoColor=white)](https://mkuch.pl)
[![Talks](https://img.shields.io/badge/talks_%26_slides-7aa2f7?style=for-the-badge&logoColor=1a1b26)](https://mkuch.pl/talks)
[![ORCID](https://img.shields.io/badge/ORCID-A6CE39?style=for-the-badge&logo=orcid&logoColor=white)](https://orcid.org/0009-0000-1516-0937)
![HLBuilder stars](https://img.shields.io/github/stars/Butterski/homelab-builder?style=for-the-badge&label=HLBuilder&color=bb9af7)

</div>

By day I run governed **Azure and Databricks** platforms in a bank: Terraform for a large cloud migration, access, monitoring, cost control, and AI/BI Genie so people can ask enterprise data questions in plain language. Before that I built Python test infrastructure at **Dolby**, where an LLM-assisted workflow cut more than four hours of manual regression review to under a minute in its best case.

Most code today, a lot of it AI-written, works. Often it is also slow: it starts a whole browser to write one PDF, holds GPU memory it does not need, or leaves workers idle while tests wait in the queue. That is the slop I like to fix. I profile it, find where the time and memory actually go, and replace the waste with the smallest change that holds up.

## Slop, before and after

| | Before | After | Where |
| --- | --- | --- | --- |
| basal-2.0-4.5B on a 16 GB GPU | out of memory during CUDA graph capture | starts and serves | RTX 4060 Ti · [PR #41](https://github.com/rkinas/basal/pull/41) |
| basal-2.0-mini GPU memory after warm-up | 16.6 GB | **7.3 GB** | H100 · [PR #35](https://github.com/rkinas/basal/pull/35), [#37](https://github.com/rkinas/basal/pull/37) |
| basal decision throughput, 16 clients | 66.8 /s | **109.4 /s** (+64%) | RTX 4060 Ti · [PR #29](https://github.com/rkinas/basal/pull/29) |
| basal `compress` on long documents | 1× | **up to 1.49×** | H100 · [PR #39](https://github.com/rkinas/basal/pull/39) |
| One PDF page to Markdown | 9.49 s, 1,905 MiB (docling, no OCR) | **1.09 ms, 7 MiB** (RayoPDF) | 1 CPU core · [method](https://github.com/Butterski/rayopdf/blob/master/docs/benchmarks.md) |
| Async test pool utilization | 34.2% | **73.1%** | controlled run · [upstream PR #86](https://github.com/willemt/pytest-asyncio-cooperative/pull/86) |

<sub>Each number belongs to the hardware and workload in its row. These are not general benchmarks.</sub>

## Open source

### [basal](https://github.com/rkinas/basal) · contributor

An Apache-2.0 inference engine and a family of Polish/English decision models. I work on compact batching, attention paths, CUDA graph memory, CPU execution and performance regression tests. Besides the results above: a persistent compile cache for faster cold starts, a fused attention merge in the CUDA cascade, GGUF on every physical core, and Apple Silicon (MPS) support. Full list in the [contributor credits](https://github.com/rkinas/basal#contributors).

### Things I built

<table>
<tr>
<td width="50%" valign="top">

#### [HLBuilder](https://github.com/Butterski/homelab-builder)

A visual planner for homelabs. Draw the network, place services, size the hardware and allocate IPs on one canvas. IPAM runs as a separate stateless Go service, because subnet allocation and graph traversal scale differently from the main API.

Hundreds of users, an active Discord and donations from users. Live at [hlbldr.com](https://hlbldr.com).

`React` `Go` `IPAM` `Self-hosting`

</td>
<td width="50%" valign="top">

#### [RayoPDF](https://github.com/Butterski/rayopdf)

PDF to Markdown and JSON for LLM and RAG pipelines, on the CPU, in about a millisecond per page. One C++17 binary, a 2.2 MB download, no Python, no model downloads. Every parser is fuzz-tested, unreadable text is marked instead of dropped, and Linux, macOS and Windows write identical bytes. Scores 0.944 on opendataloader-bench, and the README says where other tools do better.

`C++17` `PDF` `RAG` `Fuzzing`

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### [RayoMD](https://github.com/Butterski/rayomd)

Markdown to PDF without a browser. A native renderer writes the PDF bytes itself: no Chromium, Pandoc, LaTeX or bundled runtime. Windows GUI and a small Linux CLI. **0.447 ms** warm median and **21.10 ms** as a fresh process on the repository fixture ([snapshot](https://github.com/Butterski/rayomd/wiki/RayoMD-2.6.0-Performance-Snapshot)).

`C++17` `Markdown` `PDF`

</td>
<td width="50%" valign="top">

#### [pytest-poolwatch](https://github.com/Butterski/pytest-poolwatch) [![PyPI](https://img.shields.io/pypi/v/pytest-poolwatch?style=flat-square&color=7aa2f7)](https://pypi.org/project/pytest-poolwatch/)

Duration reports tell you which tests are slow. This plugin tells you whether your concurrent pool was actually full. It rebuilds test overlap from pytest reports, separates scheduler underfill from normal suite drain and writes terminal, JSON and HTML reports. It found a refill bug in an async scheduler.

`Python` `pytest` `asyncio`

</td>
</tr>
</table>

## How I benchmark

A claim like "10× faster" is easy to generate. A number someone else can reproduce takes work, so every result I publish comes with:

- **The setup:** hardware, workload, version and date next to each number.
- **Both costs:** warm in-process time and fresh-process time, because users pay both.
- **Fair runs:** order-balanced rounds, one tool per container, same CPU limits.
- **Regression tests:** my basal performance changes ship with tests, so a later change cannot quietly undo them.
- **The losses too:** the RayoPDF README lists the cases where other tools win.

## Research and speaking

Sole author of *Compliance-First RAG with Inference Isolation: Embedding Choice and Prompt-Injection Robustness in a Polish Enterprise Corpus* (Springer LNNS, DepCoS-RELCOMEX 2026). I tested inference-isolated RAG on 303 Polish enterprise documents for embedding quality, refusals and prompt-injection robustness.

I speak at technical conferences about infrastructure, software engineering and AI, and I placed 1st and 3rd at HackYeah. Slides and recordings: [mkuch.pl/talks](https://mkuch.pl/talks).

## Tools

| | |
| --- | --- |
| **Cloud and data** | ![Azure](https://img.shields.io/badge/Azure-0078D4?style=flat-square&logo=microsoftazure&logoColor=white) ![Databricks](https://img.shields.io/badge/Databricks-FF3621?style=flat-square&logo=databricks&logoColor=white) ![Apache Spark](https://img.shields.io/badge/Apache_Spark-E25A1C?style=flat-square&logo=apachespark&logoColor=white) ![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=flat-square&logo=terraform&logoColor=white) ![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat-square&logo=amazonwebservices&logoColor=white) |
| **Inference** | ![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white) ![CUDA](https://img.shields.io/badge/CUDA-76B900?style=flat-square&logo=nvidia&logoColor=white) ![GGUF](https://img.shields.io/badge/GGUF-333333?style=flat-square) ![RAG](https://img.shields.io/badge/RAG-412991?style=flat-square) |
| **Languages** | ![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white) ![C++](https://img.shields.io/badge/C++17-00599C?style=flat-square&logo=cplusplus&logoColor=white) ![Go](https://img.shields.io/badge/Go-00ADD8?style=flat-square&logo=go&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![SQL](https://img.shields.io/badge/SQL-4479A1?style=flat-square&logo=postgresql&logoColor=white) |
| **Ops** | ![Linux](https://img.shields.io/badge/Linux-FCC624?style=flat-square&logo=linux&logoColor=black) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) ![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=flat-square&logo=kubernetes&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white) ![GitLab CI](https://img.shields.io/badge/GitLab_CI-FC6D26?style=flat-square&logo=gitlab&logoColor=white) ![pytest](https://img.shields.io/badge/pytest-0A9EDC?style=flat-square&logo=pytest&logoColor=white) |

## Now

- GPU memory, batching and CUDA graphs in basal
- Local, private AI and open-source model serving
- Native tools that replace heavy runtimes
- AI-written code that works but wastes CPU, GPU and memory
- RAG on governed enterprise data

<div align="center">
<br>

**Have code that works but is too slow? Show me where it hurts.**<br>
[mkuch.pl](https://mkuch.pl)

</div>
