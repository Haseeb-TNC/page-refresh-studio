import { useNavigate } from "@tanstack/react-router";
import { Fragment, useEffect, useState } from "react";
import { ArrowRight, Building2, Check, ChevronRight, CircleHelp, CloudUpload, Globe2, Leaf, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

import { CompanyDetails } from "@/components/company-details";
import { BusinessDetails } from "@/components/business-details";
import { ChartDetails } from "@/components/chart-details";
import { AccountantDetails } from "@/components/accountant-details";
import { ImportChartDetails } from "@/components/import-chart-details";
import { ReviewChartDetails } from "@/components/review-chart-details";
import { OpeningBalancesDetails } from "@/components/opening-balances-details";
import { OpenItemsDetails } from "@/components/open-items-details";

export function OnboardingPage({ company = false, business = false, chart = false, accountant = false, importChart = false, reviewChart = false, openingBalances = false, openItems = false }: { openItems?: boolean; reviewChart?: boolean; company?: boolean; business?: boolean; chart?: boolean; accountant?: boolean; importChart?: boolean; openingBalances?: boolean }) {
  if (importChart || reviewChart) chart = true;
  const current = openItems ? 6 : openingBalances ? 5 : chart ? 4 : accountant ? 3 : business ? 2 : company ? 1 : 0;
  const [arabic, setArabic] = useState(false);
  const [dialog, setDialog] = useState<"help" | "continue" | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const navigate = useNavigate();
  const t = (en: string, ar: string) => arabic ? ar : en;

  return (
    <div className={openItems ? "onboarding-shell company-page business-page review-page items-page" : openingBalances ? "onboarding-shell company-page business-page balances-page" : reviewChart ? "onboarding-shell company-page business-page chart-page review-page" : chart ? "onboarding-shell company-page business-page chart-page" : business || accountant ? "onboarding-shell company-page business-page" : company ? "onboarding-shell company-page" : "onboarding-shell"} dir={arabic ? "rtl" : "ltr"}>
      <aside className="story-panel">
        <a className="brand" href="/" aria-label="Haseeb home"><span className="brand-mark">h<span>.</span></span><span>haseeb<span className="brand-dot">.</span></span></a>
        <div className="story-content">
          <div className="eyebrow"><span className="little-line" />{t("A FRESH START", "بداية جديدة")}</div>
          <h2>{t("Good business starts with", "الأعمال الجيدة تبدأ بـ")} <span>{t("clear numbers.", "أرقام واضحة.")}</span></h2>
          <p>{t("Less time on the books. More time on what you love. Let’s get you set up for the journey ahead.", "وقت أقل للمحاسبة، ووقت أكثر لما تحب. لنجهّزك لرحلتك القادمة.")}</p>
          <div className="ledger-illustration" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="floating-square"><Sparkles size={23} /></div>
            <div className="ledger-card">
              <div className="ledger-heading"><span className="mini-brand">h.</span><span>{t("Your business, at a glance", "أعمالك في لمحة")}</span><span className="ledger-dots">•••</span></div>
              <div className="ledger-label">{t("A little more clarity", "المزيد من الوضوح")}</div>
              <div className="abstract-amount"><span /><span /><span /></div>
              <div className="chart-bars">{[29, 43, 37, 58, 51, 72, 66, 90, 83, 108].map((height, i) => <span key={i} style={{ height }} />)}</div>
              <div className="chart-baseline" />
              <div className="ledger-footer"><span className="skeleton-line" /><span className="skeleton-line short" /></div>
            </div>
            <div className="balance-chip"><span><Check size={17} /></span><div>{t("Everything in balance", "كل شيء متوازن")}<small>{t("That’s a good feeling.", "شعور رائع.")}</small></div></div>
          </div>
        </div>
        <div className="story-bottom"><Leaf size={17} /><span>{t("A little simpler. A lot clearer.", "أبسط بكثير. أوضح بكثير.")}</span></div>
      </aside>

      <div className="setup-panel">
        <header className="topbar"><span>{t("LET’S GET YOU STARTED", "لنبدأ معاً")}</span><button className="help-button" onClick={() => setDialog("help")}><CircleHelp size={17} />{t("Need a hand?", "تحتاج مساعدة؟")}</button></header>
        <main className="setup-main">
          <nav className="stepper" aria-label={t("Setup progress", "تقدم الإعداد")}>
            {[t("Welcome", "مرحباً"), t("Company details", "تفاصيل الشركة"), t("Business", "الأعمال"), t("Accountant", "المحاسب"), t("Chart", "الدليل"), t("Review", "المراجعة"), t("Customers & suppliers", "العملاء والموردون")].map((label, i) => <Fragment key={i}>{i > 0 && <div className="step-line" />}<div className={i < current ? "step completed" : i === current ? "step active" : "step"} aria-current={i === current ? "step" : undefined}><span>{i < current ? <Check size={13} /> : i + 1}</span><p>{label}</p></div></Fragment>)}
          </nav>
          {openItems ? <OpenItemsDetails arabic={arabic} /> : openingBalances ? <OpeningBalancesDetails arabic={arabic} /> : accountant ? <AccountantDetails arabic={arabic} /> : reviewChart ? <ReviewChartDetails arabic={arabic} /> : importChart ? <ImportChartDetails arabic={arabic} /> : chart ? <ChartDetails arabic={arabic} /> : business ? <BusinessDetails arabic={arabic} /> : company ? <CompanyDetails arabic={arabic} onPreview={() => navigate({ to: "/business" })} /> : <section className="welcome-content">
            <div className="welcome-symbol"><Sparkles size={25} strokeWidth={1.6} /></div>
            <div className="section-label">{t("YOUR NEXT CHAPTER", "فصلك القادم")}</div>
            <h1>{t("Welcome to Haseeb", "مرحباً بك في حسيب")}<span className="heading-dot">.</span></h1>
            <p className="intro">{t("Let’s make accounting feel a little easier.", "لنجعل المحاسبة أسهل قليلاً.")}<br />{t("First, tell us where you’re starting from.", "أخبرنا أولاً من أين تبدأ.")}</p>
            <div className="choices" role="group" aria-label={t("Your starting point", "نقطة البداية")}>
              <button className="choice selected" aria-pressed="true" aria-label={t("Brand new company, selected", "شركة جديدة، محددة")} onClick={() => {}}>
                <span className="choice-icon"><Building2 size={27} strokeWidth={1.6} /></span><span className="choice-check"><Check size={12} strokeWidth={3} /></span>
                <strong>{t("Brand new company", "شركة جديدة")}</strong><span className="choice-description">{t("A clean slate for your business.", "بداية جديدة لأعمالك.")}<br />{t("Start fresh with Haseeb.", "ابدأ من جديد مع حسيب.")}</span>
                <span className="choice-tag">{t("A fresh start", "بداية جديدة")}<ArrowRight size={13} /></span>
              </button>
              <button className="choice unavailable" disabled aria-pressed="false"><span className="choice-icon"><CloudUpload size={28} strokeWidth={1.6} /></span><span className="choice-lock"><LockKeyhole size={13} /></span><strong>{t("Moving from another system", "الانتقال من نظام آخر")}</strong><span className="choice-description">{t("Bring your history with you.", "احتفظ بسجلك السابق.")}<br />{t("Import your existing accounting data.", "استورد بياناتك المحاسبية الحالية.")}</span><span className="choice-tag">{t("Pick up where you left off", "تابع من حيث توقفت")}<ArrowRight size={13} /></span></button>
            </div>
            <div className="info-note"><LockKeyhole size={15} /><p>{t("Your starting point is already set.", "تم تحديد نقطة بدايتك بالفعل.")} <span>{t("Accounting data has been added, so this choice can’t be changed.", "تمت إضافة بيانات محاسبية، لذا لا يمكن تغيير هذا الخيار.")}</span></p></div>
            <div className="continue-row"><span>{t("One small step. A clearer picture.", "خطوة صغيرة. صورة أوضح.")}</span><button className="continue-button" disabled={!ready} onClick={() => navigate({ to: "/company" })}>{t("Continue", "متابعة")}<ArrowRight size={17} /></button></div>
          </section>}
          <div className="reassurance"><ShieldCheck size={16} /><span>{t("A clear start for your business.", "بداية واضحة لأعمالك.")}</span></div>
        </main>
        <footer className="setup-footer"><div className="language-switch"><Globe2 size={15} /><button aria-pressed={!arabic} onClick={() => setArabic(false)}>English</button><span>/</span><button aria-pressed={arabic} onClick={() => setArabic(true)}>العربية</button></div><span>{t("Made for your next chapter", "صُنع لفصلك القادم")}<span className="footer-dot">✦</span></span></footer>
      </div>
      <Dialog open={dialog !== null} onOpenChange={(open) => { if (!open) setDialog(null); }}><DialogContent className="rounded-2xl" dir={arabic ? "rtl" : "ltr"}><div className="welcome-symbol"><Building2 size={25} /></div><DialogTitle>{dialog === "help" ? t("A simple start to your accounting", "بداية بسيطة لمحاسبتك") : t("Company details look good", "تفاصيل الشركة جاهزة")}</DialogTitle><DialogDescription>{dialog === "help" ? openItems ? t("Your opening balances say how much customers owed you, how much you owed suppliers and how much stock you held. Here you list the invoices, bills and items behind those amounts, by uploading a report or typing them in. The bar at the top of each tab shows how close you are. You can list part now and the rest later. This preview does not read your file.", "تبيّن أرصدتك الافتتاحية ما كان يدين به العملاء لك وما كنت تدين به للموردين وقيمة مخزونك. هنا تسرد الفواتير والأصناف التي تكوّن هذه المبالغ برفع تقرير أو بإدخالها يدوياً. يوضّح الشريط أعلى كل تبويب مدى اقترابك. يمكنك إدخال جزء الآن والباقي لاحقاً. لا تقرأ هذه المعاينة ملفك.") : openingBalances ? t("Set the date your balances are as of, then upload your trial balance as a CSV or Excel (.xlsx) file. Any account Haseeb can’t match is marked so you can choose the right one. You can post once every account is matched and debits equal credits. This preview does not read your file.", "حدّد تاريخ أرصدتك ثم ارفع ميزان المراجعة كملف CSV أو إكسل (.xlsx). أي حساب لا يستطيع حسيب مطابقته يُعلَّم لتختار الحساب الصحيح. يمكنك الترحيل عند مطابقة كل الحسابات وتساوي المدين والدائن. لا تقرأ هذه المعاينة ملفك.") : accountant ? t("Invite your accountant by name and email so they can set up your books, or choose to do it yourself. You can invite an accountant later from Team settings. This preview does not send an invitation.", "ادعُ محاسبك بالاسم والبريد الإلكتروني ليُعدّ دفاترك، أو اختر القيام بذلك بنفسك. يمكنك دعوة محاسب لاحقاً من إعدادات الفريق. لا ترسل هذه المعاينة أي دعوة.") : reviewChart ? t("This is everything Haseeb read from your file. Accounts marked for review need a name or a type before you can confirm: edit them or remove them. Accounts Haseeb needs shows the accounts we added for you, and Left out lists the rows that won’t be imported. This preview shows sample accounts.", "هذا كل ما قرأه حسيب من ملفك. الحسابات المعلَّمة للمراجعة تحتاج اسماً أو نوعاً قبل التأكيد: عدّلها أو أزلها. تبويب «حسابات يحتاجها حسيب» يعرض الحسابات التي أضفناها لك، و«مستبعدة» يسرد الأسطر التي لن تُستورد. تعرض هذه المعاينة حسابات تجريبية.") : importChart ? t("Upload the account list from your old system as a CSV or Excel (.xlsx) file, with a code, name and type for each account. Or keep Haseeb’s standard chart and customize it later. This preview does not upload your file.", "ارفع قائمة الحسابات من نظامك السابق كملف CSV أو إكسل (.xlsx) يتضمن رمزاً واسماً ونوعاً لكل حساب. أو احتفظ بدليل حسيب القياسي وخصّصه لاحقاً. لا ترفع هذه المعاينة ملفك.") : chart ? t("Pick the chart of accounts your company starts with. The core chart suits any business; the industry chart adds more accounts; or import your own from Excel. This preview does not save your choice.", "اختر دليل الحسابات الذي تبدأ به شركتك. الدليل الأساسي يناسب أي نشاط؛ دليل القطاع يضيف حسابات أكثر؛ أو استورد دليلك من إكسل. لا تحفظ هذه المعاينة اختيارك.") : business ? t("Answer a few questions about your finances and operations. Only Islamic financing is required; choose Not sure if you’re unsure. This preview does not save your answers.", "أجب عن بعض الأسئلة حول التمويل والعمليات. سؤال التمويل الإسلامي فقط مطلوب؛ اختر غير متأكد إذا لم تكن متأكداً. لا تحفظ هذه المعاينة إجاباتك.") : company ? t("Add your company name and registration date, then check your accounting defaults. Legal name and commercial registration number are optional. This preview does not save your details.", "أضف اسم شركتك وتاريخ تسجيلها، ثم تحقق من إعدادات المحاسبة. الاسم القانوني ورقم السجل التجاري اختياريان. لا تحفظ هذه المعاينة تفاصيلك.") : t("Your workspace is set to Brand new company. Because accounting data has already been added, switching to an import is unavailable. Continue to move on to company details.", "تم تعيين مساحة عملك كشركة جديدة. لا يمكنك التبديل للاستيراد بعد إضافة البيانات المحاسبية. تابع للانتقال إلى تفاصيل الشركة.") : t("This is a design preview, so your details have not been saved. The next setup step still needs to be connected to your existing Haseeb flow.", "هذه معاينة للتصميم، لذا لم يتم حفظ تفاصيلك. يجب ربط الخطوة التالية بإعداد حسيب الحالي.")}</DialogDescription><button className="continue-button justify-center" onClick={() => setDialog(null)}>{openItems ? t("Back to customers and suppliers", "العودة إلى العملاء والموردين") : openingBalances ? t("Back to opening balances", "العودة إلى الأرصدة الافتتاحية") : accountant ? t("Back to accountant", "العودة إلى المحاسب") : reviewChart ? t("Back to review", "العودة إلى المراجعة") : importChart ? t("Back to import", "العودة إلى الاستيراد") : chart ? t("Back to chart of accounts", "العودة إلى دليل الحسابات") : business ? t("Back to business details", "العودة إلى تفاصيل الأعمال") : company ? t("Back to company details", "العودة إلى تفاصيل الشركة") : t("Back to welcome", "العودة إلى الترحيب")}<ChevronRight size={16} /></button></DialogContent></Dialog>
    </div>
  );
}
