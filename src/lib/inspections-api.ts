
import { apiRequest } from "@/lib/api";
import type { InspectionRecord } from "@/types/inspection";

export type InspectionPayload = Omit<
  InspectionRecord,
  "id" | "createdAt"
>;

const BASE_URL = "/api/inspections";

export function getInspections(
  signal?: AbortSignal
): Promise<InspectionRecord[]> {
  return apiRequest<InspectionRecord[]>(BASE_URL, {
    signal,
  });
}

export function getInspection(
  id: string
): Promise<InspectionRecord> {
  return apiRequest<InspectionRecord>(
    `${BASE_URL}/${encodeURIComponent(id)}`
  );
}

export function createInspection(
  data: InspectionPayload
): Promise<InspectionRecord> {
  return apiRequest<InspectionRecord>(BASE_URL, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateInspection(
  id: string,
  data: InspectionPayload
): Promise<InspectionRecord> {
  return apiRequest<InspectionRecord>(
    `${BASE_URL}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}

export function deleteInspection(
  id: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `${BASE_URL}/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
}
