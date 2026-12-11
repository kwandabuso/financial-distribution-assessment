import {test} from 'node:test';import assert from 'node:assert/strict';import { cents, expected } from '../../src/reconciliation/financialCalculator.mjs';
import { reconcile } from '../../src/reconciliation/distributionValidator.mjs';
test('exact cents and rounding',()=>{assert.equal(expected(cents('5250.75'),'0.02'),514574n);assert.equal(expected(cents('999.99'),'0.02'),97999n);assert.equal(expected(cents('-200.00'),'0.02'),-19600n);assert.equal(expected(1n,'0.5'),1n);assert.equal(expected(-1n,'0.5'),-1n);assert.throws(()=>cents('bad'));});
const s={client_id:'A',client_name:'A',source_amount:'100.00',fee_pct:'0.02',expected_net_amount:'98.00',line:2};const o={client_id:'A',client_name:'A',distributed_amount:'98.00',status:'COMPLETED',line:2};
test('matching, missing, duplicate and unexpected',()=>{assert.deepEqual(reconcile([s],[o])[0].issues,[]);assert.deepEqual(reconcile([s],[])[0].issues,['Missing distribution']);assert.deepEqual(reconcile([s],[o,o])[0].issues,['Duplicate distribution']);assert.deepEqual(reconcile([],[o])[0].issues,['Unexpected distribution']);});
test('one cent and independent source calculation',()=>{assert.deepEqual(reconcile([s],[{...o,distributed_amount:'97.99'}])[0].issues,['Potential rounding discrepancy']);assert.ok(reconcile([{...s,expected_net_amount:'97.00'}],[o])[0].issues.includes('Source calculation mismatch'));});
test('negative and zero distributions',()=>{
 const neg={...s,source_amount:'-200.00',expected_net_amount:'-196.00'};
 assert.deepEqual(reconcile([neg],[{...o,distributed_amount:'0.00'}])[0].issues,['Negative amount mismatch']);
 assert.deepEqual(reconcile([neg],[{...o,distributed_amount:'-196.00'}])[0].issues,[]);
 assert.deepEqual(reconcile([{...s,source_amount:'0.00',expected_net_amount:'0.00'}],[{...o,distributed_amount:'0.00'}])[0].issues,[]);
});
test('duplicate source and malformed data',()=>{
 assert.ok(reconcile([s,s],[o])[0].issues.includes('Duplicate source'));
 assert.throws(()=>reconcile([s],[{...o,distributed_amount:'98.001'}]));
 assert.throws(()=>expected(100n,'2'));
});
test('ordinary mismatch and order independence',()=>{
 assert.deepEqual(reconcile([s],[{...o,distributed_amount:'97.00'}])[0].issues,['Amount mismatch']);
 const s2={...s,client_id:'B'},o2={...o,client_id:'B'};
 assert.ok(reconcile([s,s2],[o2,o]).every(r=>r.issues.length===0));
});
