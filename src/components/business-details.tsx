import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CarFront, Coins, FileText, Info, Moon, Package, Users } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

function BusinessQuestion({ id, title, hint, icon: Icon, arabic, required = false, initial = "" }: { id: string; title: string; hint?: string; icon: typeof Moon; arabic: boolean; required?: boolean; initial?: string }) {
  const [answer, setAnswer] = useState(initial);
  return <div className="business-question"><span className="business-icon"><Icon size={19} strokeWidth={1.6} /></span><div className="business-question-text"><span id={`${id}-label`}>{title}{required && <span className="required-mark"> *</span>}</span>{hint && <p id={`${id}-hint`}>{hint}</p>}</div><RadioGroup className="business-answers" name={id} value={answer} onValueChange={setAnswer} required={required} aria-labelledby={`${id}-label`} {...(hint ? { "aria-describedby": `${id}-hint` } : {})} dir={arabic ? "rtl" : "ltr"}>{[["yes", arabic ? "نعم" : "Yes"], ["no", arabic ? "لا" : "No"], ["unsure", arabic ? "غير متأكد" : "Not sure"]].map(([value, label]) => value && label ? <RadioGroupItem key={value} value={value} className="business-answer" aria-label={label}>{label}</RadioGroupItem> : null)}</RadioGroup></div>;
}

export function BusinessDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [legal, setLegal] = useState("");
  const [notice, setNotice] = useState<"next" | "later" | null>(null);
  const navigate = useNavigate();
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); navigate({ to: "/accountant" }); };
  return <section className="company-content business-content">
    <div className="company-title-row"><div className="welcome-symbol"><BriefcaseBusiness size={25} strokeWidth={1.6} /></div><button className="setup-later" onClick={() => setNotice("later")}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button></div>
    <div className="section-label">{t("A LITTLE ABOUT YOU", "قليلاً عن أعمالك")}</div>
    <h1>{t("About your business", "عن أعمالك")}<span className="heading-dot">.</span></h1>
    <p className="intro">{t("Every business is different. Let’s get to know yours.", "كل عمل مختلف. لنتعرف على أعمالك.")}</p>
    <form onSubmit={submit}>
      <div className="form-section-heading"><span>{t("FINANCE", "التمويل")}</span><small>{t("* Required question", "* سؤال مطلوب")}</small></div>
      <div className="business-card">
        <BusinessQuestion id="islamic" title={t("Do you use Islamic financing?", "هل تستخدم التمويل الإسلامي؟")} hint={t("e.g. murabaha or ijara from KFH or Boubyan.", "مثلاً: مرابحة أو إجارة من بيت التمويل الكويتي أو بوبيان.")} icon={Moon} arabic={arabic} required initial="no" />
        <BusinessQuestion id="currencies" title={t("Do you use currencies other than KWD?", "هل تستخدم عملات غير الدينار الكويتي؟")} hint={t("Amounts stay in KWD for now.", "تبقى المبالغ بالدينار الكويتي حالياً.")} icon={Coins} arabic={arabic} />
        <div className="business-question"><span className="business-icon"><FileText size={19} strokeWidth={1.6} /></span><div className="business-question-text"><label htmlFor="business-legal">{t("Legal form", "الشكل القانوني")}</label><p>{t("As on your commercial licence.", "كما في رخصتك التجارية.")}</p></div><Select value={legal} onValueChange={setLegal} dir={arabic ? "rtl" : "ltr"}><SelectTrigger id="business-legal" aria-label={t("Legal form", "الشكل القانوني")} className="company-input business-select"><SelectValue placeholder={t("Select an answer", "اختر إجابة")} /></SelectTrigger><SelectContent>{[["sole", "Sole proprietorship", "مؤسسة فردية"], ["llc", "Limited liability company", "شركة ذات مسؤولية محدودة"], ["partnership", "Partnership", "شركة تضامن"], ["shareholding", "Shareholding company", "شركة مساهمة"], ["other", "Other / Not sure", "أخرى / غير متأكد"]].map(([value, en, ar]) => value && en && ar ? <SelectItem key={value} value={value}>{t(en, ar)}</SelectItem> : null)}</SelectContent></Select></div>
      </div>
      <div className="form-section-heading"><span>{t("OPERATIONS", "العمليات")}</span><small>{t("Optional", "اختياري")}</small></div>
      <div className="business-card">
        <BusinessQuestion id="employees" title={t("Do you have employees?", "هل لديك موظفون؟")} icon={Users} arabic={arabic} />
        <BusinessQuestion id="vehicles" title={t("Do you own vehicles?", "هل تمتلك مركبات؟")} icon={CarFront} arabic={arabic} />
        <BusinessQuestion id="stock" title={t("Do you keep stock to sell?", "هل تحتفظ بمخزون للبيع؟")} icon={Package} arabic={arabic} />
      </div>
      <div className="company-hint"><Info size={15} /><span>{t("Only the starred question is required. You can change these later.", "السؤال المميز بنجمة فقط مطلوب. يمكنك تغيير هذه الإجابات لاحقاً.")}</span></div>
      <div className="continue-row"><Link to="/company" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link><button type="submit" className="continue-button">{t("Next", "التالي")}<ArrowRight size={17} /></button></div>
      <p className="design-preview-note">{t("Design preview · Your answers are not saved", "معاينة التصميم · لا يتم حفظ إجاباتك")}</p>
    </form>
    <Dialog open={notice !== null} onOpenChange={open => { if (!open) setNotice(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}><div className="welcome-symbol"><BriefcaseBusiness size={25} /></div><DialogTitle>{notice === "later" ? t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً") : t("Your business preferences are ready", "تفضيلات أعمالك جاهزة")}</DialogTitle><DialogDescription>{t("This is a design preview. Your answers are not saved, and the remaining setup steps still need connecting to your existing Haseeb flow.", "هذه معاينة للتصميم. لا يتم حفظ إجاباتك، ولا تزال خطوات الإعداد المتبقية بحاجة للربط بإعداد حسيب الحالي.")}</DialogDescription><button className="continue-button justify-center" onClick={() => setNotice(null)}>{t("Back to business details", "العودة إلى تفاصيل الأعمال")}</button></DialogContent></Dialog>
  </section>;
}
