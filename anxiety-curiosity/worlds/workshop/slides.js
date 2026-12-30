
window.JourneyReaders=window.JourneyReaders||{};
window.JourneyReaders['04']=(el,{one,all})=>({title:one(el,'.title'),names:all(el,'.p04 .nm'),says:all(el,'.p04 .sn'),examples:all(el,'.p04 .exc')});
window.JourneyReaders['04b']=(el,{one,all})=>({title:one(el,'.title'),cups:all(el,'.tl04b .cw2'),mark:one(el,'.cmk'),read:one(el,'.t1'),word:one(el,'.t2'),goes:one(el,'.w1'),invents:one(el,'.w2'),card:one(el,'.card04b'),cite:all(el,'.cite .ln')});
window.JourneyReaders['04c']=(el,{one,all})=>({title:one(el,'.title'),names:all(el,'.sn4'),says:all(el,'.cp4'),marks:all(el,'.pill text'),tools:all(el,'.hands .hd text'),flag:one(el,'.flag text'),goal:one(el,'.goal4'),tasks:all(el,'.tds .tt'),tail:one(el,'.tail4')});
window.JourneyReaders['06']=(el,{one,all})=>({title:one(el,'.title'),date:one(el,'.dt06'),launch:one(el,'.e0 .cap06'),first:one(el,'.mn06'),after:one(el,'.mc06'),now:one(el,'.big06'),weekly:one(el,'.e1 .cap06'),cite:all(el,'.cite .ln')});
