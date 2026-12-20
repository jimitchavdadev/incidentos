import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';

let sdk: NodeSDK | null = null;

export function startTelemetry(): void {
  if (process.env.NODE_ENV === 'test' || process.env.OTEL_ENABLED === 'false') {
    return;
  }
  sdk = new NodeSDK({
    serviceName: process.env.OTEL_SERVICE_NAME || 'incidentos-api',
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-fs': { enabled: false },
      }),
    ],
  });
  sdk.start();
}

export async function stopTelemetry(): Promise<void> {
  if (sdk) {
    await sdk.shutdown();
  }
}
