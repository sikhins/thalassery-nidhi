// THALASSERY 50: the fifty places around Thalassery. The number is the card.
// n number | m Malayalam | e English | la, lo where it really is | ok 1: position read from a source, 0: provisional, needs a local look
// x, y where its picture hangs on the 2100 x 1400 wall map | g side: T Thalassery, M Mahe, P Panoor, K Koothuparamba, D Dharmadam
export const MAPW=2100,MAPH=1400;
export const PLACES=[
 {n:1,m:"തലശ്ശേരി",e:"Thalassery",la:11.7491,lo:75.489,ok:1,x:644,y:922,g:'T'},
 {n:2,m:"ചമ്പാട്",e:"Champad",la:11.7575,lo:75.567,ok:0,x:1402,y:783,g:'P'},
 {n:3,m:"പൊന്ന്യം",e:"Ponniam",la:11.7715,lo:75.548,ok:0,x:1342,y:651,g:'T'},
 {n:4,m:"മമ്പറം",e:"Mambaram",la:11.818,lo:75.516,ok:0,x:932,y:346,g:'D'},
 {n:5,m:"പെരളശ്ശേരി",e:"Peralassery",la:11.8491,lo:75.486,ok:1,x:649,y:219,g:'D'},
 {n:6,m:"പെരിങ്ങത്തൂർ",e:"Peringathur",la:11.7137,lo:75.586,ok:1,x:1792,y:1070,g:'P'},
 {n:7,m:"കടവത്തൂർ",e:"Kadavathur",la:11.7265,lo:75.621,ok:0,x:1800,y:938,g:'P'},
 {n:8,m:"കരിയാട്",e:"Kariyad",la:11.7015,lo:75.566,ok:0,x:1630,y:1149,g:'P'},
 {n:9,m:"തിരുവങ്ങാട്",e:"Thiruvangad",la:11.752,lo:75.4995,ok:0,x:794,y:833,g:'T'},
 {n:10,m:"ചിറ്റാരിപ്പറമ്പ്",e:"Chittariparamba",la:11.852,lo:75.633,ok:0,x:1701,y:355,g:'K'},
 {n:11,m:"കൊടുവള്ളി",e:"Koduvally",la:11.7595,lo:75.4798,ok:0,x:506,y:791,g:'T'},
 {n:12,m:"നെട്ടൂർ",e:"Nettoor",la:11.7725,lo:75.4865,ok:0,x:548,y:660,g:'T'},
 {n:13,m:"കണ്ണവം",e:"Kannavam",la:11.8333,lo:75.6667,ok:1,x:1865,y:432,g:'K'},
 {n:14,m:"മാങ്ങാട്ടിടം",e:"Mangattidam",la:11.8611,lo:75.5625,ok:1,x:1282,y:232,g:'K'},
 {n:15,m:"കൊളശ്ശേരി",e:"Kolasseri",la:11.7745,lo:75.5035,ok:0,x:780,y:614,g:'T'},
 {n:16,m:"ചെറുവാഞ്ചേരി",e:"Cheruvanchery",la:11.802,lo:75.628,ok:0,x:1772,y:564,g:'K'},
 {n:17,m:"തൃപ്പങ്ങോട്ടൂർ",e:"Thrippangottur",la:11.7844,lo:75.6559,ok:1,x:2000,y:659,g:'P'},
 {n:18,m:"കുട്ടിമാക്കൂൽ",e:"Kuttimakkool",la:11.752,lo:75.52,ok:0,x:1098,y:783,g:'T'},
 {n:19,m:"കാവുംഭാഗം",e:"Kavumbhagam",la:11.769,lo:75.513,ok:0,x:943,y:627,g:'T'},
 {n:20,m:"കുന്നോത്തുപറമ്പ്",e:"Kunnothuparamba",la:11.769,lo:75.612,ok:0,x:1702,y:713,g:'P'},
 {n:21,m:"കോടിയേരി",e:"Kodiyeri",la:11.734,lo:75.528,ok:0,x:1024,y:915,g:'M'},
 {n:22,m:"മൂഴിക്കര",e:"Moozhikkara",la:11.7375,lo:75.538,ok:0,x:1187,y:915,g:'M'},
 {n:23,m:"മാടപ്പീടിക",e:"Madapeedika",la:11.7265,lo:75.518,ok:0,x:970,y:1056,g:'M'},
 {n:24,m:"പുന്നോൽ",e:"Punnol",la:11.7215,lo:75.5165,ok:0,x:1157,y:1177,g:'M'},
 {n:25,m:"പാറാൽ",e:"Paral",la:11.719,lo:75.531,ok:0,x:1133,y:1047,g:'M'},
 {n:26,m:"ന്യൂ മാഹി",e:"New Mahe",la:11.7067,lo:75.5331,ok:1,x:1313,y:1176,g:'M'},
 {n:27,m:"മാഹി",e:"Mahe",la:11.7011,lo:75.5367,ok:1,x:1275,y:1308,g:'M'},
 {n:28,m:"അഴിയൂർ",e:"Azhiyur",la:11.687,lo:75.541,ok:0,x:1436,y:1308,g:'M'},
 {n:29,m:"പള്ളൂർ",e:"Palloor",la:11.7225,lo:75.541,ok:0,x:1296,y:1046,g:'M'},
 {n:30,m:"പന്തക്കൽ",e:"Pandakkal",la:11.7385,lo:75.5455,ok:0,x:1349,y:914,g:'M'},
 {n:31,m:"എരഞ്ഞോളി",e:"Eranholi",la:11.763,lo:75.51,ok:1,x:946,y:758,g:'T'},
 {n:32,m:"കതിരൂർ",e:"Kadirur",la:11.78,lo:75.53,ok:0,x:1138,y:580,g:'K'},
 {n:33,m:"പിണറായി",e:"Pinarayi",la:11.8218,lo:75.4973,ok:1,x:733,y:350,g:'D'},
 {n:34,m:"വേങ്ങാട്",e:"Vengad",la:11.8828,lo:75.5351,ok:1,x:1052,y:150,g:'K'},
 {n:35,m:"കൂത്തുപറമ്പ്",e:"Koothuparamba",la:11.83,lo:75.58,ok:1,x:1467,y:367,g:'K'},
 {n:36,m:"പാട്യം",e:"Patiam",la:11.798,lo:75.565,ok:0,x:1434,y:503,g:'K'},
 {n:37,m:"പാനൂർ",e:"Panoor",la:11.7519,lo:75.5959,ok:1,x:1636,y:845,g:'P'},
 {n:38,m:"മൊകേരി",e:"Mokeri",la:11.765,lo:75.588,ok:0,x:1552,y:713,g:'P'},
 {n:39,m:"പന്ന്യന്നൂർ",e:"Panniyannur",la:11.7538,lo:75.5528,ok:1,x:1251,y:783,g:'P'},
 {n:40,m:"ചൊക്ലി",e:"Chokli",la:11.7308,lo:75.5566,ok:1,x:1512,y:980,g:'P'},
 {n:41,m:"തലായി",e:"Thalayi",la:11.7375,lo:75.499,ok:0,x:806,y:970,g:'T'},
 {n:42,m:"ഒളവിലം",e:"Olavilam",la:11.712,lo:75.556,ok:0,x:1471,y:1112,g:'M'},
 {n:43,m:"പാലയാട്",e:"Palayad",la:11.788,lo:75.469,ok:0,x:453,y:528,g:'D'},
 {n:44,m:"മേലൂർ",e:"Meloor",la:11.785,lo:75.485,ok:0,x:616,y:528,g:'D'},
 {n:45,m:"അണ്ടലൂർ",e:"Andalur",la:11.7947,lo:75.4772,ok:1,x:481,y:397,g:'D'},
 {n:46,m:"ധർമ്മടം",e:"Dharmadam",la:11.7755,lo:75.463,ok:0,x:353,y:660,g:'D'},
 {n:47,m:"ധർമ്മടം തുരുത്ത്",e:"Dharmadam Island",la:11.7715,lo:75.4535,ok:0,x:190,y:676,g:'D'},
 {n:48,m:"മുഴപ്പിലങ്ങാട്",e:"Muzhappilangad",la:11.8,lo:75.45,ok:1,x:291,y:528,g:'D'},
 {n:49,m:"എടക്കാട്",e:"Edakkad",la:11.8114,lo:75.4403,ok:1,x:214,y:396,g:'D'},
 {n:50,m:"കൊളവല്ലൂർ",e:"Kolavallur",la:11.7788,lo:75.6298,ok:1,x:1851,y:695,g:'P'}];
// two settings that are meant to be tried out
export const TUNE={
 pity:4,        // after this many repeats in a row the next hidden card is a new place
 room:true,     // the room button
 near:6,        // face-down cards kept around the player
 reach:2.3};    // how close to stand to pick one up
