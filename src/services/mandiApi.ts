import type { CommodityApiName, MandiApiResponse, MandiRecord } from '../types/mandi';

export async function fetchMandiPrices(
  commodity: CommodityApiName,
  stateName: string
): Promise<MandiApiResponse> {
  const params = new URLSearchParams({
    commodity,
    state: stateName || 'Telangana',
    limit: '100',
  });

  const response = await fetch(`/api/mandi-prices?${params.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Could not read market price response from server.');
  }

  if (!response.ok) {
    const serverMessage =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Could not retrieve mandi prices right now. Please try again.';
    throw new Error(serverMessage);
  }

  if (!payload || typeof payload !== 'object' || !Array.isArray((payload as { data?: unknown }).data)) {
    throw new Error('Market price data was in an unexpected format.');
  }

  const typed = payload as MandiApiResponse;
  const sortedData = sortRecordsByModalPrice(typed.data);

  return {
    data: sortedData,
    meta: typed.meta,
  };
}

export function sortRecordsByModalPrice(records: MandiRecord[]): MandiRecord[] {
  return [...records].sort((a, b) => {
    const priceA = typeof a.modal_price === 'number' && Number.isFinite(a.modal_price) ? a.modal_price : -1;
    const priceB = typeof b.modal_price === 'number' && Number.isFinite(b.modal_price) ? b.modal_price : -1;
    return priceB - priceA;
  });
}

export function formatRupees(
  value?: number | null,
  fallbackText = 'Not reported'
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallbackText;
  }
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatRetrievedTimestamp(iso?: string): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
