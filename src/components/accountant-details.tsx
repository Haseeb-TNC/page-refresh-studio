import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Info, MailPlus, UserRound, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { validAccountantInvite } from "@/lib/accountant-validation";

type Choice = "invite" | "myself";

export function AccountantDetails({ arabic }: { arabic: boolean }) {
  const t = (en: string, ar: string) => arabic ? ar : en;
  const [choice, setChoice] = useState<Choice>("invite");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState(false);
  const navigate = useNavigate();
  const invite = choice === "invite";
  const choose = (value: Choice) => { setChoice(value); setError(false); };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (invite && !validAccountantInvite({ name, email })) { setError(true); return; }
    setError(false);
    navigate({ to: "/chart" });
  };
  return <section className="company-content accountant-content">
    <div className="company-title-row"><div className="welcome-symbol"><Users size={25} strokeWidth={1.6} /></div><button type="button" className="setup-later" onClick={() => setNotice(true)}>{t("I’ll set up later", "سأكمل الإعداد لاحقاً")}</button></div>
    <div className="section-label">{t("YOU’RE NOT ALONE", "لست وحدك")}</div>
    <h1>{t("Who will set up your accounting books?", "من سيُعدّ دفاترك المحاسبية؟")}</h1>
    <p className="intro">{t("Invite the accountant who will migrate your books, or do it yourself.", "ادعُ المحاسب الذي سينقل دفاترك، أو قم بذلك بنفسك.")}</p>
    <form onSubmit={submit} noValidate>
      <div className="choices accountant-choices" role="group" aria-label={t("Who sets up your books", "من يُعدّ دفاترك")}>
        <button type="button" className={invite ? "choice selected" : "choice"} aria-pressed={invite} onClick={() => choose("invite")}>
          <span className="choice-icon"><MailPlus size={27} strokeWidth={1.6} /></span>{invite && <span className="choice-check"><Check size={12} strokeWidth={3} /></span>}
          <strong>{t("Invite my accountant", "دعوة محاسبي")}</strong><span className="choice-description">{t("They’ll get a link and start right away.", "سيصله رابط ويبدأ مباشرة.")}</span>
        </button>
        <button type="button" className={invite ? "choice" : "choice selected"} aria-pressed={!invite} onClick={() => choose("myself")}>
          <span className="choice-icon"><UserRound size={27} strokeWidth={1.6} /></span>{!invite && <span className="choice-check"><Check size={12} strokeWidth={3} /></span>}
          <strong>{t("I’ll do this myself", "سأقوم بذلك بنفسي")}</strong><span className="choice-description">{t("Set up your books on your own.", "أعدّ دفاترك بنفسك.")}</span>
        </button>
      </div>
      {invite && <>
        <div className="form-section-heading"><span>{t("YOUR ACCOUNTANT", "محاسبك")}</span><small>{t("* Required fields", "* حقول مطلوبة")}</small></div>
        <div className="company-grid">
          <div className="company-field"><label htmlFor="accountant-name">{t("Accountant name", "اسم المحاسب")} <span>*</span></label><input id="accountant-name" className="company-input" autoComplete="off" placeholder={t("e.g. Sara Al-Mutairi", "مثلاً: سارة المطيري")} value={name} onChange={e => { setName(e.target.value); setError(false); }} required /></div>
          <div className="company-field"><label htmlFor="accountant-email">{t("Accountant email", "بريد المحاسب الإلكتروني")} <span>*</span></label><input id="accountant-email" type="email" dir="ltr" className="company-input" autoComplete="off" placeholder="name@example.com" value={email} onChange={e => { setEmail(e.target.value); setError(false); }} required /></div>
        </div>
      </>}
      {error && <p className="form-error" role="alert">{t("Enter your accountant’s name and a valid email address.", "أدخل اسم محاسبك وبريداً إلكترونياً صحيحاً.")}</p>}
      <div className="company-hint"><Info size={15} /><span>{invite ? t("Changed your mind? You can also invite an accountant later from Team settings.", "غيّرت رأيك؟ يمكنك أيضاً دعوة محاسب لاحقاً من إعدادات الفريق.") : t("You can invite an accountant later from Team settings.", "يمكنك دعوة محاسب لاحقاً من إعدادات الفريق.")}</span></div>
      <div className="continue-row"><Link to="/business" className="back-link"><ArrowLeft size={15} />{t("Back", "رجوع")}</Link><button type="submit" className="continue-button">{invite ? t("Send invitation", "إرسال الدعوة") : t("Next", "التالي")}<ArrowRight size={17} /></button></div>
      <p className="design-preview-note">{t("Design preview · No invitation is sent", "معاينة التصميم · لا يتم إرسال أي دعوة")}</p>
    </form>
    <Dialog open={notice} onOpenChange={setNotice}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}><div className="welcome-symbol"><Users size={25} /></div><DialogTitle>{t("Continue setup when you’re ready", "أكمل الإعداد عندما تكون جاهزاً")}</DialogTitle><DialogDescription>{t("This is a design preview. No invitation is sent.", "هذه معاينة للتصميم. لا يتم إرسال أي دعوة.")}</DialogDescription><button className="continue-button justify-center" onClick={() => setNotice(false)}>{t("Back to accountant", "العودة إلى المحاسب")}</button></DialogContent></Dialog>
  </section>;
}
