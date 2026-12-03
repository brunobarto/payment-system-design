/* ============ METALLIC GEAR GENERATOR ============ */
function gearSVG(teeth, rOuter, rInner, rHole, id) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    [[rInner, 0], [rOuter, 0.18], [rOuter, 0.42], [rInner, 0.6]].forEach(([r, f]) => {
      const ang = a + f * step;
      pts.push(`${(Math.cos(ang) * r).toFixed(2)},${(Math.sin(ang) * r).toFixed(2)}`);
    });
  }
  const spokes = [0, 60, 120].map(d =>
    `<rect x="${-rInner * 0.75}" y="-2.5" width="${rInner * 1.5}" height="5" rx="2" transform="rotate(${d})" fill="url(#m${id})"/>`
  ).join("");
  return `
    <defs>
      <linearGradient id="m${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f5f7fa"/><stop offset="35%" stop-color="#8d96a5"/>
        <stop offset="55%" stop-color="#dfe3ea"/><stop offset="100%" stop-color="#4b5260"/>
      </linearGradient>
    </defs>
    <polygon points="${pts.join(" ")}" fill="url(#m${id})" stroke="#2b303a" stroke-width="1"/>
    <circle r="${rInner * 0.82}" fill="#1b1f27" stroke="#5c6472" stroke-width="1.5"/>
    ${spokes}
    <circle r="${rHole}" fill="#0b0d12" stroke="var(--accent)" stroke-width="1.5"/>`;
}
document.getElementById("gearBig").innerHTML = gearSVG(14, 56, 46, 8, 1);
document.getElementById("gearSmall").innerHTML = gearSVG(10, 37, 29, 6, 2);
document.getElementById("gearTiny").innerHTML = gearSVG(8, 27, 21, 4, 3);

/* ============ LOADER ============ */
const statuses = ["Booting secure vault…", "Loading HSM keys…", "Connecting to Kafka cluster…",
  "Handshaking with Stripe / Adyen / PayPal…", "Warming Redis cache…", "System ready."];
let pct = 0;
const loaderTimer = setInterval(() => {
  pct = Math.min(100, pct + Math.random() * 7 + 2);
  document.getElementById("barFill").style.width = pct + "%";
  document.getElementById("loaderPct").textContent = Math.floor(pct) + "%";
  document.getElementById("loaderStatus").textContent = statuses[Math.min(5, Math.floor(pct / 20))];
  if (pct >= 100) {
    clearInterval(loaderTimer);
    setTimeout(() => { document.getElementById("loader").classList.add("done"); startCounters(); }, 450);
  }
}, 90);

/* ============ THEME & ACCENT ============ */
const root = document.documentElement;
const savedTheme = localStorage.getItem("pc-theme");
const savedAccent = localStorage.getItem("pc-accent");
if (savedTheme) root.dataset.theme = savedTheme;
if (savedAccent) setAccent(savedAccent);

document.getElementById("themeToggle").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("pc-theme", root.dataset.theme);
});
function setAccent(c) {
  root.style.setProperty("--accent", c);
  document.getElementById("accentInput").value = c;
  localStorage.setItem("pc-accent", c);
}
document.getElementById("accentInput").addEventListener("input", e => setAccent(e.target.value));
document.querySelectorAll(".preset").forEach(b => b.addEventListener("click", () => setAccent(b.dataset.c)));

/* ============ STARFIELD ============ */
const cv = document.getElementById("stars"), ctx = cv.getContext("2d");
let W, H, stars = [];
const mouse = { x: -999, y: -999 };
function resize() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  stars = Array.from({ length: Math.floor((W * H) / 6000) }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + 0.2,
    vx: (Math.random() - 0.5) * 0.15, vy: (Math.random() - 0.5) * 0.15,
    ox: 0, oy: 0, a: Math.random() * 0.8 + 0.2, tw: Math.random() * 0.02
  }));
}
addEventListener("resize", resize);
addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; });
resize();
(function draw() {
  ctx.clearRect(0, 0, W, H);
  const rgb = getComputedStyle(root).getPropertyValue("--star").trim();
  const acc = getComputedStyle(root).getPropertyValue("--accent").trim();
  stars.forEach(s => {
    s.x += s.vx; s.y += s.vy;
    if (s.x < 0) s.x = W; if (s.x > W) s.x = 0; if (s.y < 0) s.y = H; if (s.y > H) s.y = 0;
    const dx = s.x - mouse.x, dy = s.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 130) { const f = (130 - d) / 130; s.ox += (dx / d) * f * 3; s.oy += (dy / d) * f * 3; }
    s.ox *= 0.92; s.oy *= 0.92;
    s.a += s.tw; if (s.a > 1 || s.a < 0.2) s.tw *= -1;
    ctx.beginPath();
    ctx.arc(s.x + s.ox, s.y + s.oy, s.r, 0, Math.PI * 2);
    ctx.fillStyle = d < 130 ? acc : `rgba(${rgb},${s.a})`;
    ctx.fill();
  });
  requestAnimationFrame(draw);
})();

/* ============ COUNTERS ============ */
function startCounters() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}

/* ============ STEP CONTENT ============ */
const STEPS = [
{ t: "Understand Requirements", s: "Functional and non-functional scope, plus capacity estimates.",
  b: `<h4>Functional</h4><ul>
  <li>Create, authorize, capture and cancel payments</li>
  <li>Full and partial refunds</li>
  <li>Payment methods: cards, PayPal, Apple Pay / Google Pay, SEPA, bank transfer</li>
  <li>32 currencies with FX conversion (rates locked at authorization)</li>
  <li>Payment status queries and webhook notifications</li></ul>
  <h4>Non-functional</h4><ul>
  <li><strong>Exactly-once charging</strong>: no double charges</li>
  <li>99.99% availability (~52 min of downtime per year)</li>
  <li>p99 latency under 300 ms (excluding provider time)</li>
  <li>Strong consistency on the ledger, PCI DSS Level 1</li></ul>
  <h4>Capacity estimates</h4>
  <div class="kpis"><div><b>45M</b><span>transactions / day</span></div><div><b>~520</b><span>avg TPS</span></div>
  <div><b>5,200</b><span>peak TPS (10× Black Friday)</span></div><div><b>~2 KB</b><span>per tx record</span></div>
  <div><b>~33 TB</b><span>storage / year (with history and replicas)</span></div><div><b>7 yrs</b><span>retention (regulatory)</span></div></div>` },

{ t: "Define APIs", s: "Versioned REST endpoints with idempotency keys.",
  b: `<h4>Endpoints</h4><table>
  <tr><th>Method</th><th>Endpoint</th><th>Purpose</th></tr>
  <tr><td>POST</td><td>/v1/payments</td><td>CreatePayment</td></tr>
  <tr><td>POST</td><td>/v1/payments/{id}/process</td><td>ProcessPayment (authorize + capture)</td></tr>
  <tr><td>POST</td><td>/v1/payments/{id}/refunds</td><td>RefundPayment</td></tr>
  <tr><td>GET</td><td>/v1/payments/{id}</td><td>GetPaymentStatus</td></tr></table>
  <h4>CreatePayment request</h4>
<pre>POST /v1/payments
Authorization: Bearer &lt;jwt&gt;
Idempotency-Key: 7f3c9a2e-41b8-4d0e-9c1a-ff20e1b7d401

{
  "order_id": "ord_8F2K19",
  "amount": 12999,            // minor units → €129.99
  "currency": "EUR",
  "payment_method_token": "pm_tok_4xQ9...",
  "capture_mode": "manual"
}</pre>
  <h4>Response · 201 Created</h4>
<pre>{
  "payment_id": "pay_01HZX3K8QW",
  "status": "REQUIRES_PROCESSING",
  "amount": 12999, "currency": "EUR",
  "created_at": "2026-12-03T10:15:22Z"
}</pre>
  <p>Amounts are stored as <strong>integers in minor units</strong> to avoid floating-point errors. Payment states: <strong>CREATED → AUTHORIZED → CAPTURED → (PARTIALLY_)REFUNDED</strong>, or <strong>FAILED / CANCELED</strong>.</p>` },

{ t: "High-Level Architecture", s: "Event-driven microservices behind an API gateway.",
  b: `<h4>Request path</h4>
  <div class="flow"><span>Client</span><b>→</b><span>CDN / WAF</span><b>→</b><span>API Gateway</span><b>→</b><span>Payment Service</span><b>→</b><span>Gateway Adapter</span><b>→</b><span>Stripe / PayPal / Adyen</span></div>
  <h4>Services</h4><table>
  <tr><th>Service</th><th>Responsibility</th><th>Pods (peak)</th></tr>
  <tr><td>Payment Service</td><td>Orchestrates the state machine, idempotency</td><td>24</td></tr>
  <tr><td>User Service</td><td>Accounts, KYC, saved payment methods</td><td>8</td></tr>
  <tr><td>Order Service</td><td>Order totals, cart validation</td><td>12</td></tr>
  <tr><td>Ledger Service</td><td>Double-entry bookkeeping, balances</td><td>10</td></tr>
  <tr><td>Risk / Fraud Service</td><td>Real-time scoring (&lt;40 ms budget)</td><td>10</td></tr>
  <tr><td>Notification Service</td><td>Emails, SMS, merchant webhooks</td><td>6</td></tr>
  <tr><td>Reconciliation Job</td><td>Daily match against provider settlement files</td><td>batch</td></tr></table>
  <p>Services communicate synchronously over <strong>gRPC</strong> on the critical path and asynchronously through <strong>Kafka</strong> events (payment.authorized, payment.captured, refund.completed).</p>` },

{ t: "Choose Database", s: "Use PostgreSQL where consistency matters and Cassandra for append-heavy history.",
  b: `<h4>Storage choices</h4><table>
  <tr><th>Data</th><th>Store</th><th>Why</th></tr>
  <tr><td>Payments, refunds, ledger</td><td>PostgreSQL (sharded by merchant_id)</td><td>ACID transactions, strong consistency</td></tr>
  <tr><td>Users, payment methods</td><td>PostgreSQL</td><td>Relational data, low write volume</td></tr>
  <tr><td>Transaction history / events</td><td>Cassandra</td><td>Append-only, time-series, about 520 writes/s</td></tr>
  <tr><td>Idempotency keys, sessions</td><td>Redis Cluster</td><td>Sub-millisecond lookups, 24 h TTL</td></tr>
  <tr><td>Card data</td><td>Token vault (HSM-backed)</td><td>Isolated PCI scope</td></tr></table>
  <h4>Core schema</h4>
<pre>payments(
  id UUID PK, order_id, user_id, merchant_id,
  amount BIGINT, currency CHAR(3),
  status VARCHAR, provider VARCHAR, provider_ref,
  idempotency_key UNIQUE, version INT,   -- optimistic lock
  created_at, updated_at)

ledger_entries(
  id, payment_id FK, account_id,
  direction ENUM('DEBIT','CREDIT'), amount BIGINT, currency,
  created_at)  -- immutable, each payment's entries sum to 0

refunds(id, payment_id FK, amount, reason, status, created_at)</pre>
  <p>The database layout is 16 shards, each with 1 primary and 2 synchronous replicas spread across 3 availability zones.</p>` },

{ t: "Payment Gateway Integration", s: "Adapter pattern with smart routing and automatic failover.",
  b: `<h4>Adapter pattern</h4>
<pre>interface PaymentProvider {
  authorize(req): AuthResult
  capture(paymentRef, amount): CaptureResult
  refund(paymentRef, amount): RefundResult
}
// StripeAdapter, PayPalAdapter, AdyenAdapter implement it</pre>
  <h4>Smart routing</h4><table>
  <tr><th>Provider</th><th>Traffic share</th><th>Used for</th><th>Approval rate</th></tr>
  <tr><td>Adyen</td><td>55%</td><td>EU cards, SEPA, local methods</td><td>94.1%</td></tr>
  <tr><td>Stripe</td><td>35%</td><td>US/UK cards, Apple Pay / Google Pay</td><td>93.6%</td></tr>
  <tr><td>PayPal</td><td>10%</td><td>PayPal wallet</td><td>96.2%</td></tr></table>
  <p>The router picks a provider based on <strong>method, currency, BIN country, cost and live health</strong>. If a provider's error rate goes above 5% within a 60-second window, its circuit breaker opens and traffic fails over to the next provider. Incoming provider webhooks are verified with an <strong>HMAC signature</strong> and processed idempotently.</p>` },

{ t: "Handle Payment Flow", s: "Validate → Authorize → Capture → Update status.",
  b: `<div class="flow"><span>1 · VALIDATE</span><b>→</b><span>2 · AUTHORIZE</span><b>→</b><span>3 · CAPTURE</span><b>→</b><span>4 · UPDATE STATUS</span></div>
  <h4>1 · Validate (~25 ms)</h4><p>Check the idempotency key, schema, order amount against Order Service, currency support, and run the fraud score. Payments with a risk score above 0.85 are routed to 3-D Secure.</p>
  <h4>2 · Authorize (~180 ms at the provider)</h4><p>The funds are put on hold with the issuer. The status becomes <strong>AUTHORIZED</strong> and a <code>payment.authorized</code> event is published.</p>
  <h4>3 · Capture</h4><p>Physical goods are captured when the order ships. Digital goods are captured immediately. Authorizations that are never captured expire after 7 days.</p>
  <h4>4 · Update status</h4><p>A single DB transaction writes the new status and the ledger entries (debit customer, credit merchant), and adds an <strong>outbox</strong> row. The outbox relay then publishes to Kafka, and Notification Service sends the receipt.</p>
  <div class="kpis"><div><b>~240 ms</b><span>end-to-end p50</span></div><div><b>280 ms</b><span>p99 (internal)</span></div><div><b>93.8%</b><span>overall approval rate</span></div></div>` },

{ t: "Ensure Idempotency", s: "Each request is processed once, even when it's retried.",
  b: `<h4>Mechanism</h4><ul>
  <li>The client sends a unique <strong>Idempotency-Key</strong> header (UUID v4)</li>
  <li>Redis <code>SET key NX EX 86400</code> takes a lock. If the key already exists, the stored response is returned</li>
  <li>A DB <strong>UNIQUE constraint</strong> on idempotency_key acts as the last line of defense</li>
  <li>The same key is passed downstream to Stripe and Adyen, which also support idempotency keys</li></ul>
<pre>async function createPayment(req) {
  const key = req.headers["idempotency-key"];
  const cached = await redis.get("idem:" + key);
  if (cached) return JSON.parse(cached);          // replay

  const locked = await redis.set("lock:" + key, 1, "NX", "EX", 30);
  if (!locked) throw new Conflict("Request in progress"); // 409

  const result = await db.tx(t => insertPayment(t, req, key));
  await redis.set("idem:" + key, JSON.stringify(result), "EX", 86400);
  return result;
}</pre>
  <p>Measured on illustrative traffic: about <strong>1.8% of requests are retries</strong> and 0 duplicate charges went through.</p>` },

{ t: "Handle Failures", s: "Timeouts, retries, dead-letter queues and reconciliation.",
  b: `<h4>Strategies</h4><table>
  <tr><th>Failure</th><th>Handling</th></tr>
  <tr><td>Provider timeout (&gt;3 s)</td><td>Mark the payment <strong>PENDING_UNKNOWN</strong> and poll the provider status. Never blindly re-charge</td></tr>
  <tr><td>Transient 5xx</td><td>Exponential backoff with jitter: 200 ms, 400 ms, 800 ms, max 3 attempts</td></tr>
  <tr><td>Hard decline</td><td>FAILED with no retry. The user is notified with the reason code</td></tr>
  <tr><td>Provider outage</td><td>Circuit breaker opens and traffic fails over to the secondary provider</td></tr>
  <tr><td>Consumer crash</td><td>Kafka offset not committed, so the message is reprocessed (consumers are idempotent)</td></tr>
  <tr><td>Poison message</td><td>Moved to a dead-letter queue after 5 attempts and alerts on-call</td></tr>
  <tr><td>Partial failure (charged, DB write failed)</td><td>Nightly reconciliation finds it and auto-refunds or repairs the record</td></tr></table>
  <h4>Refunds</h4><p>Refunds run asynchronously through a queue. The ledger always holds the invariant <strong>Σ refunds ≤ captured amount</strong>. On average, refunds settle with the provider in 5 to 10 business days.</p>` },

{ t: "Ensure Security", s: "Defense in depth that keeps the system PCI DSS Level 1 compliant.",
  b: `<h4>Controls</h4><ul>
  <li><strong>Tokenization:</strong> card data is collected in provider-hosted fields or a client SDK, so raw PANs never reach our servers. This keeps PCI scope down to SAQ-A level</li>
  <li><strong>Encryption:</strong> TLS 1.3 in transit and AES-256-GCM at rest, with envelope encryption using AWS KMS keys rotated every 90 days</li>
  <li><strong>Authentication:</strong> OAuth 2.0 / JWT (15 min TTL) for clients, mTLS between services, and HMAC-signed webhooks</li>
  <li><strong>Authorization:</strong> RBAC and least privilege, with secrets stored in HashiCorp Vault</li>
  <li><strong>Strong Customer Authentication:</strong> 3-D Secure 2 for PSD2/SCA in the EU</li>
  <li><strong>Fraud detection:</strong> ML risk scoring, velocity limits (for example, at most 5 cards per user in 24 h) and device fingerprinting</li>
  <li><strong>Audit:</strong> immutable audit logs, PII masking (only the last 4 digits are shown), and quarterly penetration tests</li></ul>
  <h4>PCI DSS</h4><p>Card-handling components run in an isolated network segment (the cardholder data environment). Access is reviewed quarterly, an external auditor (QSA) assesses compliance every year, and vulnerabilities are scanned every week.</p>` },

{ t: "Scalability & Monitoring", s: "Queues, caching, autoscaling and full observability.",
  b: `<h4>Scalability</h4><ul>
  <li><strong>Stateless services</strong> on Kubernetes with an HPA (scales out at 65% CPU, from 40 to 140 pods)</li>
  <li><strong>Kafka:</strong> 48 partitions keyed by payment_id so each payment's events stay in order, with 3× replication</li>
  <li><strong>Redis caching:</strong> FX rates (60 s TTL), merchant configs and idempotency keys, with a 97% hit rate</li>
  <li>DB read replicas serve GetPaymentStatus, while writes go to the shard primaries</li>
  <li>Active-active deployment across 2 regions (eu-west and us-east)</li></ul>
  <h4>Observability</h4><ul>
  <li><strong>Metrics:</strong> Prometheus and Grafana track TPS, approval rate, latency and error rate per provider</li>
  <li><strong>Tracing:</strong> OpenTelemetry follows a request from the gateway to the provider</li>
  <li><strong>Logs:</strong> structured JSON in ELK, tagged with a correlation ID and with PII masked</li>
  <li><strong>Alerts:</strong> PagerDuty fires when the approval rate falls more than 3% in 5 minutes, when p99 goes above 500 ms, or when the DLQ holds more than 0 messages</li></ul>
  <div class="kpis"><div><b>97%</b><span>cache hit rate</span></div><div><b>&lt;2 min</b><span>MTTD</span></div><div><b>&lt;15 min</b><span>MTTR</span></div><div><b>0.02%</b><span>error rate</span></div></div>` }
];

/* ============ RENDER CARDS ============ */
const grid = document.getElementById("stepGrid");
STEPS.forEach((st, i) => {
  const c = document.createElement("article");
  c.className = "card";
  c.innerHTML = `<div class="num">${String(i + 1).padStart(2, "0")}</div><h3>${st.t.toUpperCase()}</h3><p>${st.s}</p><div class="open">&gt; OPEN BRIEF_</div>`;
  c.addEventListener("click", () => openModal(i));
  grid.appendChild(c);
});
const io = new IntersectionObserver(entries => entries.forEach((e) => {
  if (e.isIntersecting) {
    const idx = [...grid.children].indexOf(e.target);
    setTimeout(() => e.target.classList.add("show"), (idx % 4) * 90);
    io.unobserve(e.target);
  }
}), { threshold: 0.15 });
grid.querySelectorAll(".card").forEach(c => io.observe(c));

/* ============ MODAL ============ */
const modal = document.getElementById("modal");
let current = 0;
function openModal(i) {
  current = (i + STEPS.length) % STEPS.length;
  const n = String(current + 1).padStart(2, "0");
  document.getElementById("modalBody").innerHTML =
    `<p class="mono accent" style="font-size:.8rem">STEP ${n}</p><h2>${STEPS[current].t.toUpperCase()}</h2><p>${STEPS[current].s}</p>${STEPS[current].b}`;
  document.getElementById("winPath").textContent = `paycore://step-${n}`;
  document.getElementById("stepCounter").textContent = `${n} / ${STEPS.length}`;
  document.getElementById("modalBody").scrollTop = 0;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
document.getElementById("closeModal").onclick = closeModal;
document.getElementById("prevStep").onclick = () => openModal(current - 1);
document.getElementById("nextStep").onclick = () => openModal(current + 1);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
addEventListener("keydown", e => {
  if (!modal.classList.contains("open")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowRight") openModal(current + 1);
  if (e.key === "ArrowLeft") openModal(current - 1);
});
