import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('IncidentOS API (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let viewerToken: string;
  let serviceId: string;
  let incidentId: string;

  beforeAll(async () => {
    process.env.DISABLE_QUEUES = 'true';
    process.env.OTEL_ENABLED = 'false';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    const adminLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'alex.chen@incidentos.dev', password: 'IncidentOS!2026' });
    adminToken = adminLogin.body.accessToken;

    const viewerLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'viewer@incidentos.dev', password: 'IncidentOS!2026' });
    viewerToken = viewerLogin.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('ok');
  });

  it('GET /api/status-page/public is accessible without auth', async () => {
    const res = await request(app.getHttpServer()).get('/api/status-page/public').expect(200);
    expect(Array.isArray(res.body.services)).toBe(true);
    serviceId = res.body.services[0].id;
  });

  it('POST /api/incidents enforces RBAC for VIEWER', async () => {
    await request(app.getHttpServer())
      .post('/api/incidents')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ title: 'Unauthorized test', severity: 'SEV3', serviceId })
      .expect(403);
  });

  it('creates, updates, and resolves an incident', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/incidents')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'E2E API latency regression',
        severity: 'SEV2',
        serviceId,
        impactScope: '5% of requests delayed',
      })
      .expect(201);
    incidentId = created.body.id;
    expect(created.body.key).toMatch(/^INC-\d+$/);

    const updated = await request(app.getHttpServer())
      .patch(`/api/incidents/${incidentId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'RESOLVED', note: 'Rolled back canary' })
      .expect(200);
    expect(updated.body.status).toBe('RESOLVED');
  });

  it('POST /api/alerts/webhook deduplicates identical fingerprints', async () => {
    const fp = `e2e-fp-${Date.now()}`;
    const first = await request(app.getHttpServer())
      .post('/api/alerts/webhook')
      .send({ title: 'HighErrorRate', severity: 'SEV3', serviceSlug: 'checkout-api', fingerprint: fp })
      .expect(201);
    expect(first.body.deduplicated).toBe(false);

    const second = await request(app.getHttpServer())
      .post('/api/alerts/webhook')
      .send({ title: 'HighErrorRate', severity: 'SEV3', serviceSlug: 'checkout-api', fingerprint: fp })
      .expect(201);
    expect(second.body.deduplicated).toBe(true);
  });
});
