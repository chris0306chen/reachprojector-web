// Only the disposable CI service. Roll back everything, including schema changes.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { Client } = require('pg');
const db = new Client({ connectionString: 'postgres://postgres:isolated-test-only@127.0.0.1:55477/payment_sandbox' });
async function check() {
  await db.connect();
  assert.equal((await db.query('select current_database() as db')).rows[0].db, 'payment_sandbox');
  const sql = readFileSync('scripts/migration-customer-reviews.sql', 'utf8');
  await db.query('BEGIN');
  try {
    await db.query('CREATE ROLE anon; CREATE ROLE authenticated; CREATE TABLE users (id uuid PRIMARY KEY)');
    await db.query(sql);
    await db.query(sql);
    for (const role of ['anon', 'authenticated']) {
      for (const table of ['review_transactions','review_invitations','reviews','review_media','review_responses']) {
        const {rows} = await db.query("select has_table_privilege($1, $2, 'SELECT,INSERT,UPDATE,DELETE') as allowed", [role,table]);
        assert.equal(rows[0].allowed, false);
      }
    }
    const tx = (await db.query("insert into review_transactions(source_channel,sale_channel,external_reference,verified_at) values('manual','manual','ci-only',now()) returning id")).rows[0].id;
    const invite = (await db.query("insert into review_invitations(review_transaction_id,token_hash,expires_at) values($1,'fixture-only',now()+interval '1 hour') returning id",[tx])).rows[0].id;
    const insert = () => db.query("insert into reviews(review_transaction_id,invitation_id,review_type,source_channel,service_rating,title,body,display_name,country) values($1,$2,'company','manual',1,'CI','CI','CI','CI')",[tx,invite]);
    await db.query('SAVEPOINT initial');
    await db.query("update review_invitations set expires_at=now()-interval '1 day'");
    await assert.rejects(insert(), {code:'P0001'});
    await db.query('ROLLBACK TO initial');
    await insert();
    assert.equal((await db.query('select status from review_invitations')).rows[0].status, 'used');
    await assert.rejects(insert(), {code:'P0001'});
  } finally {
    await db.query('ROLLBACK');
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.end());
