// Continuous senior career segments. The year marks the start of a spell, * a loan.
// Only use spells in the selected leagues beginning in 1998 or later.
export const paths =
  `Cristiano Ronaldo|2002 Sporting CP|2003 Manchester United|2009 Real Madrid|2018 Juventus|2021 Manchester United|2023 Al Nassr
Zlatan Ibrahimović|2001 Ajax|2004 Juventus|2006 Inter Milan|2009 Barcelona|2010 *AC Milan|2011 AC Milan|2012 Paris Saint-Germain|2016 Manchester United|2018 LA Galaxy|2020 AC Milan
Luis Suárez|2007 Ajax|2011 Liverpool|2014 Barcelona|2020 Atlético Madrid
Lionel Messi|2004 Barcelona|2021 Paris Saint-Germain|2023 Inter Miami
Kylian Mbappé|2015 Monaco|2017 *Paris Saint-Germain|2018 Paris Saint-Germain|2024 Real Madrid
Neymar|2013 Barcelona|2017 Paris Saint-Germain|2023 Al Hilal
Robert Lewandowski|2010 Borussia Dortmund|2014 Bayern Munich|2022 Barcelona
Kevin De Bruyne|2009 Genk|2012 *Werder Bremen|2013 Chelsea|2014 Wolfsburg|2015 Manchester City|2025 Napoli
João Cancelo|2017 *Inter Milan|2018 Juventus|2019 Manchester City|2023 *Bayern Munich|2023 *Barcelona|2024 Al Hilal
Radamel Falcao|2009 Porto|2011 Atlético Madrid|2013 Monaco|2014 *Manchester United|2015 *Chelsea|2016 Monaco|2019 Galatasaray
João Félix|2018 Benfica|2019 Atlético Madrid|2023 *Chelsea|2023 *Barcelona|2024 Chelsea|2025 *AC Milan|2025 Al Nassr
Alexis Sánchez|2011 Barcelona|2014 Arsenal|2018 Manchester United|2019 *Inter Milan|2020 Inter Milan|2022 Marseille|2023 Inter Milan
Ángel Di María|2007 Benfica|2010 Real Madrid|2014 Manchester United|2015 Paris Saint-Germain|2022 Juventus|2023 Benfica
Thierry Henry|1999 Juventus|1999 Arsenal|2007 Barcelona|2010 New York Red Bulls|2012 *Arsenal|2012 New York Red Bulls
Fernando Torres|2001 Atlético Madrid|2007 Liverpool|2011 Chelsea|2014 *AC Milan|2015 *Atlético Madrid|2016 Atlético Madrid
Sadio Mané|2014 Southampton|2016 Liverpool|2022 Bayern Munich|2023 Al Nassr
Gareth Bale|2007 Tottenham Hotspur|2013 Real Madrid|2020 *Tottenham Hotspur|2021 Real Madrid|2022 Los Angeles FC
Antoine Griezmann|2014 Atlético Madrid|2019 Barcelona|2021 *Atlético Madrid|2022 Atlético Madrid
David Beckham|2003 Real Madrid|2007 LA Galaxy|2009 *AC Milan|2009 LA Galaxy|2010 *AC Milan|2010 LA Galaxy|2013 Paris Saint-Germain
Cesc Fàbregas|2003 Arsenal|2011 Barcelona|2014 Chelsea|2019 Monaco
Mesut Özil|2006 Schalke 04|2008 Werder Bremen|2010 Real Madrid|2013 Arsenal|2021 Fenerbahçe
Olivier Giroud|2010 Montpellier|2012 Arsenal|2018 Chelsea|2021 AC Milan|2024 Los Angeles FC
Eden Hazard|2007 Lille|2012 Chelsea|2019 Real Madrid
Romelu Lukaku|2014 Everton|2017 Manchester United|2019 Inter Milan|2021 Chelsea|2022 *Inter Milan|2023 *Roma|2024 Napoli
Mario Balotelli|2007 Inter Milan|2010 Manchester City|2013 AC Milan|2014 Liverpool|2015 *AC Milan|2016 Nice|2019 Marseille
Philippe Coutinho|2013 Liverpool|2018 Barcelona|2019 *Bayern Munich|2020 Barcelona|2022 *Aston Villa|2022 Aston Villa`
    .trim()
    .split("\n")
    .map((s) => s.split("|"));
// Each block contains one link per player. Cross-links are excluded below.
const parse = (block) => block.split("\n").map((x) => x.split("|"));
export const beginnerPairs = [
  parse(`Lionel Messi|Neymar|Barcelona 2013–17
Cristiano Ronaldo|Karim Benzema|Real Madrid 2009–18
Mohamed Salah|Sadio Mané|Liverpool 2017–22
Erling Haaland|Kevin De Bruyne|Manchester City 2022–25
Harry Kane|Son Heung-min|Tottenham Hotspur 2015–23
Robert Lewandowski|Manuel Neuer|Bayern Munich 2014–22
Wayne Rooney|David de Gea|Manchester United 2011–17
Frank Lampard|John Terry|Chelsea 2001–14
Andrea Pirlo|Gianluigi Buffon|Juventus 2011–15
Antoine Griezmann|Jan Oblak|Atlético Madrid 2014–19`),
  parse(`Lionel Messi|Pep Guardiola|Barcelona 2008–12
Cristiano Ronaldo|Zinedine Zidane|Real Madrid 2016–18
Mohamed Salah|Jürgen Klopp|Liverpool 2017–24
Antoine Griezmann|Diego Simeone|Atlético Madrid 2014–19
Thierry Henry|Arsène Wenger|Arsenal 1999–2007
Wayne Rooney|Alex Ferguson|Manchester United 2004–13
Harry Kane|Mauricio Pochettino|Tottenham Hotspur 2014–19
Luka Modrić|Carlo Ancelotti|Real Madrid 2013–15
Frank Lampard|José Mourinho|Chelsea 2004–07
Thomas Müller|Hansi Flick|Bayern Munich 2019–21`),
];
export const pairs = [
  parse(`Harry Kane|Jamie Vardy|Leicester City 2013
Isco|Ruud van Nistelrooy|Málaga 2011–12
Luis Suárez|Edgar Davids|Ajax 2007–08
Mohamed Salah|Joaquín|Fiorentina 2015
Manuel Neuer|Raúl|Schalke 04 2010–11
David Villa|Frank Lampard|New York City 2015–16
Robert Lewandowski|Shinji Kagawa|Borussia Dortmund 2010–12
Sergio Agüero|Diego Forlán|Atlético Madrid 2007–11
Eden Hazard|Joe Cole|Lille 2011–12
Wayne Rooney|Radamel Falcao|Manchester United 2014–15
Son Heung-min|Hakan Çalhanoğlu|Bayer Leverkusen 2014–15
Juninho Pernambucano|Karim Benzema|Lyon 2005–09
Carlos Tevez|Andrea Pirlo|Juventus 2013–15
Thierry Henry|Gianluca Zambrotta|Barcelona 2007–08`),
  parse(`Isco|Manuel Pellegrini|Málaga 2011–13
Luis Suárez|Martin Jol|Ajax 2009–10
Mohamed Salah|Vincenzo Montella|Fiorentina 2015
Manuel Neuer|Felix Magath|Schalke 04 2009–11
Wayne Rooney|David Moyes|Everton 2002–04
Zlatan Ibrahimović|Ronald Koeman|Ajax 2001–04
David Villa|Patrick Vieira|New York City 2016–18
Gareth Bale|Harry Redknapp|Tottenham Hotspur 2008–12
David Silva|Unai Emery|Valencia 2008–10
Sergio Agüero|Quique Sánchez Flores|Atlético Madrid 2009–11
Eden Hazard|Rudi Garcia|Lille 2008–12
Thierry Henry|Arsène Wenger|Arsenal 1999–2007`),
];
export const conflicts =
  `Cristiano Ronaldo|David de Gea,Alex Ferguson,Carlo Ancelotti,José Mourinho
Lionel Messi|Mauricio Pochettino
Mohamed Salah|John Terry,José Mourinho
Erling Haaland|Pep Guardiola
Robert Lewandowski|Pep Guardiola,Jürgen Klopp,Carlo Ancelotti,Hansi Flick
Harry Kane|Manuel Neuer,José Mourinho
Wayne Rooney|José Mourinho
Frank Lampard|Carlo Ancelotti
Andrea Pirlo|Carlo Ancelotti
Thomas Müller|Pep Guardiola,Carlo Ancelotti
Ronaldinho|Andrea Pirlo,Lilian Thuram,Maxwell,Edgar Davids,Gianluca Zambrotta
Harry Kane|Jermain Defoe,Niko Kranjčar,Harry Redknapp
Isco|Karim Benzema,Joaquín,Raúl,Unai Emery
Luis Suárez|Joe Cole,Takumi Minamino,Maxwell,Ronald Koeman
Mohamed Salah|Radamel Falcao,Takumi Minamino,Frank Lampard,Joe Cole,Rudi Garcia
Manuel Neuer|Shinji Kagawa
Zlatan Ibrahimović|Lilian Thuram,Hakan Çalhanoğlu,Andrea Pirlo,Edgar Davids,Gianluca Zambrotta,Frank Lampard,Ole Gunnar Solskjær
David Villa|Andrea Pirlo,Maxwell,Diego Forlán,Unai Emery,Quique Sánchez Flores
Luka Modrić|Zinedine Zidane,José Mourinho,Karim Benzema,Jermain Defoe,Ruud van Nistelrooy,Harry Redknapp,Manuel Pellegrini,Martin Jol
Robert Lewandowski|Takumi Minamino
David Silva|Frank Lampard,Manuel Pellegrini,Quique Sánchez Flores
Sergio Agüero|Frank Lampard,Manuel Pellegrini,Unai Emery
Eden Hazard|Radamel Falcao,Karim Benzema,Frank Lampard,Diego Forlán
Thierry Henry|Pep Guardiola,Lilian Thuram,Maxwell,Edgar Davids,Frank Lampard,Martin Jol
Gareth Bale|Karim Benzema,Niko Kranjčar,Juande Ramos,Martin Jol
Wayne Rooney|Shinji Kagawa,Ruud van Nistelrooy,Ole Gunnar Solskjær
Son Heung-min|Jermain Defoe
Carlos Tevez|Frank Lampard
Gianluigi Buffon|Andrea Pirlo,Edgar Davids,Gianluca Zambrotta,Ronald Koeman`
    .split("\n")
    .map((x) => x.split("|"));
