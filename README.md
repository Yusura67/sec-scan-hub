[English](README.md) | [ภาษาไทย](README.th.md)

# sec-scan-hub

Self-hosted web vulnerability scanning and Thai-localized reporting portal powered by **OWASP ZAP**, built for internal organizational security assessment.

> [!IMPORTANT]
> **For Authorized Security Testing Only**  
> This tool is designed exclusively for scanning web applications and internal systems that your organization owns or has explicit written authorization to test.

---

## Overview

Many open-source DAST dashboards are complex and English-only, making it difficult for non-security teams, developers, and management in Thai organizations to read and act on vulnerability reports.

**sec-scan-hub** bridges that gap by wrapping the **OWASP ZAP** engine (running locally in headless/daemon mode via internal API) behind a clean web portal with:
- Simplified scan workflows tailored for internal IT and Dev teams
- **Thai-localized vulnerability summaries** (blending clear Thai explanations with standard technical terms)
- Strict **Target Allowlist** controls to prevent unauthorized scanning

---

## Architecture (High-Level)

```text
[ Web Frontend ]  <--->  [ Backend API & Allowlist ]  <--->  [ OWASP ZAP (Daemon/API) ]
                                    |
                                    v
                            [ Database & Reports ]
```

All components run **self-hosted** within your organization's local machine or private network—scan data and vulnerability reports never leave your environment.

---

## Project Status

**In Development (Initial Setup)**  
Currently setting up the repository structure and core architecture.

---

## License & Credits

- Powered by [OWASP ZAP](https://www.zaproxy.org/) (Apache License 2.0)
- License: *TBD (e.g., MIT / Apache-2.0)*
