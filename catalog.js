// Each date marks the start of a senior spell. * denotes a loan.
export const paths =
  `Diego Forlán|1997 Independiente|2002 Manchester United|2004 Villarreal|2007 Atlético Madrid|2011 Inter Milan|2012 Internacional|2014 Cerezo Osaka|2015 Peñarol|2016 Mumbai City|2018 Kitchee
Javier Saviola|1998 River Plate|2001 Barcelona|2004 *Monaco|2005 *Sevilla|2006 Barcelona|2007 Real Madrid|2009 Benfica|2012 Málaga|2013 Olympiacos|2014 Hellas Verona|2015 River Plate
Dimitar Berbatov|1998 CSKA Sofia|2001 Bayer Leverkusen|2006 Tottenham Hotspur|2008 Manchester United|2012 Fulham|2014 *Monaco|2014 Monaco|2015 PAOK|2017 Kerala Blasters
Michael Owen|1997 Liverpool|2004 Real Madrid|2005 Newcastle United|2009 Manchester United|2012 Stoke City
Andrea Pirlo|1995 Brescia|1998 Inter Milan|1999 *Reggina|2000 Inter Milan|2001 *Brescia|2001 AC Milan|2011 Juventus|2015 New York City
Clarence Seedorf|1992 Ajax|1995 Sampdoria|1996 Real Madrid|1999 Inter Milan|2002 AC Milan|2012 Botafogo
Ronaldinho|1998 Grêmio|2001 Paris Saint-Germain|2003 Barcelona|2008 AC Milan|2011 Flamengo|2012 Atlético Mineiro|2014 Querétaro|2015 Fluminense
Ronaldo|1993 Cruzeiro|1994 PSV|1996 Barcelona|1997 Inter Milan|2002 Real Madrid|2007 AC Milan|2009 Corinthians
Zlatan Ibrahimović|1999 Malmö FF|2001 Ajax|2004 Juventus|2006 Inter Milan|2009 Barcelona|2010 *AC Milan|2011 AC Milan|2012 Paris Saint-Germain|2016 Manchester United|2018 LA Galaxy|2020 AC Milan
Ricardo Quaresma|2001 Sporting CP|2003 Barcelona|2004 Porto|2008 Inter Milan|2009 *Chelsea|2010 Beşiktaş|2013 Al Ahli Dubai|2014 Porto|2015 Beşiktaş|2019 Kasımpaşa|2020 Vitória Guimarães
Jay-Jay Okocha|1990 Borussia Neunkirchen|1992 Eintracht Frankfurt|1996 Fenerbahçe|1998 Paris Saint-Germain|2002 Bolton Wanderers|2006 Qatar SC|2007 Hull City
David Beckham|1992 Manchester United|1995 *Preston North End|1995 Manchester United|2003 Real Madrid|2007 LA Galaxy|2009 *AC Milan|2009 LA Galaxy|2010 *AC Milan|2010 LA Galaxy|2013 Paris Saint-Germain
Diego Milito|1999 Racing Club|2004 Genoa|2005 Real Zaragoza|2008 Genoa|2009 Inter Milan|2014 Racing Club
Thierry Henry|1994 Monaco|1999 Juventus|1999 Arsenal|2007 Barcelona|2010 New York Red Bulls|2012 *Arsenal|2012 New York Red Bulls
Samuel Eto’o|1997 *Leganés|1998 Real Madrid|1999 *Espanyol|1999 Real Madrid|2000 *Mallorca|2000 Mallorca|2004 Barcelona|2009 Inter Milan|2011 Anzhi Makhachkala|2013 Chelsea|2014 Everton|2015 Sampdoria|2015 Antalyaspor|2018 Konyaspor|2018 Qatar SC
Fernando Torres|2001 Atlético Madrid|2007 Liverpool|2011 Chelsea|2014 *AC Milan|2015 *Atlético Madrid|2016 Atlético Madrid|2018 Sagan Tosu
Miroslav Klose|1998 Homburg|2000 Kaiserslautern|2004 Werder Bremen|2007 Bayern Munich|2011 Lazio
Luca Toni|1994 Modena|1996 Empoli|1997 Fiorenzuola|1998 Lodigiani|1999 Treviso|2000 Vicenza|2001 Brescia|2003 Palermo|2005 Fiorentina|2007 Bayern Munich|2010 *Roma|2010 Genoa|2011 Juventus|2012 Al Nasr|2012 Fiorentina|2013 Hellas Verona`
    .split("\n")
    .map((s) => s.split("|"));
export const pairs = [
  `Harry Kane|Jamie Vardy|Leicester City 2013
Ronaldinho|Jay-Jay Okocha|Paris Saint-Germain 2001–02
Isco|Ruud van Nistelrooy|Málaga 2011–12
Luis Suárez|Edgar Davids|Ajax 2007–08
Erling Haaland|Takumi Minamino|Salzburg 2019
Mohamed Salah|Joaquín|Fiorentina 2015
Manuel Neuer|Raúl|Schalke 04 2010–11
Zlatan Ibrahimović|Maxwell|Ajax 2001–04
David Villa|Frank Lampard|New York City 2015–16
Luka Modrić|Niko Kranjčar|Tottenham Hotspur 2009–12
Robert Lewandowski|Shinji Kagawa|Borussia Dortmund 2010–12
David Silva|Joaquín|Valencia 2006–10
Sergio Agüero|Diego Forlán|Atlético Madrid 2007–11
Eden Hazard|Joe Cole|Lille 2011–12
Wayne Rooney|Radamel Falcao|Manchester United 2014–15
Gareth Bale|Jermain Defoe|Tottenham Hotspur 2009–13
Son Heung-min|Hakan Çalhanoğlu|Bayer Leverkusen 2014–15
Gianluigi Buffon|Lilian Thuram|Parma 1996–2001
Juninho Pernambucano|Karim Benzema|Lyon 2005–09
Carlos Tevez|Andrea Pirlo|Juventus 2013–15
Thierry Henry|Gianluca Zambrotta|Barcelona 2007–08`,
  `Harry Kane|Nigel Pearson|Leicester City 2013
Ronaldinho|Luis Fernández|Paris Saint-Germain 2001–03
Isco|Manuel Pellegrini|Málaga 2011–13
Luis Suárez|Martin Jol|Ajax 2009–10
Erling Haaland|Ole Gunnar Solskjær|Molde 2017–18
Mohamed Salah|Vincenzo Montella|Fiorentina 2015
Manuel Neuer|Felix Magath|Schalke 04 2009–11
Wayne Rooney|David Moyes|Everton 2002–04
Zlatan Ibrahimović|Ronald Koeman|Ajax 2001–04
David Villa|Patrick Vieira|New York City 2016–18
Gareth Bale|Harry Redknapp|Tottenham Hotspur 2008–12
Luka Modrić|Juande Ramos|Tottenham Hotspur 2008
Robert Lewandowski|Franciszek Smuda|Lech Poznań 2008–09
David Silva|Unai Emery|Valencia 2008–10
Sergio Agüero|Quique Sánchez Flores|Atlético Madrid 2009–11
Eden Hazard|Rudi Garcia|Lille 2008–12
Thierry Henry|Arsène Wenger|Arsenal 1999–2007
Gianluigi Buffon|Nevio Scala|Parma 1995–96`,
].map((block) => block.split("\n").map((x) => x.split("|")));
// Additional real intersections disallow a board even if outside the displayed spell.
export const conflicts =
  `Ronaldinho|Andrea Pirlo,Lilian Thuram,Maxwell,Edgar Davids,Gianluca Zambrotta
Harry Kane|Jermain Defoe,Niko Kranjčar,Harry Redknapp
Isco|Karim Benzema,Joaquín,Raúl,Unai Emery
Luis Suárez|Joe Cole,Takumi Minamino,Maxwell,Ronald Koeman
Mohamed Salah|Takumi Minamino,Frank Lampard,Joe Cole,Rudi Garcia
Manuel Neuer|Shinji Kagawa
Zlatan Ibrahimović|Lilian Thuram,Hakan Çalhanoğlu,Andrea Pirlo,Edgar Davids,Gianluca Zambrotta,Frank Lampard,Ole Gunnar Solskjær
David Villa|Andrea Pirlo,Maxwell,Diego Forlán,Unai Emery,Quique Sánchez Flores
Luka Modrić|Karim Benzema,Jermain Defoe,Ruud van Nistelrooy,Harry Redknapp,Manuel Pellegrini,Martin Jol
Robert Lewandowski|Takumi Minamino
David Silva|Frank Lampard,Manuel Pellegrini,Quique Sánchez Flores
Sergio Agüero|Frank Lampard,Manuel Pellegrini,Unai Emery
Eden Hazard|Radamel Falcao,Karim Benzema,Frank Lampard,Diego Forlán
Thierry Henry|Lilian Thuram,Maxwell,Edgar Davids,Frank Lampard,Martin Jol
Gareth Bale|Karim Benzema,Niko Kranjčar,Juande Ramos,Martin Jol
Wayne Rooney|Shinji Kagawa,Ruud van Nistelrooy,Ole Gunnar Solskjær
Son Heung-min|Jermain Defoe
Carlos Tevez|Frank Lampard
Gianluigi Buffon|Andrea Pirlo,Edgar Davids,Gianluca Zambrotta,Ronald Koeman`
    .split("\n")
    .map((x) => x.split("|"));
