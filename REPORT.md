# BallKnowledge · контрольный прогон

По 100 последовательных показов через тот же выборщик, что и в меню. Лёгкий уровень, начальное состояние генератора 301 плюс постоянный ID режима. Для Missing Players выполнены две серии. История заполнена при показе. Уникальность считается по составу задания, порядок карточек не учитывается.

| Режим | Лёгкий банк | Средний банк | Запусков | Разных | Повторов | Тем или целей |
| --- | --- | --- | --- | --- | --- | --- |
| Top 10 | 41 | 41 | 100 | 41 | 59 | 14 |
| Connections | 1800 | 1800 | 100 | 100 | 0 | 100 |
| Link | 1553 | 1553 | 100 | 100 | 0 | 54 |
| Impostor | 335 | 335 | 100 | 100 | 0 | 48 |
| Missing Players × 1 | 490 | 561 | 100 | 100 | 0 | 41 |
| Missing Players × 3 | 864 | 888 | 100 | 100 | 0 | 46 |
| Unexpected Teammates | 1800 | 1800 | 100 | 100 | 0 | 100 |
| Unexpected Coaches | 1800 | 1800 | 100 | 100 | 0 | 100 |
| Transfer Detective | 275 | 275 | 100 | 100 | 0 | 61 |
| Career Order | 121 | 48 | 100 | 100 | 0 | 48 |

В столбце тем учитывается клуб или предмет рейтинга, набор признаков, цель Link, матч, набор пар или карьера. Варианты скрытых игроков считаются отдельно. В банках разных уровней есть пересечения. Складывать их размеры нельзя.

## Темы, периоды и частота

Первые пять тем и три частых участника в каждом режиме. Для составов считаются все 11 игроков. В парах учитываются обе колонки. В рейтингах используется начало периода. Для групп, связей, пар и карьер считаются датированные факты, поэтому сумма бывает больше ста. Ранние даты относятся к ЧМ-1998, победителям «Золотого мяча» и этапам карьеры. Полная выборка находится в [audit.json](data/audit.json).

| Режим | Темы | Периоды | Участники |
| --- | --- | --- | --- |
| Top 10 | national-xi × 16, ballot × 11, team-year × 11, club-xi × 9, honours × 7 | 2010–19 × 43, 2020+ × 41, 2000–09 × 14, до 2000 × 2 | Lionel Messi × 32, Rodri × 23, Kylian Mbappé × 23 |
| Connections | HISTORIC_MATCH × 57, NATIONAL_TEAM × 53, TEAM_ACHIEVEMENT × 51, INDIVIDUAL_AWARD × 50, SHIRT_NUMBER × 48 | 2010–19 × 717, 2020+ × 432, 2000–09 × 256, без года × 192, до 2000 × 3 | Lionel Messi × 15, Sergio Ramos × 14, Robert Lewandowski × 14 |
| Link | 5+0 × 80, 4+1 × 20 | 2010–19 × 274, 2020+ × 226 | Sergio Ramos × 9, Lionel Messi × 8, Achraf Hakimi × 7 |
| Impostor | UCL × 36, WC × 20, Euro × 16, Liga × 15, PL × 13 | 2010–19 × 53, 2020+ × 47 | Karim Benzema × 15, Toni Kroos × 11, Sergio Ramos × 10 |
| Missing Players × 1 | Liga × 28, WC × 27, Euro × 22, PL × 16, UCL × 7 | 2010–19 × 50, 2020+ × 44, 2000–09 × 6 | Sergio Ramos × 25, Karim Benzema × 24, Toni Kroos × 22 |
| Missing Players × 3 | UCL × 31, WC × 23, Liga × 19, Euro × 18, PL × 9 | 2010–19 × 61, 2020+ × 39 | Sergio Ramos × 33, Karim Benzema × 30, Luka Modrić × 28 |
| Unexpected Teammates | Chelsea × 68, Real Madrid × 51, Paris Saint-Germain × 51, Bayern Munich × 40, Borussia Dortmund × 38 | 2010–19 × 417, 2020+ × 83 | Mohamed Salah × 21, Youri Tielemans × 19, Kingsley Coman × 18 |
| Unexpected Coaches | Arsenal × 44, Paris Saint-Germain × 40, Real Madrid × 34, Juventus × 34, Bayern Munich × 33 | 2010–19 × 366, 2020+ × 134 | Frank Lampard × 24, Carlo Ancelotti × 22, Zinedine Zidane × 20 |
| Transfer Detective | Chelsea × 13, Real Madrid × 12, Liverpool × 8, Inter Milan × 8, Paris Saint-Germain × 8 | 2010–19 × 273, 2020+ × 168, 2000–09 × 137, до 2000 × 22 | Fernando Torres × 3, Memphis Depay × 3, Zlatan Ibrahimović × 3 |
| Career Order | Ángel Di María × 3, Álvaro Morata × 3, Radamel Falcao × 3, Edinson Cavani × 3, Ricardo Quaresma × 3 | 2010–19 × 257, 2020+ × 123, 2000–09 × 108, до 2000 × 12 | Ángel Di María × 3, Álvaro Morata × 3, Radamel Falcao × 3 |

## Top 10

В активном наборе 39 тематических десяток и два клубных рейтинга тренеров. Вопрос о двух трофеях открывается первым. В заданиях с повторными победителями год обозначает последнюю победу за указанный период. У составов и серий пенальти места служат номерами строк.

| Задание | Тема |
| --- | --- |
| [Кто сыграл больше всего матчей за Real Madrid под руководством Carlo Ancelotti в La Liga (2021/22–2024/25)?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-0-0-1) | coach |
| [Кто сыграл больше всего матчей за Manchester City под руководством Pep Guardiola в Premier League (2021/22–2022/23)?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-1-0-1) | coach |
| [Кто получал «Золотой мяч» и выигрывал ЧМ или Евро? Оба титула с 1998 по 2025 год.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-2-0-1) | honours |
| [Кто получал Golden Boy с 2016 по 2025 год?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-3-0-1) | youth |
| [Кто забивал в четырёх финалах Евро с 2012 по 2024 год? Без серий пенальти.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-4-0-1) | final-goals |
| [Кто входил в тройку лучших игроков ЧМ по итогам турниров 2010, 2014, 2018 и 2022 годов?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-5-0-1) | world-awards |
| [Кого УЕФА признавал лучшим игроком финала ЛЧ с 2016 по 2025 год?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-6-0-1) | mvp |
| [Кто стоял в воротах победителей в финалах ЛЧ с 2012 по 2025 год?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-7-0-1) | keepers |
| [Все 10 лауреатов премии УЕФА лучшему игроку Европы за всю её историю (2011–2023)](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-8-0-1) | honours |
| [Кто получал награду лучшему игроку сезона АПЛ с 2014/15 по 2025/26?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-9-0-1) | league-awards |
| [Кто открывал счёт в каждом из финалов ЛЧ с 2016 по 2025 год?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-10-0-1) | final-goals |
| [Кто получал приз лучшему вратарю или лучшему молодому игроку на пяти ЧМ с 2006 по 2022 год?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-11-0-1) | world-awards |
| [Кто выводил на поле будущих победителей в финалах ЛЧ с 2014 по 2025 год? Нужны капитаны на стартовый свисток.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-12-0-1) | captains |
| [Кто выиграл первые десять наград Golden Boy (2003–2012)?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-13-0-1) | youth |
| [Кто бил пенальти в послематчевой серии Bayern Munich — Chelsea в финале ЛЧ 2012 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-14-0-1) | penalties |
| [Кто участвовал в серии пенальти Аргентины и Нидерландов в четвертьфинале ЧМ-2022? Назови бивших.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-15-0-1) | penalties |
| [Кто вошёл в мужскую сборную мира FIFPRO 2024 года? Только полевые игроки.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-16-0-1) | team-year |
| [Назови полевых игроков сборной мира FIFA FIFPRO 2022 года.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-17-0-1) | team-year |
| [Кто носил №9 в Chelsea с начала сезона 2007/08 по декабрь 2025 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-18-0-1) | numbers |
| [Кто попал в десятку голосования за «Золотой мяч» 2025 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-19-0-1) | ballot |
| [Кто попал в десятку голосования за «Золотой мяч» 2024 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-20-0-1) | ballot |
| [Кто попал в десятку голосования за «Золотой мяч» 2023 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-21-0-1) | ballot |
| [Кто попал в десятку голосования за «Золотой мяч» 2019 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-22-0-1) | ballot |
| [Кто попал в десятку голосования за «Золотой мяч» 2007 года?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-23-0-1) | ballot |
| [Полевые игроки символической сборной Лиги чемпионов УЕФА 2025/26](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-24-0-1) | team-year |
| [Полевые игроки символической сборной Лиги чемпионов УЕФА 2024/25](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-25-0-1) | team-year |
| [Какие полевые игроки Paris Saint-Germain выходили в старте в обоих финалах ЛЧ 2025 и 2026 годов?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-26-0-1) | double-start |
| [Назови полевых игроков, вышедших в старте Arsenal в финале ЛЧ 2026 года.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-27-0-1) | club-xi |
| [Назови полевых игроков стартового состава Chelsea в финале клубного ЧМ-2025 против Paris Saint-Germain.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-28-0-1) | club-xi |
| [Назови полевых игроков стартового состава Испании в финале ЧМ-2026.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-29-0-1) | national-xi |
| [Назови полевых игроков стартового состава Аргентины в финале ЧМ-2026.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-30-0-1) | national-xi |
| [Какие полевые игроки выходили в старте Испании в финале ЧМ-2010 и выиграли ещё и Евро за карьеру?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-31-0-1) | national-xi |
| [Кто из полевых игроков вышел в старте Италии в победном финале Евро-2020 на «Уэмбли»?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-32-0-1) | national-xi |
| [Кто из полевых игроков Испании вышел в старте против Англии в финале Евро-2024?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-33-0-1) | national-xi |
| [Кто из полевых игроков начинал финал ЧМ-2022 за Аргентину?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-34-0-1) | national-xi |
| [Назови полевых игроков стартового состава Франции в победном финале ЧМ-2018.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-35-0-1) | national-xi |
| [Назови полевых игроков Liverpool, начавших финал ЛЧ против Tottenham Hotspur в Мадриде в 2019 году.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-36-0-1) | club-xi |
| [Кто из полевых игроков начал финал ЛЧ за Barcelona в год второго требла (2015)?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-37-0-1) | club-xi |
| [Какие полевые игроки начинали за Real Madrid оба финала ЛЧ 2017 и 2018 годов?](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-38-0-1) | double-start |
| [Назови полевых игроков сборной мира FIFA FIFPRO 2012 года.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-39-0-1) | team-year |
| [Кто получал «Золотой мяч» и выигрывал Лигу чемпионов? Оба трофея с 2000 по 2025 год.](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-0-40-0-1) | honours |

## Неожиданные пары

### [Unexpected Teammates](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-6-3600-0-1)

В 100 партиях показано 46 из 46 разных связей. Раунды с повтором участника предыдущей игры — 0. В каждой сетке пять разных клубов. Для каждой связи указан один подтверждающий матч.

| Игрок | Одноклубник | Команда и дата | Протокол |
| --- | --- | --- | --- |
| Cristiano Ronaldo | Fabinho | Real Madrid 2013-05-08 | [2242976](https://www.transfermarkt.com/spielbericht/index/spielbericht/2242976) |
| Erling Haaland | Mario Götze | Borussia Dortmund 2020-05-16 | [3203658](https://www.transfermarkt.com/spielbericht/index/spielbericht/3203658) |
| Neymar | Blaise Matuidi | Paris Saint-Germain 2017-08-13 | [2899539](https://www.transfermarkt.com/spielbericht/index/spielbericht/2899539) |
| Kylian Mbappé | Youri Tielemans | Monaco 2017-07-29 | [2901150](https://www.transfermarkt.com/spielbericht/index/spielbericht/2901150) |
| Mohamed Salah | Didier Drogba | Chelsea 2015-01-24 | [2528144](https://www.transfermarkt.com/spielbericht/index/spielbericht/2528144) |
| Harry Kane | William Gallas | Tottenham Hotspur 2012-08-18 | [2230141](https://www.transfermarkt.com/spielbericht/index/spielbericht/2230141) |
| Zlatan Ibrahimović | Kingsley Coman | Paris Saint-Germain 2013-08-03 | [2358182](https://www.transfermarkt.com/spielbericht/index/spielbericht/2358182) |
| Kevin De Bruyne | Ashley Cole | Chelsea 2013-08-18 | [2350366](https://www.transfermarkt.com/spielbericht/index/spielbericht/2350366) |
| Paul Pogba | Nicolas Anelka | Juventus 2013-02-16 | [2251497](https://www.transfermarkt.com/spielbericht/index/spielbericht/2251497) |
| Mesut Özil | Casemiro | Real Madrid 2013-04-20 | [2242945](https://www.transfermarkt.com/spielbericht/index/spielbericht/2242945) |
| Bruno Fernandes | Rafael Leão | Sporting CP 2018-03-02 | [2884457](https://www.transfermarkt.com/spielbericht/index/spielbericht/2884457) |
| David Beckham | Lucas Moura | Paris Saint-Germain 2013-04-02 | [2301899](https://www.transfermarkt.com/spielbericht/index/spielbericht/2301899) |
| Iker Casillas | Martin Ødegaard | Real Madrid 2015-05-23 | [2475556](https://www.transfermarkt.com/spielbericht/index/spielbericht/2475556) |
| Victor Osimhen | Mario Gómez | Wolfsburg 2017-05-13 | [2704698](https://www.transfermarkt.com/spielbericht/index/spielbericht/2704698) |
| Jamal Musiala | Daley Blind | Bayern Munich 2023-02-18 | [3839369](https://www.transfermarkt.com/spielbericht/index/spielbericht/3839369) |
| Xherdan Shaqiri | Lukas Podolski | Inter Milan 2015-03-22 | [2478863](https://www.transfermarkt.com/spielbericht/index/spielbericht/2478863) |
| Joshua Zirkzee | Philippe Coutinho | Bayern Munich 2020-02-29 | [3203643](https://www.transfermarkt.com/spielbericht/index/spielbericht/3203643) |
| Alexander Isak | Ousmane Dembélé | Borussia Dortmund 2017-03-14 | [2823315](https://www.transfermarkt.com/spielbericht/index/spielbericht/2823315) |
| Pepe | Loris Karius | Beşiktaş 2018-11-03 | [3069802](https://www.transfermarkt.com/spielbericht/index/spielbericht/3069802) |
| Jadon Sancho | Pierre-Emerick Aubameyang | Borussia Dortmund 2018-01-27 | [2871565](https://www.transfermarkt.com/spielbericht/index/spielbericht/2871565) |
| Luis Suárez | Nuri Şahin | Liverpool 2012-10-25 | [2262441](https://www.transfermarkt.com/spielbericht/index/spielbericht/2262441) |
| Ángel Di María | Víctor Valdés | Manchester United 2015-05-24 | [2486844](https://www.transfermarkt.com/spielbericht/index/spielbericht/2486844) |
| Antoine Griezmann | Gavi | Barcelona 2021-08-29 | [3605059](https://www.transfermarkt.com/spielbericht/index/spielbericht/3605059) |
| N'Golo Kanté | Nathan Aké | Chelsea 2017-05-15 | [2698319](https://www.transfermarkt.com/spielbericht/index/spielbericht/2698319) |
| Joe Hart | Patrice Evra | West Ham United 2018-04-08 | [2872438](https://www.transfermarkt.com/spielbericht/index/spielbericht/2872438) |
| João Cancelo | Andrea Barzagli | Juventus 2018-09-26 | [3080981](https://www.transfermarkt.com/spielbericht/index/spielbericht/3080981) |
| Bukayo Saka | Laurent Koscielny | Arsenal 2018-12-13 | [3098800](https://www.transfermarkt.com/spielbericht/index/spielbericht/3098800) |
| Arjen Robben | Emre Can | Bayern Munich 2012-10-31 | [2258321](https://www.transfermarkt.com/spielbericht/index/spielbericht/2258321) |
| Alexis Sánchez | Emiliano Martínez | Arsenal 2017-04-10 | [2698347](https://www.transfermarkt.com/spielbericht/index/spielbericht/2698347) |
| Toni Kroos | Ángel Di María | Real Madrid 2014-08-19 | [2481145](https://www.transfermarkt.com/spielbericht/index/spielbericht/2481145) |
| James Rodríguez | Martin Ødegaard | Real Madrid 2016-11-30 | [2767522](https://www.transfermarkt.com/spielbericht/index/spielbericht/2767522) |
| Alisson | Thomas Vermaelen | Roma 2017-02-23 | [2805674](https://www.transfermarkt.com/spielbericht/index/spielbericht/2805674) |
| Harry Maguire | Youri Tielemans | Leicester City 2019-05-12 | [3050565](https://www.transfermarkt.com/spielbericht/index/spielbericht/3050565) |
| Achraf Hakimi | Shinji Kagawa | Borussia Dortmund 2018-10-31 | [3096460](https://www.transfermarkt.com/spielbericht/index/spielbericht/3096460) |
| Phil Foden | Yaya Touré | Manchester City 2017-12-06 | [2917448](https://www.transfermarkt.com/spielbericht/index/spielbericht/2917448) |
| Eden Hazard | James Rodríguez | Real Madrid 2019-09-22 | [3208676](https://www.transfermarkt.com/spielbericht/index/spielbericht/3208676) |
| Lamine Yamal | Sergio Busquets | Barcelona 2023-04-29 | [3886650](https://www.transfermarkt.com/spielbericht/index/spielbericht/3886650) |
| Robert Lewandowski | Pepe Reina | Bayern Munich 2015-04-11 | [2460869](https://www.transfermarkt.com/spielbericht/index/spielbericht/2460869) |
| Romelu Lukaku | John Terry | Chelsea 2013-08-21 | [2350376](https://www.transfermarkt.com/spielbericht/index/spielbericht/2350376) |
| Diego Costa | Mohamed Salah | Chelsea 2014-12-10 | [2495371](https://www.transfermarkt.com/spielbericht/index/spielbericht/2495371) |
| Ricardo Quaresma | Shinji Kagawa | Beşiktaş 2019-03-16 | [3069940](https://www.transfermarkt.com/spielbericht/index/spielbericht/3069940) |
| Sergio Ramos | Mauro Icardi | Paris Saint-Germain 2022-01-23 | [3589359](https://www.transfermarkt.com/spielbericht/index/spielbericht/3589359) |
| Sergio Agüero | Maicon | Manchester City 2012-11-21 | [2262225](https://www.transfermarkt.com/spielbericht/index/spielbericht/2262225) |
| Kylian Mbappé | Fábio Coentrão | Monaco 2016-01-24 | [2609680](https://www.transfermarkt.com/spielbericht/index/spielbericht/2609680) |
| João Félix | Jorginho | Chelsea 2023-01-12 | [3837991](https://www.transfermarkt.com/spielbericht/index/spielbericht/3837991) |
| Carlos Tevez | Kingsley Coman | Juventus 2014-08-30 | [2478590](https://www.transfermarkt.com/spielbericht/index/spielbericht/2478590) |

### [Unexpected Coaches](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-7-3600-0-1)

В 100 партиях показано 44 из 44 разных связей. Раунды с повтором участника предыдущей игры — 0. В каждой сетке пять разных клубов. Для каждой связи указан один подтверждающий матч.

| Игрок | Тренер | Команда и дата | Протокол |
| --- | --- | --- | --- |
| Joshua Zirkzee | Hansi Flick | Bayern Munich 2019-12-18 | [3203574](https://www.transfermarkt.com/spielbericht/index/spielbericht/3203574) |
| Martin Ødegaard | Carlo Ancelotti | Real Madrid 2015-05-23 | [2475556](https://www.transfermarkt.com/spielbericht/index/spielbericht/2475556) |
| Serge Gnabry | Arsène Wenger | Arsenal 2014-01-24 | [2421952](https://www.transfermarkt.com/spielbericht/index/spielbericht/2421952) |
| Fabinho | José Mourinho | Real Madrid 2013-05-08 | [2242976](https://www.transfermarkt.com/spielbericht/index/spielbericht/2242976) |
| Kevin De Bruyne | José Mourinho | Chelsea 2013-08-18 | [2350366](https://www.transfermarkt.com/spielbericht/index/spielbericht/2350366) |
| Pepe Reina | Pep Guardiola | Bayern Munich 2015-04-11 | [2460869](https://www.transfermarkt.com/spielbericht/index/spielbericht/2460869) |
| Joe Hart | Pep Guardiola | Manchester City 2016-08-24 | [2740475](https://www.transfermarkt.com/spielbericht/index/spielbericht/2740475) |
| Achraf Hakimi | Zinedine Zidane | Real Madrid 2018-05-12 | [2899910](https://www.transfermarkt.com/spielbericht/index/spielbericht/2899910) |
| Théo Hernandez | Zinedine Zidane | Real Madrid 2018-05-09 | [2899873](https://www.transfermarkt.com/spielbericht/index/spielbericht/2899873) |
| Ivan Perišić | Jürgen Klopp | Borussia Dortmund 2012-12-04 | [2262233](https://www.transfermarkt.com/spielbericht/index/spielbericht/2262233) |
| Roberto Firmino | Brendan Rodgers | Liverpool 2015-09-12 | [2577958](https://www.transfermarkt.com/spielbericht/index/spielbericht/2577958) |
| Iago Aspas | Brendan Rodgers | Liverpool 2014-01-05 | [2387429](https://www.transfermarkt.com/spielbericht/index/spielbericht/2387429) |
| Anthony Martial | Claudio Ranieri | Monaco 2013-12-14 | [2330956](https://www.transfermarkt.com/spielbericht/index/spielbericht/2330956) |
| Fabinho | Claudio Ranieri | Monaco 2014-04-26 | [2331173](https://www.transfermarkt.com/spielbericht/index/spielbericht/2331173) |
| Nicolas Anelka | Antonio Conte | Juventus 2013-02-16 | [2251497](https://www.transfermarkt.com/spielbericht/index/spielbericht/2251497) |
| Nathan Aké | Antonio Conte | Chelsea 2017-05-15 | [2698319](https://www.transfermarkt.com/spielbericht/index/spielbericht/2698319) |
| Sergio Reguilón | Diego Simeone | Atlético Madrid 2023-06-04 | [3844558](https://www.transfermarkt.com/spielbericht/index/spielbericht/3844558) |
| Casemiro | José Mourinho | Real Madrid 2013-04-20 | [2242945](https://www.transfermarkt.com/spielbericht/index/spielbericht/2242945) |
| João Félix | Frank Lampard | Chelsea 2023-05-13 | [3838616](https://www.transfermarkt.com/spielbericht/index/spielbericht/3838616) |
| Dele Alli | Frank Lampard | Everton 2022-05-22 | [3592161](https://www.transfermarkt.com/spielbericht/index/spielbericht/3592161) |
| Víctor Valdés | Louis van Gaal | Manchester United 2015-05-24 | [2486844](https://www.transfermarkt.com/spielbericht/index/spielbericht/2486844) |
| Daley Blind | Julian Nagelsmann | Bayern Munich 2023-02-18 | [3839369](https://www.transfermarkt.com/spielbericht/index/spielbericht/3839369) |
| Douglas Costa | Andrea Pirlo | Juventus 2020-09-27 | [3433200](https://www.transfermarkt.com/spielbericht/index/spielbericht/3433200) |
| Sergio Ramos | Mauricio Pochettino | Paris Saint-Germain 2022-05-21 | [3589606](https://www.transfermarkt.com/spielbericht/index/spielbericht/3589606) |
| Mario Balotelli | Patrick Vieira | Nice 2018-10-21 | [3047556](https://www.transfermarkt.com/spielbericht/index/spielbericht/3047556) |
| Richarlison | Rafael Benítez | Everton 2021-12-06 | [3592062](https://www.transfermarkt.com/spielbericht/index/spielbericht/3592062) |
| Wayne Rooney | Ronald Koeman | Everton 2017-10-15 | [2872185](https://www.transfermarkt.com/spielbericht/index/spielbericht/2872185) |
| Philippe Coutinho | Xavi | Barcelona 2021-12-04 | [3607572](https://www.transfermarkt.com/spielbericht/index/spielbericht/3607572) |
| Emre Can | Maurizio Sarri | Juventus 2019-10-26 | [3229252](https://www.transfermarkt.com/spielbericht/index/spielbericht/3229252) |
| Bukayo Saka | Unai Emery | Arsenal 2019-11-28 | [3252519](https://www.transfermarkt.com/spielbericht/index/spielbericht/3252519) |
| Mesut Özil | Mikel Arteta | Arsenal 2020-02-27 | [3292006](https://www.transfermarkt.com/spielbericht/index/spielbericht/3292006) |
| Mikel Merino | Thomas Tuchel | Borussia Dortmund 2016-12-20 | [2704453](https://www.transfermarkt.com/spielbericht/index/spielbericht/2704453) |
| Mohamed Salah | Vincenzo Montella | Fiorentina 2015-05-14 | [2560698](https://www.transfermarkt.com/spielbericht/index/spielbericht/2560698) |
| Miroslav Klose | Simone Inzaghi | Lazio 2016-05-15 | [2604347](https://www.transfermarkt.com/spielbericht/index/spielbericht/2604347) |
| Jack Wilshere | Manuel Pellegrini | West Ham United 2018-08-25 | [3050187](https://www.transfermarkt.com/spielbericht/index/spielbericht/3050187) |
| Rio Ferdinand | Harry Redknapp | Queens Park Rangers 2015-01-04 | [2517348](https://www.transfermarkt.com/spielbericht/index/spielbericht/2517348) |
| David Beckham | Carlo Ancelotti | Paris Saint-Germain 2013-03-17 | [2224077](https://www.transfermarkt.com/spielbericht/index/spielbericht/2224077) |
| Ashley Cole | Rudi Garcia | Roma 2015-03-08 | [2478845](https://www.transfermarkt.com/spielbericht/index/spielbericht/2478845) |
| Georginio Wijnaldum | Rafael Benítez | Newcastle United 2016-05-07 | [2578261](https://www.transfermarkt.com/spielbericht/index/spielbericht/2578261) |
| Marcel Sabitzer | Erik ten Hag | Manchester United 2023-04-13 | [4041608](https://www.transfermarkt.com/spielbericht/index/spielbericht/4041608) |
| Bacary Sagna | Roberto De Zerbi | Benevento 2018-05-20 | [2897537](https://www.transfermarkt.com/spielbericht/index/spielbericht/2897537) |
| Keylor Navas | Luis Enrique | Paris Saint-Germain 2024-05-19 | [4094883](https://www.transfermarkt.com/spielbericht/index/spielbericht/4094883) |
| Harry Kane | André Villas-Boas | Tottenham Hotspur 2013-08-29 | [2360978](https://www.transfermarkt.com/spielbericht/index/spielbericht/2360978) |
| Emiliano Martínez | Arsène Wenger | Arsenal 2017-04-10 | [2698347](https://www.transfermarkt.com/spielbericht/index/spielbericht/2698347) |

## Connections

Проверены все 1800 сеток. В них использовано 84 из 84 признаков. Повтор семейств в одной сетке — 0. Несколько групп по матчам — 0. Неоднозначные разбиения по каталогу — 0. Для каждой сетки проверены пересечения со всеми критериями, затем независимый перебор разбиений по битовым маскам. На поле всегда ровно четыре подходящие четвёрки.

Семейства в серии из 100 сеток. HISTORIC_MATCH × 57, NATIONAL_TEAM × 53, TEAM_ACHIEVEMENT × 51, INDIVIDUAL_AWARD × 50, SHIRT_NUMBER × 48, CLUB_HISTORY × 48, SPECIAL_FACT × 34, TRANSFER × 24, COACH × 22, GOAL_RECORD × 13.

Состав A/B/C. 3/10/3 × 61, 2/10/4 × 22, 3/9/4 × 17.

### [Сетка 1](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-1-4281726142-0-1)

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| İlkay Gündoğan | Nacho | Sergio Ramos | Christian Fuchs |
| Radamel Falcao | Emmanuel Adebayor | Álvaro Morata | Roberto Soldado |
| Gareth Bale | Andrés Iniesta | Sergio Reguilón | Robert Huth |
| Danny Drinkwater | Jamie Vardy | Tammy Abraham | Fernando Torres |

**Чемпионы АПЛ с Leicester City в 2015/16** — Robert Huth (2015/16), Jamie Vardy (2015/16), Christian Fuchs (2015/16), Danny Drinkwater (2015/16).

**Начали финал ЛЧ с капитанской повязкой и победили (2014–2025)** — İlkay Gündoğan (2023), Nacho (2024), Andrés Iniesta (2015), Sergio Ramos (2018).

**Носили №9 в Chelsea (с лета 2007 по декабрь 2025)** — Álvaro Morata (2017), Fernando Torres (2011), Radamel Falcao (2015), Tammy Abraham (2019).

**Играли за Tottenham Hotspur и Real Madrid в 2000–2024** — Emmanuel Adebayor (2011 / 2011), Gareth Bale (2007 / 2013), Roberto Soldado (2013 / 2005), Sergio Reguilón (2020 / 2018).

### [Сетка 2](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-1-700261843-0-1)

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| Iker Casillas | Aleksandar Mitrović | Joe Hart | Hugo Lloris |
| Adrien Rabiot | Gavi | Richarlison | Andrej Kramarić |
| Petr Čech | Aurélien Tchouaméni | Kylian Mbappé | Arjen Robben |
| Ederson | Zlatan Ibrahimović | Alisson | Xabi Alonso |

**Вратари победителей в финалах ЛЧ (2012–2025)** — Alisson (2019), Petr Čech (2012), Iker Casillas (2014), Ederson (2023).

**Играли за клубы Guardiola и Mourinho в 2004–2024** — Arjen Robben (Bayern Munich / Chelsea), Joe Hart (Manchester City / Tottenham Hotspur), Xabi Alonso (Bayern Munich / Real Madrid), Zlatan Ibrahimović (Barcelona / Inter Milan).

**В старте France · Argentina vs France · 2022-12-18 · 3–3** — Hugo Lloris (2022-12-18), Aurélien Tchouaméni (2022-12-18), Adrien Rabiot (2022-12-18), Kylian Mbappé (2022-12-18).

**Играли под №9 на ЧМ 2022** — Andrej Kramarić (2022 · Croatia), Richarlison (2022 · Brazil), Aleksandar Mitrović (2022 · Serbia), Gavi (2022 · Spain).

### [Сетка 3](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-1-3282999739-0-1)

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| Ángel Di María | David Villa | Cristiano Ronaldo | Daniel Sturridge |
| Niklas Süle | Mohamed Salah | Joe Cole | Victor Moses |
| Mauro Camoranesi | Benjamin Pavard | Francesco Totti | Jérôme Boateng |
| Alessandro Nesta | Gianluca Zambrotta | Manuel Neuer | Dirk Kuyt |

**Выиграли ЧМ 2006 и выходили в старте на турнире** — Mauro Camoranesi (Italy · 2006), Francesco Totti (Italy · 2006), Gianluca Zambrotta (Italy · 2006), Alessandro Nesta (Italy · 2006).

**Играли за Liverpool и Chelsea в 2000–2024** — Daniel Sturridge (2013 / 2009), Victor Moses (2013 / 2012), Joe Cole (2010 / 2003), Mohamed Salah (2017 / 2014).

**Требл Bayern Munich в сезоне 2019/20** — Jérôme Boateng (2019/20), Manuel Neuer (2019/20), Niklas Süle (2019/20), Benjamin Pavard (2019/20).

**Играли под №7 на ЧМ 2010** — Dirk Kuyt (2010 · Netherlands), Ángel Di María (2010 · Argentina), David Villa (2010 · Spain), Cristiano Ronaldo (2010 · Portugal).

## Link

В банке 1553 заданий и 151 целей. В серии 5+0 — 80, 4+1 — 20. Нарушений ограничения на сборную во всём банке — 0. Разных клубов в серии — 39. Количество клубов на пятёрку и частота — 3 × 45, 2 × 32, 4 × 22, 5 × 1. Пересечение проверено в пределах графа известных выходов на поле.

Дополнительная проверка Link на каждом уровне. По 1 000 показов с начальным состоянием генератора 311, 312 и 313. Проверены повторы цели подряд и повтор задания среди последних 30 показов.

| Уровень | 5 + 0 | 4 + 1 | Повторов цели подряд | Повторов задания за 30 показов |
| --- | --- | --- | --- | --- |
| Лёгкий | 800 | 200 | 0 | 0 |
| Средний | 799 | 201 | 0 | 0 |
| Эксперт | 800 | 200 | 0 | 0 |

### [Ángel Di María](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-2-0-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| David Luiz | Benfica | 2010-04-01 | Liverpool | [ЛЕ](https://en.wikipedia.org/wiki/2009%E2%80%9310_UEFA_Europa_League_knockout_phase) |
| Wayne Rooney | Manchester United | 2015-05-24 | Hull City | [Протокол 2486844](https://www.transfermarkt.com/spielbericht/index/spielbericht/2486844) |
| Dušan Vlahović | Juventus | 2023-05-11 | Sevilla | [Протокол 4061718](https://www.transfermarkt.com/spielbericht/index/spielbericht/4061718) |
| Marco Verratti | Paris Saint-Germain | 2022-05-21 | FC Metz | [Протокол 3589606](https://www.transfermarkt.com/spielbericht/index/spielbericht/3589606) |
| Karim Benzema | Real Madrid | 2014-05-24 | Atlético Madrid | [Протокол 2456475](https://www.transfermarkt.com/spielbericht/index/spielbericht/2456475) |

### [Sergio Ramos](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-2-3454148149-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| Marcos Acuña | Sevilla | 2024-03-17 | Real Club Celta de Vigo S. A. D. | [Протокол 4112991](https://www.transfermarkt.com/spielbericht/index/spielbericht/4112991) |
| Nuno Mendes | Paris Saint-Germain | 2023-04-15 | Racing Club de Lens | [Протокол 3840271](https://www.transfermarkt.com/spielbericht/index/spielbericht/3840271) |
| Jesús Navas | Sevilla | 2024-03-17 | Real Club Celta de Vigo S. A. D. | [Протокол 4112991](https://www.transfermarkt.com/spielbericht/index/spielbericht/4112991) |
| Keylor Navas | Real Madrid | 2019-04-03 | Valencia | [Протокол 3080871](https://www.transfermarkt.com/spielbericht/index/spielbericht/3080871) |
| Mesut Özil | Real Madrid | 2013-08-26 | Granada CF | [Протокол 2341129](https://www.transfermarkt.com/spielbericht/index/spielbericht/2341129) |

### [Luis Suárez](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-2-2659867003-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| Koke | Atlético Madrid | 2022-05-15 | Sevilla | [Протокол 3611500](https://www.transfermarkt.com/spielbericht/index/spielbericht/3611500) |
| José Giménez | Atlético Madrid | 2022-05-15 | Sevilla | [Протокол 3611500](https://www.transfermarkt.com/spielbericht/index/spielbericht/3611500) |
| Raheem Sterling | Liverpool | 2014-05-11 | Newcastle United | [Протокол 2332272](https://www.transfermarkt.com/spielbericht/index/spielbericht/2332272) |
| Andrés Iniesta | Barcelona | 2018-05-20 | Real Sociedad | [Протокол 2899920](https://www.transfermarkt.com/spielbericht/index/spielbericht/2899920) |
| Steven Gerrard | Liverpool | 2014-05-11 | Newcastle United | [Протокол 2332272](https://www.transfermarkt.com/spielbericht/index/spielbericht/2332272) |

### [Robert Lewandowski](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-2-1398888051-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| Javi Martínez | Bayern Munich | 2020-12-05 | RB Leipzig | [Протокол 3413036](https://www.transfermarkt.com/spielbericht/index/spielbericht/3413036) |
| Nuri Şahin | Borussia Dortmund | 2014-05-17 | Bayern Munich | [Протокол 2453761](https://www.transfermarkt.com/spielbericht/index/spielbericht/2453761) |
| Joshua Kimmich | Bayern Munich | 2022-05-14 | Wolfsburg | [Протокол 3588668](https://www.transfermarkt.com/spielbericht/index/spielbericht/3588668) |
| Gerard Piqué | Barcelona | 2022-11-05 | UD Almería | [Протокол 3886417](https://www.transfermarkt.com/spielbericht/index/spielbericht/3886417) |
| Pierre-Emerick Aubameyang | Borussia Dortmund | 2014-04-05 | Wolfsburg | [Протокол 2321307](https://www.transfermarkt.com/spielbericht/index/spielbericht/2321307) |

### [Frank Lampard](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk4-2-1059188838-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| André Schürrle | Chelsea | 2014-05-04 | Norwich City | [Протокол 2332256](https://www.transfermarkt.com/spielbericht/index/spielbericht/2332256) |
| César Azpilicueta | Chelsea | 2014-04-27 | Liverpool | [Протокол 2332251](https://www.transfermarkt.com/spielbericht/index/spielbericht/2332251) |
| Jack Wilshere | England (сборная) | 2014-06-24 | Costa Rica | [ЧМ M-2014-37](https://github.com/jfjelstul/worldcup) |
| Vincent Kompany | Manchester City | 2015-03-21 | West Bromwich Albion | [Протокол 2486762](https://www.transfermarkt.com/spielbericht/index/spielbericht/2486762) |
| Fernandinho | Manchester City | 2015-05-24 | Southampton | [Протокол 2486846](https://www.transfermarkt.com/spielbericht/index/spielbericht/2486846) |

## Реальные изображения

| Объекты | С настоящим файлом | Всего |
| --- | --- | --- |
| Футболисты в поиске | 573 | 573 |
| Тренеры в парах | 33 | 33 |
| Клубы в справочнике | 64 | 125 |
| Клубы в цепочках, матчах и связях | 55 | 107 |

Здесь учтены только локальные файлы с подтверждённым источником. Клубная графика включает словесные знаки, исторические версии (в том числе Real Madrid и Arsenal) и упрощённые изображения (Paris Saint-Germain). Заглушки в числителе отсутствуют. [Авторы и лицензии](https://yagomodril2004-art.github.io/ballknowledge/credits.html).
