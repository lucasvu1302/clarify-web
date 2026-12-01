import {
  BRAND_ACCENT_HEX,
  FEATURE_SLUGS,
  type FeatureBullet,
  type ProductConfig,
  type ReleaseInfo,
  type UILabels,
} from "./schema";

interface TruthRule {
  readonly pattern: RegExp;
  readonly reason: string;
}

export interface TruthfulCopyViolation {
  readonly reason: string;
  readonly excerpt: string;
}

// Claims Clarify must never make (workspace safety rules). Every pattern is matched per clause; see
// findTruthfulCopyViolations for how questions and negated clauses are treated.
const FORBIDDEN_CLARIFY_PATTERNS: readonly TruthRule[] = [
  {
    pattern:
      /\b(?:auto(?:matically)?[-\s]+|silently\s+)empt(?:y|ies|ying)\s+(?:the\s+|your\s+)?trash|\bempt(?:y|ies|ying)\s+(?:the\s+|your\s+)?trash\s+(?:automatically|silently|on\s+its\s+own|in\s+the\s+background)|tự\s+động\s+(?:làm|dọn)\s+(?:rỗng|sạch)\s+thùng\s+rác|tự\s+(?:làm|dọn)\s+(?:rỗng|sạch)\s+thùng\s+rác|(?:làm|dọn)\s+(?:rỗng|sạch)\s+thùng\s+rác\s+tự\s+động/giu,
    reason:
      "Clarify never empties the Trash; removals only move items into it (Trash-first safety)",
  },
  {
    pattern:
      /\bshred(?:s|ded|ding|der)?\b|\bsecure(?:ly)?[-\s]+(?:eras(?:e|es|ed|ing)|delet(?:e|es|ed|ing)|wip(?:e|es|ed|ing))|\bpermanent(?:ly)?\s+(?:delet|eras|wip|remov|destr)\w*|\bbeyond\s+recovery|\bunrecoverabl\w*|xo[áa]\s+vĩnh\s+viễn|xóa\s+vĩnh\s+viễn|(?:hủy|huỷ)\s+vĩnh\s+viễn|không\s+thể\s+khôi\s+phục/giu,
    reason:
      "Clarify never shreds or permanently deletes files; it only moves them to the Trash",
  },
  {
    pattern:
      /\b(?:24\/7|always[-\s]on|round[-\s]the[-\s]clock|background)\s+(?:root\s+|privileged\s+)?(?:helper\s+)?(?:daemons?|scanners?|services?|monitors?)\b|\b(?:24\/7|always[-\s]on)\s+(?:root\s+|privileged\s+)?helpers?\b|cài\s+sẵn\s+tiến\s+trình\s+nền\s+đặc\s+quyền|(?:dịch\s+vụ|tiến\s+trình|trình\s+quét)\s+(?:quét\s+)?(?:ngầm|nền)\s+(?:\S+\s+){0,3}?(?:24\/7|toàn\s+thời\s+gian|liên\s+tục)|chạy\s+ngầm\s+(?:24\/7|toàn\s+thời\s+gian|liên\s+tục)/giu,
    reason:
      "Clarify never runs an always-on background daemon; launchd starts the optional ClarifyHelper the first time Clarify needs administrator rights",
  },
  {
    pattern:
      /apps\.apple\.com|(?:download|get|install|available)\s+(?:clarify\s+)?(?:directly\s+)?(?:from|on)\s+the\s+(?:mac\s+)?app\s+store|tải\s+(?:trực\s+tiếp\s+)?từ\s+mac\s+app\s+store/giu,
    reason: "Clarify is distributed independently outside the Mac App Store",
  },
  {
    pattern:
      /\b(?:uploads?|sends?|transmits?|collects?|gathers?|shares?|reports?)\s+(?:\S+\s+){0,3}?(?:telemetry|analytics|usage\s+data|crash\s+reports?)\b|\b(?:telemetry|analytics|usage\s+data)\s+(?:is|are)\s+(?:sent|uploaded|collected|shared)|(?:gửi|thu\s+thập|chia\s+sẻ)\s+(?:\S+\s+){0,3}?(?:telemetry|dữ\s+liệu\s+(?:sử\s+dụng|phân\s+tích|telemetry)|phân\s+tích)/giu,
    reason: "Clarify never uploads or collects usage telemetry or analytics",
  },
  {
    pattern:
      /(?:real[-\s]?time|24\/7)\s+(?:background\s+)?(?:malware|antivirus)\s+(?:monitor|protection|shield|scanner)|bảo\s+vệ\s+chống\s+mã\s+độc\s+thời\s+gian\s+thực\s+24\/7/giu,
    reason:
      "Clarify performs on-demand persistence and security scans without a 24/7 background antivirus daemon",
  },
  {
    pattern:
      /\b100\s*%\s*local(?:ly)?\b|\b(?:zero|no)\s+data\s+(?:ever\s+)?leaves\b|\bnothing\s+(?:ever\s+)?leaves\s+your\s+mac|100\s*%\s*cục\s+bộ/giu,
    reason:
      "Clarify checks app updates over the network (Mac App Store lookup and each app's update feed), so it never claims to run 100% locally",
  },
  {
    pattern:
      /\b(?:auto(?:matically)?|silently)\s+(?:remov|clean|delet|sweep|trash)\w*\s+(?:\S+\s+){0,2}?leftovers?\b|\b(?:remov|clean|delet|sweep)\w*\s+(?:\S+\s+){0,2}?leftovers?\s+(?:automatically|silently|in\s+the\s+background)|(?:dọn|xo[áa]|xóa|gỡ)\s+(?:sạch\s+)?(?:phần\s+dư|tệp\s+dư|tệp\s+sót\s+lại)\s+tự\s+động|tự\s+động\s+(?:dọn|xo[áa]|xóa|gỡ)\s+(?:sạch\s+)?(?:phần\s+dư|tệp\s+dư|tệp\s+sót\s+lại)/giu,
    reason:
      "Clarify never removes app leftovers on its own; it moves only the leftovers you tick",
  },
  {
    pattern:
      /\b(?:scan(?:s|ning)?|check(?:s|ing)?|detect(?:s|ing)?|find(?:s|ing)?|audit(?:s|ing)?)\s+(?:\S+\s+){0,4}?(?:for\s+)?vulnerabilit(?:y|ies)\b|\bvulnerabilit(?:y|ies)\s+(?:scan(?:s|ner|ning)?|check(?:s|er)?|detection|audit)|(?:quét|kiểm\s+tra|phát\s+hiện|tìm)\s+(?:\S+\s+){0,3}?lỗ\s+hổng|lỗ\s+hổng\s+bảo\s+mật/giu,
    reason:
      "Clarify does not scan for vulnerabilities; Protection checks launch items, signatures and browser data",
  },
];

// A sentence ends at . ! or ? followed by whitespace or the end of the text, or at a line break; inside it a clause
// ends at ; : or , followed by whitespace. Dots inside numbers and domain names ("4.000", "apps.apple.com")
// therefore never split anything.
const SENTENCE_BOUNDARY = /(?<=[.!?])(?=\s|$)|\n+/u;
const CLAUSE_BOUNDARY = /(?<=[;:,])(?=\s|$)/u;
const NEGATION_WINDOW = 8;
// "không" starts these Vietnamese nouns (space, wireless, air, sky, airspace, air force, air traffic) without
// negating anything.
const KHONG_NOUN_TAILS: ReadonlySet<string> = new Set([
  "gian",
  "dây",
  "khí",
  "trung",
  "phận",
  "quân",
  "lưu",
]);
const NEGATION_WORDS: ReadonlySet<string> = new Set([
  "never",
  "not",
  "no",
  "without",
  "nor",
  "cannot",
  "không",
  "chưa",
  "chẳng",
  "chả",
  "đừng",
]);

function normalizeWord(word: string | undefined): string {
  return (word ?? "").toLowerCase().replace(/^[^\p{L}']+|[^\p{L}']+$/gu, "");
}

function isNegationAt(words: readonly string[], index: number): boolean {
  const word = normalizeWord(words[index]);
  if (word === "không" && KHONG_NOUN_TAILS.has(normalizeWord(words[index + 1]))) {
    return false;
  }
  return NEGATION_WORDS.has(word) || word.endsWith("n't");
}

const INLINE_TAG =
  /<\/?(?:a|abbr|b|bdi|bdo|cite|code|data|dfn|em|i|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr)\b[^>]*>/gi;

/**
 * The visible text of a built HTML page for findTruthfulCopyViolations: scripts and styles dropped, inline tags
 * (em, strong, a, span, ...) removed so a sentence reads as one run of text, every other tag turned into a line
 * break so element boundaries end a sentence, and the common entities decoded.
 */
export function extractPageText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "\n")
    .replace(/<style[\s\S]*?<\/style>/gi, "\n")
    .replace(INLINE_TAG, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Finds forbidden claims in free text (data strings or the text of a built page).
 * A match is ignored when its clause is a question, or when a negation word ("never", "not", "không", ...)
 * stands within the eight words right before it in the same clause. So "Clarify never empties the Trash
 * automatically" passes while "No setup needed, Clarify empties the Trash automatically" fails.
 */
export function findTruthfulCopyViolations(
  text: string,
): TruthfulCopyViolation[] {
  const violations: TruthfulCopyViolation[] = [];
  for (const rawSentence of text.split(SENTENCE_BOUNDARY)) {
    const sentence = rawSentence.trim();
    if (!sentence || sentence.endsWith("?")) {
      continue;
    }
    for (const rawClause of sentence.split(CLAUSE_BOUNDARY)) {
      const clause = rawClause.trim();
      for (const rule of FORBIDDEN_CLARIFY_PATTERNS) {
        for (const match of clause.matchAll(rule.pattern)) {
          const before = clause.slice(0, match.index).split(/\s+/u).filter(Boolean);
          const words = [...before, ...match[0].split(/\s+/u)];
          let negated = false;
          for (let index = Math.max(0, before.length - NEGATION_WINDOW); index < before.length; index += 1) {
            negated ||= isNegationAt(words, index);
          }
          if (!negated) {
            violations.push({ reason: rule.reason, excerpt: clause });
          }
        }
      }
    }
  }
  return violations;
}

function assertNonEmpty(value: string | undefined, context: string): void {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Empty string in ${context}`);
  }
}

function assertSeoDescRange(value: string, context: string): void {
  if (value.length < 50 || value.length > 160) {
    throw new Error(`SEO description out of [50, 160] range for ${context}`);
  }
}

function assertBulletParity(
  viBullets: readonly FeatureBullet[],
  enBullets: readonly FeatureBullet[],
  context: string,
): void {
  if (viBullets.length !== enBullets.length) {
    throw new Error(
      `Count mismatch for ${context}: vi has ${viBullets.length}, en has ${enBullets.length}`,
    );
  }
  for (const [loc, bullets] of [
    ["vi", viBullets],
    ["en", enBullets],
  ] as const) {
    bullets.forEach((bullet, index) => {
      assertNonEmpty(bullet.title, `${loc}.${context}[${index}].title`);
      assertNonEmpty(bullet.detail, `${loc}.${context}[${index}].detail`);
    });
  }
}

function assertLabelsParity(vi: UILabels, en: UILabels): void {
  for (const key of Object.keys(en) as (keyof UILabels)[]) {
    const enValue: unknown = en[key];
    const viValue: unknown = vi[key];
    if (typeof enValue === "string") {
      assertNonEmpty(enValue, `en.labels.${key}`);
      assertNonEmpty(viValue as string, `vi.labels.${key}`);
    } else if (Array.isArray(enValue)) {
      assertBulletParity(
        viValue as readonly FeatureBullet[],
        enValue as readonly FeatureBullet[],
        `labels.${key}`,
      );
    } else {
      const enRecord = enValue as Readonly<Record<string, string>>;
      const viRecord = viValue as Readonly<Record<string, string>>;
      for (const subKey of Object.keys(enRecord)) {
        assertNonEmpty(enRecord[subKey], `en.labels.${key}.${subKey}`);
        assertNonEmpty(viRecord[subKey], `vi.labels.${key}.${subKey}`);
      }
    }
  }
}

const COMING_SOON_COPY = /coming soon|is planned|sắp ra mắt|dự kiến/i;

function assertRelease(release: ReleaseInfo, locale: string, labels: UILabels): void {
  if (release.status !== "available") {
    return;
  }
  for (const [field, value] of [
    ["downloadUrl", release.downloadUrl],
    ["githubUrl", release.githubUrl],
  ] as const) {
    if (!value.trim()) {
      throw new Error(`Empty ${field} in ${locale}.release`);
    }
    if (!value.startsWith("https://")) {
      throw new Error(`${locale}.release.${field} must start with https://`);
    }
  }
  // Copy written for the coming-soon state must change when the download goes live.
  for (const key of Object.keys(labels) as (keyof UILabels)[]) {
    const value: unknown = labels[key];
    if (key !== "comingSoonLabel" && typeof value === "string" && COMING_SOON_COPY.test(value)) {
      throw new Error(`${locale}.labels.${key} still has coming-soon copy while the release is available`);
    }
  }
}

export function validateBilingualConfigs(
  vi: ProductConfig,
  en: ProductConfig,
): void {
  assertRelease(vi.release, "vi", vi.labels);
  assertRelease(en.release, "en", en.labels);
  if (JSON.stringify(vi.release) !== JSON.stringify(en.release)) {
    throw new Error("vi and en must share the same release state and URLs");
  }

  if (vi.features.length !== FEATURE_SLUGS.length) {
    throw new Error(
      `Expected vi to have ${FEATURE_SLUGS.length} features, got ${vi.features.length}`,
    );
  }
  if (en.features.length !== FEATURE_SLUGS.length) {
    throw new Error(
      `Expected en to have ${FEATURE_SLUGS.length} features, got ${en.features.length}`,
    );
  }

  for (let index = 0; index < FEATURE_SLUGS.length; index += 1) {
    const expectedSlug = FEATURE_SLUGS[index]!;
    const viItem = vi.features[index]!;
    const enItem = en.features[index]!;

    if (viItem.slug !== expectedSlug || enItem.slug !== expectedSlug) {
      throw new Error(
        `Feature slug mismatch at index ${index}: expected ${expectedSlug}`,
      );
    }
    if (viItem.category !== enItem.category) {
      throw new Error(`Category mismatch for slug "${expectedSlug}"`);
    }
    if (viItem.tileLayout !== enItem.tileLayout) {
      throw new Error(`Tile layout mismatch for slug "${expectedSlug}"`);
    }
    if (
      viItem.highlights.length !== enItem.highlights.length ||
      viItem.metrics.length !== enItem.metrics.length
    ) {
      throw new Error(`Highlights or metrics count mismatch for "${expectedSlug}"`);
    }
    assertBulletParity(
      viItem.highlights,
      enItem.highlights,
      `${expectedSlug}.highlights`,
    );

    for (const [loc, item] of [
      ["vi", viItem],
      ["en", enItem],
    ] as const) {
      assertNonEmpty(item.title, `${loc}.${expectedSlug}.title`);
      assertNonEmpty(item.badge, `${loc}.${expectedSlug}.badge`);
      assertNonEmpty(item.seoTitle, `${loc}.${expectedSlug}.seoTitle`);
      assertNonEmpty(item.heroLead, `${loc}.${expectedSlug}.heroLead`);
      assertNonEmpty(item.safetyNote, `${loc}.${expectedSlug}.safetyNote`);
      assertNonEmpty(item.shortDescription, `${loc}.${expectedSlug}.shortDescription`);
      assertSeoDescRange(item.seoDescription, `${loc}.${expectedSlug}`);
      if (item.steps.length !== 4) {
        throw new Error(`Expected 4 steps for ${loc}.${expectedSlug}`);
      }
      for (const step of item.steps) {
        assertNonEmpty(step.title, `${loc}.${expectedSlug}.step.title`);
        assertNonEmpty(step.detail, `${loc}.${expectedSlug}.step.detail`);
      }
      if (item.specs.length !== 4) {
        throw new Error(`Expected 4 specs for ${loc}.${expectedSlug}`);
      }
      for (const spec of item.specs) {
        assertNonEmpty(spec.label, `${loc}.${expectedSlug}.spec.label`);
        assertNonEmpty(spec.value, `${loc}.${expectedSlug}.spec.value`);
      }
      for (const metric of item.metrics) {
        assertNonEmpty(metric.label, `${loc}.${expectedSlug}.metric.label`);
        assertNonEmpty(metric.value, `${loc}.${expectedSlug}.metric.value`);
      }
    }
  }

  assertLabelsParity(vi.labels, en.labels);

  for (const cfg of [vi, en]) {
    assertNonEmpty(cfg.seoTitle, `${cfg.locale}.seoTitle`);
    assertSeoDescRange(cfg.seoDescription, `${cfg.locale}.seoDescription`);
    assertSeoDescRange(
      cfg.labels.featuresSeoDescription,
      `${cfg.locale}.featuresSeoDescription`,
    );
    if (cfg.safetyMatrix.length !== 4) {
      throw new Error(`Expected 4 safetyMatrix rows in ${cfg.locale}`);
    }
    for (const row of cfg.safetyMatrix) {
      assertNonEmpty(row.surface, `${cfg.locale}.safetyMatrix.surface`);
      assertNonEmpty(row.behavior, `${cfg.locale}.safetyMatrix.behavior`);
      assertNonEmpty(row.guarantee, `${cfg.locale}.safetyMatrix.guarantee`);
    }
    if (cfg.faqs.length !== 6) {
      throw new Error(`Expected 6 faqs in ${cfg.locale}`);
    }
    for (const faq of cfg.faqs) {
      assertNonEmpty(faq.question, `${cfg.locale}.faqs.question`);
      assertNonEmpty(faq.answer, `${cfg.locale}.faqs.answer`);
    }
    for (const eco of cfg.ecosystem) {
      if (eco.accentHex !== BRAND_ACCENT_HEX) {
        throw new Error(
          `Expected accentHex ${BRAND_ACCENT_HEX} for ${cfg.locale}.ecosystem.${eco.id}`,
        );
      }
    }
  }

  if (vi.ecosystem.length < 3 || en.ecosystem.length < 3) {
    throw new Error("Expected at least 3 ecosystem projects in both vi and en");
  }

  const viEcoIds = vi.ecosystem.map((p) => p.id).join(",");
  const enEcoIds = en.ecosystem.map((p) => p.id).join(",");
  if (viEcoIds !== enEcoIds) {
    throw new Error(`Ecosystem project id mismatch: ${viEcoIds} vs ${enEcoIds}`);
  }
}

function collectStrings(node: unknown, out: string[]): void {
  if (typeof node === "string") {
    out.push(node);
  } else if (Array.isArray(node)) {
    for (const item of node) {
      collectStrings(item, out);
    }
  } else if (node && typeof node === "object") {
    for (const val of Object.values(node)) {
      collectStrings(val, out);
    }
  }
}

export function assertClarifyTruthfulCopy(
  configs: readonly ProductConfig[],
): void {
  for (const config of configs) {
    const blobs: string[] = [];
    collectStrings(config, blobs);
    const [violation] = findTruthfulCopyViolations(blobs.join("\n"));
    if (violation) {
      throw new Error(
        `Truthful copy violation in locale "${config.locale}": ${violation.reason} (in "${violation.excerpt}")`,
      );
    }
  }
}
