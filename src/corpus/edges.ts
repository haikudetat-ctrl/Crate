// Explicit relationships (credits on recordings/albums are derived automatically in index.ts).
// Format: a>rel>b|note|flags      flags: "~" inferred (not documented), "?" lower confidence
// Every edge is curator-entered and unverified against a provider unless data/verification says otherwise.
export const EDGES = `
gamble-huff>founded>pir
joe-tarsia>founded>sigma-sound
mfsb>resident_at>sigma-sound|The studio's house band.
earl-young>member_of>mfsb
ronnie-baker>member_of>mfsb
norman-harris>member_of>mfsb
vince-montana>member_of>mfsb
larry-gold>member_of>mfsb|Cellist in the MFSB string section.
earl-young>member_of>bhy
ronnie-baker>member_of>bhy
norman-harris>member_of>bhy
earl-young>member_of>trammps|Founder, drummer and bass vocalist.
vince-montana>member_of>salsoul-orch|Founder, arranger and conductor.
bhy>collab>salsoul|Philadelphia's core rhythm section moved its work to the New York label in the mid-1970s.
earl-young>performed_on>love-i-lost|Drums.
earl-young>performed_on>bad-luck|Drums.
earl-young>performed_on>disco-inferno|Drums.
earl-young>performed_on>ten-percent|Drums.
mfsb>performed_on>love-i-lost
mfsb>performed_on>for-the-love-of-money
mfsb>performed_on>back-stabbers
mfsb>performed_on>me-and-mrs-jones
joe-tarsia>engineered>for-the-love-of-money
teddy>member_of>harold-melvin|Lead singer until 1976.
wake-up-everybody>written_by>mcfadden-whitehead
dexter-wansel>member_of>mfsb|Keyboards in the later line-up.|?
larry-gold>collab>the-roots|String arrangements on Roots albums.
larry-gold>collab>jill-scott|String arrangements.|?
questlove>member_of>the-roots
james-poyser>collab>the-roots|Keyboards and production across their catalog.
lee-andrews>family_of>questlove|Lee Andrews was Questlove's father.
jazzy-jeff>member_of>jjfp
jazzy-jeff>founded>a-touch-of-jazz
jazzy-jeff>performed_on>next-movement|Scratches.
jazzy-jeff>collab>nuyorican-soul|Appears on the Nuyorican Soul album (Jazzy Jeff's Theme).|?
you-got-me>written_by>jill-scott|Co-writer.
wake-up-roots>covers>wake-up-everybody
jim-james>member_of>mmj
evelyn-king>discovered_at>sigma-sound|Discovered while working as a cleaner at the studio.
nile-rodgers>member_of>chic
tom-moulton>remixed>love-is-message
walter-gibbons>remixed>ten-percent
walter-gibbons>remixed>hit-and-run
frankie-knuckles>remixed>let-no-man|1983 remix.
larry-levan>remixed>got-my-mind
larry-levan>remixed>heartbeat
larry-levan>remixed>is-it-all-over
larry-levan>remixed>aint-no-mountain
larry-levan>remixed>padlock
francois-k>remixed>go-bang
francois-k>remixed>youre-the-one
patrick-cowley>remixed>i-feel-love
patrick-cowley>performed_on>mighty-real|Synthesizers.
david-morales>remixed>fantasy-morales
sly-robbie>performed_on>padlock|Rhythm section.
sly-robbie>performed_on>pull-up|Rhythm section.
sly-robbie>resident_at>compass-point|Core of the studio's house band, the Compass Point All Stars.
loleatta>performed_on>runaway-so|Lead vocal.
vince-montana>performed_on>runaway-ns|Arranged and played on the remake of his own song.
runaway-ns>covers>runaway-so
larry-levan>resident_at>paradise-garage
frankie-knuckles>resident_at>the-warehouse|Resident DJ from 1977 to 1982.
mancuso>founded>the-loft
nicky-siano>founded>the-gallery
ron-hardy>resident_at>music-box
tony-humphries>resident_at>zanzibar
larry-levan>worked_at>continental-baths|DJ in the early 1970s.
frankie-knuckles>worked_at>continental-baths|DJ alongside Levan in the early 1970s.
larry-levan>worked_at>the-gallery
frankie-knuckles>worked_at>the-gallery
frankie-knuckles>from>new-york|Born in the Bronx; moved to Chicago in 1977.
frankie-knuckles>collab>larry-levan|Friends since their teens, they learned the craft together in New York.
frankie-knuckles>member_of>def-mix
david-morales>member_of>def-mix
david-morales>influenced_by>larry-levan|Morales guested at the Paradise Garage early in his career.|?
love-is-message>anthem_at>paradise-garage
love-is-message>anthem_at>the-loft
soul-makossa>anthem_at>the-loft|David Mancuso broke the record in New York from an import copy.
girl-you-need>anthem_at>the-loft
the-bottle-bataan>anthem_at>the-loft|?
heartbeat>anthem_at>paradise-garage
e2-e4>anthem_at>paradise-garage
moody>anthem_at>paradise-garage
let-no-man>anthem_at>the-warehouse|?
arthur-russell>member_of>loose-joints
arthur-russell>member_of>dinosaur-l
bernie-worrell>member_of>parliament
bernie-worrell>member_of>funkadelic
bernie-worrell>collab>talking-heads|Joined the expanded touring band in 1980.
bernie-worrell>collab>les-claypool|Colonel Claypool's Bucket of Bernie Brains (2004).
bernie-worrell>performed_on>flash-light|Minimoog bass.
les-claypool>member_of>primus
les-claypool>influenced_by>larry-graham|Claypool names Graham as a formative bass influence.
larry-graham>member_of>sly-family
larry-graham>performed_on>thank-you|Slap bass.
betty-davis>collab>larry-graham|Graham played on her 1973 debut.
bootsy>member_of>jbs|1970 to 1971.
bootsy>member_of>parliament
bootsy>member_of>funkadelic
fred-wesley>member_of>jbs
fred-wesley>member_of>parliament|Joined in 1975 as part of the Horny Horns.
maceo>member_of>jbs
maceo>member_of>parliament|Joined in 1975 as part of the Horny Horns.
clyde-stubblefield>performed_on>funky-drummer|Drums.
clyde-stubblefield>performed_on>cold-sweat|Drums.
bootsy>performed_on>sex-machine|Bass.
james-brown>founded>jbs
george-clinton>founded>parliament
george-clinton>founded>funkadelic
george-clinton>collab>rhcp|Produced their 1985 album Freaky Styley.
amp-fiddler>member_of>parliament|P-Funk keyboardist from the mid-1980s.
amp-fiddler>collab>j-dilla|Taught the teenage Dilla to use the MPC and introduced him to Q-Tip.
amp-fiddler>collab>moodymann
funkadelic>influenced_by>hendrix|Maggot Brain-era Funkadelic took Hendrix's guitar language into a funk band.
derrick-may>influenced_by>kraftwerk|May's own description of techno: George Clinton and Kraftwerk stuck in an elevator.
derrick-may>influenced_by>george-clinton|See the elevator quote.
juan-atkins>influenced_by>kraftwerk
juan-atkins>influenced_by>parliament
juan-atkins>member_of>cybotron
juan-atkins>member_of>model-500
juan-atkins>influenced_by>mojo|Mojo's radio show mixed Kraftwerk, Parliament and Prince for a generation of Detroit teenagers.
derrick-may>influenced_by>mojo
kevin-saunderson>influenced_by>mojo
kevin-saunderson>member_of>inner-city
derrick-may>collab>frankie-knuckles|May sold Knuckles a Roland TR-909 on a trip to Chicago.
derrick-may>collab>juan-atkins|Belleville school friends.
kevin-saunderson>collab>juan-atkins|Belleville school friends.
planet-rock>interpolates>trans-europe
bambaataa>influenced_by>kraftwerk
bambaataa>influenced_by>kool-herc
grandmaster-flash>influenced_by>kool-herc
bbe>interpolates>trans-europe|A homage to Kraftwerk from a hip-hop producer raised on Detroit radio.
think-twice-dilla>covers>think-twice
lose-control>samples>clear
work-it>samples>peter-piper
peter-piper>samples>take-me-mardi-gras
rappers-delight>interpolates>good-times|The Sugar Hill house band replayed the Chic groove.
adventures-wheels>samples>good-times
adventures-wheels>samples>apache
white-lines>interpolates>cavern
lady>samples>chic|The guitar loop comes from Chic's Soup for One.
daft-punk>influenced_by>romanthony|Named in Teachers.
daft-punk>influenced_by>todd-edwards|Named in Teachers; later a collaborator.
daft-punk>influenced_by>louie-vega|Named in Teachers.
daft-punk>influenced_by>kenny-dope|Named in Teachers.
daft-punk>influenced_by>george-clinton|Named in Teachers.
daft-punk>influenced_by>moroder
thomas-bangalter>member_of>daft-punk
thomas-bangalter>member_of>stardust
needin-u>samples>my-first-mistake
needin-u>samples>let-me-down-easy
louie-vega>member_of>maw
kenny-dope>member_of>maw
maw>member_of>nuyorican-soul|Nuyorican Soul is Masters at Work's live-band project.
louie-vega>family_of>hector-lavoe|Lavoe was Vega's uncle.
maw-expensive>covers>expensive-shit
ill-house-you>samples>can-you-party
love-cant-turn>covers>isaac-hayes|A reworking of Hayes's I Can't Turn Around.
farley>member_of>wbmx|One of the Hot Mix 5 radio DJs.
ralphi-rosario>member_of>wbmx|One of the Hot Mix 5 radio DJs.
m-disco>influenced_by>m-philly|The Philadelphia rhythm section supplied disco's beat and much of its early repertoire.
m-garage>influenced_by>m-disco
m-chicago-house>influenced_by>m-disco|House began as Chicago DJs re-editing and extending disco records.
m-chicago-house>influenced_by>m-philly|Philadelphia and Salsoul records were core Warehouse repertoire.
m-detroit-techno>influenced_by>m-chicago-house
m-detroit-techno>influenced_by>m-pfunk
m-french-house>influenced_by>m-chicago-house
m-french-house>influenced_by>m-disco
m-disco>influenced_by>m-dub|The disco remix borrowed the Jamaican idea of the version: strip the track down, rebuild it at the desk.
m-hiphop-origins>influenced_by>m-soundsystem|Kool Herc brought the Jamaican sound system model to the Bronx.
m-hiphop-origins>influenced_by>m-jb-funk|The break, the raw material of early hip-hop, is largely a James Brown invention.
m-afrobeat>influenced_by>m-jb-funk
m-afrobeat>influenced_by>m-highlife
m-bay-rap>influenced_by>m-pfunk
m-hyphy>influenced_by>m-bay-rap
m-disco>influenced_by>m-salsa|Latin percussion and New York Latin musicians run through early disco.
m-reggaeton>influenced_by>m-soundsystem|Dancehall's dembow rhythm, by way of Panama.
m-soulquarians>influenced_by>m-philly|?
m-dub>influenced_by>m-soundsystem
m-golden-age>influenced_by>m-jb-funk
m-golden-age>influenced_by>m-rare-groove
m-postpunk>influenced_by>m-disco
the-clash>collab>grandmaster-flash|Flash opened for the Clash during their 1981 New York residency at Bond's.
rapture>influenced_by>grandmaster-flash|The lyric name-checks Flash and Fab 5 Freddy.
beastie-boys>influenced_by>m-postpunk|Began in 1981 as a New York hardcore punk band.
kool-herc>from>kingston|Born in Kingston; emigrated to the Bronx in 1967.
kool-herc>influenced_by>m-soundsystem
apache>championed_by>kool-herc
give-it-up>championed_by>kool-herc
bra>championed_by>kool-herc|?
fight-the-power>samples>funky-drummer
rebel-without-pause>samples>funky-drummer
rebel-without-pause>samples>the-grunt
i-know-you-got-soul-ebr>samples>i-know-you-got-soul
let-me-ride>samples>mothership
me-myself-i>samples>knee-deep
humpty-dance>samples>parliament|Built on Parliament's Let's Play House.
parliament>performed_on>gettin-it|Credited feature: Parliament-Funkadelic.
gettin-it>interpolates>id-rather-be-with-you|?
the-ghetto-ts>interpolates>the-ghetto-dh
the-ghetto-dh>written_by>leroy-hutson|Co-writer with Donny Hathaway.
leroy-hutson>collab>curtis|Replaced Mayfield as lead singer of the Impressions, then recorded for Curtom.
curtis>founded>curtom
intl-players>samples>i-choose-you
mind-playing>samples>hung-up-on-my-baby
summertime>samples>summer-madness
can-i-kick-it>samples>walk-wild-side
bonita-applebum>samples>daylight-ramp
juicy>samples>juicy-fruit
tap-in>samples>blow-the-whistle
digital-underground>influenced_by>parliament
del>influenced_by>george-clinton|His debut album is titled I Wish My Brother George Was Here.
del>member_of>deltron
dan-the-automator>member_of>deltron
q-tip>member_of>atcq
j-dilla>member_of>slum-village
j-dilla>collab>q-tip|Partners in the production team The Ummah.
madlib>member_of>madvillain
madlib>collab>j-dilla|Recorded together as Jaylib.
questlove>performed_on>playa-playa|Drums.
questlove>performed_on>didnt-cha-know|?
roy-hargrove>performed_on>spanish-joint|Horns.
james-poyser>performed_on>didnt-cha-know|?
rick-rubin>founded>def-jam
rick-rubin>collab>beastie-boys|Produced Licensed to Ill (1986).
renegades-ratm>covers>bambaataa|A cover of Afrika Bambaataa and Soulsonic Force's 1983 single.
grapevine-ccr>covers>marvin|Best known from Marvin Gaye's 1968 hit version.
oye-como-va-santana>covers>oye-como-va
police-thieves-clash>covers>police-thieves
the-clash>collab>lee-perry|Perry produced their 1977 single Complete Control.
king-tubby>engineered>king-tubby-rockers|Mixed at his studio.
gasolina>influenced_by>dem-bow|Reggaeton's core drum pattern descends from the Dem Bow riddim.
muevelo>influenced_by>dem-bow|?
steely-clevie>performed_on>dem-bow|Built the riddim.
el-general>influenced_by>shabba|Panamanian reggae en español translated Jamaican dancehall hits.
daddy-yankee>collab>dj-playero|Started out on Playero's underground mixtapes in the early 1990s.
che-che-cole>influenced_by>ghana|Based on a Ghanaian children's song.
willie-colon>collab>hector-lavoe|Bandleader and singer, 1967 to 1973.
joe-bataan>namesake>salsoul|The label took its name from Bataan's 1973 album Salsoul.
fela>influenced_by>james-brown|Fela reshaped his music after hearing Brown's funk and encountering Black Power politics in Los Angeles in 1969.
bootsy>influenced_by>fela|Bootsy has described the JB's hearing Fela's band in Lagos in 1970 as a revelation.|?
tony-allen>collab>fela|Drummer and bandleader of Africa 70 until 1979.
fela>founded>afrika-shrine
talking-heads>influenced_by>fela|Remain in Light was built on Afrobeat-style interlocking parts.
water-redhot>covers>water-no-get-enemy
ebo-taylor>collab>fela|Friends and fellow students in London in the early 1960s.|?
soul-makossa>championed_by>mancuso
refavela>influenced_by>nigeria|Written after Gil's trip to the FESTAC festival in Lagos in 1977.
marcos-valle>collab>leon-ware|Songwriting partners in the early 1980s.
moon-taxi>similar>mmj|Both sit between Southern rock, jam-band dynamics and festival-scale choruses.|~
shakedown-street>similar>good-times|A jam band's late-1970s detour into disco tempos.|~
touch-me-2>similar>i-feel-love|A rock band borrowing the sequenced Moroder pulse.|~
highly-suspicious>similar>flash-light|Falsetto, squelch and a one-chord vamp.|~
jerry-race-car>similar>thank-you|Slap and pop bass carrying the riff.|~
born-on-bayou>similar>cissy-strut|Swamp groove: a Bay Area band imagining Louisiana.|~
sabotage>similar>bulls-on-parade|Rap delivery over a live, distorted rhythm section.|~
would>similar>maggot-brain|Minor-key dread and a guitar that sings.|~
zombie>similar>sex-machine|Long vamps on one chord with horns as punctuation.|~
estrelar>similar>youre-the-one|Early-1980s synth bass and handclaps, three thousand miles apart.|~
fantastic-man>similar>da-funk|Home-recorded synth funk with a wobbling lead line.|~
umbabarauma>similar>once-in-lifetime|Chant vocals over interlocking rhythm guitars.|~
`;
