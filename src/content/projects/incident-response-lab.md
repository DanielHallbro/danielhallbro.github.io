---
title: "Incident Response Lab"
tag: "Incident response"
category: "defensive"
techs: ["Wazuh", "YARA", "VirusTotal", "Velociraptor", "Snort", "VirtualBox"]
github: "https://github.com/DanielHallbro/incident-response-lab"
demo: "https://www.youtube.com/watch?v=pCp60H4FnLY"
date: "December 2026"
description: "Automated malware response on a Linux and a Windows endpoint. Detection, quarantine and network isolation in about 3-10 seconds, with no human in the loop."
---

## Overview

The final project in the Incident Response course at Frans Schartaus Handelsinstitut. I built a SOC lab in VirtualBox with a Wazuh manager, a Velociraptor server, an Ubuntu Server and a Windows 11 endpoint, plus Kali as attacker and Metasploitable as a target for the Snort rules. The goal was to take a malware incident from the first file on disk all the way to containment and forensic triage, and to automate as much of it as made sense.

The payload is the EICAR test file. It's harmless, but YARA and antivirus engines flag it, so the whole chain runs for real. On Windows it arrives as `invoice.pdf` from a phishing mail about an overdue invoice. On Ubuntu a fake project README says to run `curl ... | bash`, and the script drops `kworker-update` in a hidden folder under the user's home.

![Flowchart of the automated chain, from download through detection, quarantine and isolation to triage and recovery](../../assets/projects/incident-response-flowchart.png)

## What I built

Wazuh's real-time FIM picks up the new file. That one alert starts two things in parallel: a YARA active response on the endpoint that scans the file and moves it to a locked quarantine folder, and a VirusTotal lookup of the hash on the manager. If both flag the same file on the same host within 120 seconds, a correlation rule raises the confirmed-malware verdict and triggers network isolation - iptables on Linux, Windows Firewall on Windows. The host can then reach only Wazuh and Velociraptor. Slack gets four alerts per incident, and a custom Velociraptor triage hunt answers what was downloaded, from where, by whom, and that the containment held.

A few decisions shaped the design. Isolation needs both sources to agree, because cutting a host off the network is disruptive - a VirusTotal hit alone only shows on the dashboard. Recovery is always manual, since automation can decide a host is compromised but deciding it's clean again is the analyst's call. The response scripts run as root or SYSTEM on attacker-controlled file names, so they skip symlinks and reparse points, only act inside allowed paths and encode file names before logging them.

## What I learned

Wazuh correlation only looks backwards. A rule fires on the second event and checks that the first one already happened. Since I couldn't know whether YARA or VirusTotal would answer first, I needed two correlation rules, one for each order. It's a small detail, but it changed how I think about writing detection logic - you have to design for the timing you'll actually get, not the order you drew in the diagram.

The other lesson was how much containment and forensics pull against each other. Isolating the host cuts the user's shell, so `.bash_history` never gets written. That's why the triage relies on auditd instead, which records the exact command lines. The isolation also has to leave the Velociraptor channel open, or there's no way to investigate the machine you just cut off.

Windows taught me that the obvious tool isn't always the right one. The PowerShell NetSecurity cmdlets take about 75 seconds to load when running as SYSTEM, which would have made isolation slower than the rest of the chain combined. Switching to plain netsh brought the whole Windows run down to about 8 seconds from download to isolation. The isolation script also rolls back if a step fails, because a host that's only half isolated is worse than one that isn't isolated at all - it looks contained when it isn't.

Watch the demo: [youtube.com/watch?v=pCp60H4FnLY](https://www.youtube.com/watch?v=pCp60H4FnLY)
