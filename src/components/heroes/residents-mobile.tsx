"use client";

import { Check, Languages, Bell, ChevronDown, Wifi, BatteryFull, RotateCcw } from "lucide-react";
import { useState } from "react";

const languages = [
  {
    id: "en",
    label: "English",
    title: "24h Notice of Entry",
    detail: "Annual HVAC & Filter Service • Tomorrow, 10:00 AM – 1:00 PM",
    acknowledged: "Acknowledged by Resident",
  },
  {
    id: "zh",
    label: "中文",
    title: "24小时进入通知",
    detail: "年度暖通空调与滤网服务 • 明天 上午 10:00 – 下午 1:00",
    acknowledged: "住户已确认",
  },
  {
    id: "hi",
    label: "हिन्दी",
    title: "24 घंटे प्रवेश सूचना",
    detail: "वार्षिक HVAC और फ़िल्टर सेवा • कल, सुबह 10:00 – दोपहर 1:00",
    acknowledged: "निवासी द्वारा स्वीकार किया गया",
  },
  {
    id: "es",
    label: "Español",
    title: "Aviso de Entrada 24h",
    detail:
      "Servicio anual de HVAC y filtros • Mañana, 10:00 a.m. – 1:00 p.m.",
    acknowledged: "Confirmado por el residente",
  },
  {
    id: "fr",
    label: "Français",
    title: "Avis d'entrée 24 h",
    detail: "Entretien annuel CVC et filtres • Demain, 10 h – 13 h",
    acknowledged: "Accusé réception par le résident",
  },
  {
    id: "ar",
    label: "العربية",
    title: "إشعار دخول قبل 24 ساعة",
    detail:
      "صيانة التكييف والفلاتر السنوية • غدًا، 10:00 صباحًا – 1:00 ظهرًا",
    acknowledged: "تم التأكيد من قبل الساكن",
  },
  {
    id: "bn",
    label: "বাংলা",
    title: "২৪ ঘণ্টার প্রবেশ নোটিশ",
    detail:
      "বার্ষিক HVAC ও ফিল্টার সার্ভিস • আগামীকাল, সকাল ১০:০০ – দুপুর ১:০০",
    acknowledged: "বাসিন্দা স্বীকার করেছেন",
  },
  {
    id: "pt",
    label: "Português",
    title: "Aviso de Entrada 24h",
    detail: "Manutenção anual de HVAC e filtros • Amanhã, 10:00 – 13:00",
    acknowledged: "Confirmado pelo morador",
  },
  {
    id: "ru",
    label: "Русский",
    title: "Уведомление о входе за 24 часа",
    detail:
      "Ежегодное обслуживание HVAC и фильтров • Завтра, 10:00 – 13:00",
    acknowledged: "Подтверждено жильцом",
  },
  {
    id: "ur",
    label: "اردو",
    title: "24 گھنٹے کی داخلے کی نوٹس",
    detail: "سالانہ HVAC اور فلٹر سروس • کل، صبح 10:00 – دوپہر 1:00",
    acknowledged: "رہائشی نے تصدیق کی",
  },
] as const;

export function ResidentsMobileVisual(){
  const [index,pick]=useState(0);
  const [read,confirm]=useState(false);
  const lang=languages[index];
  return <div className="resident-phone">
    <div className="phone-cover">
      <div className="phone-status"><b>9:41</b><i/><Wifi size={15}/><BatteryFull size={18}/></div>
      <small>Maple House</small><strong>Unit 604</strong>
    </div>
    <div className="phone-body">
      <label><Languages size={18}/><select aria-label="Notice language" value={index} onChange={e=>pick(Number(e.target.value))}>
        {languages.map(({id,label},k)=><option value={k} key={id}>{label}</option>)}
      </select><ChevronDown size={16}/></label>
      <div className="phone-notice" key={lang.id} lang={lang.id} dir={lang.id==="ar"||lang.id==="ur"?"rtl":"ltr"} aria-live="polite">
        <Bell size={19}/><strong>{lang.title}</strong><span>{lang.detail}</span>
      </div>
      <button onClick={()=>confirm(!read)} aria-pressed={read} aria-label={read?"Reset acknowledgement":"Acknowledge notice"}>
        {read?<><Check size={16}/><span lang={lang.id}>{lang.acknowledged}</span><RotateCcw size={14}/></>:"Acknowledge notice"}
      </button>
    </div>
  </div>
}
