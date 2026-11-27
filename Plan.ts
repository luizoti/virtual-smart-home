import { IS_PRIVATE, PRIVATE_DEVICE_LIMIT } from './privateConfig'

export enum PlanName {
  FREE = 'free',
  PRO = 'pro',
}

export class Plan {
  public readonly allowedDeviceCount: number
  public readonly asRetrievable: boolean

  constructor(public readonly planName: PlanName) {
    // No fork privado FREE e PRO têm a mesma política: os nomes existem apenas
    // para compatibilidade com registros e clientes antigos.
    if (IS_PRIVATE) {
      this.allowedDeviceCount = PRIVATE_DEVICE_LIMIT
      this.asRetrievable = true
      return
    }

    switch (planName) {
      case PlanName.PRO:
        this.allowedDeviceCount = 200
        this.asRetrievable = true
        break
      case PlanName.FREE:
      default:
        this.allowedDeviceCount = 7
        this.asRetrievable = false
    }
  }
}

//normaliza o registro do usuário sem depender do valor legado no DynamoDB
export function applyPrivatePlan<
  T extends { plan?: string; allowedDeviceCount?: number }
>(record: T): T {
  if (IS_PRIVATE) {
    record.plan = PlanName.PRO
    record.allowedDeviceCount = new Plan(PlanName.PRO).allowedDeviceCount
    return record
  }

  record.plan = record.plan ?? PlanName.FREE

  if (!record.allowedDeviceCount) {
    record.allowedDeviceCount = new Plan(record.plan as PlanName).allowedDeviceCount
  }

  return record
}
