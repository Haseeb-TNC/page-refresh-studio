import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ChevronDown, CircleAlert, CircleCheck, FileSpreadsheet, Info, Pencil, Plus, RefreshCw, Search, Trash2, TriangleAlert } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ACCOUNT_TYPES } from "@/lib/chart-accounts";
import { canConfirmImport, duplicateCodes, reviewReason, sampleReviewRows, type RequiredJob, type ReviewRow } from "@/lib/chart-review";

type Tab = "accounts" | "required" | "left";
type Draft = { id: number | null; code: string; name: string; type: string; category: string };
const JOBS: readonly RequiredJob[] = ["receivables", "retained", "suspense"];
const HASEEB = "haseeb";

export function ReviewChartDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const navigate = useNavigate();
  const [rows, setRows] = useState<readonly ReviewRow[]>(sampleReviewRows);
  const [tab, setTab] = useState<Tab>("accounts");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [notesOpen, setNotesOpen] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftError, setDraftError] = useState(false);
  const [removed, setRemoved] = useState<{ row: ReviewRow; index: number } | null>(null);
  const [own, setOwn] = useState<Record<RequiredJob, string>>({ receivables: HASEEB, retained: HASEEB, suspense: HASEEB });
  const [notice, setNotice] = useState<"later" | "columns" | null>(null);

  // A Haseeb-added account drops off the list once one of the user's own accounts does its job.
  const list = rows.filter(row => !row.job || own[row.job] === HASEEB);
  const mine = rows.filter(row => !row.job && reviewReason(row) === null);
  const duplicates = duplicateCodes(list);
  const reviewCount = list.filter(row => reviewReason(row) !== null).length;
  const assignedCount = list.filter(row => row.assigned).length;
  const ready = canConfirmImport(list);
  const q = query.trim().toLowerCase();
  const shown = list.filter(row => (!reviewOnly || reviewReason(row) !== null) && (q === "" || `${row.code} ${row.name} ${row.type} ${row.category}`.toLowerCase().includes(q)));

  const jobText: Record<RequiredJob, [string, string]> = {
    receivables: [t("Customer receivables", "ذمم العملاء"), t("Invoices need it to record what customers owe you.", "تحتاجه الفواتير لتسجيل ما يدين به العملاء لك.")],
    retained: [t("Retained earnings", "الأرباح المحتجزة"), t("Closing a year needs it to carry the profit forward.", "يحتاجه إقفال السنة لترحيل الأرباح.")],
    suspense: [t("Suspense (entries waiting to be sorted)", "حساب معلّق (قيود بانتظار التصنيف)"), t("Holds entries Haseeb cannot sort yet, so nothing is lost.", "يحفظ القيود التي لا يستطيع حسيب تصنيفها بعد حتى لا يضيع شيء.")],
  };
  const leftOut: [string, string, string][] = [
    [t("Row 9", "السطر 9"), "3000 Equity", t("Haseeb’s account Equity already uses code 3000.", "حساب حسيب «حقوق الملكية» يستخدم الرمز 3000 بالفعل.")],
    [t("Row 14", "السطر 14"), t("Unreadable row", "سطر غير مقروء"), t("We couldn’t read this row, so it has no code, name or type.", "تعذّرت قراءة هذا السطر، فلا رمز له ولا اسم ولا نوع.")],
    [t("Row 19", "السطر 19"), t("Unreadable row", "سطر غير مقروء"), t("We couldn’t read this row, so it has no code, name or type.", "تعذّرت قراءة هذا السطر، فلا رمز له ولا اسم ولا نوع.")],
  ];
  const notes = [
    ...[...duplicates].map(code => t(`More than one account uses code ${code}. Give each account its own code.`, `أكثر من حساب يستخدم الرمز ${code}. أعطِ كل حساب رمزاً خاصاً به.`)),
    ...(assignedCount > 0 ? [t(`${assignedCount === 1 ? "1 account" : `${assignedCount} accounts`} had no code, so we added one by type (assets 1000s, liabilities 2000s, equity 3000s, income 4000s, expenses 5000s). You can change it.`, `${assignedCount === 1 ? "حساب واحد" : `${assignedCount} حسابات`} بلا رمز، فأضفنا رمزاً حسب النوع (الأصول 1000، الالتزامات 2000، حقوق الملكية 3000، الإيرادات 4000، المصروفات 5000). يمكنك تغييره.`)] : []),
  ];

  const edit = (row: ReviewRow) => { setDraftError(false); setDraft({ id: row.id, code: row.code, name: row.name, type: (ACCOUNT_TYPES as readonly string[]).includes(row.type) ? row.type : "", category: row.category }); };
  const add = () => { setDraftError(false); setDraft({ id: null, code: "", name: "", type: "", category: "" }); };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;
    const next = { code: draft.code.trim(), name: draft.name.trim(), type: draft.type, category: draft.category.trim() };
    if (reviewReason({ id: 0, ...next }) !== null) { setDraftError(true); return; }
    if (draft.id === null) setRows([...rows, { id: Math.max(0, ...rows.map(row => row.id)) + 1, ...next }].sort((a, b) => a.code.localeCompare(b.code)));
    else setRows(rows.map(row => { if (row.id !== draft.id) return row; const { assigned: _assigned, ...rest } = row; return next.code === row.code ? { ...row, ...next } : { ...rest, ...next }; }));
    setDraft(null);
  };
  const remove = (row: ReviewRow) => { setRemoved({ row, index: rows.indexOf(row) }); setRows(rows.filter(item => item !== row)); };
  const undo = () => { if (!removed) return; const next = [...rows]; next.splice(removed.index, 0, removed.row); setRows(next); setRemoved(null); };
  const showReview = () => { setTab("accounts"); setReviewOnly(true); setQuery(""); };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (ready) navigate({ to: "/opening-balances" }); };
  const label = (row: ReviewRow) => `${row.code} ${row.name}`.trim();

  const tabs: [Tab, string, number][] = [["accounts", t("Your accounts", "حساباتك"), list.length], ["required", t("Accounts Haseeb needs", "حسابات يحتاجها حسيب"), JOBS.length], ["left", t("Left out", "مستبعدة"), leftOut.length]];

  return <section className="company-content chart-content rc">
    <div className="rc-head">
      <div><h1>{t("Review your chart of accounts", "راجع دليل حساباتك")}<span className="heading-dot">.</span></h1><p className="intro">{t("This is what we read from your file. Fix what needs review, then confirm.", "هذا ما قرأناه من ملفك. أصلح ما يحتاج مراجعة ثم أكّد.")}</p></div>
      <button type="button" className="setup-later" onClick={() => setNotice("later")}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button>
    </div>
    <div className="rc-file">
      <FileSpreadsheet size={16} strokeWidth={1.6} />
      <span><strong dir="auto">chart-of-accounts.xlsx</strong> · {t("17 of 20 rows read", "تمت قراءة 17 من 20 سطراً")}</span>
      <Link to="/import-chart" className="rc-file-link"><RefreshCw size={12} />{t("Upload different file", "ارفع ملفاً آخر")}</Link>
    </div>
    <form onSubmit={submit} className="rc-form">
      <div className="rc-card">
        <div className="rc-tabs" role="tablist" aria-label={t("Import review", "مراجعة الاستيراد")}>{tabs.map(([value, text, count]) => <button key={value} type="button" role="tab" id={`rc-tab-${value}`} aria-selected={tab === value} aria-controls="rc-panel" onClick={() => setTab(value)}>{text}<span>{count}</span></button>)}</div>
        <div className="rc-panel" role="tabpanel" id="rc-panel" aria-labelledby={`rc-tab-${tab}`}>
          {tab === "accounts" && <>
            <div className="rc-tools">
              <div className="accounts-search"><Search size={14} /><input className="company-input" type="search" aria-label={t("Search accounts", "البحث في الحسابات")} placeholder={t("Search code or name", "ابحث بالرمز أو الاسم")} value={query} onChange={event => setQuery(event.target.value)} /></div>
              <div className="accounts-filters" role="group" aria-label={t("Show", "عرض")}>
                <button type="button" className="accounts-filter" aria-pressed={!reviewOnly} onClick={() => setReviewOnly(false)}>{t("All", "الكل")} <span>{list.length}</span></button>
                <button type="button" className={reviewCount > 0 ? "accounts-filter attention" : "accounts-filter"} aria-pressed={reviewOnly} onClick={() => setReviewOnly(true)}>{t("Needs review", "تحتاج مراجعة")} <span>{reviewCount}</span></button>
              </div>
              <button type="button" className="rc-add" onClick={add}><Plus size={13} />{t("Add account", "أضف حساباً")}</button>
            </div>
            {notes.length > 0 && <div className="rc-notes">
              <button type="button" aria-expanded={notesOpen} aria-controls="rc-notes-list" onClick={() => setNotesOpen(!notesOpen)}><TriangleAlert size={13} />{t(notes.length === 1 ? "1 thing to know about your file" : `${notes.length} things to know about your file`, notes.length === 1 ? "ملاحظة واحدة عن ملفك" : `${notes.length} ملاحظات عن ملفك`)}<ChevronDown size={13} className={notesOpen ? "flipped" : undefined} /></button>
              {notesOpen && <ul id="rc-notes-list">{notes.map(note => <li key={note}>{note}</li>)}</ul>}
            </div>}
            <div className="rc-scroll" tabIndex={0} role="region" aria-label={t("Accounts list", "قائمة الحسابات")}>
              {shown.length === 0 ? <div className="accounts-empty ob-empty">{reviewOnly && q === "" ? <><CircleCheck size={18} /><p>{t("Nothing left to review.", "لم يبقَ شيء للمراجعة.")}</p><button type="button" className="accounts-toggle" onClick={() => setReviewOnly(false)}>{t("Show all accounts", "عرض كل الحسابات")}</button></> : <p>{t("No accounts match your search.", "لا توجد حسابات مطابقة لبحثك.")}</p>}</div> : <table className="accounts-table rc-table">
                <thead><tr><th scope="col">{t("Code", "الرمز")}</th><th scope="col">{t("Account", "الحساب")}</th><th scope="col">{t("Type and category", "النوع والفئة")}</th><th scope="col"><span className="sr-only">{t("Actions", "إجراءات")}</span></th></tr></thead>
                <tbody>{shown.map(row => {
                  const reason = reviewReason(row);
                  return <tr key={row.id} className={reason ? "rc-review" : undefined}>
                    <td className="account-code" dir="ltr">{row.code || "—"}</td>
                    <td className="rc-name">
                      {row.name && <span dir="auto">{row.name}</span>}
                      {reason && <button type="button" className="rc-badge review" onClick={() => edit(row)}><CircleAlert size={11} />{reason === "name" ? t("Add a name", "أضف اسماً") : reason === "type" ? t("Choose a type", "اختر نوعاً") : t("Add a code", "أضف رمزاً")}</button>}
                      {row.job && <span className="rc-badge" title={jobText[row.job][1]}>{t("Added by Haseeb", "أضافه حسيب")}</span>}
                      {duplicates.has(row.code) && <span className="rc-badge warn">{t("Duplicate code", "رمز مكرر")}</span>}
                      {row.assigned && <span className="rc-badge warn">{t("Code added by us", "أضفنا الرمز")}</span>}
                    </td>
                    <td className="rc-type">{reason === "type" ? <span className="rc-unknown">{row.type ? t(`“${row.type}” isn’t a type we know`, `«${row.type}» ليس نوعاً معروفاً`) : t("No type", "بلا نوع")}</span> : <>{row.type}{row.category && <span> · {row.category}</span>}</>}</td>
                    <td className="rc-row-actions">
                      <button type="button" aria-label={t(`Edit ${label(row)}`, `تعديل ${label(row)}`)} onClick={() => edit(row)}><Pencil size={13} /></button>
                      {row.job ? <span className="rc-locked" title={t("Haseeb needs this account. To replace it, choose one of yours under Accounts Haseeb needs.", "يحتاج حسيب هذا الحساب. لاستبداله اختر أحد حساباتك من «حسابات يحتاجها حسيب».")}><Info size={13} /></span> : <button type="button" className="danger" aria-label={t(`Remove ${label(row)}`, `إزالة ${label(row)}`)} onClick={() => remove(row)}><Trash2 size={13} /></button>}
                    </td>
                  </tr>;
                })}</tbody>
              </table>}
            </div>
            <div className="rc-foot" role="status">
              {removed ? <span>{t(`Removed ${label(removed.row)}.`, `تمت إزالة ${label(removed.row)}.`)} <button type="button" onClick={undo}>{t("Undo", "تراجع")}</button></span> : <span>{t(`${shown.length} of ${list.length} accounts shown`, `عرض ${shown.length} من ${list.length} حساباً`)}</span>}
              <button type="button" onClick={() => setNotice("columns")}>{t("Columns look wrong?", "الأعمدة غير صحيحة؟")}</button>
            </div>
          </>}
          {tab === "required" && <div className="rc-scroll rc-pad">
            <p className="rc-lead">{t("Haseeb needs one account for each job below. We added a recommended one where your file has none. Keep it, or use one of your own.", "يحتاج حسيب حساباً واحداً لكل مهمة أدناه. أضفنا حساباً موصى به حيث لا يحتوي ملفك على واحد. احتفظ به أو استخدم أحد حساباتك.")}</p>
            {JOBS.map(job => {
              const added = rows.find(row => row.job === job);
              const chosen = own[job] === HASEEB ? added : rows.find(row => String(row.id) === own[job]);
              return <div className="rc-job" key={job}>
                <div className="rc-job-text"><small>{jobText[job][0]}</small><strong dir="auto">{chosen ? label(chosen) : "—"}</strong><p>{jobText[job][1]}</p></div>
                <div className="rc-job-actions">
                  <Select value={own[job]} onValueChange={value => setOwn({ ...own, [job]: value })} dir={arabic ? "rtl" : "ltr"}>
                    <SelectTrigger aria-label={t(`Account for ${jobText[job][0]}`, `حساب ${jobText[job][0]}`)} className="company-input business-select rc-select"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value={HASEEB}>{t("Haseeb’s account (recommended)", "حساب حسيب (موصى به)")}</SelectItem>{mine.map(row => <SelectItem key={row.id} value={String(row.id)}>{label(row)}</SelectItem>)}</SelectContent>
                  </Select>
                  {own[job] === HASEEB && added && <button type="button" className="import-remove rc-edit" onClick={() => edit(added)}><Pencil size={12} />{t("Edit", "تعديل")}</button>}
                </div>
              </div>;
            })}
          </div>}
          {tab === "left" && <div className="rc-scroll rc-pad">
            <p className="rc-lead">{t("These rows from your file won’t be imported. You can continue without them, add them yourself with Add account, or fix your file and upload it again.", "لن تُستورد هذه الأسطر من ملفك. يمكنك المتابعة بدونها، أو إضافتها بنفسك عبر «أضف حساباً»، أو تصحيح ملفك ورفعه مجدداً.")}</p>
            <ul className="rc-left">{leftOut.map(([row, what, why]) => <li key={row}><span>{row}</span><div><strong dir="auto">{what}</strong><p>{why}</p></div></li>)}</ul>
            <button type="button" className="rc-add" onClick={() => { setTab("accounts"); add(); }}><Plus size={13} />{t("Add account", "أضف حساباً")}</button>
          </div>}
        </div>
      </div>
      <div className="rc-actions">
        <Link to="/import-chart" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link>
        <p id="rc-hint" role="status" className={ready ? "rc-hint ready" : "rc-hint"}>{ready ? <><CircleCheck size={13} />{t(`${list.length} accounts are ready to import.`, `${list.length} حساباً جاهزاً للاستيراد.`)}</> : list.length === 0 ? t("Add at least one account to continue.", "أضف حساباً واحداً على الأقل للمتابعة.") : <><TriangleAlert size={13} /><span>{t(reviewCount === 1 ? "1 account needs review: edit it or remove it." : `${reviewCount} accounts need review: edit each one or remove it.`, reviewCount === 1 ? "حساب واحد يحتاج مراجعة: عدّله أو أزله." : `${reviewCount} حسابات تحتاج مراجعة: عدّل كلاً منها أو أزله.`)} <button type="button" onClick={showReview}>{t("Show them", "اعرضها")}</button></span></>}</p>
        <button type="submit" className="continue-button" disabled={!ready} aria-describedby="rc-hint">{t("Confirm import", "أكّد الاستيراد")}<ArrowRight size={17} /></button>
      </div>
    </form>
    <Dialog open={draft !== null} onOpenChange={open => { if (!open) setDraft(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}>
      <DialogTitle>{draft?.id === null ? t("Add an account", "أضف حساباً") : t("Edit account", "تعديل الحساب")}</DialogTitle>
      <DialogDescription>{t("Every account needs a code, a name and a type.", "يحتاج كل حساب إلى رمز واسم ونوع.")}</DialogDescription>
      {draft && <form onSubmit={save} className="rc-edit-form" noValidate>
        <div className="company-field"><label htmlFor="rc-code">{t("Code", "الرمز")} <span>*</span></label><input id="rc-code" className="company-input" dir="ltr" inputMode="numeric" value={draft.code} onChange={event => { setDraftError(false); setDraft({ ...draft, code: event.target.value }); }} /></div>
        <div className="company-field"><label htmlFor="rc-name">{t("Name", "الاسم")} <span>*</span></label><input id="rc-name" className="company-input" value={draft.name} onChange={event => { setDraftError(false); setDraft({ ...draft, name: event.target.value }); }} /></div>
        <div className="company-field"><label htmlFor="rc-type">{t("Type", "النوع")} <span>*</span></label>
          <Select value={draft.type} onValueChange={value => { setDraftError(false); setDraft({ ...draft, type: value }); }} dir={arabic ? "rtl" : "ltr"}><SelectTrigger id="rc-type" className="company-input"><SelectValue placeholder={t("Choose a type", "اختر نوعاً")} /></SelectTrigger><SelectContent>{ACCOUNT_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent></Select></div>
        <div className="company-field"><label htmlFor="rc-category">{t("Category", "الفئة")} <small>{t("Optional", "اختياري")}</small></label><input id="rc-category" className="company-input" value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })} /></div>
        {draftError && <p className="form-error" role="alert">{t("Add a code, a name and a type to save this account.", "أضف رمزاً واسماً ونوعاً لحفظ هذا الحساب.")}</p>}
        <div className="ob-dialog-actions"><button type="button" className="ob-skip" onClick={() => setDraft(null)}>{t("Cancel", "إلغاء")}</button><button type="submit" className="continue-button justify-center">{t("Save account", "احفظ الحساب")}</button></div>
      </form>}
    </DialogContent></Dialog>
    <Dialog open={notice !== null} onOpenChange={open => { if (!open) setNotice(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}>
      <div className="welcome-symbol"><FileSpreadsheet size={25} /></div>
      <DialogTitle>{notice === "columns" ? t("Columns look wrong?", "الأعمدة غير صحيحة؟") : t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً")}</DialogTitle>
      <DialogDescription>{notice === "columns" ? t("Here you would tell Haseeb which column in your file holds the code, name and type. This design preview doesn’t include that step yet.", "هنا تحدّد لحسيب أي عمود في ملفك يحتوي الرمز والاسم والنوع. لا تتضمن معاينة التصميم هذه الخطوة بعد.") : t("This is a design preview, so this step still needs connecting to your existing Haseeb flow.", "هذه معاينة للتصميم، ولا تزال هذه الخطوة بحاجة للربط بإعداد حسيب الحالي.")}</DialogDescription>
      <button type="button" className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Back to review", "العودة إلى المراجعة")}</button>
    </DialogContent></Dialog>
  </section>;
}
