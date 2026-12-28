/* Listing descriptions, admission indicators and layout improvements. */
(function(){
 const descriptions={
 e1:"Browse sports cards and memorabilia at the Palm Beach Kennel Club show. Admission and parking are listed as free, with food available on site.",
 e29:"A Lake Worth gathering for sports-card collectors and memorabilia fans. The listed end time is approximate, so confirm the schedule before heading out.",
 e30:"Meet other sports-card collectors at this Delray card social. The listing gives a morning start and an approximate finish.",
 e2:"A sports-card collecting show with a chance to browse memorabilia. Published dates conflict between January 9 and 16, so confirm the date with the organizer.",
 e31:"A regional hobby-card show south of Palm Beach County. Explore the collecting scene and check the organizer’s schedule before making the drive.",
 e3:"A West Palm Beach card show with more than 100 tables. Entry is listed as free, with an early-bird period from 10 to 11 AM.",
 e4:"A trading-card convention featuring sports cards, memorabilia and tabletop card games. The listing describes more than 55 tables and free admission.",
 e32:"Browse sports cards, Pokémon cards and other collectibles at this Coral Springs card show.",
 e5:"A large card show with more than 850 tables listed. Daily and weekend prices are listed separately, and public hours should be confirmed.",
 e10:"A Sunday market featuring produce, seafood, baked goods and food trucks. Live music adds to the market atmosphere, and entry is listed as free.",
 e11:"A Saturday market in West Palm Beach with nearly 150 vendors and a range of food from around the world. The listed season excludes February 6 and March 20.",
 e35:"A Saturday market in Delray Beach with produce, flowers, prepared food and live entertainment. The listing runs through May.",
 e36:"A seasonal Saturday farmers market featuring farm produce, bakers and specialty food vendors. The listed season runs from October through May.",
 e37:"A twice-monthly waterfront market at Harbourside Place. Browse produce, baked goods and crafts on the second and fourth Sundays.",
 e38:"A Saturday market beside the Intracoastal in Lake Worth Beach. Find produce and plants alongside live music during the listed October–April season.",
 e39:"A lakeside Saturday market and bazaar in Royal Palm Beach. The listing notes free parking and welcomes pets, with the season running through April 24.",
 e40:"A monthly Tequesta market on the third Saturday. Browse produce, baked goods, plants and crafts from local vendors.",
 e41:"A seasonal Sunday market at the marina featuring Caribbean food, island crafts and live music by the water.",
 e42:"A Thursday evening market in Wellington with food trucks, tribute bands and more than 40 vendors listed. The season end date needs confirmation.",
 e6:"A Wellington food festival centered on bacon dishes and bourbon tastings, with food vendors on site. Admission is listed as free. Check age restrictions for tasting activities.",
 e7:"A series of chef-led food and wine events featuring more than 30 sessions. Tickets and prices vary by session, and age restrictions may apply.",
 e34:"A series of food-and-drink themed events alongside the Delray tennis program. The listing includes evening sessions and a daytime mahjong lounge. Some sessions have age restrictions.",
 e23:"A waterfront festival featuring seafood, live music and rides. The listing gives different hours for Friday, Saturday and Sunday, with admission around $10.",
 e33:"A Delray food festival celebrating garlic in local dishes. The listed dates come from one source and should be confirmed with the organizer.",
 e12:"An indoor golf competition combining technology and team play. The schedule includes Jupiter Links GC home matches, with times varying by match.",
 e48:"A PGA Tour tournament in the Palm Beaches. The listing places the tournament rounds on February 25–28, with practice earlier in the week.",
 e49:"A professional tennis tournament in Delray Beach. The listing separates the Legends event, qualifying and the main draw, so check which session your ticket covers.",
 e46:"A winter series of equestrian competitions. Daytime events are listed as free to watch, while valet parking may cost extra.",
 e47:"An evening of Grand Prix show jumping on Saturdays. The listing gives a 6 PM gate opening and 7 PM jumping start, with a shuttle from Equestrian Village.",
 e13:"Miami Marlins spring-training home games. The listing starts with a February 19 matchup against the Cardinals; confirm game dates if the schedule changes.",
 e43:"St. Louis Cardinals spring-training home games. The listing includes visits from the Red Sox and Braves in early March, with start times still to be announced.",
 e14:"A seasonal polo schedule in Palm Beach. Match days and start times vary, and the listed season dates are approximate.",
 e8:"A juried fine-art festival featuring a chef showcase. Explore the artwork and check the festival schedule for showcase details.",
 e22:"Street artists create chalk artwork across Lake Worth Beach during this festival. The listing also includes live music and food trucks, with free entry.",
 e52:"A waterfront boat show featuring yachts and marine exhibits. The listing says tickets must be purchased online in advance.",
 e18:"A seasonal ski-lodge themed pop-up in Jupiter’s Harbourside area. Check the venue for current hours and entry requirements.",
 e19:"A community festival celebrating Three Kings Day, with a town fair and business expo. Check the organizer for the activity schedule.",
 e54:"A waterfront New Year’s Eve celebration featuring a DJ, live music and fireworks. Check the schedule for individual performances.",
 e55:"A free Thursday waterfront concert series featuring styles including rock, reggae, soul and country. Performers vary by week.",
 e51:"A two-day music festival featuring electronic artists including The Chainsmokers, FISHER and Zedd. The listing describes it as ticketed.",
 e20:"A concert series at Eissey Campus Theatre featuring tribute acts, touring musicians and the Palm Beach Gardens Concert Band. Dates and ticket prices vary by performance.",
 e58:"A Jupiter theatre concert series spanning tribute performances and touring artists. The listing includes Elvis, Motown and other themed shows, with prices varying by performance.",
 e25:"An evening community music series at Cultural Plaza in Lake Worth Beach. The listing gives a 7 PM start on selected dates.",
 e26:"A free concert at Carlin Park’s Seabreeze Amphitheater featuring Melina Almodóvar. Confirm the start time with the organizer.",
 e27:"A free Rolling Stones tribute concert at Carlin Park’s Seabreeze Amphitheater. The listing gives an evening time slot.",
 e55a:"A MainStage musical at Maltz Jupiter Theatre. Performance times and ticket availability should be checked for the date you plan to attend.",
 e56:"A stage thriller at Maltz Jupiter Theatre. Check the performance schedule and ticket availability for your preferred date.",
 e57:"A MainStage production of the rock musical Jesus Christ Superstar at Maltz Jupiter Theatre. Performance times vary by date.",
 e9:"A Palm Beach show featuring art, antiques and jewelry. The listing gives an approximate starting admission price.",
 e21:"A film festival with screenings at the Kravis Center and theaters across the county. The listing places the opening-night gala at the Kravis Center.",
 e50:"A fair featuring rides, shows and four stages. The listing includes a January 17 parade and Bike Nite parades on January 20 and 27.",
 e15:"A downtown holiday celebration at The Ben featuring festive lights. Check the venue for the schedule of individual activities.",
 e16:"A holiday light display at Palm Beach Zoo. Check the zoo’s event schedule for admission and evening hours.",
 e17:"A downtown holiday snowfall display at CityPlace. The listing describes nightly displays through December 31.",
 e45:"An ice-cream social beside the waterfront holiday sand tree. The listing says ice cream is served until 9 PM.",
 e24:"An evening beach-bonfire series in Lake Worth Beach. The listed start time is 6 PM on selected dates.",
 e28:"A Saturday morning Easter egg hunt at Bryant Park in Lake Worth Beach. Check the organizer for participation details."
 };
 const paid=new Set(["e7","e12","e20","e48","e49","e52","e55a","e56","e57","e58","e9","e5","e23","e50","e51"]);
 eventDescription=function(x){return descriptions[x.i]||String(x.o||"").trim()||"Details have not been provided yet."};
 priceBadge=function(x){
  const p=String(x.p||"").trim();
  if(x.f||/^(free|no charge)/i.test(p))return "";
  const amounts=Array.from(p.matchAll(/\$\s*(\d+(?:\.\d+)?)/g),m=>Number(m[1]));
  if(paid.has(x.i)||amounts.some(n=>n>0)||/\bpaid\b|\bticketed\b/i.test(p))
   return '<span class="paid-mark" aria-label="Paid entry" title="Paid entry">$</span>';
  return "";
 };
 render();
})();
