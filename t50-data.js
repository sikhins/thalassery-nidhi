// THALASSERY 50: the fifty places. The number is the card and never changes.
// n number | m Malayalam | e English | la, lo where it really is | ok 1: position read from a source, 0: provisional, needs a local look
// x, y where its picture hangs on the 2100 x 1400 wall map (build/t50/map.py works these out; they can also be moved by hand)
export const MAPW=2100,MAPH=1400;
export const PLACES=[
 {n:1,m:"തലശ്ശേരി കോട്ട",e:"Thalassery Fort",la:11.7483,lo:75.4866,ok:0,x:742,y:847},
 {n:2,m:"താഴെ അങ്ങാടി",e:"Thazhe Angadi",la:11.7462,lo:75.4893,ok:0,x:804,y:979},
 {n:3,m:"ഓടത്തിൽ പള്ളി",e:"Odathil Mosque",la:11.7497,lo:75.4905,ok:0,x:1051,y:763},
 {n:4,m:"മാളിയേക്കൽ വീട്",e:"Maliyekkal House",la:11.7432,lo:75.4965,ok:0,x:1209,y:914},
 {n:5,m:"പാരീസ് ഹോട്ടൽ തെരുവ്",e:"Paris Hotel Street",la:11.7476,lo:75.4886,ok:0,x:892,y:847},
 {n:6,m:"സെന്റ് ജോൺസ് പള്ളി",e:"St. John's Church",la:11.7497,lo:75.485,ok:0,x:593,y:803},
 {n:7,m:"മുനിസിപ്പൽ സ്റ്റേഡിയം",e:"Municipal Stadium",la:11.751,lo:75.4868,ok:0,x:755,y:716},
 {n:8,m:"തലശ്ശേരി കോടതി",e:"Thalassery Court",la:11.7533,lo:75.4835,ok:0,x:590,y:672},
 {n:9,m:"തിരുവങ്ങാട് ക്ഷേത്രം",e:"Thiruvangad Temple",la:11.752,lo:75.4995,ok:0,x:1213,y:731},
 {n:10,m:"ജഗന്നാഥ ക്ഷേത്രം",e:"Jagannath Temple",la:11.7438,lo:75.5045,ok:0,x:1371,y:914},
 {n:11,m:"കൊടുവള്ളി",e:"Koduvally",la:11.7595,lo:75.4798,ok:0,x:517,y:540},
 {n:12,m:"നെട്ടൂർ",e:"Nettoor",la:11.7725,lo:75.4865,ok:0,x:732,y:325},
 {n:13,m:"ഇല്ലിക്കുന്ന്",e:"Illikkunnu",la:11.765,lo:75.4875,ok:0,x:731,y:456},
 {n:14,m:"ചിറക്കര",e:"Chirakkara",la:11.758,lo:75.4955,ok:0,x:990,y:593},
 {n:15,m:"കൊളശ്ശേരി",e:"Kolasseri",la:11.7745,lo:75.5035,ok:0,x:1129,y:438},
 {n:16,m:"കുയ്യാലി",e:"Kuyyali",la:11.7585,lo:75.4885,ok:0,x:754,y:586},
 {n:17,m:"മഞ്ഞോടി",e:"Manjodi",la:11.7455,lo:75.511,ok:0,x:1534,y:789},
 {n:18,m:"കുട്ടിമാക്കൂൽ",e:"Kuttimakkool",la:11.752,lo:75.52,ok:0,x:1539,y:658},
 {n:19,m:"കാവുംഭാഗം",e:"Kavumbhagam",la:11.769,lo:75.513,ok:0,x:1340,y:485},
 {n:20,m:"പാലിശ്ശേരി",e:"Palissery",la:11.745,lo:75.492,ok:0,x:1050,y:894},
 {n:21,m:"കോടിയേരി",e:"Kodiyeri",la:11.734,lo:75.528,ok:0,x:1591,y:919},
 {n:22,m:"മൂഴിക്കര",e:"Moozhikkara",la:11.7375,lo:75.54,ok:0,x:1751,y:916},
 {n:23,m:"മാടപ്പീടിക",e:"Madapeedika",la:11.7265,lo:75.518,ok:0,x:1431,y:1045},
 {n:24,m:"പുന്നോൽ",e:"Punnol",la:11.7215,lo:75.5165,ok:0,x:1352,y:1177},
 {n:25,m:"പാറാൽ",e:"Paral",la:11.719,lo:75.533,ok:0,x:1594,y:1048},
 {n:26,m:"ന്യൂ മാഹി",e:"New Mahe",la:11.7067,lo:75.5331,ok:1,x:1513,y:1177},
 {n:27,m:"മാഹിപ്പാലം",e:"Mahe Bridge",la:11.7045,lo:75.5352,ok:0,x:1675,y:1177},
 {n:28,m:"മാഹി നടപ്പാത",e:"Mahe Walkway",la:11.7022,lo:75.5345,ok:0,x:1809,y:1308},
 {n:29,m:"ടാഗോർ പാർക്ക്",e:"Tagore Park",la:11.7008,lo:75.5338,ok:0,x:1491,y:1308},
 {n:30,m:"മാഹി ലൈറ്റ്ഹൗസ്",e:"Mahe Lighthouse",la:11.7015,lo:75.5325,ok:0,x:1649,y:1308},
 {n:31,m:"എരഞ്ഞോളി",e:"Eranholi",la:11.763,lo:75.51,ok:1,x:1375,y:617},
 {n:32,m:"കതിരൂർ",e:"Kadirur",la:11.78,lo:75.53,ok:0,x:1538,y:489},
 {n:33,m:"പിണറായി",e:"Pinarayi",la:11.8218,lo:75.4973,ok:1,x:938,y:236},
 {n:34,m:"വേങ്ങാട്",e:"Vengad",la:11.8828,lo:75.5351,ok:1,x:1206,y:150},
 {n:35,m:"കൂത്തുപറമ്പ്",e:"Koothuparamba",la:11.83,lo:75.58,ok:1,x:1644,y:348},
 {n:36,m:"പാട്യം",e:"Patiam",la:11.798,lo:75.565,ok:0,x:1702,y:480},
 {n:37,m:"പാനൂർ",e:"Panoor",la:11.7519,lo:75.5959,ok:1,x:1915,y:824},
 {n:38,m:"മൊകേരി",e:"Mokeri",la:11.765,lo:75.59,ok:0,x:1882,y:692},
 {n:39,m:"പന്ന്യന്നൂർ",e:"Panniyannur",la:11.7538,lo:75.5528,ok:1,x:1718,y:774},
 {n:40,m:"ചൊക്ലി",e:"Chokli",la:11.7308,lo:75.5566,ok:1,x:1913,y:977},
 {n:41,m:"തലായി",e:"Thalayi",la:11.7375,lo:75.499,ok:0,x:1271,y:1045},
 {n:42,m:"ഗോപാൽപേട്ട",e:"Gopalpetta",la:11.7405,lo:75.4955,ok:0,x:1114,y:1046},
 {n:43,m:"ചാലിൽ",e:"Chalil",la:11.7435,lo:75.4915,ok:0,x:958,y:1026},
 {n:44,m:"ജവഹർ ഘട്ട്",e:"Jawahar Ghat",la:11.7478,lo:75.4843,ok:0,x:477,y:933},
 {n:45,m:"ഓവർബറീസ് ഫോളി",e:"Overbury's Folly",la:11.752,lo:75.4815,ok:0,x:426,y:742},
 {n:46,m:"ധർമ്മടം ബീച്ച്",e:"Dharmadam Beach",la:11.774,lo:75.461,ok:0,x:353,y:518},
 {n:47,m:"ധർമ്മടം തുരുത്ത്",e:"Dharmadam Island",la:11.7715,lo:75.4535,ok:0,x:190,y:566},
 {n:48,m:"മുഴപ്പിലങ്ങാട് ബീച്ച്",e:"Muzhappilangad Beach",la:11.8,lo:75.45,ok:1,x:353,y:380},
 {n:49,m:"മയ്യഴി അഴിമുഖം",e:"Mayyazhi Estuary",la:11.7035,lo:75.531,ok:0,x:1328,y:1308},
 {n:50,m:"കടൽപ്പാലം",e:"Kadalpalam",la:11.7466,lo:75.4862,ok:0,x:640,y:978}];
// two settings that are meant to be tried out
export const TUNE={
 pity:4,        // after this many repeats in a row the next hidden card is a new place
 room:true,     // the My Room button
 near:6,        // face-down cards kept around the player
 reach:2.3};    // how close to stand to pick one up
