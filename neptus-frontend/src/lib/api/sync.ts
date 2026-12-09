import api from "@/lib/axios";
import { Reading } from "@/lib/db/schema";
import { toApiId } from "@/utils/api-util";

export interface SyncResponse {
  code: string;
  message: string;
  status: number;
}

function requiredNumber(value: number | undefined, fallback = 0): number {
  return Number(value ?? fallback);
}

function formatReadingForBackend(reading: Reading) {
  return {
    id: toApiId(reading.id),
    tanque_id: toApiId(reading.tankId),
    turbidez: requiredNumber(reading.turbidez),
    temperatura: requiredNumber(reading.temperatura),
    ph: requiredNumber(reading.ph),
    oxigenio: requiredNumber(reading.oxigenio),
    amonia: requiredNumber(reading.amonia),
    cor_agua: requiredNumber(reading.cor_agua),
    criado_em: reading.createdAt.toISOString(),
  };
}

export async function syncReadingsBatch(readings: Reading[]): Promise<{
  success: boolean;
  syncedIds: string[];
  failedReadings: Reading[];
}> {
  if (!readings || readings.length === 0) {
    return { success: true, syncedIds: [], failedReadings: [] };
  }

  const { data } = await api.post<{ synced_ids: string[] }>(
    "/v1/leituras/lote",
    readings.map(formatReadingForBackend),
  );
  const syncedIds = data.synced_ids ?? [];
  const syncedIdSet = new Set(syncedIds);
  const failedReadings = readings.filter((reading) => !syncedIdSet.has(reading.id));

  return {
    success: failedReadings.length === 0,
    syncedIds,
    failedReadings,
  };
}

export async function syncPropertyReadings(
  propertyId: string,
  readings: Reading[],
) {
  const propertyReadings = readings.filter((r) => r.propertyId === propertyId);
  return syncReadingsBatch(propertyReadings);
}
