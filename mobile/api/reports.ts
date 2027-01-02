/**
 * Queue report endpoints. CONSUMES Role 2.
 * Wrapper owner: Role 3. Endpoint owner: Role 2.
 */
import { api } from './client';
import { toReportRequest, toReportResponse } from './mapping';
import { USE_MOCKS } from '@/constants/config';
import { mockReports } from '@/mocks';
import type { ReportDraft, ReportResponse, ReportResponseDto } from '@/types';

/** POST /api/v1/reports */
export async function submitReport(
  draft: ReportDraft,
  signal?: AbortSignal,
): Promise<ReportResponse> {
  const body = toReportRequest(draft);
  if (USE_MOCKS) return toReportResponse(await mockReports.submit(body));
  const dto = await api.post<ReportResponseDto>('/reports', body, signal);
  return toReportResponse(dto);
}
