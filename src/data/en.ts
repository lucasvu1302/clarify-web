import { ECOSYSTEM_PROJECTS } from "./ecosystem";
import type { ProductConfig } from "./schema";

export const EN_CONFIG: ProductConfig = {
  locale: "en",
  productName: "Clarify",
  version: "1.0.0",
  operatingSystem: "macOS 26.0+ (Tahoe)",
  // Flip to { status: "available", downloadUrl, githubUrl } (same in vi and en) once a signed build is public, and
  // rewrite labels.macRequirement and labels.bottomCtaSubtitle at the same time (validate.ts rejects coming-soon copy).
  release: { status: "coming-soon" },
  seoTitle: "Clarify for macOS — Native System Cleaner, Security & Storage Map",
  seoDescription:
    "Native Swift 6 utility for macOS 26+: unified Checkup scan, Trash-first junk and Xcode data cleanup, Persistence security audit, and Storage Map.",
  labels: {
    navFeatures: "Features",
    navSafety: "Safety",
    navEcosystem: "Ecosystem",
    navDownload: "Download for Mac",
    heroEyebrow: "Native Swift 6 · macOS 26 Tahoe · English & Vietnamese",
    heroHeadline: "Keep your Mac clean and transparent down to every byte.",
    heroSubheadline:
      "Clarify unites Checkup, junk and Xcode data reclamation, Persistence security auditing, the interactive Storage Map, and live Menu Bar telemetry in one native app that idles under 1% CPU.",
    primaryCta: "Download Clarify (.dmg)",
    comingSoonLabel: "Coming soon",
    skipToContentLabel: "Skip to content",
    secondaryCta: "Explore all 10 modules",
    macRequirement:
      "Requires macOS 26.0 or later · Direct download outside the Mac App Store is planned · Zero telemetry",
    featuresPageTitle: "All 10 native modules built for your Mac",
    featuresPageSubtitle:
      "Every module in Clarify measures live file-system data on your Mac, shows exactly what is ticked, and moves confirmed items safely to the Trash.",
    featuresSeoTitle: "Clarify Features — 10 Native macOS Cleaning, Security & Storage Modules",
    featuresSeoDescription:
      "Explore all 10 modules in Clarify for macOS 26: Checkup, Junk Sweep, Security, Upkeep, Storage Map, Apps, File Review, and Cloud Files.",
    searchPlaceholder: "Search modules (DNS...)",
    resetFiltersLabel: "Reset filters",
    emptySearchTitle: "No matching modules found",
    emptySearchDetail:
      "Try another keyword or reset the category filter to view all 10 Clarify modules.",
    resultsCountTemplate: "Showing {shown} of {total} modules",
    categoryLabels: {
      all: "All",
      "smart-cleaning": "Cleaning",
      "security-privacy": "Security & Privacy",
      "speed-storage": "Upkeep & Storage",
      "apps-companion": "Apps & Companion",
    },
    openDetailLabel: "Explore module",
    quickPreviewLabel: "Quick preview",
    closeModalLabel: "Close",
    playShowcaseLabel: "Play showcase",
    pauseShowcaseLabel: "Pause showcase",
    workflowSectionTitle: "Transparent 4-Step Execution Workflow",
    specsSectionTitle: "Technical Specifications & Engine Internals",
    safetyBadgeTitle: "Trash-First Safety Architecture",
    safetySectionTitle: "Measures what it lists — never deletes blindly.",
    safetySectionSubtitle:
      "Every removal in Clarify resolves symbolic links through SafetyExclusionPolicy and acts exclusively on the items you leave ticked.",
    safetyPillars: [
      {
        title: "Trash-first removals, never silent permanent wipes",
        detail:
          "Caches, duplicates, and app leftovers move cleanly to the macOS Trash; Clarify never ticks or empties the Trash behind your back.",
      },
      {
        title: "Root tasks with one password prompt, or the optional helper",
        detail:
          "Items owned by root move to your Trash after one administrator password prompt per task. On a signed build and an administrator account you can approve ClarifyHelper once instead: an optional root helper, registered through SMAppService, that launchd starts the first time Clarify needs administrator rights.",
      },
      {
        title: "Core Animation visuals under 1% CPU at rest",
        detail:
          "Optical Gem per-page ambient meshes, multi-layer optical aperture centerpieces, dark-frosted detail managers, and 3-ring concentric gauges render from baked Retina layers at 30 FPS and pause completely whenever occluded.",
      },
    ],
    trustBadges: [
      { title: "Swift 6 Native", detail: "Zero 3rd-party deps" },
      { title: "< 1% Idle CPU", detail: "Darwin · IOKit" },
      { title: "Trash-First", detail: "SafetyExclusionPolicy" },
      { title: "Universal · macOS 26", detail: "Apple Silicon & Intel" },
    ],
    helperCardDetail:
      "Optional root helper registered through SMAppService that launchd starts the first time Clarify needs administrator rights; it checks the caller's code signature over XPC and stages admin paths to the Trash instead of unlinking them.",
    safetyMatrixTitle: "System Safety Guarantee Matrix",
    safetyMatrixSubtitle:
      "How Clarify protects your personal files and macOS system integrity across every sensitive surface.",
    safetyMatrixHeaders: {
      surface: "System Surface",
      behavior: "Clarify Behavior",
      guarantee: "Engineering Guarantee",
    },
    faqSectionTitle: "Frequently Asked Questions",
    faqSectionSubtitle:
      "Clear answers about Trash-first safety, macOS 26 Tahoe permissions, universal binary thinning, and resource usage.",
    architectureSectionTitle: "Engineered with Clean Architecture and 30 FPS Core Animation",
    architectureSectionSubtitle:
      "Strictly separated across ClarifyDomain, ClarifyData, ClarifyPresentation, and ClarifyComposition behind 18 Swift 6 ports.",
    ecosystemSectionTitle: "More native macOS tools by Lucas Vu",
    ecosystemSectionSubtitle:
      "Companion utilities crafted with the same local-first privacy discipline, native Swift performance, and translucent macOS 26 aesthetics.",
    bottomCtaTitle: "Ready to reclaim gigabytes of space on your Mac?",
    bottomCtaSubtitle:
      "The universal macOS 26 Tahoe build, with built-in English and Vietnamese language switching, is coming soon.",
    backToFeatures: "Back to all features",
    relatedFeaturesTitle: "Related modules",
    notFoundTitle: "Page not found",
    notFoundDetail:
      "The page you requested does not exist or has moved. Return to the Clarify home page or browse all 10 modules.",
    backHomeLabel: "Back to Clarify Home",
    footerNote:
      "Independently engineered in Swift 6 for macOS 26+. Scans and cleanup run on your Mac; app update checks ask the Mac App Store and each app's own update feed.",
  },
  safetyMatrix: [
    {
      surface: "Caches, duplicate files & orphan leftovers",
      behavior: "Moved via FileManager.trashItem after resolving symbolic link targets",
      guarantee: "SafetyExclusionPolicy blocks OS paths; never ticks or empties Trash",
    },
    {
      surface: "Universal Extra Binaries architecture thinning",
      behavior: "Strips foreign CPU slices on a temporary copy via ditto --arch and checks codesign",
      guarantee: "Running apps, shared all-users apps, or invalid-signature copies stay untouched",
    },
    {
      surface: "Google Chrome privacy traces & Apple Mail index",
      behavior: "Prompts to quit politely beforehand; backs up Chrome History DB to Trash first",
      guarantee: "Leaves open browser or Mail stores completely untouched with a clear status note",
    },
    {
      surface: "Administrator tasks & Menu Bar hardware telemetry",
      behavior: "One administrator password prompt per root task; signed builds on administrator accounts can approve the optional ClarifyHelper (SMAppService, Stage-to-Trash) instead",
      guarantee: "ClarifyHelper accepts only signed Clarify builds run by an administrator; 0% CPU when the Menu Bar panel closes; no analytics or telemetry",
    },
  ],
  faqs: [
    {
      question: "Does Clarify permanently delete files or empty the Trash on its own?",
      answer:
        "No. Every cache cleanup, duplicate removal, and leftover sweep moves confirmed items into the macOS Trash and acts strictly on ticked rows. Clarify never ticks or empties the Trash; instead, it measures Trash size and lets you open it directly in Finder.",
    },
    {
      question: "How does Clarify handle tasks that need administrator rights?",
      answer:
        "Clarify never runs a 24/7 background scanner. Removing root-owned items or running a maintenance task asks for your administrator password once per task. On a signed build and an administrator account you can approve the optional ClarifyHelper once in Settings › Permissions instead: a root helper, registered through SMAppService, that launchd starts the first time Clarify needs administrator rights. It stages root-owned caches and system plists into your user Trash without a password prompt. When the helper is off or unavailable, Clarify asks for the administrator password again.",
    },
    {
      question: "Why does Clarify request Full Disk Access on macOS 26 Tahoe?",
      answer:
        "macOS protects directories such as Mail, Safari, the TCC privacy database (used to list apps allowed Camera and Microphone access), and certain user Library caches. Granting Full Disk Access lets Clarify measure those locations accurately, and Settings checks permission state off the main thread only while visible.",
    },
    {
      question: "Can Extra Binaries thinning break code signatures on my installed apps?",
      answer:
        "Clarify strips unused CPU slices onto a separate copy first, verifies the copy's code signature, and only then moves the original bundle to the Trash. Open apps, all-user system apps, or copies whose signature check fails remain untouched with the exact reason shown below their row.",
    },
    {
      question: "Do the per-page ambient meshes, optical aperture graphics, or Menu Bar monitor drain MacBook battery?",
      answer:
        "No. Per-page Optical Gem meshes, baked 2x Retina optical aperture layers, and the 3-ring concentric status gauge animate via Core Animation at a ProMotion-friendly 30 FPS, staying under 1% CPU while visible and dropping to 0% whenever hidden or closed.",
    },
    {
      question: "How do I switch between English and Vietnamese?",
      answer:
        "Clarify ships 100% English and Vietnamese String Catalog parity out of the box. Follow your macOS system language automatically or pick English or Tiếng Việt in Settings › General › Language with a one-click relaunch.",
    },
  ],
  features: [
    {
      slug: "checkup",
      category: "smart-cleaning",
      tileLayout: "wide-link",
      iconName: "sparkles",
      badge: "5-in-1 · Unified Scan",
      title: "Checkup",
      shortDescription:
        "One coordinated scan across Junk Sweep, Security, Upkeep, Apps, and File Review; review findings per card and clean ticked junk in one click.",
      seoTitle: "Checkup in Clarify — 5-in-1 Unified macOS Scan & Safe Cleanup",
      seoDescription:
        "Scan Junk Sweep, Security, Upkeep, App Updates, and File Review together on macOS 26 with Clarify's unified one-click Checkup workflow.",
      heroLead:
        "Instead of opening five separate tools every week, Checkup orchestrates Clarify's core scanners in one pass, evaluates your Ignore List once per step, and summarizes exact reclaimable space.",
      highlights: [
        {
          title: "Five pillars in one streamlined pass",
          detail:
            "Combines Junk Sweep, Security, Upkeep, Apps, and File Review into an interactive Bento summary.",
        },
        {
          title: "Only self-contained safe junk starts ticked",
          detail:
            "Open any pillar's Review drawer to inspect individual paths and adjust checkboxes before clicking Run.",
        },
        {
          title: "Path-aware Ignore List enforcement",
          detail:
            "Reads your Ignore List once per scan stage and skips both exact paths and nested files inside protected folders.",
        },
      ],
      steps: [
        {
          title: "1. Launch the unified five-pillar scan",
          detail: "Press Scan (or ⌘⏎) on the in-window ActionCapsuleBar to coordinate all five domain scanners off the main actor.",
        },
        {
          title: "2. Filter against Ignore List & safety rules",
          detail: "Each scan stage decodes your IgnoreList once and excludes protected paths and nested descendants.",
        },
        {
          title: "3. Inspect findings in the Bento summary",
          detail: "Open Review on any pillar card to verify measured byte counts and toggle individual items.",
        },
        {
          title: "4. Move ticked junk safely to the Trash",
          detail: "Click Run to trash only confirmed selections and view an exact completion breakdown.",
        },
      ],
      specs: [
        { label: "Domain orchestrator", value: "CheckupUseCase (ClarifyDomain)" },
        { label: "Connected ports", value: "5 scanner ports + Settings + Sound" },
        { label: "Ignore rule matching", value: "Exact path & nested descendant check" },
        { label: "Still-window CPU load", value: "< 1% on Apple Silicon" },
      ],
      safetyNote:
        "Checkup's Run moves only the junk items left ticked in Review to the Trash and reports exact cleaned totals.",
      metrics: [
        { label: "Scan pillars", value: "5 modules" },
        { label: "Idle CPU", value: "< 1%" },
        { label: "Removal model", value: "Trash-first" },
      ],
    },
    {
      slug: "junk-sweep",
      category: "smart-cleaning",
      tileLayout: "wide-link",
      iconName: "trash-2",
      badge: "Cleanup · Xcode & AI Cache",
      title: "Junk Sweep",
      shortDescription:
        "Reclaim User Caches, System Logs, Xcode DerivedData, coresymbolicationd symbol caches, and universal Extra Binaries carrying unused CPU slices.",
      seoTitle: "Junk Sweep — Reclaim macOS Caches, Xcode Data & Extra Binaries",
      seoDescription:
        "Safely clean User Caches, System Logs, Xcode DerivedData, coresymbolicationd caches, and signature-verified universal Extra Binaries on macOS 26 Tahoe.",
      heroLead:
        "Built for everyday Mac owners and Xcode engineers alike, Cleanup breaks down every cache category so you can recover tens of gigabytes without touching active project data.",
      highlights: [
        {
          title: "Reclaims runaway coresymbolicationd caches",
          detail:
            "Measures the system symbol cache accurately, asks for administrator credentials once per Clean, moves the cache to the Trash, and lets the daemon start fresh.",
        },
        {
          title: "Signature-verified Extra Binaries thinning",
          detail:
            "Strips foreign CPU slices on a copy first, verifies its code signature, and only then moves the original app bundle to the Trash while leaving running apps untouched.",
        },
        {
          title: "Xcode DerivedData, Logs & Trash visibility",
          detail:
            "Clears build intermediates, simulator caches, and broken downloads while letting you inspect Trash Bin weight and open it directly in Finder.",
        },
      ],
      steps: [
        {
          title: "1. Measure user, developer & symbol caches",
          detail: "Walks ~/Library/Caches, Logs, Xcode DerivedData, coresymbolicationd, and universal app bundles.",
        },
        {
          title: "2. Screen eligible Extra Binaries",
          detail: "Identifies user apps carrying foreign CPU slices while skipping running or shared system bundles.",
        },
        {
          title: "3. Thin on a copy & verify code signature",
          detail: "Runs ditto --arch on a staged copy and validates codesign before swapping the original to Trash.",
        },
        {
          title: "4. Clean with at most one admin prompt",
          detail: "Batches symbol cache cleanup through one administrator prompt and reports every cleaned item.",
        },
      ],
      specs: [
        { label: "Binary slice thinner", value: "ditto --arch + codesign verification" },
        { label: "Symbol cache adapter", value: "ClarifyHelper Stage-to-Trash / Admin fallback" },
        { label: "Covered categories", value: "User Caches · Logs · Xcode · AI Files" },
        { label: "Trash Folders handling", value: "Measure & open in Finder only" },
      ],
      safetyNote:
        "Clarify never ticks or empties the Trash automatically; shared system apps or bundles whose thinned copy fails signature verification stay untouched with a clear reason.",
      metrics: [
        { label: "Code signature check", value: "Verified copy" },
        { label: "Admin prompt", value: "Once per Clean" },
        { label: "Trash Folders", value: "Open in Finder" },
      ],
    },
    {
      slug: "security",
      category: "security-privacy",
      tileLayout: "wide-link",
      iconName: "shield-check",
      badge: "Security & Privacy Audit",
      title: "Security",
      shortDescription:
        "Deep-scan LaunchAgents, LaunchDaemons, LoginItems, and browser extensions; audit Camera & Mic permissions and clean Chrome privacy traces.",
      seoTitle: "Security in Clarify — macOS Persistence Audit, Camera/Mic & Chrome Traces",
      seoDescription:
        "Inspect LaunchAgents, LaunchDaemons, browser extensions, apps granted Camera and Microphone access, and clean Google Chrome cookies & download history.",
      heroLead:
        "See every background persistence item starting on your Mac, verify which apps hold live camera or microphone permissions, and clear browser privacy traces safely.",
      highlights: [
        {
          title: "Non-destructive persistence & extension removal",
          detail:
            "Moves suspicious launch agent/daemon plists to the Trash while leaving application binaries intact, and trashes unwanted Chrome extensions whole.",
        },
        {
          title: "Polite Chrome quit prompt & safe trace cleanup",
          detail:
            "Offers to quit Google Chrome cleanly during scanning so it can move cookies to the Trash and clear Chrome's download list after backing up its History database to the Trash.",
        },
        {
          title: "Live Camera and Microphone permission visibility",
          detail:
            "Lists the exact applications macOS currently allows to access your camera and microphone.",
        },
      ],
      steps: [
        {
          title: "1. Scan persistence surfaces & prompt Chrome",
          detail: "Audits LaunchAgents, Daemons, LoginItems, and extensions while offering a Dock-style Chrome quit.",
        },
        {
          title: "2. Audit Camera/Mic TCC & privacy traces",
          detail: "Reads allowed hardware-access apps alongside Recent Items and Chrome cookie/download counts.",
        },
        {
          title: "3. Review flagged plists, extensions & traces",
          detail: "Inspect exact launch property lists and browser items before confirming removal.",
        },
        {
          title: "4. Trash-backed removal with safety notes",
          detail: "Moves plists and extensions to Trash and backs up Chrome History to Trash before clearing downloads.",
        },
      ],
      specs: [
        { label: "Audited surfaces", value: "LaunchAgents · LaunchDaemons · Extensions" },
        { label: "Hardware privacy check", value: "TCC-allowed Camera & Microphone apps" },
        { label: "Chrome trace safety", value: "History DB copied to Trash before delete" },
        { label: "Removal guard", value: "ThreatRemovalPolicy protects /Applications" },
      ],
      safetyNote:
        "Files inside Applications folders or protected paths are never removed by Security and display the exact reason beneath their row.",
      metrics: [
        { label: "Persistence surfaces", value: "Agents · Extensions" },
        { label: "Hardware audit", value: "Camera & Mic" },
        { label: "Chrome history DB", value: "Backed up to Trash" },
      ],
    },
    {
      slug: "upkeep",
      category: "speed-storage",
      tileLayout: "wide-link",
      iconName: "gauge",
      badge: "Maintenance · Startup · Extensions",
      title: "Upkeep",
      shortDescription:
        "Run verified macOS maintenance, toggle startup services live via launchctl with 4-tier ownership resolution, and manage 5 system & user Extension families.",
      seoTitle: "Upkeep in Clarify — DNS, Spotlight, Live launchctl & Extensions Manager",
      seoDescription:
        "Run macOS 26 maintenance: flush DNS, reindex Data-volume Spotlight, compact Mail safely, toggle startup services via launchctl, and manage 5 Extension types.",
      heroLead:
        "Pairs state-verified macOS 26 maintenance tasks with live launchctl service toggles, orphan launchd detection, and a 5-category Extensions cleaner.",
      highlights: [
        {
          title: "True Data-volume Spotlight reindexing & Mail guard",
          detail:
            "Rebuilds Spotlight on /System/Volumes/Data with base-timestamp verification and double-checks Apple Mail before running SQLite VACUUM.",
        },
        {
          title: "Live launchctl toggles, 4-tier ownership & orphan detection",
          detail:
            "Reads live launchctl print-disabled state, resolves owning apps across 4 tiers, flips user or system services inline, and stages system plists to Trash.",
        },
        {
          title: "5-family Extensions scanner & Trash-safe remover",
          detail:
            "Audits Preference Panes, Quick Look Generators, Spotlight Importers, Screen Savers, and Audio Plug-Ins across ~/Library and /Library.",
        },
      ],
      steps: [
        {
          title: "1. Audit maintenance, launchctl & Extensions",
          detail: "Reads launchctl print-disabled maps, 4-tier app ownership, and 5 plug-in folders.",
        },
        {
          title: "2. Toggle startup services or guard Apple Mail",
          detail: "Enable or disable background launchd items inline and politely quit Mail before VACUUM.",
        },
        {
          title: "3. Run maintenance & stage removals to Trash",
          detail: "Executes DNS/Spotlight/VACUUM and stages system startup plists or Extensions via ClarifyHelper.",
        },
        {
          title: "4. Verify Spotlight timestamp & refresh state",
          detail: "Confirms /System/Volumes/Data index scan base time updated and refreshes live toggle state.",
        },
      ],
      specs: [
        { label: "Spotlight target volume", value: "/System/Volumes/Data (macOS 26)" },
        { label: "Startup control", value: "Live launchctl enable/disable + 4-tier ownership" },
        { label: "Extensions coverage", value: "5 user & /Library Plug-In families" },
        { label: "Mail database optimizer", value: "SQLite VACUUM with double running-check" },
      ],
      safetyNote:
        "Apple system prefixes stay protected; root startup and Extension actions route through ClarifyHelper Stage-to-Trash or one admin prompt while leaving open Mail untouched.",
      metrics: [
        { label: "Spotlight target", value: "Data Volume" },
        { label: "Startup items", value: "Live launchctl" },
        { label: "Extensions", value: "5 Plug-In kinds" },
      ],
    },
    {
      slug: "storage-map",
      category: "speed-storage",
      tileLayout: "standard-link",
      iconName: "orbit",
      badge: "Bubble Map · Concurrent Scan",
      title: "Storage Map",
      shortDescription:
        "Visualize APFS storage through an interactive proportional bubble map with concurrent low-level scanning, Smaller items clustering, and infinite drill-down.",
      seoTitle: "Storage Map in Clarify — Interactive APFS Storage Bubble Map for macOS 26",
      seoDescription:
        "Spot your largest folders instantly with Clarify's Storage Map interactive bubble visualization powered by concurrent getattrlistbulk APFS scanning on macOS.",
      heroLead:
        "Turns hundreds of thousands of files into a responsive spatial map where proportional glowing bubbles and a synchronized folder tree reveal storage hogs at any depth.",
      highlights: [
        {
          title: "Concurrent getattrlistbulk(2) file-system workers",
          detail:
            "Coalesces multi-threaded scan progress smoothly and constructs a 10,000-file test hierarchy in roughly 68 milliseconds.",
        },
        {
          title: "Drillable Smaller items clusters & lazy loading",
          detail:
            "Keeps dense directories readable by grouping tail entries while loading deeper subdirectories on demand without depth limits.",
        },
        {
          title: "Two-way hover sync between tree and bubble canvas",
          detail:
            "Hovering a row highlights its bubble and vice versa before moving ticked targets safely to the Trash.",
        },
      ],
      steps: [
        {
          title: "1. Release previous map & scan concurrently",
          detail: "Frees prior tree memory immediately and dispatches concurrent getattrlistbulk(2) directory workers.",
        },
        {
          title: "2. Sort once & pack proportional bubbles",
          detail: "Sorts folder children once per node and groups tail entries into drillable Smaller items clusters.",
        },
        {
          title: "3. Drill down lazily to any folder depth",
          detail: "Click any bubble or breadcrumb path segment to load deeper subdirectories on demand.",
        },
        {
          title: "4. Tick & move storage hogs to Trash",
          detail: "Preview live selected byte totals and send confirmed folders safely to the macOS Trash.",
        },
      ],
      specs: [
        { label: "File-system syscall", value: "Concurrent getattrlistbulk(2) workers" },
        { label: "10k-file tree benchmark", value: "~68 ms (down from 1.1 s)" },
        { label: "Progress throttling", value: "Coalesced latest-state UI updates" },
        { label: "Path protection", value: "StorageMapSelectionPolicy + SafetyExclusion" },
      ],
      safetyNote:
        "Protected operating system directories are guarded by SafetyExclusionPolicy so critical macOS paths stay safe.",
      metrics: [
        { label: "10k-file tree build", value: "~68 ms" },
        { label: "Directory depth", value: "Unlimited" },
        { label: "View sync", value: "Tree + Bubbles" },
      ],
    },
    {
      slug: "apps",
      category: "apps-companion",
      tileLayout: "standard-link",
      iconName: "layout-grid",
      badge: "Uninstaller · Reset · Default Apps",
      title: "Apps",
      shortDescription:
        "Deep-uninstall apps across 14 locations, run App Reset or Expert Mode NestedSelection, catch trashed-app leftovers via a floating HUD, and manage Default Apps.",
      seoTitle: "Apps in Clarify — 14-Kind Uninstaller, App Reset & Leftovers",
      seoDescription:
        "Uninstall macOS apps across 14 locations, run App Reset or Expert Mode, sweep orphan leftovers with a Trash HUD, manage Default Apps, and check updates.",
      heroLead:
        "Unites deep 14-category service-file discovery, polite AppProcessMatch quit prompts, bundle-preserving App Reset, Expert Mode directory trees, and a non-activating Trash leftover HUD.",
      highlights: [
        {
          title: "14-location uninstaller, App Reset & Expert Mode",
          detail:
            "Covers ~/Library, /Library, /Users/Shared, installer receipts, and CLI symlinks; supports App Reset (with optional Keep Preferences) and 3-state NestedSelection folder trees.",
        },
        {
          title: "Floating Trash leftover HUD & .app drag-and-drop",
          detail:
            "While Clarify is open, it watches ~/.Trash via FSEvents. When you trash an app in Finder, a non-activating HUD lists the leftovers it found in your home folder with checkboxes, moves only the ticked ones to the Trash and closes by itself after 25 seconds. You can also drop any .app straight onto the Uninstaller.",
        },
        {
          title: "Hardened Sparkle Appcast, Skip Version & Default Apps",
          detail:
            "Runs 6-way update checks filtered to stable macOS releases, remembers skipped versions, and switches Default Apps across 5 everyday roles.",
        },
      ],
      steps: [
        {
          title: "1. Index bundles, receipts & running helpers",
          detail: "Discovers apps, pkgutil BOM receipts, and open helper processes via AppProcessMatch.",
        },
        {
          title: "2. Map 14 service-file kinds & orphan leftovers",
          detail: "Inspects Containers, Group Containers, LaunchDaemons, /Users/Shared, and multi-app shared groups.",
        },
        {
          title: "3. Choose Uninstall, App Reset, or Default Apps",
          detail: "Toggle Expert Mode for NestedSelection subfolder control, skip updates, or assign 5 Default App roles.",
        },
        {
          title: "4. Quit politely & stage ticked files to Trash",
          detail: "Offers a polite quit for open processes and moves selected items safely into your Trash.",
        },
      ],
      specs: [
        { label: "Service-file scope", value: "14 locations (~/Library · /Library · Receipts · CLI)" },
        { label: "Granular modes", value: "App Reset + 3-state NestedSelection tree" },
        { label: "Trash watcher", value: "FSEvents + non-activating NSPanel HUD" },
        { label: "Updater & Defaults", value: "6-way Sparkle Appcast + 5 Default App roles" },
      ],
      safetyNote:
        "Shared group folders start unticked during App Reset, Spotlight unavailability suppresses false orphan matches, and Trash prompts stay silent when another copy of the app remains installed.",
      metrics: [
        { label: "Service locations", value: "14 kinds" },
        { label: "Update checks", value: "6x concurrent" },
        { label: "Default roles", value: "5 app roles" },
      ],
    },
    {
      slug: "file-review",
      category: "smart-cleaning",
      tileLayout: "standard-link",
      iconName: "layers",
      badge: "SHA-256 · Look-alike Photos · DMGs",
      title: "File Review",
      shortDescription:
        "Uncover large unopened files (over 50 MB and a year unopened, or over 20 MB when none are that old), byte-identical SHA-256 duplicates, look-alike photo groups, and leftover DMG, PKG, and ISO installers.",
      seoTitle: "File Review in Clarify — Find SHA-256 Duplicates, Look-alike Photos & Large Files",
      seoDescription:
        "Locate large unopened files, exact SHA-256 duplicate sets, look-alike photo groups, and leftover DMG/PKG/ISO installers on macOS with zero UI lag.",
      heroLead:
        "Targets the personal files that quietly fill up Downloads and home folders while keeping scrolling silky-smooth across hundreds of high-resolution photo previews.",
      highlights: [
        {
          title: "Smart SHA-256 duplicate fingerprinting",
          detail:
            "Walks application bundles only when another bundle shares the same name, skipping slow file-by-file reads on lone heavy apps like Xcode.",
        },
        {
          title: "Cached Retina thumbnails up to 256 MB",
          detail:
            "Decodes each preview once per scan result and yields memory automatically whenever macOS needs RAM.",
        },
        {
          title: "Leftover installer sweep",
          detail:
            "Surfaces stale DMG, PKG, and ISO disk images ready to move to the Trash after installation.",
        },
      ],
      steps: [
        {
          title: "1. Bucket by size, age & installer type",
          detail: "Spots files over 50 MB unopened for a year (or every file over 20 MB when none are that old), DMG/PKG/ISO images, and same-size duplicate candidates.",
        },
        {
          title: "2. Compute SHA-256 & photo stem clusters",
          detail: "Hashes duplicate candidates and pre-computes image folder/stem/date keys once per photo.",
        },
        {
          title: "3. Browse lag-free cached Retina previews",
          detail: "Caches decoded thumbnails up to 256 MB and redraws only hovered rows as the pointer moves.",
        },
        {
          title: "4. Keep originals & trash redundant copies",
          detail: "Verify full file paths and timestamps before sending ticked duplicates to the Trash.",
        },
      ],
      specs: [
        { label: "Duplicate digest", value: "Cryptographic SHA-256 hash" },
        { label: "Large Unopened criteria", value: "> 50 MB and > 1 year unopened; else every file > 20 MB" },
        { label: "Thumbnail cache budget", value: "Up to 256 MB (purgeable under pressure)" },
        { label: "App bundle optimization", value: "Skips deep walk on unique bundle names" },
      ],
      safetyNote:
        "Inspect full paths and previews for every duplicate or photo group before moving ticked copies to the Trash.",
      metrics: [
        { label: "Large file threshold", value: "> 50 MB (20 MB fallback)" },
        { label: "Duplicate hash", value: "SHA-256" },
        { label: "Thumbnail cache", value: "Up to 256 MB" },
      ],
    },
    {
      slug: "cloud-files",
      category: "speed-storage",
      tileLayout: "quick-modal",
      iconName: "cloud",
      badge: "iCloud Drive & Cloud Sync",
      title: "Cloud Files",
      shortDescription:
        "List the 50 largest downloaded files found in iCloud Drive and synced cloud folders so you can unsync local copies while keeping cloud originals intact.",
      seoTitle: "Cloud Files in Clarify — Free Local iCloud Drive SSD Space Safely on Mac",
      seoDescription:
        "Find the largest downloaded files in iCloud Drive and synced cloud folders on macOS and evict local copies (Unsync) while keeping files in the cloud.",
      heroLead:
        "When synced cloud folders quietly fill your SSD, Cloud Files skips files that are not downloaded and lists the largest local copies it finds.",
      highlights: [
        {
          title: "50 largest downloaded cloud files",
          detail:
            "Walks the first 4,000 items of iCloud Drive and of each cloud folder, keeps downloaded files over 50 KB and ranks them by file size, so every listed file frees local space when unsynced.",
        },
        {
          title: "Safe local eviction (Unsync)",
          detail:
            "Reclaims local SSD capacity while preserving your files in iCloud Drive or your cloud provider for on-demand re-download.",
        },
      ],
      steps: [
        {
          title: "1. Walk iCloud Drive & cloud sync roots",
          detail: "Scans local cloud-provider directories mounted under your macOS user account.",
        },
        {
          title: "2. Exclude cloud-only placeholder files",
          detail: "Reads each file's download status so cloud-only placeholders never appear in the list.",
        },
        {
          title: "3. Rank the 50 largest files by size",
          detail: "Sorts the downloaded files over 50 KB found in the first 4,000 items of each folder by file size.",
        },
        {
          title: "4. Unsync to reclaim SSD space safely",
          detail: "Evicts the local cached payload while keeping the cloud master file untouched online.",
        },
      ],
      specs: [
        { label: "Scanner adapter", value: "CloudDriveScanner (ClarifyData)" },
        { label: "Result ranking", value: "50 largest by file size (first 4,000 items per folder)" },
        { label: "Placeholder filtering", value: "Skips files iCloud or the provider marks as not downloaded" },
        { label: "Action semantics", value: "Local cache eviction (Unsync)" },
      ],
      safetyNote:
        "Unsync removes only the downloaded local copy on this Mac — your cloud file remains safely stored online.",
      metrics: [
        { label: "Ranked results", value: "Top 50 files" },
        { label: "Cloud-only stubs", value: "Filtered out" },
        { label: "Cloud originals", value: "100% preserved" },
      ],
    },
    {
      slug: "menu-bar-companion",
      category: "apps-companion",
      tileLayout: "quick-modal",
      iconName: "activity",
      badge: "Menu Bar · Darwin & IOKit",
      title: "Menu Bar Companion",
      shortDescription:
        "Lightweight status item displaying live CPU sparklines, memory pressure, battery cycles, free SSD space, network throughput, and Top Consumers.",
      seoTitle: "Menu Bar Companion — Real-Time macOS CPU, RAM, Battery & Network",
      seoDescription:
        "Monitor real-time CPU load, memory pressure, AppleSmartBattery cycles, disk space, and network throughput from Clarify's zero-idle Menu Bar panel on macOS.",
      heroLead:
        "Lives right inside Clarify's status bar item with off-main-thread Darwin and IOKit sampling that drops to zero background work the instant the popover closes.",
      highlights: [
        {
          title: "Zero background polling when closed",
          detail:
            "Releases its sampling loop as soon as the panel closes and serializes Trash size walks so background CPU stays at 0%.",
        },
        {
          title: "6 live telemetry cards & Top Consumers",
          detail:
            "Track CPU load, RAM & swap pressure, battery health, disk capacity, and live network throughput at a glance.",
        },
      ],
      steps: [
        {
          title: "1. Open Clarify from the macOS Menu Bar",
          detail: "Captures an immediate initial sample and presents the 6-card translucent status popover.",
        },
        {
          title: "2. Sample off the main thread every 2s",
          detail: "SerialTelemetrySampler queries Darwin and IOKit metrics without blocking UI responsiveness.",
        },
        {
          title: "3. Inspect Top Consumers & Storage",
          detail: "Maintains stable row identity across refreshes and waits for Trash walks to finish before starting another.",
        },
        {
          title: "4. Close to drop background CPU to 0%",
          detail: "Releases the panel view and cancels periodic timers the moment the popover closes.",
        },
      ],
      specs: [
        { label: "CPU & memory APIs", value: "host_statistics64 · vm.swapusage · rusage" },
        { label: "Battery health APIs", value: "IOPSCopyPowerSourcesInfo · AppleSmartBattery" },
        { label: "Active refresh cadence", value: "Every 2.0 s off the main thread" },
        { label: "Closed-panel overhead", value: "0% CPU (view & timers released)" },
      ],
      safetyNote:
        "All hardware metrics are read locally from macOS APIs and never leave your Mac.",
      metrics: [
        { label: "Closed panel CPU", value: "0% polling" },
        { label: "Telemetry source", value: "Darwin · IOKit" },
        { label: "Live cards", value: "6 status tiles" },
      ],
    },
    {
      slug: "monitor-tools",
      category: "apps-companion",
      tileLayout: "quick-modal",
      iconName: "compass",
      badge: "Mac Status · Shortcuts · EN/VI",
      title: "Live Monitor, Quick Tools & System Links",
      shortDescription:
        "Mac Status 3-ring concentric gauge, Quick Tools launcher, 5 AppIntents Shortcuts, clarify:// deep links, SingleCopy guard, and English & Vietnamese UI.",
      seoTitle: "Live Monitor & Quick Tools — Mac Status, AppIntents Shortcuts & Bilingual macOS UI",
      seoDescription:
        "View Mac Status in Live Monitor, jump to Quick Tools, automate checks with 5 AppIntents Shortcuts and clarify:// links, and switch English or Vietnamese.",
      heroLead:
        "Connects daily Mac visibility, read-only Shortcuts automation, clarify:// deep links, and transparent 4-row permission status inside one cohesive native shell.",
      highlights: [
        {
          title: "5 AppIntents Shortcuts, clarify:// links & SingleCopy guard",
          detail:
            "Count installed apps, find orphan leftovers or count startup items from Shortcuts, open Checkup or the Uninstaller, and jump to any screen, Upkeep included, with clarify:// links, while SingleCopy prevents duplicate app instances.",
        },
        {
          title: "100% English & Vietnamese parity + occlusion-paused 3-ring gauge",
          detail:
            "Switch languages or toggle Finder Trash leftover watching in Settings › General, while Core Animation pauses completely whenever Clarify is occluded.",
        },
      ],
      steps: [
        {
          title: "1. Check Mac Status in Live Monitor",
          detail: "View live CPU, Memory, and Startup Disk fractions on a 3-ring concentric Core Animation gauge that drops to 0% redraw when covered.",
        },
        {
          title: "2. Launch tools via Quick Tools, clarify:// & Shortcuts",
          detail: "Run the 5 AppIntents from Shortcuts or open any screen with a clarify:// deep link.",
        },
        {
          title: "3. Manage Ignore List & 4 permission rows",
          detail: "Inspect Full Disk Access, Automation, App Management, and Background Helper off the main thread.",
        },
        {
          title: "4. Configure language & Trash Watch anytime",
          detail: "Pick Same as macOS, English, or Tiếng Việt and toggle Trash leftover prompts in Settings › General.",
        },
      ],
      specs: [
        { label: "System integrations", value: "5 AppIntents · clarify:// · SingleCopy guard" },
        { label: "Localization catalogs", value: "Localizable.xcstrings & InfoPlist.xcstrings" },
        { label: "Status gauge renderer", value: "3-ring concentric Core Animation (occlusion-paused)" },
        { label: "Permission transparency", value: "4 live rows in Settings › Permissions" },
      ],
      safetyNote:
        "AppIntents Shortcuts perform read-only checks or open target screens — they never delete files silently without interactive confirmation.",
      metrics: [
        { label: "Shortcuts support", value: "5 AppIntents" },
        { label: "Built-in languages", value: "English & VI" },
        { label: "Occluded CPU", value: "0% redraw" },
      ],
    },
  ],
  ecosystem: ECOSYSTEM_PROJECTS.en,
};
