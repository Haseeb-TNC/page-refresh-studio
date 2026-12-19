import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Building2, Info, LockKeyhole } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { validCompanyDetails } from "@/lib/company-validation";

function ChoiceField({ id, label, value, onChange, options }: { id: string; label: string; value: string; onChange: (value: string) => void; options: readonly string[] }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger id={id} aria-label={label} className="company-input"><SelectValue /></SelectTrigger><SelectContent>{options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select>;
}

export function CompanyDetails({ arabic, onPreview }: { arabic: boolean; onPreview: () => void }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [name, setName] = useState("");
  const [legal, setLegal] = useState("");
  const [registration, setRegistration] = useState("");
  const [date, setDate] = useState("");
  const [industry, setIndustry] = useState("General Business");
  const [country, setCountry] = useState("Kuwait (KW)");
  const [zone, setZone] = useState("Kuwait (GMT+3)");
  const [currency, setCurrency] = useState("KWD");
  const [month, setMonth] = useState("January");
  const [error, setError] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validCompanyDetails({ name, date })) { setError(true); return; }
    setError(false);
    onPreview();
  };
  return <section className="company-content">
    <div className="company-title-row"><div className="welcome-symbol"><Building2 size={25} strokeWidth={1.6} /></div><span className="preview-badge">{t("SETUP · STEP 2", "الإعداد · الخطوة ٢")}</span></div>
    <div className="section-label">{t("MAKE IT YOURS", "اجعلها خاصة بك")}</div>
    <h1>{t("Set up your company", "إعداد شركتك")}<span className="heading-dot">.</span></h1>
    <p className="intro">{t("A few simple details. A workspace that feels like you.", "بعض التفاصيل البسيطة. مساحة عمل تناسبك.")}</p>
    <form onSubmit={submit}>
      <div className="form-section-heading"><span>{t("THE BASICS", "المعلومات الأساسية")}</span><small>{t("* Required fields", "* حقول مطلوبة")}</small></div>
      <div className="company-grid">
        <div className="company-field"><label htmlFor="company-name">{t("Company name", "اسم الشركة")} <span>*</span></label><input id="company-name" className="company-input" autoComplete="organization" placeholder={t("e.g. Your company name", "مثلاً: اسم شركتك")} value={name} onChange={e => setName(e.target.value)} required /></div>
        <div className="company-field"><label htmlFor="legal-name">{t("Legal name", "الاسم القانوني")} <small>{t("Optional", "اختياري")}</small></label><input id="legal-name" className="company-input" placeholder={t("Registered company name", "اسم الشركة المسجل")} value={legal} onChange={e => setLegal(e.target.value)} /><p>{t("Only if your registered name is different.", "فقط إذا كان اسمك المسجل مختلفاً.")}</p></div>
        <div className="company-field"><label htmlFor="industry">{t("Industry", "القطاع")} <span>*</span></label><ChoiceField id="industry" label={t("Industry", "القطاع")} value={industry} onChange={setIndustry} options={["General Business", "Retail & Commerce", "Professional Services", "Manufacturing", "Technology", "Food & Hospitality"]} /></div>
        <div className="company-field"><label htmlFor="commercial-number">{t("Commercial registration number", "رقم السجل التجاري")} <small>{t("Optional", "اختياري")}</small></label><input id="commercial-number" className="company-input" placeholder="e.g. 123456" value={registration} onChange={e => setRegistration(e.target.value)} /><p>{t("You can add this later in Settings → Company.", "يمكنك إضافته لاحقاً في الإعدادات ← الشركة.")}</p></div>
      </div>
      <div className="form-section-heading accounting-heading"><span>{t("YOUR ACCOUNTING DEFAULTS", "إعدادات المحاسبة الافتراضية")}</span></div>
      <div className="company-grid">
        <div className="company-field"><label htmlFor="country">{t("Country", "الدولة")} <span>*</span></label><ChoiceField id="country" label={t("Country", "الدولة")} value={country} onChange={setCountry} options={["Kuwait (KW)", "Saudi Arabia (SA)", "United Arab Emirates (AE)", "Qatar (QA)", "Bahrain (BH)", "Oman (OM)"]} /></div>
        <div className="company-field"><label htmlFor="timezone">{t("Timezone", "المنطقة الزمنية")} <span>*</span></label><ChoiceField id="timezone" label={t("Timezone", "المنطقة الزمنية")} value={zone} onChange={setZone} options={["Kuwait (GMT+3)", "Riyadh (GMT+3)", "Dubai (GMT+4)", "Doha (GMT+3)", "Manama (GMT+3)", "Muscat (GMT+4)"]} /></div>
        <div className="company-field"><label htmlFor="currency">{t("Base currency", "العملة الأساسية")} <span>*</span></label><ChoiceField id="currency" label={t("Base currency", "العملة الأساسية")} value={currency} onChange={setCurrency} options={["KWD", "SAR", "AED", "QAR", "BHD", "OMR", "USD"]} /><p className="currency-note"><LockKeyhole size={11} />{t("Locked after your first posting.", "تُقفل بعد أول ترحيل محاسبي.")}</p></div>
        <div className="company-field"><label htmlFor="financial-year">{t("Financial year starts in", "بداية السنة المالية")} <span>*</span></label><ChoiceField id="financial-year" label={t("Financial year starts in", "بداية السنة المالية")} value={month} onChange={setMonth} options={["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]} /></div>
        <div className="company-field"><label htmlFor="registration-date">{t("Registration date", "تاريخ التسجيل")} <span>*</span></label><input id="registration-date" type="date" className="company-input" value={date} onChange={e => setDate(e.target.value)} required /></div>
      </div>
      {error && <p className="form-error" role="alert">{t("Please enter a company name and registration date.", "يرجى إدخال اسم الشركة وتاريخ التسجيل.")}</p>}
      <div className="company-hint"><Info size={15} /><span>{t("Just the essentials for now. You can fine-tune your company details later.", "المعلومات الأساسية فقط الآن. يمكنك تعديل تفاصيل شركتك لاحقاً.")}</span></div>
      <div className="continue-row"><Link className="back-link" to="/"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link><button className="continue-button" type="submit">{t("Next", "التالي")}<ArrowRight size={17} /></button></div>
      <p className="design-preview-note">{t("Design preview · Your details are not saved", "معاينة التصميم · لا يتم حفظ تفاصيلك")}</p>
    </form>
  </section>;
}
