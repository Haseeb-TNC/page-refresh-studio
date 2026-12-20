import { useState, type DragEvent, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, FileSpreadsheet, Info, Landmark, Upload, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { acceptedChartFile } from "@/lib/chart-import";

export function ImportChartDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [file, setFile] = useState("");
  const [standard, setStandard] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState<"next" | "later" | null>(null);
  const navigate = useNavigate();
  const ready = file !== "" || standard;
  const take = (name: string | undefined) => {
    if (!name) return;
    if (!acceptedChartFile(name)) { setError(true); return; }
    setError(false); setFile(name); setStandard(false);
  };
  const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); setDragging(false); take(event.dataTransfer.files[0]?.name); };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (file) navigate({ to: "/review-chart" }); else if (ready) setNotice("next"); };
  return <section className="company-content chart-content">
    <div className="company-title-row"><div className="welcome-symbol"><Upload size={25} strokeWidth={1.6} /></div><button type="button" className="setup-later" onClick={() => setNotice("later")}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button></div>
    <div className="section-label">{t("BRING YOUR BOOKS WITH YOU", "أحضر دفاترك معك")}</div>
    <h1>{t("Import your chart of accounts", "استورد دليل حساباتك")}<span className="heading-dot">.</span></h1>
    <p className="intro">{t("Upload the account list from your old system to keep using your own accounts.", "ارفع قائمة الحسابات من نظامك السابق لتواصل استخدام حساباتك.")}</p>
    <form onSubmit={submit}>
      {file ? <div className="import-file">
        <span className="chart-option-icon"><FileSpreadsheet size={20} strokeWidth={1.6} /></span>
        <span className="chart-option-text"><strong dir="auto">{file}</strong><span>{t("Ready to import. We’ll show you the accounts before anything is added.", "جاهز للاستيراد. سنعرض لك الحسابات قبل إضافة أي شيء.")}</span></span>
        <button type="button" className="import-remove" onClick={() => setFile("")}><X size={13} />{t("Remove", "إزالة")}</button>
      </div> : <label className={dragging ? "chart-drop import-drop dragging" : "chart-drop import-drop"} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
        <input type="file" accept=".csv,.xlsx" onChange={event => { take(event.target.files?.[0]?.name); event.target.value = ""; }} />
        <span className="chart-option-icon"><Upload size={20} strokeWidth={1.6} /></span>
        <strong>{t("Choose CSV or Excel file", "اختر ملف CSV أو إكسل")}</strong>
        <span className="import-drop-sub">{t("or drag and drop it here", "أو اسحبه وأفلته هنا")}</span>
        <span>{t("Accepted: CSV, XLSX", "الصيغ المقبولة: CSV و XLSX")}</span>
      </label>}
      {error && <p className="form-error" role="alert">{t("That file type isn’t supported. Choose a CSV or XLSX file.", "هذا النوع من الملفات غير مدعوم. اختر ملف CSV أو XLSX.")}</p>}
      <div className="import-or" aria-hidden="true"><span>{t("OR", "أو")}</span></div>
      <button type="button" className={standard ? "chart-option import-standard selected" : "chart-option import-standard"} aria-pressed={standard} onClick={() => { setStandard(!standard); if (!standard) { setFile(""); setError(false); } }}>
        <span className="chart-option-icon"><Landmark size={20} strokeWidth={1.6} /></span>
        <span className="chart-option-text"><strong>{t("Use Haseeb’s standard chart", "استخدم دليل حسيب القياسي")}</strong><span>{t("Keep the industry chart of accounts Haseeb set up for you when you signed up. No file needed, and you can still customize it later.", "احتفظ بدليل حسابات القطاع الذي أعدّه حسيب لك عند التسجيل. لا حاجة لملف، ويمكنك تخصيصه لاحقاً.")}</span></span>
        <span className="chart-radio" aria-hidden="true">{standard && <Check size={12} strokeWidth={3} />}</span>
      </button>
      <div className="company-hint"><Info size={15} /><span>{t("Your file needs a code, name and type for each account.", "يجب أن يحتوي ملفك على رمز واسم ونوع لكل حساب.")}</span></div>
      <div className="continue-row"><Link to="/accountant" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link><button type="submit" className="continue-button" disabled={!ready} aria-describedby={ready ? undefined : "import-next-hint"}>{t("Next", "التالي")}<ArrowRight size={17} /></button></div>
      {!ready && <p className="design-preview-note import-next-hint" id="import-next-hint">{t("Set up your chart of accounts first.", "أعدّ دليل حساباتك أولاً.")}</p>}
      <p className="design-preview-note">{t("Design preview · Your file is not uploaded", "معاينة التصميم · لا يتم رفع ملفك")}</p>
    </form>
    <Dialog open={notice !== null} onOpenChange={open => { if (!open) setNotice(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}><div className="welcome-symbol"><Upload size={25} /></div><DialogTitle>{notice === "later" ? t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً") : t("Your chart of accounts is ready", "دليل حساباتك جاهز")}</DialogTitle><DialogDescription>{t("This is a design preview. Your file is not uploaded, and the Review step still needs connecting to your existing Haseeb flow.", "هذه معاينة للتصميم. لا يتم رفع ملفك، ولا تزال خطوة المراجعة بحاجة للربط بإعداد حسيب الحالي.")}</DialogDescription><button className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Back to import", "العودة إلى الاستيراد")}</button></DialogContent></Dialog>
  </section>;
}
