import { ulid, monotonicFactory } from 'ulid'
const monotonic = monotonicFactory()
export function newId(): string {
  return monotonic()
}
