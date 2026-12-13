// LINER NOTES curriculum. Written lessons are curator summaries of well-documented history.
// "sources" lists the standard references the account follows. They were not re-fetched during this
// build, so treat each lesson as "curated, pending line-by-line citation" (see BUILD_LOG.md).
export interface Lesson {
  id: string; title: string; status: 'written' | 'outline'; movements: string[];
  tldr: string; sections: { h: string; p: string[] }[]; listen: string[]; sources: string[];
}

export const LESSONS: Lesson[] = [
  {
    id: 'philly-sound', title: 'The Philadelphia Sound', status: 'written', movements: ['m-philly'],
    tldr: `From 1968 into the late 1970s, a small circle of writers, arrangers and session players working out of Sigma Sound built a soul style with orchestral sweep on top and a relentless rhythm section underneath. Gamble and Huff turned it into a label, Philadelphia International, in 1971. Its drummer's hi-hat pattern became disco's beat, and its records became raw material for house.`,
    sections: [
      { h: 'One room, one band', p: [
        `Engineer Joe Tarsia opened Sigma Sound in 1968 at 212 North 12th Street. Nearly every important Philadelphia session of the next decade used the same pool of players: Earl Young on drums, Ronnie Baker on bass, Norman Harris and Bobby Eli on guitar, Vince Montana on vibraphone, Larry Washington on congas, and Don Renaldo's strings and horns. Collectively they were MFSB.`,
        `Two production camps shared that pool. Thom Bell wrote and arranged for the Delfonics, the Stylistics and the Spinners. Kenny Gamble and Leon Huff wrote for almost everyone else. The consistency of personnel is why records by a dozen different vocal groups sound like chapters of one book.` ] },
      { h: 'The label', p: [
        `Gamble and Huff launched Philadelphia International Records in 1971 with distribution from CBS. In 1972 alone they released the O'Jays' Back Stabbers, Billy Paul's Me and Mrs. Jones and Harold Melvin and the Blue Notes' If You Don't Know Me by Now.`,
        `The catalog ran on two tracks at once: message songs about money, community and betrayal, and records made to move a dance floor. Often, as on For the Love of Money, one song did both.` ] },
      { h: 'The beat that became disco', p: [
        `The Love I Lost (1973) was written as a ballad and sped up in the studio. Earl Young answered with a steady four-on-the-floor kick and an open hi-hat on the off-beats. That pattern is widely cited as the template for the disco beat.`,
        `New York DJs were already listening. MFSB's Love Is the Message became an anthem at the Loft and later the Paradise Garage, and TSOP (1974) went out weekly as the theme to Soul Train.` ] },
      { h: 'Exodus and afterlife', p: [
        `In the mid-1970s Baker, Harris, Young and Montana took much of their work to Salsoul Records in New York. There they made Double Exposure's Ten Percent, issued in 1976 as the first commercially available 12-inch single, and Montana led the Salsoul Orchestra. Chicago DJs leaned on those same records when house music took shape.`,
        `The line continues in Philadelphia itself. MFSB cellist Larry Gold became the string arranger for a later generation of the city's records, the Roots among them, and in 2010 the Roots and John Legend covered Wake Up Everybody.` ] },
    ],
    listen: ['back-stabbers', 'love-i-lost', 'love-is-message', 'for-the-love-of-money', 'bad-luck', 'ten-percent', 'let-no-man', 'wake-up-roots'],
    sources: ['John A. Jackson, A House on Fire: The Rise and Fall of Philadelphia Soul (Oxford University Press, 2004)', 'Tim Lawrence, Love Saves the Day: A History of American Dance Music Culture, 1970-1979 (Duke University Press, 2003)', 'Bill Brewster and Frank Broughton, Last Night a DJ Saved My Life (1999)'],
  },
  {
    id: 'disco-origins', title: 'The origins of disco', status: 'written', movements: ['m-disco'],
    tldr: `Disco began as a way of playing records before it was a kind of record. In early-1970s New York, DJs at private parties and small clubs learned to build a night out of soul, funk, Latin and African imports. The music industry followed the dancers: extended mixes, the 12-inch single and the remix were all invented to serve those rooms.`,
    sections: [
      { h: 'A party in a loft', p: [
        `In February 1970 David Mancuso threw the first of his invitation-only parties in his home at 647 Broadway. The Loft had no liquor license, an audiophile sound system, and a host who played records from start to finish. It became the model for the New York underground.`,
        `Around the same time Francis Grasso, at the Sanctuary, was developing the craft of blending one record into the next in tempo. Nicky Siano opened the Gallery in 1972 and pushed it further. Two of his young helpers were Larry Levan and Frankie Knuckles, who also played together at the Continental Baths.` ] },
      { h: 'The records came from everywhere', p: [
        `There was no disco genre yet, so DJs assembled one. Mancuso found Manu Dibango's Soul Makossa as an import and the demand he created pushed it onto American radio in 1973. Eddie Kendricks' Girl You Need a Change of Mind taught mixers the power of stripping a track to its percussion and rebuilding it. Philadelphia's records supplied the beat.` ] },
      { h: 'The format follows the floor', p: [
        `Tom Moulton, who was not a DJ, began making longer versions of songs for dancers. A mastering session cut onto a 12-inch blank, for lack of smaller discs, revealed how much louder and deeper the wider grooves sounded. In 1976 Salsoul released Walter Gibbons' mix of Ten Percent as the first commercial 12-inch single.`,
        `DJs organized too. In 1975 Mancuso, Steve D'Acquisto and writer Vince Aletti helped found the first record pool, giving labels a direct line to the people who were breaking their records.` ] },
      { h: 'What it led to', p: [
        `By the time the mainstream boom collapsed in 1979, the underground already had its next homes. Levan had the Paradise Garage in New York and Knuckles had the Warehouse in Chicago. Garage and house are what the original idea turned into.` ] },
    ],
    listen: ['girl-you-need', 'soul-makossa', 'love-is-message', 'the-bottle-bataan', 'ten-percent', 'hit-and-run', 'i-feel-love', 'heartbeat'],
    sources: ['Tim Lawrence, Love Saves the Day (Duke University Press, 2003)', 'Bill Brewster and Frank Broughton, Last Night a DJ Saved My Life (1999)', 'Peter Shapiro, Turn the Beat Around: The Secret History of Disco (2005)'],
  },
  {
    id: 'warehouse-house', title: 'The Warehouse and Chicago house', status: 'written', movements: ['m-chicago-house'],
    tldr: `House music is named after a club. Frankie Knuckles moved from New York to Chicago in 1977 to play the Warehouse, where he re-edited disco and Philadelphia records on tape and reinforced them with a drum machine. By the mid-1980s local producers were making their own tracks with cheap Roland boxes, and a regional style had become an export.`,
    sections: [
      { h: 'The room', p: [
        `Promoter Robert Williams opened the Warehouse at 206 South Jefferson in 1977 and first offered the residency to Larry Levan, who stayed in New York. Knuckles took it. The crowd was largely Black and gay, and the music was disco, Philadelphia soul, Salsoul, European imports and anything else that worked.`,
        `As new disco releases dried up after 1979, Knuckles kept the floor going by cutting his own extended edits on reel-to-reel tape and layering drum machine patterns underneath. A local shop, Imports Etc., is said to have filed the records he played under a sign reading "as heard at the Warehouse", soon shortened to house.` ] },
      { h: 'Two DJs, two tempers', p: [
        `Knuckles left in 1982 to open the Power Plant. Ron Hardy took over the successor club, the Music Box, and played faster, louder and rougher, often with the pitch control pushed all the way up. Chicago producers wrote for both rooms.`,
        `Radio spread it. The Hot Mix 5 on WBMX, including Farley "Jackmaster" Funk and Ralphi Rosario, put DJ mixes into homes and cars across the city.` ] },
      { h: 'From tapes to records', p: [
        `Jesse Saunders' On and On (1984) is widely credited as the first house record on vinyl. Jamie Principle's Your Love circulated on tape, played by Knuckles, before it was ever pressed. In 1986 Marshall Jefferson's Move Your Body put piano at the center, and Larry Heard's Can You Feel It defined the deep end of the style.`,
        `In 1987 Phuture's Acid Tracks, produced by Jefferson and first tested by Hardy at the Music Box, turned the Roland TB-303 bass synthesizer into a lead instrument and started acid house.` ] },
      { h: 'Export', p: [
        `British charts took to house almost immediately, with Farley's Love Can't Turn Around a UK hit in 1986. Knuckles returned to New York and joined David Morales at Def Mix. In 2004 the stretch of Jefferson Street outside the old Warehouse was named Frankie Knuckles Way.` ] },
    ],
    listen: ['let-no-man', 'on-and-on', 'your-love', 'mystery-of-love', 'move-your-body', 'can-you-feel-it', 'acid-tracks', 'love-cant-turn', 'tears'],
    sources: ['Bill Brewster and Frank Broughton, Last Night a DJ Saved My Life (1999)', 'Simon Reynolds, Energy Flash: A Journey Through Rave Music and Dance Culture (1998)', 'Pump Up the Volume: The History of House Music (Channel 4 documentary, 2001)'],
  },
  {
    id: 'detroit-techno', title: 'Detroit techno', status: 'written', movements: ['m-detroit-techno'],
    tldr: `Three friends from Belleville, outside Detroit, grew up on a radio DJ who played Kraftwerk next to Parliament. Juan Atkins, Derrick May and Kevin Saunderson took that collision, added what they heard on trips to Chicago, and made electronic dance music that imagined the future of a post-industrial city.`,
    sections: [
      { h: 'The radio', p: [
        `The Electrifying Mojo's late-night shows on Detroit radio ignored format. He played Kraftwerk, Parliament-Funkadelic, Prince and new wave in the same hour, to a largely Black teenage audience. Atkins, May and Saunderson, who met at Belleville High School, were among them.` ] },
      { h: 'Juan Atkins names it', p: [
        `Atkins formed Cybotron with Rik Davis and released Alleys of Your Mind in 1981 and Clear in 1983: electro-funk with Kraftwerk's discipline. He took the word techno from the futurist Alvin Toffler. In 1985, as Model 500, he released No UFO's on his own Metroplex label.` ] },
      { h: 'Three labels, three temperaments', p: [
        `May started Transmat and in 1987 released Strings of Life, an ecstatic record with no bass line. He described the music as George Clinton and Kraftwerk stuck in an elevator with only a sequencer for company. Saunderson was the pop craftsman: as Inner City, with singer Paris Grey, he scored international hits with Big Fun and Good Life in 1988.`,
        `Chicago mattered. The Detroit producers drove over to hear Knuckles and Hardy, and May sold Knuckles a Roland TR-909 drum machine. Detroit's records were cooler, faster and more machine-minded than Chicago's.` ] },
      { h: 'The name sticks, the lineage widens', p: [
        `A 1988 British compilation, Techno! The New Dance Sound of Detroit, fixed the name. A second wave followed: Underground Resistance, Jeff Mills and Carl Craig.`,
        `The city's other musics stayed in conversation with it. J Dilla's B.B.E. is a hip-hop producer's Kraftwerk homage, and in 2018 Jeff Mills recorded with Afrobeat drummer Tony Allen.` ] },
    ],
    listen: ['trans-europe', 'flash-light', 'clear', 'no-ufos', 'strings-of-life', 'good-life', 'bug-in-bassbin', 'bbe'],
    sources: ['Dan Sicko, Techno Rebels: The Renegades of Electronic Funk (1999; revised 2010)', 'Simon Reynolds, Energy Flash (1998)', 'Bill Brewster and Frank Broughton, Last Night a DJ Saved My Life (1999)'],
  },
  {
    id: 'hiphop-origins', title: 'The origins of hip-hop', status: 'written', movements: ['m-hiphop-origins', 'm-soundsystem'],
    tldr: `Hip-hop's founding technique came from Jamaica. Kool Herc, born in Kingston, brought the sound system model to the Bronx and in 1973 began extending the drum breaks of funk records using two copies. Flash refined the technique, Bambaataa widened the record collection, and by 1979 the party had become a record.`,
    sections: [
      { h: 'Kingston first', p: [
        `In Jamaica, mobile sound systems competed with exclusive records and sheer volume. Engineers such as King Tubby stripped songs down to drum and bass to make instrumental versions, and deejays such as U-Roy talked and rhymed over them. The version and the toast are the direct ancestors of the remix and the rap.` ] },
      { h: '1520 Sedgwick Avenue', p: [
        `Clive Campbell moved from Kingston to the Bronx in 1967. On August 11, 1973, as DJ Kool Herc, he played a back-to-school party organized by his sister Cindy in the recreation room of their apartment building.`,
        `Herc noticed that dancers waited for the break, the passage where the band drops out and the drummer plays alone. With two copies of the same record he switched back and forth to make the break last. His staples were James Brown's Give It Up or Turnit a Loose and the Incredible Bongo Band's Apache.` ] },
      { h: 'Refinement', p: [
        `Grandmaster Flash made the method precise, cueing in headphones and marking records so he could repeat a few seconds indefinitely. Afrika Bambaataa played anything with a beat, including Kraftwerk, which he and producer Arthur Baker later rebuilt as Planet Rock (1982).` ] },
      { h: 'Onto wax, and downtown', p: [
        `In 1979 Sylvia Robinson's Sugar Hill Records released Rapper's Delight, with a studio band replaying Chic's Good Times. Flash's 1981 Adventures on the Wheels of Steel captured the turntable technique itself.`,
        `Downtown noticed quickly. Blondie's Rapture name-checked Flash, the Clash invited him to open their New York shows, and records by ESG and Liquid Liquid were played in the Bronx and at the Paradise Garage alike. White Lines (1983) is built on Liquid Liquid's Cavern.` ] },
    ],
    listen: ['wake-the-town', 'king-tubby-rockers', 'give-it-up', 'apache', 'good-times', 'rappers-delight', 'adventures-wheels', 'planet-rock', 'cavern', 'white-lines'],
    sources: ["Jeff Chang, Can't Stop Won't Stop: A History of the Hip-Hop Generation (2005)", 'Lloyd Bradley, Bass Culture: When Reggae Was King (2000)', 'Bill Brewster and Frank Broughton, Last Night a DJ Saved My Life (1999)'],
  },
  {
    id: 'hyphy', title: 'Bay Area hyphy', status: 'written', movements: ['m-hyphy', 'm-bay-rap'],
    tldr: `Hyphy was the Bay Area's mid-2000s party movement: fast by West Coast standards, sparse, slang-heavy and tied to car culture. It grew out of two decades of independent Bay rap, was shaped by Mac Dre, Keak da Sneak and producer Rick Rock, and reached the country in 2006 through two singles produced by Atlanta's Lil Jon.`,
    sections: [
      { h: 'Independent by habit', p: [
        `Bay Area rap learned early to do without the industry. Too $hort sold tapes hand to hand in Oakland in the 1980s. E-40 and his family ran Sick Wid It Records out of Vallejo. The dominant sound, often called mobb music, was slow and heavy with synthesizer bass, in a line that runs back to Parliament-Funkadelic and Sly Stone.` ] },
      { h: 'The word and the man', p: [
        `Keak da Sneak is generally credited with coining hyphy, from hyperactive. Mac Dre, after his release from prison in 1996, built Thizz Entertainment and a playful persona that defined the movement's attitude: the Thizzelle Dance, going dumb, oversized stunna shades. He was shot and killed in Kansas City on November 1, 2004, before the movement peaked.` ] },
      { h: 'The sound', p: [
        `Hyphy pushed tempos up to around a hundred beats per minute and stripped arrangements down to claps, kick drums, bass and a few sharp synthesizer figures. Rick Rock's production for the Federation is the template. The music was made for sideshows, the informal car gatherings where ghost riding the whip came from.` ] },
      { h: '2006, and after', p: [
        `E-40's Tell Me When to Go and Too $hort's Blow the Whistle both arrived in 2006, both produced by Lil Jon, which makes the peak of hyphy also a meeting point with Southern crunk. National radio support faded within a couple of years.`,
        `The style did not disappear. Los Angeles producers of the early 2010s drew openly on it, and Saweetie's Tap In (2020) is built on Blow the Whistle.` ] },
    ],
    listen: ['freaky-tales', 'sprinkle-me', 'thizzelle-dance', 'hyphy-fed', 'feelin-myself', 'super-hyphy', 'tell-me-when', 'blow-the-whistle', 'tap-in'],
    sources: ['Ghostride the Whip (documentary, 2008)', "KQED Arts, That's My Word: a history of Bay Area hip-hop (2023)"],
  },
  {
    id: 'dilla-time', title: 'J Dilla and rhythmic displacement', status: 'written', movements: ['m-soulquarians'],
    tldr: `Before J Dilla, popular rhythm came in two feels: straight, with evenly spaced subdivisions, and swung. Working on an MPC drum machine in Detroit in the mid-1990s, he played both at the same time and nudged individual drums early or late. The result, a deliberate and repeatable lurch, changed how drummers, bassists and producers play.`,
    sections: [
      { h: 'What he actually did', p: [
        `Drum machines can correct timing automatically, snapping each hit to a grid. Dilla turned that correction off or bent it. A typical pattern might keep the hi-hats even, place the snare a touch early and let the kick drum fall late and swung.`,
        `Each element is steady on its own terms. The conflict between them is the feel. Writer Dan Charnas named it Dilla Time and argues it is a third rhythmic system alongside straight and swung time.` ] },
      { h: 'Where to hear it', p: [
        `The Pharcyde's Runnin' (1995) is an early, widely heard example. Slum Village's Fall in Love and the rest of Fantastic, Vol. 2 show it most plainly. He brought it to A Tribe Called Quest as part of the production team The Ummah, and to De La Soul on Stakes Is High.` ] },
      { h: 'Humans learn the machine', p: [
        `At Electric Lady Studios in the late 1990s, the Soulquarians set out to play this feel live. Questlove has described retraining himself to drum behind the beat for D'Angelo's Voodoo, with Pino Palladino's bass dragging against him. Erykah Badu's Mama's Gun and Common's Like Water for Chocolate came out of the same sessions, with Dilla producing.`,
        `A generation of jazz and soul players absorbed it from those records.` ] },
      { h: 'Detroit, to the end', p: [
        `Dilla learned the MPC from Amp Fiddler, a Parliament-Funkadelic keyboardist who lived in his neighborhood. His solo debut Welcome 2 Detroit surveys the city's music, techno included. Donuts was released on February 7, 2006. He died three days later, aged 32.` ] },
    ],
    listen: ['runnin', 'stakes-is-high', 'fall-in-love', 'dynamite', 'playa-playa', 'didnt-cha-know', 'the-light', 'bbe', 'time-donut'],
    sources: ['Dan Charnas, Dilla Time: The Life and Afterlife of J Dilla (MCD, 2022)', "Questlove with Ben Greenman, Mo' Meta Blues (2013)", 'Jordan Ferguson, Donuts (33 1/3 series, Bloomsbury, 2014)'],
  },
  {
    id: 'afrobeat', title: 'Afrobeat', status: 'written', movements: ['m-afrobeat', 'm-jb-funk'],
    tldr: `Afrobeat is the music Fela Kuti and drummer Tony Allen built in Lagos around 1970: highlife and jazz horn writing over long, interlocking funk vamps, with lyrics in Pidgin English aimed at soldiers and politicians. James Brown is in its foundations, and it has been feeding back into funk, rock and dance music ever since.`,
    sections: [
      { h: 'Before the turn', p: [
        `Fela studied music in London from 1958 and returned to Lagos to lead Koola Lobitos, a highlife and jazz band. Tony Allen joined in 1964. The music was skilled but had not found its audience.` ] },
      { h: '1969', p: [
        `Two things changed him. James Brown's sound had reached West Africa, partly through bands such as Geraldo Pino's from Sierra Leone, and it was drawing the crowds. Then, on a 1969 stay in Los Angeles, Fela met Sandra Smith, who introduced him to the writing of Malcolm X and to Black Power politics.`,
        `He came home with a new purpose, renamed the band Africa 70, and started writing long songs in Pidgin so the whole region could follow them.` ] },
      { h: 'The form', p: [
        `A Fela track builds slowly: guitars and bass lock into repeating figures, the horns state a theme, and the vocal may not arrive for ten minutes. Underneath is Tony Allen, playing independent patterns with each limb. Fela himself said that without Tony Allen there would be no Afrobeat.`,
        `The exchange with Brown ran in both directions. When Brown's band played Lagos in 1970, its musicians went to hear Fela, and Bootsy Collins has described being overwhelmed by what he heard.` ] },
      { h: 'Consequences', p: [
        `Zombie (1976) mocked the Nigerian military. In February 1977 soldiers stormed and burned Fela's compound, the Kalakuta Republic, and his mother later died of injuries suffered in the raid. He kept recording until his death in 1997.`,
        `The music traveled. Roy Ayers recorded with him in 1980, Talking Heads built Remain in Light on his methods, and Masters at Work covered Expensive Shit for house dancers. Tony Allen left the band in 1979 and ended his career collaborating with techno producers, Jeff Mills among them.` ] },
    ],
    listen: ['cold-sweat', 'lady-fela', 'gentleman', 'water-no-get-enemy', 'zombie', 'afro-disco-beat', '2000-blacks', 'born-under-punches', 'maw-expensive'],
    sources: ['Michael E. Veal, Fela: The Life and Times of an African Musical Icon (Temple University Press, 2000)', 'Tony Allen with Michael E. Veal, Tony Allen: An Autobiography of the Master Drummer of Afrobeat (Duke University Press, 2013)', 'Carlos Moore, Fela: This Bitch of a Life (1982)'],
  },
  {
    id: 'latin-dance', title: "Latin music's influence on dance music", status: 'written', movements: ['m-salsa', 'm-disco', 'm-garage', 'm-reggaeton'],
    tldr: `New York dance music has always had Latin musicians, Latin dancers and Latin rhythm in it. Boogaloo and salsa shared neighborhoods with soul in the 1960s and 1970s, a salsa album gave the Salsoul label its name, and the producers who defined New York house in the 1990s were Nuyoricans who had grown up inside that tradition.`,
    sections: [
      { h: 'Shared blocks', p: [
        `In mid-1960s New York, young Puerto Rican musicians mixed Cuban dance forms with rhythm and blues and called it boogaloo. Joe Bataan and Ray Barretto came out of that moment. Fania Records, founded in 1964 by Johnny Pacheco and Jerry Masucci, turned the harder style that followed into salsa, with Willie Colón, Héctor Lavoe, Celia Cruz and Rubén Blades.` ] },
      { h: 'Into disco', p: [
        `Early disco borrowed the dancers first: the hustle came out of Latino neighborhoods. It borrowed the percussion too. Congas and timbales run through Philadelphia and New York productions of the period.`,
        `The clearest link is a label. The Cayre brothers released Joe Bataan's album Salsoul in 1973, then used the word, salsa plus soul, as the name of the company. Its flagship act, the Salsoul Orchestra, put Vince Montana's Philadelphia strings over Latin percussion. Bataan's own Rap-O Clap-O (1979) is among the first rap records.` ] },
      { h: 'Nuyorican house', p: [
        `Louie Vega, nephew of Héctor Lavoe, and Kenny "Dope" Gonzalez formed Masters at Work in 1990. Their records with the singer India set Afro-Cuban chants over house drums, and their Nuyorican Soul album (1997) brought Tito Puente, Eddie Palmieri and Vince Montana into the studio.`,
        `Chicago had its own line through the Hot Mix 5's Ralphi Rosario.` ] },
      { h: 'A separate river: reggaeton', p: [
        `Reggaeton has a different source. Its dembow rhythm comes from Jamaican dancehall, specifically the pattern on Shabba Ranks' Dem Bow (1990). Panamanian artists such as El General recorded Spanish-language versions, and Puerto Rican DJs, Playero among them, fused the rhythm with rap on underground mixtapes. Daddy Yankee's Gasolina (2004) took it worldwide.` ] },
    ],
    listen: ['acid-barretto', 'che-che-cole', 'the-bottle-bataan', 'salsoul-hustle', 'rap-o-clap-o', 'you-used-to-hold-me', 'love-and-happiness', 'runaway-ns', 'dem-bow', 'gasolina'],
    sources: ['Tim Lawrence, Love Saves the Day (Duke University Press, 2003)', 'Juan Flores, From Bomba to Hip-Hop: Puerto Rican Culture and Latino Identity (Columbia University Press, 2000)', 'Raquel Z. Rivera, Wayne Marshall and Deborah Pacini Hernandez (eds.), Reggaeton (Duke University Press, 2009)'],
  },
  { id: 'sigma-sound', title: 'Sigma Sound Studios', status: 'outline', movements: ['m-philly'], tldr: 'How one engineer, one room and one house band shaped a decade. Not yet written; start with The Philadelphia Sound.', sections: [], listen: ['for-the-love-of-money', 'people-make-world', 'young-americans', 'disco-inferno'], sources: [] },
  { id: 'paradise-garage', title: 'Paradise Garage', status: 'outline', movements: ['m-garage'], tldr: "Larry Levan's room at 84 King Street, 1977 to 1987, and the records it made famous. Not yet written.", sections: [], listen: ['heartbeat', 'dont-make-me-wait', 'is-it-all-over', 'padlock', 'aint-no-mountain', 'e2-e4'], sources: [] },
  { id: 'ny-garage', title: 'New York garage', status: 'outline', movements: ['m-garage'], tldr: 'From the Garage to Zanzibar to Masters at Work: the soulful side of house. Not yet written.', sections: [], listen: ['thats-the-way-love-is', 'deep-inside', 'beautiful-people', 'rain-kc', 'needin-u'], sources: [] },
  { id: 'southern', title: 'Southern hip-hop', status: 'outline', movements: ['m-southern'], tldr: 'Houston, Atlanta, Memphis and New Orleans, each with its own tempo and economy. Not yet written.', sections: [], listen: ['mind-playing', 'one-day', 'june-27', 'elevators', 'ha', 'stay-fly'], sources: [] },
  { id: 'soulquarians', title: 'The Soulquarians', status: 'outline', movements: ['m-soulquarians'], tldr: 'The Electric Lady sessions of 1997 to 2002. Not yet written; start with J Dilla and rhythmic displacement.', sections: [], listen: ['you-got-me', 'playa-playa', 'didnt-cha-know', 'the-light'], sources: [] },
  { id: 'jb-funk', title: 'James Brown and the architecture of funk', status: 'outline', movements: ['m-jb-funk'], tldr: 'The One, every instrument as a drum, and the bands that carried it. Not yet written.', sections: [], listen: ['cold-sweat', 'funky-drummer', 'sex-machine', 'the-payback', 'flash-light'], sources: [] },
  { id: 'sampling', title: 'The evolution of sampling', status: 'outline', movements: ['m-golden-age'], tldr: 'From two turntables to the SP-1200 to the lawsuit era. Not yet written; start with The origins of hip-hop.', sections: [], listen: ['adventures-wheels', 'peter-piper', 'rebel-without-pause', 'shake-your-rump', 'midnight-perfect', 'workinonit'], sources: [] },
];
