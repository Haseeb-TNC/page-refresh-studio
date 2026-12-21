import { useState, type DragEvent, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, ChevronsUpDown, CircleAlert, CircleCheck, FileSpreadsheet, Info, Pencil, RefreshCw, Scale, Search, Upload, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { acceptedChartFile } from "@/lib/chart-import";
import { industryAccounts } from "@/lib/chart-accounts";
import { balanceTotals, formatBalance, postBlockers, sampleBalanceRows, type BalanceRow } from "@/lib/opening-balances";

const PAGE_SIZE = 10;
type Filter = "all" | "review" | "matched";
type Notice = "post" | "later" | "skip" | "skipped" | null;

function AccountPicker({ arabic, label, startOpen = false, onPick, onClose }: { arabic: boolean; label: string; startOpen?: boolean; onPick: (account: string) => void; onClose?: () => void }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [open, setOpen] = useState(startOpen);
  return <Popover open={open} onOpenChange={next => { setOpen(next); if (!next) onClose?.(); }}>
    <PopoverTrigger asChild><button type="button" role="combobox" aria-expanded={open} aria-label={label} className="company-input ob-picker"><span>{t("Choose an account", "اختر حساباً")}</span><ChevronsUpDown size={13} /></button></PopoverTrigger>
    <PopoverContent align="start" className="ob-picker-panel p-0"><Command dir={arabic ? "rtl" : "ltr"}>
      <CommandInput placeholder={t("Search by name or code", "ابحث بالاسم أو الرمز")} />
      <CommandList><CommandEmpty>{t("No accounts found.", "لا توجد حسابات.")}</CommandEmpty><CommandGroup>
        {industryAccounts.map(account => <CommandItem key={account.code} value={`${account.code} ${account.name}`} onSelect={() => { onPick(`${account.code} ${account.name}`); setOpen(false); }}><span className="ob-picker-code" dir="ltr">{account.code}</span>{account.name}</CommandItem>)}
      </CommandGroup></CommandList>
    </Command></PopoverContent>
  </Popover>;
}

export function OpeningBalancesDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const navigate = useNavigate();
  const [file, setFile] = useState("");
  const [date, setDate] = useState("");
  const [rows, setRows] = useState<readonly BalanceRow[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const totals = balanceTotals(rows);
  const blockers = postBlockers(rows, date);
  const matchedCount = rows.length - blockers.unmatched;
  const q = query.trim().toLowerCase();
  const found = rows.filter(row => (filter === "all" || (filter === "review") === (row.match === null)) && (q === "" || row.code.toLowerCase().includes(q) || row.name.toLowerCase().includes(q) || (row.match ?? "").toLowerCase().includes(q)));
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = found.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const take = (name: string | undefined) => {
    if (!name) return;
    if (!acceptedChartFile(name)) { setError(true); return; }
    setError(false); setFile(name); setRows(sampleBalanceRows); setFilter("all"); setQuery(""); setPage(1); setEditing(null);
  };
  const remove = () => { setFile(""); setRows([]); setEditing(null); };
  const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); setDragging(false); take(event.dataTransfer.files[0]?.name); };
  const match = (code: string, account: string) => { setRows(rows.map(row => row.code === code ? { ...row, match: account } : row)); setEditing(null); };
  const choose = (next: Filter) => { setFilter(next); setPage(1); };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (blockers.ready) navigate({ to: "/customers-suppliers" }); };

  const todo = [
    blockers.unmatched > 0 ? t(blockers.unmatched === 1 ? "match 1 account" : `match ${blockers.unmatched} accounts`, blockers.unmatched === 1 ? "طابق حساباً واحداً" : `طابق ${blockers.unmatched} حسابات`) : "",
    blockers.missingDate ? t("choose the trial balance date", "اختر تاريخ ميزان المراجعة") : "",
    blockers.unbalanced ? t("make debits equal credits", "اجعل المدين مساوياً للدائن") : "",
  ].filter(Boolean);
  const hint = !file ? t("Upload your trial balance to post it, or skip this for now.", "ارفع ميزان المراجعة لترحيله، أو تخطَّ هذه الخطوة الآن.")
    : blockers.ready ? t("Everything is matched and balanced. You’re ready to continue.", "كل شيء مطابق ومتوازن. أنت جاهز للمتابعة.")
    : t(`To continue, ${todo.join(" and ")}.`, `للمتابعة، ${todo.join(" و")}.`);

  const filters: [Filter, string, number][] = [["all", t("All", "الكل"), rows.length], ["review", t("Needs review", "تحتاج مراجعة"), blockers.unmatched], ["matched", t("Matched", "مطابقة"), matchedCount]];

  return <section className="company-content chart-content">
    <div className="company-title-row"><div className="welcome-symbol"><Scale size={25} strokeWidth={1.6} /></div><button type="button" className="setup-later" onClick={() => setNotice("later")}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button></div>
    <div className="section-label">{t("YOUR STARTING POINT", "نقطة بدايتك")}</div>
    <h1>{t("Opening balances", "الأرصدة الافتتاحية")}<span className="heading-dot">.</span></h1>
    <p className="intro">{t("Upload your trial balance. Haseeb records it as your starting point.", "ارفع ميزان المراجعة. يسجّله حسيب كنقطة بدايتك.")}</p>
    <form onSubmit={submit}>
      <div className="ob-step">
        <span className="ob-step-number">1</span>
        <div className="company-field ob-date">
          <label htmlFor="trial-balance-date">{t("Trial balance date", "تاريخ ميزان المراجعة")} <span>*</span></label>
          <input id="trial-balance-date" type="date" className="company-input" value={date} onChange={event => setDate(event.target.value)} />
          <p>{t("The date these balances are as of, usually the last day in your old system. Your books in Haseeb begin the next day.", "التاريخ الذي تعود إليه هذه الأرصدة، وهو عادةً آخر يوم في نظامك السابق. تبدأ دفاترك في حسيب في اليوم التالي.")}</p>
        </div>
      </div>
      <div className="ob-step">
        <span className="ob-step-number">2</span>
        <div className="ob-step-body">
          <div className="ob-step-title">{t("Trial balance file", "ملف ميزان المراجعة")}</div>
          {file ? <div className="import-file ob-file">
            <span className="chart-option-icon"><FileSpreadsheet size={20} strokeWidth={1.6} /></span>
            <span className="chart-option-text"><strong dir="auto">{file}</strong><span>{t(`${rows.length} accounts found in your file.`, `تم العثور على ${rows.length} حساباً في ملفك.`)}</span></span>
            <span className="ob-file-actions">
              <label className="import-remove ob-replace"><input type="file" accept=".csv,.xlsx" onChange={event => { take(event.target.files?.[0]?.name); event.target.value = ""; }} /><RefreshCw size={12} />{t("Replace", "استبدال")}</label>
              <button type="button" className="import-remove" onClick={remove}><X size={13} />{t("Remove", "إزالة")}</button>
            </span>
          </div> : <label className={dragging ? "chart-drop import-drop ob-drop dragging" : "chart-drop import-drop ob-drop"} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
            <input type="file" accept=".csv,.xlsx" onChange={event => { take(event.target.files?.[0]?.name); event.target.value = ""; }} />
            <span className="chart-option-icon"><Upload size={20} strokeWidth={1.6} /></span>
            <strong>{t("Choose CSV or Excel file", "اختر ملف CSV أو إكسل")}</strong>
            <span className="import-drop-sub">{t("or drag and drop it here", "أو اسحبه وأفلته هنا")}</span>
            <span>{t("Accepted: CSV, XLSX", "الصيغ المقبولة: CSV و XLSX")}</span>
          </label>}
          {error && <p className="form-error" role="alert">{t("That file type isn’t supported. Choose a CSV or XLSX file.", "هذا النوع من الملفات غير مدعوم. اختر ملف CSV أو XLSX.")}</p>}
          {!file && <div className="company-hint"><Info size={15} /><span>{t("Your file needs an account code, account name, debit and credit for each line. We’ll match each line to your chart of accounts and show you the result before anything is posted.", "يجب أن يحتوي ملفك على رمز الحساب واسمه والمدين والدائن لكل سطر. سنطابق كل سطر مع دليل حساباتك ونعرض لك النتيجة قبل ترحيل أي شيء.")}</span></div>}
        </div>
      </div>

      {file && <div className="ob-step">
        <span className="ob-step-number">3</span>
        <div className="ob-step-body">
          <div className="ob-step-title">{t("Check the accounts", "راجع الحسابات")}</div>
          <div className="ob-summary">
            <div className="ob-stat"><CircleCheck size={16} /><div><strong>{t(`${matchedCount} of ${rows.length}`, `${matchedCount} من ${rows.length}`)}</strong><span>{t("accounts matched", "حسابات مطابقة")}</span></div></div>
            {blockers.unmatched > 0 ? <button type="button" className="ob-stat review" onClick={() => choose("review")}><CircleAlert size={16} /><div><strong>{blockers.unmatched}</strong><span>{t("need an account · Review", "تحتاج حساباً · مراجعة")}</span></div></button>
              : <div className="ob-stat"><CircleCheck size={16} /><div><strong>{t("All set", "جاهز")}</strong><span>{t("nothing left to review", "لا شيء للمراجعة")}</span></div></div>}
            <div className={blockers.unbalanced ? "ob-stat review" : "ob-stat"}><Scale size={16} /><div><strong>{blockers.unbalanced ? t("Not balanced", "غير متوازن") : t("Balanced", "متوازن")}</strong><span dir="ltr">{formatBalance(totals.debit)} = {formatBalance(totals.credit)}</span></div></div>
          </div>
          <div className="accounts-panel">
            <div className="accounts-tools ob-tools">
              <div className="accounts-search"><Search size={14} /><input className="company-input" type="search" aria-label={t("Search accounts", "البحث في الحسابات")} placeholder={t("Search code or account", "ابحث بالرمز أو الحساب")} value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></div>
              <div className="accounts-filters" role="group" aria-label={t("Show", "عرض")}>{filters.map(([value, label, count]) => <button key={value} type="button" className={value === "review" && count > 0 ? "accounts-filter attention" : "accounts-filter"} aria-pressed={filter === value} onClick={() => choose(value)}>{label} <span>{count}</span></button>)}</div>
            </div>
            {shown.length === 0 ? <div className="accounts-empty ob-empty">{filter === "review" && q === "" ? <><CircleCheck size={18} /><p>{t("Every account is matched.", "جميع الحسابات مطابقة.")}</p><button type="button" className="accounts-toggle" onClick={() => choose("all")}>{t("Show all accounts", "عرض كل الحسابات")}</button></> : <p>{t("No accounts match your search.", "لا توجد حسابات مطابقة لبحثك.")}</p>}</div> : <table className="accounts-table ob-table">
              <thead><tr><th scope="col">{t("In your file", "في ملفك")}</th><th scope="col">{t("Haseeb account", "حساب حسيب")}</th><th scope="col" className="ob-amount">{t("Debit", "مدين")}</th><th scope="col" className="ob-amount">{t("Credit", "دائن")}</th></tr></thead>
              <tbody>{shown.map(row => {
                const picking = row.match === null || editing === row.code;
                return <tr key={row.code} className={row.match === null ? "ob-unmatched" : undefined}>
                  <td className="ob-source"><span className="account-code" dir="ltr">{row.code}</span><span>{row.name}</span></td>
                  <td className="ob-match">{picking
                    ? <><AccountPicker key={editing === row.code ? "edit" : "new"} arabic={arabic} label={t(`Haseeb account for ${row.code} ${row.name}`, `حساب حسيب لـ ${row.code} ${row.name}`)} startOpen={editing === row.code} onPick={account => match(row.code, account)} onClose={() => setEditing(null)} />{row.match === null && <span className="ob-match-note"><CircleAlert size={11} />{t("No match found. Choose an account.", "لم يُعثر على تطابق. اختر حساباً.")}</span>}</>
                    : <span className="ob-matched"><Check size={12} strokeWidth={3} /><span dir="auto">{row.match}</span><button type="button" className="ob-edit" aria-label={t(`Change account for ${row.code} ${row.name}`, `تغيير حساب ${row.code} ${row.name}`)} onClick={() => setEditing(row.code)}><Pencil size={12} /></button></span>}</td>
                  <td className="ob-amount" data-label={t("Debit", "مدين")} dir="ltr">{formatBalance(row.debit)}</td>
                  <td className="ob-amount" data-label={t("Credit", "دائن")} dir="ltr">{formatBalance(row.credit)}</td>
                </tr>;
              })}</tbody>
              <tfoot><tr><td colSpan={2}>{t(`Total of all ${rows.length} accounts`, `إجمالي جميع الحسابات (${rows.length})`)}</td><td className="ob-amount" data-label={t("Debit", "مدين")} dir="ltr">{formatBalance(totals.debit)}</td><td className="ob-amount" data-label={t("Credit", "دائن")} dir="ltr">{formatBalance(totals.credit)}</td></tr></tfoot>
            </table>}
            <div className="accounts-footer">
              <span>{found.length === 0 ? t("0 accounts", "٠ حساب") : t(`Showing ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, found.length)} of ${found.length}`, `عرض ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, found.length)} من ${found.length}`)}</span>
              {pages > 1 && <div className="accounts-pager"><button type="button" aria-label={t("Previous page", "الصفحة السابقة")} disabled={current <= 1} onClick={() => setPage(current - 1)}><ChevronLeft size={14} /></button><span>{t(`Page ${current} of ${pages}`, `صفحة ${current} من ${pages}`)}</span><button type="button" aria-label={t("Next page", "الصفحة التالية")} disabled={current >= pages} onClick={() => setPage(current + 1)}><ChevronRight size={14} /></button></div>}
            </div>
          </div>
        </div>
      </div>}

      <div className="continue-row ob-actions-row">
        <Link to="/review-chart" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link>
        <div className="ob-actions">
          <button type="button" className="ob-skip" onClick={() => setNotice("skip")}>{t("Skip for now", "تخطَّ الآن")}</button>
          <button type="submit" className="continue-button" disabled={!blockers.ready} aria-describedby="opening-balances-hint"><Check size={16} />{t("Post opening balances and continue", "رحّل الأرصدة الافتتاحية وتابع")}</button>
        </div>
      </div>
      <p className={blockers.ready ? "design-preview-note ob-hint ready" : "design-preview-note ob-hint"} id="opening-balances-hint" role="status">{hint}</p>
      <p className="design-preview-note">{t("Design preview · Your file is not read; sample balances are shown", "معاينة التصميم · لا تتم قراءة ملفك؛ تُعرض أرصدة تجريبية")}</p>
    </form>
    <Dialog open={notice !== null} onOpenChange={open => { if (!open) setNotice(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}>
      <div className="welcome-symbol"><Scale size={25} /></div>
      {notice === "skip" ? <>
        <DialogTitle>{t("Finish without opening balances?", "الإنهاء بدون أرصدة افتتاحية؟")}</DialogTitle>
        <DialogDescription>{t("Your books will have no start date yet. Entries you record before importing your trial balance may need to be re-dated.", "لن يكون لدفاترك تاريخ بداية بعد. قد تحتاج القيود التي تسجّلها قبل استيراد ميزان المراجعة إلى إعادة تأريخ.")}</DialogDescription>
        <div className="ob-dialog-actions"><button type="button" className="ob-skip" onClick={() => setNotice("skipped")}>{t("Finish without them", "أنهِ بدونها")}</button><button type="button" className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Upload trial balance", "ارفع ميزان المراجعة")}</button></div>
      </> : <>
        <DialogTitle>{notice === "post" ? t("Opening balances are ready to post", "الأرصدة الافتتاحية جاهزة للترحيل") : notice === "later" ? t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً") : t("Setup finished without opening balances", "انتهى الإعداد بدون أرصدة افتتاحية")}</DialogTitle>
        <DialogDescription>{t("This is a design preview. Nothing is posted, and this step still needs connecting to your existing Haseeb flow.", "هذه معاينة للتصميم. لا يتم ترحيل أي شيء، ولا تزال هذه الخطوة بحاجة للربط بإعداد حسيب الحالي.")}</DialogDescription>
        <button type="button" className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Back to opening balances", "العودة إلى الأرصدة الافتتاحية")}</button>
      </>}
    </DialogContent></Dialog>
  </section>;
}
