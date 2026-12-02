import { randomUUID } from "node:crypto";

// Earlier automatically sent offers were not marked in the database. Keep their
// existing URLs working, but never render a package offer for new manual inquiries.
const MANUAL_INQUIRY_PREFIX = "manual_";

export function createManualInquiryId(): string {
  return MANUAL_INQUIRY_PREFIX + randomUUID();
}

export function isManualInquiryId(id: string): boolean {
  return id.startsWith(MANUAL_INQUIRY_PREFIX);
}
