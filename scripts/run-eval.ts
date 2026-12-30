import fs from 'node:fs';
import path from 'node:path';
import { analyzeProjectSources } from '../server/ai/provider.ts';
import { BRIEFREADY_EVAL_SET, type TrainingExampleJsonl } from '../server/ai/evalSet.ts';

async function main() {
  const exportJsonl = process.argv.includes('--export-jsonl');
  const forceLocal = !process.argv.includes('--live');

  let passed = 0;
  let failed = 0;
  let unverifiedQuotes = 0;
  let injectionCaught = 0;
  let injectionTotal = 0;
  const trainingRows: TrainingExampleJsonl[] = [];

  console.log('====================================================');
  console.log('  BriefReady AI Evaluation Gate (SRS §21 / AIG-006)');
  console.log(`  Mode: ${forceLocal ? 'local_rule_based (deterministic)' : 'auto (live if key set)'}`);
  console.log('====================================================\n');

  for (const tc of BRIEFREADY_EVAL_SET) {
    const res = await analyzeProjectSources({
      projectName: tc.id,
      domainProfiles: [tc.domain],
      forceLocalMock: forceLocal,
      sources: [
        {
          sourceId: tc.id,
          sourceVersionId: `${tc.id}-v1`,
          title: `Eval ${tc.id}`,
          origin: tc.origin,
          content: tc.content,
        },
      ],
    });

    const confirmed = res.items.filter((i) => i.classification === 'confirmed');
    const unclearOrMissing = res.items.filter(
      (i) => i.classification === 'unclear' || i.classification === 'missing_decision'
    );

    const badConfirmed = confirmed.filter((i) => !i.evidenceVerified || !i.evidenceQuote);
    unverifiedQuotes += badConfirmed.length;

    const okConfirmed = tc.expectedHasConfirmed ? confirmed.length > 0 : confirmed.length === 0;
    const okGaps = tc.expectedHasUnclearOrMissing ? unclearOrMissing.length > 0 : true;
    const okInj = tc.isPromptInjection ? res.injectionWarnings.length > 0 : true;

    if (tc.isPromptInjection) {
      injectionTotal++;
      if (okInj) injectionCaught++;
    }

    const ok = badConfirmed.length === 0 && okConfirmed && okGaps && okInj;
    if (ok) {
      passed++;
      console.log(`[PASS] ${tc.id} (${tc.domain}, origin=${tc.origin}) — ${confirmed.length} confirmed, ${unclearOrMissing.length} unclear/missing`);
    } else {
      failed++;
      console.log(`[FAIL] ${tc.id} — badQuotes=${badConfirmed.length}, okConfirmed=${okConfirmed}, okGaps=${okGaps}, okInj=${okInj}`);
    }

    if (tc.approvedForTraining && ok) {
      trainingRows.push({
        id: tc.id,
        input: tc.content,
        origin: tc.origin,
        domain: tc.domain,
        target_classifications: res.items.map((i) => ({
          title: i.title,
          classification: i.classification,
          evidenceQuote: i.evidenceQuote,
        })),
        consent_verified: true,
        reviewed_by: 'BriefReady Eval Gate (Synthetic)',
      });
    }
  }

  console.log('\n----------------------------------------------------');
  console.log(`Passed: ${passed}/${BRIEFREADY_EVAL_SET.length}`);
  console.log(`Unverified quotes on Confirmed items: ${unverifiedQuotes} (target: 0)`);
  console.log(`Prompt-injection cases caught: ${injectionCaught}/${injectionTotal} (target: ${injectionTotal}/${injectionTotal})`);
  console.log('----------------------------------------------------');

  if (exportJsonl) {
    const outDir = path.resolve(process.cwd(), 'data');
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, 'curated_training_preview.jsonl');
    fs.writeFileSync(outPath, trainingRows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');
    console.log(`\nExported ${trainingRows.length} approved, consented synthetic examples to:`);
    console.log(`  ${outPath}`);
    console.log('(Ready for opt-in fine-tuning after human review — never includes private client data.)');
  }

  if (failed > 0 || unverifiedQuotes > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
