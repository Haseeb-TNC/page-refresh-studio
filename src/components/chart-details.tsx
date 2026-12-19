import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Factory, FileSpreadsheet, Info, LayoutGrid, ListTree, LockKeyhole, Search, Upload } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ACCOUNT_TYPES, coreAccounts, filterAccounts, industryAccounts, type Account, type AccountType } from "@/lib/chart-accounts";

const PAGE_SIZE = 10;
const TYPE_AR: Record<AccountType, string> = { Assets: "الأصول", Liabilities: "الالتزامات", Equity: "حقوق الملكية", Income: "الإيرادات", Expenses: "المصروفات" };
type Choice = "core" | "industry" | "import";

function AccountPreview({ id, accounts, arabic, markNew = false }: { id: string; accounts: readonly Account[]; arabic: boolean; markNew?: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<AccountType | "all">("all");
  const [page, setPage] = useState(1);
  const found = filterAccounts(accounts, query, type);
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = found.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const typeLabel = (value: AccountType) => arabic ? TYPE_AR[value] : value;
  return <div className="accounts-preview">
    <button type="button" className="accounts-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      <ListTree size={14} />{open ? t("Hide accounts", "إخفاء الحسابات") : t(`Preview all ${accounts.length} accounts`, `معاينة جميع الحسابات (${accounts.length})`)}<ChevronDown size={14} className={open ? "flipped" : ""} />
    </button>
    {open && <div className="accounts-panel" id={id}>
      <div className="accounts-tools">
        <div className="accounts-search"><Search size={14} /><input className="company-input" type="search" aria-label={t("Search accounts", "البحث في الحسابات")} placeholder={t("Search by name or code", "ابحث بالاسم أو الرمز")} value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></div>
        <div className="accounts-filters" role="group" aria-label={t("Account type", "نوع الحساب")}>
          <button type="button" className="accounts-filter" aria-pressed={type === "all"} onClick={() => { setType("all"); setPage(1); }}>{t("All", "الكل")} <span>{accounts.length}</span></button>
          {ACCOUNT_TYPES.map(value => <button key={value} type="button" className="accounts-filter" aria-pressed={type === value} onClick={() => { setType(value); setPage(1); }}>{typeLabel(value)} <span>{filterAccounts(accounts, "", value).length}</span></button>)}
        </div>
      </div>
      {rows.length === 0 ? <p className="accounts-empty">{t("No accounts match your search.", "لا توجد حسابات مطابقة لبحثك.")}</p> : <table className="accounts-table">
        <thead><tr><th scope="col">{t("Code", "الرمز")}</th><th scope="col">{t("Account", "الحساب")}</th><th scope="col">{t("Type", "النوع")}</th></tr></thead>
        <tbody>{rows.map(account => <tr key={account.code}><td className="account-code" dir="ltr">{account.code}</td><td>{account.name}{markNew && !account.core && <span className="account-added">{t("Added", "مضاف")}</span>}</td><td className="account-type">{typeLabel(account.type)}</td></tr>)}</tbody>
      </table>}
      <div className="accounts-footer">
        <span>{found.length === 0 ? t("0 accounts", "٠ حساب") : t(`Showing ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, found.length)} of ${found.length}`, `عرض ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, found.length)} من ${found.length}`)}</span>
        <div className="accounts-pager"><button type="button" aria-label={t("Previous page", "الصفحة السابقة")} disabled={current <= 1} onClick={() => setPage(current - 1)}><ChevronLeft size={14} /></button><span>{t(`Page ${current} of ${pages}`, `صفحة ${current} من ${pages}`)}</span><button type="button" aria-label={t("Next page", "الصفحة التالية")} disabled={current >= pages} onClick={() => setPage(current + 1)}><ChevronRight size={14} /></button></div>
      </div>
    </div>}
  </div>;
}

function ChartOption({ value, choice, onChoose, icon, title, description, tag, children }: { value: Choice; choice: Choice; onChoose: (value: Choice) => void; icon: ReactNode; title: string; description: string; tag: string; children: ReactNode }) {
  const selected = choice === value;
  return <div className={selected ? "chart-option selected" : "chart-option"}>
    <label className="chart-option-head">
      <input type="radio" name="chart-choice" value={value} checked={selected} onChange={() => onChoose(value)} />
      <span className="chart-option-icon">{icon}</span>
      <span className="chart-option-text"><strong>{title}</strong><span>{description}</span></span>
      <span className="chart-count">{tag}</span>
      <span className="chart-radio" aria-hidden="true">{selected && <Check size={12} strokeWidth={3} />}</span>
    </label>
    {selected && <div className="chart-option-body">{children}</div>}
  </div>;
}

export function ChartDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [choice, setChoice] = useState<Choice>("core");
  const [industry, setIndustry] = useState("general");
  const [file, setFile] = useState("");
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState<"next" | "later" | null>(null);
  const added = industryAccounts.length - coreAccounts.length;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (choice === "import" && !file) { setError(true); return; }
    setError(false);
    setNotice("next");
  };
  return <section className="company-content chart-content">
    <div className="company-title-row"><div className="welcome-symbol"><ListTree size={25} strokeWidth={1.6} /></div><button type="button" className="setup-later" onClick={() => setNotice("later")}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button></div>
    <div className="section-label">{t("YOUR BOOKS, YOUR WAY", "دفاترك على طريقتك")}</div>
    <h1>{t("Choose your chart of accounts", "اختر دليل حساباتك")}<span className="heading-dot">.</span></h1>
    <p className="intro">{t("Every transaction is recorded under one of these accounts.", "كل معاملة تُسجَّل تحت أحد هذه الحسابات.")}</p>
    <form onSubmit={submit}>
      <div className="chart-options" role="radiogroup" aria-label={t("Chart of accounts", "دليل الحسابات")}>
        <ChartOption value="core" choice={choice} onChoose={v => { setChoice(v); setError(false); }} icon={<LayoutGrid size={20} strokeWidth={1.6} />} title={t("Core chart", "الدليل الأساسي")} description={t("General accounts for any business in Kuwait.", "حسابات عامة لأي نشاط تجاري في الكويت.")} tag={t(`${coreAccounts.length} accounts`, `${coreAccounts.length} حساباً`)}>
          <p className="chart-lead">{t(`Your company starts with Haseeb’s core chart of ${coreAccounts.length} accounts. You can add more accounts any time.`, `تبدأ شركتك بدليل حسيب الأساسي المكوّن من ${coreAccounts.length} حساباً. يمكنك إضافة حسابات أخرى في أي وقت.`)}</p>
          <AccountPreview id="core-accounts" accounts={coreAccounts} arabic={arabic} />
        </ChartOption>
        <ChartOption value="industry" choice={choice} onChoose={v => { setChoice(v); setError(false); }} icon={<Factory size={20} strokeWidth={1.6} />} title={t("Industry chart", "دليل القطاع")} description={t("Adds the accounts for your industry to the core chart.", "يضيف حسابات قطاعك إلى الدليل الأساسي.")} tag={t(`${industryAccounts.length} accounts`, `${industryAccounts.length} حساباً`)}>
          <div className="chart-industry">
            <div><label htmlFor="chart-industry">{t("Industry", "القطاع")}</label><p>{t("Only General Business is available for now. It works for every company.", "قطاع الأعمال العامة فقط متاح حالياً، وهو مناسب لكل الشركات.")}</p></div>
            <Select value={industry} onValueChange={setIndustry} dir={arabic ? "rtl" : "ltr"}><SelectTrigger id="chart-industry" className="company-input"><SelectValue /></SelectTrigger><SelectContent>
              <SelectItem value="general">{t("General Business", "الأعمال العامة")}</SelectItem>
              {[["retail", "Retail & Commerce", "التجزئة والتجارة"], ["services", "Professional Services", "الخدمات المهنية"], ["manufacturing", "Manufacturing", "التصنيع"], ["food", "Food & Hospitality", "الأغذية والضيافة"]].map(([value, en, ar]) => value && en && ar ? <SelectItem key={value} value={value} disabled>{t(`${en} · Coming soon`, `${ar} · قريباً`)}</SelectItem> : null)}
            </SelectContent></Select>
          </div>
          <div className="chart-stats"><div><strong>{coreAccounts.length}</strong><span>{t("Core accounts", "حسابات أساسية")}</span></div><span aria-hidden="true">+</span><div><strong>{added}</strong><span>{t("General Business accounts", "حسابات الأعمال العامة")}</span></div><span aria-hidden="true">=</span><div className="total"><strong>{industryAccounts.length}</strong><span>{t("Accounts in this chart", "حساباً في هذا الدليل")}</span></div></div>
          <p className="chart-lead">{t("Standard Kuwait IFRS-compliant chart of accounts, suitable for most businesses.", "دليل حسابات قياسي متوافق مع المعايير الدولية في الكويت، مناسب لمعظم الأعمال.")}</p>
          <AccountPreview id="industry-accounts" accounts={industryAccounts} arabic={arabic} markNew />
          <div className="info-note"><LockKeyhole size={15} /><p>{t("You can’t switch to another chart later.", "لا يمكنك التبديل إلى دليل آخر لاحقاً.")} <span>{t("This adds the accounts from General Business that you don’t have yet.", "يضيف هذا الخيار حسابات الأعمال العامة غير الموجودة لديك بعد.")}</span></p></div>
        </ChartOption>
        <ChartOption value="import" choice={choice} onChoose={v => { setChoice(v); setError(false); }} icon={<Upload size={20} strokeWidth={1.6} />} title={t("Import my own chart", "استيراد دليلي الخاص")} description={t("Bring your chart from Excel or another system.", "أحضر دليلك من إكسل أو من نظام آخر.")} tag={t("Excel or CSV", "إكسل أو CSV")}>
          <label className="chart-drop">
            <input type="file" accept=".xlsx,.xls,.csv" onChange={e => { setFile(e.target.files?.[0]?.name ?? ""); setError(false); }} />
            <span className="chart-option-icon"><FileSpreadsheet size={20} strokeWidth={1.6} /></span>
            <strong>{file || t("Choose a file to import", "اختر ملفاً للاستيراد")}</strong>
            <span>{file ? t("Click to choose a different file.", "انقر لاختيار ملف آخر.") : t("Excel (.xlsx, .xls) or CSV, with a code, name and type for each account.", "إكسل (.xlsx أو .xls) أو CSV، مع رمز واسم ونوع لكل حساب.")}</span>
          </label>
          <p className="chart-lead">{t("We’ll check your file and show you the accounts before anything is added.", "سنتحقق من ملفك ونعرض لك الحسابات قبل إضافة أي شيء.")}</p>
        </ChartOption>
      </div>
      {error && <p className="form-error" role="alert">{t("Choose a file to import, or pick another chart.", "اختر ملفاً للاستيراد أو اختر دليلاً آخر.")}</p>}
      <div className="company-hint"><Info size={15} /><span>{t("Not sure? Start with the core chart. You can add, rename or archive accounts later.", "غير متأكد؟ ابدأ بالدليل الأساسي. يمكنك إضافة الحسابات أو إعادة تسميتها أو أرشفتها لاحقاً.")}</span></div>
      <div className="continue-row"><Link to="/accountant" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link><button type="submit" className="continue-button">{t("Next", "التالي")}<ArrowRight size={17} /></button></div>
      <p className="design-preview-note">{t("Design preview · Your choice is not saved", "معاينة التصميم · لا يتم حفظ اختيارك")}</p>
    </form>
    <Dialog open={notice !== null} onOpenChange={open => { if (!open) setNotice(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}><div className="welcome-symbol"><ListTree size={25} /></div><DialogTitle>{notice === "later" ? t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً") : t("Your chart of accounts is ready", "دليل حساباتك جاهز")}</DialogTitle><DialogDescription>{t("This is a design preview. Your choice is not saved, and the Review step still needs connecting to your existing Haseeb flow.", "هذه معاينة للتصميم. لا يتم حفظ اختيارك، ولا تزال خطوة المراجعة بحاجة للربط بإعداد حسيب الحالي.")}</DialogDescription><button className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Back to chart of accounts", "العودة إلى دليل الحسابات")}</button></DialogContent></Dialog>
  </section>;
}
