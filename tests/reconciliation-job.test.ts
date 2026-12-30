import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { orderRecipients } from '../src/lib/order-email';

test('job only runs for the designated workflow; errors and missing orders never report success', async () => {
  const claims = {
    repository_id: '1301129747', repository_owner_id: '305312626',
    workflow_ref: 'chris0306chen/reachprojector-web/.github/workflows/reconcile-orders.yml@refs/heads/main',
    ref: 'refs/heads/main', event_name: 'pull_request',
  };
  const jobs: {POST?: (request:Request) => Promise<Response>} = {};
  let checks = 0;
  let matches: string[] | undefined = [];
  const mail: string[] = [];
  const imports: Record<string, unknown> = {
    '@/lib/order-email': { orderRecipients },
    jose: { createRemoteJWKSet: () => ({}), jwtVerify: async () => ({ payload: claims }) },
    '@/lib/reconcile-orders': { reconcileOrders: async () => {
      checks++;
      if (!matches) throw new Error('offline');
      return matches;
    } },
    '@/lib/email': { sendEmail: async (message: {to:string; html:string}) => {
      assert.equal(message.to, 'info@reachtronics.com');
      assert.ok(!message.html.includes('fixture-id'));
      mail.push(message.html);
    } },
  };
  const source = readFileSync('src/app/api/jobs/reconcile-orders/route.ts', 'utf8');
  runInNewContext(ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,
    {exports:jobs, require:(id:string) => imports[id], URL, Response});
  const check = () => jobs.POST!(new Request('https://test.invalid', {headers:{authorization:'Bearer fixture'}}));
  assert.equal((await check()).status, 403);
  claims.event_name = 'schedule';
  claims.ref = 'refs/heads/other';
  assert.equal((await check()).status, 403);
  assert.equal(checks, 0);
  claims.ref = 'refs/heads/main';
  assert.equal((await check()).status, 204);
  assert.equal(mail.length, 0);
  matches = ['fixture-id'];
  assert.equal((await check()).status, 409);
  matches = undefined;
  assert.equal((await check()).status, 503);
  assert.equal(mail.length, 2);
});
