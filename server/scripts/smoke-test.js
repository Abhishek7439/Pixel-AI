const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

let failed = false;

function report(name, ok, detail = '') {
  const status = ok ? 'PASS' : 'FAIL';
  console.log(`[${status}] ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failed = true;
}

async function run() {
  // a. GET /api/health returns 200 and db is "connected"
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    const body = await res.json();
    const ok = res.status === 200 && body?.data?.db === 'connected';
    report('a. GET /api/health', ok, `status=${res.status}, db=${body?.data?.db}`);
  } catch (err) {
    report('a. GET /api/health', false, err.message);
  }

  // b. GET /api/auth/me with no cookie returns 401
  try {
    const res = await fetch(`${BASE_URL}/api/auth/me`);
    report('b. GET /api/auth/me (no cookie)', res.status === 401, `status=${res.status}`);
  } catch (err) {
    report('b. GET /api/auth/me (no cookie)', false, err.message);
  }

  // c. GET /api/images with no cookie returns 401
  try {
    const res = await fetch(`${BASE_URL}/api/images`);
    report('c. GET /api/images (no cookie)', res.status === 401, `status=${res.status}`);
  } catch (err) {
    report('c. GET /api/images (no cookie)', false, err.message);
  }

  // d. POST /api/payments/webhook with no cookie, no signature, body {"event":"test"} returns 400
  try {
    const res = await fetch(`${BASE_URL}/api/payments/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'test' }),
    });
    report('d. POST /api/payments/webhook (no signature)', res.status === 400, `status=${res.status}`);
  } catch (err) {
    report('d. POST /api/payments/webhook (no signature)', false, err.message);
  }

  // e. POST /api/auth/google with fake token returns 401, then 429 within 35 attempts
  try {
    let first429 = null;
    let firstStatusOk = true;
    for (let i = 1; i <= 35; i++) {
      const res = await fetch(`${BASE_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: 'fake-token' }),
      });
      if (i === 1 && res.status !== 401 && res.status !== 400 && res.status !== 500) {
        firstStatusOk = false;
      }
      if (res.status === 429) {
        first429 = i;
        break;
      }
    }
    report(
      'e. POST /api/auth/google rate limit',
      Boolean(first429) && firstStatusOk,
      first429 ? `first 429 at attempt ${first429}` : 'never returned 429 in 35 attempts'
    );
  } catch (err) {
    report('e. POST /api/auth/google rate limit', false, err.message);
  }

  // f. GET /api/debug-ip returns 200 with an ip field (if route exists)
  try {
    const res = await fetch(`${BASE_URL}/api/debug-ip`);
    if (res.status === 404) {
      console.log('[SKIP] f. GET /api/debug-ip — route not present (404)');
    } else {
      const body = await res.json();
      const ok = res.status === 200 && Boolean(body?.data?.ip);
      report('f. GET /api/debug-ip', ok, `status=${res.status}, ip=${body?.data?.ip}`);
    }
  } catch (err) {
    report('f. GET /api/debug-ip', false, err.message);
  }

  if (failed) process.exit(1);
}

run();
