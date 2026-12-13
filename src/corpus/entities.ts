// Curated demonstration corpus. Entered by hand from standard discographic knowledge,
// NOT yet cross-checked against MusicBrainz/Discogs. See docs/RESEARCH.md and BUILD_LOG.md.
// Format: id|kind|name|roles|place|movements|note
export const ENTITIES = `
philadelphia|place|Philadelphia
new-york|place|New York City
new-jersey|place|New Jersey
chicago|place|Chicago
detroit|place|Detroit
bay-area|place|San Francisco Bay Area
los-angeles|place|Los Angeles
seattle|place|Seattle
atlanta|place|Atlanta
houston|place|Houston
memphis|place|Memphis
new-orleans|place|New Orleans
nigeria|place|Nigeria
ghana|place|Ghana
kingston|place|Kingston, Jamaica
puerto-rico|place|Puerto Rico
panama|place|Panama
dominican-republic|place|Dominican Republic
brazil|place|Brazil
paris|place|Paris
germany|place|West Germany
m-philly|movement|The Philadelphia Sound||philadelphia||Lush, string-laden soul built at Sigma Sound from 1968, with a rhythm section that taught disco how to move.
m-disco|movement|Disco and the New York underground||new-york||From the Loft in 1970 to the Paradise Garage: dancers, DJs and the 12-inch single.
m-garage|movement|New York garage||new-york||Soulful, gospel-leaning club music named for the Paradise Garage and carried on in New Jersey.
m-chicago-house|movement|Chicago house||chicago||Disco edits, drum machines and tape reels at the Warehouse and the Music Box.
m-detroit-techno|movement|Detroit techno||detroit||Kraftwerk and Parliament, filtered through Detroit radio and three school friends from Belleville.
m-french-house|movement|French house||paris||Filtered disco loops out of Paris in the mid-1990s.
m-hiphop-origins|movement|The origins of hip-hop||new-york||Bronx block parties, two copies of the same record and the break extended by hand.
m-soundsystem|movement|Jamaican sound system culture||kingston||Mobile sound systems, dub plates, versions and the deejay talking over the riddim.
m-dub|movement|Dub||kingston||The mixing desk as an instrument: drop-outs, echo and the version.
m-golden-age|movement|Golden-age East Coast hip-hop||new-york||Sample-based New York rap, roughly 1987 to 1997.
m-native-tongues|movement|Native Tongues||new-york||A loose collective of jazz-minded, playful New York groups.
m-soulquarians|movement|The Soulquarians||||A late-1990s collective orbiting Electric Lady Studios.
m-bay-rap|movement|Bay Area hip-hop||bay-area||Independent, funk-rooted and regionally proud, from Oakland to Vallejo.
m-hyphy|movement|Hyphy||bay-area||Mid-2000s Bay Area: uptempo, elastic, built for sideshows.
m-southern|movement|Southern hip-hop||||Houston, Atlanta, Memphis and New Orleans, each with its own tempo.
m-mixtape|movement|The mixtape era||||Free full-length tapes distributed online, roughly 2005 to 2013.
m-jb-funk|movement|James Brown and the architecture of funk||||Every instrument a drum, everything on the One.
m-pfunk|movement|P-Funk||detroit||Parliament and Funkadelic: one band, two names, a cosmology.
m-rare-groove|movement|Rare groove and jazz-funk||||1970s soul-jazz and funk rediscovered by DJs and samplers.
m-boogie|movement|Boogie||||Post-disco club soul, around 1979 to 1984: slower, synth bass, drum machines creeping in.
m-postpunk|movement|Downtown New York post-punk||new-york||Punk bands that learned to dance, on the same floors as hip-hop and disco.
m-funk-rock|movement|Funk rock||||Rock bands with rhythm sections raised on funk.
m-alt-rock|movement|1990s alternative rock
m-jam|movement|Psychedelic and jam-oriented rock
m-afrobeat|movement|Afrobeat||nigeria||Fela Kuti and Tony Allen's fusion of highlife, jazz and James Brown funk.
m-highlife|movement|Highlife and Ghanaian funk||ghana
m-salsa|movement|New York salsa||new-york||The Fania era: Cuban forms, Puerto Rican voices, New York attitude.
m-reggaeton|movement|Reggaeton||puerto-rico||Jamaican dembow, by way of Panama, rebuilt in Puerto Rico.
m-brazil|movement|Brazilian soul and funk||brazil
m-merengue|movement|Merengue||dominican-republic
pir|label|Philadelphia International Records||philadelphia|m-philly|Founded by Gamble and Huff in 1971.
salsoul|label|Salsoul Records||new-york|m-disco|New York label that hired Philadelphia's rhythm section and issued the first commercial 12-inch single.
west-end|label|West End Records||new-york|m-disco,m-garage|The label most closely tied to the Paradise Garage sound.
prelude|label|Prelude Records||new-york|m-boogie
trax|label|Trax Records||chicago|m-chicago-house
strictly-rhythm|label|Strictly Rhythm||new-york|m-garage
def-mix|label|Def Mix Productions|production company|new-york|m-garage|Judy Weinstein's production stable: Morales, Knuckles and Satoshi Tomiie.
maw-records|label|MAW Records||new-york|m-garage
fania|label|Fania Records||new-york|m-salsa
curtom|label|Curtom Records||chicago||Curtis Mayfield's own label.
motown|label|Motown||detroit
king-records|label|King Records
westbound|label|Westbound Records||detroit|m-pfunk
casablanca|label|Casablanca Records
tommy-boy|label|Tommy Boy Records||new-york
sugar-hill|label|Sugar Hill Records||new-jersey|m-hiphop-origins
def-jam|label|Def Jam Recordings||new-york
stones-throw|label|Stones Throw Records||los-angeles
roule|label|Roulé||paris|m-french-house|Thomas Bangalter's label.
transmat|label|Transmat||detroit|m-detroit-techno
metroplex|label|Metroplex||detroit|m-detroit-techno
99-records|label|99 Records||new-york|m-postpunk
sleeping-bag|label|Sleeping Bag Records||new-york
blue-note|label|Blue Note Records
thizz|label|Thizz Entertainment||bay-area|m-hyphy
sick-wid-it|label|Sick Wid It Records||bay-area|m-bay-rap
cash-money|label|Cash Money Records||new-orleans|m-southern
rap-a-lot|label|Rap-A-Lot Records||houston|m-southern
sigma-sound|studio|Sigma Sound Studios||philadelphia|m-philly|Opened by engineer Joe Tarsia in 1968 at 212 North 12th Street.
electric-lady|studio|Electric Lady Studios||new-york|m-soulquarians|Built for Jimi Hendrix; home base for the Soulquarians sessions.
compass-point|studio|Compass Point Studios||||Chris Blackwell's studio in Nassau, with Sly and Robbie as the house rhythm section.
black-ark|studio|Black Ark||kingston|m-dub|Lee Perry's four-track studio.
king-tubbys|studio|King Tubby's studio||kingston|m-dub
musicland|studio|Musicland Studios||germany||Giorgio Moroder's Munich studio.
power-station|studio|Power Station||new-york
a-touch-of-jazz|studio|A Touch of Jazz||philadelphia||DJ Jazzy Jeff's studio and production house.
paradise-garage|venue|Paradise Garage||new-york|m-garage,m-disco|84 King Street, 1977 to 1987. Larry Levan's room.
the-loft|venue|The Loft||new-york|m-disco|David Mancuso's invitation-only parties, from 1970.
the-gallery|venue|The Gallery||new-york|m-disco|Nicky Siano's club, where Levan and Knuckles both worked.
continental-baths|venue|Continental Baths||new-york|m-disco
the-warehouse|venue|The Warehouse||chicago|m-chicago-house|206 South Jefferson. The club that gave house music its name.
music-box|venue|The Music Box||chicago|m-chicago-house
zanzibar|venue|Club Zanzibar||new-jersey|m-garage
afrika-shrine|venue|Afrika Shrine||nigeria|m-afrobeat
hot97|station|Hot 97 (WQHT)||new-york|m-golden-age
wbls|station|WBLS||new-york
wbmx|station|WBMX and the Hot Mix 5||chicago|m-chicago-house
wgpr|station|WGPR and the Electrifying Mojo||detroit|m-detroit-techno
gamble-huff|group|Gamble & Huff|producer,songwriter|philadelphia|m-philly|Kenny Gamble and Leon Huff, writers, producers and founders of Philadelphia International.
thom-bell|person|Thom Bell|producer,arranger|philadelphia|m-philly
mfsb|group|MFSB|house band|philadelphia|m-philly,m-disco|The Sigma Sound house band, thirty-plus players deep.
earl-young|person|Earl Young|drummer|philadelphia|m-philly,m-disco|His four-on-the-floor kick with an open hi-hat is widely cited as the template for the disco beat.
ronnie-baker|person|Ronnie Baker|bassist,producer|philadelphia|m-philly
norman-harris|person|Norman Harris|guitarist,producer,arranger|philadelphia|m-philly
bhy|group|Baker-Harris-Young|rhythm section,producer|philadelphia|m-philly,m-disco
vince-montana|person|Vincent Montana Jr.|vibraphonist,arranger,producer|philadelphia|m-philly,m-disco
larry-gold|person|Larry Gold|cellist,string arranger|philadelphia|m-philly|MFSB cellist who went on to arrange strings for a later generation of Philadelphia records.
joe-tarsia|person|Joe Tarsia|engineer|philadelphia|m-philly
dexter-wansel|artist|Dexter Wansel|keyboardist,producer,songwriter|philadelphia|m-philly
bunny-sigler|person|Bunny Sigler|producer,songwriter|philadelphia|m-philly
mcfadden-whitehead|group|McFadden & Whitehead|songwriter,producer|philadelphia|m-philly
tom-moulton|person|Tom Moulton|remixer|new-york|m-disco|Pioneer of the extended mix and of the 12-inch single as a format.
walter-gibbons|person|Walter Gibbons|DJ,remixer|new-york|m-disco,m-garage
harold-melvin|group|Harold Melvin & the Blue Notes|vocal group|philadelphia|m-philly
teddy|artist|Teddy Pendergrass|singer|philadelphia|m-philly
ojays|group|The O'Jays|vocal group||m-philly
billy-paul|artist|Billy Paul|singer|philadelphia|m-philly
trammps|group|The Trammps||philadelphia|m-philly,m-disco
first-choice|group|First Choice|vocal group|philadelphia|m-disco
loleatta|artist|Loleatta Holloway|singer||m-disco
double-exposure|group|Double Exposure|vocal group|philadelphia|m-disco
salsoul-orch|group|The Salsoul Orchestra||philadelphia|m-disco
instant-funk|group|Instant Funk||philadelphia|m-disco
jones-girls|group|The Jones Girls|vocal group||m-philly
jean-carn|artist|Jean Carn|singer||m-philly
peoples-choice|group|People's Choice||philadelphia|m-philly
stylistics|group|The Stylistics|vocal group|philadelphia|m-philly
spinners|group|The Spinners|vocal group||m-philly
sister-sledge|group|Sister Sledge|vocal group|philadelphia|m-disco
evelyn-king|artist|Evelyn "Champagne" King|singer|philadelphia|m-disco,m-boogie
david-bowie|artist|David Bowie
lee-andrews|group|Lee Andrews & the Hearts|doo-wop group|philadelphia||Lee Andrews was Questlove's father.
questlove|person|Questlove|drummer,producer|philadelphia|m-soulquarians
the-roots|group|The Roots||philadelphia|m-soulquarians
jazzy-jeff|artist|DJ Jazzy Jeff|DJ,producer|philadelphia
jjfp|group|DJ Jazzy Jeff & the Fresh Prince||philadelphia
jill-scott|artist|Jill Scott|singer,songwriter|philadelphia
james-poyser|person|James Poyser|keyboardist,producer|philadelphia|m-soulquarians
schoolly-d|artist|Schoolly D|rapper|philadelphia
bahamadia|artist|Bahamadia|rapper|philadelphia
freeway|artist|Freeway|rapper|philadelphia
just-blaze|person|Just Blaze|producer|new-jersey
meek-mill|artist|Meek Mill|rapper|philadelphia|m-mixtape
chic|group|Chic||new-york|m-disco
nile-rodgers|person|Nile Rodgers|guitarist,producer|new-york|m-disco
moroder|artist|Giorgio Moroder|producer|germany|m-disco
donna-summer|artist|Donna Summer|singer||m-disco
mancuso|person|David Mancuso|DJ|new-york|m-disco
nicky-siano|person|Nicky Siano|DJ|new-york|m-disco
larry-levan|person|Larry Levan|DJ,remixer,producer|new-york|m-garage,m-disco
frankie-knuckles|artist|Frankie Knuckles|DJ,producer,remixer|chicago|m-chicago-house
francois-k|person|François Kevorkian|DJ,remixer|new-york|m-disco,m-garage
arthur-russell|artist|Arthur Russell|cellist,producer|new-york|m-disco,m-postpunk
patrick-adams|person|Patrick Adams|producer,arranger|new-york|m-disco
taana-gardner|artist|Taana Gardner|singer|new-york|m-garage
gwen-guthrie|artist|Gwen Guthrie|singer,songwriter||m-garage,m-boogie
peech-boys|group|NYC Peech Boys||new-york|m-garage
loose-joints|group|Loose Joints||new-york|m-disco
dinosaur-l|group|Dinosaur L||new-york|m-postpunk
inner-life|group|Inner Life||new-york|m-disco,m-garage
d-train|group|D Train||new-york|m-boogie
sylvester|artist|Sylvester|singer|bay-area|m-disco
patrick-cowley|person|Patrick Cowley|synthesist,remixer|bay-area|m-disco
esg|group|ESG||new-york|m-postpunk
liquid-liquid|group|Liquid Liquid||new-york|m-postpunk
manuel-gottsching|artist|Manuel Göttsching|guitarist|germany
manu-dibango|artist|Manu Dibango|saxophonist
eddie-kendricks|artist|Eddie Kendricks|singer
sly-robbie|group|Sly & Robbie|rhythm section,producer|kingston|m-dub
grace-jones|artist|Grace Jones
tom-tom-club|group|Tom Tom Club||new-york|m-postpunk
talking-heads|group|Talking Heads||new-york|m-postpunk
blondie|group|Blondie||new-york|m-postpunk
the-clash|group|The Clash
bernie-worrell|person|Bernie Worrell|keyboardist||m-pfunk
jamie-principle|artist|Jamie Principle|singer,songwriter|chicago|m-chicago-house
marshall-jefferson|artist|Marshall Jefferson|producer|chicago|m-chicago-house
larry-heard|artist|Larry Heard (Mr. Fingers)|producer|chicago|m-chicago-house
jesse-saunders|artist|Jesse Saunders|DJ,producer|chicago|m-chicago-house
phuture|group|Phuture||chicago|m-chicago-house
ron-hardy|person|Ron Hardy|DJ|chicago|m-chicago-house
farley|artist|Farley "Jackmaster" Funk|DJ,producer|chicago|m-chicago-house
ten-city|group|Ten City||chicago|m-chicago-house,m-garage
robert-owens|artist|Robert Owens|singer|chicago|m-chicago-house
lil-louis|artist|Lil Louis|DJ,producer|chicago|m-chicago-house
ralphi-rosario|artist|Ralphi Rosario|DJ,producer|chicago|m-chicago-house
david-morales|artist|David Morales|DJ,producer,remixer|new-york|m-garage
maw|group|Masters at Work|producer,remixer|new-york|m-garage
louie-vega|artist|Louie Vega|DJ,producer|new-york|m-garage
kenny-dope|artist|Kenny "Dope" Gonzalez|DJ,producer|new-york|m-garage
nuyorican-soul|group|Nuyorican Soul||new-york|m-garage
india|artist|India|singer|new-york|m-garage,m-salsa
barbara-tucker|artist|Barbara Tucker|singer|new-york|m-garage
todd-terry|artist|Todd Terry|DJ,producer|new-york|m-garage
kerri-chandler|artist|Kerri Chandler|DJ,producer|new-jersey|m-garage
tony-humphries|person|Tony Humphries|DJ|new-jersey|m-garage
romanthony|artist|Romanthony|singer,producer|new-jersey|m-garage
todd-edwards|artist|Todd Edwards|producer|new-jersey|m-garage
mariah-carey|artist|Mariah Carey|singer
chi-lites|group|The Chi-Lites|vocal group|chicago
rare-pleasure|group|Rare Pleasure
daft-punk|group|Daft Punk||paris|m-french-house
thomas-bangalter|person|Thomas Bangalter|producer|paris|m-french-house
stardust|group|Stardust||paris|m-french-house
cassius|group|Cassius||paris|m-french-house
modjo|group|Modjo||paris|m-french-house
st-germain|artist|St Germain||paris|m-french-house
motorbass|group|Motorbass||paris|m-french-house
kraftwerk|group|Kraftwerk||germany
juan-atkins|artist|Juan Atkins|producer|detroit|m-detroit-techno
cybotron|group|Cybotron||detroit|m-detroit-techno
model-500|group|Model 500||detroit|m-detroit-techno
derrick-may|artist|Derrick May|producer|detroit|m-detroit-techno
kevin-saunderson|person|Kevin Saunderson|producer|detroit|m-detroit-techno
inner-city|group|Inner City||detroit|m-detroit-techno
mojo|person|The Electrifying Mojo|radio DJ|detroit|m-detroit-techno
moodymann|artist|Moodymann|producer|detroit
carl-craig|artist|Carl Craig|producer|detroit|m-detroit-techno
jeff-mills|artist|Jeff Mills|DJ,producer|detroit|m-detroit-techno
amp-fiddler|person|Amp Fiddler|keyboardist|detroit|m-pfunk
bambaataa|artist|Afrika Bambaataa|DJ|new-york|m-hiphop-origins
james-brown|artist|James Brown|singer,bandleader,producer||m-jb-funk
clyde-stubblefield|person|Clyde Stubblefield|drummer||m-jb-funk
bootsy|artist|Bootsy Collins|bassist||m-jb-funk,m-pfunk
fred-wesley|person|Fred Wesley|trombonist||m-jb-funk,m-pfunk
maceo|person|Maceo Parker|saxophonist||m-jb-funk,m-pfunk
jbs|group|The J.B.'s|band||m-jb-funk
lyn-collins|artist|Lyn Collins|singer||m-jb-funk
bobby-byrd|artist|Bobby Byrd|singer||m-jb-funk
george-clinton|artist|George Clinton|bandleader,producer||m-pfunk
parliament|group|Parliament||detroit|m-pfunk
funkadelic|group|Funkadelic||detroit|m-pfunk
zapp|group|Zapp
sly-family|group|Sly & the Family Stone||bay-area
larry-graham|person|Larry Graham|bassist|bay-area
tower-of-power|group|Tower of Power||bay-area
betty-davis|artist|Betty Davis|singer,songwriter
curtis|artist|Curtis Mayfield|singer,songwriter,producer|chicago
leroy-hutson|artist|Leroy Hutson|singer,producer,songwriter|chicago
donny-hathaway|artist|Donny Hathaway|singer,keyboardist|chicago
marvin|artist|Marvin Gaye|singer|detroit
leon-ware|person|Leon Ware|songwriter,producer
roy-ayers|artist|Roy Ayers|vibraphonist,producer||m-rare-groove
ramp|group|RAMP|||m-rare-groove
mizell|group|The Mizell Brothers|producer||m-rare-groove|Larry and Fonce Mizell, architects of Blue Note's mid-1970s jazz-funk.
donald-byrd|artist|Donald Byrd|trumpeter||m-rare-groove
bobbi-humphrey|artist|Bobbi Humphrey|flautist||m-rare-groove
johnny-hammond|artist|Johnny Hammond|organist||m-rare-groove
meters|group|The Meters||new-orleans
ohio-players|group|Ohio Players
cymande|group|Cymande|||m-rare-groove
kool-gang|group|Kool & the Gang||new-jersey
gil-scott-heron|artist|Gil Scott-Heron|poet,singer
bob-james|artist|Bob James|keyboardist||m-rare-groove
incredible-bongo-band|group|Incredible Bongo Band
isaac-hayes|artist|Isaac Hayes||memphis
willie-hutch|artist|Willie Hutch|singer,songwriter
mtume|group|Mtume|||m-boogie
shuggie-otis|artist|Shuggie Otis|guitarist,songwriter|los-angeles
hendrix|artist|Jimi Hendrix|guitarist||m-jam
kool-herc|person|DJ Kool Herc|DJ|new-york|m-hiphop-origins|Born in Kingston, raised in the Bronx. His 1973 party at 1520 Sedgwick Avenue is hip-hop's customary starting point.
grandmaster-flash|artist|Grandmaster Flash|DJ|new-york|m-hiphop-origins
melle-mel|artist|Grandmaster Melle Mel|rapper|new-york|m-hiphop-origins
sugarhill-gang|group|The Sugarhill Gang||new-jersey|m-hiphop-origins
run-dmc|group|Run-DMC||new-york|m-golden-age
rick-rubin|person|Rick Rubin|producer|new-york
public-enemy|group|Public Enemy||new-york|m-golden-age
eric-b-rakim|group|Eric B. & Rakim||new-york|m-golden-age
beastie-boys|group|Beastie Boys||new-york
dust-brothers|group|The Dust Brothers|producer|los-angeles
de-la-soul|group|De La Soul||new-york|m-native-tongues
atcq|group|A Tribe Called Quest||new-york|m-native-tongues
q-tip|person|Q-Tip|rapper,producer|new-york|m-native-tongues,m-soulquarians
jungle-brothers|group|Jungle Brothers||new-york|m-native-tongues
j-dilla|artist|J Dilla|producer|detroit|m-soulquarians
slum-village|group|Slum Village||detroit
pharcyde|group|The Pharcyde||los-angeles
common|artist|Common|rapper|chicago|m-soulquarians
erykah-badu|artist|Erykah Badu|singer||m-soulquarians
dangelo|artist|D'Angelo|singer,multi-instrumentalist||m-soulquarians
roy-hargrove|person|Roy Hargrove|trumpeter||m-soulquarians
mos-def|artist|Mos Def|rapper|new-york|m-soulquarians
madlib|artist|Madlib|producer|los-angeles
madvillain|group|Madvillain
biggie|artist|The Notorious B.I.G.|rapper|new-york|m-golden-age
nas|artist|Nas|rapper|new-york|m-golden-age
dj-premier|person|DJ Premier|producer|new-york|m-golden-age
gang-starr|group|Gang Starr||new-york|m-golden-age
pete-rock|group|Pete Rock & C.L. Smooth||new-york|m-golden-age
wu-tang|group|Wu-Tang Clan||new-york|m-golden-age
mobb-deep|group|Mobb Deep||new-york|m-golden-age
mop|group|M.O.P.||new-york|m-golden-age
missy|artist|Missy Elliott|rapper,producer
timbaland|person|Timbaland|producer
too-short|artist|Too $hort|rapper|bay-area|m-bay-rap
e40|artist|E-40|rapper|bay-area|m-bay-rap,m-hyphy
mac-dre|artist|Mac Dre|rapper|bay-area|m-bay-rap,m-hyphy
keak|artist|Keak da Sneak|rapper|bay-area|m-hyphy
federation|group|The Federation||bay-area|m-hyphy
rick-rock|person|Rick Rock|producer|bay-area|m-hyphy
luniz|group|Luniz||bay-area|m-bay-rap
digital-underground|group|Digital Underground||bay-area|m-bay-rap
souls-of-mischief|group|Souls of Mischief||bay-area|m-bay-rap
del|artist|Del the Funky Homosapien|rapper|bay-area|m-bay-rap
dan-the-automator|person|Dan the Automator|producer|bay-area
deltron|group|Deltron 3030||bay-area
dj-shadow|artist|DJ Shadow|DJ,producer|bay-area
lil-jon|artist|Lil Jon|producer,rapper|atlanta|m-southern
saweetie|artist|Saweetie|rapper|bay-area
outkast|group|OutKast||atlanta|m-southern
ugk|group|UGK||houston|m-southern
geto-boys|group|Geto Boys||houston|m-southern
dj-screw|artist|DJ Screw|DJ|houston|m-southern
three-6|group|Three 6 Mafia||memphis|m-southern
juvenile|artist|Juvenile|rapper|new-orleans|m-southern
mannie-fresh|person|Mannie Fresh|producer|new-orleans|m-southern
wiz-khalifa|artist|Wiz Khalifa|rapper||m-mixtape
big-krit|artist|Big K.R.I.T.|rapper,producer||m-mixtape,m-southern
dr-dre|artist|Dr. Dre|producer,rapper|los-angeles
gorillaz|group|Gorillaz
mmj|group|My Morning Jacket|||m-jam
jim-james|person|Jim James|singer,guitarist||m-jam
moon-taxi|group|Moon Taxi|||m-jam
ccr|group|Creedence Clearwater Revival||bay-area
primus|group|Primus||bay-area|m-funk-rock,m-alt-rock
les-claypool|person|Les Claypool|bassist|bay-area|m-funk-rock
alice-in-chains|group|Alice in Chains||seattle|m-alt-rock
rhcp|group|Red Hot Chili Peppers||los-angeles|m-funk-rock,m-alt-rock
ratm|group|Rage Against the Machine||los-angeles|m-alt-rock
beck|artist|Beck||los-angeles|m-alt-rock
fishbone|group|Fishbone||los-angeles|m-funk-rock
grateful-dead|group|Grateful Dead||bay-area|m-jam
santana|group|Santana||bay-area|m-jam
lou-reed|artist|Lou Reed||new-york
fela|artist|Fela Kuti|bandleader,saxophonist,keyboardist|nigeria|m-afrobeat
tony-allen|artist|Tony Allen|drummer|nigeria|m-afrobeat|Fela's drummer and musical director until 1979; co-architect of the Afrobeat rhythm.
william-onyeabor|artist|William Onyeabor||nigeria
ebo-taylor|artist|Ebo Taylor|guitarist,bandleader|ghana|m-highlife
osibisa|group|Osibisa|||m-highlife
willie-colon|artist|Willie Colón|trombonist,bandleader,producer|new-york|m-salsa
hector-lavoe|artist|Héctor Lavoe|singer|puerto-rico|m-salsa
ruben-blades|artist|Rubén Blades|singer,songwriter|panama|m-salsa
eddie-palmieri|artist|Eddie Palmieri|pianist,bandleader|new-york|m-salsa
ray-barretto|artist|Ray Barretto|conguero,bandleader|new-york|m-salsa
joe-bataan|artist|Joe Bataan|singer,bandleader|new-york|m-salsa
tito-puente|artist|Tito Puente|timbalero,bandleader|new-york
celia-cruz|artist|Celia Cruz|singer||m-salsa
juan-luis-guerra|artist|Juan Luis Guerra|singer,songwriter|dominican-republic|m-merengue
shabba|artist|Shabba Ranks|deejay|kingston
steely-clevie|group|Steely & Clevie|producer,rhythm section|kingston
el-general|artist|El General||panama|m-reggaeton
dj-playero|person|DJ Playero|DJ,producer|puerto-rico|m-reggaeton
tego|artist|Tego Calderón|rapper|puerto-rico|m-reggaeton
daddy-yankee|artist|Daddy Yankee||puerto-rico|m-reggaeton
luny-tunes|group|Luny Tunes|producer|puerto-rico|m-reggaeton
ivy-queen|artist|Ivy Queen||puerto-rico|m-reggaeton
king-tubby|person|King Tubby|engineer,sound system operator|kingston|m-dub,m-soundsystem
lee-perry|artist|Lee "Scratch" Perry|producer|kingston|m-dub
augustus-pablo|artist|Augustus Pablo|melodica player,producer|kingston|m-dub
u-roy|artist|U-Roy|deejay|kingston|m-soundsystem
junior-murvin|artist|Junior Murvin|singer|kingston
sister-nancy|artist|Sister Nancy|deejay|kingston
wayne-smith|artist|Wayne Smith|singer|kingston
king-jammy|person|King Jammy|producer|kingston|m-soundsystem
tim-maia|artist|Tim Maia|singer|brazil|m-brazil
jorge-ben|artist|Jorge Ben|singer,guitarist|brazil|m-brazil
banda-black-rio|group|Banda Black Rio||brazil|m-brazil
marcos-valle|artist|Marcos Valle|singer,songwriter|brazil|m-brazil
azymuth|group|Azymuth||brazil|m-brazil
arthur-verocai|artist|Arthur Verocai|arranger,composer|brazil|m-brazil
gilberto-gil|artist|Gilberto Gil|singer,songwriter|brazil|m-brazil
`;
