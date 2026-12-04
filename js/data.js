/* Sample catalogue. Replace with real data (or load it from an API) later. */
window.Tabarmand=window.Tabarmand||{};
(function(){
  'use strict';
  /* products sold in the store */
  var PRODUCTS=[
    {id:'mazafati',name:'مضافتی بم',cat:'dates',origin:'بم و جیرفت، کرمان',size:'۱ کیلوگرم',price:590000,stock:24,tag:'نرم',
     desc:'تیره و پرآب با شیرینی بالا. مناسب خوردن مستقیم؛ در یخچال نگه دارید.',
     art:{type:'dates',tile:'#E4C98F',d:'#3A1A0E'}},
    {id:'shahani',name:'شاهانی',cat:'dates',origin:'فارس و بوشهر',size:'۱ کیلوگرم',price:640000,stock:6,tag:'نرم',
     desc:'بسیار نرم و شیرین، نزدیک به مضافتی. حتماً در یخچال نگه دارید.',
     art:{type:'dates',tile:'#E9D9B8',d:'#1E0F08'}},
    {id:'kabkab',name:'کبکاب',cat:'dates',origin:'بوشهر',size:'۱ کیلوگرم',price:520000,stock:18,tag:'نرم',
     desc:'قهوه‌ای تیره، گوشتی و شیرین. همراه چای و آجیل.',
     art:{type:'dates',tile:'#EAD9B5',d:'#5A2A12'}},
    {id:'piarom',name:'پیارم',cat:'dates',origin:'میناب، هرمزگان',size:'۱ کیلوگرم',price:690000,stock:12,tag:'نیمه‌نرم',
     desc:'باریک و بلند، با طعم شکلاتی و ماندگاری بالا. مناسب سفر و کیف دستی.',
     art:{type:'dates',tile:'#C6CFA0',d:'#2B150B',thin:true}},
    {id:'rabbi',name:'ربی',cat:'dates',origin:'سیستان و بلوچستان',size:'۱ کیلوگرم',price:480000,stock:4,tag:'نیمه‌نرم',
     desc:'کهربایی با ته‌مزه‌ای آجیلی. مناسب میان‌وعده و دسر.',
     art:{type:'dates',tile:'#3A2416',d:'#A8651F'}},
    {id:'deiri',name:'دیری',cat:'dates',origin:'بوشهر و خوزستان',size:'۱ کیلوگرم',price:450000,stock:15,tag:'نیمه‌نرم',
     desc:'قهوه‌ای مایل به قرمز، با بافت جویدنی و شیرینی متعادل.',
     art:{type:'dates',tile:'#DCC8A0',d:'#7A3A17'}},
    {id:'khasui',name:'خاصویی',cat:'dates',origin:'کرمان و هرمزگان',size:'۱ کیلوگرم',price:460000,stock:9,tag:'نیمه‌نرم',
     desc:'شیرینی متعادل با کمی ترشی. مناسب میان‌وعده و آشپزی.',
     art:{type:'dates',tile:'#E2D6B8',d:'#8A3E22'}},
    {id:'zahedi',name:'زاهدی',cat:'dates',origin:'خوزستان',size:'۱ کیلوگرم',price:430000,stock:40,tag:'نیمه‌خشک',
     desc:'طلایی با بافت سفت و جویدنی. برای دسر، شیرینی و صبحانه.',
     art:{type:'dates',tile:'#4A2A14',d:'#D99B2C'}},
    {id:'sayer',name:'سایر',cat:'dates',origin:'خوزستان',size:'۱ کیلوگرم',price:380000,stock:30,tag:'نیمه‌خشک',
     desc:'متعادل و ماندگار. مناسب مصرف روزانه و تهیه‌ی شیره.',
     art:{type:'dates',tile:'#E4C98F',d:'#4A2410'}},
    {id:'kalute',name:'کلوته',cat:'dates',origin:'خوزستان و بوشهر',size:'۱ کیلوگرم',price:400000,stock:22,tag:'نیمه‌خشک',
     desc:'طلایی-قهوه‌ای و سفت. مناسب شیرینی‌پزی و آشپزی.',
     art:{type:'dates',tile:'#3E2A1A',d:'#B9822F'}},
    {id:'stuffed',name:'مضافتی مغزدار',cat:'prod',origin:'بم، کرمان',size:'۴۰۰ گرم',price:420000,stock:16,tag:'گردو',
     desc:'خرمای مضافتی با مغز گردو. یک پذیرایی ساده و کامل.',
     art:{type:'stuffed',tile:'#7A4A24',d:'#3A1A0E'}},
    {id:'syrup',name:'شیره‌ی خرما',cat:'prod',origin:'خوزستان',size:'۷۰۰ گرم',price:310000,stock:20,tag:'شیره',
     desc:'شیره‌ی غلیظ خرما برای صبحانه، ارده و شیرینی.',
     art:{type:'jar',tile:'#3E5A3A'}},
    {id:'giftbox',name:'جعبه‌ی تبار',cat:'gift',origin:'ترکیبی',size:'۱ کیلوگرم',price:780000,stock:8,tag:'۴ نوع',
     desc:'چهار نوع خرما در یک جعبه‌ی مقوایی محکم؛ مناسب هدیه‌ی خانوادگی.',
     art:{type:'box',tile:'#E4C98F',d:'#3F5E3A'}},
    {id:'woodbox',name:'جعبه‌ی چوبی مجلسی',cat:'gift',origin:'ترکیبی',size:'۱٫۵ کیلوگرم',price:1150000,stock:3,tag:'چوبی',
     desc:'زاهدی و کبکاب در جعبه‌ی چوبی با روبان. برای مهمانی و پیشکش.',
     art:{type:'box',tile:'#3A2416',d:'#7A4A24'}}
  ];

  /* date types shown in the guide and used by the similarity engine */
  var MONTHS=['مرداد','شهریور','مهر','آبان','آذر'];
  var TEX={soft:'نرم',mid:'نیمه‌نرم',semi:'نیمه‌خشک'};
  var TYPES=[
    {id:'mazafati',n:'مضافتی',en:'Mazafati',tex:'soft',region:'بم و جیرفت، کرمان',look:'قهوه‌ای تیره تا سیاه، براق',taste:'نرم و آبدار، با شیرینی بالا.',store:'یخچال؛ برای مدت طولانی فریزر',use:'خوردن مستقیم و میان‌وعده',soft:5,sweet:5,dark:5,shelf:2,size:3,from:2,to:4,d:'#2B150B',tile:'#E4C98F'},
    {id:'shahani',n:'شاهانی',en:'Shahani',tex:'soft',region:'فارس و سواحل بوشهر',look:'تیره تا سیاه، براق',taste:'بسیار نرم و شیرین، نزدیک به مضافتی.',store:'حتماً یخچال؛ ماندگاری کم',use:'خوردن مستقیم و همراه چای',soft:5,sweet:5,dark:5,shelf:1,size:2,from:3,to:5,d:'#1E0F08',tile:'#E9D9B8'},
    {id:'kabkab',n:'کبکاب',en:'Kabkab',tex:'soft',region:'بوشهر، فارس و خوزستان',look:'قهوه‌ای تیره، کشیده با پوست چروکیده',taste:'گوشتی و شیرین، با بافت نرم.',store:'جای خنک و ظرف دربسته؛ یخچال برای ماندگاری بیشتر',use:'همراه آجیل و چای',soft:4,sweet:4,dark:4,shelf:2,size:3,from:3,to:5,d:'#5A2A12',tile:'#EAD9B5'},
    {id:'piarom',n:'پیارم',en:'Piarom',tex:'mid',region:'هرمزگان، حاجی‌آباد و میناب',look:'قهوه‌ای تیره، باریک و بلند',taste:'طعم شکلاتی و کاراملی با بافت نیمه‌نرم.',store:'ظرف دربسته؛ یخچال برای نگهداری طولانی',use:'سفر، دسر و میان‌وعده',soft:3,sweet:4,dark:5,shelf:4,size:4,from:3,to:6,d:'#3A1A0E',tile:'#C6CFA0',thin:true},
    {id:'rabbi',n:'ربی',en:'Rabbi',tex:'mid',region:'سیستان و بلوچستان',look:'کهربایی تا قهوه‌ای، استوانه‌ای',taste:'شیرینی متعادل با ته‌مزه‌ای آجیلی.',store:'دمای اتاق، ظرف دربسته',use:'میان‌وعده و دسر',soft:3,sweet:3,dark:3,shelf:3,size:3,from:4,to:6,d:'#A8651F',tile:'#3A2416'},
    {id:'deiri',n:'دیری',en:'Deiri',tex:'mid',region:'بوشهر، خوزستان و جنوب کشور',look:'قهوه‌ای مایل به قرمز، کشیده',taste:'شیرینی متعادل با بافت جویدنی.',store:'جای خنک و ظرف دربسته',use:'خوردن مستقیم و همراه آجیل',soft:3,sweet:3,dark:4,shelf:3,size:4,from:3,to:5,d:'#7A3A17',tile:'#DCC8A0'},
    {id:'khasui',n:'خاصویی',en:'Khasui',tex:'mid',region:'کرمان و هرمزگان',look:'قهوه‌ای مایل به قرمز',taste:'شیرینی متعادل با کمی ترشی.',store:'جای خنک و ظرف دربسته',use:'میان‌وعده و آشپزی',soft:2,sweet:3,dark:3,shelf:4,size:3,from:3,to:5,d:'#8A3E22',tile:'#E2D6B8'},
    {id:'zahedi',n:'زاهدی',en:'Zahedi',tex:'semi',region:'فارس، بوشهر و خوزستان',look:'طلایی، گرد تا بیضی',taste:'سفت و جویدنی، با شیرینی خوب.',store:'دمای اتاق، ظرف دربسته',use:'شیرینی‌پزی، کیک و دسر',soft:2,sweet:4,dark:1,shelf:5,size:2,from:3,to:5,d:'#D99B2C',tile:'#4A2A14'},
    {id:'sayer',n:'سایر',en:'Sayer',tex:'semi',region:'خوزستان، اطراف اهواز و آبادان',look:'قهوه‌ای تیره، کشیده با پوست چروکیده',taste:'متعادل، با ته‌مزه‌ی کاراملی.',store:'بدون یخچال؛ ماه‌ها در ظرف دربسته',use:'مصرف روزانه، شیره و شیرینی',soft:2,sweet:3,dark:4,shelf:5,size:3,from:4,to:6,d:'#4A2410',tile:'#E4C98F'},
    {id:'kalute',n:'کلوته',en:'Kalute',tex:'semi',region:'خوزستان و بوشهر',look:'طلایی-قهوه‌ای، چروکیده و بیضی',taste:'شیرینی متوسط با بافت سفت.',store:'جای خنک و ظرف دربسته',use:'شیرینی‌پزی و آشپزی',soft:2,sweet:3,dark:2,shelf:4,size:3,from:4,to:6,d:'#B9822F',tile:'#3E2A1A'}
  ];

  /* features compared by the similarity engine: [key, Persian label]. Scores are 1 to 5. */
  var FEATS=[['soft','نرمی'],['sweet','شیرینی'],['dark','تیرگی رنگ'],['shelf','ماندگاری'],['size','اندازه']];

  window.Tabarmand.data={PRODUCTS:PRODUCTS,TYPES:TYPES,MONTHS:MONTHS,TEX:TEX,FEATS:FEATS};
})();
