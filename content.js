/* Authored bilingual material. Stable IDs are part of the save-file format. */
(function (root) {
  'use strict';
  const BLOCKS = [
    { id: 'grammar', title: 'Грамматика', icon: 'book', color: 'blue', note: 'Правила, которые работают в речи' },
    { id: 'vocabulary', title: 'Лексика', icon: 'spark', color: 'orange', note: 'Слова, выражения и оттенки смысла' },
    { id: 'sentences', title: 'Предложения', icon: 'layers', color: 'violet', note: 'Собираем мысли в предложения' },
    { id: 'listening', title: 'Аудирование', icon: 'headphones', color: 'green', note: 'Слушаем и узнаём знакомую речь' },
    { id: 'reading', title: 'Чтение', icon: 'text', color: 'blue', note: 'Понимание, детали и выводы' },
    { id: 'writing', title: 'Письмо', icon: 'pen', color: 'violet', note: 'Перевод и точные формулировки' },
    { id: 'speaking', title: 'Произношение', icon: 'mic', color: 'orange', note: 'Повторяем фразы вслух' },
    { id: 'dialogue', title: 'Диалоги', icon: 'chat', color: 'green', note: 'Английский в реальных ситуациях' },
    { id: 'culture', title: 'Язык и культура', icon: 'globe', color: 'blue', note: 'Контекст, вежливость и реалии' }
  ];
  const DATA = {
    A1: {
      grammar: `Глагол be|I ___ a student.|am|is|are|С I употребляется am: I am a student — я студент.
Артикли|She has ___ apple.|an|a|the a|Перед гласным звуком нужен неопределённый артикль an.
Present Simple|He ___ coffee every morning.|drinks|drink|drinking|В Present Simple после he к глаголу добавляется -s.
Отрицание|They ___ live here.|do not|does not|not|Отрицание с they: do not + начальная форма глагола.
Вопросы|___ you like music?|Do|Does|Are|Вопрос с обычным глаголом и you начинается с Do.
Предлоги места|The book is ___ the table.|on|to|at to|On — на поверхности: on the table.
Местоимения|This is Anna. ___ is my friend.|She|He|It|Для обозначения Анны используется личное местоимение she.
Множественное число|One child, two ___.|children|childs|childes|Children — неправильная форма множественного числа от child.
Can|She can ___ very well.|swim|swims|to swim|После can используется инфинитив без to.
There is / are|There ___ two chairs in the room.|are|is|am|С существительным во множественном числе употребляется there are.`,
      vocabulary: `water|вода|I drink ___ every day.
breakfast|завтрак|I have ___ at eight in the morning.
family|семья|My ___ includes my parents and my sister.
library|библиотека|You can borrow books from the ___.
hungry|голодный|I have not eaten today. I am ___.
cheap|дешёвый|This pen costs very little. It is ___.
Monday|понедельник|The day after Sunday is ___.
kitchen|кухня|We cook dinner in the ___.
sister|сестра|My parents' daughter is my ___.
happy|счастливый|I feel ___ when I see my friends.`,
      sentences: `I live in a small town.|Я живу в маленьком городе.
She does not eat meat.|Она не ест мясо.
Do you speak English?|Ты говоришь по-английски?
There is a cat under the chair.|Под стулом кошка.
My brother can ride a bike.|Мой брат умеет ездить на велосипеде.
We are at home now.|Мы сейчас дома.`,
      listening: `My name is Emma.|Меня зовут Эмма.
The shop is next to the bank.|Магазин рядом с банком.
I have two brothers.|У меня два брата.
Please open the window.|Пожалуйста, откройте окно.
We go to school by bus.|Мы ездим в школу на автобусе.
It is cold today.|Сегодня холодно.`,
      reading: `Mia lives in London. She is a nurse. She works at a hospital near her home. She walks to work.|What is Mia's job?|A nurse|A teacher|A driver|Mia — медсестра: She is a nurse.|How does Mia get to work?|On foot|By train|By car|She walks to work — она ходит на работу пешком.
Tom has a dog called Max. Max is three years old. Every morning Tom takes Max to the park.|What is the dog's name?|Max|Tom|Sam|A dog called Max — собака по имени Макс.|When do they go to the park?|Every morning|Every evening|Only on Sundays|Every morning означает каждое утро.
The Green Cafe opens at nine. It sells tea, coffee and sandwiches. It closes at six in the evening.|When does the cafe open?|At nine|At six|At noon|Opens at nine — открывается в девять.|What can you buy there?|A sandwich|A bicycle|A coat|Sandwiches перечислены среди товаров кафе.
Anna has a red bike. On Saturdays she rides to her grandmother's house. Her grandmother makes soup for lunch.|What colour is Anna's bike?|Red|Blue|Green|В тексте сказано: a red bike.|Who makes the soup?|Anna's grandmother|Anna's brother|Anna's teacher|Her grandmother makes soup — суп готовит бабушка.`,
      writing: `У меня есть кошка.|I have a cat.|После I используется have; a cat — одна кошка.|I've got a cat.~I have got a cat.
Она моя сестра.|She is my sister.|She is — она является; my sister — моя сестра.
Мы любим музыку.|We like music.|После we используется like без -s.|We love music.
Ты живёшь здесь?|Do you live here?|Вопрос Present Simple: Do + you + live + here?
Он не пьёт кофе.|He does not drink coffee.|После does not глагол drink без -s.
Книга на столе.|The book is on the table.|Для конкретной книги и стола используется the.`,
      dialogue: `Поздоровайтесь утром с коллегой.|Good morning!|Good night!|Goodbye forever!|Good morning — стандартное утреннее приветствие.
Вы впервые знакомитесь. Ответьте на «Nice to meet you».|Nice to meet you too.|I am twenty.|You are welcome.|Too означает тоже: мне тоже приятно познакомиться.
Попросите стакан воды в кафе.|Can I have a glass of water, please?|I am water.|You have a glass yesterday.|Can I have ... please? — вежливая просьба.
Поблагодарите за помощь.|Thank you for your help.|I help you yesterday.|Help is blue.|Thank you for + существительное: спасибо за помощь.
Уточните цену.|How much is it?|How many is it?|Where much it is?|How much is it? — сколько это стоит?
Извинитесь, если случайно задели человека.|I am sorry.|Congratulations!|Good appetite!|I am sorry — извините, мне жаль.`,
      culture: `Как обычно отвечают на «Thank you»?|You are welcome.|Good night.|I am ten.|You are welcome — пожалуйста, в ответ на благодарность.
Какое обращение ставят перед фамилией мужчины?|Mr|Mrs|Ms|Mr — господин; Mrs и Ms используются для женщин.
Что обычно добавляют к просьбе для вежливости?|Please|Never|Yesterday|Please смягчает просьбу: пожалуйста.
Что означает «first name» в анкете?|Имя|Фамилия|Отчество|First name — личное имя, surname / last name — фамилия.
Какой день обычно обозначается сокращением «Mon»?|Monday|Sunday|Saturday|Mon — общепринятое сокращение Monday.
Как на британском английском обычно называют квартиру?|Flat|Truck|Cookie|Flat — квартира в британском английском; в США чаще apartment.`
    },
    A2: {
      grammar: `Past Simple|Yesterday we ___ to the cinema.|went|go|gone|Went — форма Past Simple неправильного глагола go.
Present Continuous|Look! The children ___ outside.|are playing|play|plays|Look указывает на действие сейчас: are + playing.
Future: going to|I have bought paint. I ___ paint my room.|am going to|went to|going|Be going to выражает намерение, к которому уже готовятся.
Сравнения|This bag is ___ than that one.|cheaper|cheapest|more cheap|У короткого прилагательного cheap сравнительная степень cheaper.
Превосходная степень|This is ___ building in our town.|the tallest|taller|a tallest|Превосходная степень: the + tallest.
Исчисляемость|There is not ___ milk left.|much|many|a few|Milk — неисчисляемое, поэтому much, не many.
Обязанность|You ___ wear a seat belt. It is the law.|must|might|would|Must выражает обязательное требование.
Present Perfect|I have never ___ sushi.|tried|try|trying|После have нужна третья форма: tried.
Предлоги времени|The meeting starts ___ Monday.|on|in|at|С днями недели употребляется on.
Past Continuous|I ___ dinner when you called.|was cooking|cook|have cooked|Длительное действие в прошлом: was cooking; звонок его прервал.`,
      vocabulary: `luggage|багаж|Please put your ___ on the airport scales.
receipt|чек|Keep the ___ as proof of payment.
appointment|запись на приём|I have an ___ with the dentist at three.
crowded|переполненный|The bus is ___; there is no room to stand.
borrow|брать взаймы|Can I ___ your pen? I will give it back.
lend|давать взаймы|Can you ___ me your pen until lunch?
weather|погода|The ___ will be sunny tomorrow.
journey|поездка|The train ___ took three hours.
comfortable|удобный|This soft chair is very ___.
neighbour|сосед|The person living next door is my ___.`,
      sentences: `We visited our friends last weekend.|Мы навестили друзей в прошлые выходные.
What were you doing at eight?|Что ты делал в восемь?
She is going to buy a new phone.|Она собирается купить новый телефон.
I have never been to Canada.|Я никогда не был в Канаде.
This exercise is easier than that one.|Это упражнение легче того.
You must not park your car here.|Здесь нельзя парковать машину.`,
      listening: `I would like a return ticket.|Я хотел бы билет туда и обратно.
The train leaves at half past six.|Поезд отправляется в половине седьмого.
Could you show me the way?|Не могли бы вы показать мне дорогу?
We stayed at a small hotel.|Мы остановились в маленьком отеле.
She was reading when I arrived.|Она читала, когда я пришёл.
There is not enough milk for everyone.|Молока на всех не хватает.`,
      reading: `Leo booked a room for two nights, but his flight was cancelled. He called the hotel before the check-in time. The receptionist moved his booking to the following week at no extra cost.|Why could Leo not arrive as planned?|His flight was cancelled|The hotel was full|He lost his passport|В тексте прямо указана отмена рейса.|Did Leo pay to change the booking?|No|Yes, a small fee|Yes, double the price|At no extra cost — без дополнительной платы.
Sara used to drive to work. Last month she bought a bicycle. Her journey now takes twenty minutes, ten minutes less than before. She also saves money on fuel.|How long did her journey take before?|Thirty minutes|Ten minutes|Twenty minutes|Теперь 20 минут, на 10 меньше: раньше 30.|What does Sara spend less on now?|Fuel|Bicycle repairs|Train tickets|She saves money on fuel — она экономит на топливе.
The museum is open from Tuesday to Sunday. Children under twelve enter free. On Fridays it stays open until eight instead of five. Tickets can be bought online or at the door.|On which day is the museum closed?|Monday|Friday|Sunday|Работает со вторника по воскресенье, значит в понедельник закрыт.|Who can enter without paying?|Children under twelve|All adults|Everyone on Friday|Under twelve означает младше двенадцати.
Nina wanted to make a cake, but she had no eggs. Her neighbour gave her two. After baking, Nina took half the cake next door to say thank you.|What was Nina missing?|Eggs|Flour|Milk|В тексте: she had no eggs.|Why did Nina share the cake?|To thank her neighbour|To sell it|Because she disliked cake|To say thank you — чтобы поблагодарить.`,
      writing: `Вчера я потерял ключи.|I lost my keys yesterday.|Lost — прошедшая форма lose.|Yesterday I lost my keys.
Она сейчас готовит ужин.|She is cooking dinner now.|Действие сейчас: is cooking.|She is cooking dinner at the moment.
Мы собираемся посетить Лондон.|We are going to visit London.|Намерение: are going to + visit.
Ты когда-нибудь видел снег?|Have you ever seen snow?|Жизненный опыт: have + ever + seen.
Этот поезд быстрее автобуса.|This train is faster than the bus.|Сравнение: faster than.
Мне нужно купить немного хлеба.|I need to buy some bread.|Bread неисчисляемое, поэтому some bread.`,
      dialogue: `В магазине попросите примерить куртку.|Could I try this jacket on?|Could I try this jacket out of?|I have tried yesterday jacket.|Try on — примерять одежду.
В ресторане попросите счёт.|Could we have the bill, please?|Could we have the recipe, please?|We pay yesterday.|The bill — счёт, recipe — рецепт блюда.
В аптеке скажите, что у вас болит горло.|I have a sore throat.|I am a sore throat.|My throat has hungry.|A sore throat — боль в горле.
Спросите, где ближайшая станция.|Where is the nearest station?|When is the nearest station?|How many nearest station?|Nearest — ближайший; where — где.
Пригласите друга в кино.|Would you like to go to the cinema?|Do you would cinema?|You must like cinema yesterday.|Would you like to ...? — вежливое приглашение.
Вежливо откажитесь от приглашения, сославшись на занятость.|I am sorry, but I am busy.|I am sorry, but you are bad.|Busy is not for me yesterday.|Извинение с краткой причиной смягчает отказ.`,
      culture: `Что означает «queue» в британском английском?|Очередь|Квитанция|Переулок|Queue — очередь; queue up — становиться в очередь.
Что обычно подразумевают под «return ticket» в Великобритании?|Билет туда и обратно|Только обратный билет|Просроченный билет|Return включает поездку туда и обратно; single — в одну сторону.
Как обычно записывается 3 апреля в британском формате?|03/04|04/03|03/13|В британском формате сначала день, затем месяц; в США часто наоборот.
Что означает «ground floor» в Великобритании?|Этаж на уровне земли|Подвал|Первый этаж над уровнем земли|Ground floor соответствует российскому первому этажу; над ним first floor.
Как в США обычно называют «lift»?|Elevator|Escalator|Pavement|Elevator — американский вариант слова lift.
Какой вопрос обычно является вежливой просьбой передать соль?|Could you pass the salt?|Can salt pass you?|Did you pass yesterday salt?|Could you ...? — устойчивая вежливая форма просьбы.`
    },
    B1: {
      grammar: `Первое условное|If it rains, we ___ at home.|will stay|would stay|stayed|Реальное будущее: if + Present Simple, will + глагол.
Второе условное|If I had more time, I ___ a language.|would learn|will learn|learn|Гипотетическая ситуация: if + Past Simple, would + глагол.
Пассивный залог|This bridge ___ in 1990.|was built|built|has building|Past Simple Passive: was + built.
Косвенная речь|She said she ___ tired.|was|is being yesterday|be|При передаче слов в прошлом am обычно сдвигается в was.
Герундий|I enjoy ___ in the sea.|swimming|to swim|swim|После enjoy требуется герундий: swimming.
Инфинитив|They decided ___ early.|to leave|leaving|leave|После decide используется инфинитив с to.
Относительные предложения|The woman ___ lives next door is a doctor.|who|which|where|Who относится к человеку — the woman.
Present Perfect Continuous|I ___ English for three years and still study it.|have been learning|am learning yesterday|learned since|Have been learning подчёркивает длительность до настоящего момента.
Used to|We ___ live in a village, but now we live in a city.|used to|use to|are used|Used to описывает прошлое состояние, которое изменилось.
Модальные выводы|The lights are off. They ___ be asleep, but I am not sure.|might|must not|have to|Might выражает неуверенное предположение.`,
      vocabulary: `deadline|крайний срок|We must finish before Friday; that is the ___.
reliable|надёжный|You can always trust her; she is ___.
look after|присматривать за|Can you ___ my cat while I am away?
give up|бросить привычку|He wants to ___ smoking completely.
achievement|достижение|Winning the competition was a great ___.
environment|окружающая среда|We should protect the natural ___.
confident|уверенный в себе|She feels ___ enough to speak in public.
apply for|подавать заявление на|I want to ___ this job online.
although|хотя|___ it was raining, we went for a walk.
instead of|вместо|I walked ___ taking the bus.`,
      sentences: `If I were you, I would apologise.|На твоём месте я бы извинился.
The letter was sent yesterday morning.|Письмо отправили вчера утром.
She asked me where I lived.|Она спросила меня, где я живу.
I look forward to seeing you soon.|С нетерпением жду скорой встречи.
The man who called is my uncle.|Мужчина, который звонил, — мой дядя.
We have been waiting for an hour.|Мы ждём уже час.`,
      listening: `I used to work in a bookshop.|Раньше я работал в книжном магазине.
If the weather improves, we will go hiking.|Если погода улучшится, мы пойдём в поход.
The meeting has been postponed until Friday.|Встречу перенесли на пятницу.
She suggested taking a different route.|Она предложила пойти другим маршрутом.
I wish I had more free time.|Жаль, что у меня не больше свободного времени.
You should have called me earlier.|Тебе следовало позвонить мне раньше.`,
      reading: `A local library started lending gardening tools as well as books. Residents can borrow tools for one week after a short safety session. The project aims to reduce waste by helping people share items they rarely use.|What must people do before borrowing tools?|Attend a safety session|Buy a gardening book|Pay for a year's membership|Before borrowing требуется короткий инструктаж по безопасности.|What is the main purpose of the project?|To reduce waste through sharing|To sell more tools|To replace all the books|Люди делятся редко используемыми вещами, уменьшая отходы.
After working from home for a year, Daniel missed informal chats with colleagues. He now visits the office twice a week. He says this arrangement gives him quiet time for complex tasks and enough social contact.|Why did Daniel return to the office part-time?|He missed informal conversations|His home had no internet|His manager banned remote work|Причина — неформальное общение с коллегами.|What does he value about working at home?|Time to focus on complex tasks|Free office lunches|A shorter office meeting|Quiet time for complex tasks — тишина для сложных задач.
A school replaced disposable cups with reusable ones. At first students often forgot to return them. A small deposit changed this: returns increased sharply, and the school bought fewer replacement cups.|What problem appeared at first?|Students did not return cups|The cups were too expensive to wash|Nobody wanted hot drinks|Students often forgot to return them — забывали возвращать.|What helped solve the problem?|A small deposit|Free disposable cups|Closing the cafeteria|Deposit — залог, который стимулирует возврат.
Rita joined a running club despite being a beginner. The coach suggested a slower group rather than extra training. Within two months she could run five kilometres comfortably and had made several friends.|What did the coach recommend?|Joining a slower group|Training every day alone|Entering a marathon immediately|Совет — более медленная группа, а не дополнительные тренировки.|Which outcome is mentioned besides improved fitness?|New friendships|A new job|A prize in a race|She had made several friends — завела друзей.`,
      writing: `Если завтра пойдёт дождь, мы останемся дома.|If it rains tomorrow, we will stay at home.|В if-части будущего условия используется Present Simple.|If it rains tomorrow, we will stay home.
Этот дом построили в 1980 году.|This house was built in 1980.|Past Simple Passive: was built.
Мне нравится читать перед сном.|I enjoy reading before bed.|Enjoy + герундий reading.
Она сказала, что устала.|She said she was tired.|Косвенная речь: she is tired → she was tired.|She said that she was tired.
Я изучаю английский уже два года.|I have been learning English for two years.|For указывает на длительность; have been learning связывает прошлое и настоящее.|I have been studying English for two years.
Раньше он жил в Париже.|He used to live in Paris.|Used to подчёркивает прошлую привычную ситуацию.`,
      dialogue: `Попросите собеседника пояснить мысль.|Could you explain what you mean?|Could you explain what do you mean?|Could explain you meaning yesterday?|В косвенном вопросе прямой порядок: what you mean.
Предложите перенести встречу.|Could we put the meeting off until Friday?|Could we put the meeting on Friday offed?|We must put out meeting forever.|Put off — откладывать; until — до определённого момента.
Пожалуйтесь на неисправный товар.|I would like to return this because it does not work.|I like returning because work it.|You return me because no work.|I would like to return ... — вежливое начало обращения о возврате.
Выразите предпочтение.|I would rather stay at home tonight.|I would rather to stay at home tonight.|I rather staying home tonight.|Would rather + инфинитив без to.
Посоветуйте другу поговорить с руководителем.|If I were you, I would talk to your manager.|If I am you, I talked manager.|If I were you, I will talked manager.|If I were you, I would ... — устойчивый совет.
Проверьте, правильно ли поняли договорённость.|So we are meeting at six, right?|So we met tomorrow six, wrong?|We at six meeting yesterday tomorrow?|Right? в конце помогает подтвердить понимание.`,
      culture: `Что обычно означает «How do you do?» при формальном знакомстве?|Формальное приветствие|Вопрос о профессии|Требование отчёта|Это традиционная формула знакомства, а не буквальный вопрос о делах.
Что означает «bring a dish» в приглашении на potluck?|Принести еду, чтобы поделиться|Принести пустую тарелку|Купить посудомоечную машину|На potluck гости приносят приготовленные блюда для общего стола.
Как в Великобритании обычно называют очередь автомобилей?|Traffic queue|Bread line|Shopping trolley|Queue употребляется и для очереди машин; traffic jam — пробка.
Что обычно означает «a fortnight»?|Две недели|Четыре ночи|Один месяц|Fortnight — период в четырнадцать дней.
Как вежливее начать письмо незнакомому адресату, если известно его имя Alex Taylor, но не обращение?|Dear Alex Taylor,|Hey you!|Answer immediately!|Полное имя позволяет избежать предположений о поле и титуле адресата.
Что означает «RSVP» в приглашении?|Просьба подтвердить участие|Требование принести подарок|Указание одежды|RSVP происходит от французского répondez s'il vous plaît — просьба ответить.`
    },
    B2: {
      grammar: `Третье условное|If we had left earlier, we ___ the train.|would have caught|would catch|will have caught|Нереальное прошлое: if + Past Perfect, would have + причастие.
Смешанное условное|If I had studied medicine, I ___ a doctor now.|would be|would have been yesterday|will be|Прошлое условие и результат сейчас: had studied → would be now.
Past Perfect|By the time I arrived, the film ___.|had started|has started|starts|Действие раньше другого прошлого события: had started.
Future Perfect|By next June, I ___ the course.|will have finished|will finishing|have finished yesterday|Будет завершено к моменту в будущем: will have finished.
Модальные в прошлом|You ___ me; I was waiting for your call.|should have called|should call yesterday|must calling|Should have called — следовало позвонить, но этого не сделали.
Wish|I wish I ___ so much work to do today.|did not have|do not have|will not have|Wish + Past Simple выражает сожаление о настоящем.
Каузатив|I had my car ___ yesterday.|repaired|repair|repairing|Have something done — организовать выполнение работы кем-то.
Уступка|___ being tired, she finished the report.|Despite|Although|Even|Despite + существительное/герундий; although + полноценное предложение.
Косвенный вопрос|Could you tell me where ___?|the station is|is the station|does station be|В косвенном вопросе сохраняется прямой порядок слов.
Привычное действие|I am used to ___ early.|getting up|get up|got up|Be used to + герундий означает быть привыкшим.`,
      vocabulary: `drawback|недостаток|The main ___ of this plan is its cost.
take for granted|принимать как должное|We often ___ the clean water we use every day.
come up with|придумать|We need to ___ a practical solution.
raise awareness|повышать осведомлённость|The campaign aims to ___ of air pollution.
meet a deadline|уложиться в срок|We worked late to ___ and deliver on Friday.
overwhelmed|перегруженный эмоционально|With so many urgent tasks, I felt ___.
nevertheless|тем не менее|The route was difficult; ___, we reached the summit.
cost-effective|экономически эффективный|The new method saves money and is ___.
reluctant|неохотный|He was ___ to agree because he still had doubts.
outweigh|перевешивать|In my view, the benefits ___ the risks.`,
      sentences: `Had I known, I would have helped.|Если бы я знал, я бы помог.
Not only was it expensive, but it was also unreliable.|Это было не только дорого, но и ненадёжно.
The report should have been submitted yesterday.|Отчёт следовало сдать вчера.
Despite the rain, the match went ahead.|Несмотря на дождь, матч состоялся.
I would rather you did not smoke here.|Я бы предпочёл, чтобы вы здесь не курили.
By Friday, we will have completed the project.|К пятнице мы завершим проект.`,
      listening: `I would have called if I had known.|Я бы позвонил, если бы знал.
The proposal was rejected due to a lack of funding.|Предложение отклонили из-за отсутствия финансирования.
She denied having shared the confidential report.|Она отрицала, что поделилась конфиденциальным отчётом.
We need to take the long-term effects into account.|Нужно учесть долгосрочные последствия.
Had it not been for your help, we would have failed.|Если бы не ваша помощь, мы бы потерпели неудачу.
The more you practise, the more confident you become.|Чем больше практикуешься, тем увереннее становишься.`,
      reading: `A city introduced a charge for cars entering its centre. Traffic fell, but some small shops reported fewer customers. The council offered discounted public transport and planned a review after six months rather than immediately reversing the policy.|What unintended effect was reported?|Some shops lost customers|Public transport stopped running|Traffic increased everywhere|Потеря покупателей — побочный эффект по словам части магазинов.|How did the council respond?|It combined support measures with a later review|It immediately cancelled the charge|It banned all shops|Discounted transport и review after six months указывают на поддержку и оценку.
An online retailer changed its packaging to recycled paper. Customer surveys praised the move, yet damage during delivery rose slightly. The company is testing stronger designs before expanding the scheme.|Why is the company delaying expansion?|It needs to improve protection during delivery|Customers dislike recycling|Paper is unavailable|Повреждений стало чуть больше, поэтому проверяют более прочные конструкции.|What does the passage suggest about sustainability changes?|They may involve practical trade-offs|They always reduce damage|They cannot please customers|Экологическая мера требует баланса с защитой товара.
Researchers found that people who took short walks reported better concentration. However, participants chose whether to walk, so the authors warned that motivation might explain part of the difference.|Why should the finding be interpreted cautiously?|Participants were not randomly assigned|No one took a walk|Concentration was never discussed|Самостоятельный выбор создаёт возможное смешение с мотивацией.|Which conclusion is supported?|Walking was associated with better reported concentration|Walking certainly caused every improvement|Motivation was proved irrelevant|Исследование показывает связь, но не доказывает причинность.
A manager replaced weekly status meetings with written updates. Most staff welcomed the extra focus time, although newcomers felt less connected. The team kept the updates but added optional social calls.|Why did newcomers have concerns?|They felt less connected|They could not write|They wanted longer reports|Newcomers felt less connected — новым сотрудникам не хватало контакта.|What approach did the team choose?|A compromise addressing both needs|A complete return to the old system|The removal of all communication|Письменные отчёты сохранили и добавили общение.`,
      writing: `Если бы я знал, я бы тебе сказал.|If I had known, I would have told you.|Нереальное прошлое: had known / would have told.
Жаль, что у меня нет больше времени.|I wish I had more time.|Wish + Past Simple для сожаления о настоящем.
Мне вчера починили телефон.|I had my phone repaired yesterday.|Have something done — услуга, выполненная другим человеком.|Yesterday I had my phone repaired.
Несмотря на дождь, мы пошли гулять.|Despite the rain, we went for a walk.|Despite + именная группа, не despite of.|In spite of the rain, we went for a walk.
Тебе следовало предупредить меня.|You should have warned me.|Should have + третья форма — критика прошлого действия.
К понедельнику мы закончим отчёт.|We will have finished the report by Monday.|Future Perfect выражает завершённость к сроку.|By Monday, we will have finished the report.`,
      dialogue: `Вежливо оспорьте предложение на совещании.|I see your point, but I have some reservations.|You are wrong and must stop talking.|I see point but reservation yesterday.|I see your point признаёт аргумент; reservations — сомнения.
Попросите уточнить срок.|Could you clarify when the report is due?|Could you clarify when is the report due?|Clarify me report yesterday due?|После clarify косвенный вопрос имеет прямой порядок слов.
Объясните, что решение пока не принято.|We have not reached a decision yet.|We did not reached a decision yet.|We have not reach decision yet.|Reach a decision — принять решение; yet обычно с отрицанием.
Предложите компромисс.|Perhaps we could meet halfway.|Perhaps we could meeting half yesterday.|You must accept everything I say.|Meet halfway — пойти на взаимные уступки.
Сообщите о неожиданной задержке.|I am afraid there has been an unexpected delay.|I am afraid there have delay unexpected.|Delay yesterday has been tomorrow.|I am afraid смягчает неприятную новость.
Проверьте, согласен ли собеседник с планом.|Does that sound reasonable to you?|Does that sounds reasonably you?|Are that sound reason you?|Sound + прилагательное: sound reasonable.`,
      culture: `Что обычно означает «table a motion» в британском парламентском контексте?|Внести предложение на обсуждение|Обязательно отложить навсегда|Удалить протокол|В британском употреблении table — внести; в американском часто отложить.
Что означает «a rain check» в разговоре о приглашении?|Согласие вернуться к приглашению позже|Буквальная проверка дождя|Требование денежного залога|Take a rain check — отложить участие, сохраняя возможность позже.
Что обычно означает «quite good» в сдержанной британской оценке?|Довольно хорошо, не обязательно восторг|Всегда абсолютно великолепно|Всегда неприемлемо|Интенсивность quite зависит от контекста и интонации; часто это умеренная похвала.
Что означает «the NHS» в Великобритании?|National Health Service|National Housing Society|New Highway Standard|NHS — Национальная служба здравоохранения.
Какое завершение традиционно сочетается с «Dear Ms Brown» в британском деловом письме?|Yours sincerely,|Yours faithfully, только для известного имени|Cheers mate, в любом формальном письме|Sincerely традиционно используют, если имя адресата известно; faithfully — без имени.
Что означает «billion» в современном английском?|Миллиард|Миллион|Триллион|В современном британском и американском английском billion обычно 10⁹.`
    },
    C1: {
      grammar: `Отрицательная инверсия|Rarely ___ such dedication.|have I seen|I have seen|I saw have|После начального rarely используется инверсия: have I seen.
Расщеплённое предложение|It was Maria ___ solved the problem.|who|which|whose|It was ... who выделяет человека, выполнившего действие.
Сослагательное|They insisted that he ___ present.|be|is|was being|После insist that в формальном английском возможен subjunctive: be.
Причастный оборот|___ the report, she sent it to her manager.|Having finished|Have finished|Being finish|Having + причастие показывает завершение до следующего действия.
Инверсия условия|___ you require assistance, please contact us.|Should|Would|Had|Should you require — формальная замена if you should require.
Будущее в прошлом|He was ___ the team the following month, but the plan changed.|to have joined|to joining|have join|Was to have joined — запланированное, но не осуществившееся действие.
Уступительная инверсия|Tired ___ she was, she continued working.|as|although|despite|Прилагательное + as + подлежащее + глагол выражает уступку.
Глаголы восприятия|I heard him ___ the door and leave.|close|to close|closed|Hear someone do — восприятие действия целиком; без to.
Номинальное придаточное|___ he meant remains unclear.|What|That what|Which that|What he meant — то, что он имел в виду; это подлежащее.
Ограничительная инверсия|Only after the audit ___ the error.|did we discover|we discovered|we did discovered|После начального only after используется did + подлежащее + инфинитив.`,
      vocabulary: `mitigate|смягчать последствия|The measures aim to ___ the impact of flooding.
compelling|убедительный|She presented ___ evidence that changed our minds.
take issue with|возражать против|I ___ the claim that cost is irrelevant.
inadvertently|непреднамеренно|He ___ deleted the file while cleaning the folder.
scrutiny|тщательная проверка|The spending figures came under close ___.
feasible|осуществимый|We need a technically ___ solution, not just an attractive idea.
ambiguous|двусмысленный|The wording was ___ and allowed two interpretations.
underpin|лежать в основе|These assumptions ___ the entire economic model.
resilience|устойчивость к трудностям|Recovering after setbacks requires ___.
notwithstanding|несмотря на|___ the delays, the project was successful.`,
      sentences: `Under no circumstances should this information be shared.|Ни при каких обстоятельствах нельзя делиться этой информацией.
What concerns me most is the lack of evidence.|Больше всего меня беспокоит отсутствие доказательств.
Having considered the alternatives, we chose to wait.|Рассмотрев альтернативы, мы решили подождать.
Were it not for her support, I would resign.|Если бы не её поддержка, я бы уволился.
No sooner had we arrived than the alarm sounded.|Едва мы прибыли, как сработала сигнализация.
It is essential that every applicant be informed.|Крайне важно, чтобы каждого кандидата уведомили.`,
      listening: `Seldom have I encountered such a convincing argument.|Редко мне доводилось встречать настолько убедительный аргумент.
The findings should be interpreted with considerable caution.|Результаты следует трактовать с большой осторожностью.
What remains to be seen is whether the policy will work.|Ещё предстоит выяснить, сработает ли эта политика.
She is widely regarded as a leading authority in the field.|Её широко признают ведущим специалистом в этой области.
The proposal is feasible, provided that adequate funding is secured.|Предложение осуществимо при условии достаточного финансирования.
I take issue with the assumption underlying your conclusion.|Я возражаю против допущения, лежащего в основе вашего вывода.`,
      reading: `A report hailed the success of a mentoring scheme because participants earned more after joining. Critics noted that applicants were already unusually motivated and that no comparable non-participant group had been tracked. They did not deny the programme's potential, but questioned the strength of the evidence.|What is the critics' main objection?|The design does not isolate the programme's effect|Mentoring can never help anyone|Participants earned less afterwards|Нет сопоставимой контрольной группы; мотивация могла повлиять на результат.|Which stance do the critics take?|Cautious rather than wholly dismissive|Unconditionally supportive|Hostile to all training|Они признают потенциал, но ставят под сомнение силу доказательств.
A gallery made its permanent collection free, while charging for temporary exhibitions. Attendance rose, but donations per visitor fell. Its director argued that access should not be judged solely by immediate revenue, though the budget still required attention.|What tension does the director acknowledge?|Public access versus financial sustainability|Painting versus sculpture|Tourism versus translation|Доступность важна не только как доход, но бюджет всё равно требует внимания.|What cannot be concluded from the passage?|Total donation income definitely fell|Attendance increased|Donations per visitor decreased|При росте посетителей падение пожертвований на человека не доказывает падения общей суммы.
An editorial describes automation as neither an inevitable disaster nor an effortless cure. It argues that institutions shape outcomes: retraining, bargaining arrangements and ownership determine who benefits. Technological capability alone cannot settle questions of distribution.|What assumption does the editorial challenge?|Technology alone determines social outcomes|Institutions influence distribution|Retraining can matter|Автор отвергает технологический детерминизм: исход зависит от институтов.|Which question lies beyond capability alone?|Who receives the benefits|Whether a machine can perform a task|How fast a processor is|Распределение выгод — социальный вопрос, не только техническая возможность.
Residents praised a new park, yet rents nearby rose sharply. The council proposed tenant protections alongside further green investment. Opponents called this unnecessary interference; supporters argued that otherwise the original residents might not enjoy the improvements.|What risk motivates the supporters?|Displacement of existing residents|A shortage of trees in the park|Reduced demand for housing|Рост аренды может вытеснить нынешних жителей.|What does «alongside» imply about the council's plan?|Combining protections with green investment|Abandoning green investment|Replacing parks with housing|Alongside — параллельно, совместно с продолжением зелёных инвестиций.`,
      writing: `Ни при каких обстоятельствах нельзя открывать эту дверь.|Under no circumstances should this door be opened.|После отрицательного обстоятельства нужна инверсия; далее пассив.
Меня беспокоит отсутствие прозрачности.|What concerns me is the lack of transparency.|What-cleft выделяет предмет обеспокоенности.
Если вам потребуется помощь, свяжитесь с нами.|Should you require assistance, please contact us.|Should + подлежащее + инфинитив — формальное условие.|If you require assistance, please contact us.
Закончив отчёт, она ушла.|Having finished the report, she left.|Having finished описывает действие, предшествующее she left.|After finishing the report, she left.
Крайне важно, чтобы он был проинформирован.|It is essential that he be informed.|Формальное сослагательное be без согласования с he.|It is essential that he should be informed.
Едва мы прибыли, как начался дождь.|No sooner had we arrived than it started raining.|No sooner + инверсия Past Perfect, затем than.|No sooner had we arrived than it began to rain.`,
      dialogue: `Осторожно выразите несогласие с исходной посылкой.|I am not entirely convinced by that premise.|Your premise is stupid.|I not convinced entirely premise yesterday.|Not entirely convinced смягчает несогласие; premise — исходная посылка.
Верните дискуссию к основной теме.|Could we bring the discussion back to the main issue?|Could we bring discussion backwards main yesterday?|We are forbidden any issue.|Bring ... back to — вернуть к теме.
Признайте обоснованность критики.|That is a fair point, and we should address it.|That is a fair point, so it must be ignored.|That point has fairly yesterday.|Fair point — справедливое замечание; address — рассмотреть, проработать.
Сделайте осторожное предположение.|It would appear that demand has been underestimated.|It would appears demand underestimated yesterday.|It appear demand has underestimate.|It would appear that — осторожный вывод.
Уточните границы обязательства.|To be clear, this does not commit us to further spending.|To be clear, this do not commits us.|This clear spending committed yesterday.|Commit someone to — связывать обязательством.
Подведите итог обсуждению.|On balance, the benefits seem to outweigh the risks.|On balance, the benefits seems outweighing risks.|Balance is benefit yesterday.|On balance — взвесив всё; outweigh — перевешивать.`,
      culture: `Что такое «understatement» в риторике?|Намеренное преуменьшение|Преувеличение|Дословный перевод|Understatement смягчает масштаб; сильное впечатление может передаваться сдержанно.
Что означает «a hung parliament» в Великобритании?|Нет партии с абсолютным большинством мест|Парламент распущен навсегда|Выборы отменены|Hung parliament — ни одна партия не получила абсолютного большинства.
Что называют «the civil service»?|Профессиональный государственный аппарат|Всех избранных депутатов|Только вооружённые силы|Civil servants — государственные служащие, не обязательно политики.
Что означает «red tape» в деловой речи?|Избыточные бюрократические процедуры|Срочная финансовая помощь|Неофициальная премия|Red tape — бюрократические формальности, часто с отрицательной оценкой.
Что такое «hedging» в академическом письме?|Смягчение категоричности утверждений|Скрытое копирование источников|Отказ от любых доказательств|May, appears to, suggests помогают соотнести силу утверждения с доказательствами.
Что обычно означает «the elephant in the room»?|Очевидная проблема, которую избегают обсуждать|Главный организатор мероприятия|Редкий природный феномен|Идиома обозначает заметную, но намеренно обходящуюся тему.`
    },
    C2: {
      grammar: `Согласование с инверсией|Such ___ the force of the argument that nobody objected.|was|were|have|Such was + существительное в единственном числе + that — эмфатическая конструкция.
Уступка с as|Try ___ he might, he could not unlock the door.|as|although|despite|Try as he might — сколько он ни старался; устойчивая уступительная конструкция.
Инфинитив перфектного пассива|The manuscript is believed ___ in the fire.|to have been destroyed|to have destroying|to be destroy|Прошлое относительно believed и пассив: to have been destroyed.
Условная инверсия с отрицанием|Had it not ___ for her intervention, the talks would have failed.|been|be|being|Had it not been for — если бы не; контрфактическое прошлое.
Формальное отрицание|At no time ___ informed of the change.|were we|we were|did we were|После at no time нужна инверсия: were we informed.
Mandative subjunctive|The board recommended that the proposal ___ reconsidered.|be|is|was to being|Формальное требование: recommend that + be + причастие.
Сложная именная группа|The extent to ___ this is true remains disputed.|which|that|what|Предлог to требует which: the extent to which — степень, в которой.
Эллипсис условия|___ otherwise stated, all prices include tax.|Unless|Without|Despite|Unless otherwise stated — если не указано иное; сокращённое условное придаточное.
Уступка с however|However ___ the evidence may seem, it is not conclusive.|compelling|compellingly|compel|However + прилагательное + подлежащее + may: каким бы убедительным ни казалось.
Нереализованный замысел|I would like ___ the original, but it was unavailable.|to have seen|having seen|to seeing|Would like to have seen выражает неосуществившееся желание относительно прошлого.`,
      vocabulary: `equivocal|неоднозначный|The minister's ___ response left both interpretations open.
intransigent|непреклонный|Neither side would compromise; both remained ___.
spurious|ложный, необоснованный|The argument relied on a ___ distinction with no basis in fact.
corroborate|подтверждать независимыми данными|Independent witnesses were able to ___ her account.
in the offing|на подходе|With negotiations almost complete, an agreement seemed ___.
beg the question|предполагать недоказанное в аргументе|If you assume the very point you seek to prove, you ___.
disingenuous|неискренний, лукавый|His show of surprise was ___; he already knew the result.
salient|наиболее существенный|The summary highlights only the most ___ points.
obviate|устранять необходимость|A shared database would ___ the need for duplicate records.
on balance|взвесив всё|There are disadvantages, but ___ the proposal is worth supporting.`,
      sentences: `Little did they realise how far-reaching the consequences would be.|Они и не подозревали, насколько далеко идущими окажутся последствия.
Be that as it may, the evidence remains inconclusive.|Как бы то ни было, доказательства остаются неубедительными.
Were the proposal to be adopted, substantial revisions would follow.|Если бы предложение приняли, последовали бы существенные изменения.
Not for a moment did she entertain the possibility of defeat.|Ни на миг она не допускала возможности поражения.
Such was his influence that few dared to challenge him.|Его влияние было таково, что мало кто осмеливался ему возражать.
Had she but known, she might have acted differently.|Если бы она только знала, она, возможно, поступила бы иначе.`,
      listening: `Be that as it may, we cannot disregard the evidence.|Как бы то ни было, мы не можем пренебречь доказательствами.
The distinction is not merely semantic but has far-reaching implications.|Различие не просто смысловое, оно имеет далеко идущие последствия.
Were it not for the caveats, the claim would appear compelling.|Если бы не оговорки, утверждение казалось бы убедительным.
His apparent acquiescence should not be mistaken for wholehearted endorsement.|Его кажущееся согласие не следует принимать за безоговорочную поддержку.
Scarcely had the announcement been made when objections began to emerge.|Едва прозвучало объявление, как стали появляться возражения.
The argument presupposes precisely what it purports to establish.|Аргумент заранее предполагает именно то, что якобы доказывает.`,
      reading: `The essay praises transparency, then observes that disclosure can become ritual: institutions release vast quantities of information while leaving the decisive assumptions obscure. The author's objection is not to openness, but to treating publication as a substitute for intelligibility.|Which distinction is central?|Availability of information versus meaningful understanding|Secrecy versus all communication|Quantity of staff versus office size|Публикация данных не равна понятности ключевых допущений.|Which reform best follows the argument?|Explain decisive assumptions alongside published data|Publish more files without context|End all public disclosure|Автору нужна осмысленная прозрачность, а не просто объём публикаций.
A critic calls the novel's ending «almost too neat», before noting that its conspicuous symmetry unsettles rather than reassures. What first looks like a lapse into convention may therefore be a device for exposing the reader's appetite for closure.|What does the critic ultimately suggest?|The neatness may be deliberately unsettling|The ending is certainly accidental|The author rejects all narrative structure|May therefore be a device — возможно, это намеренный художественный приём.|What is implied about the reader?|The reader may desire tidy resolution|The reader cannot notice symmetry|The reader is indifferent to endings|Appetite for closure — стремление к завершённости и ясной развязке.
An economist warns against inferring institutional quality from prosperity alone. Wealth may improve institutions, institutions may generate wealth, and historical contingencies may influence both. A persuasive account must distinguish these pathways rather than merely restating their correlation.|What is the main methodological demand?|Separate competing causal explanations|Ignore historical circumstances|Treat correlation as sufficient proof|Нужно различить направления причинности и общие исторические факторы.|Which inference is specifically challenged?|Prosperity by itself proves institutional quality|History may affect both variables|Causation can run in more than one direction|Предостережение — не судить о качестве институтов только по благосостоянию.
The committee endorsed the principle «without prejudice to subsequent review». Its statement was celebrated as a breakthrough, though it neither fixed a timetable nor committed resources. The wording preserved agreement by postponing the questions most likely to fracture it.|What made consensus possible?|Leaving divisive implementation questions open|Settling every funding issue|Imposing a binding deadline|Согласие сохранено переносом спорных практических вопросов.|What tone best describes the passage?|Analytically sceptical|Unreservedly celebratory|Openly nostalgic|Автор указывает на ограничения громко объявленного прорыва.`,
      writing: `Как бы то ни было, решение остаётся в силе.|Be that as it may, the decision still stands.|Be that as it may — устойчивая уступка; stand — оставаться в силе.|Be that as it may, the decision stands.
Если не указано иное, все цены включают налог.|Unless otherwise stated, all prices include tax.|Сокращённое пассивное условие: unless otherwise stated.
Его молчание не следует принимать за согласие.|His silence should not be mistaken for consent.|Mistake something for something — ошибочно принимать одно за другое.|His silence should not be taken as consent.
Ни на миг я не усомнился в её честности.|Not for a moment did I doubt her honesty.|Начальное отрицательное обстоятельство требует did I doubt.
Масштаб проблемы ещё предстоит установить.|The extent of the problem remains to be established.|Remain + пассивный инфинитив выражает ещё не выполненную задачу.
Какими бы убедительными ни казались доказательства, они не окончательны.|However compelling the evidence may seem, it is not conclusive.|However + прилагательное вводит уступку; evidence — неисчисляемое.|However compelling the evidence seems, it is not conclusive.`,
      dialogue: `Оспорьте вывод, не отрицая данные.|I accept the findings, but I question the inference drawn from them.|The findings and the inference are always identical.|I accept findings but question drawn them yesterday.|Различаются наблюдения findings и сделанный из них вывод inference.
Оговорите предварительный характер согласия.|My agreement is provisional, pending a review of the details.|My agreement is forever regardless of the details.|Agreement pending was provisional yesterday tomorrow.|Provisional — предварительный; pending — до завершения рассмотрения.
Укажите на ложную дихотомию.|That framing assumes the alternatives are mutually exclusive.|That framing proves there are no alternatives at all.|Framing alternatives mutually excludes yesterday.|Mutually exclusive — взаимоисключающие; допущение может быть необоснованным.
Деликатно потребуйте независимого подтверждения.|I would be more persuaded if the account were independently corroborated.|I would persuaded if account independently corroborate.|All accounts are certainly false.|Условная конструкция смягчает требование; corroborate — подтвердить.
Вернитесь к нерешённой оговорке.|That still leaves the question of accountability unresolved.|That resolves accountability although it remains unresolved.|Accountability leave unresolved yesterday will.|Leave something unresolved — оставить вопрос нерешённым.
Разграничьте согласие с принципом и одобрение мер.|Endorsing the principle does not entail endorsing every measure.|Endorsing a principle entails endorsing anything whatsoever.|Principle endorsing measure does yesterday.|Entail — необходимо подразумевать; согласие с принципом не равно поддержке всех мер.`,
      culture: `Что означает «without prejudice» в контексте урегулирования спора?|Без отказа от правовой позиции, с оговорками по контексту|Обязательное публичное признание вины|Отмена всех прежних обязательств|Формула может защищать переговорную позицию; точный правовой эффект зависит от юрисдикции и обстоятельств.
Как работает «litotes»?|Утверждение через отрицание противоположного|Повтор начальных согласных|Прямая гипербола|Not uncommon — не редкость: пример литоты.
Что означает «a Pyrrhic victory»?|Победа ценой чрезмерных потерь|Лёгкая победа без последствий|Предварительная ничья|Пиррова победа — успех, потери от которого подрывают его ценность.
Что обозначает «the fourth estate»?|Пресса как общественный институт|Четвёртая ветвь парламента по закону|Налоговая служба|Это традиционная метафора общественной роли прессы, а не буквальная ветвь власти.
Какую функцию часто выполняет «with respect» перед возражением?|Вежливое обозначение несогласия, иногда с напряжением|Безусловное согласие|Всегда искренний комплимент|Формальная вежливость не гарантирует мягкого смысла; важны контекст и интонация.
Что означает «a poisoned chalice» применительно к должности?|Привлекательная роль со скрытыми серьёзными рисками|Безопасное повышение с гарантией успеха|Буквальный предмет сервировки|Метафора подчёркивает опасные последствия внешне желанной возможности.`
    }
  };
  const rows = text => text.trim().split('\n').map(line => line.split('|'));
  const questions = [];
  function add(level, block, type, i, data) {
    questions.push({ id: `${level}-${block}-${i}`, level, block, type, ...data });
  }
  for (const [level, d] of Object.entries(DATA)) {
    rows(d.grammar).forEach(([topic, prompt, answer, w1, w2, explanation], i) => add(level, 'grammar', 'choice', i, {
      topic, prompt, answer, options: [answer, w1, w2], explanation,
      hint: `Вспомните тему «${topic}». Прочитайте предложение целиком и определите нужную конструкцию.`
    }));
    const vocab = rows(d.vocabulary);
    vocab.forEach(([word, translation, sentence], i) => {
      add(level, 'vocabulary', 'choice', i * 2, { topic: 'Значение в контексте', prompt: `Как перевести «${word}» в этом контексте?`,
        passage: sentence.replace('___', word), answer: translation,
        options: [translation, vocab[(i + 3) % vocab.length][1], vocab[(i + 7) % vocab.length][1]],
        explanation: `${word} — ${translation}. Пример: ${sentence.replace('___', word)}`,
        hint: 'Определите роль слова в предложении: действие, качество, предмет или связка.' });
      add(level, 'vocabulary', 'input', i * 2 + 1, { topic: 'Активный словарь', prompt: `Вставьте английское слово или выражение: ${translation}.`,
        passage: sentence, answer: word, explanation: `${sentence.replace('___', word)} Значение: ${translation}.`, hint: 'Подсказка в русском значении. Нужна форма из словаря.' });
    });
    rows(d.sentences).forEach(([answer, translation], i) => add(level, 'sentences', 'order', i, {
      topic: 'Порядок слов', prompt: `Соберите предложение: ${translation}`, answer,
      explanation: `${answer} — ${translation} Обратите внимание на положение подлежащего, вспомогательного глагола и обстоятельств.`,
      hint: 'Найдите основу предложения; затем проверьте, нужна ли инверсия и где стоят обстоятельства.' }));
    rows(d.listening).forEach(([answer, translation], i) => add(level, 'listening', 'listen', i, {
      topic: 'Диктант', prompt: 'Прослушайте предложение и запишите его по-английски.', answer,
      explanation: `${answer} — ${translation}`, hint: 'Прослушайте ещё раз на замедленной скорости. Определите подлежащее и основной глагол.' }));
    rows(d.reading).forEach(([passage, p1, a1, w1, w2, e1, p2, a2, w3, w4, e2], i) => {
      [[p1, a1, w1, w2, e1], [p2, a2, w3, w4, e2]].forEach(([prompt, answer, wA, wB, explanation], j) =>
        add(level, 'reading', 'choice', i * 2 + j, { topic: j ? 'Детали и выводы' : 'Понимание текста', passage, prompt, answer,
          options: [answer, wA, wB], explanation, hint: j ? 'Опирайтесь только на текст. Отличайте утверждение, предположение и вывод.' : 'Найдите в тексте предложение, относящееся к вопросу. Перефразирование может отличаться от оригинала.' }));
    });
    rows(d.writing).forEach(([translation, answer, explanation, alternatives], i) => add(level, 'writing', 'input', i, {
      topic: 'Перевод на английский', prompt: `Переведите: ${translation}`, answer, alternatives: alternatives ? alternatives.split('~') : [],
      explanation: `${answer} ${explanation}`, hint: 'Сначала определите время и конструкцию, затем подлежащее и сказуемое. Здесь проверяется учебная формулировка; допустимы не все возможные переводы.' }));
    rows(d.dialogue).forEach(([prompt, answer, w1, w2, explanation], i) => {
      add(level, 'dialogue', 'choice', i, { topic: 'Разговорная ситуация', prompt, answer, options: [answer, w1, w2], explanation,
        hint: 'Учитывайте цель реплики, вежливость и грамматическую форму.' });
      add(level, 'speaking', 'speak', i, { topic: 'Фраза вслух', prompt: 'Прослушайте образец и повторите фразу. Можно записать её текстом.',
        answer, passage: answer, explanation: `${answer} ${explanation} Распознавание оценивает совпадение слов, а не качество акцента.`,
        hint: 'Разбейте фразу на смысловые группы. Повторите их медленно, затем соедините.' });
    });
    rows(d.culture).forEach(([prompt, answer, w1, w2, explanation], i) => add(level, 'culture', 'choice', i, {
      topic: 'Контекст и употребление', prompt, answer, options: [answer, w1, w2], explanation,
      hint: 'Смотрите на контекст: буквальное значение часто отличается от разговорного или культурного.' }));
  }
  root.EnglishContent = { BLOCKS, questions };
  if (typeof module !== 'undefined') module.exports = { BLOCKS, questions };
})(typeof globalThis !== 'undefined' ? globalThis : this);
