import type { Project, Clarification } from '../types';

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function escapeHtml(raw: string): string {
  return String(raw)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function exportMarkdownBrief(project: Project, clarifications: Clarification[]) {
  const openClr = clarifications.filter((c) => c.projectId === project.id && c.status !== 'resolved');
  const lines = [
    `# ${project.name} (${project.baselineVersion})`,
    ``,
    `- **Client:** ${project.client}`,
    `- **Owner:** ${project.owner}`,
    `- **Readiness:** ${project.readiness}%`,
    `- **Lifecycle Stage:** ${project.lifecycleStage} of 7`,
    `- **Target Date:** ${project.dueDate}`,
    ``,
    `## Requirements`,
    ``,
    ...project.requirements.map(
      (r) =>
        `### ${r.code} — ${r.title} \`[${r.status}]\`\n${r.detail}\n- Estimate: ${r.hoursMin}–${r.hoursMax} hrs (${r.complexity})\n- Source: ${r.source}\n`
    ),
    `## Effort & Complexity Estimation`,
    ``,
    ...project.effortItems.map((e) => `- **${e.workstream}:** ${e.hoursMin}–${e.hoursMax} hrs (${e.complexity})`),
    ``,
    `## Technical Compatibility`,
    ``,
    ...project.compatibilityChecks.map((c) => `- **${c.technology}** — ${c.status}: ${c.note}`),
    ``,
    `## Open Clarifications (${openClr.length})`,
    ``,
    ...(openClr.length
      ? openClr.map((c) => `- **${c.code} (${c.reqCode}):** ${c.question} _[${c.status}]_`)
      : ['None open.']),
  ];
  downloadBlob(lines.join('\n'), `${slugify(project.name)}-${project.baselineVersion}.md`, 'text/markdown;charset=utf-8');
}

export function exportJsonPack(project: Project, clarifications: Clarification[]) {
  const payload = {
    exportedAt: new Date().toISOString(),
    generator: 'BriefReady',
    project,
    clarifications: clarifications.filter((c) => c.projectId === project.id),
  };
  downloadBlob(
    JSON.stringify(payload, null, 2),
    `${slugify(project.name)}-${project.baselineVersion}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportCsvMatrix(project: Project) {
  const escape = (val: string | number) => `"${String(val).replaceAll('"', '""')}"`;
  const header = ['Code', 'Title', 'Status', 'Complexity', 'Hours Min', 'Hours Max', 'Source', 'Updated At'];
  const rows = project.requirements.map((r) =>
    [r.code, r.title, r.status, r.complexity, r.hoursMin, r.hoursMax, r.source, r.updatedAt].map(escape).join(',')
  );
  downloadBlob(
    [header.map(escape).join(','), ...rows].join('\n'),
    `${slugify(project.name)}-traceability.csv`,
    'text/csv;charset=utf-8'
  );
}

export function exportDocxHtml(project: Project, clarifications: Clarification[]) {
  const openClr = clarifications.filter((c) => c.projectId === project.id && c.status !== 'resolved');
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${escapeHtml(project.name)} Specification</title>
<style>body{font-family:Arial,sans-serif;color:#172033;max-width:760px;margin:24px auto;line-height:1.5}
h1{font-size:22px;margin-bottom:4px}h2{font-size:16px;margin-top:24px;border-bottom:1px solid #e0e5ed;padding-bottom:4px}
table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #e0e5ed;padding:8px;text-align:left;font-size:13px}
th{background:#f3f5f9}</style></head>
<body>
<h1>${escapeHtml(project.name)} — Client Specification (${escapeHtml(project.baselineVersion)})</h1>
<p><strong>Client:</strong> ${escapeHtml(project.client)} &nbsp;|&nbsp; <strong>Owner:</strong> ${escapeHtml(project.owner)} &nbsp;|&nbsp; <strong>Readiness:</strong> ${project.readiness}%</p>
<h2>Requirements</h2>
<table><thead><tr><th>Code</th><th>Requirement</th><th>Status</th><th>Estimate</th></tr></thead><tbody>
${project.requirements.map((r) => `<tr><td>${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.title)}</strong><br>${escapeHtml(r.detail)}</td><td>${escapeHtml(r.status)}</td><td>${r.hoursMin}–${r.hoursMax} hrs (${escapeHtml(r.complexity)})</td></tr>`).join('')}
</tbody></table>
<h2>Open Clarifications</h2>
<ul>${openClr.length ? openClr.map((c) => `<li><strong>${escapeHtml(c.code)} (${escapeHtml(c.reqCode)}):</strong> ${escapeHtml(c.question)}</li>`).join('') : '<li>No open clarifications.</li>'}</ul>
</body></html>`;
  downloadBlob(html, `${slugify(project.name)}-${project.baselineVersion}.doc`, 'application/msword;charset=utf-8');
}

export function exportPdfPrintBrief(project: Project, clarifications: Clarification[]) {
  const openClr = clarifications.filter((c) => c.projectId === project.id && c.status !== 'resolved');
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${escapeHtml(project.name)} — PDF Brief</title>
<style>
  body { font-family: Inter, Arial, sans-serif; color: #172033; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.5; }
  h1 { font-size: 24px; margin: 0 0 6px; }
  .meta { color: #5e697c; font-size: 13px; margin-bottom: 24px; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.04em; color: #5e697c; border-bottom: 1px solid #e0e5ed; padding-bottom: 6px; margin-top: 28px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
  th, td { border: 1px solid #e0e5ed; padding: 8px 10px; text-align: left; vertical-align: top; }
  th { background: #f3f5f9; font-weight: 600; }
  .actions { margin-top: 28px; padding-top: 16px; border-top: 1px solid #e0e5ed; font-size: 12px; color: #5e697c; }
</style></head>
<body>
  <h1>${escapeHtml(project.name)}</h1>
  <div class="meta">Baseline ${escapeHtml(project.baselineVersion)} · Client: ${escapeHtml(project.client)} · Readiness: ${project.readiness}% · Stage ${project.lifecycleStage} of 7</div>
  <h2>Requirements (${project.requirements.length})</h2>
  <table><thead><tr><th>Code</th><th>Requirement</th><th>Status</th><th>Estimate</th></tr></thead><tbody>
    ${project.requirements.map((r) => `<tr><td>${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.title)}</strong><br>${escapeHtml(r.detail)}</td><td>${escapeHtml(r.status.replace('_', ' '))}</td><td>${r.hoursMin}–${r.hoursMax} hrs</td></tr>`).join('')}
  </tbody></table>
  <h2>Effort &amp; Complexity Estimation</h2>
  <table><thead><tr><th>Workstream</th><th>Estimate</th><th>Complexity</th></tr></thead><tbody>
    ${project.effortItems.map((e) => `<tr><td>${e.workstream}</td><td>${e.hoursMin}–${e.hoursMax} hrs</td><td>${e.complexity}</td></tr>`).join('')}
  </tbody></table>
  <h2>Open Clarifications (${openClr.length})</h2>
  <ul>${openClr.length ? openClr.map((c) => `<li><strong>${c.code} (${c.reqCode}):</strong> ${c.question}</li>`).join('') : '<li>No open clarifications remaining.</li>'}</ul>
  <div class="actions">Generated by BriefReady — Northstar Studio</div>
</body></html>`;
  // Trigger clean printable download using hidden iframe (no window.open / popups)
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    window.setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      window.setTimeout(() => iframe.remove(), 2000);
    }, 250);
  } else {
    downloadBlob(html, `${slugify(project.name)}-${project.baselineVersion}-brief.html`, 'text/html;charset=utf-8');
  }
}

export function parseImportedContent(fileName: string, rawText: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.json')) {
    const parsed = JSON.parse(rawText);
    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.requirements)
        ? parsed.requirements
        : Array.isArray(parsed.project?.requirements)
          ? parsed.project.requirements
          : [];
    if (!items.length) {
      throw new Error('JSON file did not contain a requirements array.');
    }
    return items.slice(0, 20).map((it: Record<string, unknown>, idx: number) => ({
      code: String(it.code || `IMP-${String(idx + 1).padStart(2, '0')}`),
      title: String(it.title || it.name || `Imported requirement ${idx + 1}`),
      detail: String(it.detail || it.description || 'Imported from JSON brief.'),
      status:
        it.status === 'confirmed' || it.status === 'unclear' || it.status === 'scope_change' || it.status === 'missing'
          ? it.status
          : 'confirmed',
      hoursMin: Number(it.hoursMin) || 8,
      hoursMax: Number(it.hoursMax) || 14,
      complexity:
        it.complexity === 'Low' || it.complexity === 'Medium' || it.complexity === 'High'
          ? it.complexity
          : 'Medium',
    }));
  }

  // Parse Markdown / EML / TXT lines into actionable signals
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*#>\d.\s]+/, '').trim())
    .filter((l) => l.length >= 12);

  if (!lines.length) {
    throw new Error('No readable requirement lines were found in this file.');
  }

  return lines.slice(0, 8).map((line, idx) => ({
    code: `IMP-${String(idx + 1).padStart(2, '0')}`,
    title: line.slice(0, 68),
    detail: line,
    status: /tbd|unclear|confirm|question|\?/i.test(line)
      ? ('unclear' as const)
      : /extra|out of scope|delta|phase 2/i.test(line)
        ? ('scope_change' as const)
        : ('confirmed' as const),
    hoursMin: 8,
    hoursMax: 16,
    complexity: 'Medium' as const,
  }));
}
