import * as Koa from 'koa';
import * as http from 'http';
import { oas } from '../src';

test('validates cookie parameters against the request cookies', async () => {
  const app = new Koa();
  app.use(
    await oas({
      spec: {
        openapi: '3.0.0',
        info: { title: 'test', version: '1' },
        paths: {
          '/a': {
            get: {
              parameters: [{ name: 'sid', in: 'cookie', required: true, schema: { type: 'string' } }],
              responses: { '200': { description: 'ok' } }
            }
          }
        }
      }
    })
  );
  app.use(ctx => {
    ctx.body = 'ok';
  });

  const server = app.listen(0);
  const status = await new Promise(resolve => {
    const { port } = server.address() as any;
    http.get({ port, path: '/a', headers: { cookie: 'other=1; sid=abc' } }, res => {
      res.resume();
      resolve(res.statusCode);
    });
  });
  server.close();

  expect(status).toBe(200);
});
