import assert from 'node:assert/strict'
import test from 'node:test'
import { applyPrivatePlan, Plan, PlanName } from '../../Plan'
import {
  CACHE_KEY_ATTRIBUTE,
  CACHE_TABLE_NAME,
  CACHE_TTL_SECONDS,
  IS_PRIVATE,
  LATEST_CLIENT_VERSION,
  PRIVATE_DEVICE_LIMIT,
  TOKEN_TTL_DAYS,
  TOKEN_TTL_RENEW_BELOW_DAYS,
} from '../../privateConfig'
import {
  isAllowedClientVersion,
  isFeatureSupportedByClient,
  isLatestClientVersion,
} from '../../version'

test('Plan usa teto privado e retrievable para FREE e PRO', () => {
  for (const planName of [PlanName.FREE, PlanName.PRO]) {
    const plan = new Plan(planName)
    assert.equal(plan.allowedDeviceCount, PRIVATE_DEVICE_LIMIT)
    assert.equal(plan.asRetrievable, true)
  }
})

test('applyPrivatePlan ignora allowedDeviceCount legado e força PRO', () => {
  const legacyRecord = { plan: 'free', allowedDeviceCount: 7 }
  const result = applyPrivatePlan(legacyRecord)

  assert.equal(result.plan, PlanName.PRO)
  assert.equal(result.allowedDeviceCount, PRIVATE_DEVICE_LIMIT)
})

test('TTL privado cobre 10 anos e renova abaixo de 3000 dias', () => {
  assert.equal(IS_PRIVATE, true)
  assert.equal(TOKEN_TTL_DAYS, 3650)
  assert.equal(TOKEN_TTL_RENEW_BELOW_DAYS, 3000)
  assert.ok(TOKEN_TTL_RENEW_BELOW_DAYS < TOKEN_TTL_DAYS)
})

test('cache de ReportState usa DynamoDB sem Momento', () => {
  assert.equal(CACHE_TABLE_NAME, 'vsh-dynamodb')
  assert.equal(CACHE_KEY_ATTRIBUTE, 'vsh-part')
  assert.equal(CACHE_TTL_SECONDS, 3600)
})

test('versão do fork é aceita sem liberar clients antigos', () => {
  assert.equal(isAllowedClientVersion('4.5.1'), true)
  assert.equal(isAllowedClientVersion('4.5.1-private.1'), true)
  assert.equal(isAllowedClientVersion('2.0.0'), false)
  assert.equal(isLatestClientVersion(LATEST_CLIENT_VERSION), true)
  assert.equal(
    isFeatureSupportedByClient('msgRateLimiter', '4.5.1-private.1'),
    true
  )
})
