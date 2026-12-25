# BallKnowledge · контрольный прогон

По 100 последовательных показов через тот же выборщик, что и в меню. Лёгкий уровень, начальное состояние генератора 301 плюс номер режима с нуля. Для Missing Players выполнены две серии. История заполнена при показе. Уникальность считается по составу задания, порядок карточек не учитывается.

| Режим | Лёгкий банк | Средний банк | Запусков | Разных | Повторов | Тем или целей |
| --- | --- | --- | --- | --- | --- | --- |
| Top 10 | 36 | 36 | 100 | 36 | 64 | 18 |
| Connections | 1200 | 1200 | 100 | 100 | 0 | 100 |
| Link | 1567 | 1567 | 100 | 100 | 0 | 53 |
| Impostor | 335 | 335 | 100 | 100 | 0 | 48 |
| Guess the Goal | 20 | 20 | 100 | 20 | 80 | 20 |
| Missing Players × 1 | 490 | 561 | 100 | 100 | 0 | 41 |
| Missing Players × 3 | 864 | 888 | 100 | 100 | 0 | 46 |
| Unexpected Teammates | 310 | 751 | 100 | 100 | 0 | 100 |
| Unexpected Coaches | 281 | 540 | 100 | 100 | 0 | 100 |
| Transfer Detective | 275 | 275 | 100 | 100 | 0 | 61 |
| Career Order | 121 | 48 | 100 | 100 | 0 | 48 |

В столбце тем учитывается клуб или предмет рейтинга, набор признаков, цель Link, матч, автор гола, набор пар или карьера. Варианты скрытых игроков считаются отдельно. В банках разных уровней есть пересечения. Складывать их размеры нельзя.

## Темы, периоды и частота

Первые пять тем и три частых участника в каждом режиме. Для составов считаются все 11 игроков. В парах учитываются обе колонки. В рейтингах используется начало периода. Для групп, связей, пар и карьер считаются датированные факты, поэтому сумма бывает больше ста. Ранние даты относятся к ЧМ-1998 и этапам карьеры. Полная выборка находится в [audit.json](data/audit.json).

| Режим | Темы | Периоды | Участники |
| --- | --- | --- | --- |
| Top 10 | PL × 53, Liga × 25, UCL × 16, WC × 6 | 2010–19 × 90, 2020+ × 7, 2000–09 × 3 | Lionel Messi × 31, Luis Suárez × 24, Harry Kane × 24 |
| Connections | HISTORIC_MATCH × 53, NATIONAL_TEAM × 52, GOAL_RECORD × 45, TEAM_ACHIEVEMENT × 44, CLUB_HISTORY × 44 | 2010–19 × 770, 2020+ × 367, без года × 236, 2000–09 × 222, до 2000 × 5 | Kingsley Coman × 18, Mohamed Salah × 17, Danny Drinkwater × 16 |
| Link | 5+0 × 79, 4+1 × 21 | 2010–19 × 267, 2020+ × 233 | André Schürrle × 7, Vitinha × 7, Radamel Falcao × 7 |
| Impostor | UCL × 36, WC × 20, Euro × 16, Liga × 15, PL × 13 | 2010–19 × 53, 2020+ × 47 | Karim Benzema × 15, Toni Kroos × 11, Sergio Ramos × 10 |
| Guess the Goal | WC × 40, UCL × 30, Euro × 15, PL × 10, Liga × 5 | 2010–19 × 65, 2020+ × 25, до 2000 × 10 | James Rodríguez × 5, Lucas Moura × 5, Benjamin Pavard × 5 |
| Missing Players × 1 | Liga × 28, WC × 27, Euro × 22, PL × 16, UCL × 7 | 2010–19 × 50, 2020+ × 44, 2000–09 × 6 | Sergio Ramos × 25, Karim Benzema × 24, Toni Kroos × 22 |
| Missing Players × 3 | UCL × 31, WC × 23, Liga × 19, Euro × 18, PL × 9 | 2010–19 × 61, 2020+ × 39 | Sergio Ramos × 33, Karim Benzema × 30, Luka Modrić × 28 |
| Unexpected Teammates | Real Madrid × 63, Manchester City × 58, Chelsea × 57, Atlético Madrid × 46, Barcelona × 45 | 2010–19 × 414, 2000–09 × 57, 2020+ × 29 | Antoine Griezmann × 46, Jan Oblak × 46, Lionel Messi × 45 |
| Unexpected Coaches | Barcelona × 68, Real Madrid × 53, Leicester City × 47, Atlético Madrid × 47, Liverpool × 46 | 2010–19 × 365, 2000–09 × 135 | Antoine Griezmann × 47, Diego Simeone × 47, Jamie Vardy × 47 |
| Transfer Detective | Chelsea × 13, Real Madrid × 12, Liverpool × 8, Inter Milan × 8, Paris Saint-Germain × 8 | 2010–19 × 273, 2020+ × 168, 2000–09 × 137, до 2000 × 22 | Fernando Torres × 3, Memphis Depay × 3, Zlatan Ibrahimović × 3 |
| Career Order | Ángel Di María × 3, Álvaro Morata × 3, Radamel Falcao × 3, Edinson Cavani × 3, Ricardo Quaresma × 3 | 2010–19 × 257, 2020+ × 123, 2000–09 × 108, до 2000 × 12 | Ángel Di María × 3, Álvaro Morata × 3, Radamel Falcao × 3 |

## Connections

Проверены все 1200 сеток. В них использовано 70 из 70 признаков. Повтор семейств в одной сетке — 0. Несколько групп по матчам — 0. Неоднозначные разбиения по каталогу — 0. Для каждой сетки проверены пересечения со всеми критериями, затем независимый перебор разбиений по битовым маскам. На поле всегда ровно четыре подходящие четвёрки.

Семейства в серии из 100 сеток. HISTORIC_MATCH × 53, NATIONAL_TEAM × 52, GOAL_RECORD × 45, TEAM_ACHIEVEMENT × 44, CLUB_HISTORY × 44, SHIRT_NUMBER × 41, SPECIAL_FACT × 33, INDIVIDUAL_AWARD × 33, TRANSFER × 29, COACH × 26.

Состав A/B/C. 3/10/3 × 51, 3/9/4 × 26, 2/10/4 × 23.

### [Сетка 1](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-1-2590229045-0-1)

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| Jamie Vardy | Cristiano Ronaldo | Gerard Piqué | Achraf Hakimi |
| Edinson Cavani | Marc Albrighton | N'Golo Kanté | Alexis Sánchez |
| Kai Havertz | Sergio Ramos | Kingsley Coman | Mohamed Salah |
| Divock Origi | Christian Fuchs | Memphis Depay | Miralem Pjanić |

**Чемпионы АПЛ с Leicester City в 2015/16** — Jamie Vardy (2015/16), N'Golo Kanté (2015/16), Christian Fuchs (2015/16), Marc Albrighton (2015/16).

**Играли под №7 в Manchester United в 2000–2024** — Memphis Depay (2015/16), Alexis Sánchez (2018/19), Edinson Cavani (2020/21), Cristiano Ronaldo (2007/08).

**Забивали в финалах ЛЧ в 2019–2024 без серий пенальти** — Kingsley Coman (2020), Mohamed Salah (2019), Divock Origi (2019), Kai Havertz (2021).

**Играли в клубе и с Messi, и с Cristiano Ronaldo к июню 2024** — Miralem Pjanić (Barcelona / Juventus), Achraf Hakimi (Paris Saint-Germain / Real Madrid), Gerard Piqué (Barcelona / Manchester United), Sergio Ramos (Paris Saint-Germain / Real Madrid).

### [Сетка 2](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-1-1798480200-0-1)

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| Marco Materazzi | Ángel Di María | Paul Pogba | Emmanuel Adebayor |
| James Rodríguez | Olivier Giroud | Joshua Kimmich | Roberto Soldado |
| Gareth Bale | Andrés Iniesta | Son Heung-min | Lucas Hernandez |
| Leon Goretzka | Neymar | Rafael van der Vaart | Niklas Süle |

**Забивали в финалах ЧМ в 1998–2022 без серий пенальти** — Paul Pogba (2018), Marco Materazzi (2006), Ángel Di María (2022), Andrés Iniesta (2010).

**Победители премии Пушкаша в 2009–2022** — Son Heung-min (2020), Neymar (2011), James Rodríguez (2014), Olivier Giroud (2017).

**Требл Bayern Munich в сезоне 2019/20** — Joshua Kimmich (2019/20), Niklas Süle (2019/20), Leon Goretzka (2019/20), Lucas Hernandez (2019/20).

**Играли за Tottenham Hotspur и Real Madrid в 2000–2024** — Emmanuel Adebayor (2011 / 2011), Gareth Bale (2007 / 2013), Rafael van der Vaart (2010 / 2008), Roberto Soldado (2013 / 2005).

### [Сетка 3](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-1-700262752-0-1)

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| Mesut Özil | Benedikt Höwedes | Miroslav Klose | Thibaut Courtois |
| Thiago | Diego Forlán | Álvaro Morata | Filipe Luís |
| Kasper Schmeichel | Zinedine Zidane | Marcos Alonso | Sami Khedira |
| Raúl | Roberto Carlos | Radamel Falcao | Gianluigi Buffon |

**Выиграли ЧМ 2014 и выходили в старте на турнире** — Mesut Özil (Germany · 2014), Sami Khedira (Germany · 2014), Miroslav Klose (Germany · 2014), Benedikt Höwedes (Germany · 2014).

**Играли за Chelsea и Atlético Madrid в 2000–2024** — Thibaut Courtois (2014–18 / 2011–14), Álvaro Morata (2017–19 / 2019–20), Filipe Luís (2014–15 / 2015–19), Radamel Falcao (2015 / 2011).

**Сыновья игроков национальных сборных** — Kasper Schmeichel (Peter Schmeichel), Diego Forlán (Pablo Forlán), Thiago (Mazinho), Marcos Alonso (Marcos Alonso Peña).

**Вторые в голосовании за «Золотой мяч» в 2000–2023** — Gianluigi Buffon (2006), Raúl (2001), Zinedine Zidane (2000), Roberto Carlos (2002).

## Link

В банке 1567 заданий и 152 целей. В серии 5+0 — 79, 4+1 — 21. Нарушений ограничения на сборную во всём банке — 0. Разных клубов в серии — 42. Количество клубов на пятёрку и частота — 3 × 48, 2 × 32, 4 × 18, 5 × 2. Пересечение проверено в пределах графа известных выходов на поле.

Дополнительная проверка Link на каждом уровне. По 1 000 показов с начальным состоянием генератора 311, 312 и 313. Проверены повторы цели подряд и повтор задания среди последних 30 показов.

| Уровень | 5 + 0 | 4 + 1 | Повторов цели подряд | Повторов задания за 30 показов |
| --- | --- | --- | --- | --- |
| Лёгкий | 801 | 199 | 0 | 0 |
| Средний | 800 | 200 | 0 | 0 |
| Эксперт | 799 | 201 | 0 | 0 |

### [Ángel Di María](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-2-0-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| David Luiz | Benfica | 2010-04-01 | Liverpool | [ЛЕ](https://en.wikipedia.org/wiki/2009%E2%80%9310_UEFA_Europa_League_knockout_phase) |
| Wayne Rooney | Manchester United | 2015-05-24 | Hull City | [Протокол 2486844](https://www.transfermarkt.com/spielbericht/index/spielbericht/2486844) |
| Dušan Vlahović | Juventus | 2023-05-11 | Sevilla | [Протокол 4061718](https://www.transfermarkt.com/spielbericht/index/spielbericht/4061718) |
| Marco Verratti | Paris Saint-Germain | 2022-05-21 | FC Metz | [Протокол 3589606](https://www.transfermarkt.com/spielbericht/index/spielbericht/3589606) |
| Karim Benzema | Real Madrid | 2014-05-24 | Atlético Madrid | [Протокол 2456475](https://www.transfermarkt.com/spielbericht/index/spielbericht/2456475) |

### [Robert Lewandowski](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-2-3631075913-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| Jérôme Boateng | Bayern Munich | 2021-05-22 | FC Augsburg 1907 | [Протокол 3412874](https://www.transfermarkt.com/spielbericht/index/spielbericht/3412874) |
| Nuri Şahin | Borussia Dortmund | 2014-05-17 | Bayern Munich | [Протокол 2453761](https://www.transfermarkt.com/spielbericht/index/spielbericht/2453761) |
| Jules Koundé | Barcelona | 2024-03-17 | Atlético Madrid | [Протокол 4112985](https://www.transfermarkt.com/spielbericht/index/spielbericht/4112985) |
| Raphinha | Barcelona | 2024-03-17 | Atlético Madrid | [Протокол 4112985](https://www.transfermarkt.com/spielbericht/index/spielbericht/4112985) |
| Philipp Lahm | Bayern Munich | 2017-05-20 | Sport-Club Freiburg | [Протокол 2704704](https://www.transfermarkt.com/spielbericht/index/spielbericht/2704704) |

### [Cristiano Ronaldo](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-2-1318822614-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| Aaron Ramsey | Juventus | 2021-04-25 | Fiorentina | [Протокол 3433507](https://www.transfermarkt.com/spielbericht/index/spielbericht/3433507) |
| Raphaël Varane | Real Madrid | 2018-05-26 | Liverpool | [Протокол 3038747](https://www.transfermarkt.com/spielbericht/index/spielbericht/3038747) |
| Dani Carvajal | Real Madrid | 2018-05-26 | Liverpool | [Протокол 3038747](https://www.transfermarkt.com/spielbericht/index/spielbericht/3038747) |
| Paul Pogba | Manchester United | 2022-04-16 | Norwich City | [Протокол 3592218](https://www.transfermarkt.com/spielbericht/index/spielbericht/3592218) |
| Lisandro Martínez | Manchester United | 2022-11-06 | Aston Villa | [Протокол 3838226](https://www.transfermarkt.com/spielbericht/index/spielbericht/3838226) |

### [Kevin De Bruyne](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-2-1688952445-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| André Schürrle | Wolfsburg | 2015-05-02 | Hannover 96 | [Протокол 2460898](https://www.transfermarkt.com/spielbericht/index/spielbericht/2460898) |
| João Cancelo | Manchester City | 2023-01-14 | Manchester United | [Протокол 3838799](https://www.transfermarkt.com/spielbericht/index/spielbericht/3838799) |
| Pablo Zabaleta | Manchester City | 2017-04-27 | Manchester United | [Протокол 2698338](https://www.transfermarkt.com/spielbericht/index/spielbericht/2698338) |
| Luiz Gustavo | Wolfsburg | 2015-08-22 | 1.FC Köln | [Протокол 2581178](https://www.transfermarkt.com/spielbericht/index/spielbericht/2581178) |
| Frank Lampard | Chelsea | 2013-08-26 | Manchester United | [Протокол 2350375](https://www.transfermarkt.com/spielbericht/index/spielbericht/2350375) |

### [Luis Suárez](https://yagomodril2004-art.github.io/ballknowledge/play.html#bk3-2-4154527990-0-1)

| Партнёр | Команда | Матч | Соперник | Источник |
| --- | --- | --- | --- | --- |
| Claudio Bravo | Barcelona | 2016-08-20 | Real Betis | [Протокол 2718711](https://www.transfermarkt.com/spielbericht/index/spielbericht/2718711) |
| Yannick Carrasco | Atlético Madrid | 2022-05-15 | Sevilla | [Протокол 3611500](https://www.transfermarkt.com/spielbericht/index/spielbericht/3611500) |
| Simon Mignolet | Liverpool | 2014-05-11 | Newcastle United | [Протокол 2332272](https://www.transfermarkt.com/spielbericht/index/spielbericht/2332272) |
| Jordan Henderson | Liverpool | 2014-05-11 | Newcastle United | [Протокол 2332272](https://www.transfermarkt.com/spielbericht/index/spielbericht/2332272) |
| Federico Valverde | Uruguay (сборная) | 2022-12-02 | Ghana | [ЧМ M-2022-45](https://github.com/jfjelstul/worldcup) |

## Реальные изображения

| Объекты | С настоящим файлом | Всего |
| --- | --- | --- |
| Футболисты в поиске | 540 | 540 |
| Тренеры в парах | 26 | 26 |
| Клубы в справочнике | 64 | 123 |
| Клубы в цепочках, матчах и связях | 56 | 108 |

Здесь учтены только локальные файлы с подтверждённым источником. Клубная графика включает словесные знаки, исторические версии (в том числе Real Madrid и Arsenal) и упрощённые изображения (Paris Saint-Germain). Заглушки в числителе отсутствуют. [Авторы и лицензии](https://yagomodril2004-art.github.io/ballknowledge/credits.html).
