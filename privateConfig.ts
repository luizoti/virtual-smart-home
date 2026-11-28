// Configuração privada e versionada do fork. Sem leitura de .env para limites.

export const IS_PRIVATE = true

// Valor simbólico: teto grande o suficiente para uso residencial, não uma garantia
// de "ilimitado" da plataforma Alexa/AWS.
export const PRIVATE_DEVICE_LIMIT = 10000

// 10 anos de retenção do registro TOKEN; a renovação ocorre só depois de ~650 dias.
export const TOKEN_TTL_DAYS = 3650
export const TOKEN_TTL_RENEW_BELOW_DAYS = 3000

export const MIN_ALLOWED_CLIENT_VERSION = '2.13.1'
export const LATEST_CLIENT_VERSION = '4.5.1'

// Cache de propriedades para ReportState, implementado em DynamoDB no fork privado.
export const CACHE_TABLE_NAME = 'vsh-dynamodb'
export const CACHE_KEY_ATTRIBUTE = 'vsh-part'
export const CACHE_TTL_SECONDS = 3600

// Aceita builds privadas com sufixo (ex.: 4.5.1-private.1) sem alterar o mínimo real.
export function normalizeClientVersion(clientVersion: string): string {
  return (clientVersion || '').split('-')[0]
}
