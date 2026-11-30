import { CheckCircle2, Play, Terminal, XCircle } from 'lucide-react';
import { useState } from 'react';
import { apiGet, getReadableErrorMessage } from '@/api/client';
import { ENDPOINT_REGISTRY, EndpointDescriptor } from '@/api/endpoints';
import { buildDateQueryParams } from '@/api/params';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useGlobalDateRange } from '@/hooks/useGlobalDateRange';
import { env } from '@/lib/env';

interface ProbeResult {
  status: 'idle' | 'loading' | 'ok' | 'error';
  durationMs?: number;
  data?: unknown;
  error?: string;
}

export function ApiInspectorPage() {
  const range = useGlobalDateRange();
  const [selectedId, setSelectedId] = useState<string>(ENDPOINT_REGISTRY[0].id);
  const [results, setResults] = useState<Record<string, ProbeResult>>({});

  const selectedEndpoint =
    ENDPOINT_REGISTRY.find((e) => e.id === selectedId) ?? ENDPOINT_REGISTRY[0];

  const probeEndpoint = async (ep: EndpointDescriptor) => {
    setSelectedId(ep.id);
    setResults((prev) => ({ ...prev, [ep.id]: { status: 'loading' } }));
    const start = performance.now();
    try {
      const params = ep.usesDateRange ? buildDateQueryParams(range) : undefined;
      const raw = await apiGet(ep.path, params);
      const durationMs = Math.round(performance.now() - start);
      setResults((prev) => ({
        ...prev,
        [ep.id]: { status: 'ok', durationMs, data: raw },
      }));
    } catch (err) {
      const durationMs = Math.round(performance.now() - start);
      setResults((prev) => ({
        ...prev,
        [ep.id]: { status: 'error', durationMs, error: getReadableErrorMessage(err) },
      }));
    }
  };

  const activeResult = results[selectedEndpoint.id];

  return (
    <div className="space-y-4">
      <Card className="border-olive-200 bg-olive-50/70 dark:border-olive-900/50 dark:bg-olive-950/30">
        <div className="flex items-start gap-2.5">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-olive-700 dark:text-olive-400" />
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-bold text-olive-900 dark:text-olive-100">
              Dev-Only API Inspector
            </p>
            <p className="mt-0.5 text-olive-800/80 dark:text-olive-300/80">
              Base: <code className="font-mono">{env.apiBaseUrl || '(relative)'}</code> · Mode:{' '}
              <strong>{env.useMocks ? 'MOCKS' : 'LIVE API'}</strong> · Dates:{' '}
              <code className="font-mono">
                {range.fromDate} → {range.toDate}
              </code>
            </p>
          </div>
        </div>
      </Card>

      {/* Endpoint Picker */}
      <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
        <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
          {ENDPOINT_REGISTRY.map((ep) => {
            const res = results[ep.id];
            const isSelected = ep.id === selectedId;
            return (
              <div
                key={ep.id}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 ${
                  isSelected ? 'bg-olive-50/60 dark:bg-olive-950/40' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(ep.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="slate">{ep.group}</Badge>
                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {ep.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                    {ep.method} {ep.path}
                  </p>
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  {res?.status === 'ok' && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  )}
                  {res?.status === 'error' && <XCircle className="h-4 w-4 text-red-600" />}
                  <button
                    type="button"
                    onClick={() => void probeEndpoint(ep)}
                    className="tap-press inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-olive-600 px-3 text-xs font-semibold text-white hover:bg-olive-700"
                  >
                    <Play className="h-3 w-3" />
                    Hit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Raw JSON Output */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
              {selectedEndpoint.label}
            </h2>
            <p className="truncate font-mono text-[11px] text-slate-500">
              {selectedEndpoint.path}
            </p>
          </div>
          {activeResult?.durationMs !== undefined && (
            <Badge variant={activeResult.status === 'ok' ? 'emerald' : 'red'}>
              {activeResult.durationMs} ms
            </Badge>
          )}
        </div>

        <div className="mt-3 max-h-96 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
          {!activeResult || activeResult.status === 'idle' ? (
            <span className="text-slate-400">Tap &quot;Hit&quot; on any endpoint to inspect raw JSON.</span>
          ) : activeResult.status === 'loading' ? (
            <span className="text-olive-300">Fetching response…</span>
          ) : activeResult.status === 'error' ? (
            <span className="text-red-400">Error: {activeResult.error}</span>
          ) : (
            <pre>{JSON.stringify(activeResult.data, null, 2)}</pre>
          )}
        </div>
      </Card>
    </div>
  );
}
