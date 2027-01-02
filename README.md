# Data Security Lab

[![Tests and Pages](https://github.com/llody9977/data-security-lab/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/llody9977/data-security-lab/actions/workflows/pages.yml)
[![Security scan](https://github.com/llody9977/data-security-lab/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/llody9977/data-security-lab/actions/workflows/security.yml)

[Transaction explorer](https://llody9977.github.io/data-security-lab/) · [CISA requirements](https://llody9977.github.io/data-security-lab/cisa/) · [DOJ requirements](https://llody9977.github.io/data-security-lab/doj/) · [Data risk assessment](https://llody9977.github.io/data-security-lab/cisa/#I.C)

The explorer screens one hypothetical arrangement at a time under the U.S. Department of Justice Data Security Program. It does not collect data, approve transactions or certify compliance.

## Contributing and security

Use a branch and open a pull request against `main`. Keep it up to date, resolve review threads and wait for the build, dependency review, Go vulnerability check and CodeQL checks for Go, JavaScript and GitHub Actions. The maintainer can merge without a second reviewer. Only a tested build from `main` can deploy to GitHub Pages.

Security scans run on pull requests to `main`, on pushes to `main` and daily at 02:57 Singapore time. The scheduled run and pushes also check for open code scanning and Dependabot alerts. Dependabot checks Go and GitHub Actions versions weekly. See the [security policy](SECURITY.md) to report a vulnerability privately.

## Local review

Run the [build and checks](#build-and-check) to generate the offline files.

Open `review/cisa-requirements.html` for the security methodology, `review/asset-inventory.html` for I.A.1 or `review/doj-requirements.html` for annual duties and retention periods. All files work without a server. The CISA tab has 17 entries, including a practical guide to the internal data risk assessment in I.C. The DOJ tab covers four selected Part 202 obligations. Together they contain 53 review questions. Switching between the two tabs preserves answers until reload. Existing links such as `cisa/#202.1101` open the corresponding DOJ entry.

Moving between requirements and **Introduction** in one tab preserves your answers. **Clear** reopens one question. **Reset review** clears just the current entry. Reloading clears all answers.

### Verification methodology

Confirm transaction and system scope first. [28 CFR § 202.248](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-B/section-202.248) incorporates the [January 2025 CISA requirements](https://www.cisa.gov/sites/default/files/2025-01/Security_Requirements_for_Restricted_Transaction-EO_14117_Implementation508.pdf#page=3). Each CISA entry identifies the relevant page, the framework references CISA cites and related NIST guidance. The DOJ entries cover [due diligence](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-J/section-202.1001), [independent audits](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-J/section-202.1002), [records](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-K/section-202.1101) and [annual cloud reporting](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-K/section-202.1103). Each has its own scope. [DOJ's Compliance Guide, IV.D, p. 17](https://www.justice.gov/opa/media/1396356/dl#page=17) recommends regular testing and remediation.

CISA’s security requirements define what to verify. The lab adapts the [assessment methods](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=22) and [findings](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=42) from NIST SP 800-53A Rev. 5. [Section 3.2.4](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=40) explains how to use Chapter 2 to develop assessment procedures for organization-specific controls outside SP 800-53. [CM-08](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=213) informs the inventory checks.

Neither DOJ nor CISA requires this particular methodology. The questions, suggested evidence and follow-up actions are local guidance tailored to each requirement. The separate independent audit requires a reliable methodology under [28 CFR § 202.1002(e)(5)](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-J/section-202.1002#p-202.1002(e)(5)).

For SaaS, use contracts to identify responsibilities. Check tenant settings and customer-managed integrations directly. For provider-managed components, the lab adapts [NIST SP 800-53A § 3.2.3.6](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=39) on external systems. NIST SP 800-53 Rev. 5 [SA-9](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf#page=298) covers provider oversight. [CA-2(3)](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf#page=113) supports external assessments that meet defined criteria.

Consider scoped assessment results, a redacted summary or a provider attestation supported by relevant results. Check reliability, service coverage, period, methods, exceptions and subsequent changes. A commitment alone cannot establish operating performance. Use **Insufficient evidence** if the available material leaves a question unanswered. Limit technical checks to authorized systems. The U.S. person retains the applicable duties, including the separate independent audit.

| NIST method | Responsibilities in this review |
| --- | --- |
| Examine | Inspect relevant records, records shown on a shared screen or existing test reports. Check their scope, dates, exceptions and any changes since the assessment. |
| Interview | Ask the owner or vendor to explain how the control operates and clarify exceptions. An explanation alone cannot confirm inventory coverage. |
| Test | When existing records leave effectiveness unclear, ask the technical team to compare actual and expected results. Examine those results when they arrive. |

NIST SP 800-53A Rev. 5 covers [selecting methods in § 3.2.3.1](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=36) and [reusing assessment evidence in § 3.2.3.5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=38). The role split above is a local workflow decision.

Record the system, period, coverage, evidence, limitations and selection rationale in the review record. I.A.1 covers all assets of the covered system. It sets no fixed sample size or requirement to inspect every asset manually. Reconcile complete records where practical, check representative and high-risk cases and expand checks when exceptions arise. See [NIST Appendix C on coverage](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=725).

Choose what the evidence demonstrates. Leave unfinished questions blank. For conditional checks, **Does not apply** records a scope decision without an S or O finding. Document the reason separately. Leave unused Section II safeguards blank and verify the combined protection under I.C. Annual cloud reporting applies only when the conditions in § 202.1103 are met.

For [I.A.3](https://llody9977.github.io/data-security-lab/cisa/#I.A.3), check internet exposure across the review period, including provider-managed components. Choose Yes or No. If exposure is uncertain, leave the first question unanswered while you request records. The lab marks all three checks inapplicable only when the evidence establishes no exposure. For an internet-facing covered system, compare historical KEV records with asset versions, priorities and dated remediation evidence. A current scan alone cannot establish whether the 45-day deadline was met.

The internal data risk assessment under CISA I.C is a security requirement. The lab adapts [NIST PRAM](https://www.nist.gov/itl/applied-cybersecurity/privacy-engineering/collaboration-space/privacy-risk-assessment/tools) and the [NIST Privacy Framework](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.01162020.pdf#page=25) to guide the assessment. A separate written assessment is optional under I.C. DOJ audit and recordkeeping duties remain separate. The annual independent audit examines both relevant records and security requirements under [28 CFR § 202.1002(e)](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-J/section-202.1002).

An internal-only KEV does not trigger I.A.3, I.A.3.a or I.A.3.b. For a mixed system, assess the internet-facing components. If there were **No in-scope KEVs in period**, the lab leaves timing unverified and skips I.A.3.a. If patching was feasible for every applicable KEV, only I.A.3.a is excluded. Assess the process in I.A.3.b whenever there was internet exposure, regardless of case count. If history is missing, choose **Insufficient evidence**. These are local review decisions based on [CISA I.A.3](https://www.cisa.gov/sites/default/files/2025-01/Security_Requirements_for_Restricted_Transaction-EO_14117_Implementation508.pdf#page=3) and the [final notice](https://www.govinfo.gov/content/pkg/FR-2025-01-08/html/2024-31479.htm).

| Answer | Finding | Next action |
| --- | --- | --- |
| Evidence confirms it (Records confirm it for inventory) | Satisfied (S) | Retain the evidence. Every applicable check must be satisfied for a satisfactory result on that entry. |
| Confirmed gap | Other than satisfied (O) | Escalate and open a remediation issue. Optionally flag a confirmed absence. Correct the gap and retest. |
| Insufficient evidence | Other than satisfied (O) | Request additional evidence. Where a technical check is relevant, choose **Supporting records** for missing information or **Proof the control works** for unresolved effectiveness. |

A confirmed gap takes priority in the summary, which retains any evidence requests and technical checks for the other clauses. Only confirmed gaps appear in the remediation draft. Changing the answer discards any previous follow-up for that clause.

Under [28 CFR § 202.401(a) and (c)(2)](https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-D/section-202.401), an internal risk decision cannot waive an applicable requirement. Unless separately authorized, do not proceed with affected restricted activity while a mandatory requirement is unmet. Apply conditions as written. For Section II, assess the effectiveness of the chosen combination. Omitting a genuinely optional recommendation alone creates no deficiency. An authorized decision-maker may document and monitor discretionary or residual risk where obligations are met. Preserve the findings. See NIST SP 800-37 Rev. 2 [A-5 and A-6](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-37r2.pdf#page=85) and [R-3](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-37r2.pdf#page=91).

The local page relies on your observations. It cannot inspect systems, certify compliance, send testing requests, submit a ticket or approve risk. Record decisions in the approved system before reloading.

Open `review/data-security-lab.html` in a browser with JavaScript enabled. All three tabs work without a server. Only the source links require internet access.

The opening example is **IT support engineer**. Keep the employee, workflow and agreement fixed. Change the answer to **What prevents access to covered data?**

| Answer | Result in this example |
| --- | --- |
| Security controls block access | Restricted |
| The work itself gives no access, even without safeguards | Outside scope |
| Unsure or unanswered | Needs review |

Use **No covered data in this workflow** only when the data itself falls outside coverage. If the system holds covered records but the employee sees only other data, choose the covered data category and **Access to non-covered data only**. A system login by itself is inconclusive. Review access through logs, administrative tools, backups and exports. Keep live controls in place.

These outcomes assume ordinary bulk U.S. sensitive personal data and no applicable exemption or license. Compare [28 CFR §§ 202.201, 202.210 and 202.401](https://www.ecfr.gov/current/title-28/chapter-I/part-202), [CISA example 5, 90 FR 1533](https://www.govinfo.gov/content/pkg/FR-2025-01-08/html/2024-31479.htm) and [DOJ FAQ 68](https://www.justice.gov/nsd/media/1415006/dl#page=26).

## Build and check

Run from this repository with Go 1.24 or later and Node.js 22 or later. No package installation is needed.

```sh
go test -count=1 -v .
node tools/build.cjs
node tools/offline.cjs
node tests/inventory.cjs
node tests/review.cjs
node tests/preview.cjs
```

The tests cover the Go decisions, saved review interactions using a minimal DOM, parity with WebAssembly and local HTTP resources. Visual review is separate. The Go model exports all valid input combinations to the offline copy. Rebuild both versions after changes.

Run `node tests/preview.cjs --serve` to check and keep the WebAssembly version running at [the local preview](http://127.0.0.1:4197/data-security-lab/). Stop it with Ctrl+C. The server listens only on the local computer.
