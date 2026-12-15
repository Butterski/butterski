<div align="center">

# Miłosz Kucharski

### Cloud & Data Platform Engineer · AI Inference Performance · Native Tools

I run Azure and Databricks platforms in banking, and in my own time I make AI inference and developer tools faster.<br>
Every claim below links to a PR, a benchmark or a paper.

[![Website](https://img.shields.io/badge/mkuch.pl-1a1b26?style=for-the-badge&logoColor=white)](https://mkuch.pl)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mi%C5%82osz-kucharski-2a9804206/)
[![Springer](https://img.shields.io/badge/Springer_LNNS-sole_author-004B87?style=for-the-badge&logo=springer&logoColor=white)](https://link.springer.com/chapter/10.1007/978-3-032-27927-9_23)
[![ORCID](https://img.shields.io/badge/ORCID-A6CE39?style=for-the-badge&logo=orcid&logoColor=white)](https://orcid.org/0009-0000-1516-0937)

**5+ years** of production software · **Springer** published author · **Conference** speaker · **HackYeah** 1st and 3rd place

</div>

---

## About

I work as a Cloud Data Platform Specialist at **Erste Bank Polska**. I administer and automate governed Azure and Databricks environments, wrote Terraform components for a large cloud migration, and built Databricks AI/BI Genie use cases so people can query enterprise data in plain language. Before that, at **Dolby**, I built Python test infrastructure on AWS and GitLab CI, plus an LLM-assisted analysis workflow that cut more than four hours of manual regression review to under a minute in its best case.

Most of my work starts with a measurement. I instrument the system, find the bottleneck and ship the smallest change that survives production. The same habit drives my open-source work: GPU memory in an inference engine, PDF tools in C++ and a pytest plugin that finds idle test workers.

---

## Open source: [basal](https://github.com/rkinas/basal) inference engine

I'm an independent contributor to basal, an Apache-2.0 inference engine and a family of Polish/English AI decision models. I work on compact batching, attention paths, CUDA graph memory, CPU execution and performance regression tests.

| Result | Hardware and workload | Source |
| --- | --- | --- |
| **basal-2.0-4.5B now runs on 16 GB GPUs.** It ran out of memory while capturing CUDA graphs; memory-aware capture lets it start and serve. | RTX 4060 Ti 16 GB | [PR #41](https://github.com/rkinas/basal/pull/41) |
| **16.6 → 7.3 GB** GPU memory after warm-up with compact batches (basal-2.0-mini), validated upstream | H100 | [PR #35](https://github.com/rkinas/basal/pull/35) · [PR #37](https://github.com/rkinas/basal/pull/37) |
| **+64% decision throughput** (66.8 → 109.4 decisions/s) | RTX 4060 Ti 16 GB, 16 clients, single-question workload | [PR #29](https://github.com/rkinas/basal/pull/29) |
| **Up to 1.49× faster `compress`** on long documents (basal-2.0-4.5B) | H100, upstream measurements | [PR #39](https://github.com/rkinas/basal/pull/39) |

Other merged work includes faster cold starts through a persistent compile cache, a fused attention merge in the CUDA cascade, GGUF execution on every physical core and Apple Silicon (MPS) support. The full list is in [basal's contributor credits](https://github.com/rkinas/basal#contributors).

<sub>Numbers apply to the hardware and workload in each row. They are not general benchmarks.</sub>

---

## Projects

<table>
<tr>
<td width="50%" valign="top">

### [HLBuilder](https://github.com/Butterski/homelab-builder)
[![Stars](https://img.shields.io/github/stars/Butterski/homelab-builder?style=flat-square&color=7aa2f7)](https://github.com/Butterski/homelab-builder/stargazers)

**A visual planner for homelabs.** Draw the network, place services, size the hardware and allocate IPs on one canvas. IPAM runs as a separate stateless Go service, because subnet allocation and graph traversal scale differently from the main API.

Hundreds of users, an active Discord community and donations from users. Live at [hlbldr.com](https://hlbldr.com).

`React` `Go` `IPAM` `Self-hosting`

</td>
<td width="50%" valign="top">

### [RayoPDF](https://github.com/Butterski/rayopdf)

**PDF to Markdown and JSON for LLM and RAG pipelines, locally, in about a millisecond per page.** A self-contained C++17 engine with no Python, no model downloads and no GPU. Every parser is fuzz-tested, and Linux, macOS and Windows write identical bytes.

**1.09 ms** per page · **7 MiB** peak memory · **0.944** on opendataloader-bench ([method](https://github.com/Butterski/rayopdf/blob/master/docs/benchmarks.md))

`C++17` `PDF` `RAG` `Fuzzing`

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [RayoMD](https://github.com/Butterski/rayomd)

**Markdown to PDF without a browser.** A native C++17 renderer writes PDF bytes directly. It does not start Chromium and does not need Pandoc, LaTeX or a bundled runtime. Ships as a Windows GUI and a compact Linux CLI.

**0.447 ms** warm median · **21.10 ms** fresh process on the repository fixture ([snapshot](https://github.com/Butterski/rayomd/wiki/RayoMD-2.6.0-Performance-Snapshot))

`C++17` `Markdown` `PDF` `Performance`

</td>
<td width="50%" valign="top">

### [pytest-poolwatch](https://github.com/Butterski/pytest-poolwatch)
[![PyPI](https://img.shields.io/pypi/v/pytest-poolwatch?style=flat-square&color=7aa2f7)](https://pypi.org/project/pytest-poolwatch/)

**Shows whether your concurrent test pool is actually full.** The plugin rebuilds test overlap from pytest reports and separates scheduler underfill from normal suite drain. It found a refill bug in an async scheduler: the proposed fix took utilization from **34.2% to 73.1%** in a controlled run ([upstream PR #86](https://github.com/willemt/pytest-asyncio-cooperative/pull/86)).

`Python` `pytest` `asyncio` `Diagnostics`

</td>
</tr>
</table>

---

## Research and speaking

**[Compliance-First RAG with Inference Isolation: Embedding Choice and Prompt-Injection Robustness in a Polish Enterprise Corpus](https://link.springer.com/chapter/10.1007/978-3-032-27927-9_23)**<br>
Springer LNNS, DepCoS-RELCOMEX 2026, sole author. I evaluated inference-isolated RAG on 303 Polish enterprise documents and compared embedding quality, refusal behaviour and prompt-injection robustness under real operational limits.

I speak at technical conferences about infrastructure, software engineering and AI. Slides, recordings and resources: **[mkuch.pl/talks](https://mkuch.pl/talks)**.

---

## Experience

| Period | Role | Company |
| --- | --- | --- |
| 06.2025 - now | Cloud Data Platform Administrator Specialist | Erste Bank Polska |
| 08.2023 - 06.2025 | Python Cloud QA Intern | Dolby |
| 08.2022 - 08.2023 | Main Programmer and Co-owner | ManaCode s.c. |
| 10.2021 - 10.2022 | React Native Intern | NG IT Services |
| 03.2021 - 11.2021 | WordPress Developer | skillweb.pl |

---

## Tools I use

| Area | Stack |
| --- | --- |
| **Cloud and data** | ![Azure](https://img.shields.io/badge/Azure-0078D4?style=flat-square&logo=microsoftazure&logoColor=white) ![Databricks](https://img.shields.io/badge/Databricks-FF3621?style=flat-square&logo=databricks&logoColor=white) ![Apache Spark](https://img.shields.io/badge/Apache_Spark-E25A1C?style=flat-square&logo=apachespark&logoColor=white) ![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=flat-square&logo=terraform&logoColor=white) ![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat-square&logo=amazonwebservices&logoColor=white) |
| **AI and inference** | ![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white) ![CUDA](https://img.shields.io/badge/CUDA-76B900?style=flat-square&logo=nvidia&logoColor=white) ![RAG](https://img.shields.io/badge/RAG-412991?style=flat-square) ![GGUF](https://img.shields.io/badge/GGUF-333333?style=flat-square) |
| **Languages** | ![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white) ![C++](https://img.shields.io/badge/C++17-00599C?style=flat-square&logo=cplusplus&logoColor=white) ![Go](https://img.shields.io/badge/Go-00ADD8?style=flat-square&logo=go&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![SQL](https://img.shields.io/badge/SQL-4479A1?style=flat-square&logo=postgresql&logoColor=white) |
| **Ops and delivery** | ![Linux](https://img.shields.io/badge/Linux-FCC624?style=flat-square&logo=linux&logoColor=black) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) ![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=flat-square&logo=kubernetes&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white) ![GitLab CI](https://img.shields.io/badge/GitLab_CI-FC6D26?style=flat-square&logo=gitlab&logoColor=white) ![pytest](https://img.shields.io/badge/pytest-0A9EDC?style=flat-square&logo=pytest&logoColor=white) |
| **Frontend** | ![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB) |

---

## What I'm working on

- GPU memory, batching and CUDA graphs for efficient inference
- Private AI that you can deploy locally, and open-source model serving
- Reliable RAG and GenAI systems on governed enterprise data
- Fast native tools that replace heavy runtimes
- Self-hosted infrastructure and homelabs

---

<div align="center">

**Working on a data platform, an inference stack or a RAG system?**<br>
Tell me what makes it hard: [mkuch.pl](https://mkuch.pl) · [LinkedIn](https://www.linkedin.com/in/mi%C5%82osz-kucharski-2a9804206/)

</div>
