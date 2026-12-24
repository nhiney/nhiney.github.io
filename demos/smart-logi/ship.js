'use strict';
/* Shipment page: header, document review with the preview dialog, customs declaration, history.
   Source: apps/portal app/(portal)/shipments/[id] and its review, customs-declaration and activity components. */
// i18n-prefix: crossCheck.issue. crossCheck.issueName. declarationStatus. section. review.state. review.stateHint. review.previewDialog. activity.kind. customsWork.export

Object.assign(EN, {
  'Chọn tệp mẫu để tải lên': 'Choose a sample file to upload',
  'Demo dùng tệp mẫu thay cho hộp chọn tệp của trình duyệt.': 'The demo uses sample files instead of the browser file picker.',
  'Đủ cả ba loại chứng từ bắt buộc.': 'All three required document types are in.',
  'Đã đọc xong {file}': 'Finished reading {file}',
  'Đọc {n} trường bằng {model}': '{n} fields read by {model}',
});

const OPEN_STATUSES = ['DRAFT', 'IN_PROGRESS'];
const READING = {}; // doc id -> running timeline
const fmtVal = (doc, f, v) => (v == null || v === '' ? '' : isNumField(doc.type, f) ? nf(v, decimalsOf(v) ? 2 : 0) : String(v));
const curShip = () => shipById(V.shipId);

/* ---------- header ---------- */
function shipHeaderHTML(s) {
  const next = NEXT_STATUS[s.status], forward = next.filter(x => x !== 'CANCELLED');
  const manage = can('shipment.manage');
  return `<div class="ship-hd"><div class="ship-id"><a class="back" href="#" data-a="nav" data-route="shipments">${I.arrowL}${k('shipments.backToList')}</a><span class="vbar"></span>
    <span class="ship-title">${esc(s.code)} // <span>${esc(s.name)}</span></span>${badgeStatus(s.status)}${dirChip(s)}</div>
    <div class="ship-actions"><button type="button" class="btn outline sm" data-a="shipInfo">${I.info}${k('shipments.info.title')}</button>
      ${manage ? `<button type="button" class="btn outline sm" data-a="demoOnly">${I.send}${k('shipments.share.action')}</button>` : ''}
      ${manage && forward.length ? `<button type="button" class="btn primary sm" data-a="moveStatus" data-id="${s.id}" data-to="${forward[0]}">${I.arrowR}${k('shipmentsWork.status.moveTo', { status: statusLabel(forward[0]) })}</button>` : ''}
      ${manage && next.includes('CANCELLED') ? `<button type="button" class="btn outline icon sm" data-a="rowMenu" data-id="${s.id}" aria-label="${k('shipmentsWork.status.moreActions')}" aria-expanded="false">${I.more}</button>` : ''}</div></div>`;
}
VIEWS.ship = () => {
  const s = curShip();
  if (!s) { V.route = 'shipments'; return VIEWS.shipments(); }
  const step = STEPS.find(x => x.tab === V.tab);
  const body = V.tab === 'review' ? reviewHTML(s) : V.tab === 'customs-declaration' ? customsHTML(s) : activityHTML(s);
  return `<div class="page ${P.layout === 'full' ? 'full' : ''}">${shipHeaderHTML(s)}
    <div class="step-hd"><div><h1>${esc(step.label())}</h1><p>${esc(step.sub())}</p></div><div class="step-actions">${stepActions(s)}</div></div>
    <div class="stack" id="shipBody">${body}</div></div>`;
};
function stepActions(s) {
  if (V.tab === 'review') {
    const blocker = checkBlocker(s), busy = V.checking;
    return `${can('document.upload') && OPEN_STATUSES.includes(s.status) ? `<button type="button" class="btn outline step-action" data-a="upload">${I.upload}${k('review.upload')}</button>` : ''}
      ${can('shipment.manage') ? `<span title="${esc(blocker)}"><button type="button" class="btn outline step-action" data-a="runCheck" ${blocker || busy ? 'disabled' : ''}>${busy ? `<span class="dstate"><span class="spin"></span></span>${k('review.crossChecking')}` : `${I.fileCheck}${k(s.check ? 'review.crossCheckAgain' : 'review.crossCheck')}`}</button></span>` : ''}`;
  }
  if (V.tab === 'customs-declaration' && s.decl) {
    return `<button type="button" class="btn outline" data-a="versions">${I.history}${k('customsWork.versionHistory')}</button>
      ${can('customs.manage') && OPEN_STATUSES.includes(s.status) ? `<button type="button" class="btn outline" data-a="regenerate">${I.refresh}${k('customsWork.regenerate')}</button>` : ''}
      ${can('customs.manage') ? `<button type="button" class="btn primary" data-a="exportMenu" aria-expanded="false">${I.download}${k('customsWork.exportDeclaration')}${I.chevD}</button>` : ''}`;
  }
  return '';
}

/* ---------- review tab ---------- */
function reviewHTML(s) {
  const docs = docsOf(s);
  const hint = `${s.check ? k('review.crossCheckedAt', { time: fmtDateTime(s.check.at) }) + ' · ' : ''}${k('review.uploadHint')}`;
  const missing = REQUIRED_TYPES.filter(tp => !docs.some(d => d.type === tp));
  return `<p class="status-line">${esc(hint)}</p>
    ${!OPEN_STATUSES.includes(s.status) && can('document.upload') ? `<div class="notice t-neutral">${I.info}<span>${k('review.uploadClosed')}</span></div>` : ''}
    ${docs.length ? docTableHTML(s, docs) : `<div class="empty">${I.folderOpen}<div><b>${k('review.emptyTitle')}</b><p>${k(can('document.upload') ? 'review.emptyDescriptionCanUpload' : 'review.emptyDescriptionReadOnly')}</p></div></div>`}
    ${docs.length && missing.length ? `<div class="notice t-warning">${I.alert}<span>${esc(k('review.missingRequired', { types: missing.map(docTypeLabel).join(', ') }))}</span></div>` : ''}
    ${docs.length ? summaryHTML(s, docs) : ''}
    ${V.checking ? `<div class="card" style="padding:20px;display:grid;gap:12px"><div class="skel" style="height:22px;width:40%"></div><div class="skel" style="height:14px;width:70%"></div><div class="skel" style="height:64px"></div></div>` : s.check ? findingsHTML(s) : ''}`;
}
function docTableHTML(s, docs) {
  const flagged = Object.fromEntries(docs.map(d => [d.id, findingsOf(s).filter(f => f.docIds.includes(d.id) && isOpenFinding(s, f)).map(f => f.severity)]));
  return `<div class="card doc-card"><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>${k('review.columnFile')}</th><th class="c-type" style="width:150px">${k('review.columnType')}</th><th class="c-date" style="width:140px">${k('review.columnUploadedAt')}</th><th style="width:160px">${k('review.columnStatus')}</th><th style="width:${can('document.upload') ? 150 : 76}px"><span class="sr">${k('common.actions')}</span></th></tr></thead>
  <tbody>${docs.map(d => {
    const st = docState(s, d), vs = verifyState(d), fl = flagged[d.id];
    const n = fl.length;
    return `<tr class="doc-row ${fl.includes('ERROR') ? 'flag-err' : n ? 'flag' : ''}" data-doc="${d.id}" style="cursor:default">
      <td><div class="doc-file">${fileIcon(d.type)}<span style="min-width:0;display:grid"><button type="button" data-a="preview" data-id="${d.id}">${esc(d.file)}</button><small class="c-type-under">${esc(docTypeLabel(d.type))}</small></span></div></td>
      <td class="c-type">${esc(docTypeLabel(d.type))}</td>
      <td class="c-date tnum">${fmtDateTime(d.uploadedAt)}</td>
      <td><span class="dstate ${st}" title="${esc(k('review.stateHint.' + st, { count: n }))}">${st === 'reading' ? '<span class="spin"></span>' : st === 'valid' ? I.checkCircle : st === 'error' ? I.xCircle : I.alert}${k('review.state.' + st)}</span>
        ${vs !== 'none' ? `<div><span class="vmark ${vs === 'ok' ? 't-success' : 't-warning'}" title="${esc(k(vs === 'ok' ? 'documentsWork.verification.badgeVerifiedTitle' : 'documentsWork.verification.badgeStaleTitle', { name: userName(d.verified.by), time: fmtDateTime(d.verified.at) }))}">${vs === 'ok' ? I.shieldCheck : I.shieldAlert}${k(vs === 'ok' ? 'documentsWork.verification.badgeVerified' : 'documentsWork.verification.badgeStale')}</span></div>` : ''}</td>
      <td><div class="acts"><button type="button" class="btn ghost" data-a="preview" data-id="${d.id}" aria-label="${k('review.preview')}" title="${k('documentsWork.actionTips.preview')}">${I.eye}</button><button type="button" class="btn ghost" data-a="demoOnly" aria-label="${k('review.download')}" title="${k('documentsWork.actionTips.download')}">${I.download}</button>
        ${can('document.upload') ? `<button type="button" class="btn ghost c-acts-full" data-a="reread" data-id="${d.id}" aria-label="${k('documentsWork.reread')}" title="${k('documentsWork.actionTips.reread')}" ${st === 'reading' ? 'disabled' : ''}>${I.refresh}</button><button type="button" class="btn ghost ${V.armed === d.id ? 'armed' : ''}" data-a="deleteDoc" data-id="${d.id}" aria-label="${k('documentsWork.delete')}" title="${k('documentsWork.actionTips.delete')}">${I.trash}${V.armed === d.id ? k('documentsWork.deleteConfirm') : ''}</button>` : ''}</div></td></tr>`;
  }).join('')}</tbody></table></div></div>`;
}
function summaryHTML(s, docs) {
  const c = st => docs.filter(d => docState(s, d) === st).length;
  return `<div class="summary"><h2>${k('review.summaryTitle')}</h2>
    <span class="chip t-success">${I.checkCircle}${k('review.summaryValid')}: ${c('valid')}</span>
    <span class="chip t-warning">${I.alert}${k('review.summaryAttention')}: ${c('attention')}</span>
    <span class="chip t-info">${I.shieldCheck}${k('review.summaryVerified')}: ${docs.filter(d => verifyState(d) === 'ok').length}</span>
    <span class="chip t-neutral">${I.fileText}${k('review.summaryTotal')}: ${docs.length}</span></div>`;
}
function findingsHTML(s) {
  const all = findingsOf(s), open = all.filter(f => isOpenFinding(s, f)), settled = all.filter(f => !isOpenFinding(s, f));
  const err = open.some(f => f.severity === 'ERROR');
  const tone = !open.length ? 'clean' : err ? 'danger' : 'warning';
  const title = !open.length ? k('review.findings.alertClean') : k(err ? 'review.findings.alertError' : 'review.findings.alertWarning', { count: open.length });
  return `<section class="findings ${tone}" aria-live="polite"><div class="fb-hd">${tone === 'clean' ? I.checkCircle : tone === 'danger' ? I.xCircle : I.alert}<div class="grow"><b>${esc(title)}</b><p>${k(open.length ? 'review.findings.alertHint' : 'review.findings.cleanDescription')}</p></div>
    ${all.length ? `<button type="button" class="btn outline sm" data-a="toggleFindings" aria-expanded="${V.findingsOpen}">${k(V.findingsOpen ? 'review.findings.hideDetails' : 'review.findings.showDetails')}${V.findingsOpen ? I.chevD : I.chevR}</button>` : ''}</div>
    ${V.findingsOpen && all.length ? `<div class="fb-body"><ul class="fb-list">${open.map(f => `<li>${findingHTML(s, f)}</li>`).join('')}</ul>
      ${settled.length ? `<div class="fb-settled"><button type="button" data-a="toggleSettled" aria-expanded="${V.settledOpen}">${V.settledOpen ? I.chevD : I.chevR}${k('review.previewDialog.tabSettled')} · ${settled.length}</button>${V.settledOpen ? `<ul class="fb-list" style="border-top:1px solid var(--border)">${settled.map(f => `<li>${findingHTML(s, f)}</li>`).join('')}</ul>` : ''}</div>` : ''}</div>` : ''}
    <div class="fb-foot">${k('documentsWork.ruleSet', { version: RULE_SET_VERSION, count: docsOf(s).length })}</div></section>`;
}
function findingHTML(s, f, compact = false) {
  const res = resolutionOf(s, f), info = f.severity === 'INFO';
  const pill = info ? ['t-neutral', 'review.finding.infoOnly'] : !res ? [f.severity === 'ERROR' ? 't-danger' : 't-warning', 'review.finding.open'] : res.state === 'HANDLED' ? ['t-success', 'review.finding.handled'] : ['t-neutral', 'review.finding.dismissed'];
  const sevIcon = f.severity === 'ERROR' ? I.xCircle : f.severity === 'WARNING' ? I.alert : I.info;
  const docs = f.docIds.map(docById).filter(Boolean);
  const first = f.evidence[0]?.value;
  const manage = can('shipment.manage') && !info;
  const evid = f.evidence.length > 1 ? `<div class="evidence"><span>${k('review.finding.evidence')}</span><dl class="ev-grid">${f.evidence.map(e => { const d = docById(e.docId); return `<div class="ev ${e.value !== first && f.code !== 'NET_WEIGHT_EXCEEDS_GROSS' ? 'odd' : ''}">${fileIcon(e.type)}<div style="min-width:0"><dt>${esc(docTypeLabel(e.type))} · ${esc(e.field === 'description' ? k('customsWork.goods.description') : e.field === 'quantity' ? k('customsWork.goods.quantity') : fieldLabel(e.field))}</dt><dd>${esc(DOC_FIELDS[e.type]?.some(x => x[0] === e.field && x[1] === 'num') ? nf(e.value, decimalsOf(e.value) ? 2 : 0) : e.value)}</dd>${d ? `<span class="xs muted">${esc(d.file)}</span>` : ''}</div></div>`; }).join('')}</dl></div>` : '';
  const noteForm = V.noteFor === f.key ? `<form class="f-note" id="noteForm"><label class="field"><span>${k('documentsWork.finding.noteLabel')}<i class="req">*</i></span><textarea class="input" id="noteIn" maxlength="500" placeholder="${k('documentsWork.finding.notePlaceholder')}" aria-required="true"></textarea><small id="noteErr"></small></label><div style="display:flex;gap:8px"><button type="submit" class="btn primary sm">${k('documentsWork.finding.confirm')}</button><button type="button" class="btn outline sm" data-a="cancelNote">${k('documentsWork.finding.cancel')}</button></div></form>` : '';
  return `<div class="finding ${res || info ? 'settled' : ''}" data-finding="${f.code}" data-key="${esc(f.key)}"><span class="sev ${f.severity}">${sevIcon}</span><div class="grow">
    <div class="f-top"><b>${esc(k('crossCheck.issueName.' + f.code))}</b><span class="pill ${pill[0]}">${k(pill[1])}</span></div>
    <p class="f-msg">${esc(k('crossCheck.issue.' + f.code, f.params))}</p>
    ${docs.length && !compact ? `<div class="f-files">${docs.map(d => `<button type="button" data-a="preview" data-id="${d.id}">${I.eye}${esc(k('review.findings.openFile', { name: d.file }))}</button>`).join('')}</div>` : ''}
    ${compact ? '' : evid}
    ${res ? `<p class="f-settled">${esc(k(res.state === 'HANDLED' ? 'review.finding.handled' : 'review.finding.dismissed'))} · ${esc(k('documentsWork.finding.settledBy', { name: userName(res.by), time: fmtDateTime(res.at) }))}${res.note ? ` · <q>${esc(res.note)}</q>` : ''}</p>` : ''}
    ${manage && !compact ? (res ? `<div class="f-acts"><button type="button" class="btn outline xs" data-a="reopen" data-key="${esc(f.key)}">${I.undo}${k('documentsWork.finding.reopen')}</button></div>`
      : V.noteFor === f.key ? noteForm : `<div class="f-acts"><button type="button" class="btn outline xs" data-a="handled" data-key="${esc(f.key)}">${I.check}${k('documentsWork.finding.markHandled')}</button><button type="button" class="btn ghost xs" data-a="dismiss" data-key="${esc(f.key)}">${I.eyeOff}${k('documentsWork.finding.dismiss')}</button></div>`) : ''}
  </div></div>`;
}

/* ---------- synthetic paper documents ---------- */
const F = (f, v) => `<span data-f="${f}">${esc(v)}</span>`;
function paperHTML(doc) {
  const p = doc.printed, x = p.fields, ship = shipById(doc.shipmentId), c = clientById(ship.clientId);
  if (doc.type === 'INVOICE') {
    return `<div class="paper" id="paper"><div class="ph"><div>${F('seller', x.seller).replace('<span', '<span class="co"')}<div class="addr">${esc(p.addr.seller)} · ${F('sellerCountry', x.sellerCountry)}</div></div><div class="ttl">COMMERCIAL<br>INVOICE</div></div>
      <div class="meta"><div class="box"><span class="lbl">Invoice No.</span>${F('invoiceNumber', x.invoiceNumber)}</div><div class="box"><span class="lbl">Date</span>${F('invoiceDate', x.invoiceDate)}</div>
      <div class="box"><span class="lbl">Sold to / Buyer</span><b>${F('buyer', x.buyer)}</b><br><span class="addr">${esc(p.addr.buyer)}</span> · ${F('buyerCountry', x.buyerCountry)}</div><div class="box"><span class="lbl">Terms of delivery</span>${F('incoterm', x.incoterm)} · <span class="lbl" style="display:inline">Currency</span> ${F('currency', x.currency)}</div></div>
      <table><thead><tr><th>#</th><th>Item</th><th>Description</th><th class="n">Qty</th><th class="n">Unit price</th><th class="n">Amount</th></tr></thead><tbody>${p.items.map(i => `<tr><td>${i.lineNo}</td><td>${esc(i.itemCode)}</td><td>${esc(i.description)}</td><td class="n">${printedNum(i.quantity, 0)} ${esc(i.unit)}</td><td class="n">${printedNum(i.unitPrice)}</td><td class="n">${printedNum(i.amount)}</td></tr>`).join('')}
      <tr class="tot"><td colspan="5">TOTAL</td><td class="n">${F('totalAmount', printedNum(x.totalAmount))}</td></tr></tbody></table>
      <div class="sign"><div class="stamp">SAMPLE<br>DOCUMENT</div></div></div>`;
  }
  if (doc.type === 'PACKING_LIST') {
    const t = f => p.items.reduce((a, i) => a + i[f], 0);
    return `<div class="paper" id="paper"><div class="ph"><div><span class="co">${esc(p.seller)}</span><div class="addr">Sample address</div></div><div class="ttl">PACKING<br>LIST</div></div>
      <div class="meta"><div class="box"><span class="lbl">Packing list No.</span>${F('packingListNumber', x.packingListNumber)}</div><div class="box"><span class="lbl">Consignee</span>${esc(p.buyer)}</div></div>
      <table><thead><tr><th>#</th><th>Description</th><th class="n">Pkgs</th><th class="n">Qty</th><th class="n">N.W. (kg)</th><th class="n">G.W. (kg)</th></tr></thead><tbody>${p.items.map(i => `<tr><td>${i.lineNo}</td><td>${esc(i.description)}</td><td class="n">${printedNum(i.packages, 0)} CTNS</td><td class="n">${printedNum(i.quantity, 0)} ${esc(i.unit)}</td><td class="n">${printedNum(i.netWeightKg)}</td><td class="n">${printedNum(i.grossWeightKg)}</td></tr>`).join('')}
      <tr class="tot"><td colspan="2">TOTAL</td><td class="n">${F('totalPackages', printedNum(x.totalPackages, 0))} CTNS</td><td class="n">${printedNum(t('quantity'), 0)}</td><td class="n">${F('totalNetWeightKg', printedNum(x.totalNetWeightKg))}</td><td class="n">${F('totalGrossWeightKg', printedNum(x.totalGrossWeightKg))}</td></tr></tbody></table>
      <p style="margin-top:12px"><span class="lbl" style="display:inline">Measurement</span> ${F('totalVolumeCbm', printedNum(x.totalVolumeCbm, 1))} CBM</p>
      <div class="sign"><div class="stamp">SAMPLE<br>DOCUMENT</div></div></div>`;
  }
  return `<div class="paper" id="paper"><div class="ph"><div><span class="co">SAMPLE OCEAN LINES</span><div class="addr">Combined transport bill of lading</div></div><div class="ttl">BILL OF<br>LADING</div></div>
    <div class="bl-grid"><div><span class="lbl">Shipper</span>${F('shipper', x.shipper)}</div><div><span class="lbl">B/L No.</span><b>${F('blNumber', x.blNumber)}</b></div>
    <div><span class="lbl">Consignee</span>${F('consignee', x.consignee)}</div><div><span class="lbl">Notify party</span>${esc(c.en)}</div>
    <div><span class="lbl">Ocean vessel / Voy. No.</span>${F('vessel', x.vessel)} / ${F('voyageNumber', x.voyageNumber)}</div><div><span class="lbl">Port of loading</span>${F('portOfLoading', x.portOfLoading)}</div>
    <div><span class="lbl">Port of discharge</span>${F('portOfDischarge', x.portOfDischarge)}</div><div><span class="lbl">Container / Seal No.</span>${F('containerDescription', x.containerDescription)}<br>${esc((p.containers || []).join(' · '))}</div>
    <div><span class="lbl">No. of packages</span>${F('totalPackages', printedNum(x.totalPackages, 0))} CARTONS</div><div><span class="lbl">Gross weight / Measurement</span>${F('totalGrossWeightKg', printedNum(x.totalGrossWeightKg))} KGS / ${F('totalVolumeCbm', printedNum(x.totalVolumeCbm, 1))} CBM</div></div>
    <p style="margin-top:10px;font-size:10px">SHIPPED ON BOARD in apparent good order and condition. FREIGHT ${x.portOfLoading.includes('VIETNAM') || x.portOfLoading.includes('HO CHI MINH') ? 'PREPAID' : 'COLLECT'}.</p>
    <div class="sign"><div class="stamp">SAMPLE<br>DOCUMENT</div></div></div>`;
}

/* ---------- preview dialog (DocumentPreviewDialog) ---------- */
function openPreview(id, focusField) {
  V.pvId = id; V.pvTab = V.pvTab || 'all'; V.pvEdit = null; V.pvFocus = focusField || null;
  const d = docById(id);
  openOverlay(`<div class="scrim" data-a="close"></div><div class="dialog preview" role="dialog" aria-modal="true" aria-label="${esc(d.file)}" id="pv">${previewInner(d)}</div>`, { focus: false });
  $('#pv .x-close')?.focus({ preventScroll: true });
  V.onClose = () => { stopReading(); V.pvId = null; };
  afterPreview(d);
}
function previewInner(d) {
  const s = shipById(d.shipmentId), docs = docsOf(s), i = docs.indexOf(d);
  return `<div class="pv-hd"><button type="button" class="btn ghost icon sm" data-a="pvNav" data-i="${i - 1}" ${i <= 0 ? 'disabled' : ''} aria-label="${k('review.previewDialog.previous')}">${I.chevL}</button><button type="button" class="btn ghost icon sm" data-a="pvNav" data-i="${i + 1}" ${i >= docs.length - 1 ? 'disabled' : ''} aria-label="${k('review.previewDialog.next')}">${I.chevR}</button>
    <div class="grow"><h2>${esc(d.file)}</h2><p>${esc(docTypeLabel(d.type))}${d.status === 'EXTRACTED' ? ` · ${esc(k('documentsWork.readBy', { model: d.model }))}` : ''}</p></div>
    <button type="button" class="btn outline xs" data-a="demoOnly">${I.download}<span class="c-type">${k('review.download')}</span></button><button type="button" class="x-close" style="position:static" data-a="close" aria-label="${k('review.previewDialog.close')}">${I.x}</button></div>
    <div class="pv-body ${V.pvFold ? 'folded' : ''}" id="pvBody"><div class="pv-doc" id="pvDoc">${paperHTML(d)}<div class="scan" id="scan"></div></div>
    ${V.pvFold ? `<button type="button" class="pv-strip" data-a="pvFold" aria-label="${k('documentsWork.sidePanel.expand')}">${I.chevL}<span>${k('documentsWork.sidePanel.stripLabel')}</span></button>` : `<div class="pv-side" id="pvSide">${pvSideHTML(d)}</div>`}
    <svg class="link-svg" id="linkSvg" aria-hidden="true"></svg></div>`;
}
function pvSideHTML(d) {
  const s = shipById(d.shipmentId), reading = d.status === 'PROCESSING';
  const all = findingsOf(s).filter(f => f.docIds.includes(d.id));
  const shown = all.filter(f => V.pvTab === 'all' || (V.pvTab === 'open' ? isOpenFinding(s, f) : !isOpenFinding(s, f)));
  const vs = verifyState(d);
  const ai = reading ? null : d.ai;
  const rows = DOC_FIELDS[d.type].map(([f]) => {
    const corr = d.corr[f], v = reading ? '' : val(d, f), editing = V.pvEdit === f, canEdit = can('document.upload') && !reading;
    return `<div class="xf ${reading ? 'pending' : 'linkable'}" data-xf="${f}"><dt>${esc(fieldLabel(f))}</dt>
      <dd>${reading ? '' : editing ? `<form id="fieldForm" style="display:flex;gap:4px"><input class="input" id="fieldIn" value="${esc(v ?? '')}" aria-label="${esc(fieldLabel(f))}" autofocus><button type="submit" class="btn primary xs" aria-label="${esc(k('documentsWork.previewDialog.saveField', { name: fieldLabel(f) }))}">${I.check}</button><button type="button" class="btn outline xs" data-a="cancelEdit" aria-label="${esc(k('documentsWork.previewDialog.cancelEdit', { name: fieldLabel(f) }))}">${I.x}</button></form>`
        : `<span data-v>${esc(fmtVal(d, f, v)) || `<span class="muted">${k('documentsWork.previewDialog.noValue')}</span>`}</span>${corr ? `<span class="corr"><b>${k('documentsWork.previewDialog.correctedBadge')}</b> ${esc(k('documentsWork.previewDialog.correctedBy', { name: userName(corr.by) }))} · ${esc(k('documentsWork.previewDialog.aiRead', { value: fmtVal(d, f, ai[f].v) }))}</span>` : ''}`}</dd>
      <span class="ed">${canEdit && !editing ? `<button type="button" class="btn ghost" data-a="editField" data-f="${f}" aria-label="${esc(k('documentsWork.previewDialog.editField', { name: fieldLabel(f) }))}" title="${esc(k('documentsWork.previewDialog.editField', { name: fieldLabel(f) }))}">${I.pencil}</button>` : ''}${canEdit && corr && !editing ? `<button type="button" class="btn ghost" data-a="undoField" data-f="${f}" aria-label="${esc(k('documentsWork.previewDialog.revertField', { name: fieldLabel(f) }))}" title="${esc(k('documentsWork.previewDialog.revertField', { name: fieldLabel(f) }))}">${I.undo}</button>` : ''}</span></div>`;
  }).join('');
  const items = !reading && d.items ? `<section><h3>${k('review.previewDialog.lineItemsTitle')}</h3><div style="overflow-x:auto;border:1px solid var(--border);border-radius:8px"><table class="li-tbl"><thead><tr><th>#</th><th>${k('customsWork.goods.description')}</th><th class="n">${k('customsWork.goods.quantity')}</th><th class="n">${d.type === 'INVOICE' ? k('customsWork.goods.unitPrice') : k('customsWork.goods.grossWeightKg')}</th></tr></thead><tbody>${d.items.map(i => `<tr><td>${i.lineNo}</td><td>${esc(i.description)}</td><td class="n">${nf(i.quantity)} ${esc(i.unit)}</td><td class="n">${d.type === 'INVOICE' ? nf(i.unitPrice, 2) : nf(i.grossWeightKg, 2)}</td></tr>`).join('')}</tbody></table></div></section>` : '';
  return `<div class="pv-fold"><button type="button" class="btn ghost xs" data-a="pvFold" aria-label="${k('documentsWork.sidePanel.collapse')}">${k('documentsWork.sidePanel.collapse')}${I.chevR}</button></div>
    ${reading ? `<div class="ai-status" role="status"><span class="spin"></span>${k('documentsWork.stateHint.reading')}</div>` : `<section class="verif ${vs === 'ok' ? 'ok' : vs === 'stale' ? 'stale' : ''}"><b>${vs === 'ok' ? I.shieldCheck : vs === 'stale' ? I.shieldAlert : I.shieldOff}${k('documentsWork.verification.title')}</b>
      <p>${esc(vs === 'none' ? k('documentsWork.verification.none') : k(vs === 'ok' ? 'documentsWork.verification.verified' : 'documentsWork.verification.stale', { name: userName(d.verified.by), time: fmtDateTime(d.verified.at) }))}</p>
      ${can('document.verify') ? `<p class="muted" style="margin-top:6px">${k('documentsWork.verification.hint')}</p><div class="row">${vs === 'ok' ? `<button type="button" class="btn outline xs" data-a="unverify">${k('documentsWork.verification.withdraw')}</button>` : `<button type="button" class="btn primary xs" data-a="verify">${I.shieldCheck}${k(vs === 'stale' ? 'documentsWork.verification.reverify' : 'documentsWork.verification.verify')}</button>${vs === 'stale' ? `<button type="button" class="btn outline xs" data-a="unverify">${k('documentsWork.verification.withdraw')}</button>` : ''}`}</div>` : ''}</section>`}
    ${reading ? '' : `<section><h3>${k('review.previewDialog.findingsTitle')}</h3>${all.length ? `<div class="tabs" role="tablist">${[['all', 'tabAll'], ['open', 'tabOpen'], ['settled', 'tabSettled']].map(([v, key]) => `<button type="button" role="tab" aria-selected="${V.pvTab === v}" data-a="pvTab" data-v="${v}">${k('review.previewDialog.' + key)}</button>`).join('')}</div>` : ''}
      ${!all.length ? `<p class="xs muted" style="font-size:13px">${k(s.check ? 'review.previewDialog.noFindings' : checkBlocker(s) ? 'documentsWork.sidePanel.waiting' : 'documentsWork.sidePanel.notRun')}</p>` : !shown.length ? `<p class="xs muted" style="font-size:13px">${k('review.previewDialog.noFindingsInTab')}</p>` : shown.map(f => `<div class="mini-finding"><span class="sev ${isOpenFinding(s, f) ? f.severity : 'INFO'}">${f.severity === 'ERROR' ? I.xCircle : f.severity === 'WARNING' ? I.alert : I.info}</span><span><b>${esc(k('crossCheck.issueName.' + f.code))}</b>${esc(k('crossCheck.issue.' + f.code, f.params))}</span></div>`).join('')}</section>`}
    <section><h3>${k('review.previewDialog.extractedTitle')}${reading ? '' : `<span class="badge t-info">${I.sparkles}${esc(t('Đọc {n} trường bằng {model}', { n: DOC_FIELDS[d.type].length, model: d.model.replace('Claude ', '') }))}</span>`}</h3><dl class="xfields" id="xfields">${rows}</dl></section>${items}`;
}
function refreshPreview() {
  const d = docById(V.pvId);
  if (!d || !$('#pv')) return;
  const side = $('#pvSide');
  const keep = side ? side.scrollTop : 0;
  $('#pv').innerHTML = previewInner(d);
  if ($('#pvSide')) $('#pvSide').scrollTop = keep;
  $('#fieldIn')?.focus();
  $('#fieldIn')?.select();
}
function afterPreview(d) {
  if (d.status === 'PROCESSING') return readWithAnimation(d);
  if (V.pvFocus) {
    const row = $(`[data-xf="${V.pvFocus}"]`);
    row?.scrollIntoView({ block: 'center' });
    setTimeout(() => { if (row) linkField(V.pvFocus, false); }, 80);
  }
}

/* Connector from a field row to its spot on the paper. */
function linkField(f, animate) {
  const body = $('#pvBody'), span = $(`#paper [data-f="${f}"]`), row = $(`[data-xf="${f}"]`), svg = $('#linkSvg');
  if (!body || !span || !row || !svg) return;
  $$('#paper .hl').forEach(x => x.classList.remove('hl'));
  $$('.xf.lit').forEach(x => x.classList.remove('lit'));
  span.classList.add('hl'); row.classList.add('lit');
  const b = body.getBoundingClientRect(), a = span.getBoundingClientRect(), r = row.getBoundingClientRect();
  const stacked = r.top > a.bottom + 20 && r.left < a.right;
  const x1 = (stacked ? a.left + a.width / 2 : a.right) - b.left + 2, y1 = (stacked ? a.bottom : a.top + a.height / 2) - b.top;
  const x2 = (stacked ? r.left + 24 : r.left) - b.left, y2 = (stacked ? r.top : r.top + r.height / 2) - b.top;
  const visible = y1 > 0 && y1 < b.height && y2 > 0 && y2 < b.height;
  if (!visible) { svg.innerHTML = ''; return; }
  const d = stacked ? `M${x1},${y1} C${x1},${y1 + 40} ${x2},${y2 - 40} ${x2},${y2}` : `M${x1},${y1} C${x1 + 60},${y1} ${x2 - 60},${y2} ${x2},${y2}`;
  svg.innerHTML = `<path d="${d}"/><circle cx="${x1}" cy="${y1}" r="3"/><circle cx="${x2}" cy="${y2}" r="3"/>`;
  if (animate && anim()) {
    const p = svg.querySelector('path'), len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    gsap.to(p, { strokeDashoffset: 0, duration: .28, ease: 'power2.out', onComplete: () => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; } });
    gsap.from(svg.querySelectorAll('circle'), { scale: 0, transformOrigin: '50% 50%', duration: .2, stagger: .12 });
  }
}
function clearLink() { $('#linkSvg') && ($('#linkSvg').innerHTML = ''); $$('#paper .hl').forEach(x => x.classList.remove('hl')); $$('.xf.lit').forEach(x => x.classList.remove('lit')); }
// Keep the paper scrolled so the field being read is in view (scrolls only the paper pane).
function revealOnPaper(span) {
  const pane = $('#pvDoc'); if (!pane || !span) return;
  const pr = pane.getBoundingClientRect(), sr = span.getBoundingClientRect();
  if (sr.top < pr.top + 20 || sr.bottom > pr.bottom - 20) pane.scrollTop += sr.top - pr.top - pr.height / 3;
}

/* Reading animation: a scan line sweeps the page, then each field fills in, linked to where it sits on the paper. */
function readWithAnimation(d) {
  const ship = shipById(d.shipmentId), prof = sampleProfile(ship);
  const done = () => { delete READING[d.id]; completeReading(d, prof); };
  if (!anim()) { done(); return; }
  const ai = aiReading(d.type, d.printed, prof.plant?.[d.type]);
  const paper = $('#paper'), scan = $('#scan');
  const tl = gsap.timeline({ onComplete: () => { clearLink(); done(); } });
  READING[d.id] = tl;
  tl.set(scan, { autoAlpha: 1, y: 0, height: 64 })
    .to(scan, { y: paper.offsetHeight + 20, duration: 1.5, ease: 'power1.inOut' })
    .to(scan, { autoAlpha: 0, duration: .15 });
  for (const [f] of DOC_FIELDS[d.type]) {
    tl.call(() => {
      const span = $(`#paper [data-f="${f}"]`), row = $(`[data-xf="${f}"]`);
      if (!row) return;
      revealOnPaper(span);
      row.classList.remove('pending');
      row.querySelector('dd').innerHTML = `<span data-v>${esc(fmtVal(d, f, ai[f].v))}</span>`;
      row.scrollIntoView({ block: 'nearest' });
      linkField(f, true);
      gsap.from(row.querySelector('dd'), { autoAlpha: 0, x: -6, duration: .22 });
    });
    tl.to({}, { duration: .38 });
  }
}
function stopReading() {
  for (const id of Object.keys(READING)) { READING[id].kill(); delete READING[id]; const d = docById(id); if (d && d.status === 'PROCESSING') completeReading(d, sampleProfile(shipById(d.shipmentId))); }
}
function completeReading(d, prof) {
  finishReading(d, prof);
  save();
  markDone('upload');
  if (V.route === 'ship') render();
  if (V.pvId === d.id) refreshPreview();
  toast(t('Đã đọc xong {file}', { file: d.file }), k('documentsWork.readBy', { model: d.model }), 'success');
}
// Finishes any document left mid-read by a reload, so nothing stays stuck on Reading.
for (const d of S.docs.filter(x => x.status === 'PROCESSING')) finishReading(d, sampleProfile(shipById(d.shipmentId)));
// Scenario helper: make sure a document type is present and read.
function ensureDoc(shipId, type) {
  const s = shipById(shipId);
  if (docsOf(s).some(d => d.type === type)) return;
  const r = uploadDoc(s, type, 'OPERATOR');
  if (r.ok) { finishReading(r.doc, r.prof); save(); }
}

/* ---------- customs declaration tab ---------- */
function declMissingTotal(s) { return SECTIONS.reduce((a, sec) => a + missingOf(s.decl, s, sec).length, 0); }
function customsHTML(s) {
  const d = s.decl, manage = can('customs.manage'), open = OPEN_STATUSES.includes(s.status);
  if (!d) return `<div class="empty">${I.landmark}<div><b>${k('customsWork.emptyTitle')}</b><p>${k(!manage ? 'customsWork.emptyDescriptionReadOnly' : open ? 'customsWork.emptyDescription' : 'customsWork.emptyDescriptionClosed')}</p></div>${manage && open ? `<button type="button" class="btn primary" data-a="generate">${I.sparkles}${k('customsWork.generate')}</button>` : ''}</div>`;
  const c = confirmedCount(d), missing = declMissingTotal(s), badGoods = d.goods.filter(g => !hasFullHsCode(g.hsCode) || !g.origin);
  const docsMissing = REQUIRED_TYPES.filter(tp => !docsOf(s).some(x => x.type === tp && x.status === 'EXTRACTED'));
  const tone = { DRAFT: 'neutral', GENERATED: 'info', CONFIRMED: 'success', EXPORTED: 'success' }[d.status];
  return `<div class="decl-status"><span class="sbadge t-${tone}">${k('declarationStatus.' + d.status)}</span><span class="muted">${k('customsWork.version', { version: d.version })}</span>
      <span style="margin-left:auto;display:flex;align-items:center;gap:10px"><span class="meter" role="progressbar" aria-label="${k('customsWork.progressLabel')}" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${c}"><i class="${c === 7 ? 'full' : ''}" style="width:${c / 7 * 100}%"></i></span><b class="tnum" style="font-weight:500">${k('customsWork.confirmedCount', { confirmed: c, total: SECTIONS.length })}</b></span></div>
    ${!manage ? `<div class="notice t-neutral">${I.lock}<span>${k('customsWork.readOnlyNote')}</span></div>` : ''}
    ${needsReconfirm(d) ? `<div class="notice t-warning">${I.alert}<span class="grow"><b>${k('customsWork.reconfirmTitle')}</b><br>${k('customsWork.reconfirmDescription')}</span>${can('customs.approve') ? `<button type="button" class="btn primary sm" data-a="reconfirm">${k('customsWork.reconfirmAction')}</button>` : ''}</div>` : ''}
    ${docsMissing.length ? `<div class="notice t-info">${I.info}<span class="grow"><b>${k('customsWork.docsMissingTitle')}</b><br>${k('customsWork.docsMissingList')} ${esc(docsMissing.map(docTypeLabel).join(', '))}. ${k('customsWork.docsMissingHint')}</span><button type="button" class="btn outline sm" data-a="tab" data-tab="review">${k('customsWork.docsMissingLink')}</button></div>` : ''}
    ${missing || badGoods.length || !d.goods.length ? `<div class="notice t-danger">${I.alert}<span class="grow"><b>${missing ? esc(k('customsWork.requiredSummaryTitle', { count: missing })) : k('customsWork.requiredSummaryTitleGoods')}</b>${missing && (badGoods.length || !d.goods.length) ? `<br><b>${k('customsWork.requiredSummaryTitleGoods')}</b>` : ''}${!d.goods.length ? `: ${k('customsWork.requiredNoGoods')}` : badGoods.map(g => `<br>${esc(k('customsWork.requiredGoodsLine', { line: g.lineNo }))}: ${[!hasFullHsCode(g.hsCode) ? k('customsWork.requiredGoodsHsCode') : '', !g.origin ? k('customsWork.requiredGoodsOrigin') : ''].filter(Boolean).join(', ')}`).join('')}<br><span class="muted">${k('customsWork.requiredSummaryHint')}</span></span></div>` : ''}
    ${SECTIONS.map(sec => sectionHTML(s, sec)).join('')}${goodsSectionHTML(s)}`;
}
function sectionHTML(s, sec) {
  const d = s.decl, isExp = isExportShip(s), conf = d.confirmed[sec], miss = missingOf(d, s, sec), open = !!V.openSec[sec];
  const req = new Set(requiredOf(sec, isExp, d.sections.invoice.incoterm));
  const edit = can('customs.manage');
  const state = conf ? `<span class="sec-state ok">${I.checkCircle}${k('customsWork.sectionConfirmed')}</span>` : miss.length ? `<span class="sec-state miss">${I.alert}${esc(k('customsWork.requiredMissingCount', { count: miss.length }))}</span>` : `<span class="sec-state no">${I.circleDashed}${k('customsWork.sectionUnconfirmed')}</span>`;
  const field = ([f, kind = 'text']) => {
    const v = d.sections[sec][f], src = d.src[sec + '.' + f], bad = req.has(f) && blankValue(v);
    const id = `df-${sec}-${f}`, wide = kind === 'wide';
    let input;
    if (kind.startsWith('select:')) {
      const [, prefix, opts] = kind.split(':');
      input = `<select class="input ${bad ? 'err' : ''}" id="${id}" data-sec="${sec}" data-df="${f}" ${edit ? '' : 'disabled'}><option value="">${k('customsWork.selectPlaceholder')}</option>${opts.split(',').map(o => `<option value="${o}" ${v === o ? 'selected' : ''}>${esc(prefix ? k(prefix + o) : o)}</option>`).join('')}</select>`;
    } else input = `<input class="input ${bad ? 'err' : ''} ${kind === 'num' ? 'tnum' : ''}" id="${id}" data-sec="${sec}" data-df="${f}" ${kind === 'date' ? 'type="date"' : kind === 'num' ? 'inputmode="decimal"' : ''} value="${esc(kind === 'num' && v !== '' && v != null ? nf(v, decimalsOf(v) ? 2 : 0) : v ?? '')}" ${edit ? '' : 'readonly'} aria-invalid="${bad}">`;
    return `<div class="field ${wide ? 'wide' : ''}"><label for="${id}"><span style="font-size:13px;font-weight:500">${esc(declLabel(f))}${req.has(f) ? '<i class="req">*</i>' : ''}</span>${src ? ` <span class="ai-tag" title="${k('customsWork.aiPopulatedHint')}">${I.sparkles}AI</span>` : ''}</label>${input}${bad ? `<small class="err">${k('customsWork.requiredMissing')}</small>` : ''}</div>`;
  };
  return `<section class="sec" data-sec-id="${sec}"><button type="button" class="sec-hd" data-a="secToggle" data-sec="${sec}" aria-expanded="${open}">${sec === 'logistics' ? I.package : sec === 'invoice' || sec === 'valuation' ? I.fileText : sec === 'tax' ? I.landmark : I.user}<b>${k('section.' + sec)}</b>${state}${I.chevD.replace('class="i"', 'class="i chev"')}</button>
    ${open ? `<div class="sec-body">${conf && edit ? `<p class="sec-desc">${k('customsWork.editWarning')}</p>` : ''}${sec === 'logistics' && isExp ? `<p class="sec-desc">${k('customsWork.bondedHint')}</p>` : ''}<div class="dgrid">${fieldsOf(sec, isExp).map(field).join('')}</div>
      <div class="sec-foot"><p>${conf ? esc(k('documentsWork.finding.settledBy', { name: userName(conf.by), time: fmtDateTime(conf.at) })) : ''}</p>${can('customs.approve') ? (conf ? `<button type="button" class="btn outline sm" data-a="unconfirmSec" data-sec="${sec}">${I.undo}${k('customsWork.unconfirmSection')}</button>` : `<button type="button" class="btn primary sm" data-a="confirmSec" data-sec="${sec}">${I.check}${k('customsWork.confirmAction')}</button>`) : ''}</div></div>` : ''}</section>`;
}
function goodsSectionHTML(s) {
  const d = s.decl, open = !!V.openSec.goods, edit = can('customs.manage');
  const total = d.goods.reduce((a, g) => a + (g.quantity || 0) * (g.unitPrice || 0), 0);
  const bad = d.goods.filter(g => !hasFullHsCode(g.hsCode) || !g.origin).length;
  const cat = (g, f) => (g.catalog || []).includes(f) ? `<span class="cat-tag" title="${k('customsWork.goods.catalogFilledHint')}">${k('customsWork.goods.catalogFilledLabel')}</span>` : '';
  return `<section class="sec"><button type="button" class="sec-hd" data-a="secToggle" data-sec="goods" aria-expanded="${open}">${I.layers}<b>${k('section.goods')}</b><span class="sec-state ${bad || !d.goods.length ? 'miss' : 'no'}">${bad ? esc(k('customsWork.goods.missingLines', { count: bad })) : esc(k('customsWork.goods.count', { count: d.goods.length }))}</span>${I.chevD.replace('class="i"', 'class="i chev"')}</button>
    ${open ? `<div class="sec-body">${d.goods.length ? `<div class="goods-wrap"><table class="goods-tbl"><thead><tr><th>${k('customsWork.goods.lineNo')}</th><th>${k('customsWork.goods.itemCode')}</th><th>${k('customsWork.goods.hsCode')}</th><th>${k('customsWork.goods.description')}</th><th>${k('customsWork.goods.originCountry')}</th><th class="n">${k('customsWork.goods.quantity')}</th><th>${k('customsWork.goods.unit')}</th><th class="n">${k('customsWork.goods.unitPrice')}</th><th class="n">${k('customsWork.goods.totalValue')}</th>${edit ? `<th><span class="sr">${k('common.actions')}</span></th>` : ''}</tr></thead>
      <tbody>${d.goods.map(g => `<tr class="${hasFullHsCode(g.hsCode) ? '' : 'bad'}"><td>${g.lineNo}</td><td class="mono">${esc(g.itemCode)}</td><td class="hs mono">${g.hsCode ? esc(g.hsCode) : `<span style="color:var(--destructive-ink)">${k('customsWork.goods.missing')}</span>`}${cat(g, 'hsCode')}</td><td>${esc(g.description)}</td><td>${g.origin ? esc(COUNTRIES[g.origin] || g.origin) : `<span style="color:var(--destructive-ink)">${k('customsWork.goods.missing')}</span>`}${cat(g, 'origin')}</td><td class="n">${nf(g.quantity)}</td><td>${esc(g.unit)}</td><td class="n">${nf(g.unitPrice, 2)}</td><td class="n">${nf((g.quantity || 0) * (g.unitPrice || 0), 2)}</td>${edit ? `<td><button type="button" class="btn ghost icon sm" data-a="editLine" data-id="${g.id}" aria-label="${esc(k('customsWork.goods.editLine', { name: g.description }))}">${I.pencil}</button></td>` : ''}</tr>`).join('')}
      <tr><td colspan="8" style="font-weight:600">${k('customsWork.goods.total')}</td><td class="n" style="font-weight:600">${nf(total, 2)}</td>${edit ? '<td></td>' : ''}</tr></tbody></table></div>` : `<div class="empty">${I.layers}<div><b>${k('customsWork.goods.emptyTitle')}</b><p>${k(edit ? 'customsWork.goods.emptyDescription' : 'customsWork.goods.emptyDescriptionReadOnly')}</p></div></div>`}
      ${edit ? `<div class="sec-foot"><p></p><button type="button" class="btn outline sm" data-a="editLine">${I.plus}${k('customsWork.goods.addAction')}</button></div>` : ''}</div>` : ''}</section>`;
}

/* ---------- history tab ---------- */
const ACT_ICON = { created: ['plus', 't-info'], updated: ['pencil', 't-neutral'], assigned: ['userCheck', 't-info'], status_changed: ['arrowLR', 't-warning'], document_uploaded: ['fileUp', 't-success'], document_deleted: ['trash', 't-danger'] };
function activityHTML(s) {
  const list = S.activity.filter(a => a.sid === s.id);
  if (!list.length) return `<div class="empty">${I.history}<div><b>${k('activity.emptyTitle')}</b><p>${k('activity.emptyDescription')}</p></div></div>`;
  const groups = [];
  for (const a of list) { const day = dkey(new Date(a.t)); const g = groups.find(x => x.day === day); if (g) g.items.push(a); else groups.push({ day, items: [a] }); }
  const dayLabel = day => (day === today() ? k('activity.today') : day === dkey(addDays(-1)) ? k('activity.yesterday') : fmtDate(day));
  return `<section class="card"><div class="card-hd" style="align-items:center"><h2>${k('activity.title')}</h2><span class="badge t-neutral">${k('activity.count', { count: list.length })}</span></div><div style="padding:20px 24px">
    ${groups.map(g => `<div class="tl-day"><div class="tl-day-hd"><h3>${esc(dayLabel(g.day))}</h3><span></span></div><ul class="tl">${g.items.map(a => { const [ic, tone] = ACT_ICON[a.kind] || ACT_ICON.updated; return `<li><span class="dot ${tone}">${I[ic]}</span><div class="grow"><div class="row1"><p>${esc(userName(a.by))} <span>${esc(k('activity.sentence.' + a.kind))}</span></p><time>${fmtTime(a.t)}</time></div>${a.detail ? `<span class="det">${a.kind.startsWith('document') ? I.fileText : a.kind === 'assigned' ? I.user : I.info}${esc(a.detail)}</span>` : ''}</div></li>`; }).join('')}</ul></div>`).join('')}</div></section>`;
}

/* ---------- actions ---------- */
function afterChange(msg, desc = '', variant = 'success') { save(); render(); if (V.pvId && $('#pv')) refreshPreview(); if (msg) toast(msg, desc, variant); }
Object.assign(A, {
  shipInfo: () => {
    const s = curShip(), c = clientById(s.clientId);
    const row = (l, v) => `<div><dt>${esc(l)}</dt><dd>${v ? esc(v) : `<span class="muted">${k('shipments.info.notSet')}</span>`}</dd></div>`;
    sheet(k('shipments.info.title'), `<dl class="kv">${row(k('shipmentsWork.client'), c.name)}${row(k('shipments.info.route'), `${COUNTRIES[s.origin]} → ${COUNTRIES[s.dest]}`)}${row(k('shipments.direction'), k('shipmentDirection.' + dirOf(s)))}${row(k('shipments.info.transportMode'), k('transportMode.' + s.mode))}${row(k('shipments.info.etd'), fmtDate(s.etd))}${row(k('shipments.info.eta'), fmtDate(s.eta))}${row(k('shipments.info.transportDocumentNumber'), s.bl)}${row(k('shipments.info.assignee'), userName(s.assignee) || k('shipments.info.unassigned'))}${row(k('shipments.info.createdBy'), userName(s.creator))}${row(k('shipments.info.createdAt'), fmtDate(s.createdAt))}</dl><section><h3 style="font-size:14px;font-weight:600;margin-bottom:6px">${k('shipments.info.notes')}</h3><p class="muted" style="font-size:13px">${s.note ? esc(s.note) : k('shipments.info.noNotes')}</p></section>`, `<button type="button" class="btn outline" data-a="close">${k('common.close')}</button>`);
  },
  // review
  upload: () => {
    const s = curShip(), have = new Set(docsOf(s).map(d => d.type)), left = REQUIRED_TYPES.filter(tp => !have.has(tp)), prof = sampleProfile(s);
    dialog(t('Chọn tệp mẫu để tải lên'), t('Demo dùng tệp mẫu thay cho hộp chọn tệp của trình duyệt.'), left.length ? `<div style="display:grid;gap:8px">${left.map(tp => `<button type="button" class="tool" style="flex-direction:row;align-items:center;padding:14px 16px" data-a="pickSample" data-type="${tp}">${fileIcon(tp)}<span style="flex:1;min-width:0"><b style="font-size:14px">${esc(prof.docs[tp].file)}</b><p>${esc(docTypeLabel(tp))} · PDF</p></span>${I.upload}</button>`).join('')}</div><p class="xs muted">${k('review.uploadHint')}</p>` : `<div class="notice t-success">${I.checkCircle}<span>${esc(t('Đủ cả ba loại chứng từ bắt buộc.'))}</span></div>`, `<button type="button" class="btn outline" data-a="close">${k('common.cancel')}</button>`);
  },
  pickSample: d => {
    const s = curShip(), r = uploadDoc(s, d.type);
    closeOverlay();
    if (r.err) return toast(k(r.err === 'closed' ? 'review.uploadClosed' : 'review.uploadFileFailed', { name: d.type }), '', 'error');
    save(); render(); toast(k('review.uploadedToast', { count: 1 }));
    if (anim()) gsap.from(`[data-doc="${r.doc.id}"]`, { backgroundColor: 'color-mix(in srgb, var(--brand-bright) 14%, transparent)', duration: 1.2 });
    setTimeout(() => openPreview(r.doc.id), anim() ? 350 : 0);
  },
  runCheck: () => {
    const s = curShip();
    if (V.checking) return;
    V.checking = true; render();
    setTimeout(() => {
      V.checking = false;
      const r = runCheck(s);
      if (r.err) { render(); return toast(r.msg || k('errors.forbidden'), '', 'error'); }
      V.findingsOpen = true; save(); markDone('check'); render();
      if (anim()) {
        gsap.from('.findings', { y: 8, autoAlpha: 0, duration: .3, ease: 'power2.out' });
        gsap.from('.finding', { x: -10, autoAlpha: 0, duration: .32, stagger: .08, delay: .1, ease: 'power2.out' });
        gsap.from('.ev', { y: 6, autoAlpha: 0, duration: .25, stagger: .04, delay: .25 });
        gsap.from('.doc-row.flag td:first-child, .doc-row.flag-err td:first-child', { boxShadow: 'inset 0px 0 0 transparent', duration: .5, delay: .2 });
      }
    }, anim() ? 900 : 0);
  },
  toggleFindings: () => { V.findingsOpen = !V.findingsOpen; render(); },
  toggleSettled: () => { V.settledOpen = !V.settledOpen; render(); },
  handled: d => { const s = curShip(); const r = resolveFinding(s, d.key, 'HANDLED'); if (r.err) return toast(k('documentsWork.finding.saveFailed'), '', 'error'); afterChange(k('review.finding.handled')); },
  dismiss: d => { V.noteFor = d.key; render(); $('#noteIn')?.focus(); },
  cancelNote: () => { V.noteFor = null; render(); },
  confirmDismiss: () => {
    const s = curShip(), key = V.noteFor, note = $('#noteIn').value;
    const r = resolveFinding(s, key, 'DISMISSED', note);
    if (r.err === 'note') { $('#noteIn').classList.add('err'); $('#noteErr').className = 'err'; $('#noteErr').textContent = k('documentsWork.finding.noteRequired'); $('#noteIn').focus(); return; }
    if (r.err) return toast(k('documentsWork.finding.saveFailed'), '', 'error');
    const f = findingsOf(s).find(x => x.key === key);
    V.noteFor = null;
    if (f?.code === 'BUYER_PARTY_MISMATCH') markDone('dismiss');
    afterChange(k('review.finding.dismissed'));
  },
  reopen: d => { resolveFinding(curShip(), d.key, 'OPEN'); afterChange(k('documentsWork.finding.reopen'), '', ''); },
  reread: d => {
    const doc = docById(d.id);
    doc.status = 'PROCESSING'; doc.ai = null; doc.items = null; doc.corr = {};
    save(); render(); openPreview(doc.id);
  },
  deleteDoc: d => {
    if (V.armed !== d.id) { V.armed = d.id; render(); clearTimeout(V.armT); V.armT = setTimeout(() => { V.armed = null; if (V.route === 'ship') render(); }, 3000); return; }
    const s = curShip(), doc = docById(d.id);
    if (!can('document.upload')) return;
    V.armed = null;
    S.docs = S.docs.filter(x => x !== doc);
    log(s, S.role, 'document_deleted', doc.file);
    if (s.check) recheck(s);
    afterChange(k('documentsWork.deleteDone'));
  },
  preview: d => { closeOverlay(); openPreview(d.id); },
  pvNav: d => { const s = curShip(), docs = docsOf(s), next = docs[+d.i]; if (!next) return; stopReading(); V.pvId = next.id; V.pvEdit = null; refreshPreview(); afterPreview(next); },
  pvTab: d => { V.pvTab = d.v; refreshPreview(); },
  pvFold: () => { V.pvFold = !V.pvFold; refreshPreview(); },
  editField: d => { V.pvEdit = d.f; refreshPreview(); },
  cancelEdit: () => { V.pvEdit = null; refreshPreview(); },
  undoField: d => { const doc = docById(V.pvId); undoField(doc, d.f); V.pvEdit = null; afterChange(k('documentsWork.previewDialog.fieldReverted'), '', ''); },
  saveField: () => {
    const doc = docById(V.pvId), f = V.pvEdit, raw = $('#fieldIn').value;
    const r = correctField(doc, f, raw);
    if (r.err) { $('#fieldIn').classList.add('err'); return toast(k('documentsWork.previewDialog.fieldSaveFailed'), '', 'error'); }
    V.pvEdit = null;
    if (doc.type === 'PACKING_LIST' && f === 'totalGrossWeightKg' && val(doc, f) === doc.printed.fields.totalGrossWeightKg) markDone('correct');
    afterChange(k('documentsWork.previewDialog.fieldSaved'));
  },
  verify: () => { const doc = docById(V.pvId); const r = verifyDoc(doc); if (r.err) return toast(k('documentsWork.verification.verifyFailed'), '', 'error'); markDone('verify'); afterChange(k('documentsWork.verification.verifiedToast')); },
  unverify: () => { withdrawVerify(docById(V.pvId)); afterChange(k('documentsWork.verification.withdrawnToast'), '', ''); },
  // customs
  generate: () => {
    const s = curShip(), r = generateDecl(s);
    if (r.err) return toast(k('customsWork.generateFailed'), '', 'error');
    V.openSec = { declarationInfo: true, logistics: true, goods: true };
    save(); markDone('generate'); render(); toast(k('customsWork.generatedToast'), '', 'success');
    if (anim()) {
      gsap.from('.sec', { y: 10, autoAlpha: 0, duration: .3, stagger: .05, ease: 'power2.out' });
      gsap.from('.ai-tag', { scale: .6, autoAlpha: 0, duration: .25, stagger: .03, delay: .35 });
    }
  },
  regenerate: () => confirmDialog(k('customsWork.regenerateConfirmTitle'), k('customsWork.regenerateConfirmDescription'), k('customsWork.regenerate'), () => { const r = generateDecl(curShip()); if (r.err) return toast(k('customsWork.generateFailed'), '', 'error'); afterChange(k('customsWork.generatedToast')); }),
  secToggle: d => { V.openSec[d.sec] = !V.openSec[d.sec]; render(); },
  confirmSec: d => {
    const s = curShip(), r = confirmSection(s, d.sec);
    if (r.err === 'goods') return toast(k('customsWork.requiredSummaryTitleGoods'), k('customsWork.requiredGoodsLine', { line: r.lines }) + ': ' + k('customsWork.requiredGoodsHsCode'), 'error');
    if (r.err) return toast(k('customsWork.confirmFailed'), '', 'error');
    const i = SECTIONS.indexOf(d.sec);
    V.openSec[d.sec] = false;
    const nextSec = SECTIONS.slice(i + 1).find(x => !s.decl.confirmed[x]);
    if (nextSec) V.openSec[nextSec] = true;
    if (s.decl.status === 'CONFIRMED') markDone('confirm');
    afterChange(k('customsWork.confirmedToast', { section: k('section.' + d.sec) }), s.decl.status === 'CONFIRMED' ? k('customsWork.version', { version: s.decl.version }) : '');
  },
  unconfirmSec: d => { unconfirmSection(curShip(), d.sec); afterChange(k('customsWork.unconfirmedToast', { section: k('section.' + d.sec) }), '', ''); },
  reconfirm: () => { const r = reconfirmDecl(curShip()); if (r.err) return toast(k('customsWork.reconfirmFailed'), r.lines ? k('customsWork.requiredGoodsLine', { line: r.lines }) : '', 'error'); markDone('confirm'); afterChange(k('customsWork.reconfirmedToast')); },
  versions: () => {
    const d = curShip().decl;
    sheet(k('customsWork.versionHistory'), `<p class="sub" style="margin:0">${k('customsWork.versionHistoryDescription')}</p>${d.versions.length ? `<div class="card"><table class="tbl plain"><thead><tr><th>${k('customsWork.versionColumn')}</th><th>${k('customsWork.versionCreatedAt')}</th><th>${k('dashboard.detailActor')}</th></tr></thead><tbody>${d.versions.slice().reverse().map(v => `<tr><td><b>${k('customsWork.version', { version: v.n })}</b>${v.n === d.version ? ` <span class="badge t-info">${k('declarationStatus.' + d.status)}</span>` : ''}</td><td class="tnum">${fmtDateTime(v.at)}</td><td>${esc(userName(v.by))}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><div><b>${k('customsWork.versionHistoryEmptyTitle')}</b><p>${k('customsWork.versionHistoryEmptyDescription')}</p></div></div>`}`, `<button type="button" class="btn outline" data-a="close">${k('common.close')}</button>`);
  },
  exportMenu: (d, el) => openPop(['exportExcel', 'exportCustomsSoftware', 'exportHtml'].map(x => `<button type="button" class="item" data-a="exportDecl" data-x="${x}">${I.download}${k(`customsWork.${x}`)}</button>`).join(''), el),
  exportDecl: () => {
    const s = curShip(), d = s.decl;
    closeOverlay();
    const block = !confirmedCount(d) && !d.goods.length ? 'Both' : !confirmedCount(d) ? 'NoConfirmed' : !d.goods.length ? 'NoGoods' : '';
    if (block) return toast(k(`customsWork.exportBlocked${block}`), '', 'error');
    const warn = [];
    const openF = findingsOf(s).filter(f => isOpenFinding(s, f)).length, unconf = SECTIONS.length - confirmedCount(d), miss = declMissingTotal(s);
    if (openF) warn.push(k('customsWork.exportWarnFindings', { count: openF }));
    if (unconf) warn.push(k('customsWork.exportWarnUnconfirmed', { count: unconf }));
    if (miss) warn.push(k('customsWork.exportWarnMissingRequired', { count: miss }));
    if (needsReconfirm(d)) warn.push(k('customsWork.exportWarnReconfirm'));
    const go = () => { const r = exportDecl(s); if (r.err) return toast(k('customsWork.exportFailed'), '', 'error'); afterChange(k('customsWork.exportedToast'), t('Tính năng này cần máy chủ thật nên demo chỉ mô phỏng.')); };
    if (!warn.length) return go();
    dialog(k('customsWork.exportWarnTitle'), k('customsWork.exportWarnIntro'), `<ul>${warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul>`, `<button type="button" class="btn outline" data-a="close">${k('common.cancel')}</button><button type="button" class="btn primary" data-a="dlgOk">${k('customsWork.exportWarnConfirm')}</button>`);
    V.dlgOk = go;
  },
  editLine: d => {
    const s = curShip(), g = d.id ? s.decl.goods.find(x => x.id === d.id) : null;
    const inp = (f, lbl, v, extra = '') => `<label class="field"><span>${lbl}</span><input class="input" data-gl="${f}" value="${esc(v ?? '')}" ${extra}></label>`;
    dialog(k(g ? 'customsWork.goods.editDialogTitle' : 'customsWork.goods.addDialogTitle'), k('customsWork.goods.dialogDescription'), `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${inp('itemCode', k('customsWork.goods.itemCode'), g?.itemCode)}${inp('hsCode', k('customsWork.goods.hsCode'), g?.hsCode, 'class="input mono" inputmode="numeric"')}</div>${inp('description', k('customsWork.goods.description') + '<i class="req">*</i>', g?.description)}
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px"><label class="field"><span>${k('customsWork.goods.originCountry')}</span><select class="input" data-gl="origin"><option value="">${k('goodsWork.originPlaceholder')}</option>${Object.entries(COUNTRIES).map(([c, n]) => `<option value="${c}" ${g?.origin === c ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>${inp('unit', k('customsWork.goods.unit'), g?.unit)}</div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px">${inp('quantity', k('customsWork.goods.quantity'), g?.quantity, 'inputmode="decimal"')}${inp('unitPrice', k('customsWork.goods.unitPrice'), g?.unitPrice, 'inputmode="decimal"')}</div><small class="muted">${k('customsWork.goods.totalValue')} ${k('customsWork.goods.computedHint')}</small>`,
    `<button type="button" class="btn outline" data-a="close">${k('common.cancel')}</button><button type="button" class="btn primary" data-a="saveLine" data-id="${g?.id || ''}">${k(g ? 'customsWork.goods.saveChanges' : 'customsWork.goods.addSubmit')}</button>`);
  },
  saveLine: d => {
    const patch = Object.fromEntries($$('[data-gl]').map(x => [x.dataset.gl, x.value]));
    const r = saveGoodsLine(curShip(), d.id || null, patch);
    if (r.err) { const el = $(`[data-gl="${r.field}"]`); el?.classList.add('err'); el?.focus(); return; }
    closeOverlay();
    afterChange(r.same ? '' : k(d.id ? 'customsWork.goods.updatedToast' : 'customsWork.goods.addedToast'));
  },
});
A.tab = (orig => d => { orig(d); if (d.tab === 'customs-declaration' && anim()) gsap.from('.sec', { y: 6, autoAlpha: 0, duration: .25, stagger: .03, clearProps: 'all' }); })(A.tab);

// Declaration fields save on change (blur or select); editing a confirmed section unconfirms it.
document.addEventListener('change', e => {
  const el = e.target;
  if (!el.dataset.df) return;
  const s = curShip(), sec = el.dataset.sec, was = !!s.decl.confirmed[sec];
  const r = editDecl(s, sec, el.dataset.df, el.value);
  if (r.err) { el.classList.add('err'); return toast(k('customsWork.saveFailed'), '', 'error'); }
  if (r.same) return;
  save(); render();
  toast(k('customsWork.saved'), was ? k('customsWork.unconfirmedToast', { section: k('section.' + sec) }) : '');
});
document.addEventListener('submit', e => { if (e.target.id === 'fieldForm') { e.preventDefault(); A.saveField(); } });
document.addEventListener('pointerover', e => {
  const row = e.target.closest?.('.xf.linkable');
  if (row && !Object.keys(READING).length && !V.pvEdit) linkField(row.dataset.xf, false);
});
document.addEventListener('pointerout', e => { const row = e.target.closest?.('.xf.linkable'); if (row && !row.contains(e.relatedTarget) && !Object.keys(READING).length) clearLink(); });
document.addEventListener('scroll', e => { if (e.target.id === 'pvDoc' || e.target.id === 'pvSide') { if (!Object.keys(READING).length) clearLink(); } }, true);
