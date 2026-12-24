/* Reviewed translations for fixed course frames where literal MT is misleading.
   Build-time only: no stemming, runtime guessing, or changes to the exercises. */
module.exports=function reviewed(texts){
  const allowed=new Set(texts),out={};
  const put=(en,ru)=>{if(allowed.has(en))out[en]=ru;};
  for(const [en,ru] of Object.entries({book:'книгу',coffee:'кофе',flowers:'цветы',gift:'подарок',help:'помощь',invitation:'приглашение',meal:'угощение',tea:'чай'})){
    put(`A guest says, "Thank you for the ${en}." A polite reply is "You are welcome."`,`Гость говорит: «Спасибо за ${ru}». Вежливый ответ — «Пожалуйста».`);
  }
  const topics={application:'заявление',booking:'бронирование',claim:'претензия',complaint:'жалоба',contract:'договор',delivery:'доставка',enquiry:'запрос',invoice:'счёт',order:'заказ',payment:'оплата',refund:'возврат денег',reservation:'бронирование'};
  for(const [en,ru] of Object.entries(topics)){
    put(`A British letter beginning Dear Sir or Madam about the ${en} traditionally ends Yours faithfully.`,`Британское письмо на тему «${ru}», начинающееся обращением Dear Sir or Madam («Уважаемый господин / госпожа»), традиционно заканчивается формулой Yours faithfully («С уважением»).`);
    put(`A formal letter to an unknown named recipient about the ${en} can begin Dear Sir or Madam.`,`Официальное письмо на тему «${ru}» получателю, имя которого неизвестно, можно начать обращением Dear Sir or Madam («Уважаемый господин / госпожа»).`);
  }
  for(const [en,ru] of Object.entries({agriculture:'сельское хозяйство',education:'образование',energy:'энергетика',health:'здравоохранение',housing:'жилищная политика',taxation:'налогообложение',trade:'торговля',transport:'транспорт'})){
    put(`In a British parliamentary report about ${en}, MP means Member of Parliament.`,`В британском парламентском отчёте на тему «${ru}» MP означает Member of Parliament — член парламента.`);
  }
  for(const [en,ru] of Object.entries({article:'В британской статье',broadcast:'В британской передаче',commentary:'В британском комментарии',debate:'В британской дискуссии',documentary:'В британском документальном фильме',editorial:'В британской редакционной статье',lecture:'В британской лекции',report:'В британском отчёте'})){
    put(`A British ${en} refers to the Commons: the elected chamber of Parliament.`,`${ru} упоминается the Commons — Палата общин, избираемая палата парламента.`);
  }
  for(const [en,ru] of Object.entries({breakthrough:'Прорыв может быть близок',compromise:'Компромисс может быть близок',deal:'Сделка может быть близка',merger:'Слияние может быть близко',reconciliation:'Примирение может быть близко',resolution:'Разрешение вопроса может быть близко',restructuring:'Реструктуризация может быть близка',settlement:'Урегулирование может быть близко'})){
    put(`A ${en} may be in the offing; talks are nearly complete.`,`${ru}: переговоры почти завершены.`);
  }
  for(const [en,ru] of Object.entries({change:'перемен',expansion:'расширения',investment:'инвестиций',promotion:'повышения',recovery:'восстановления',reform:'реформ',renewal:'обновления',reorganisation:'реорганизации'})){
    put(`There are signs that ${en} is in the offing.`,`Есть признаки скорого ${ru}.`);
  }
  for(const [en,ru] of Object.entries({announcements:'объявления',appointments:'назначения',changes:'изменения',cuts:'сокращения','cuts to services':'сокращения услуг','job losses':'сокращения рабочих мест',negotiations:'переговоры',reforms:'реформы'})){
    put(`Further ${en} could be in the offing, though no date is fixed.`,`Возможно, скоро последуют новые ${ru}, хотя дата ещё не определена.`);
  }
  for(const [en,ru] of Object.entries({claim:'претензии',contract:'договору',damage:'ущербу',dispute:'спору',invoice:'счёту',payment:'платежу',refund:'возврату денег',settlement:'урегулированию'})){
    put(`A settlement offer concerning the ${en} is marked without prejudice. It does not automatically concede liability.`,`Предложение об урегулировании по ${ru} помечено without prejudice — без ущерба для правовой позиции стороны. Это не означает автоматического признания ответственности.`);
  }
  for(const [en,ru] of Object.entries({'club lunch':'обед в клубе','community dinner':'общий ужин','family potluck':'семейный обед, на который каждый приносит еду','neighbourhood meal':'соседский обед','office potluck':'обед в офисе, на который каждый приносит еду','potluck lunch':'обед, на который каждый приносит еду','school supper':'школьный ужин','shared supper':'совместный ужин'})){
    put(`A host asks you to bring a dish to the ${en}. Here dish means prepared food.`,`Хозяин просит принести блюдо на ${ru}. Здесь dish означает приготовленную еду, а не тарелку.`);
  }
  // Keep the distinction between owners and renters in the reading task.
  const waters=[['beach','Upton','Более чистый пляж в Аптоне повысил'],['canal','Quay','Более чистый канал в Куэй повысил'],['estuary','Yarrow','Более чистое устье реки в Ярроу повысило'],['harbour','Vale','Более чистая гавань в Вейл повысила'],['lake','Thorn','Более чистое озеро в Торн повысило'],['river','River','Более чистая река в Ривер повысила'],['stream','Westbrook','Более чистый ручей в Уэстбруке повысил'],['waterfront','South','Более чистая набережная в Саут повысила']];
  for(const [water,place,ru] of waters)put(`A cleaner ${water} in ${place} raised local property values. Owners gained wealth, but renters faced higher monthly costs.`,`${ru} стоимость местной недвижимости. Владельцы стали богаче, а арендаторы столкнулись с увеличением ежемесячных расходов.`);
  return out;
};
