"use strict";
exports.id = 785;
exports.ids = [785];
exports.modules = {

/***/ 72785:
/***/ ((__unused_webpack___webpack_module__, __unused_webpack___webpack_exports__, __webpack_require__) => {


// EXTERNAL MODULE: external "node:fs/promises"
var promises_ = __webpack_require__(51455);
// EXTERNAL MODULE: external "node:path"
var external_node_path_ = __webpack_require__(76760);
// EXTERNAL MODULE: ../../node_modules/.pnpm/@actions+artifact@6.3.1_supports-color@7.2.0/node_modules/@actions/artifact/lib/artifact.js + 328 modules
var lib_artifact = __webpack_require__(37615);
// EXTERNAL MODULE: ../../node_modules/.pnpm/@actions+core@3.0.1/node_modules/@actions/core/lib/core.js + 11 modules
var core = __webpack_require__(34785);
// EXTERNAL MODULE: ../../node_modules/.pnpm/@axe-core+playwright@4.13.0_playwright-core@1.58.0/node_modules/@axe-core/playwright/dist/index.mjs
var dist = __webpack_require__(87922);
// EXTERNAL MODULE: ../../node_modules/.pnpm/playwright@1.58.0/node_modules/playwright/index.mjs + 1 modules
var playwright = __webpack_require__(914);
;// CONCATENATED MODULE: ../core/dist/constants.js
const constants_SCHEMA_VERSION = "1.0.0";
const constants_NON_CONFORMANCE_DISCLAIMER = "Automated and agent-assisted testing identifies a subset of accessibility barriers. This result is not a declaration of WCAG conformance.";
const DEFAULT_WCAG_TAGS = [
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
    "wcag22aa"
];
const constants_DEFAULT_VIEWPORT = { width: 1280, height: 720 };
const constants_DEFAULT_TIMEOUT_MS = 30_000;
const MAX_HTML_EVIDENCE_LENGTH = 800;
const constants_MAX_REDIRECTS = 10;
const constants_MAX_HTML_INPUT_BYTES = 1_000_000;
const MAX_LIVE_DOCUMENT_BYTES = 10_000_000;
//# sourceMappingURL=constants.js.map
;// CONCATENATED MODULE: ../core/dist/concurrency.js
const MAX_ACTIVE_BROWSERS = 2;
let activeBrowsers = 0;
const waiters = [];
async function concurrency_withBrowserSlot(operation) {
    if (activeBrowsers >= MAX_ACTIVE_BROWSERS) {
        await new Promise((resolve) => waiters.push(resolve));
    }
    activeBrowsers += 1;
    try {
        return await operation();
    }
    finally {
        activeBrowsers -= 1;
        waiters.shift()?.();
    }
}
//# sourceMappingURL=concurrency.js.map
// EXTERNAL MODULE: external "axe-core"
var external_axe_core_ = __webpack_require__(67411);
// EXTERNAL MODULE: external "node:crypto"
var external_node_crypto_ = __webpack_require__(77598);
;// CONCATENATED MODULE: ../core/dist/fingerprint.js

const VOLATILE_QUERY_KEYS = new Set([
    "_",
    "cache",
    "cacheBust",
    "cb",
    "timestamp"
]);
const GENERATED_ID = /^(?:[a-f0-9]{8,}|[0-9]{3,}|[a-z_-]*(?:react|radix|headless|mui|chakra)[a-z_-]*[0-9:_-]+|[0-9a-f]{8}-[0-9a-f-]{27,})$/i;
function fingerprint_normalizeRoute(value) {
    try {
        const url = new URL(value, "http://a11y-agent.invalid");
        const entries = [...url.searchParams.entries()]
            .filter(([key]) => !key.toLowerCase().startsWith("utm_") && !VOLATILE_QUERY_KEYS.has(key))
            .sort(([aKey, aValue], [bKey, bValue]) => aKey.localeCompare(bKey) || aValue.localeCompare(bValue));
        const query = new URLSearchParams(entries).toString();
        const path = url.pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "") || "/";
        return query ? `${path}?${query}` : path;
    }
    catch {
        return value.trim() || "/";
    }
}
function normalizeTargetPath(target) {
    return target
        .trim()
        .replace(/\s+/g, " ")
        .replace(/#([A-Za-z0-9_:.-]+)/g, (match, id) => GENERATED_ID.test(id) ? "[id]" : match)
        .replace(/\[id=(?:"([^"]+)"|'([^']+)')\]/g, (match, doubleQuoted, singleQuoted) => {
        const id = doubleQuoted ?? singleQuoted ?? "";
        return GENERATED_ID.test(id) ? "[id]" : match;
    });
}
function createFindingFingerprint(input) {
    const material = [
        fingerprint_normalizeRoute(input.route),
        input.stateLabel.trim().toLowerCase(),
        input.ruleId.trim().toLowerCase(),
        normalizeTargetPath(input.target)
    ].join("\0");
    return (0,external_node_crypto_.createHash)("sha256").update(material).digest("hex").slice(0, 32);
}
//# sourceMappingURL=fingerprint.js.map
// EXTERNAL MODULE: ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/schemas.js + 17 modules
var schemas = __webpack_require__(53221);
;// CONCATENATED MODULE: ../core/dist/schema.js


const viewportSchema = schemas/* object */.Ikc({
    width: schemas/* number */.aig().int().min(200).max(7680),
    height: schemas/* number */.aig().int().min(200).max(4320)
})
    .strict();
const impactSchema = schemas/* enum */.k5n([
    "minor",
    "moderate",
    "serious",
    "critical",
    "unknown"
]);
const lifecycleSchema = schemas/* enum */.k5n([
    "new",
    "unchanged",
    "resolved",
    "remaining",
    "unverified"
]);
const detectionSchema = schemas/* enum */.k5n([
    "automated",
    "heuristic",
    "manual-review"
]);
const findingSchema = schemas/* object */.Ikc({
    fingerprint: schemas/* string */.YjP().regex(/^[a-f0-9]{32}$/),
    ruleId: schemas/* string */.YjP().min(1),
    ruleSource: schemas/* string */.YjP().min(1),
    impact: impactSchema,
    wcagMappings: schemas/* array */.YOg(schemas/* object */.Ikc({ id: schemas/* string */.YjP().min(1), source: schemas/* string */.YjP().min(1) }).strict()),
    ruleTags: schemas/* array */.YOg(schemas/* string */.YjP()),
    description: schemas/* string */.YjP(),
    target: schemas/* string */.YjP().min(1),
    normalizedTarget: schemas/* string */.YjP().min(1),
    htmlEvidence: schemas/* string */.YjP(),
    failureSummary: schemas/* string */.YjP(),
    helpUrl: schemas/* string */.YjP().url(),
    pageLabel: schemas/* string */.YjP().min(1),
    detectedBy: detectionSchema,
    lifecycle: lifecycleSchema
})
    .strict();
const manualReviewSchema = schemas/* object */.Ikc({
    id: schemas/* string */.YjP().min(1),
    description: schemas/* string */.YjP().min(1),
    reason: schemas/* string */.YjP().min(1),
    status: schemas/* enum */.k5n(["required", "completed", "not-applicable"])
})
    .strict();
const executionErrorSchema = schemas/* object */.Ikc({
    stage: schemas/* enum */.k5n([
        "security",
        "navigation",
        "state",
        "scan",
        "journey",
        "report"
    ]),
    message: schemas/* string */.YjP().min(1),
    recoverable: schemas/* boolean */.zMY()
})
    .strict();
const auditReportSchema = schemas/* object */.Ikc({
    schemaVersion: schemas/* literal */.euz(constants_SCHEMA_VERSION),
    reportType: schemas/* literal */.euz("audit"),
    runId: schemas/* string */.YjP().uuid(),
    timestamp: schemas/* string */.YjP().datetime(),
    requestedUrl: schemas/* string */.YjP().min(1),
    finalUrl: schemas/* string */.YjP().min(1),
    route: schemas/* string */.YjP().min(1),
    stateLabel: schemas/* string */.YjP().min(1),
    pageTitle: schemas/* string */.YjP(),
    viewport: viewportSchema,
    browser: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    engine: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    configuredWcagTags: schemas/* array */.YOg(schemas/* string */.YjP()),
    selectors: schemas/* object */.Ikc({ include: schemas/* array */.YOg(schemas/* string */.YjP()), exclude: schemas/* array */.YOg(schemas/* string */.YjP()) })
        .strict(),
    authenticationMode: schemas/* enum */.k5n([
        "none",
        "headers",
        "storage-state",
        "headers-and-storage-state"
    ]),
    findings: schemas/* array */.YOg(findingSchema),
    manualReview: schemas/* array */.YOg(manualReviewSchema),
    executionErrors: schemas/* array */.YOg(executionErrorSchema),
    partialResultReasons: schemas/* array */.YOg(schemas/* string */.YjP()),
    complete: schemas/* boolean */.zMY(),
    disclaimer: schemas/* literal */.euz(constants_NON_CONFORMANCE_DISCLAIMER)
})
    .strict();
const changedFindingSchema = schemas/* object */.Ikc({
    before: findingSchema,
    after: findingSchema,
    reason: schemas/* string */.YjP().min(1)
})
    .strict();
const comparisonReportSchema = schemas/* object */.Ikc({
    schemaVersion: schemas/* literal */.euz(constants_SCHEMA_VERSION),
    reportType: schemas/* literal */.euz("comparison"),
    runId: schemas/* string */.YjP().uuid(),
    timestamp: schemas/* string */.YjP().datetime(),
    requestedUrl: schemas/* string */.YjP().min(1),
    finalUrl: schemas/* string */.YjP().min(1),
    route: schemas/* string */.YjP().min(1),
    stateLabel: schemas/* string */.YjP().min(1),
    pageTitle: schemas/* string */.YjP(),
    viewport: viewportSchema,
    browser: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    engine: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    configuredWcagTags: schemas/* array */.YOg(schemas/* string */.YjP()),
    selectors: schemas/* object */.Ikc({ include: schemas/* array */.YOg(schemas/* string */.YjP()), exclude: schemas/* array */.YOg(schemas/* string */.YjP()) })
        .strict(),
    authenticationMode: schemas/* enum */.k5n([
        "none",
        "headers",
        "storage-state",
        "headers-and-storage-state"
    ]),
    findings: schemas/* array */.YOg(findingSchema),
    manualReview: schemas/* array */.YOg(manualReviewSchema),
    executionErrors: schemas/* array */.YOg(executionErrorSchema),
    partialResultReasons: schemas/* array */.YOg(schemas/* string */.YjP()),
    complete: schemas/* boolean */.zMY(),
    beforeRunId: schemas/* string */.YjP().uuid(),
    afterRunId: schemas/* string */.YjP().uuid(),
    new: schemas/* array */.YOg(findingSchema),
    resolved: schemas/* array */.YOg(findingSchema),
    unchanged: schemas/* array */.YOg(findingSchema),
    changedOrUncertain: schemas/* array */.YOg(changedFindingSchema),
    counts: schemas/* object */.Ikc({
        new: schemas/* number */.aig().int(),
        resolved: schemas/* number */.aig().int(),
        unchanged: schemas/* number */.aig().int(),
        changedOrUncertain: schemas/* number */.aig().int()
    })
        .strict(),
    disclaimer: schemas/* literal */.euz(constants_NON_CONFORMANCE_DISCLAIMER)
})
    .strict();
const schema_verificationReportSchema = schemas/* object */.Ikc({
    schemaVersion: schemas/* literal */.euz(constants_SCHEMA_VERSION),
    reportType: schemas/* literal */.euz("verification"),
    runId: schemas/* string */.YjP().uuid(),
    timestamp: schemas/* string */.YjP().datetime(),
    requestedUrl: schemas/* string */.YjP().min(1),
    finalUrl: schemas/* string */.YjP().min(1),
    route: schemas/* string */.YjP().min(1),
    stateLabel: schemas/* string */.YjP().min(1),
    pageTitle: schemas/* string */.YjP(),
    viewport: viewportSchema,
    browser: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    engine: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    configuredWcagTags: schemas/* array */.YOg(schemas/* string */.YjP()),
    selectors: schemas/* object */.Ikc({ include: schemas/* array */.YOg(schemas/* string */.YjP()), exclude: schemas/* array */.YOg(schemas/* string */.YjP()) })
        .strict(),
    authenticationMode: schemas/* enum */.k5n([
        "none",
        "headers",
        "storage-state",
        "headers-and-storage-state"
    ]),
    findings: schemas/* array */.YOg(findingSchema),
    manualReview: schemas/* array */.YOg(manualReviewSchema),
    executionErrors: schemas/* array */.YOg(executionErrorSchema),
    partialResultReasons: schemas/* array */.YOg(schemas/* string */.YjP()),
    complete: schemas/* boolean */.zMY(),
    status: schemas/* enum */.k5n(["verified", "unverified"]),
    stateReproduced: schemas/* boolean */.zMY(),
    originalFingerprints: schemas/* array */.YOg(schemas/* string */.YjP()),
    absentFingerprints: schemas/* array */.YOg(schemas/* string */.YjP()),
    remainingFingerprints: schemas/* array */.YOg(schemas/* string */.YjP()),
    newSeriousOrCritical: schemas/* array */.YOg(findingSchema),
    evidence: schemas/* object */.Ikc({
        baselineRunId: schemas/* string */.YjP().uuid(),
        afterRunId: schemas/* string */.YjP().uuid().optional(),
        route: schemas/* string */.YjP(),
        stateLabel: schemas/* string */.YjP()
    })
        .strict(),
    reasons: schemas/* array */.YOg(schemas/* string */.YjP()),
    comparison: comparisonReportSchema.optional(),
    after: auditReportSchema.optional(),
    disclaimer: schemas/* literal */.euz(constants_NON_CONFORMANCE_DISCLAIMER)
})
    .strict();
const targetSchema = schemas/* union */.KCZ([
    schemas/* object */.Ikc({ selector: schemas/* string */.YjP().min(1) }).strict(),
    schemas/* object */.Ikc({ role: schemas/* string */.YjP().min(1), name: schemas/* string */.YjP().min(1).optional() })
        .strict()
]);
const keySchema = schemas/* enum */.k5n([
    "Tab",
    "Shift+Tab",
    "Enter",
    "Space",
    "Escape",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight"
]);
const journeyActionSchema = schemas/* discriminatedUnion */.gMt("type", [
    schemas/* object */.Ikc({ type: schemas/* literal */.euz("navigate"), url: schemas/* string */.YjP().url() }).strict(),
    schemas/* object */.Ikc({ type: schemas/* literal */.euz("click"), target: targetSchema }).strict(),
    schemas/* object */.Ikc({ type: schemas/* literal */.euz("press"), key: keySchema }).strict(),
    schemas/* object */.Ikc({
        type: schemas/* literal */.euz("fill"),
        target: targetSchema,
        value: schemas/* string */.YjP().max(10_000)
    })
        .strict(),
    schemas/* object */.Ikc({
        type: schemas/* literal */.euz("waitFor"),
        selector: schemas/* string */.YjP().min(1),
        timeoutMs: schemas/* number */.aig().int().min(1).max(30_000).optional()
    })
        .strict(),
    schemas/* object */.Ikc({ type: schemas/* literal */.euz("assertFocus"), target: targetSchema }).strict(),
    schemas/* object */.Ikc({
        type: schemas/* literal */.euz("assertAccessibleName"),
        target: targetSchema,
        name: schemas/* string */.YjP()
    })
        .strict(),
    schemas/* object */.Ikc({
        type: schemas/* literal */.euz("assertVisible"),
        target: targetSchema,
        visible: schemas/* boolean */.zMY().default(true)
    })
        .strict(),
    schemas/* object */.Ikc({
        type: schemas/* literal */.euz("assertFocusWithin"),
        selector: schemas/* string */.YjP().min(1)
    })
        .strict(),
    schemas/* object */.Ikc({ type: schemas/* literal */.euz("assertFocusReturned"), target: targetSchema })
        .strict()
]);
const schema_keyboardJourneySchema = schemas/* object */.Ikc({
    schemaVersion: schemas/* literal */.euz("1.0.0"),
    name: schemas/* string */.YjP().min(1).max(120),
    stateLabel: schemas/* string */.YjP().min(1).default("default"),
    actions: schemas/* array */.YOg(journeyActionSchema).min(1).max(200)
})
    .strict();
const journeyStepResultSchema = schemas/* object */.Ikc({
    index: schemas/* number */.aig().int().nonnegative(),
    action: journeyActionSchema,
    status: schemas/* enum */.k5n(["passed", "failed", "skipped"]),
    focusedElement: schemas/* string */.YjP(),
    accessibleName: schemas/* string */.YjP(),
    failureReason: schemas/* string */.YjP().optional(),
    durationMs: schemas/* number */.aig().nonnegative()
})
    .strict();
const schema_journeyReportSchema = schemas/* object */.Ikc({
    schemaVersion: schemas/* literal */.euz(constants_SCHEMA_VERSION),
    reportType: schemas/* literal */.euz("keyboard-journey"),
    runId: schemas/* string */.YjP().uuid(),
    timestamp: schemas/* string */.YjP().datetime(),
    journeyName: schemas/* string */.YjP(),
    requestedUrl: schemas/* string */.YjP(),
    finalUrl: schemas/* string */.YjP(),
    route: schemas/* string */.YjP(),
    stateLabel: schemas/* string */.YjP(),
    pageTitle: schemas/* string */.YjP(),
    viewport: viewportSchema,
    browser: schemas/* object */.Ikc({ name: schemas/* string */.YjP(), version: schemas/* string */.YjP() }).strict(),
    engine: schemas/* object */.Ikc({ name: schemas/* string */.YjP().min(1), version: schemas/* string */.YjP().min(1) })
        .strict(),
    configuredWcagTags: schemas/* array */.YOg(schemas/* string */.YjP()),
    selectors: schemas/* object */.Ikc({ include: schemas/* array */.YOg(schemas/* string */.YjP()), exclude: schemas/* array */.YOg(schemas/* string */.YjP()) })
        .strict(),
    authenticationMode: schemas/* enum */.k5n([
        "none",
        "headers",
        "storage-state",
        "headers-and-storage-state"
    ]),
    findings: schemas/* array */.YOg(findingSchema),
    steps: schemas/* array */.YOg(journeyStepResultSchema),
    passed: schemas/* boolean */.zMY(),
    executionErrors: schemas/* array */.YOg(executionErrorSchema),
    partialResultReasons: schemas/* array */.YOg(schemas/* string */.YjP()),
    complete: schemas/* boolean */.zMY(),
    manualReview: schemas/* array */.YOg(manualReviewSchema),
    disclaimer: schemas/* literal */.euz(constants_NON_CONFORMANCE_DISCLAIMER)
})
    .strict();
//# sourceMappingURL=schema.js.map
// EXTERNAL MODULE: external "node:dns/promises"
var external_node_dns_promises_ = __webpack_require__(71553);
// EXTERNAL MODULE: ../../node_modules/.pnpm/ipaddr.js@2.5.0/node_modules/ipaddr.js/lib/ipaddr.js
var ipaddr = __webpack_require__(31633);
;// CONCATENATED MODULE: ../core/dist/security.js



const METADATA_HOSTS = new Set([
    "169.254.169.254",
    "100.100.100.200",
    "metadata.google.internal",
    "metadata.azure.internal"
]);
const BLOCKED_RANGES = new Set([
    "unspecified",
    "broadcast",
    "multicast",
    "linkLocal",
    "loopback",
    "private",
    "reserved",
    "carrierGradeNat",
    "uniqueLocal"
]);
class UnsafeUrlError extends Error {
    name = "UnsafeUrlError";
}
function addressIsPrivate(address) {
    const parsed = ipaddr.parse(address);
    const ipv6 = parsed.kind() === "ipv6" ? parsed : undefined;
    const normalized = ipv6?.isIPv4MappedAddress()
        ? ipv6.toIPv4Address()
        : parsed;
    return BLOCKED_RANGES.has(normalized.range());
}
async function security_assertSafeUrl(rawUrl, allowPrivateNetwork = false) {
    let url;
    try {
        url = new URL(rawUrl);
    }
    catch {
        throw new UnsafeUrlError("URL is not valid.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new UnsafeUrlError(`URL scheme ${url.protocol || "(missing)"} is not allowed.`);
    }
    if (url.username || url.password) {
        throw new UnsafeUrlError("Credentials in URLs are not allowed.");
    }
    const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
    if (METADATA_HOSTS.has(hostname)) {
        throw new UnsafeUrlError("Cloud metadata endpoints are always blocked.");
    }
    let addresses;
    try {
        addresses = ipaddr.isValid(hostname)
            ? [hostname]
            : (await (0,external_node_dns_promises_.lookup)(hostname, { all: true, verbatim: true })).map((result) => result.address);
    }
    catch {
        throw new UnsafeUrlError("Host could not be resolved safely.");
    }
    if (!allowPrivateNetwork && addresses.some(addressIsPrivate)) {
        throw new UnsafeUrlError("Private, loopback, link-local, and reserved network destinations are blocked.");
    }
    if (addresses.some((address) => METADATA_HOSTS.has(address))) {
        throw new UnsafeUrlError("Cloud metadata endpoints are always blocked.");
    }
    return url;
}
const AUTH_PATTERN = /\b(authorization|proxy-authorization)\b\s*[:=]\s*(?:(?:Bearer|Basic)\s+)?[^\s,;]+/gi;
const SECRET_PATTERN = /\b(cookie|set-cookie|x-api-key)\b\s*[:=]\s*[^\s,;]+/gi;
const BEARER_PATTERN = /\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+\/-]+=*/gi;
const SECRET_QUERY_PATTERN = /([?&](?:(?:x-amz-|x-goog-)?(?:access[_-]?token|api[_-]?key|key|token|secret|signature|sig|credential|password|passwd|session|jwt|code))=)[^&#\s"'<>]+/gi;
const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const KNOWN_TOKEN_PATTERN = /\b(?:github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g;
const SENSITIVE_HTML_ATTRIBUTE_PATTERN = /\s(value|nonce|data-[\w:.-]+)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
function security_redactSecrets(value, sensitiveValues = []) {
    const patternRedacted = value
        .replace(AUTH_PATTERN, "$1: [REDACTED]")
        .replace(SECRET_PATTERN, "$1: [REDACTED]")
        .replace(BEARER_PATTERN, "Bearer [REDACTED]")
        .replace(SECRET_QUERY_PATTERN, "$1[REDACTED]")
        .replace(JWT_PATTERN, "[REDACTED TOKEN]")
        .replace(KNOWN_TOKEN_PATTERN, "[REDACTED TOKEN]");
    return [...new Set(sensitiveValues)]
        .filter(Boolean)
        .sort((left, right) => right.length - left.length)
        .reduce((redacted, sensitive) => redacted.split(sensitive).join("[REDACTED]"), patternRedacted);
}
function redactHtmlEvidence(value, sensitiveValues = []) {
    return security_redactSecrets(value.replace(SENSITIVE_HTML_ATTRIBUTE_PATTERN, ' $1="[REDACTED]"'), sensitiveValues);
}
function valuesFromStorageState(state) {
    if (!state || typeof state !== "object")
        return [];
    const candidate = state;
    return [
        ...(candidate.cookies ?? []).map((cookie) => cookie.value),
        ...(candidate.origins ?? []).flatMap((origin) => (origin.localStorage ?? []).map((entry) => entry.value))
    ].filter((value) => typeof value === "string");
}
async function security_authenticationSensitiveValues(headers, storageState) {
    const headerValues = Object.values(headers ?? {});
    if (typeof storageState === "string") {
        try {
            const parsed = JSON.parse(await (0,promises_.readFile)(storageState, "utf8"));
            return [...headerValues, ...valuesFromStorageState(parsed)];
        }
        catch {
            return headerValues;
        }
    }
    return [...headerValues, ...valuesFromStorageState(storageState)];
}
function security_authenticationMode(headers, storageState) {
    if (headers && Object.keys(headers).length > 0 && storageState)
        return "headers-and-storage-state";
    if (headers && Object.keys(headers).length > 0)
        return "headers";
    if (storageState)
        return "storage-state";
    return "none";
}
//# sourceMappingURL=security.js.map
;// CONCATENATED MODULE: ../core/dist/normalize.js






function boundedEvidence(value, sensitiveValues) {
    const redacted = redactHtmlEvidence(value.replace(/\s+/g, " ").trim(), sensitiveValues);
    return redacted.length <= MAX_HTML_EVIDENCE_LENGTH
        ? redacted
        : `${redacted.slice(0, MAX_HTML_EVIDENCE_LENGTH - 1)}…`;
}
function findingFromNode(violation, node, route, stateLabel, sensitiveValues) {
    const target = node.target.map(String).join(" >> ");
    const normalizedTarget = normalizeTargetPath(target);
    return {
        fingerprint: createFindingFingerprint({
            route,
            stateLabel,
            ruleId: violation.id,
            target
        }),
        ruleId: violation.id,
        ruleSource: "axe-core",
        impact: violation.impact ?? "unknown",
        wcagMappings: violation.tags
            .filter((tag) => /^wcag\d/i.test(tag))
            .map((id) => ({ id, source: "axe-core" })),
        ruleTags: [...violation.tags],
        description: violation.description,
        target,
        normalizedTarget,
        htmlEvidence: boundedEvidence(node.html, sensitiveValues),
        failureSummary: security_redactSecrets(node.failureSummary ?? "No failure summary was supplied by axe-core.", sensitiveValues),
        helpUrl: violation.helpUrl,
        pageLabel: stateLabel,
        detectedBy: "automated",
        lifecycle: "remaining"
    };
}
function normalize_normalizeAxeResults(options) {
    const route = options.routeLabel ?? fingerprint_normalizeRoute(options.finalUrl);
    const sensitiveValues = options.sensitiveValues ?? [];
    const findings = options.results.violations
        .flatMap((violation) => violation.nodes.map((node) => findingFromNode(violation, node, route, options.stateLabel, sensitiveValues)))
        .sort((a, b) => a.fingerprint.localeCompare(b.fingerprint));
    const errors = options.errors ?? [];
    const partialReasons = options.partialReasons ?? [];
    return auditReportSchema.parse({
        schemaVersion: constants_SCHEMA_VERSION,
        reportType: "audit",
        runId: (0,external_node_crypto_.randomUUID)(),
        timestamp: new Date().toISOString(),
        requestedUrl: security_redactSecrets(options.requestedUrl, sensitiveValues),
        finalUrl: security_redactSecrets(options.finalUrl, sensitiveValues),
        route,
        stateLabel: options.stateLabel,
        pageTitle: security_redactSecrets(options.title, sensitiveValues),
        viewport: options.viewport,
        browser: options.browser,
        engine: { name: "axe-core", version: external_axe_core_.version },
        configuredWcagTags: options.wcagTags ?? DEFAULT_WCAG_TAGS,
        selectors: {
            include: options.include ?? [],
            exclude: options.exclude ?? []
        },
        authenticationMode: options.authenticationMode,
        findings,
        manualReview: [
            {
                id: "meaning-and-alternatives",
                description: "Review whether labels, names, alternatives, and instructions convey the intended meaning.",
                reason: "The deterministic engine can detect some missing markup but cannot determine product meaning.",
                status: "required"
            },
            {
                id: "keyboard-and-focus",
                description: "Complete the relevant task with a keyboard and assess focus visibility and order.",
                reason: "Static rule evaluation does not establish usable interaction behavior.",
                status: "required"
            },
            {
                id: "assistive-technology",
                description: "Test representative tasks with real assistive technologies and disabled users where practical.",
                reason: "Browser automation is not equivalent to lived user or assistive-technology evidence.",
                status: "required"
            }
        ],
        executionErrors: errors,
        partialResultReasons: partialReasons,
        complete: errors.length === 0 && partialReasons.length === 0,
        disclaimer: constants_NON_CONFORMANCE_DISCLAIMER
    });
}
//# sourceMappingURL=normalize.js.map
;// CONCATENATED MODULE: ../core/dist/browser.js






function browserType(name) {
    return { chromium: playwright/* chromium */.B0, firefox: playwright/* firefox */.ib, webkit: playwright/* webkit */.Fp }[name];
}
function configureAxe(page, options) {
    let builder = new dist/* AxeBuilder */.m({ page }).withTags(options.wcagTags ?? DEFAULT_WCAG_TAGS);
    for (const selector of options.include ?? [])
        builder = builder.include(selector);
    for (const selector of options.exclude ?? [])
        builder = builder.exclude(selector);
    return builder;
}
function redirectCount(response) {
    let count = 0;
    let request = response?.request();
    while (request?.redirectedFrom()) {
        count += 1;
        request = request.redirectedFrom() ?? undefined;
    }
    return count;
}
function redirectCountFromRequest(initial) {
    let count = 0;
    let request = initial;
    while (request?.redirectedFrom()) {
        count += 1;
        request = request.redirectedFrom();
    }
    return count;
}
async function blockAllRequests(context) {
    await context.route("**/*", async (route) => route.abort("blockedbyclient"));
}
async function makeStaticHtmlInert(browser, html, viewport, reducedMotion, timeoutMs) {
    const parserContext = await browser.newContext({
        viewport,
        javaScriptEnabled: false,
        reducedMotion
    });
    try {
        await blockAllRequests(parserContext);
        const parserPage = await parserContext.newPage();
        parserPage.setDefaultTimeout(timeoutMs);
        await parserPage.setContent(html, { waitUntil: "domcontentloaded" });
        await parserPage.evaluate(() => {
            document
                .querySelectorAll("script, noscript, iframe, frame, frameset, object, embed, applet, portal, base, meta[http-equiv]")
                .forEach((element) => element.remove());
            for (const element of Array.from(document.querySelectorAll("*"))) {
                for (const attribute of Array.from(element.attributes)) {
                    if (attribute.name.toLowerCase().startsWith("on") ||
                        attribute.name.toLowerCase() === "srcdoc") {
                        element.removeAttribute(attribute.name);
                    }
                }
            }
        });
        return await parserPage.content();
    }
    finally {
        await parserContext.close();
    }
}
async function browser_scanPage(options) {
    return concurrency_withBrowserSlot(async () => {
        const name = options.browserName ?? "chromium";
        const viewport = options.viewport ?? { ...constants_DEFAULT_VIEWPORT };
        const timeoutMs = options.timeoutMs ?? constants_DEFAULT_TIMEOUT_MS;
        const maxRedirects = options.maxRedirects ?? constants_MAX_REDIRECTS;
        const sensitiveValues = await security_authenticationSensitiveValues(options.headers, options.storageState);
        await security_assertSafeUrl(options.url, options.allowPrivateNetwork ?? false);
        const browser = await browserType(name).launch({ headless: true });
        const securityErrors = [];
        try {
            const contextOptions = {
                viewport,
                reducedMotion: options.reducedMotion === false ? "no-preference" : "reduce",
                ...(options.storageState ? { storageState: options.storageState } : {}),
                ...(options.headers ? { extraHTTPHeaders: options.headers } : {})
            };
            const context = await browser.newContext(contextOptions);
            await context.route("**/*", async (route) => {
                const requestUrl = route.request().url();
                if (!requestUrl.startsWith("http://") &&
                    !requestUrl.startsWith("https://")) {
                    await route.continue();
                    return;
                }
                try {
                    if (route.request().isNavigationRequest() &&
                        redirectCountFromRequest(route.request()) > maxRedirects) {
                        throw new Error(`Redirect limit of ${maxRedirects} exceeded.`);
                    }
                    await security_assertSafeUrl(requestUrl, options.allowPrivateNetwork ?? false);
                    await route.continue();
                }
                catch (error) {
                    securityErrors.push(security_redactSecrets(error instanceof Error ? error.message : "Unsafe request blocked."));
                    await route.abort("blockedbyclient");
                }
            });
            const page = await context.newPage();
            page.setDefaultTimeout(timeoutMs);
            const response = await page.goto(options.url, {
                waitUntil: "domcontentloaded",
                timeout: timeoutMs
            });
            if (redirectCount(response) > maxRedirects)
                throw new Error(`Redirect limit of ${maxRedirects} exceeded.`);
            await security_assertSafeUrl(page.url(), options.allowPrivateNetwork ?? false);
            if (securityErrors.length > 0)
                throw new Error(`Blocked unsafe page request: ${securityErrors[0]}`);
            const declaredLength = Number(response?.headers()["content-length"] ?? 0);
            if (Number.isFinite(declaredLength) &&
                declaredLength > MAX_LIVE_DOCUMENT_BYTES) {
                throw new Error(`Document exceeds the ${MAX_LIVE_DOCUMENT_BYTES}-byte response limit.`);
            }
            await page.waitForLoadState("load", { timeout: timeoutMs });
            await page.evaluate(() => new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame()))));
            if (options.readySelector) {
                await page.locator(options.readySelector).waitFor({
                    state: "visible",
                    timeout: timeoutMs
                });
            }
            const results = await configureAxe(page, options).analyze();
            return normalize_normalizeAxeResults({
                results,
                requestedUrl: options.url,
                finalUrl: page.url(),
                routeLabel: options.routeLabel,
                stateLabel: options.stateLabel ?? "default",
                title: await page.title(),
                viewport,
                browser: { name, version: browser.version() },
                wcagTags: options.wcagTags,
                include: options.include,
                exclude: options.exclude,
                authenticationMode: security_authenticationMode(options.headers, options.storageState),
                sensitiveValues
            });
        }
        finally {
            await browser.close();
        }
    });
}
async function scanHtml(options) {
    if (Buffer.byteLength(options.html, "utf8") > MAX_HTML_INPUT_BYTES) {
        throw new Error(`HTML input exceeds the ${MAX_HTML_INPUT_BYTES}-byte limit.`);
    }
    return withBrowserSlot(async () => {
        const name = options.browserName ?? "chromium";
        const viewport = options.viewport ?? { ...DEFAULT_VIEWPORT };
        const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
        const reducedMotion = options.reducedMotion === false ? "no-preference" : "reduce";
        const browser = await browserType(name).launch({ headless: true });
        try {
            const inertHtml = await makeStaticHtmlInert(browser, options.html, viewport, reducedMotion, timeoutMs);
            const context = await browser.newContext({
                viewport,
                reducedMotion
            });
            await blockAllRequests(context);
            const page = await context.newPage();
            page.setDefaultTimeout(timeoutMs);
            await page.setContent(inertHtml, {
                waitUntil: "domcontentloaded"
            });
            const results = await configureAxe(page, options).analyze();
            const label = options.fileLabel ?? "inline.html";
            return normalizeAxeResults({
                results,
                requestedUrl: label,
                finalUrl: "about:blank",
                routeLabel: label,
                stateLabel: options.stateLabel ?? "static-html",
                title: await page.title(),
                viewport,
                browser: { name, version: browser.version() },
                wcagTags: options.wcagTags,
                include: options.include,
                exclude: options.exclude,
                authenticationMode: "none"
            });
        }
        finally {
            await browser.close();
        }
    });
}
//# sourceMappingURL=browser.js.map
;// CONCATENATED MODULE: ../core/dist/compare.js




function normalizedList(values) {
    return [...values].sort((left, right) => left.localeCompare(right));
}
function scopeSignature(report) {
    return JSON.stringify({
        route: fingerprint_normalizeRoute(report.route),
        stateLabel: report.stateLabel,
        viewport: report.viewport,
        configuredWcagTags: normalizedList(report.configuredWcagTags),
        include: normalizedList(report.selectors.include),
        exclude: normalizedList(report.selectors.exclude),
        engine: report.engine.name
    });
}
function contentSignature(finding) {
    return JSON.stringify({
        ruleId: finding.ruleId,
        impact: finding.impact,
        target: finding.normalizedTarget,
        summary: finding.failureSummary,
        description: finding.description,
        mappings: finding.wcagMappings
    });
}
function identity(finding) {
    return `${finding.pageLabel}\0${finding.ruleId}`;
}
function withLifecycle(finding, lifecycle) {
    return { ...finding, lifecycle };
}
function compare_compareReports(beforeInput, afterInput) {
    const before = auditReportSchema.parse(beforeInput);
    const after = auditReportSchema.parse(afterInput);
    if (scopeSignature(before) !== scopeSignature(after)) {
        throw new Error("Audit reports use different route, state, viewport, selector, rule-tag, or engine scopes.");
    }
    const beforeByFingerprint = new Map(before.findings.map((finding) => [finding.fingerprint, finding]));
    const afterByFingerprint = new Map(after.findings.map((finding) => [finding.fingerprint, finding]));
    const unchanged = [];
    const changedOrUncertain = [];
    const unmatchedBefore = [];
    const unmatchedAfter = [];
    for (const finding of before.findings) {
        const matched = afterByFingerprint.get(finding.fingerprint);
        if (!matched) {
            unmatchedBefore.push(finding);
        }
        else if (contentSignature(finding) === contentSignature(matched)) {
            unchanged.push(withLifecycle(matched, "unchanged"));
        }
        else {
            changedOrUncertain.push({
                before: withLifecycle(finding, "unverified"),
                after: withLifecycle(matched, "unverified"),
                reason: "The stable location matches, but impact, evidence, mappings, or failure details changed."
            });
        }
    }
    for (const finding of after.findings) {
        if (!beforeByFingerprint.has(finding.fingerprint))
            unmatchedAfter.push(finding);
    }
    const stillAfter = new Set(unmatchedAfter);
    const stillBefore = new Set(unmatchedBefore);
    for (const prior of unmatchedBefore) {
        const candidates = unmatchedAfter.filter((candidate) => stillAfter.has(candidate) && identity(candidate) === identity(prior));
        if (candidates.length === 1) {
            const candidate = candidates[0];
            if (!candidate)
                continue;
            stillBefore.delete(prior);
            stillAfter.delete(candidate);
            changedOrUncertain.push({
                before: withLifecycle(prior, "unverified"),
                after: withLifecycle(candidate, "unverified"),
                reason: "The same rule remains in this state, but its normalized target moved; classification is uncertain."
            });
        }
    }
    const resolved = [...stillBefore].map((finding) => withLifecycle(finding, "resolved"));
    const added = [...stillAfter].map((finding) => withLifecycle(finding, "new"));
    const sort = (a, b) => a.fingerprint.localeCompare(b.fingerprint);
    added.sort(sort);
    resolved.sort(sort);
    unchanged.sort(sort);
    changedOrUncertain.sort((a, b) => a.before.fingerprint.localeCompare(b.before.fingerprint));
    return comparisonReportSchema.parse({
        schemaVersion: constants_SCHEMA_VERSION,
        reportType: "comparison",
        runId: (0,external_node_crypto_.randomUUID)(),
        timestamp: new Date().toISOString(),
        requestedUrl: after.requestedUrl,
        finalUrl: after.finalUrl,
        route: after.route,
        stateLabel: after.stateLabel,
        pageTitle: after.pageTitle,
        viewport: after.viewport,
        browser: after.browser,
        engine: after.engine,
        configuredWcagTags: after.configuredWcagTags,
        selectors: after.selectors,
        authenticationMode: after.authenticationMode,
        findings: after.findings,
        manualReview: after.manualReview,
        executionErrors: [
            ...before.executionErrors.map((error) => ({
                ...error,
                message: `baseline: ${error.message}`
            })),
            ...after.executionErrors.map((error) => ({
                ...error,
                message: `current: ${error.message}`
            }))
        ],
        partialResultReasons: [
            ...before.partialResultReasons.map((reason) => `baseline: ${reason}`),
            ...after.partialResultReasons.map((reason) => `current: ${reason}`)
        ],
        complete: before.complete && after.complete,
        beforeRunId: before.runId,
        afterRunId: after.runId,
        new: added,
        resolved,
        unchanged,
        changedOrUncertain,
        counts: {
            new: added.length,
            resolved: resolved.length,
            unchanged: unchanged.length,
            changedOrUncertain: changedOrUncertain.length
        },
        disclaimer: constants_NON_CONFORMANCE_DISCLAIMER
    });
}
//# sourceMappingURL=compare.js.map
;// CONCATENATED MODULE: ../core/dist/journey.js







function journey_browserType(name) {
    return { chromium, firefox, webkit }[name];
}
function journey_redirectCountFromRequest(initial) {
    let count = 0;
    let request = initial;
    while (request?.redirectedFrom()) {
        count += 1;
        request = request.redirectedFrom();
    }
    return count;
}
function targetLocator(page, target) {
    if ("selector" in target)
        return page.locator(target.selector).first();
    return page
        .getByRole(target.role, target.name ? { name: target.name } : {})
        .first();
}
function nameFromAriaSnapshot(snapshot) {
    const match = /^\s*-\s+[^\s:]+\s+"((?:\\.|[^"])*)"/m.exec(snapshot);
    if (!match?.[1])
        return "";
    try {
        return JSON.parse(`"${match[1]}"`);
    }
    catch {
        return match[1];
    }
}
async function computedAccessibleName(locator) {
    return nameFromAriaSnapshot(await locator.ariaSnapshot({ timeout: 1_000 }));
}
async function focusEvidence(page) {
    const selector = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body)
            return "body";
        const escape = (value) => globalThis.CSS?.escape
            ? globalThis.CSS.escape(value)
            : value.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
        const parts = [];
        let current = element;
        while (current && current !== document.body && parts.length < 6) {
            let part = current.tagName.toLowerCase();
            if (current.id) {
                part += `#${escape(current.id)}`;
                parts.unshift(part);
                break;
            }
            const parent = current.parentElement;
            if (parent) {
                const siblings = Array.from(parent.children).filter((candidate) => candidate.tagName === current?.tagName);
                if (siblings.length > 1)
                    part += `:nth-of-type(${siblings.indexOf(current) + 1})`;
            }
            parts.unshift(part);
            current = parent;
        }
        return parts.join(" > ") || element.tagName.toLowerCase();
    });
    if (selector === "body")
        return { selector, name: "" };
    try {
        return {
            selector,
            name: await computedAccessibleName(page.locator(selector))
        };
    }
    catch {
        return { selector, name: "" };
    }
}
function safeAction(action) {
    return action.type === "fill"
        ? { ...action, value: "[REDACTED INPUT]" }
        : action;
}
async function executeAction(page, action, allowPrivateNetwork) {
    switch (action.type) {
        case "navigate":
            await assertSafeUrl(action.url, allowPrivateNetwork);
            await page.goto(action.url, { waitUntil: "domcontentloaded" });
            await assertSafeUrl(page.url(), allowPrivateNetwork);
            return;
        case "click":
            await targetLocator(page, action.target).click();
            return;
        case "press":
            await page.keyboard.press(action.key);
            return;
        case "fill":
            await targetLocator(page, action.target).fill(action.value);
            return;
        case "waitFor":
            await page.locator(action.selector).waitFor({
                state: "visible",
                ...(action.timeoutMs === undefined ? {} : { timeout: action.timeoutMs })
            });
            return;
        case "assertFocus":
        case "assertFocusReturned": {
            const matches = await targetLocator(page, action.target).evaluate((element) => element === document.activeElement);
            if (!matches)
                throw new Error("Expected target does not have focus.");
            return;
        }
        case "assertAccessibleName": {
            const target = targetLocator(page, action.target);
            const actual = await computedAccessibleName(target);
            if (actual !== action.name)
                throw new Error("Target does not have the expected accessible name.");
            return;
        }
        case "assertVisible": {
            const visible = await targetLocator(page, action.target).isVisible();
            if (visible !== action.visible)
                throw new Error(`Expected visibility ${action.visible}, received ${visible}.`);
            return;
        }
        case "assertFocusWithin": {
            const within = await page
                .locator(action.selector)
                .evaluate((element) => element.contains(document.activeElement));
            if (!within)
                throw new Error("Focus escaped the expected container.");
            return;
        }
    }
}
async function runKeyboardJourney(options) {
    const journey = keyboardJourneySchema.parse(options.journey);
    return withBrowserSlot(async () => {
        const name = options.browserName ?? "chromium";
        const viewport = options.viewport ?? { ...DEFAULT_VIEWPORT };
        const allowPrivateNetwork = options.allowPrivateNetwork ?? false;
        const maxRedirects = options.maxRedirects ?? MAX_REDIRECTS;
        const sensitiveValues = [
            ...(await authenticationSensitiveValues(options.headers, options.storageState)),
            ...journey.actions.flatMap((action) => action.type === "fill" ? [action.value] : [])
        ];
        await assertSafeUrl(options.url, allowPrivateNetwork);
        const browser = await journey_browserType(name).launch({ headless: true });
        try {
            const contextOptions = {
                viewport,
                reducedMotion: options.reducedMotion === false ? "no-preference" : "reduce",
                ...(options.storageState ? { storageState: options.storageState } : {}),
                ...(options.headers ? { extraHTTPHeaders: options.headers } : {})
            };
            const context = await browser.newContext(contextOptions);
            const securityErrors = [];
            await context.route("**/*", async (route) => {
                const value = route.request().url();
                if (!value.startsWith("http://") && !value.startsWith("https://")) {
                    await route.continue();
                    return;
                }
                try {
                    if (route.request().isNavigationRequest() &&
                        journey_redirectCountFromRequest(route.request()) > maxRedirects) {
                        throw new Error(`Redirect limit of ${maxRedirects} exceeded.`);
                    }
                    await assertSafeUrl(value, allowPrivateNetwork);
                    await route.continue();
                }
                catch (error) {
                    securityErrors.push(error instanceof Error ? error.message : "Unsafe request blocked.");
                    await route.abort("blockedbyclient");
                }
            });
            const page = await context.newPage();
            page.setDefaultTimeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
            await page.goto(options.url, { waitUntil: "domcontentloaded" });
            await assertSafeUrl(page.url(), allowPrivateNetwork);
            if (securityErrors.length > 0)
                throw new Error(securityErrors[0]);
            await page.waitForLoadState("load", {
                timeout: options.timeoutMs ?? DEFAULT_TIMEOUT_MS
            });
            const steps = [];
            let failed = false;
            for (const [index, action] of journey.actions.entries()) {
                const started = performance.now();
                if (failed) {
                    const evidence = await focusEvidence(page);
                    steps.push({
                        index,
                        action: safeAction(action),
                        status: "skipped",
                        focusedElement: evidence.selector,
                        accessibleName: redactSecrets(evidence.name, sensitiveValues),
                        failureReason: "Skipped after an earlier failure.",
                        durationMs: Math.max(0, performance.now() - started)
                    });
                    continue;
                }
                try {
                    await executeAction(page, action, allowPrivateNetwork);
                    const evidence = await focusEvidence(page);
                    steps.push({
                        index,
                        action: safeAction(action),
                        status: "passed",
                        focusedElement: evidence.selector,
                        accessibleName: redactSecrets(evidence.name, sensitiveValues),
                        durationMs: Math.max(0, performance.now() - started)
                    });
                }
                catch (error) {
                    failed = true;
                    const evidence = await focusEvidence(page);
                    steps.push({
                        index,
                        action: safeAction(action),
                        status: "failed",
                        focusedElement: evidence.selector,
                        accessibleName: redactSecrets(evidence.name, sensitiveValues),
                        failureReason: redactSecrets(error instanceof Error ? error.message : "Journey action failed.", sensitiveValues),
                        durationMs: Math.max(0, performance.now() - started)
                    });
                }
            }
            return journeyReportSchema.parse({
                schemaVersion: SCHEMA_VERSION,
                reportType: "keyboard-journey",
                runId: randomUUID(),
                timestamp: new Date().toISOString(),
                journeyName: journey.name,
                requestedUrl: redactSecrets(options.url, sensitiveValues),
                finalUrl: redactSecrets(page.url(), sensitiveValues),
                route: normalizeRoute(page.url()),
                stateLabel: journey.stateLabel,
                pageTitle: redactSecrets(await page.title(), sensitiveValues),
                viewport,
                browser: { name, version: browser.version() },
                engine: {
                    name: "playwright-keyboard-journey",
                    version: browser.version()
                },
                configuredWcagTags: [],
                selectors: { include: [], exclude: [] },
                authenticationMode: authenticationMode(options.headers, options.storageState),
                findings: [],
                steps,
                passed: !failed,
                executionErrors: [],
                partialResultReasons: failed
                    ? ["Remaining actions were skipped after the first failed step."]
                    : [],
                complete: !failed,
                manualReview: [
                    {
                        id: "real-input-and-at",
                        description: "Repeat representative tasks with physical input and applicable assistive technologies.",
                        reason: "A scripted browser journey cannot establish every input or assistive-technology outcome.",
                        status: "required"
                    }
                ],
                disclaimer: NON_CONFORMANCE_DISCLAIMER
            });
        }
        finally {
            await browser.close();
        }
    });
}
//# sourceMappingURL=journey.js.map
;// CONCATENATED MODULE: ../core/dist/policy.js
const IMPACT_RANK = {
    unknown: 0,
    minor: 1,
    moderate: 2,
    serious: 3,
    critical: 4
};
function findingsAtOrAbove(findings, threshold) {
    if (threshold === "none")
        return [];
    return findings.filter((finding) => IMPACT_RANK[finding.impact] >= IMPACT_RANK[threshold]);
}
//# sourceMappingURL=policy.js.map
;// CONCATENATED MODULE: ../core/dist/reporters.js

function deepRedact(value) {
    if (typeof value === "string")
        return security_redactSecrets(value);
    if (Array.isArray(value))
        return value.map(deepRedact);
    if (value && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, deepRedact(child)]));
    }
    return value;
}
function formatJson(report) {
    return `${JSON.stringify(deepRedact(report), null, 2)}\n`;
}
function findingLine(finding) {
    return `- **${finding.impact} · ${finding.ruleId}** at \`${finding.target}\` (${finding.lifecycle})`;
}
function formatMarkdown(report) {
    const lines = [`# Accessibility ${report.reportType} report`, ""];
    if (report.reportType === "audit") {
        lines.push(`- State: \`${report.stateLabel}\``, `- URL: ${report.finalUrl}`, `- Findings: ${report.findings.length}`, "", "## Findings", "");
        lines.push(...(report.findings.length
            ? report.findings.map(findingLine)
            : ["No automated findings in the configured scope."]));
        lines.push("", "## Manual review", "", ...report.manualReview.map((item) => `- **${item.status}**: ${item.description}`));
    }
    else if (report.reportType === "comparison") {
        lines.push(`- New: ${report.counts.new}`, `- Resolved: ${report.counts.resolved}`, `- Unchanged: ${report.counts.unchanged}`, `- Changed or uncertain: ${report.counts.changedOrUncertain}`, "", "## New", "", ...(report.new.length ? report.new.map(findingLine) : ["None."]), "", "## Resolved", "", ...(report.resolved.length
            ? report.resolved.map(findingLine)
            : ["None."]), "", "## Unchanged", "", ...(report.unchanged.length
            ? report.unchanged.map(findingLine)
            : ["None."]), "", "## Changed or uncertain", "", ...(report.changedOrUncertain.length
            ? report.changedOrUncertain.map((item) => `- **${item.after.impact} · ${item.after.ruleId}**: ${item.reason}`)
            : ["None."]));
    }
    else if (report.reportType === "verification") {
        lines.push(`- Status: **${report.status}**`, `- Original state reproduced: ${report.stateReproduced ? "yes" : "no"}`, `- Target fingerprints absent: ${report.absentFingerprints.length}`, `- Target fingerprints remaining: ${report.remainingFingerprints.length}`, `- New serious/critical findings: ${report.newSeriousOrCritical.length}`, "", "## Reasons", "", ...(report.reasons.length
            ? report.reasons.map((reason) => `- ${reason}`)
            : ["All verification requirements passed."]));
    }
    else {
        lines.push(`- Journey: ${report.journeyName}`, `- State: \`${report.stateLabel}\``, `- Result: **${report.passed ? "passed" : "failed"}**`, "", "## Steps", "", ...report.steps.map((step) => `- ${step.index + 1}. **${step.status}** ${step.action.type}; focus \`${step.focusedElement}\`${step.failureReason ? ` — ${step.failureReason}` : ""}`));
    }
    lines.push("", `> ${report.disclaimer}`, "");
    return redactSecrets(lines.join("\n"));
}
function formatSarif(report) {
    const findings = report.reportType === "audit"
        ? report.findings
        : report.reportType === "comparison"
            ? report.new
            : report.reportType === "verification"
                ? report.newSeriousOrCritical
                : [];
    const rules = [
        ...new Map(findings.map((finding) => [finding.ruleId, finding])).values()
    ].map((finding) => ({
        id: finding.ruleId,
        name: finding.ruleId,
        shortDescription: { text: finding.description },
        helpUri: finding.helpUrl,
        properties: { source: finding.ruleSource, tags: finding.ruleTags }
    }));
    const results = findings.map((finding) => ({
        ruleId: finding.ruleId,
        level: finding.impact === "critical" || finding.impact === "serious"
            ? "error"
            : finding.impact === "moderate"
                ? "warning"
                : "note",
        message: { text: finding.failureSummary },
        locations: [
            {
                logicalLocations: [{ name: finding.target, kind: "element" }]
            }
        ],
        partialFingerprints: { a11yAgentFingerprint: finding.fingerprint },
        properties: {
            impact: finding.impact,
            lifecycle: finding.lifecycle,
            detectedBy: finding.detectedBy
        }
    }));
    return `${JSON.stringify(deepRedact({
        $schema: "https://json.schemastore.org/sarif-2.1.0.json",
        version: "2.1.0",
        runs: [
            {
                tool: {
                    driver: {
                        name: "a11y-agent",
                        rules
                    }
                },
                results,
                invocations: [
                    {
                        executionSuccessful: report.complete,
                        toolExecutionNotifications: [
                            { level: "note", message: { text: report.disclaimer } }
                        ]
                    }
                ]
            }
        ]
    }), null, 2)}\n`;
}
//# sourceMappingURL=reporters.js.map
;// CONCATENATED MODULE: ../core/dist/rules.js

function getRuleHelp(ruleId) {
    const rule = axe.getRules().find((candidate) => candidate.ruleId === ruleId);
    if (!rule)
        return undefined;
    return {
        ruleId: rule.ruleId,
        description: rule.description,
        help: rule.help,
        helpUrl: rule.helpUrl,
        tags: [...rule.tags],
        source: "axe-core"
    };
}
//# sourceMappingURL=rules.js.map
;// CONCATENATED MODULE: ../core/dist/verify.js







function contextFromAudit(report) {
    return {
        requestedUrl: report.requestedUrl,
        finalUrl: report.finalUrl,
        route: report.route,
        stateLabel: report.stateLabel,
        pageTitle: report.pageTitle,
        viewport: report.viewport,
        browser: report.browser,
        engine: report.engine,
        configuredWcagTags: report.configuredWcagTags,
        selectors: report.selectors,
        authenticationMode: report.authenticationMode,
        findings: report.findings,
        manualReview: report.manualReview,
        executionErrors: report.executionErrors,
        partialResultReasons: report.partialResultReasons,
        complete: report.complete
    };
}
function sameOrigin(left, right) {
    try {
        return new URL(left).origin === new URL(right).origin;
    }
    catch {
        return left === right;
    }
}
async function verifyRepair(options) {
    const targets = options.targetFingerprints ??
        options.baseline.findings.map((finding) => finding.fingerprint);
    const baselineFingerprints = new Set(options.baseline.findings.map((finding) => finding.fingerprint));
    const unknownTargets = targets.filter((fingerprint) => !baselineFingerprints.has(fingerprint));
    const base = {
        schemaVersion: SCHEMA_VERSION,
        reportType: "verification",
        runId: randomUUID(),
        timestamp: new Date().toISOString(),
        requestedUrl: redactSecrets(options.url),
        finalUrl: redactSecrets(options.url),
        route: options.routeLabel ?? options.baseline.route,
        stateLabel: options.stateLabel ?? options.baseline.stateLabel,
        pageTitle: options.baseline.pageTitle,
        viewport: options.viewport ?? options.baseline.viewport,
        browser: options.baseline.browser,
        engine: options.baseline.engine,
        configuredWcagTags: options.wcagTags ?? options.baseline.configuredWcagTags,
        selectors: {
            include: options.include ?? options.baseline.selectors.include,
            exclude: options.exclude ?? options.baseline.selectors.exclude
        },
        authenticationMode: authenticationMode(options.headers, options.storageState),
        findings: options.baseline.findings.map((finding) => ({
            ...finding,
            lifecycle: "unverified"
        })),
        manualReview: options.baseline.manualReview,
        executionErrors: [],
        partialResultReasons: ["The verification scan has not completed."],
        complete: false,
        originalFingerprints: targets,
        disclaimer: NON_CONFORMANCE_DISCLAIMER
    };
    try {
        const after = await scanPage({
            ...options,
            stateLabel: options.stateLabel ?? options.baseline.stateLabel
        });
        const stateReproduced = options.baseline.complete &&
            after.complete &&
            after.stateLabel === options.baseline.stateLabel &&
            normalizeRoute(after.route) === normalizeRoute(options.baseline.route) &&
            sameOrigin(after.finalUrl, options.baseline.finalUrl) &&
            (options.baseline.stateLabel === "default" ||
                Boolean(options.readySelector));
        const afterFingerprints = new Set(after.findings.map((finding) => finding.fingerprint));
        const absentFingerprints = targets.filter((fingerprint) => !afterFingerprints.has(fingerprint));
        const remainingFingerprints = targets.filter((fingerprint) => afterFingerprints.has(fingerprint));
        const comparison = compareReports(options.baseline, after);
        const uncertainTargets = comparison.changedOrUncertain.filter((finding) => targets.includes(finding.before.fingerprint));
        const newSeriousOrCritical = comparison.new.filter((finding) => finding.impact === "serious" || finding.impact === "critical");
        const reasons = [];
        if (!options.baseline.complete)
            reasons.push("The baseline report is incomplete.");
        if (targets.length === 0)
            reasons.push("No baseline fingerprints were selected for verification.");
        if (unknownTargets.length > 0)
            reasons.push("One or more target fingerprints do not exist in the baseline.");
        if (options.baseline.stateLabel !== "default" && !options.readySelector)
            reasons.push("A non-default state requires --ready-selector as observable reproduction evidence.");
        if (!stateReproduced)
            reasons.push("The original route/state was not reproduced completely.");
        if (remainingFingerprints.length > 0)
            reasons.push("One or more target fingerprints remain.");
        if (uncertainTargets.length > 0)
            reasons.push("One or more target findings moved or changed and remain uncertain.");
        if (newSeriousOrCritical.length > 0)
            reasons.push("New serious or critical findings appeared in the same scope.");
        const status = stateReproduced &&
            targets.length > 0 &&
            unknownTargets.length === 0 &&
            remainingFingerprints.length === 0 &&
            uncertainTargets.length === 0 &&
            newSeriousOrCritical.length === 0
            ? "verified"
            : "unverified";
        return verificationReportSchema.parse({
            ...base,
            ...contextFromAudit(after),
            complete: after.complete && stateReproduced,
            partialResultReasons: [
                ...after.partialResultReasons,
                ...(stateReproduced
                    ? []
                    : ["The requested route or state did not match the baseline."])
            ],
            status,
            stateReproduced,
            absentFingerprints,
            remainingFingerprints,
            newSeriousOrCritical,
            evidence: {
                baselineRunId: options.baseline.runId,
                afterRunId: after.runId,
                route: after.route,
                stateLabel: after.stateLabel
            },
            reasons,
            comparison,
            after
        });
    }
    catch (error) {
        const reason = error instanceof Error ? error.message : "State reproduction failed.";
        return verificationReportSchema.parse({
            ...base,
            status: "unverified",
            stateReproduced: false,
            absentFingerprints: [],
            remainingFingerprints: targets,
            newSeriousOrCritical: [],
            executionErrors: [
                {
                    stage: "state",
                    message: redactSecrets(reason),
                    recoverable: true
                }
            ],
            partialResultReasons: [
                "The requested page state could not be reproduced and rescanned."
            ],
            evidence: {
                baselineRunId: options.baseline.runId,
                route: options.baseline.route,
                stateLabel: options.baseline.stateLabel
            },
            reasons: [redactSecrets(reason)]
        });
    }
}
//# sourceMappingURL=verify.js.map
;// CONCATENATED MODULE: ../core/dist/index.js











//# sourceMappingURL=index.js.map
;// CONCATENATED MODULE: ./dist-types/index.js





const thresholds = new Set([
    "none",
    "minor",
    "moderate",
    "serious",
    "critical"
]);
async function run() {
    const url = core/* getInput */.V4("url", { required: true });
    const stateLabel = core/* getInput */.V4("state-label") || "default";
    const routeLabel = core/* getInput */.V4("route-label");
    const readySelector = core/* getInput */.V4("ready-selector");
    const tags = (core/* getInput */.V4("axe-tags") || "wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    const threshold = core/* getInput */.V4("fail-on");
    if (!thresholds.has(threshold))
        throw new Error(`Unsupported fail-on threshold: ${threshold}`);
    const outputDirectory = (0,external_node_path_.resolve)(core/* getInput */.V4("output-directory") || ".a11y-agent/action");
    await (0,promises_.mkdir)(outputDirectory, { recursive: true });
    const after = await browser_scanPage({
        url,
        stateLabel,
        wcagTags: tags,
        allowPrivateNetwork: core/* getBooleanInput */.Vt("allow-private-network"),
        ...(routeLabel ? { routeLabel } : {}),
        ...(readySelector ? { readySelector } : {})
    });
    const baselinePath = core/* getInput */.V4("baseline");
    let report = after;
    let candidates = after.findings;
    if (baselinePath) {
        const baseline = auditReportSchema.parse(JSON.parse(await (0,promises_.readFile)((0,external_node_path_.resolve)(baselinePath), "utf8")));
        const comparison = compare_compareReports(baseline, after);
        report = comparison;
        candidates = comparison.new;
    }
    const jsonPath = (0,external_node_path_.resolve)(outputDirectory, "a11y-agent-report.json");
    const sarifPath = (0,external_node_path_.resolve)(outputDirectory, "a11y-agent-report.sarif");
    await Promise.all([
        (0,promises_.writeFile)(jsonPath, formatJson(report), { encoding: "utf8", mode: 0o600 }),
        (0,promises_.writeFile)(sarifPath, formatSarif(report), { encoding: "utf8", mode: 0o600 })
    ]);
    const artifact = new lib_artifact/* DefaultArtifactClient */.t9();
    await artifact.uploadArtifact("a11y-agent-reports", [jsonPath, sarifPath], outputDirectory);
    const counts = report.reportType === "comparison"
        ? report.counts
        : {
            new: report.findings.length,
            resolved: 0,
            unchanged: 0,
            changedOrUncertain: 0
        };
    await core/* summary */.z
        .addHeading("a11y-agent accessibility evidence")
        .addTable([
        [
            { data: "New", header: true },
            { data: "Resolved", header: true },
            { data: "Unchanged", header: true },
            { data: "Changed/uncertain", header: true }
        ],
        [
            String(counts.new),
            String(counts.resolved),
            String(counts.unchanged),
            String(counts.changedOrUncertain)
        ]
    ])
        .addQuote("Automated and agent-assisted testing identifies a subset of accessibility barriers. This result is not a declaration of WCAG conformance.")
        .write();
    const failures = findingsAtOrAbove(candidates, threshold);
    if (failures.length > 0)
        core/* setFailed */.C1(`${failures.length} new finding(s) met the explicit ${threshold} threshold.`);
}
run().catch((error) => core/* setFailed */.C1(error instanceof Error ? error.message : "a11y-agent Action failed."));
//# sourceMappingURL=index.js.map

/***/ })

};
;