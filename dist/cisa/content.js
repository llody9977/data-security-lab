// CISA page references use the final January 2025 requirements. DOJ duties cite 28 CFR Part 202.
// SaaS notes, suggested evidence, corrective actions and related NIST controls are review guidance.
const controls = [
  {
    "id": "I.A.1",
    "title": "Asset inventory",
    "summary": "Know which assets support each covered system and which matter most.",
    "meaning": "Check whether the covered system’s assets are documented and prioritized, their IP addresses are recorded where practicable, and the inventory stays current.",
    "saas": "Match your tenant and active integrations to your inventory. The provider may maintain a separate inventory. Look for assessment results covering its completeness, asset priorities, IP tracking where practicable and at least monthly IT updates. A login URL or certificate alone cannot establish coverage.",
    "nist": [
      "CM-8"
    ],
    "checks": [
      {
        "key": "coverage",
        "ref": "I.A.1",
        "title": "Asset coverage and priority",
        "question": "Are all assets of the covered system documented and prioritized?",
        "examine": "the register alongside independent deployment records or a service-specific assessment. Look for omitted assets and missing priorities.",
        "absent": "The asset inventory does not exist.",
        "gap": "Correct omissions or missing priorities and repeat the comparison.",
        "establish": "Create the inventory, assign priorities and reconcile it with independent records.",
        "records": "Request inventory and reconciliation results or a service assessment covering asset completeness and priorities.",
        "testing": "Ask the technical team to reconcile deployed assets against the register and explain any differences."
      },
      {
        "key": "addresses",
        "ref": "I.A.1.a",
        "title": "Inventory and IP addresses",
        "question": "Does the current inventory list each system’s IP addresses, including IPv6, to the maximum extent practicable?",
        "examine": "network or cloud address assignments, or assessment results covering IP tracking and any practical limitations.",
        "absent": "Required address records do not exist.",
        "gap": "Correct stale or omitted addresses that can practicably be recorded, then recheck.",
        "establish": "Record address information to the maximum extent practicable and document any limitations.",
        "records": "Request current address assignments or an assessment covering address tracking, IPv6 and any limitations.",
        "testing": "Ask the technical team to validate address assignments against the inventory, including IPv6 where practicable."
      },
      {
        "key": "updates",
        "ref": "I.A.1.b",
        "title": "Update frequency",
        "question": "Is the inventory updated regularly, with IT assets updated at least monthly?",
        "examine": "dated inventory changes or assessment results covering successive months, including deployments and retirements.",
        "absent": "There is no recurring update process.",
        "gap": "Address missed updates and verify the next scheduled refresh.",
        "establish": "Establish recurring updates, including at least monthly IT updates, and verify the history.",
        "records": "Request dated changes, sync logs or findings on update frequency. A snapshot alone cannot demonstrate frequency.",
        "testing": "Ask the technical team to check whether changes reach the inventory on schedule and provide dated results."
      }
    ],
    "source": 3,
    "framework": {
      "page": 23,
      "codes": "ID.AM-01, ID.AM-08",
      "type": "csf"
    }
  },
  {
    "id": "I.A.2",
    "title": "Accountability",
    "summary": "Identify who leads cybersecurity and governance, risk and compliance (GRC).",
    "meaning": "At the organization level, assign responsibility and accountability for cybersecurity and for governance, risk and compliance (GRC). One individual may hold both roles, or a different person may hold each.",
    "nist": [
      "PM-2",
      "PM-29"
    ],
    "checks": [
      {
        "ref": "I.A.2",
        "title": "Organizational roles",
        "question": "Has the organization named the individual accountable for cybersecurity and the individual accountable for GRC?",
        "examine": "current role assignments or appointment records identifying both responsibilities.",
        "gap": "Assign the missing responsibility and confirm who is accountable for each function.",
        "records": "Request the current appointments or a responsibility chart identifying the individuals and their roles."
      }
    ],
    "source": 3,
    "framework": {
      "page": 22,
      "codes": "GV.RR-02",
      "type": "csf"
    }
  },
  {
    "id": "I.A.3",
    "title": "Exploited vulnerabilities",
    "summary": "Prioritize critical assets and remediate known exploited vulnerabilities on internet-facing covered systems within 45 calendar days.",
    "meaning": "Remediate known exploited vulnerabilities (KEVs) on internet-facing covered systems according to risk, starting with the most critical assets. The limit is 45 calendar days. Apply compensating safeguards if patching is infeasible. Establish a process to check for earlier compromise after patching.",
    "saas": "Check who manages patching. For components the provider patches, look for an assessment or a service summary showing KEV outcomes and exceptions for the review period. A commitment alone cannot establish whether the provider met the 45-day limit. Check your own internet-facing connectors separately.",
    "nist": [
      "SI-2",
      "SI-4"
    ],
    "checks": [
      {
        "ref": "I.A.3",
        "title": "Remediation timing",
        "question": "Were KEVs affecting internet-facing components remediated within 45 calendar days, prioritizing the most critical assets first?",
        "examine": "historical exposure and remediation records or assessment results covering affected versions, priorities and timing. Include cases open at the start of the period. A current scan alone cannot establish past results.",
        "gap": "Address overdue KEVs, prioritize critical assets and correct the cause of missed deadlines.",
        "records": "Request historical exposure and KEV records or a service-specific summary showing affected components, prioritization, timeliness against 45 calendar days and exceptions."
      },
      {
        "ref": "I.A.3.a",
        "title": "Compensating safeguards",
        "question": "Were alternative safeguards put in place wherever patching was infeasible?",
        "examine": "the reasons patching was infeasible and dated records or assessment results showing which safeguards operated and when.",
        "gap": "Implement safeguards that address the exposure and verify that they work.",
        "records": "Request a summary of the affected cases, why patching was infeasible and how the safeguards were verified.",
        "testing": "Ask the technical team to verify that the alternative safeguards mitigate the affected exposure.",
        "condition": "Patching was infeasible for at least one KEV on an internet-facing component."
      },
      {
        "ref": "I.A.3.b",
        "title": "Post-patch review process",
        "question": "Is there a process to check after patching whether an internet-facing covered system was compromised before the patch?",
        "examine": "the procedure or an assessment describing the post-patch check for prior compromise. Review available results where patches were applied. The process is required even if there were no applicable KEVs.",
        "gap": "Establish the post-patch review process and address any missed evaluations.",
        "records": "Request the procedure, a description of the review process or relevant assessment findings. Check that the process addresses compromise before patching."
      }
    ],
    "source": 3,
    "framework": {
      "page": 23,
      "codes": "ID.RA-01, ID.RA-08",
      "type": "csf"
    }
  },
  {
    "id": "I.A.4",
    "title": "Vendor agreements",
    "summary": "Maintain covered system supplier agreements and their IT and cybersecurity terms.",
    "meaning": "Document and maintain all vendor and supplier agreements for covered systems, including contractual IT and cybersecurity requirements. Include applicable third-party network connection agreements.",
    "nist": [
      "SA-4",
      "SA-9"
    ],
    "checks": [
      {
        "ref": "I.A.4",
        "title": "Agreement coverage",
        "question": "Are all vendor and supplier agreements for the covered system documented and kept current?",
        "examine": "procurement records, service orders and connection agreements against the agreement register, renewals and amendments.",
        "gap": "Identify missing or outdated agreements and bring the register and supporting records up to date.",
        "records": "Request the supplier list and the current agreements, including applicable network connection agreements."
      },
      {
        "ref": "I.A.4",
        "title": "Contractual requirements",
        "question": "Do the maintained records include the contractual IT and cybersecurity requirements?",
        "examine": "the applicable clauses, incorporated documents and security addenda.",
        "gap": "Recover missing terms and work with procurement and legal teams to resolve gaps in contractual requirements.",
        "records": "Request the contractual IT and security provisions, including documents incorporated by reference."
      }
    ],
    "source": 3,
    "framework": {
      "page": 23,
      "codes": "GV.SC-05, GV.SC-06, GV.SC-07, GV.SC-10",
      "type": "csf"
    }
  },
  {
    "id": "I.A.5",
    "title": "Network map",
    "summary": "Maintain an accurate network topology for covered systems and interfacing networks.",
    "meaning": "Map the network of each covered system and keep the map accurate. Include interfacing networks to the extent technically feasible so responders can trace connections between assets.",
    "saas": "Map your tenant’s sign-in, support and data connections using integration settings and service diagrams. For the hosted network, look for assessment results showing how the provider keeps its map accurate. You can use these without obtaining its internal network diagram.",
    "nist": [
      "PL-2"
    ],
    "checks": [
      {
        "ref": "I.A.5",
        "title": "Network topology",
        "question": "Does the current map accurately show the covered system’s network and, where technically feasible, the networks it connects to?",
        "examine": "the diagram against current routes, integration settings, network flows or an assessment of the hosted topology. Check the reasons for any omissions.",
        "gap": "Correct missing or obsolete paths and include connected networks wherever technically feasible.",
        "records": "Request the current map and supporting connection records or assessment results for the hosted network.",
        "testing": "Ask the technical team to compare the mapped paths with observed connections and investigate differences."
      }
    ],
    "source": 3,
    "framework": {
      "page": 23,
      "codes": "ID.AM-03",
      "type": "csf"
    }
  },
  {
    "id": "I.A.6",
    "title": "Hardware & software allowlist",
    "summary": "Approve new hardware and software before deployment and maintain a risk-informed allowlist.",
    "meaning": "Adopt and implement a policy requiring approval before deploying new hardware or software on covered systems. Maintain a risk-informed allowlist that identifies which items are approved for use based on the risks assessed. CISA removed the proposed requirement for version-specific approvals and allowlists.",
    "nist": [
      "CM-3",
      "CM-7(5)"
    ],
    "checks": [
      {
        "ref": "I.A.6",
        "title": "Prior approval",
        "question": "Does the organization apply a policy requiring approval before new hardware or software is deployed on a covered system?",
        "examine": "the approval policy and selected approval and deployment dates, or assessment results covering approval before deployment.",
        "gap": "Establish or enforce approval before deployment and address unapproved items.",
        "records": "Request the policy and dated approvals or an assessment of how pre-deployment approval works."
      },
      {
        "ref": "I.A.6",
        "title": "Approved items",
        "question": "Does the organization maintain a risk-informed allowlist of approved hardware and software for covered systems?",
        "examine": "the current approved catalogue or linked approval records. Check how risk shaped the permitted use of each selected item. Compare selected deployments with the approved list.",
        "gap": "Establish or update the allowlist using the relevant risks and resolve discrepancies.",
        "records": "Request the organization’s allowlist, risk rationale and supporting approval records or relevant assessment results.",
        "testing": "Ask the technical team to compare deployed components with the approved list and explain discrepancies."
      }
    ],
    "source": 3,
    "framework": {
      "page": 22,
      "codes": "GV.PO-02, ID.RA-09, ID.AM-08, PR.PS-01, PR.PS-02, PR.PS-03",
      "type": "csf"
    }
  },
  {
    "id": "I.A.7",
    "title": "Incident response",
    "summary": "Maintain response plans for incidents affecting covered systems.",
    "meaning": "Develop and maintain incident response plans that apply to covered systems. CISA recommends reviewing them annually and updating them as appropriate.",
    "nist": [
      "IR-8"
    ],
    "checks": [
      {
        "ref": "I.A.7",
        "title": "Plan coverage",
        "question": "Does the organization maintain one or more incident response plans that cover the systems in scope?",
        "examine": "the plans and their revision history against current systems, roles and escalation contacts. A missed annual review alone does not establish a gap.",
        "gap": "Create or update the response plans to cover the affected systems and current responsibilities.",
        "records": "Request the applicable response plans and evidence that they reflect current operations."
      }
    ],
    "source": 3,
    "framework": {
      "page": 24,
      "codes": "ID.IM-04",
      "type": "csf"
    }
  },
  {
    "id": "I.B.1",
    "title": "Multifactor authentication",
    "summary": "Check MFA and password strength wherever MFA is absent.",
    "meaning": "Enforce multifactor authentication (MFA) on covered systems. Where MFA is technically infeasible or not enforced, require sufficiently strong passwords of at least 15 characters.",
    "saas": "Check single sign-on and any local sign-in options in your tenant. For provider administrators and support staff, use an assessment of MFA enforcement and any exceptions. Check password strength and the 15-character minimum for routes without MFA.",
    "nist": [
      "IA-2",
      "IA-5"
    ],
    "checks": [
      {
        "ref": "I.B.1",
        "title": "Sign-in protection",
        "question": "Does each sign-in route enforce MFA or, where MFA is absent, require a sufficiently strong password of at least 15 characters?",
        "examine": "effective sign-in policies, authentication logs and password settings for routes without MFA.",
        "gap": "Enforce MFA wherever feasible. Require sufficiently strong passwords of at least 15 characters on every remaining route.",
        "records": "Request effective sign-in and password policies, or an assessment covering enforcement, exceptions and the password minimum where MFA is absent.",
        "testing": "Ask the technical team to verify factor enforcement and password rules on the unresolved routes."
      }
    ],
    "source": 4,
    "framework": {
      "page": 24,
      "codes": "PR.AA-03, PR.AA-04",
      "type": "csf"
    }
  },
  {
    "id": "I.B.2",
    "title": "Revoke access promptly",
    "summary": "Remove access when someone leaves or changes roles.",
    "meaning": "Promptly revoke affected individual and shared credentials and access permissions after termination or a role change. CISA gives same-day action and risk-based timing as examples.",
    "saas": "Compare role changes and departures with tenant access records, including local accounts, sessions and shared credentials. For provider staff, look for assessment results on revocation timing and exceptions. Individual personnel files are unnecessary.",
    "nist": [
      "PS-4",
      "PS-5"
    ],
    "checks": [
      {
        "ref": "I.B.2",
        "title": "Departures and role changes",
        "question": "Are affected credentials and permissions revoked promptly when someone leaves or changes roles?",
        "examine": "revocation timing after departures and role changes, using dated access records or assessment results. Include shared credentials.",
        "gap": "Revoke remaining access, replace exposed shared credentials and correct the cause of delays.",
        "records": "Request redacted results comparing personnel changes with access and credential revocation times, including exceptions.",
        "testing": "Ask the technical team to verify that retired credentials and old permissions no longer work after a role change or departure."
      }
    ],
    "source": 4,
    "framework": {
      "page": 22,
      "codes": "GV.RR-04, PR.AA-01, PR.AA-04",
      "type": "csf"
    }
  },
  {
    "id": "I.B.3",
    "title": "Security logs",
    "summary": "Collect and protect logs, retain them centrally and flag logging failures.",
    "meaning": "Keep access and security logs for detection and incident response. Store them securely in a central system for at least 12 months. After a data breach or a violation of these requirements, CISA recommends keeping logs until the U.S. government resolves the matter.",
    "saas": "Check tenant events and any archive you operate. If the portal shows less than 12 months, check whether provider assessment results or your own archive confirm secure central retention for at least 12 months. Review access restrictions, alerts for logging failures and availability for incident response.",
    "nist": [
      "AU-5",
      "AU-11"
    ],
    "checks": [
      {
        "ref": "I.B.3",
        "title": "Event coverage",
        "question": "Are access and security events from covered systems collected and available for detection and incident response?",
        "examine": "logging configurations and recent events from the relevant sources in the central archive.",
        "gap": "Restore missing event collection and verify that responders can retrieve the events.",
        "records": "Request a list of event sources and representative archived events, or findings on collection and availability for detection and response.",
        "testing": "Ask the technical team to trace a known access or security event to the archive."
      },
      {
        "ref": "I.B.3",
        "title": "Logging failures",
        "question": "Is there a process to notify cybersecurity staff when a critical source fails to produce or retain logs as expected?",
        "examine": "monitoring rules, notification recipients and evidence of alert delivery.",
        "gap": "Establish a notification process for both collection and retention failures.",
        "records": "Request alert delivery results or findings on notification when critical logs stop arriving or being retained.",
        "testing": "Ask the technical team to verify alerts for missing and unretained logs in a controlled test."
      },
      {
        "ref": "I.B.3.a",
        "title": "Central retention",
        "question": "Are collected logs stored securely in a central system for at least 12 months?",
        "examine": "archive security settings, retention rules and dated records for the available period.",
        "gap": "Secure the central archive, correct retention settings and assess periods of missing logs.",
        "records": "Request retention settings and dated evidence or assessment results covering secure central storage for at least 12 months.",
        "testing": "Ask the technical team to verify retrieval of archived events across the available retention period."
      },
      {
        "ref": "I.B.3.b",
        "title": "Log access",
        "question": "Can only authenticated users with appropriate authorization read or modify collected logs?",
        "examine": "effective read and write permissions, authentication controls and access history.",
        "gap": "Restrict both reading and modification to authorized, authenticated users.",
        "records": "Request log permissions and access decisions or findings on authentication and authorization for log access and changes.",
        "testing": "Ask the technical team to verify that unauthorized reads and changes are denied."
      }
    ],
    "source": 4,
    "framework": {
      "page": 25,
      "codes": "PR.PS-04, DE.CM-03, DE.CM-09",
      "type": "csf"
    }
  },
  {
    "id": "I.B.4",
    "title": "Deny connections by default",
    "summary": "Permit connections only for explicitly allowed functions.",
    "meaning": "Deny connections to covered systems and their networks by default. Explicitly allow connections for specific functions. CISA recognizes authentication as one way to enforce this rule.",
    "saas": "Review allowed tenant connections and integrations. For the hosted service and its network, look for assessment results showing that other connections are denied by default and exceptions serve specific functions. The provider can demonstrate this without sharing individual firewall rules.",
    "nist": [
      "SC-7(5)"
    ],
    "checks": [
      {
        "ref": "I.B.4",
        "title": "Default connection policy",
        "question": "Are connections to covered systems and their networks denied unless explicitly allowed for a specific function?",
        "examine": "effective network rules, authentication policies and the purpose of each permitted connection type.",
        "gap": "Set a default denial and remove permissions unrelated to approved functions.",
        "records": "Request effective rules and connection decisions or test results covering default denial and the purpose of allowed exceptions.",
        "testing": "Ask the technical team to confirm that approved connections succeed and unapproved connections fail."
      }
    ],
    "source": 4,
    "framework": {
      "page": 25,
      "codes": "PR.PS-01",
      "type": "csf"
    }
  },
  {
    "id": "I.B.5",
    "title": "Identity & permissions",
    "summary": "Manage user, service and hardware identities and restrict permitted actions.",
    "meaning": "Manage identities and credentials across the organization. Use identity attributes to restrict what users, services and hardware can do. Consider both system permissions and physical access to facilities and equipment.",
    "saas": "Compare tenant roles and service identities with their actual permissions. Use provider assessment results for privileged support access and physical security at the facilities in scope. Check whether the restrictions address covered persons and countries of concern.",
    "nist": [
      "IA-4",
      "AC-3"
    ],
    "checks": [
      {
        "ref": "I.B.5",
        "title": "Identity management",
        "question": "Does the organization issue and manage identities and credentials for authorized users, services and hardware?",
        "examine": "identity records, credential assignments and lifecycle changes for people, services and hardware.",
        "gap": "Bring unmanaged identities and credentials under organizational control and remove unauthorized assignments.",
        "records": "Request identity and credential records or assessment results covering users, services and hardware."
      },
      {
        "ref": "I.B.5",
        "title": "Identity attributes",
        "question": "Do access controls have enough identity information to apply the data restrictions for covered persons and countries of concern?",
        "examine": "which identity attributes drive access decisions and how they restrict what a user or service can read, decrypt or export.",
        "gap": "Supply the missing attributes and verify that the access controls use them correctly.",
        "records": "Request the relevant attribute mappings and access decision records.",
        "testing": "Ask the technical team to verify that the relevant identity attributes trigger the intended data restrictions."
      },
      {
        "ref": "I.B.5",
        "title": "Authorized actions",
        "question": "Does effective access limit each user to authorized transactions and functions?",
        "examine": "role assignments, inherited permissions and decisions on allowed and denied actions.",
        "gap": "Remove excessive permissions and verify enforcement for the affected actions.",
        "records": "Request effective permissions and access decisions for relevant roles and integrations.",
        "testing": "Ask the technical team to verify allowed and denied actions using approved test roles."
      },
      {
        "ref": "I.B",
        "title": "Physical and logical access",
        "question": "Do physical and logical controls prevent covered persons or countries of concern from accessing covered data that is identifiable, linkable, unencrypted or decryptable using commonly available technology?",
        "examine": "whether access to facilities, equipment, administrator tools or backups could expose data in any of these forms. Check effective permissions or relevant assessment results.",
        "gap": "Restrict the exposed access paths and verify that the safeguards prevent prohibited access.",
        "records": "Request relevant access records or assessment results covering physical and logical restrictions at the facilities in scope.",
        "testing": "Ask the technical team to verify the unresolved access restrictions with the responsible operators."
      }
    ],
    "source": 4,
    "framework": {
      "page": 25,
      "codes": "PR.AA-05",
      "type": "csf"
    }
  },
  {
    "id": "I.C",
    "title": "Internal data risk assessment",
    "summary": "Assess disclosure, potential harm and the combined effect of Section II safeguards.",
    "meaning": "Assess how likely disclosure and harm are for this transaction. Explain how the safeguards work together to prevent access and include a mitigation strategy. CISA requires the assessment and recommends annual review and updates as appropriate. I.C does not require a written report. Separate DOJ recordkeeping duties still apply.",
    "nist": [
      "RA-3",
      "RA-7"
    ],
    "checks": [
      {
        "ref": "I.C",
        "title": "Disclosure and harm",
        "question": "Does the assessment consider both how likely disclosure is and how likely it is to cause harm, including possible misuse and consequences?",
        "examine": "the analysis of the data, transaction and credible misuse scenarios through a walkthrough or existing materials.",
        "gap": "Assess the missing disclosure and harm scenarios and their consequences.",
        "records": "Request a walkthrough of the assessment and available evidence of the scenarios considered."
      },
      {
        "ref": "I.C",
        "title": "Combined safeguards",
        "question": "Does the assessment evaluate whether and how the combined safeguards prevent covered persons and countries of concern from accessing identifiable, linkable or unencrypted data, or data decryptable with commonly available technology?",
        "examine": "data flows, remaining access through support tools, exports or restores, and the results of evaluating the safeguards together.",
        "gap": "Evaluate the combined safeguards across the missing access paths and address any exposures.",
        "records": "Request a walkthrough of the combined safeguards and available results for relevant access paths.",
        "testing": "Ask the technical team to verify the combined restrictions using synthetic data on the unresolved paths."
      },
      {
        "ref": "I.C",
        "title": "Mitigation strategy",
        "question": "Does the mitigation strategy explain how the selected safeguards will prevent the access risks identified in the assessment?",
        "examine": "how the chosen mitigations address each identified exposure and work together in practice.",
        "gap": "Develop or correct the mitigation strategy and reassess the resulting protection.",
        "records": "Request an explanation of the mitigation strategy and supporting implementation evidence."
      }
    ],
    "source": 4,
    "framework": {
      "page": 25,
      "codes": "ID.RA-P1, ID.RA-P3, ID.RA-P4, ID.RA-P5",
      "type": "privacy"
    }
  },
  {
    "id": "II.A",
    "title": "Data minimization & masking",
    "summary": "Reduce collection, limit linkability and prevent identification before access.",
    "meaning": "When relying on minimization and masking, reduce the need to collect covered data and obscure it before access. Apply the retention policy, identity protections and Section I safeguards below. Aggregated data also has a minimum record count.",
    "saas": "Check what your tenant collects, displays and exports. Use service documentation and assessment results to trace masking and deletion in support tools, backups and restores. Confirm when protection takes effect relative to access by covered persons or countries of concern.",
    "nist": [
      "SI-12",
      "SI-19"
    ],
    "checks": [
      {
        "ref": "II.A.1",
        "title": "Retention and deletion",
        "question": "Is a written retention and deletion policy in operation, reviewed annually and updated as appropriate?",
        "examine": "the policy, review dates, retention settings and deletion records.",
        "gap": "Implement the policy, address missed deletions and complete any overdue review.",
        "records": "Request the current policy, annual review record and evidence of deletion.",
        "testing": "Ask the technical team to check that scheduled deletions take effect on synthetic records."
      },
      {
        "ref": "II.A.2",
        "title": "Processing before access",
        "question": "Before a covered person or country of concern can access the data, does processing remove it from scope or minimize links to U.S. persons?",
        "examine": "data flows, processing rules and the first point where the recipient can see the data.",
        "gap": "Prevent access until the required processing takes effect on every relevant path.",
        "records": "Request the release workflow and evidence of what recipients can see at each stage.",
        "testing": "Ask the technical team to verify with synthetic records that protections take effect before access."
      },
      {
        "ref": "II.A.2.b",
        "title": "Identity protection",
        "question": "Does the processed data prevent identification of U.S. persons, even when combined with datasets the recipient or linked organizations are known to hold?",
        "examine": "released fields, known related datasets and the assessment of identification risk.",
        "gap": "Restrict release and strengthen masking or minimization until identities cannot be inferred.",
        "records": "Request the assessment covering the released data alone and in combination with known datasets.",
        "testing": "Ask the technical team to assess identification risk with approved synthetic data."
      },
      {
        "ref": "II.A.2.c",
        "title": "Aggregation minimum",
        "condition": "The safeguard aggregates covered data.",
        "question": "Is every aggregate based on at least the number of records needed to meet the applicable bulk threshold in 28 CFR § 202.205?",
        "examine": "the data category, applicable threshold and underlying counts for each released group, including filtered outputs.",
        "gap": "Withhold undersized aggregates and correct the release rules.",
        "records": "Request the threshold rationale and underlying counts for released aggregates.",
        "testing": "Ask the technical team to check that filters cannot release groups below the applicable minimum."
      },
      {
        "ref": "II.A.3",
        "title": "Processing systems",
        "question": "Are the systems performing this processing treated as covered systems subject to Section I?",
        "examine": "the processing architecture and corresponding Section I review records.",
        "gap": "Bring any omitted processing systems into scope and address missing Section I safeguards.",
        "records": "Request the list of processing systems and their Section I assessments."
      }
    ],
    "source": 5,
    "framework": {
      "page": 26,
      "codes": "GV.PO-P1, CT.PO-P2, CT.DP-P2, CT.DP-P4, CM.AW-P3, GV.PO-P2",
      "type": "privacy"
    }
  },
  {
    "id": "II.B",
    "title": "Encryption & key management",
    "summary": "Protect stored and transmitted data and restrict key storage and access.",
    "meaning": "When relying on encryption, protect every type of covered data in transit and storage. CISA requires confidentiality and integrity. U.S. government-approved methods meet its standard, and other methods may also qualify. Where TLS is used, version 1.2 or later is required.",
    "saas": "Check tenant encryption settings and the provider’s key management assessment. Look for evidence of key separation, storage outside countries of concern (including recovery copies) and restrictions on key access by covered persons. Never request key material.",
    "nist": [
      "SC-12",
      "SC-13"
    ],
    "checks": [
      {
        "ref": "II.B.1",
        "title": "Comprehensive encryption",
        "question": "Does encryption protect confidentiality and integrity in transit and at rest, with TLS 1.2 or later wherever TLS is used?",
        "examine": "transfer and storage configurations, protocol versions and the basis for the selected protections.",
        "gap": "Correct uncovered paths, storage locations or inadequate encryption settings.",
        "records": "Request encryption settings and protocol evidence covering transfers and stored copies.",
        "testing": "Ask the technical team to confirm encryption coverage and permitted TLS versions."
      },
      {
        "ref": "II.B.2",
        "title": "Key management",
        "question": "Are the encryption keys generated and managed securely?",
        "examine": "key generation procedures, lifecycle settings and key management records.",
        "gap": "Correct insecure generation or management practices and review affected keys.",
        "records": "Request key management procedures and evidence that they operate as intended."
      },
      {
        "ref": "II.B.2.a",
        "title": "Key separation",
        "question": "Are encryption keys stored separately from the covered data?",
        "examine": "storage architecture and the locations of keys and data, including backups.",
        "gap": "Separate the keys from covered data, including in backup arrangements.",
        "records": "Request evidence of where keys and covered data are stored."
      },
      {
        "ref": "II.B.2.b",
        "title": "Key location",
        "question": "Are all physical and virtual copies of the keys stored outside countries of concern?",
        "examine": "key storage regions, replicas and recovery locations.",
        "gap": "Remove key storage from countries of concern and verify the remaining locations.",
        "records": "Request storage, replication and backup regions or an assessment addressing the locations of all key copies."
      },
      {
        "ref": "II.B.2.c",
        "title": "Key permissions",
        "question": "Do key permissions deny covered persons access to encryption keys?",
        "examine": "effective permissions, inherited roles and administrative access to keys.",
        "gap": "Revoke covered persons’ key access and review affected permissions.",
        "records": "Request effective key permissions and relevant access decisions.",
        "testing": "Ask the technical team to verify denial using an approved test role and nonproduction keys."
      },
      {
        "ref": "II.B.2.d",
        "title": "Key systems",
        "question": "Are systems responsible for storing keys or controlling access to them treated as covered systems subject to Section I?",
        "examine": "the key service architecture and corresponding Section I review records.",
        "gap": "Bring omitted key systems into scope and address missing Section I safeguards.",
        "records": "Request the key system inventory and its Section I assessments."
      }
    ],
    "source": 5,
    "framework": {
      "page": 28,
      "codes": "CT.DP-P1, PR.DS-P1, PR.DS-P2",
      "type": "privacy"
    }
  },
  {
    "id": "II.C",
    "title": "Privacy-enhancing technologies",
    "summary": "Prevent disclosure and reconstruction of covered data during privacy-preserving processing.",
    "meaning": "When using privacy-enhancing technologies, prevent participating covered persons from seeing covered data or learning enough to reconstruct it. Differential privacy is one possible technique. Treat the processing systems as covered systems.",
    "nist": [
      "SI-19",
      "SI-19(6)"
    ],
    "checks": [
      {
        "ref": "II.C.1",
        "title": "Disclosure and reconstruction",
        "question": "Does the technique prevent participating covered persons from seeing covered data or receiving information reasonably likely to enable reconstruction, including by linking other datasets?",
        "examine": "the processing design, participant roles, output restrictions and whether repeated outputs or linked datasets could reveal covered data.",
        "gap": "Restrict affected processing or releases and correct any exposure through roles, intermediate results or outputs.",
        "records": "Request the assessment of what participants can learn from processing and linked results.",
        "testing": "Ask the technical team to review outputs and intermediate results for disclosure using approved synthetic data."
      },
      {
        "ref": "II.C.2",
        "title": "Processing systems",
        "question": "Are all systems applying these techniques treated as covered systems subject to Section I?",
        "examine": "processing system boundaries and corresponding Section I review records.",
        "gap": "Bring omitted processing systems into scope and address missing Section I safeguards.",
        "records": "Request the list of processing systems and their Section I assessments."
      }
    ],
    "source": 6,
    "framework": {
      "page": 28,
      "codes": "CT.DP-P1",
      "type": "privacy"
    }
  },
  {
    "id": "II.D",
    "title": "Deny access to covered data",
    "summary": "Use identity and access controls to deny covered parties access to covered data.",
    "meaning": "When relying on access denial, configure identity and access controls across all covered systems so covered persons and countries of concern have no authorized access to covered data. A person may be able to sign in without permission to read the underlying records.",
    "saas": "Review tenant permissions, integrations and exports. Use provider assessment results for support access, role delegation and restores. Check that none of these routes authorize covered persons or countries of concern to access covered data.",
    "nist": [
      "AC-3",
      "AC-6"
    ],
    "checks": [
      {
        "ref": "II.D",
        "title": "Access denial",
        "question": "Across all covered systems, do identity and access controls prevent covered persons and countries of concern from receiving authorized access to covered data?",
        "examine": "effective permissions, inherited roles, service accounts and recorded access decisions for each relevant path.",
        "gap": "Remove any authorizations that permit covered parties to access covered data and verify the corrected permissions.",
        "records": "Request access decisions or assessment results addressing covered persons and countries of concern across the relevant access paths.",
        "testing": "Ask the technical team to confirm access denial for relevant paths with approved test accounts and synthetic records."
      }
    ],
    "source": 6,
    "framework": {
      "page": 30,
      "codes": "PR.AC-P4",
      "type": "privacy"
    }
  },
  {
    "id": "202.1001",
    "title": "Due diligence & certification",
    "summary": "Verify data flows, parties and vendors. Certify the program and security policies annually.",
    "meaning": "U.S. persons engaging in restricted transactions must operate a data compliance program. The program requirements took effect on October 6, 2025.",
    "checks": [
      {
        "ref": "§ 202.1001(a), (b)(1)",
        "title": "Data flows and parties",
        "question": "Does the program use risk-based procedures to verify data flows and keep auditable records of the required details?",
        "examine": "the procedures and logs for covered data types and volumes, party identities, entity ownership or individual citizenship or primary residence, end use and transfer method.",
        "gap": "Put the missing verification procedures in place and correct incomplete records.",
        "records": "Request the procedures and a dated transaction record with all required fields."
      },
      {
        "ref": "§ 202.1001(b)(2)",
        "title": "Vendor identity",
        "condition": "The restricted transaction involves a vendor.",
        "question": "Do risk-based procedures verify the identity of each vendor involved?",
        "examine": "identity checks for each vendor against the agreement, actual data flows and relevant business records.",
        "gap": "Verify the vendor’s identity and address the missing procedure.",
        "records": "Request vendor checks and the records used to confirm identity."
      },
      {
        "ref": "§ 202.1001(b)(3)–(4)",
        "title": "Annual policy certifications",
        "question": "Has a responsible officer, executive or employee certified both required written policies annually?",
        "examine": "the written policies describing the compliance program and implementation of security requirements, including dated annual sign-offs by personnel responsible for compliance.",
        "gap": "Resolve missing policies or certifications and record the actual completion dates.",
        "records": "Request both written policies, signer responsibilities and annual certifications."
      },
      {
        "ref": "§ 202.1001(b)(5)",
        "title": "Additional required information",
        "condition": "The Attorney General required additional information for the program.",
        "question": "Does the program include the additional information required by the Attorney General?",
        "examine": "the applicable instructions and the corresponding program materials.",
        "gap": "Escalate the omission to Compliance and incorporate the required information.",
        "records": "Request the instructions and the relevant program records."
      }
    ],
    "source": "https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-J/section-202.1001"
  },
  {
    "id": "202.1002",
    "title": "Independent audit",
    "summary": "Check the auditor, annual coverage, audit report and retention.",
    "meaning": "A U.S. person engaging in restricted transactions on or after October 6, 2025 must arrange a qualifying audit for each applicable calendar year. This review cannot substitute for that audit.",
    "checks": [
      {
        "ref": "§ 202.1002(a)–(d)",
        "title": "Auditor and period",
        "question": "Did an eligible independent auditor review the preceding 12 months for each required calendar year?",
        "examine": "engagement dates, qualifications, competence, independence and evidence that the auditor is neither a covered person nor a country of concern. An internal auditor can qualify.",
        "gap": "Escalate any missed audit or auditor eligibility issue and arrange a qualifying review.",
        "records": "Request auditor eligibility documentation, engagement terms and dates."
      },
      {
        "ref": "§ 202.1002(e)",
        "title": "Audit scope",
        "question": "Did the audit use a reliable methodology covering the restricted transactions, compliance program and its implementation, required records and security requirements?",
        "examine": "the audit plan, procedures, scope exclusions and supporting work. Check that any existing audit relied on expressly and sufficiently covers the applicable DOJ requirements.",
        "gap": "Have the auditor address omitted areas or unreliable procedures.",
        "records": "Request the audit scope and evidence of the procedures performed."
      },
      {
        "ref": "§ 202.1002(f)",
        "title": "Report and retention",
        "question": "Did the auditor deliver a complete written report to the U.S. person within 60 days of audit completion, with retention for at least 10 years?",
        "examine": "the delivery date and retention arrangements. Confirm the report covers transactions, methods and evidence, program effectiveness, vulnerabilities or deficiencies affecting access risk, failed safeguards and recommended improvements.",
        "gap": "Escalate late or incomplete reporting, secure the report and correct retention controls.",
        "records": "Request the audit report, completion and delivery dates and retention evidence."
      }
    ],
    "source": "https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-J/section-202.1002"
  },
  {
    "id": "202.1101",
    "title": "Transaction records",
    "summary": "Keep auditable transaction records and annually certify due diligence records.",
    "meaning": "Unless otherwise provided, U.S. persons must retain a complete and accurate record of each transaction subject to Part 202 for examination for at least 10 years after the transaction. Restricted transactions carry additional duties.",
    "checks": [
      {
        "ref": "§ 202.1101(a)",
        "title": "Availability and retention",
        "question": "Are complete and accurate records available for examination for the required period?",
        "examine": "the transaction date, retention settings, retrieval evidence and any applicable exception to the 10-year rule. Check that required records remain available after a contract ends.",
        "gap": "Preserve available records, identify loss and restore required availability and retention.",
        "records": "Request the retention schedule and evidence of record retrieval."
      },
      {
        "ref": "§ 202.1101(b)(1)–(10)",
        "title": "Restricted transaction file",
        "condition": "The transaction is restricted.",
        "question": "Does the auditable file include all required program, audit and transaction records?",
        "examine": "both annually certified policies and audit results. Check data types and volumes, parties, direct and indirect ownership or citizenship or primary residence, end use, transfer method, start and end dates, agreements, applicable licenses, advisory opinions, Attorney General document reference numbers and other relevant documentation.",
        "gap": "Obtain missing documents and reconcile the file to the transaction and legal requirements.",
        "records": "Request the indexed transaction file, due diligence records and supporting documents."
      },
      {
        "ref": "§ 202.1101(b)(11)",
        "title": "Annual record certification",
        "condition": "The transaction is restricted.",
        "question": "Has a responsible officer, executive or employee certified the completeness and accuracy of due diligence records annually?",
        "examine": "the signed record certification, its date and the signer’s compliance responsibilities. This certification covers the records separately from the two policy certifications.",
        "gap": "Resolve record discrepancies and obtain the required certification with the actual date.",
        "records": "Request the annual due diligence record certification."
      }
    ],
    "source": "https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-K/section-202.1101"
  },
  {
    "id": "202.1103",
    "title": "Annual cloud reporting",
    "summary": "Check whether a restricted cloud transaction triggers an annual U.S. filing.",
    "meaning": "From October 6, 2025, a U.S. person engaged in a restricted transaction involving cloud-computing services must report if a country of concern or covered person owns at least 25% of that U.S. person’s equity, directly or indirectly, unless federal law prohibits filing. Check ownership of the U.S. person whose reporting duty you are assessing. The provider’s ownership alone cannot establish a subscriber’s duty.",
    "checks": [
      {
        "ref": "§ 202.1103(a)–(c)",
        "title": "Responsible filer and deadline",
        "question": "Was the applicable report for transactions as of December 31 filed by the following March 1?",
        "examine": "the year-end transaction list, ownership analysis and filing receipt. An agent can submit the report. The U.S. person retains responsibility and may rely on another U.S. person’s filing for the same transaction only with actual knowledge of that filing.",
        "gap": "Refer any missed filing or unsupported reliance on another filer to Legal and Compliance immediately.",
        "records": "Request the year-end ownership evidence and dated filing confirmation."
      },
      {
        "ref": "§ 202.1103(d)–(e)",
        "title": "Report contents and submission",
        "question": "Does the report include the required details and documents and follow the submission procedures in Subpart L?",
        "examine": "the filer and contact details, dates, data types and volumes, transfer methods, participants, recipients, locations, ownership or individual citizenship or primary residence, covered persons, countries of concern, relevant documentation and other information DOJ requires.",
        "gap": "Coordinate corrections to incomplete or improperly submitted information with Legal and Compliance.",
        "records": "Request a copy of the submission, supporting documents and filing instructions."
      }
    ],
    "source": "https://www.ecfr.gov/current/title-28/chapter-I/part-202/subpart-K/section-202.1103"
  }
];
