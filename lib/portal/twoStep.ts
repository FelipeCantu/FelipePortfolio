import 'server-only'
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto'
import { kv } from './kv'

/**
 * Two-step sign-in for the portal admin: after the password, a 6-digit code from
 * an authenticator app (standard TOTP, RFC 6238) or one of the single-use backup codes.
 *
 * Off until Felipe turns it on in Settings. If he loses both the phone and the
 * backup codes, deleting the Redis key `portal:admin-two-step` in the Upstash
 * dashboard turns it off again (only someone with the hosting login can do that).
 */
const KEY = 'portal:admin-two-step'
const SETUP_KEY = 'portal:admin-two-step-setup'
const SETUP_SEC = 15 * 60
const PERIOD = 30
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

interface Stored {
  /** changes each time it's turned on, which signs out sessions started without a code */
  id: string
  /** authenticator secret, encrypted with PORTAL_SECRET */
  secret: string
  backup: string[]
  /** last accepted time step, so a code can't be used twice */
  lastStep: number
}

/* ---------- encryption at rest ---------- */
function encKey() {
  const s = process.env.PORTAL_SECRET
  if (!s || s.length < 32) throw new Error('PORTAL_SECRET must be set to a random string of at least 32 characters.')
  return createHash('sha256').update(`admin-two-step:${s}`).digest()
}
function seal(text: string) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', encKey(), iv)
  const body = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url')
}
function unseal(sealed: string) {
  const b = Buffer.from(sealed, 'base64url')
  const d = createDecipheriv('aes-256-gcm', encKey(), b.subarray(0, 12))
  d.setAuthTag(b.subarray(12, 28))
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')
}

/* ---------- TOTP ---------- */
function newSecret() {
  return Array.from(randomBytes(32), (b) => ALPHABET[b & 31]).join('')
}
function decode32(s: string) {
  let bits = 0, value = 0
  const out: number[] = []
  for (const ch of s) {
    value = (value << 5) | ALPHABET.indexOf(ch)
    bits += 5
    if (bits >= 8) {
      bits -= 8
      out.push((value >>> bits) & 255)
      value &= (1 << bits) - 1
    }
  }
  return Buffer.from(out)
}
export function totp(secret: string, step: number) {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(step))
  const h = createHmac('sha1', decode32(secret)).update(msg).digest()
  const at = h[19] & 15
  return String((h.readUInt32BE(at) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}
const stepNow = () => Math.floor(Date.now() / 1000 / PERIOD)
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** The time step this code is valid for (30 seconds either side for clock drift), or null. */
function matchStep(secret: string, code: string, after: number) {
  const n = stepNow()
  for (const s of [n, n - 1, n + 1]) if (s > after && same(totp(secret, s), code)) return s
  return null
}

const clean = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '')
const hashBackup = (code: string) => createHmac('sha256', encKey()).update(clean(code)).digest('hex')

/* ---------- public API ---------- */

/** Id of the current two-step setup, or null when it's off. */
export async function twoStepId() {
  return (await kv().get<Stored>(KEY))?.id ?? null
}

export async function backupCodesLeft() {
  return (await kv().get<Stored>(KEY))?.backup.length ?? 0
}

/** Starts setup and returns the key to add to an authenticator app. Not active until confirmed. */
export async function beginTwoStep() {
  const secret = newSecret()
  await kv().set(SETUP_KEY, seal(secret))
  await kv().expire(SETUP_KEY, SETUP_SEC)
  return { secret, uri: `otpauth://totp/${encodeURIComponent('Felipe portal:admin')}?secret=${secret}&issuer=${encodeURIComponent('Felipe portal')}` }
}

/** Turns it on once the app shows a correct code. Returns the backup codes, shown once. */
export async function confirmTwoStep(code: string) {
  const sealed = await kv().get<string>(SETUP_KEY)
  if (!sealed) return { error: 'This setup ran out of time. Start again.' }
  const secret = unseal(sealed)
  const step = matchStep(secret, clean(code), 0)
  if (!step) return { error: 'That code didn’t match. Wait for a new one and try again.' }
  const codes = Array.from({ length: 8 }, () => {
    const c = Array.from(randomBytes(10), (b) => ALPHABET[b & 31]).join('')
    return `${c.slice(0, 5)}-${c.slice(5)}`
  })
  const id = randomBytes(9).toString('base64url')
  await kv().set(KEY, { id, secret: seal(secret), backup: codes.map(hashBackup), lastStep: step } satisfies Stored)
  await kv().del(SETUP_KEY)
  return { id, codes }
}

/** Checks an authenticator or backup code, and uses it up. Returns the setup id when it's right. */
export async function checkTwoStep(input: string) {
  const stored = await kv().get<Stored>(KEY)
  if (!stored) return null
  const code = clean(input)
  if (/^\d{6}$/.test(code)) {
    const step = matchStep(unseal(stored.secret), code, stored.lastStep)
    if (!step) return null
    await kv().set(KEY, { ...stored, lastStep: step })
    return stored.id
  }
  const hash = hashBackup(code)
  if (!stored.backup.some((b) => same(b, hash))) return null
  await kv().set(KEY, { ...stored, backup: stored.backup.filter((b) => b !== hash) })
  return stored.id
}

export const turnOffTwoStep = () => kv().del(KEY)
