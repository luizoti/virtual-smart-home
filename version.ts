import * as semver from 'semver'
import {
  LATEST_CLIENT_VERSION,
  MIN_ALLOWED_CLIENT_VERSION,
  normalizeClientVersion,
} from './privateConfig'

const features = {
  reportState: '>=2.2.0',
  provision: '>=2.8.0',
  msgRateLimiter: '>=2.12.0',
}

function satisfies(clientVersion: string, range: string): boolean {
  // Normalização central: cobre handler.ts, handlers/updateState.ts e
  // backendApi.ts sem liberar versões antigas reais.
  return semver.satisfies(normalizeClientVersion(clientVersion), range)
}

export function isAllowedClientVersion(clientVersion: string): boolean {
  return satisfies(clientVersion, `>=${MIN_ALLOWED_CLIENT_VERSION}`)
}

export function isLatestClientVersion(_clientVersion: string): boolean {
  return satisfies(_clientVersion, `>=${LATEST_CLIENT_VERSION}`)
}

export function isFeatureSupportedByClient(
  feature: string,
  clientVersion: string
): boolean {
  if (!features[feature]) {
    return false
  }

  return satisfies(clientVersion, features[feature])
}
