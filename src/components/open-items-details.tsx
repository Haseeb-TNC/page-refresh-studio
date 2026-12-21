import { useRef, useState, type DragEvent, type FormEvent, type ReactNode, type RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, ChevronDown, CircleAlert, CircleCheck, Download, FileSpreadsheet, Pencil, Plus, Trash2, TriangleAlert, Upload, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { acceptedChartFile } from "@/lib/chart-import";
import { OPENING_DATE, acceptedStockFile, canSaveList, formatAmount, formatDate, isStock, listStatus, looksLikeSubtotal, missingDate, openingTargets, parseAmount, rowAmount, rowIssue, sampleCustomerRows, sampleStockRows, sampleSupplierRows, type ItemKind, type ItemRow } from "@/lib/open-items";

const KINDS: readonly ItemKind[] = ["customers", "suppliers", "stock"];
type List = { file: string; manual: boolean; rows: readonly ItemRow[] };
type Draft = { id: number | null; name: string; ref: string; date: string; due: string; amount: string; quantity: string; cost: string };
type DraftKey = Exclude<keyof Draft, "id">;
type Notice = "later" | "skip" | "skipped" | "saved" | null;
const blank: Draft = { id: null, name: "", ref: "", date: "", due: "", amount: "", quantity: "", cost: "" };
const emptyList: List = { file: "", manual: false, rows: [] };

const toRow = (kind: ItemKind, draft: Draft, id: number): ItemRow => kind === "stock"
  ? { id, name: draft.name.trim(), quantity: parseAmount(draft.quantity), cost: parseAmount(draft.cost) }
  : { id, name: draft.name.trim(), ref: draft.ref.trim(), date: draft.date, due: draft.due, amount: parseAmount(draft.amount) };
const toDraft = (row: ItemRow): Draft => isStock(row)
  ? { ...blank, id: row.id, name: row.name, quantity: String(row.quantity), cost: String(row.cost) }
  : { ...blank, id: row.id, name: row.name, ref: row.ref, date: row.date, due: row.due, amount: row.amount > 0 ? String(row.amount) : "" };

// The inputs for one invoice, bill or stock item, shared by the quick-add bar and the edit dialog.
function Fields({ arabic, kind, draft, set, prefix, names, nameRef }: { arabic: boolean; kind: ItemKind; draft: Draft; set: (draft: Draft) => void; prefix: string; names: readonly string[]; nameRef: RefObject<HTMLInputElement | null> | null }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const change = (key: DraftKey, value: string) => set({ ...draft, [key]: value });
  const number = (key: DraftKey, label: string) => <div className={`cs-field cs-${key}`}><label htmlFor={`${prefix}-${key}`}>{label}</label><input id={`${prefix}-${key}`} className="company-input" dir="ltr" inputMode="decimal" placeholder="0.000" value={draft[key]} onChange={event => change(key, event.target.value)} /></div>;
  const date = (key: DraftKey, label: string) => <div className={`cs-field cs-${key}`}><label htmlFor={`${prefix}-${key}`}>{label}</label><input id={`${prefix}-${key}`} className="company-input" type="date" value={draft[key]} onChange={event => change(key, event.target.value)} /></div>;
  return <>
    <div className="cs-field cs-name"><label htmlFor={`${prefix}-name`}>{kind === "customers" ? t("Customer", "العميل") : kind === "suppliers" ? t("Supplier", "المورّد") : t("Item", "الصنف")}</label><input id={`${prefix}-name`} ref={nameRef} className="company-input" list={`${prefix}-names`} autoComplete="off" value={draft.name} onChange={event => change("name", event.target.value)} /><datalist id={`${prefix}-names`}>{names.map(name => <option key={name} value={name} />)}</datalist></div>
    {kind === "stock" ? <>{number("quantity", t("Quantity", "الكمية"))}{number("cost", t("Unit cost (KWD)", "تكلفة الوحدة (د.ك)"))}</> : <>
      <div className="cs-field cs-ref"><label htmlFor={`${prefix}-ref`}>{kind === "customers" ? t("Invoice no.", "رقم الفاتورة") : t("Bill no.", "رقم الفاتورة")}</label><input id={`${prefix}-ref`} className="company-input" dir="ltr" value={draft.ref} onChange={event => change("ref", event.target.value)} /></div>
      {date("date", kind === "customers" ? t("Invoice date", "تاريخ الفاتورة") : t("Bill date", "تاريخ الفاتورة"))}{date("due", t("Due date", "تاريخ الاستحقاق"))}{number("amount", t("Unpaid amount (KWD)", "المبلغ غير المدفوع (د.ك)"))}
    </>}
  </>;
}

export function OpenItemsDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [kind, setKind] = useState<ItemKind>("customers");
  const [lists, setLists] = useState<Record<ItemKind, List>>({ customers: emptyList, suppliers: emptyList, stock: emptyList });
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState(false);
  const [reviewOnly, setReviewOnly] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [adding, setAdding] = useState<Draft>(blank);
  const [addError, setAddError] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftError, setDraftError] = useState(false);
  const [removed, setRemoved] = useState<{ row: ItemRow; index: number } | null>(null);
  const [mismatch, setMismatch] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  const openingDate = formatDate(OPENING_DATE);
  const text: Record<ItemKind, { tab: string; target: string; drop: string; help: string; one: string; many: string; first: string; template: string; templateFile: string; skipped: number }> = {
    customers: { tab: t("Customers", "العملاء"), target: t(`Customers owed you on ${openingDate}`, `ما كان يدين به العملاء لك في ${openingDate}`), drop: t("Upload your aged receivables report", "ارفع تقرير أعمار الذمم المدينة"), help: t("A CSV or Excel export from any accounting app, with one unpaid invoice per row. Nothing is saved until you see the result.", "ملف CSV أو إكسل من أي برنامج محاسبة، بفاتورة غير مدفوعة في كل سطر. لا يُحفظ شيء حتى ترى النتيجة."), one: t("invoice", "فاتورة"), many: t("invoices", "فواتير"), first: t("No invoices yet. Add the first unpaid invoice below.", "لا توجد فواتير بعد. أضف أول فاتورة غير مدفوعة أدناه."), template: "Customer,Invoice no.,Invoice date,Due date,Amount", templateFile: "aged-receivables-template.csv", skipped: 13 },
    suppliers: { tab: t("Suppliers", "الموردون"), target: t(`You owed suppliers on ${openingDate}`, `ما كنت تدين به للموردين في ${openingDate}`), drop: t("Upload your aged payables report", "ارفع تقرير أعمار الذمم الدائنة"), help: t("A CSV or Excel export from any accounting app, with one unpaid bill per row. Nothing is saved until you see the result.", "ملف CSV أو إكسل من أي برنامج محاسبة، بفاتورة مورّد غير مدفوعة في كل سطر. لا يُحفظ شيء حتى ترى النتيجة."), one: t("bill", "فاتورة"), many: t("bills", "فواتير"), first: t("No bills yet. Add the first unpaid bill below.", "لا توجد فواتير بعد. أضف أول فاتورة غير مدفوعة أدناه."), template: "Supplier,Bill no.,Bill date,Due date,Amount", templateFile: "aged-payables-template.csv", skipped: 24 },
    stock: { tab: t("Inventory", "المخزون"), target: t(`Stock you held on ${openingDate}`, `المخزون الذي كان لديك في ${openingDate}`), drop: t("Upload your stock list", "ارفع قائمة المخزون"), help: t("A CSV or Excel file from any accounting app with item, quantity, and unit cost or value. Nothing is saved until you see the result.", "ملف CSV أو إكسل من أي برنامج محاسبة يتضمن الصنف والكمية وتكلفة الوحدة أو القيمة. لا يُحفظ شيء حتى ترى النتيجة."), one: t("item", "صنف"), many: t("items", "أصناف"), first: t("No items yet. Add the first stock item below.", "لا توجد أصناف بعد. أضف أول صنف أدناه."), template: "Item,Quantity,Unit cost", templateFile: "opening-stock-template.csv", skipped: 2 },
  };
  const stat = (k: ItemKind) => ({ ...listStatus(lists[k].rows, openingTargets[k]), issues: lists[k].rows.filter(row => rowIssue(row) !== null).length });
  const tx = text[kind];
  const list = lists[kind];
  const rows = list.rows;
  const status = stat(kind);
  const stock = kind === "stock";
  const accept = stock ? ".csv,.tsv,.txt,.xlsx,.xls" : ".csv,.xlsx";
  const started = rows.length > 0 || list.manual;
  const shown = rows.filter(row => !reviewOnly || rowIssue(row) !== null);
  const names = [...new Set(rows.map(row => row.name).filter(name => name !== "" && !/^total\b/i.test(name)))];
  const blocked = KINDS.find(k => !canSaveList(lists[k].rows, openingTargets[k]));
  const ready = !blocked && KINDS.some(k => lists[k].rows.length > 0);
  const count = (n: number) => `${n} ${n === 1 ? tx.one : tx.many}`;
  const kwd = (amount: number) => `${formatAmount(amount)} ${t("KWD", "د.ك")}`;

  const update = (k: ItemKind, next: Partial<List>) => setLists({ ...lists, [k]: { ...lists[k], ...next } });
  const reset = () => { setReviewOnly(false); setNotesOpen(false); setAdding(blank); setAddError(false); setFileError(false); setRemoved(null); };
  const open = (k: ItemKind) => { setKind(k); reset(); };
  const take = (name: string | undefined) => {
    if (!name) return;
    if (!(stock ? acceptedStockFile(name) : acceptedChartFile(name))) { setFileError(true); return; }
    reset();
    if (kind === "customers") setMismatch(name);
    else update(kind, { file: name, manual: false, rows: stock ? sampleStockRows : sampleSupplierRows });
  };
  const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); setDragging(false); take(event.dataTransfer.files[0]?.name); };
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const row = toRow(kind, adding, Math.max(0, ...rows.map(item => item.id)) + 1);
    if (rowIssue(row) !== null) { setAddError(true); return; }
    update(kind, { rows: [...rows, row] }); setAdding(blank); setAddError(false); setRemoved(null); nameRef.current?.focus();
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft || draft.id === null) return;
    const row = toRow(kind, draft, draft.id);
    if (rowIssue(row) !== null) { setDraftError(true); return; }
    update(kind, { rows: rows.map(item => item.id === row.id ? row : item) }); setDraft(null);
  };
  const remove = (row: ItemRow) => { setRemoved({ row, index: rows.indexOf(row) }); update(kind, { rows: rows.filter(item => item !== row) }); };
  const undo = () => { if (!removed) return; const next = [...rows]; next.splice(removed.index, 0, removed.row); update(kind, { rows: next }); setRemoved(null); };
  const edit = (row: ItemRow) => { setDraftError(false); setDraft(toDraft(row)); };
  const label = (row: ItemRow) => row.name || (isStock(row) ? t("item with no name", "صنف بلا اسم") : row.ref || t("row with no name", "سطر بلا اسم"));

  const undated = rows.filter(missingDate).length;
  const subtotals = rows.filter(looksLikeSubtotal).length;
  const notes = list.file === "" ? [] : [
    stock ? t(`Values are quantity × unit cost. ${tx.skipped} heading rows were left out.`, `القيم هي الكمية × تكلفة الوحدة. استُبعد ${tx.skipped} من أسطر العناوين.`) : t(`Amounts are from the “Total” column. ${tx.skipped} total or heading rows were left out.`, `المبالغ مأخوذة من عمود «الإجمالي». استُبعد ${tx.skipped} سطراً من أسطر الإجماليات أو العناوين.`),
    ...(subtotals > 0 ? [t(subtotals === 1 ? "1 row looks like a subtotal, not an invoice. Remove it if it is." : `${subtotals} rows look like subtotals, not invoices. Remove them if they are.`, subtotals === 1 ? "سطر واحد يبدو إجمالياً فرعياً لا فاتورة. أزله إن كان كذلك." : `${subtotals} أسطر تبدو إجماليات فرعية لا فواتير. أزلها إن كانت كذلك.`)] : []),
    ...(undated > 0 ? [t(undated === 1 ? "1 row has no readable date, so it will age from the opening date. Add the date or save anyway." : `${undated} rows have no readable date, so they will age from the opening date. Add the dates or save anyway.`, undated === 1 ? "سطر واحد بلا تاريخ مقروء، فسيُحتسب عمره من تاريخ الافتتاح. أضف التاريخ أو احفظ كما هو." : `${undated} أسطر بلا تاريخ مقروء، فسيُحتسب عمرها من تاريخ الافتتاح. أضف التواريخ أو احفظ كما هي.`)] : []),
  ];
  const stateText = status.state === "match" ? t("Matches your opening balance", "يطابق رصيدك الافتتاحي") : status.state === "over" ? t(`${kwd(status.difference)} more than your opening balance`, `يزيد ${kwd(status.difference)} عن رصيدك الافتتاحي`) : t(`${kwd(status.difference)} still to list`, `بقي ${kwd(status.difference)} للإدخال`);
  const fileStatus = listStatus(sampleCustomerRows, openingTargets.customers);
  const blockedStat = blocked ? stat(blocked) : null;
  const hint = blocked && blockedStat ? `${text[blocked].tab}: ${blockedStat.issues > 0 ? t(blockedStat.issues === 1 ? "1 row needs a name or an amount." : `${blockedStat.issues} rows need a name or an amount.`, blockedStat.issues === 1 ? "سطر واحد يحتاج اسماً أو مبلغاً." : `${blockedStat.issues} أسطر تحتاج اسماً أو مبلغاً.`) : t(`${kwd(blockedStat.difference)} more than your opening balance. Remove or correct a row.`, `يزيد ${kwd(blockedStat.difference)} عن رصيدك الافتتاحي. أزل سطراً أو صحّحه.`)}`
    : ready ? t("Ready to save. Anything you haven’t listed can be added later.", "جاهز للحفظ. يمكنك إضافة ما لم تُدخله لاحقاً.") : t("Add your unpaid invoices, bills or stock, or skip this for now.", "أضف فواتيرك غير المدفوعة أو مخزونك، أو تخطَّ هذه الخطوة الآن.");
  const picker = (className: string, content: ReactNode) => <label className={className}><input type="file" accept={accept} onChange={event => { take(event.target.files?.[0]?.name); event.target.value = ""; }} />{content}</label>;
  const template = <a className="cs-template" href={`data:text/csv;charset=utf-8,${encodeURIComponent(`${tx.template}\n`)}`} download={tx.templateFile}><Download size={13} />{t("Download template", "نزّل القالب")}</a>;

  return <section className="company-content chart-content rc">
    <div className="rc-head">
      <div><h1>{t("Add customers and suppliers", "أضف العملاء والموردين")}<span className="heading-dot">.</span></h1><p className="intro">{t("List the unpaid invoices, bills and stock behind your opening balances.", "أدخل الفواتير غير المدفوعة والمخزون التي تكوّن أرصدتك الافتتاحية.")}</p></div>
      <button type="button" className="setup-later" onClick={() => setNotice("later")}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button>
    </div>
    <div className="rc-form">
      <div className="rc-card">
        <div className="rc-tabs cs-tabs" role="tablist" aria-label={t("What to add", "ما تريد إضافته")}>{KINDS.map(k => {
          const s = stat(k);
          const bad = s.issues > 0 || s.state === "over";
          return <button key={k} type="button" role="tab" id={`cs-tab-${k}`} aria-selected={kind === k} aria-controls="cs-panel" onClick={() => open(k)}>{text[k].tab}{bad ? <TriangleAlert size={13} className="cs-bad" aria-label={t("needs fixing", "يحتاج تصحيحاً")} /> : s.state === "match" ? <Check size={13} strokeWidth={3} aria-label={t("matches", "مطابق")} /> : s.state === "under" ? <span>{lists[k].rows.length}</span> : null}</button>;
        })}</div>
        <div className="rc-panel" role="tabpanel" id="cs-panel" aria-labelledby={`cs-tab-${kind}`}>
          <div className={`cs-target ${status.state}`}>
            <div><small>{tx.target}</small><strong><span dir="ltr">{formatAmount(status.total)}</span> <em>{t("of", "من")} <span dir="ltr">{formatAmount(openingTargets[kind])}</span> {t("KWD listed", "د.ك مُدخلة")}</em></strong></div>
            <p className="cs-target-state" role="status">{status.state === "match" ? <CircleCheck size={14} /> : status.state === "over" ? <CircleAlert size={14} /> : null}{stateText}</p>
            <div className="cs-bar" aria-hidden="true"><span style={{ width: `${Math.min(100, status.total / openingTargets[kind] * 100)}%` }} /></div>
          </div>
          {!started ? <div className="rc-scroll cs-empty">
            <label className={dragging ? "chart-drop import-drop dragging" : "chart-drop import-drop"} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
              <input type="file" accept={accept} onChange={event => { take(event.target.files?.[0]?.name); event.target.value = ""; }} />
              <span className="chart-option-icon"><Upload size={20} strokeWidth={1.6} /></span><strong>{tx.drop}</strong><span className="import-drop-sub">{t("or drag and drop it here", "أو اسحبه وأفلته هنا")}</span><span>{stock ? t("Accepted: CSV, TSV, TXT, XLSX, XLS", "الصيغ المقبولة: CSV و TSV و TXT و XLSX و XLS") : t("Accepted: CSV, XLSX", "الصيغ المقبولة: CSV و XLSX")}</span>
            </label>
            {fileError && <p className="form-error cs-file-error" role="alert">{stock ? t("That file type isn’t supported. Choose a CSV, TSV, TXT, XLSX or XLS file.", "هذا النوع من الملفات غير مدعوم. اختر ملف CSV أو TSV أو TXT أو XLSX أو XLS.") : t("That file type isn’t supported. Choose a CSV or XLSX file.", "هذا النوع من الملفات غير مدعوم. اختر ملف CSV أو XLSX.")}</p>}
            <div className="cs-empty-actions"><span>{t("No file to hand?", "لا يوجد ملف جاهز؟")}</span><button type="button" className="rc-add" onClick={() => { reset(); update(kind, { manual: true }); }}><Pencil size={13} />{t("Add manually", "أضف يدوياً")}</button>{template}</div>
            <p className="cs-help">{tx.help} {t("You can add part now and the rest later.", "يمكنك إضافة جزء الآن والباقي لاحقاً.")}</p>
          </div> : <>
            <div className="cs-tools">
              <span className="cs-source">{list.file ? <><FileSpreadsheet size={15} strokeWidth={1.6} /><strong dir="auto">{list.file}</strong></> : <><Pencil size={13} /><strong>{t("Added by hand", "أُضيفت يدوياً")}</strong></>}<span>· {count(rows.length)}</span></span>
              {status.issues > 0 && <div className="accounts-filters" role="group" aria-label={t("Show", "عرض")}><button type="button" className="accounts-filter" aria-pressed={!reviewOnly} onClick={() => setReviewOnly(false)}>{t("All", "الكل")} <span>{rows.length}</span></button><button type="button" className="accounts-filter attention" aria-pressed={reviewOnly} onClick={() => setReviewOnly(true)}>{t("Needs fixing", "تحتاج تصحيحاً")} <span>{status.issues}</span></button></div>}
              {picker("import-remove ob-replace", <><Upload size={12} />{list.file ? t("Replace file", "استبدل الملف") : t("Upload a file", "ارفع ملفاً")}</>)}
              {template}
            </div>
            {fileError && <p className="form-error cs-file-error" role="alert">{t("That file type isn’t supported, so nothing was changed.", "هذا النوع من الملفات غير مدعوم، لذا لم يتغيّر شيء.")}</p>}
            {notes.length > 0 && <div className="rc-notes"><button type="button" aria-expanded={notesOpen} aria-controls="cs-notes-list" onClick={() => setNotesOpen(!notesOpen)}><TriangleAlert size={13} />{t(notes.length === 1 ? "1 thing to know about your file" : `${notes.length} things to know about your file`, notes.length === 1 ? "ملاحظة واحدة عن ملفك" : `${notes.length} ملاحظات عن ملفك`)}<ChevronDown size={13} className={notesOpen ? "flipped" : undefined} /></button>{notesOpen && <ul id="cs-notes-list">{notes.map(note => <li key={note}>{note}</li>)}</ul>}</div>}
            <div className="rc-scroll" tabIndex={0} role="region" aria-label={t(`${tx.tab} list`, `قائمة ${tx.tab}`)}>
              {shown.length === 0 ? <div className="accounts-empty ob-empty">{rows.length === 0 ? <p>{tx.first}</p> : <><CircleCheck size={18} /><p>{t("Nothing left to fix.", "لم يبقَ شيء للتصحيح.")}</p><button type="button" className="accounts-toggle" onClick={() => setReviewOnly(false)}>{t("Show all rows", "عرض كل الأسطر")}</button></>}</div> : <table className="accounts-table cs-table">
                <thead><tr>
                  <th scope="col">{kind === "customers" ? t("Customer", "العميل") : kind === "suppliers" ? t("Supplier", "المورّد") : t("Item", "الصنف")}</th>
                  {stock ? <><th scope="col" className="cs-num">{t("Quantity", "الكمية")}</th><th scope="col" className="cs-num">{t("Unit cost", "تكلفة الوحدة")}</th></> : <><th scope="col">{kind === "customers" ? t("Invoice no.", "رقم الفاتورة") : t("Bill no.", "رقم الفاتورة")}</th><th scope="col">{kind === "customers" ? t("Invoice date", "تاريخ الفاتورة") : t("Bill date", "تاريخ الفاتورة")}</th><th scope="col">{t("Due date", "الاستحقاق")}</th></>}
                  <th scope="col" className="cs-num">{stock ? t("Value (KWD)", "القيمة (د.ك)") : t("Unpaid (KWD)", "غير مدفوع (د.ك)")}</th>
                  <th scope="col"><span className="sr-only">{t("Actions", "إجراءات")}</span></th>
                </tr></thead>
                <tbody>{shown.map(row => {
                  const issue = rowIssue(row);
                  return <tr key={row.id} className={issue ? "rc-review" : undefined}>
                    <td className="rc-name">
                      {row.name && <span dir="auto">{row.name}</span>}
                      {issue && <button type="button" className="rc-badge review" onClick={() => edit(row)}><CircleAlert size={11} />{issue === "name" ? stock ? t("Add an item name", "أضف اسم الصنف") : kind === "customers" ? t("Add a customer", "أضف عميلاً") : t("Add a supplier", "أضف مورّداً") : t("Add an amount", "أضف مبلغاً")}</button>}
                      {looksLikeSubtotal(row) && <span className="rc-badge warn">{t("Looks like a subtotal", "يبدو إجمالياً فرعياً")}</span>}
                    </td>
                    {isStock(row) ? <><td className="cs-num" dir="ltr" data-label={t("Quantity", "الكمية")}>{row.quantity}</td><td className="cs-num" dir="ltr" data-label={t("Unit cost", "تكلفة الوحدة")}>{formatAmount(row.cost)}</td></> : <>
                      <td className="cs-muted" dir="ltr" data-label={kind === "customers" ? t("Invoice no.", "رقم الفاتورة") : t("Bill no.", "رقم الفاتورة")}>{row.ref || "—"}</td>
                      <td className="cs-muted" data-label={kind === "customers" ? t("Invoice date", "تاريخ الفاتورة") : t("Bill date", "تاريخ الفاتورة")}>{formatDate(row.date) || <span className="cs-nodate">{t("No date", "بلا تاريخ")}</span>}</td>
                      <td className="cs-muted" data-label={t("Due date", "الاستحقاق")}>{formatDate(row.due) || <span className="cs-nodate">{t("No date", "بلا تاريخ")}</span>}</td>
                    </>}
                    <td className="cs-num cs-amount" dir="ltr" data-label={stock ? t("Value (KWD)", "القيمة (د.ك)") : t("Unpaid (KWD)", "غير مدفوع (د.ك)")}>{formatAmount(rowAmount(row))}</td>
                    <td className="rc-row-actions"><button type="button" aria-label={t(`Edit ${label(row)}`, `تعديل ${label(row)}`)} onClick={() => edit(row)}><Pencil size={13} /></button><button type="button" className="danger" aria-label={t(`Remove ${label(row)}`, `إزالة ${label(row)}`)} onClick={() => remove(row)}><Trash2 size={13} /></button></td>
                  </tr>;
                })}</tbody>
              </table>}
            </div>
            <form className="cs-add" onSubmit={add} noValidate aria-label={t(`Add one ${tx.one}`, `أضف ${tx.one}`)}>
              <Fields arabic={arabic} kind={kind} draft={adding} set={next => { setAdding(next); setAddError(false); }} prefix="cs-add" names={names} nameRef={nameRef} />
              <button type="submit" className="rc-add"><Plus size={13} />{t("Add", "أضف")}</button>
              {addError && <p className="cs-add-error" role="alert">{stock ? t("Add an item name, a quantity and a unit cost.", "أضف اسم الصنف والكمية وتكلفة الوحدة.") : t("Add a name and an unpaid amount above zero.", "أضف اسماً ومبلغاً غير مدفوع أكبر من صفر.")}</p>}
            </form>
            <div className="rc-foot cs-foot" role="status">
              {removed ? <span>{t(`Removed ${label(removed.row)}.`, `تمت إزالة ${label(removed.row)}.`)} <button type="button" onClick={undo}>{t("Undo", "تراجع")}</button></span> : <span>{reviewOnly ? t(`${shown.length} of ${rows.length} rows shown`, `عرض ${shown.length} من ${rows.length}`) : count(rows.length)}</span>}
              <strong>{t("Total", "الإجمالي")} <span dir="ltr">{formatAmount(status.total)}</span></strong>
            </div>
          </>}
        </div>
      </div>
      <div className="rc-actions">
        <Link to="/opening-balances" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link>
        <p id="cs-hint" role="status" className={ready ? "rc-hint ready" : blocked ? "rc-hint" : "rc-hint cs-quiet"}>{ready ? <CircleCheck size={13} /> : blocked ? <TriangleAlert size={13} /> : null}<span>{hint} {blocked && (blocked !== kind || (blockedStat?.issues ?? 0) > 0) && <button type="button" onClick={() => { open(blocked); if ((blockedStat?.issues ?? 0) > 0) setReviewOnly(true); }}>{t("Show", "اعرض")}</button>}</span></p>
        <div className="ob-actions">
          <button type="button" className="ob-skip" onClick={() => setNotice("skip")}>{t("Skip for now", "تخطَّ الآن")}</button>
          <button type="button" className="continue-button" disabled={!ready} aria-describedby="cs-hint" onClick={() => setNotice("saved")}><Check size={16} />{t("Save and finish", "احفظ وأنهِ الإعداد")}</button>
        </div>
      </div>
    </div>
    <Dialog open={draft !== null} onOpenChange={next => { if (!next) setDraft(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}>
      <DialogTitle>{t(`Edit ${tx.one}`, `تعديل ${tx.one}`)}</DialogTitle>
      <DialogDescription>{stock ? t("Every item needs a name, a quantity and a unit cost.", "يحتاج كل صنف إلى اسم وكمية وتكلفة وحدة.") : t("Every row needs a name and an unpaid amount. Dates and the number are optional.", "يحتاج كل سطر إلى اسم ومبلغ غير مدفوع. التواريخ والرقم اختيارية.")}</DialogDescription>
      {draft && <form onSubmit={save} className="rc-edit-form" noValidate>
        <div className="cs-edit-fields"><Fields arabic={arabic} kind={kind} draft={draft} set={next => { setDraft(next); setDraftError(false); }} prefix="cs-edit" names={names} nameRef={null} /></div>
        {draftError && <p className="form-error" role="alert">{stock ? t("Add an item name, a quantity and a unit cost.", "أضف اسم الصنف والكمية وتكلفة الوحدة.") : t("Add a name and an unpaid amount above zero.", "أضف اسماً ومبلغاً غير مدفوع أكبر من صفر.")}</p>}
        <div className="ob-dialog-actions"><button type="button" className="ob-skip" onClick={() => setDraft(null)}>{t("Cancel", "إلغاء")}</button><button type="submit" className="continue-button justify-center">{t("Save changes", "احفظ التغييرات")}</button></div>
      </form>}
    </DialogContent></Dialog>
    <Dialog open={mismatch !== null} onOpenChange={next => { if (!next) setMismatch(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}>
      <DialogTitle>{t("Your file’s total doesn’t match its rows", "إجمالي ملفك لا يطابق أسطره")}</DialogTitle>
      <DialogDescription>{t("This usually means a subtotal line was read as an invoice. You can load the rows and remove it here, or correct the file and upload it again.", "يعني هذا غالباً أن سطر إجمالي فرعي قُرئ كفاتورة. يمكنك تحميل الأسطر وإزالته هنا، أو تصحيح الملف ورفعه مجدداً.")}</DialogDescription>
      <dl className="cs-dl"><dt>{t("Total line in your file (row 35)", "سطر الإجمالي في ملفك (السطر 35)")}</dt><dd dir="ltr">{formatAmount(openingTargets.customers)}</dd><dt>{t("Rows we read add up to", "مجموع الأسطر التي قرأناها")}</dt><dd dir="ltr">{formatAmount(fileStatus.total)}</dd><dt>{t("Difference", "الفرق")}</dt><dd dir="ltr">{formatAmount(fileStatus.difference)}</dd></dl>
      <div className="ob-dialog-actions"><button type="button" className="ob-skip" onClick={() => setMismatch(null)}>{t("Upload a corrected file", "ارفع ملفاً مصحّحاً")}</button><button type="button" className="continue-button justify-center" onClick={() => { update("customers", { file: mismatch ?? "", manual: false, rows: sampleCustomerRows }); setMismatch(null); }}>{t("Load the rows and fix them here", "حمّل الأسطر وصحّحها هنا")}</button></div>
    </DialogContent></Dialog>
    <Dialog open={notice !== null} onOpenChange={next => { if (!next) setNotice(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}>
      <div className="welcome-symbol"><Users size={25} /></div>
      {notice === "skip" ? <>
        <DialogTitle>{t("Skip this for now?", "تخطّي هذه الخطوة الآن؟")}</DialogTitle>
        <DialogDescription>{t("You can add this later: names on the Customers and Vendors screens, stock on the Inventory screen. A reminder stays in your Taskbox until it is done.", "يمكنك إضافة ذلك لاحقاً: الأسماء من شاشتي العملاء والموردين، والمخزون من شاشة المخزون. يبقى تذكير في صندوق المهام حتى تكتمل.")}</DialogDescription>
        <div className="ob-dialog-actions"><button type="button" className="ob-skip" onClick={() => setNotice("skipped")}>{t("Skip and finish", "تخطَّ وأنهِ")}</button><button type="button" className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Keep adding", "تابع الإضافة")}</button></div>
      </> : <>
        <DialogTitle>{notice === "saved" ? t("Ready to save and finish", "جاهز للحفظ والإنهاء") : notice === "skipped" ? t("Setup finished without these details", "انتهى الإعداد بدون هذه التفاصيل") : t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً")}</DialogTitle>
        <DialogDescription>{t("This is a design preview. Nothing is saved, and this step still needs connecting to your existing Haseeb flow.", "هذه معاينة للتصميم. لا يُحفظ شيء، ولا تزال هذه الخطوة بحاجة للربط بإعداد حسيب الحالي.")}</DialogDescription>
        <button type="button" className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Back to customers and suppliers", "العودة إلى العملاء والموردين")}</button>
      </>}
    </DialogContent></Dialog>
  </section>;
}
