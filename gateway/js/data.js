/* Demo prices per pack, inventory in base units, recipes per serving. */
window.FP={};
FP.ingredients=Object.fromEntries(`rice|Rice|চাল|g|500|45|🌾|1|basmati
basmati|Basmati rice|বাসমতি চাল|g|500|110|🌾|1|rice
chicken|Chicken|মুরগি|g|250|65|🍗|2|beef,soy
beef|Beef|গরুর মাংস|g|250|190|🥩|2|chicken
mutton|Mutton|খাসির মাংস|g|250|270|🥩|2|beef,chicken
hilsa|Hilsa|ইলিশ|g|250|350|🐟|2|fish
fish|Rohu fish|রুই মাছ|g|250|95|🐟|2|hilsa
shrimp|Shrimp|চিংড়ি|g|250|180|🦐|2|fish
onion|Onion|পেঁয়াজ|g|100|12|🧅|3|
garlic|Garlic|রসুন|g|50|12|🧄|3|
ginger|Ginger|আদা|g|50|12|🫚|3|
potato|Potato|আলু|g|250|15|🥔|3|
tomato|Tomato|টমেটো|g|250|25|🍅|3|
chili|Green chili|কাঁচা মরিচ|g|25|8|🌶️|3|
salt|Salt|লবণ|g|100|5|🧂|4|
oil|Soybean oil|সয়াবিন তেল|ml|250|48|🫗|4|sunflower
sunflower|Sunflower oil|সূর্যমুখী তেল|ml|250|95|🫗|4|oil
mustard|Mustard oil|সরিষার তেল|ml|250|85|🫗|4|oil
spice|Mixed spices|মসলা|g|25|30|🌶️|4|
turmeric|Turmeric|হলুদ|g|25|15|🟡|4|
cumin|Cumin|জিরা|g|25|28|🌿|4|
lentil|Red lentils|মসুর ডাল|g|250|35|🫘|1|
moong|Moong dal|মুগ ডাল|g|250|48|🫘|1|lentil
egg|Egg|ডিম|pc|1|13|🥚|5|
milk|Milk|দুধ|ml|500|48|🥛|5|
yogurt|Yogurt|দই|g|250|65|🥛|5|
ghee|Ghee|ঘি|g|100|150|🧈|5|oil
butter|Butter|মাখন|g|100|110|🧈|5|oil
cheese|Cheese|চিজ|g|100|115|🧀|5|
flour|Flour|ময়দা|g|250|20|🌾|1|
atta|Whole wheat flour|আটা|g|250|18|🌾|1|flour
besan|Gram flour|বেসন|g|250|40|🌾|1|
sugar|Sugar|চিনি|g|250|35|🍬|1|
carrot|Carrot|গাজর|g|250|25|🥕|3|
cabbage|Cabbage|বাঁধাকপি|g|250|15|🥬|3|
cucumber|Cucumber|শসা|g|250|20|🥒|3|
eggplant|Eggplant|বেগুন|g|250|22|🍆|3|
spinach|Spinach|পালং শাক|g|250|25|🥬|3|
cauliflower|Cauliflower|ফুলকপি|g|250|25|🥦|3|
peas|Peas|মটরশুঁটি|g|250|45|🫛|3|
lemon|Lemon|লেবু|pc|1|10|🍋|3|
coriander|Coriander leaves|ধনেপাতা|g|25|10|🌿|3|
raisin|Raisins|কিশমিশ|g|50|45|🍇|6|
cashew|Cashew nuts|কাজু বাদাম|g|50|80|🥜|6|
noodle|Noodles|নুডলস|g|250|65|🍜|1|
pasta|Pasta|পাস্তা|g|250|75|🍝|1|
soy|Soy chunks|সয়া বড়ি|g|100|30|🫘|1|
soysauce|Soy sauce|সয়া সস|ml|100|45|🫙|4|
bread|Bread slices|পাউরুটি|pc|4|25|🍞|6|
bun|Burger bun|বান|pc|1|18|🍔|6|
chickpea|Chickpeas|ছোলা|g|250|32|🫘|1|
semolina|Semolina|সুজি|g|250|30|🌾|1|
coconut|Coconut milk|নারকেল দুধ|ml|250|90|🥥|5|
banana|Banana|কলা|pc|1|12|🍌|3|
apple|Apple|আপেল|pc|1|35|🍎|3|
oats|Oats|ওটস|g|250|95|🥣|1|
mushroom|Mushroom|মাশরুম|g|100|65|🍄|3|
pepper|Black pepper|গোলমরিচ|g|25|45|🌶️|4|
vermicelli|Vermicelli|সেমাই|g|200|40|🍜|1|
mustardseed|Mustard seed|সরিষা|g|50|18|🌿|4|
lettuce|Lettuce|লেটুস|g|100|25|🥬|3|
yeast|Yeast|ইস্ট|g|10|15|🌾|1|`.trim().split('\n').map(row=>{let [id,name,bn,unit,pack,price,emoji,aisle,alts]=row.split('|');id=id.replace(' ','');return [id,{id,name,bn,unit,pack:+pack,price:+price,emoji,aisle:+aisle,stock:unit==='pc'?500:+pack*250,alts:alts?alts.split(','):[]}]}));
// Compact curated recipe records: name | Bangla | category | cuisine | minutes | emoji | quantities (optional *)
FP.dishes=`Chicken Biryani|চিকেন বিরিয়ানি|Rice|Bangladeshi|55|🍗|basmati:120,chicken:180,onion:45,yogurt:35,oil:15,ginger:5,garlic:5,spice:5,salt:2,ghee:8*,raisin:8*
Kacchi Biryani|কাচ্চি বিরিয়ানি|Rice|Bangladeshi|100|🍛|basmati:130,mutton:220,potato:100,yogurt:50,onion:50,ghee:15,spice:7,salt:3,raisin:8*
Beef Bhuna|বিফ ভুনা|Curry|Bangladeshi|65|🥩|beef:200,onion:60,oil:18,ginger:8,garlic:8,spice:7,chili:5,salt:3
Khichuri|খিচুড়ি|Rice|Bangladeshi|35|🍲|rice:100,moong:50,onion:25,oil:12,turmeric:2,ginger:4,salt:2,ghee:5*
Hilsa Curry|ইলিশের ঝোল|Curry|Bangladeshi|30|🐟|hilsa:180,potato:80,onion:25,mustard:10,turmeric:2,chili:5,salt:2
Dal|ডাল|Curry|Bangladeshi|25|🥣|lentil:60,onion:20,garlic:5,oil:6,turmeric:1,salt:2,coriander:5*
Beguni|বেগুনি|Snack|Bangladeshi|20|🍆|eggplant:100,besan:50,oil:30,turmeric:1,chili:2,salt:2
Chicken Roast|চিকেন রোস্ট|Curry|Bangladeshi|55|🍗|chicken:220,yogurt:40,onion:50,ghee:12,ginger:7,garlic:7,spice:6,salt:3,raisin:8*
Shorshe Ilish|সরষে ইলিশ|Curry|Bangladeshi|30|🐟|hilsa:180,mustardseed:15,mustard:12,chili:5,turmeric:2,salt:2
Panta Bhat|পান্তা ভাত|Rice|Bangladeshi|15|🍚|rice:100,onion:25,chili:3,salt:2,lemon:0.25
Payesh|পায়েস|Dessert|Bangladeshi|45|🍮|rice:35,milk:300,sugar:25,raisin:8*,cashew:8*
Chicken Curry|মুরগির তরকারি|Curry|Bangladeshi|40|🍗|chicken:180,potato:80,onion:40,tomato:40,oil:12,ginger:5,garlic:5,spice:5,salt:2
Alu Bhorta|আলু ভর্তা|Side|Bangladeshi|20|🥔|potato:180,onion:20,mustard:8,chili:3,salt:2
Dal Bhorta|ডাল ভর্তা|Side|Bangladeshi|30|🫘|lentil:65,onion:20,mustard:8,chili:3,salt:2
Begun Bhorta|বেগুন ভর্তা|Side|Bangladeshi|25|🍆|eggplant:180,onion:20,mustard:8,chili:3,salt:2
Dim Bhuna|ডিম ভুনা|Curry|Bangladeshi|30|🥚|egg:2,onion:40,tomato:40,oil:10,spice:4,salt:2
Rui Macher Jhol|রুই মাছের ঝোল|Curry|Bangladeshi|35|🐟|fish:180,potato:80,onion:30,oil:12,turmeric:2,chili:4,salt:2
Chingri Malai Curry|চিংড়ি মালাইকারি|Curry|Bangladeshi|35|🦐|shrimp:150,coconut:100,onion:35,ginger:5,oil:10,spice:4,salt:2
Shobji Bhaji|সবজি ভাজি|Side|Bangladeshi|20|🥬|potato:60,carrot:60,cabbage:60,onion:20,oil:8,salt:2
Palong Shak|পালং শাক|Side|Bangladeshi|15|🥬|spinach:180,garlic:5,chili:3,oil:6,salt:2
Alu Posto|আলু পোস্ত|Side|Bangladeshi|25|🥔|potato:180,mustardseed:10,onion:20,mustard:8,salt:2
Morog Polao|মোরগ পোলাও|Rice|Bangladeshi|60|🍛|basmati:130,chicken:200,onion:50,yogurt:40,ghee:12,spice:5,salt:3
Tehari|তেহারি|Rice|Bangladeshi|60|🍚|rice:130,beef:160,onion:40,mustard:15,ginger:5,spice:6,salt:3
Plain Polao|সাদা পোলাও|Rice|Bangladeshi|30|🍚|basmati:130,onion:20,ghee:10,spice:3,salt:2,raisin:8*
Chola Bhuna|ছোলা ভুনা|Snack|Bangladeshi|40|🫘|chickpea:90,onion:35,chili:4,oil:10,spice:4,salt:2
Piyaju|পেঁয়াজু|Snack|Bangladeshi|25|🧆|lentil:60,onion:40,chili:4,oil:30,salt:2
Alur Chop|আলুর চপ|Snack|Bangladeshi|30|🥔|potato:150,besan:35,onion:20,oil:25,spice:3,salt:2
Singara|সিঙ্গারা|Snack|Bangladeshi|40|🥟|flour:75,potato:100,peas:20,oil:25,spice:3,salt:2
Paratha|পরোটা|Bread|Bangladeshi|25|🫓|flour:110,oil:15,salt:2
Roti|রুটি|Bread|Bangladeshi|20|🫓|atta:100,salt:1
Suji Halwa|সুজির হালুয়া|Dessert|Bangladeshi|25|🍮|semolina:60,sugar:30,ghee:15,milk:100,raisin:8*
Shemai|সেমাই|Dessert|Bangladeshi|25|🍮|vermicelli:60,milk:250,sugar:25,ghee:5,cashew:8*
Fruit Chaat|ফলের চাট|Snack|Bangladeshi|10|🍎|banana:1,apple:1,lemon:0.5,salt:1
Vegetable Khichuri|সবজি খিচুড়ি|Rice|Bangladeshi|40|🍲|rice:85,lentil:45,carrot:50,peas:30,potato:50,oil:10,turmeric:2,salt:2
Murgir Jhol|মুরগির ঝোল|Curry|Bangladeshi|40|🍗|chicken:180,potato:120,onion:35,ginger:5,garlic:5,oil:10,turmeric:2,salt:2
Tomato Dal|টমেটো ডাল|Curry|Bangladeshi|25|🥣|lentil:60,tomato:70,onion:20,oil:6,garlic:4,salt:2
Pasta|পাস্তা|Main|Italian|25|🍝|pasta:120,tomato:120,garlic:5,oil:10,cheese:20*,salt:2
Fried Rice|ফ্রাইড রাইস|Rice|Chinese|25|🍚|rice:120,egg:1,carrot:50,peas:30,oil:12,soysauce:10
Burger|বার্গার|Main|American|25|🍔|bun:1,beef:120,onion:20,lettuce:20,tomato:30,cheese:20*,oil:8,salt:2
Pizza|পিজ্জা|Main|Italian|50|🍕|flour:120,yeast:3,tomato:60,cheese:75,oil:8,salt:2,mushroom:30*
Omelette|অমলেট|Breakfast|International|10|🍳|egg:2,onion:20,tomato:30,oil:5,salt:1,pepper:1
Noodles|নুডলস|Main|Chinese|20|🍜|noodle:120,carrot:40,cabbage:40,egg:1,oil:10,soysauce:10
Chicken Soup|চিকেন স্যুপ|Soup|International|35|🥣|chicken:100,carrot:60,potato:60,onion:20,pepper:1,salt:2
Salad|সালাদ|Side|International|10|🥗|cucumber:100,tomato:80,lettuce:40,carrot:40,lemon:0.5,salt:1
Vegetable Soup|সবজি স্যুপ|Soup|International|25|🥣|carrot:70,potato:70,cabbage:60,onion:20,pepper:1,salt:2
Chicken Sandwich|চিকেন স্যান্ডউইচ|Snack|International|15|🥪|bread:2,chicken:90,cucumber:30,lettuce:20,yogurt:20,salt:1
Grilled Cheese|গ্রিলড চিজ|Snack|American|10|🥪|bread:2,cheese:60,butter:10
French Toast|ফ্রেঞ্চ টোস্ট|Breakfast|French|15|🍞|bread:2,egg:1,milk:50,sugar:8,butter:8
Pancakes|প্যানকেক|Breakfast|American|20|🥞|flour:100,egg:1,milk:100,sugar:15,butter:10
Oat Porridge|ওটস পোরিজ|Breakfast|International|10|🥣|oats:60,milk:200,banana:1,cashew:8*
Banana Smoothie|কলা স্মুদি|Drink|International|5|🥤|banana:1,milk:250,yogurt:50
Lemonade|লেবুর শরবত|Drink|International|5|🍋|lemon:1,sugar:20,salt:1
Chicken Stir Fry|চিকেন স্টার ফ্রাই|Main|Chinese|25|🍗|chicken:150,carrot:50,cabbage:50,soysauce:12,oil:8,garlic:5
Vegetable Fried Rice|ভেজিটেবল ফ্রাইড রাইস|Rice|Chinese|25|🍚|rice:120,carrot:50,peas:40,cabbage:40,oil:8,soysauce:10
Mushroom Pasta|মাশরুম পাস্তা|Main|Italian|30|🍝|pasta:120,mushroom:100,garlic:5,oil:10,cheese:20*,salt:2
Tomato Soup|টমেটো স্যুপ|Soup|International|25|🍅|tomato:220,onion:30,garlic:5,oil:5,pepper:1,salt:2
Potato Wedges|পটেটো ওয়েজেস|Snack|International|30|🍟|potato:220,oil:10,pepper:2,salt:2
Chickpea Salad|ছোলার সালাদ|Side|Middle Eastern|20|🥗|chickpea:90,cucumber:70,tomato:70,lemon:0.5,onion:20,salt:1
Soy Curry|সয়া কারি|Curry|Indian|30|🍛|soy:65,onion:35,tomato:70,oil:8,spice:4,salt:2
Aloo Gobi|আলু গোবি|Curry|Indian|30|🥦|potato:120,cauliflower:140,onion:25,oil:8,turmeric:2,cumin:2,salt:2
Egg Fried Noodles|ডিম নুডলস|Main|Chinese|20|🍜|noodle:120,egg:2,carrot:50,oil:10,soysauce:10
Chicken Burger|চিকেন বার্গার|Main|American|25|🍔|bun:1,chicken:140,lettuce:25,tomato:35,onion:20,oil:8,salt:2
Rice Pudding|রাইস পুডিং|Dessert|International|40|🍮|rice:40,milk:250,sugar:25,raisin:8*
Hummus|হুমুস|Side|Middle Eastern|20|🫘|chickpea:90,lemon:0.5,garlic:5,oil:8,salt:2
Egg Sandwich|ডিম স্যান্ডউইচ|Snack|International|15|🥪|bread:2,egg:2,cucumber:30,yogurt:20,salt:1
Coconut Rice|নারকেল ভাত|Rice|Thai|30|🍚|rice:120,coconut:100,salt:2
Vegetable Pizza|সবজি পিজ্জা|Main|Italian|50|🍕|flour:120,yeast:3,tomato:60,cheese:60,mushroom:40,onion:25,oil:8,salt:2`.trim().split('\n').map((r,i)=>{const [name,bn,category,cuisine,time,emoji,raw]=r.split('|');return {id:'d'+(i+1),name,bn,category,cuisine,time:+time,emoji,difficulty:+time>50?'Medium':'Easy',servings:1,items:raw.split(',').map(x=>{let [id,q]=x.split(':');return {id,q:parseFloat(q),optional:q.endsWith('*')}})}});
FP.settings={vat:5,buffer:5,expiry:30,service:0,delivery:60,prepick:true,coupon:'FRESH10',discount:10,first:5};
// Household essentials for monthly shopping; no food recipes reference these.
FP.essentials=[['soap','Bath soap','সাবান',1,55,'🧼'],['detergent','Laundry detergent','ডিটারজেন্ট',1,140,'🧺'],['dishwash','Dishwashing liquid','ডিশওয়াশ',1,85,'🫧'],['toothpaste','Toothpaste','টুথপেস্ট',1,95,'🪥'],['tissue','Tissue box','টিস্যু',1,75,'🧻'],['shampoo','Shampoo','শ্যাম্পু',1,180,'🧴'],['water','Bottled water','পানি',1,25,'💧']].map(([id,name,bn,pack,price,emoji])=>({id,name,bn,pack,price,emoji,unit:'pc',aisle:7,stock:250,alts:[]}));
FP.essentials.forEach(i=>FP.ingredients[i.id]=i);

FP.dishes.push({id:"d-steamed-rice",name:"Steamed Rice",bn:"সাদা ভাত",category:"Rice",cuisine:"Bangladeshi",time:25,emoji:"🍚",difficulty:"Easy",servings:1,items:[{id:"rice",q:100,optional:false}]});
