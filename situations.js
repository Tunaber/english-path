/* Authored, topic-specific sentence frames. Practice and transfer use disjoint rows.
   Brackets mark a grammar/lexical target, not text shown to the learner. No AI at runtime. */
(function(root){
  'use strict';
  const R={};
  const f=(sentence,rows,note='',baseForm='')=>({sentence,rows:rows.split(';').map(row=>row.split('|')),note,baseForm});
  const put=(id,...frames)=>{R[id]=frames;};
  put('A1-rule-0',
    f('I [am] {0}.','at the station;in the garden;a mechanic;ready for lunch'),
    f('The {0} [is] open.','museum;shop;cafe;window'),
    f('These {0} [are] clean.','plates;shirts;windows;rooms'),
    f('[Is] your {0} at home?','brother;uncle;father;grandmother'));
  put('A1-rule-1',
    f('There is [an] {0} on the desk.','envelope;orange;old map;empty box'),
    f('She has [a] {0}.','bicycle;small dog;new phone;blue coat'),
    f('I saw a {0}. [The] {0} was red.','car;bag;hat;ball'),
    f('Please close [the] {0} next to you.','door;window;box;gate'));
  put('A1-rule-2',
    f('My cousin [{0}] every Sunday.','swims|swim;cooks|cook;paints|paint;dances|dance','','{1}'),
    f('We [{0}] after school.','play football;read comics;watch films;make dinner'),
    f('The shop [opens] at {0}.','nine;ten;seven;eight','','open'),
    f('He [goes] to the {0} on Fridays.','market;park;pool;cinema','','go'));
  put('A1-rule-3',
    f('Our cat [does] not like {0}.','rain;noise;milk;water'),
    f('They [do] not work on {0}.','Sundays;Mondays;Tuesdays;Saturdays'),
    f('My aunt does not [eat] {0}.','cheese;meat;rice;eggs'),
    f('I do [not] need a {0}.','ticket;taxi;coat;map'));
  put('A1-rule-4',
    f('[Does] your {0} speak English?','friend;mother;neighbour;teacher'),
    f('Where [do] your {0} live?','parents;friends;cousins;grandparents'),
    f('What does he [do] on {0}?','Sundays;Fridays;Mondays;Tuesdays'),
    f('[Do] you want some {0}?','tea;juice;bread;coffee'));
  put('A1-rule-5',
    f('The spoon is [in] the {0}, not outside it.','cup;drawer;box;bag'),
    f('The {0} is [on] the table, touching its top.','phone;book;plate;glass'),
    f('The ball is [under] the {0}, below it.','chair;sofa;bed;desk'),
    f('The {0} are [in] the cupboard.','cups;plates;bowls;glasses'));
  put('A1-rule-6',
    f('{0} is my aunt. [She] is a doctor.','Helen;Lucy;Mary;Jane'),
    f('{0} is my uncle. [He] is a driver.','Peter;David;Sam;Paul'),
    f('The {0} are new. [They] are expensive.','chairs;bikes;computers;phones'),
    f('My {0} is small. [It] is blue.','bag;car;room;cup'));
  put('A1-rule-7',
    f('One {0}, three [{1}].','bus|buses;watch|watches;glass|glasses;box|boxes'),
    f('One {0}, two [{1}].','woman|women;man|men;child|children;foot|feet'),
    f('There are five [{0}] in the picture.','birds;cats;dogs;trees'),
    f('One {0}, four [{1}].','city|cities;baby|babies;story|stories;family|families'));
  put('A1-rule-8',
    f('My friend [can] {0}, but I cannot.','swim;skate;draw;sing'),
    f('Can your sister [play] the {0}?','piano;guitar;violin;drums'),
    f('I cannot [open] this {0}.','jar;window;door;box'),
    f('[Can] you bring me a {0}, please?','chair;towel;spoon;blanket'));
  put('A1-rule-9',
    f('There [is] a {0} near the station.','bakery;hotel;bank;school'),
    f('There [are] three {0} in the garden.','trees;birds;cats;benches'),
    f('[Is] there any {0} in the cup?','tea;coffee;milk;juice'),
    f('There [are] no {0} in this room.','chairs;windows;plants;lamps'));
  put('A2-rule-0',
    f('Last night, she [{0}] the door.','opened;closed;painted;locked'),
    f('Did you [buy] a {0} yesterday?','newspaper;postcard;coat;ticket'),
    f('We did [not] visit the {0} last week.','castle;museum;island;market'),
    f('He [went] to {0} in June.','Italy;France;Greece;Canada'));
  put('A2-rule-1',
    f('Please be quiet. The baby is [{0}].','sleeping;resting;eating;listening'),
    f('They [are] repairing the {0} at the moment.','roof;road;bridge;fence'),
    f('I [am] looking for my {0} now.','umbrella;wallet;passport;camera'),
    f('Is she [wearing] a {0} today?','jacket;scarf;hat;uniform'));
  put('A2-rule-2',
    f('We are [going] to {0} next weekend.','visit our cousins;paint the kitchen;rent a boat;plant some flowers'),
    f('Look at the {0}! It is going to [{1}].','dark sky|rain;unstable shelf|fall;dry plant|die;cracked balloon|burst'),
    f('He [is] going to study {0} next year.','medicine;history;engineering;art'),
    f('[Are] you going to book a {0}?','hotel room;taxi;train ticket;table'));
  put('A2-rule-3',
    f('This {0} is [cheaper] than the other one.','jacket;camera;sofa;lamp'),
    f('The train is [faster] than the {0}.','bus;tram;bicycle;ferry'),
    f('This {0} is more [comfortable] than mine.','chair;bed;sofa;armchair'),
    f('Her new {0} is [better] than the old one.','phone;computer;camera;bicycle'));
  put('A2-rule-4',
    f('This is the [oldest] {0} in our town.','house;bridge;church;school'),
    f('Of all the {0}, this one is the [most] expensive.','rooms;coats;cameras;watches'),
    f('That was the [worst] {0} of the year.','storm;journey;meal;day'),
    f('She is the [youngest] person in the {0}.','team;class;group;club'));
  put('A2-rule-5',
    f('How [many] {0} do we need?','tomatoes;chairs;batteries;plates'),
    f('There is not [much] {0} left.','sugar;rice;coffee;space'),
    f('We have a [few] {0}, but not many.','biscuits;questions;coins;apples'),
    f('Add a [little] {0}; only a small amount.','salt;milk;oil;water'));
  put('A2-rule-6',
    f('You must [not] {0}. It is forbidden.','park here;smoke inside;feed the animals;enter this room'),
    f('You do not [have] to bring {0}; it is optional.','a notebook;lunch;a towel;a pen'),
    f('She [has] to {0} before work.','take the children to school;catch an early bus;walk the dog;collect her uniform'),
    f('[Must] we wear {0} in this area?','helmets;gloves;boots;uniforms'));
  put('A2-rule-7',
    f('She [has] already {0} the report.','finished;read;checked;sent'),
    f('Have you ever [seen] a {0}?','whale;volcano;camel;waterfall'),
    f('We have not [received] the {0} yet.','parcel;invoice;letter;invitation'),
    f('I have [broken] my {0}, so I cannot use it.','phone;camera;watch;computer'));
  put('A2-rule-8',
    f('The lesson starts [at] {0}.','half past eight;noon;ten o’clock;midnight'),
    f('The match is [on] {0}.','Saturday;Tuesday;Wednesday;Thursday'),
    f('They moved here [in] {0}.','January;March;September;November'),
    f('We often travel [in] {0}.','summer;winter;spring;autumn'));
  put('A2-rule-9',
    f('I [was] {0} when the lights went out.','cooking;studying;reading;washing up'),
    f('They [were] crossing the {0} when it started to rain.','bridge;road;park;square'),
    f('At seven yesterday, she was [waiting] at the {0}.','station;airport;bus stop;entrance'),
    f('Were you [sleeping] when the {0} rang?','phone;doorbell;alarm;school bell'));
  put('B1-rule-0',
    f('If you [save] enough money, you will {0}.','buy a bike;visit Japan;rent a flat;take the course'),
    f('We [will] {0} if the weather improves.','go hiking;have a picnic;play tennis;visit the coast'),
    f('If the {0} is late, I [will] call you.','train;bus;ferry;flight'),
    f('She will miss the {0} if she [does] not hurry.','meeting;concert;lesson;film'));
  put('B1-rule-1',
    f('If I [had] a {0}, I would travel more.','car;motorbike;larger budget;free month'),
    f('If she [knew] his {0}, she would contact him.','address;phone number;email address;office number'),
    f('We [would] {0} if we lived near the sea.','swim every day;learn to sail;buy a boat;walk on the beach'),
    f('If I [were] you, I would {0}.','ask for help;check the price;take a break;leave earlier'));
  put('B1-rule-2',
    f('The {0} was [built] in 1980.','bridge;school;theatre;hospital'),
    f('The {0} are [cleaned] every morning.','windows;floors;classrooms;tables'),
    f('The parcel [was] delivered to the {0}.','office;hotel;reception;warehouse'),
    f('These {0} are [made] by hand.','baskets;toys;candles;shoes'));
  put('B1-rule-3',
    f('Yesterday, {0} said, "I am tired." Report this: {0} said she [was] tired.','Helen;Lucy;Mary;Jane'),
    f('He asked where the {0} [was].','station;library;entrance;reception'),
    f('She said, "I cannot {0}." She said she [could] not {0}.','swim;drive;come;wait'),
    f('They asked if I [had] a {0}.','ticket;passport;reservation;receipt'));
  put('B1-rule-4',
    f('He enjoys [{0}] in his free time.','cycling;painting;swimming;gardening'),
    f('We finished [cleaning] the {0}.','kitchen;garage;classroom;hall'),
    f('She is interested [in] learning {0}.','Italian;French;Japanese;German'),
    f('Avoid [using] your {0} during the exam.','phone;dictionary;notes;calculator'));
  put('B1-rule-5',
    f('They decided [to] {0}.','rent a car;stay another night;change their plans;start a club'),
    f('I went to the {0} [to] buy a gift.','market;shop;bookshop;shopping centre'),
    f('She hopes [to] become a {0}.','doctor;teacher;pilot;scientist'),
    f('You should [check] the {0} first.','address;price;date;weather'));
  put('B1-rule-6',
    f('The person [who] {0} is my neighbour.','fixed the fence;found the wallet;called the police;won the race'),
    f('This is the {0} [that] I bought yesterday.','camera;coat;book;watch'),
    f('The {0} [which] arrived this morning is damaged.','parcel;table;lamp;computer'),
    f('The woman [whose] {0} was stolen called the police.','car;bag;phone;bicycle'));
  put('B1-rule-7',
    f('She has [been] studying {0} since January.','French;medicine;history;engineering'),
    f('We have been [waiting] for the {0} for twenty minutes.','bus;doctor;guide;manager'),
    f('He [has] been repairing the {0} all morning.','car;roof;fence;bicycle'),
    f('How long have you [been] working at the {0}?','museum;hospital;library;airport'));
  put('B1-rule-8',
    f('I used [to] {0}, but I do not anymore.','live in a village;work nights;play chess;cycle to work'),
    f('She is used [to] working {0}.','at night;outside;under pressure;with children'),
    f('Did you [use] to {0} as a child?','collect stamps;read comics;play tennis;ride a pony'),
    f('We are used to [sharing] a {0}.','kitchen;car;desk;room'));
  put('B1-rule-9',
    f('The {0} are off and nobody answers. They [might] be out; I am not sure.','lights;phones;computers;lamps'),
    f('She has the only key and the {0} is locked. She [cannot] be inside.','office;garage;shop;classroom'),
    f('He has been awake for twenty hours. He [must] be {0}.','tired;exhausted;sleepy;ready for bed'),
    f('I am not certain, but the {0} [might] arrive tomorrow.','parcel;letter;shipment;replacement'));
  put('B2-rule-0',
    f('If we [had] booked earlier, we would have {0}.','saved money;found a room;got better seats;avoided the queue'),
    f('She would [have] passed if she had {0}.','revised more;attended the lessons;read the instructions;checked her answers'),
    f('If I had [seen] the {0}, I would have warned you.','sign;message;crack;forecast'),
    f('They would not have {0} if the guide [had] stayed.','got lost;taken the wrong path;missed the entrance;crossed the river'));
  put('B2-rule-1',
    f('If I had accepted the offer, I [would] be {0} now.','working abroad;living in Berlin;earning more;managing the team'),
    f('If she had saved more, she would [have] a {0} now.','car;flat;larger budget;motorbike'),
    f('If I [were] more organised, I would not have forgotten the {0} yesterday.','meeting;appointment;ticket;deadline'),
    f('If he had studied medicine, he [would] be a {0} now.','doctor;surgeon;medical researcher;hospital specialist'));
  put('B2-rule-2',
    f('By the time we reached the {0}, it [had] closed.','museum;shop;bank;library'),
    f('She realised she had [left] her {0} at home.','passport;wallet;phone;umbrella'),
    f('They [had] already eaten when the {0} arrived.','guests;children;visitors;neighbours'),
    f('Before I moved to {0}, I had never [lived] abroad.','Oslo;Lisbon;Dublin;Prague'));
  put('B2-rule-3',
    f('By Friday, we will [have] completed the {0}.','survey;repairs;training;report'),
    f('She will have [left] before the {0} starts.','meeting;concert;lecture;match'),
    f('By next month, they [will] have built the {0}.','bridge;extension;fence;playground'),
    f('Will you [have] finished the {0} by noon?','painting;cleaning;packing;translation'));
  put('B2-rule-4',
    f('You should [have] read the {0} before signing.','contract;agreement;conditions;small print'),
    f('I should not have [spent] so much on the {0}.','trip;party;car;wedding'),
    f('We [should] have checked the {0}; now we are lost.','map;route;address;directions'),
    f('She should have [brought] her {0}; it is freezing.','coat;scarf;gloves;hat'));
  put('B2-rule-5',
    f('I wish I [knew] more about {0}.','astronomy;gardening;history;photography'),
    f('She wishes she [had] taken the {0} yesterday.','train;earlier bus;umbrella;offer'),
    f('I wish our {0} [were] quieter.','neighbours;roads;offices;classrooms'),
    f('We wish we had [booked] a {0}.','larger room;direct flight;longer holiday;different hotel'));
  put('B2-rule-6',
    f('I had my {0} [repaired] by a specialist.','watch;camera;laptop;bicycle'),
    f('She is having her {0} [painted] this week.','kitchen;bedroom;fence;garage'),
    f('We will [have] the {0} cleaned professionally.','carpets;curtains;windows;sofas'),
    f('He had his {0} [checked] at the clinic.','eyes;hearing;blood pressure;heart'));
  put('B2-rule-7',
    f('[Despite] the {0}, the event went ahead.','rain;delay;noise;wind'),
    f('[Although] the {0} was expensive, we bought it.','equipment;furniture;software;ticket'),
    f('Despite [being] {0}, she finished the race.','exhausted;injured;unwell;inexperienced'),
    f('Although they [had] little {0}, they managed well.','money;time;experience;support'));
  put('B2-rule-8',
    f('Could you tell me where the {0} [is]?','ticket office;nearest bank;bus stop;entrance'),
    f('Do you know what time the {0} [starts]?','concert;lesson;meeting;match'),
    f('I wonder [if] the {0} is open today.','museum;library;shop;cafe'),
    f('Could you explain why the {0} [was] cancelled?','flight;trip;event;lecture'));
  put('B2-rule-9',
    f('He is used [to] driving on the {0}.','left;right;motorway;coast road'),
    f('It took months to get used to [living] in {0}.','London;Tokyo;Madrid;Toronto'),
    f('We are used to [working] with {0}.','strict deadlines;small budgets;new colleagues;different teams'),
    f('She is not used to [sharing] her {0}.','office;flat;desk;car'));
  put('C1-rule-0',
    f('Rarely [have] we faced such {0}.','opposition;uncertainty;criticism;pressure'),
    f('Never [had] she seen such a {0} before that day.','storm;crowd;view;performance'),
    f('Seldom [does] this {0} attract much attention.','issue;topic;proposal;report'),
    f('Under no circumstances [should] you disclose the {0}.','password;address;names;details'));
  put('C1-rule-1',
    f('It was the {0} [that] caused the delay, not the weather.','inspection;breakdown;missing document;road closure'),
    f('It was {0} [who] found the error.','Helen;David;Lucy;Peter'),
    f('It was [in] {0} that the agreement was signed.','Vienna;Brussels;Geneva;Stockholm'),
    f('It [was] only after the {0} that she spoke.','meeting;vote;ceremony;announcement'));
  put('C1-rule-2',
    f('The board demanded that the {0} [be] available immediately.','report;contract;evidence;funding'),
    f('I recommend that he [take] the {0} seriously.','warning;complaint;proposal;advice'),
    f('They insisted that she [not] attend the {0}.','hearing;meeting;interview;ceremony'),
    f('It is essential that every {0} [have] a valid permit.','visitor;driver;contractor;applicant'));
  put('C1-rule-3',
    f('Having [read] the {0}, she requested changes.','draft;proposal;contract;report'),
    f('Not [having] received a {0}, we sent a reminder.','reply;confirmation;decision;response'),
    f('Having [completed] the {0}, they left the building.','inspection;survey;interview;assessment'),
    f('Having [been] warned about the {0}, I took precautions.','storm;flood;traffic;heat'));
  put('C1-rule-4',
    f('[Should] you require a {0}, please contact reception.','receipt;replacement;map;taxi'),
    f('Should any {0} [arise], inform the coordinator.','problems;difficulties;questions;concerns'),
    f('Should she [choose] to {0}, we will support her.','appeal;resign;apply;return'),
    f('[Should] the {0} fail, use the alternative route.','system;connection;equipment;main entrance'));
  put('C1-rule-5',
    f('He was to [have] chaired the {0}, but became ill.','meeting;debate;panel;session'),
    f('The {0} [was] to have opened in May, but construction stopped.','gallery;theatre;school;centre'),
    f('They were to have [signed] the {0}, but negotiations collapsed.','contract;agreement;treaty;memorandum'),
    f('We [were] to have visited {0}, but our flight was cancelled.','Athens;Rome;Warsaw;Helsinki'));
  put('C1-rule-6',
    f('Expensive [as] the {0} was, we needed it.','equipment;repair;software;consultation'),
    f('Tired as she [was], she continued {0}.','working;walking;reading;practising'),
    f('Difficult [as] the {0} seemed, it was not impossible.','task;climb;translation;decision'),
    f('Young [as] he is, he has considerable {0}.','experience;patience;influence;judgement'));
  put('C1-rule-7',
    f('I watched him [cross] the {0} from one side to the other.','road;bridge;square;field'),
    f('When I looked in, I saw her [painting] the {0}; she had not finished.','wall;ceiling;door;fence'),
    f('We heard the {0} [fall] and hit the floor.','glass;plate;cup;book'),
    f('I heard him [singing] in the {0} as I walked past.','kitchen;garden;hall;bathroom'));
  put('C1-rule-8',
    f('[What] the {0} needs is more time.','team;committee;researcher;department'),
    f('What surprised me [was] the lack of {0}.','evidence;interest;preparation;funding'),
    f('I cannot explain [what] caused the {0}.','delay;failure;noise;disagreement'),
    f('What they [want] is a fair {0}.','hearing;decision;agreement;assessment'));
  put('C1-rule-9',
    f('Only after the {0} [did] we discover the error.','meeting;inspection;launch;interview'),
    f('Only when the {0} arrived [could] we proceed.','permit;funding;equipment;replacement'),
    f('Only then [did] she understand the {0}.','risk;cost;problem;implication'),
    f('Only after he had checked the {0} [was] he satisfied.','figures;documents;results;details'));
  put('C2-rule-0',
    f('Such [was] the {0} that work stopped entirely.','confusion;noise;heat;uncertainty'),
    f('Such [were] the {0} that the project was abandoned.','costs;delays;risks;difficulties'),
    f('Such was the {0} [that] nobody objected.','enthusiasm;relief;consensus;excitement'),
    f('Such was the demand that tickets [sold] out within {0}.','minutes;an hour;a day;seconds'));
  put('C2-rule-1',
    f('Try [as] she might, she could not {0}.','find the key;reach an agreement;stay awake;solve the puzzle'),
    f('Search as they [might], no {0} could be found.','trace;evidence;explanation;record'),
    f('Argue [as] he might, the {0} remained unchanged.','decision;policy;verdict;position'),
    f('Struggle as we [might], we could not {0}.','open the door;lift the beam;move the cabinet;reach the shore'));
  put('C2-rule-2',
    f('The {0} is believed to have [been] destroyed in the fire.','manuscript;painting;archive;portrait'),
    f('The {0} is thought [to] have been removed illegally.','statue;document;artefact;collection'),
    f('She is said to [have] written the {0} anonymously.','article;letter;review;poem'),
    f('The {0} is reported to have been [damaged] during transport.','vase;instrument;sculpture;machine'));
  put('C2-rule-3',
    f('Had it [not] been for the {0}, we would have succeeded.','storm;delay;power cut;shortage'),
    f('[Were] it not for her {0}, the scheme would fail.','support;expertise;patience;funding'),
    f('Had it not been [for] the {0}, they would have continued.','warning;interruption;injury;flood'),
    f('Had it not been for his {0}, I [would] have given up.','advice;encouragement;help;example'));
  put('C2-rule-4',
    f('At no time [did] we authorise the {0}.','payment;transfer;publication;disclosure'),
    f('Not for a moment [was] she convinced by the {0}.','argument;explanation;excuse;proposal'),
    f('On no account [should] the {0} be released.','document;data;recording;report'),
    f('At no stage [were] the {0} consulted.','residents;workers;teachers;applicants'));
  put('C2-rule-5',
    f('The panel recommended that the {0} [be] reconsidered.','case;application;proposal;decision'),
    f('They insisted that no {0} [be] disclosed.','names;figures;addresses;details'),
    f('It is imperative that the {0} be [preserved].','evidence;archive;manuscript;record'),
    f('We request that the {0} [not] be published yet.','report;statement;letter;finding'));
  put('C2-rule-6',
    f('The evidence [on] which the {0} rests is incomplete.','claim;argument;theory;conclusion'),
    f('The extent [to] which the {0} succeeded remains unclear.','policy;intervention;campaign;reform'),
    f('The circumstances [under] which the {0} was signed are disputed.','contract;agreement;treaty;declaration'),
    f('The principles [by] which the {0} is governed are explicit.','organisation;committee;association;foundation'));
  put('C2-rule-7',
    f('Unless otherwise [stated], the {0} includes tax.','price;fee;charge;rate'),
    f('Keep the {0} sealed unless [instructed] otherwise.','container;package;envelope;sample'),
    f('Unless [otherwise] specified, all {0} are confidential.','responses;records;documents;submissions'),
    f('Unless otherwise [agreed], payment is due within {0}.','a week;ten days;a month;three days'));
  put('C2-rule-8',
    f('[However] persuasive the {0} may seem, it requires evidence.','argument;account;explanation;claim'),
    f('However [carefully] you plan the {0}, delays may occur.','journey;project;conference;move'),
    f('However {0} the task [may] be, we must complete it.','difficult;tedious;complex;demanding'),
    f('[However] much they {0}, the decision will stand.','protest;complain;object;argue'));
  put('C2-rule-9',
    f('I would like to [have] attended the {0}, but I was abroad.','hearing;conference;concert;ceremony'),
    f('She would [have] liked to stay for the {0}, but had to leave.','discussion;reception;debate;performance'),
    f('We would like to have [seen] the {0} before it closed.','exhibition;collection;archive;display'),
    f('He would have liked [to] {0}, but the opportunity never arose.','study abroad;meet the author;visit the island;join the expedition'));

  const node=typeof module!=='undefined'&&module.exports;
  Object.assign(R,node?require('./situations-vocabulary.js'):root.EnglishLexicalSituations,
    node?require('./situations-skills.js'):root.EnglishSkillSituations,
    node?require('./situations-reading.js'):root.EnglishReadingSituations);
  const more=node?require('./situations-more.js'):root.EnglishMoreSituations;
  function expand(frames){
    const out=[];
    for(let row=0;row<Math.max(...frames.map(f=>f.rows.length));row++)for(const frame of frames){
      const values=frame.rows[row];
      if(!values)throw new Error('Missing authored row');
      const marked=frame.sentence.replace(/\{(\d+)\}/g,(_,n)=>values[Number(n)]);
      const substitute=text=>text.replace(/\{(\d+)\}/g,(_,n)=>values[Number(n)]);
      if(frame.reading){
        const options=frame.choices.map(substitute);
        out.push({sentence:marked,passage:marked,prompt:substitute(frame.prompt),answer:options[0],options,note:substitute(frame.note),reading:true});
        continue;
      }
      const target=marked.match(/\[([^\]]+)\]/);
      if(!target)throw new Error('Missing target: '+marked);
      out.push({sentence:marked.replace(/\[([^\]]+)\]/g,'$1'),passage:marked.replace(/\[([^\]]+)\]/g,'___'),answer:target[1],note:frame.note,dialogue:!!frame.dialogue,
        ...(frame.baseForm?{baseForm:substitute(frame.baseForm)}:{})});
    }
    return out;
  }
  function get(id){if(!R[id])throw new Error('Missing situations: '+id);return expand(more.extend(id,R[id]));}
  const api={get};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EnglishSituations=api;
})(typeof globalThis!=='undefined'?globalThis:this);
