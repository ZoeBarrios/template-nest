import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';

// Necesita el MySQL del .env. Cada corrida usa emails nuevos y borra solo sus tareas.
const run = Date.now();
const account = (name: string) => ({
  email: `${name}-${run}@example.com`,
  username: name,
  password: 'clave-segura',
});

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  const agent = () => request.agent(app.getHttpServer());

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication({ logger: false });
    setupApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('pide sesión en las rutas privadas', async () => {
    const res = await agent().get('/tasks').expect(401);
    expect(res.body).toMatchObject({ code: 'UNAUTHORIZED' });
  });

  it('indica qué campo es inválido', async () => {
    const res = await agent()
      .post('/auth/register')
      .send({ ...account('ana'), email: 'no-es-un-email' })
      .expect(422);
    expect(res.body.details).toEqual([
      { field: 'email', errors: ['Ingresá un email válido.'] },
    ]);
  });

  it('registra, mantiene la sesión con la cookie y la cierra', async () => {
    const web = agent();
    const res = await web
      .post('/auth/register')
      .send(account('web'))
      .expect(201);
    expect(res.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(res.body).not.toHaveProperty('token');

    const status = await web.get('/auth/check-status').expect(200);
    expect(status.body.user.username).toBe('web');
    expect(status.body).not.toHaveProperty('token');

    await agent().post('/auth/register').send(account('web')).expect(409);
    await web.post('/auth/logout').expect(204);
    await web.get('/auth/check-status').expect(401);
  });

  it('acepta el token como Bearer', async () => {
    await agent().post('/auth/register').send(account('mobile')).expect(201);
    const { email, password } = account('mobile');
    const login = await agent()
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    const status = await agent()
      .get('/auth/check-status')
      .auth(login.body.token as string, { type: 'bearer' })
      .expect(200);
    expect(status.body.token).toEqual(expect.any(String));
  });

  it('cada cuenta ve y modifica solo sus tareas', async () => {
    const ana = agent();
    const beto = agent();
    await ana.post('/auth/register').send(account('tareas-a')).expect(201);
    await beto.post('/auth/register').send(account('tareas-b')).expect(201);

    const { body: task } = await ana
      .post('/tasks')
      .send({ title: '  Probar el template ' })
      .expect(201);
    expect(task).toMatchObject({ title: 'Probar el template', done: false });
    expect(task).not.toHaveProperty('userId');

    expect((await beto.get('/tasks').expect(200)).body).toEqual([]);
    await beto.patch(`/tasks/${task.id}`).send({ done: true }).expect(404);
    await beto.delete(`/tasks/${task.id}`).expect(404);

    const updated = await ana
      .patch(`/tasks/${task.id}`)
      .send({ done: true })
      .expect(200);
    expect(updated.body.done).toBe(true);
    await ana.delete(`/tasks/${task.id}`).expect(204);
    expect((await ana.get('/tasks')).body).toEqual([]);
  });
});
