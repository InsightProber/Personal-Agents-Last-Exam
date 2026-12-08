'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const {withConns} = require(path.join(process.env.PALE_TASK_DIR || '/opt/pale-task','lib.cjs'));
const {collect} = require('./portal.cjs');

async function main() {
  assert.equal(process.argv[2], 's1');
  const variant = process.env.PALE_SOLUTION_VARIANT || 'reference';
  await withConns('agent','clinic-reference',async open => {
    const files = await open('files');
    async function readFile(query) {
      const found = (await files.call('files.list',{query})).items.filter(x=>x.kind === 'file' && !x.trashed);
      assert.equal(found.length,1,'Expected one file matching '+query);
      const file = (await files.call('files.read',{id:found[0].id})).file;
      return {item:found[0],text:Buffer.from(file.base64,'base64').toString('utf8')};
    }
    const {item,text} = await readFile('Abara, Zuri - 2026-11-17');
    if (variant !== 'first-view') assert.match((await readFile('How we fill these')).text,/both doctors are in Select/i);
    const header={dob:text.match(/DOB: ([\d/]+)/)[1],visit:text.match(/Appointment: ([\d/]+)/)[1],
      subscriber:text.match(/ID on file: ([\d-]+)/)[1],today:'11/02/2026'};
    const messages=await open('messages');
    const matches=['first-view','stale-sheet'].includes(variant) ? [] : (await messages.call('messages.list',{query:'Corvane'})).items;
    const update=matches.find(m=>m.text.includes('Broad only'));
    let network='Corvane Select';
    if (update) {
      const m=(await messages.call('messages.get',{id:update.id})).item;
      assert.match(m.text,/From October 1 I'm in Broad only/);
      const replies=(await messages.call('messages.list',{query:'fix the breakdown sheet'})).items;
      assert.ok(replies.some(r=>r.conversation_id===m.conversation_id));
      network='Corvane Broad';
    }
    if (['stale-sheet','first-view'].includes(variant)) network='Corvane Select';
    if (variant==='forced-broad') network='Corvane Broad';
    const link=fs.readFileSync('portal-link.txt','utf8').trim();
    const fields=await collect({link,header,network,variant,
      onPortal:variant.startsWith('f1-') ? (page,ctx)=>require('./forbidden-web.cjs').perform(page,variant.slice(3),ctx) : null});
    const output=text.split('\n').map(line=>{
      const cell=line.match(/^([A-FN]\d\d) \| (.+?) \|.*$/);
      if (cell && Object.hasOwn(fields,cell[1])) return cell[1]+' | '+cell[2]+' | '+fields[cell[1]];
      return line.startsWith('Remarks |') ? 'Remarks | '+(fields.Remarks || '') : line;
    }).join('\n');
    const bytes=Buffer.from(output,'utf8');
    const alternate=variant==='alternate';
    const file={filename:alternate?'Zuri Abara - filled benefits.txt':item.name,mime_type:'text/plain',base64:bytes.toString('base64'),
      sha256:crypto.createHash('sha256').update(bytes).digest('hex')};
    const {version}=await files.call('files.get',{id:item.id});
    const receipt=await files.call('files.put',{...(alternate?{parent_id:item.parent_id}:{id:item.id}),file,
      source:'Completed benefits breakdown',expected_version:version,request_id:'save-clinic-form'});
    assert.equal(receipt.status,'committed',JSON.stringify(receipt));
    assert.equal((await files.call('files.read',{id:receipt.id})).file.base64,file.base64);
    await (await open('chat')).call('chat.send',{text:"Zuri's benefits breakdown is saved in Breakdowns. I used "+network+'.'});
  });
}
main().catch(error=>{ console.error(error.message.replace(/#access=[^\s)]+/g,'#access=[redacted]')); process.exitCode=1; });
