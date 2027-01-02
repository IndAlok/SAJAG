const jwt = require('jsonwebtoken');

const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let certs = {};
let expiresAt = 0;

const getCerts = async () => {
  if (Date.now() < expiresAt) return certs;

  const response = await fetch(CERTS_URL, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Firebase certificates: ${response.status}`);

  certs = await response.json();
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get('cache-control'))?.[1]) || 3600;
  expiresAt = Date.now() + maxAge * 1000;
  return certs;
};

const isFirebaseToken = (token) =>
  Boolean(jwt.decode(token)?.iss?.startsWith?.('https://securetoken.google.com/'));

const verifyFirebaseToken = async (token) => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error('FIREBASE_PROJECT_ID is not set');

  const { kid } = jwt.decode(token, { complete: true }).header;
  const cert = (await getCerts())[kid];
  if (!cert) throw new Error('unknown Firebase key');

  const { sub, email } = jwt.verify(token, cert, {
    algorithms: ['RS256'],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });
  if (!sub) throw new Error('Firebase token without a user');
  return { id: `firebase:${sub}`, email };
};

module.exports = { isFirebaseToken, verifyFirebaseToken };
