import type { Property } from './handlers/updateState'
import { docClient } from './db'
import {
  CACHE_KEY_ATTRIBUTE,
  CACHE_TABLE_NAME,
  CACHE_TTL_SECONDS,
} from './privateConfig'
import log = require('log')

function makeCacheKey(thingId: string, endpointId: string): string {
  return `${thingId}.${endpointId}`
}

export async function writeDevicePropsToCache(
  thingId: string,
  endpointId: string,
  properties: Property[]
): Promise<void> {
  const cacheKey = makeCacheKey(thingId, endpointId)

  try {
    await docClient
      .put({
        TableName: CACHE_TABLE_NAME,
        Item: {
          [CACHE_KEY_ATTRIBUTE]: cacheKey,
          properties: JSON.stringify(properties),
          deleteAtUnixTime:
            Math.floor(Date.now() / 1000) + CACHE_TTL_SECONDS,
        },
      })
      .promise()
  } catch (err) {
    log.warn('caching %s failed with error: %s', cacheKey, err.message)
  }
}

export async function readDevicePropsFromCache(
  thingId: string,
  endpointId: string
): Promise<Property[]> {
  const cacheKey = makeCacheKey(thingId, endpointId)

  const result = await docClient
    .get({
      TableName: CACHE_TABLE_NAME,
      Key: { [CACHE_KEY_ATTRIBUTE]: cacheKey },
    })
    .promise()

  if (!result.Item) {
    log.debug('cache miss for %s!', cacheKey)
    throw new Error('cache miss')
  }

  return JSON.parse(result.Item.properties)
}

export async function deleteDevicePropsFromCache(
  thingId: string,
  endpointId: string
): Promise<void> {
  const cacheKey = makeCacheKey(thingId, endpointId)

  try {
    await docClient
      .delete({
        TableName: CACHE_TABLE_NAME,
        Key: { [CACHE_KEY_ATTRIBUTE]: cacheKey },
      })
      .promise()
  } catch (err) {
    log.warn('clearing cache %s failed with error: %s', cacheKey, err.message)
  }
}
