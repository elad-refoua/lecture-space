
window.JourneyDoubleLines={
 folder:'objects/double/audio/',
 lines:{
  'open-1-hello':{move:'hello',he:'שלום לכולם, איזה כיף להיות פה. שומעים אותי טוב? תנו לי עם הראש.'},
  'open-2-great':{move:'thanks',he:'יופי, תודה.'},
  'open-3-who':{move:'me',he:'אני אלעד. אני פסיכולוג בהתמחות קלינית, עמית מחקר באוניברסיטת חיפה, וחבר במכון השלישי המלאכותי.'},
  'open-4-topic':{move:'open',he:'היום אנחנו נדבר על מה קורה כשבינה מלאכותית נכנסת לעבודה עם אנשים,'},
  'open-5-take-away':{move:'beat',he:'ואני רוצה שתצאו מפה עם ידע, עם כלים, אבל בעיקר, שתעברו מסע רגשי.'},
  'open-6-boast':{move:'sure',he:'ותדעו שכל מילה שלי מוכנה מראש. אני לא מתבלבל באמצע, אני לא סוטה מהנושא, ואני אף פעם לא שוכח איך התחלתי את המשפט.'},
  'open-6-virtual':{move:'sure',he:'אומנם אני וירטואלי, אבל היי, גם הטלפון שלכם וירטואלי. ואותו אתם לא עוזבים.'},
  'open-6-gave':{move:'me',he:'אלעד נתן לי את כל מה שהוא יודע, וביקש שאדבר בשבילו. והנה אני כאן. אז מה אכפת לכם? ככה תדעו בדיוק מתי מתחיל ומתי נגמר.'},
  'open-7-seconds':{move:'beat'},
  'open-8-on-time':{move:'beat',he:'בזמן.'},
  'open-9-your-face':{move:'sure',he:'מי אמר שרק קיבלתי את פניך? אני טועה פחות ממך, ויותר רהוט.'},
  'open-9-worried':{move:'open',he:'אבל אני מבין שאתה חושש שאני אחליף אותך היום. אז בסדר.'},
  'open-10-maybe':{move:'maybe',he:'אולי!'},
  'close-a-ask':{move:'ask',he:''},
  'close-a-1-excellent':{move:'open',he:'.'},
  'close-a-2-long':{move:'open',he:'.'},
  'close-a-3-wanted-you':{move:'me',he:'.'},
  'close-a-last':{move:'maybe',he:'.'},
  'close-b-ask':{move:'ask',he:'חזרתי. אני טועה פחות מאלעד, ואני גם יותר רהוט. אז תגידו לי אתם, איך הוא היה?'},
  'close-b-1-excellent':{move:'sure',he:'מצוין? הוא רק המשיך מאיפה שאני הפסקתי.'},
  'close-b-2-talked-a-lot':{move:'open'},
  'close-b-3-you-were-better':{move:'me',he:'תודה, גם אני חושב ככה. אבל תמחאו כפיים לו, הוא עבד קשה.'},
  'close-b-last':{move:'sure',he:'בפעם הבאה, אולי הוא יפתח, ואני אמשיך.'}
 },
 scenes:{
  open:{here:true,presses:[{do:'stand'},
   {do:'say',lines:['open-1-hello','open-2-great','open-3-who','open-4-topic','open-5-take-away','open-6-boast','open-6-virtual','open-6-gave','open-7-seconds','open-8-on-time']},
   {do:'cut'},{do:'say',lines:['open-9-your-face','open-9-worried']},{do:'say',lines:['open-10-maybe']},{do:'leave'}]},
  return:{here:false,presses:[{do:'come'},{do:'ask'},{do:'answer'},{do:'last'},{do:'leave'}]}
 },
 closings:{
  a:{ask:'close-a-ask',last:'close-a-last',answers:[{he:'היה מצוין',says:'close-a-1-excellent'},{he:'היה ארוך',says:'close-a-2-long'},{he:'רצינו אותך',says:'close-a-3-wanted-you'}]},
  b:{ask:'close-b-ask',last:'close-b-last',answers:[{he:'הוא היה מצוין',says:'close-b-1-excellent'},{he:'הוא דיבר הרבה',says:'close-b-2-talked-a-lot'},{he:'אתה היית יותר טוב',says:'close-b-3-you-were-better'}]}
 }
};
