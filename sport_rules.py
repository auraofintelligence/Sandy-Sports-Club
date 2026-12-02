"""Shared plain-language sport guides. Competition rules and proposed club variations stay distinct."""

TBC = 'Club format, to be confirmed'

SPORT_RULES = {'Mixed beach volleyball': {'about': 'Two players a side, a net and plenty of sand. Work together to send the ball '
                                     'over in up to three touches and land it in the other court. Sandy Sports would '
                                     'lead with mixed doubles: one woman and one man per side, alongside social '
                                     'sessions for other team sizes.',
                            'format': 'Official format: FIVB beach volleyball',
                            'rules': [('Players',
                                       "Two a side in the official game, with no substitutes. Sandy's mixed pairing "
                                       'and larger social teams are club variations.'),
                                      ('Scoring',
                                       'Either team can win a point on each rally. Sets go to 21, with a two-point '
                                       'lead; a deciding third set goes to 15, also win by two.'),
                                      ('Match', 'Best of three sets. There is no fixed match time.'),
                                      ('Court',
                                       '16 m by 8 m. Competition sand is at least 40 cm deep. Adult nets are 2.43 m '
                                       "for men and 2.24 m for women; Sandy's mixed net height is still to be "
                                       'agreed.'),
                                      ('Touches',
                                       "A block counts as one of the team's three touches. The blocker can take the "
                                       'next touch. Otherwise, teammates alternate touches.'),
                                      ('Key rules',
                                       'No catching, throwing or open-hand tips. Swap ends every 7 points, or every '
                                       '5 in the deciding set.')],
                            'provides': ['Net, posts, antennae and boundary lines',
                                         'Match balls',
                                         'Coloured bibs for social play',
                                         'Rakes, first aid kit and shade'],
                            'bring': ['Comfortable sports clothing',
                                      'Sunglasses, hat and sunscreen',
                                      'Water bottle',
                                      'Sand socks if the sand is hot (optional)'],
                            'source': ('FIVB Official Beach Volleyball Rules 2025 to 2028',
                                       'https://www.fivb.com/beach-volleyball/the-game/official-rules-of-the-games/')},
 'Flag football': {'about': 'American football without the tackle. Pass, catch and run towards the end zone while '
                            'defenders try to pull a flag from your belt. Quick changes of direction and good '
                            'teamwork matter more than size.',
                   'format': 'Official format: IFAF 5v5 flag football',
                   'rules': [('Players', 'Five a side on the field, with substitutes.'),
                             ('Scoring',
                              'A touchdown is 6 points. The next play can add 1 or 2 points, depending on its '
                              'starting line.'),
                             ('Possession',
                              'Four plays, called downs, to reach halfway. Reach it and the team gets four more '
                              'plays to score.'),
                             ('Field',
                              '50 by 25 yards between the goal lines, plus a 10-yard end zone at each end. That is '
                              'about 64 m by 23 m overall. A sand field would be a club variation.'),
                             ('Key rules',
                              'No tackling, blocking or screening. A flag pull ends the run. In the marked '
                              'no-running zone near the goal line, the attacking team must use a pass.')],
                   'provides': ['Flag belts in two colours',
                                'Footballs in adult and junior sizes',
                                'Cones and end zone markers',
                                'First aid kit and shade'],
                   'bring': ['Sports clothing without pockets',
                             'Sand socks or bare feet, as the session lead advises',
                             'Mouthguard (recommended)',
                             'Water bottle, hat and sunscreen'],
                   'source': ('IFAF Flag Football Rules (2026 edition, via USA Football)',
                              'https://resources.usafootball.com/assets/usawebsite/usa-football-flag-football-ifaf-full-rulebook-2026.pdf')},
 'Beach cricket': {'about': 'Backyard cricket with sand between your toes. Use a soft ball, take turns batting and '
                            'bowling, and agree the beach rules before the first delivery. Families, visiting mates '
                            'and local cricket clubs could all get a hit.',
                   'format': 'Club format, to be confirmed',
                   'rules': [('Team size',
                              'Club format, to be confirmed. Social games often use 6 to 8 players a side.'),
                             ('Scoring',
                              'Runs as in cricket; the club would choose any tip and run or boundary variations.'),
                             ('Match length', 'Short timed or limited over games, to be confirmed.'),
                             ('Pitch and field',
                              'A pitch strip with stumps at each end and a marked boundary. The outfield needs its '
                              'own safety buffer from spectators and other courts.'),
                             ('Key rules',
                              'The Laws of Cricket are the reference. Beach variations, such as soft balls only and '
                              'underarm options for juniors, are to be confirmed by the sport lead.')],
                   'provides': ['Stumps and bails',
                                'Bats in several sizes',
                                'Soft cricket balls',
                                'Boundary markers, first aid kit and shade'],
                   'bring': ['Light sports clothing', 'Hat, sunglasses and sunscreen', 'Water bottle'],
                   'source': ('MCC Laws of Cricket', 'https://www.lords.org/mcc/the-laws-of-cricket')},
 'Beach football': {'about': 'Soccer, barefoot on sand. Small teams pass, dribble and shoot at two goals. Start with '
                             'simple passes and short games; the spectacular overhead shots can wait.',
                    'format': 'Official format: FIFA and Beach Soccer Worldwide',
                    'rules': [('Players',
                               'Five a side, including a goalkeeper, with unlimited substitutions through the marked '
                               'zone.'),
                              ('Scoring',
                               'Each goal adds one to the score. A tied competition match goes to extra time, then '
                               'penalties if needed.'),
                              ('Match',
                               'Three periods of 12 minutes. The clock pauses for goals, fouls, injuries and other '
                               'referee-directed stoppages.'),
                              ('Pitch', '35 to 37 m long and 26 to 28 m wide.'),
                              ('Key rules',
                               'No offside and no direct goal from kick-off. No defensive wall at a free kick. A '
                               'sideline restart can be a kick-in or throw-in; a goal clearance is thrown by the '
                               'keeper.')],
                    'provides': ['Goals and boundary markers',
                                 'Beach soccer balls',
                                 'Bibs and goalkeeper gloves',
                                 'First aid kit and shade'],
                    'bring': ['Light sports clothing',
                              'Ankle supports or sand socks if you like them',
                              'Water bottle, hat and sunscreen'],
                    'source': ('FIFA: a guide to beach soccer rules',
                               'https://inside.fifa.com/en/news/brief-guide-to-beach-soccer-rules')},
 'Beach rugby league': {'about': 'Rugby league on sand: run, pass backwards, tackle and play the ball. Fewer players '
                                 'and shorter games would suit a beach session. Local league clubs could help shape '
                                 'and run it, while keeping their home competitions.',
                        'format': 'Base game: International Rugby League laws',
                        'rules': [('Players',
                                   "The full game has 13 a side. Sandy's smaller sand teams would be a club "
                                   'variation, with numbers agreed before play.'),
                                  ('Scoring',
                                   'In the base laws, a try is 4 points and a conversion is 2. A beach game without '
                                   'goal posts could use tries only.'),
                                  ('Possession',
                                   'The attacking team has six tackles. After a tackle, the ball carrier gets up and '
                                   'plays the ball backwards with a foot. After the sixth, possession changes.'),
                                  ('Passing',
                                   'Pass backwards or sideways. Forward passes and knock-ons give possession to the '
                                   'other team.'),
                                  ('Beach format',
                                   'Short halves, field size, contact rules and age groups must be settled with the '
                                   "league organiser. The full game's usual defensive retreat is 10 m."),
                                  ('Tackling',
                                   'League includes tackling. High tackles, shoulder charges and dangerous lifting '
                                   'are not allowed. Juniors use their age-group rules, taught by a suitably '
                                   'qualified coach.')],
                        'provides': ['Rugby league balls', 'Boundary markers and bibs', 'First aid kit and shade'],
                        'bring': ['Sports clothing',
                                  'Mouthguard for any contact format',
                                  'Water bottle, hat and sunscreen'],
                        'source': ('International Rugby League', 'https://www.internationalrugbyleague.com/')},
 'Beach 5s rugby': {'about': "Rugby union's quick sand game: five a side, one point a try and no scrums or lineouts. "
                             'There is tackling, and the ball has to move on quickly after the carrier is held.',
                    'format': 'Official format: World Rugby Beach Fives',
                    'rules': [('Players',
                               'Up to five a side and seven substitutes. Substitutions are made when the ball is '
                               'dead, with incoming players entering at halfway.'),
                              ('Scoring',
                               "Ground the ball in the other team's in-goal area for a try worth 1 point."),
                              ('Match', 'Two halves of up to 5 minutes, plus any permitted lost time.'),
                              ('Field',
                               '31 m by 25 m, plus a 3 m in-goal area at each end. Event organisers may vary the '
                               'dimensions.'),
                              ('Tackling',
                               'A held ball carrier must pass within two seconds. If both players go to ground, the '
                               'tackler releases and moves away, and the carrier passes immediately.'),
                              ('Key rules',
                               'Pass backwards or sideways. No kicking in open play, scrums, rucks, mauls or '
                               'lineouts. Use a size 4 rugby ball.')],
                    'provides': ['Size 4 rugby balls',
                                 'Flags, tape or rope for the lines',
                                 'Bibs',
                                 'First aid kit and shade'],
                    'bring': ['Sports clothing', 'Mouthguard for contact games', 'Water bottle, hat and sunscreen'],
                    'source': ('World Rugby Laws: Beach Fives Rugby',
                               'https://passport.world.rugby/laws-of-the-game/modified-forms-t1-xrugby-beach-touch-tag/beach-fives-rugby/')},
 'AirBadminton': {'about': 'Badminton designed for outdoors. The tougher AirShuttle handles a light breeze, and you '
                           'can play singles, doubles or triples on sand. Start with gentle feeds and see how long '
                           'you can keep it flying.',
                  'format': 'Official format: BWF AirBadminton',
                  'rules': [('Players', 'Singles, doubles or triples. In triples, teammates must alternate returns.'),
                            ('Scoring',
                             'Best of five games to 11. At 10-all, win by two; at 12-all, the next point wins.'),
                            ('Court',
                             '16 m long, 6 m wide for doubles or triples and 5 m wide for singles. On sand the net '
                             'is 1.45 m high at the centre.'),
                            ('Dead zone',
                             'The 2 m strip beside the net on each side is out of play. Hit from outside it; you may '
                             'step or land there after the shot.'),
                            ('Serve',
                             'Serve from behind the 3 m marker with both feet still. Strike the shuttle below net '
                             "height and send it upwards, beyond the other side's dead zone.")],
                  'provides': ['AirBadminton net and posts',
                               'AirShuttles',
                               'Racquets to borrow',
                               'Court lines, first aid kit and shade'],
                  'bring': ['Light sports clothing',
                            'Hat, sunglasses and sunscreen',
                            'Water bottle',
                            'Your own racquet if you have one'],
                  'source': ('BWF and Badminton Oceania: AirBadminton',
                             'https://badmintonoceania.org/airbadminton/')},
 'Beach tennis': {'about': 'Tennis-style rallies without the bounce. Use solid paddles to send a softer ball over a '
                           'high net, then keep it off the sand on your side. Doubles gives you a partner to share '
                           'the court and the laughs.',
                  'format': 'Official format: ITF beach tennis',
                  'rules': [('Players', 'Usually two a side. Singles uses a narrower court.'),
                            ('Scoring',
                             'Use tennis scores: 15, 30, 40, game. At 40-all, the next point wins. The event sets '
                             'the number of sets.'),
                            ('Court',
                             '16 m long and 8 m wide for doubles, or 4.5 m wide for singles. Adult nets are 1.70 m '
                             "for women's and mixed play and 1.80 m for men's."),
                            ('Key rules',
                             'Return the ball before it bounces. There is one serve per point and no service let: a '
                             'serve that clips the net and lands in is still in play.')],
                  'provides': ['Net, posts and court lines',
                               'Beach tennis balls',
                               'Paddles to borrow',
                               'First aid kit and shade'],
                  'bring': ['Light sports clothing',
                            'Sunglasses, hat and sunscreen',
                            'Water bottle',
                            'Your own paddle if you have one'],
                  'source': ('ITF Rules of Beach Tennis 2026',
                             'https://www.itftennis.com/media/15548/rules-of-beach-tennis-2026.pdf')},
 'Pickleball': {'about': 'A solid paddle, a light plastic ball and a low net. Standard pickleball needs a firm court '
                         "for its bounce rules. Sandy's proposed sand sessions would be paddle drills and volley "
                         'games, with their own agreed rules.',
                'format': 'Club format, to be confirmed',
                'rules': [('Players', 'Pairs or doubles, rotating through short drills.'),
                          ('Scoring',
                           'Count a rally together first. Agree a simple scoring target before a sand game.'),
                          ('Session', 'Try 10 to 15 minute rotations with breaks.'),
                          ('Sand version',
                           'The ball barely bounces on loose sand. Gentle underarm feeds and airborne returns make '
                           'this a local practice activity.'),
                          ('Standard pickleball',
                           'On a firm court, serve diagonally. Let the serve bounce, then let its return bounce '
                           'before volleying. Never volley while touching the kitchen, the marked area beside the '
                           'net. Traditional scoring is usually to 11, win by two.')],
                'provides': ['Borrowable solid pickleball paddles',
                             'Perforated pickleballs suited to outdoor use',
                             'Portable low pickleball net and flat boundary tape',
                             'First aid kit and shade'],
                'bring': ['A pickleball paddle if you have one',
                          'Sports clothing and sand socks if you prefer',
                          'Water bottle, hat and sunscreen'],
                'source': ('Pickleball Australia: how to play pickleball',
                           'https://www.pickleballaus.au/play/how-to-play-pickleball')},
 'Beach bocce': {'about': 'A relaxed aiming game and a cousin of lawn bowls. Roll the small target ball, the '
                          "pallino, then try to get your team's coloured balls closest. Firm sand adds a few bumps "
                          'and surprises, so take your time and enjoy the close calls.',
                 'format': 'Official format: Special Olympics bocce',
                 'rules': [('Players',
                            'Singles, doubles or four a side. Each team has four balls: four each in singles, two '
                            'each in doubles, or one each in fours.'),
                           ('Order',
                            'The team that sets the pallino plays first. After that, the team farther away keeps '
                            'playing until it gets closer or runs out of balls.'),
                           ('Scoring',
                            'Once all balls are played, the closer team scores 1 point for each ball nearer than the '
                            "other team's best. Agree a target score or time limit."),
                           ('Court',
                            'The reference court is about 18.3 m by 3.7 m. A Sandy sand court would be a club '
                            'variation.'),
                           ('Key rules',
                            'Deliver underarm from behind the foul line. The pallino must reach the permitted target '
                            'area. Measure close calls rather than guessing.')],
                 'provides': ['Bocce sets: eight balls in two colours and a pallino',
                              'Rope or tape for the court and a foul line',
                              'A measuring tape for close calls',
                              'First aid kit and shade'],
                 'bring': ['Your own bocce set if you have one',
                           'Comfy clothes, and sand socks if you like',
                           'Water bottle, hat and sunscreen'],
                 'source': ('Special Olympics: Bocce sport rules (2024)',
                            'https://media.specialolympics.org/resources/sports-essentials/sport-rules/Sports-Essentials-Bocce-Rules-2024.pdf')},
 'Roundnet': {'about': 'A little like volleyball around a small trampoline. Two pairs use up to three touches to '
                       'send a ball onto the round net. Once the serve is returned, play moves all around it. You '
                       'may know the game as Spikeball, a brand of roundnet gear.',
              'format': 'Official format: International Roundnet Federation',
              'rules': [('Players', 'Two teams of two.'),
                        ('Scoring',
                         'Either team can score on a rally. The event sets the target score and winning margin.'),
                        ('Touches',
                         'Use up to three touches, alternating teammates, then return the ball onto the net.'),
                        ('Playing area',
                         'After the serve there are no fixed sides. Competition rules also define a no-hit zone '
                         'around the set.'),
                        ('Key rules',
                         'A ball on the ground, a rim hit or a missed return ends the rally. Competition service and '
                         'no-hit-zone rules are explained in the current IRF rulebook.')],
              'provides': ['Roundnet sets: round frame, legs and net',
                           'Regulation and soft beginner balls',
                           'Cones to mark clear space around each net',
                           'First aid kit and shade'],
              'bring': ['Your own set if you have one',
                        'Sports clothes, and sand socks if you like',
                        'Water bottle, hat and sunscreen'],
              'source': ('International Roundnet Federation: current rules',
                         'https://www.roundnetfederation.org/official-rules')},
 'Beach flags and sprints': {'about': 'The surf lifesaving sand events: quick starts, straight sprints and relay '
                                      'teamwork. In beach flags, you start lying down, jump up on the signal and '
                                      'race for a short baton. Junior sessions can shorten the run and give everyone '
                                      'another turn.',
                             'format': 'Official format: Surf Life Saving Australia beach events',
                             'rules': [('Beach flags',
                                        'Start face down, looking away from the batons. On the signal, turn and race '
                                        'for one. Fewer batons than runners means some runners are eliminated each '
                                        'round.'),
                                       ('Sprints and relays',
                                        'Sprint distances depend on age group. Relays use teams of four, with each '
                                        'runner completing one leg.'),
                                       ('Starts',
                                        "Follow the starter's commands. False-start penalties and distances depend "
                                        'on the age group and current event rules.'),
                                       ('Fair play',
                                        'Do not deliberately impede another runner. Officials decide close baton '
                                        'claims and any run-offs.'),
                                       ('Club sessions',
                                        'The organiser sets age groups, distances and whether beginner rounds use '
                                        'elimination or rotation.')],
                             'provides': ['Short hose batons for beach flags',
                                          'Relay batons, cones and a start line rope',
                                          'A whistle and a simple results sheet',
                                          'First aid kit and shade'],
                             'bring': ['Comfy running clothes, barefoot is fine',
                                       'A rash vest or shirt for lying on the sand',
                                       'Water bottle, hat and sunscreen'],
                             'source': ('Surf Life Saving Australia: current Surf Sports Manual',
                                        'https://www.surflifesaving.com.au/members/resources/surf-sports-manual/')},
 'Tug of war': {'about': 'Two teams, one rope and a well-timed pull. The aim is to bring the marked rope far enough '
                         'towards your side. Match the teams, listen to the organiser and work together; steady '
                         'rhythm beats a wild first yank.',
                'format': 'Official format: Tug of War International Federation',
                'rules': [('Players',
                           'Official teams have eight pullers and compete in set weight classes. Smaller sand teams '
                           'would be a club variation.'),
                          ('Winning a pull',
                           'In outdoor competition, pull the rope until the opposing 4 m marker crosses the centre '
                           'line. Match structure depends on the event.'),
                          ('Area',
                           'A level pulling strip with clear space for both teams and spectators kept outside the '
                           "rope's path."),
                          ('Technique',
                           'Use the prescribed grip and stay on your feet. Do not sit, lock the rope against the '
                           'body or make loops around yourself.'),
                          ('Club briefing',
                           'The organiser explains grip, footwear, start and stop signals, and how to ease the '
                           'tension together. Sand sessions need their own agreed setup.')],
                'provides': ['A proper tug of war rope with centre markings',
                             'Marker flags and line tape',
                             'Gloves in a range of sizes',
                             'First aid kit and shade'],
                'bring': ['Comfy clothes you can get sandy',
                          'Your own gloves if you have them',
                          'Water bottle, hat and sunscreen'],
                'source': ('Tug of War International Federation: current rules manual',
                           'https://tugofwar-twif.org/2016/08/05/rules/')},
 'Sumo and beach wrestling': {'about': 'Two different ways to try a one-on-one challenge. Recreational sumo uses '
                                       "padded suits and the supplier's setup rules. Beach wrestling is a separate "
                                       'sport, with trained officials, age and weight groups, and its own scoring. '
                                       'Both need suitable equipment and supervision.',
                              'format': 'Official format: United World Wrestling beach wrestling',
                              'rules': [('Players', "One on one, in the event's age and weight categories."),
                                        ('Scoring',
                                         "A qualifying takedown or step-out earns 1 point. Exposing the opponent's "
                                         'back to the ground in a takedown or throw earns 3. First to 3 wins.'),
                                        ('Bout', 'One period of up to 3 minutes.'),
                                        ('Area',
                                         'A 7 m circle on sand at least 30 cm deep, cleared of hard objects.'),
                                        ('Key rules',
                                         'No striking, dangerous holds or throws onto the head or neck. Officials '
                                         'apply the detailed scoring rules and stop unsafe action.'),
                                        ('Suits are separate',
                                         'Padded-suit activities do not use the UWW competition format. Follow the '
                                         "supplier's age, size, surface, supervision and operating requirements.")],
                              'provides': ['Suitable padded suits and protective gear for a recreational session, if '
                                           'available',
                                           'A supplier-approved play area and trained supervisor',
                                           'Separate competition setup and qualified officials for beach wrestling',
                                           'First aid kit and shade'],
                              'bring': ['A T-shirt and shorts to wear under the suit',
                                        'Water bottle, hat and sunscreen',
                                        'A sense of humour'],
                              'source': ('United World Wrestling: Beach Wrestling rules, 2026',
                                         'https://cdn.uww.org/2026-04/beach_wrestling_rules.pdf')},
 'Ultimate frisbee / flying disc': {'about': 'Pass a flying disc to a teammate in the end zone to score. You can run '
                                             'to get free, but once you catch the disc you stop and find a pass. '
                                             'Players make their own calls and sort them out respectfully: that is '
                                             'the Spirit of the Game.',
                                    'format': 'Official format: WFDF beach ultimate',
                                    'rules': [('Team size',
                                               '5 players per team on the field (a 4 a side version is also '
                                               'played).'),
                                              ('Scoring', 'One point for each catch in the end zone you attack.'),
                                              ('Match length',
                                               'Shorter than the grass game: played to a points target or time cap '
                                               'set by the event.'),
                                              ('Field',
                                               '75 m by 25 m on sand, with 15 m end zones at each end (WFDF '
                                               'championship size; smaller fields can be approved).'),
                                              ('Key rules',
                                               'The thrower cannot run with the disc. An incomplete pass is a '
                                               'turnover. Players make their own calls and resolve them '
                                               'respectfully.')],
                                    'provides': ['Discs',
                                                 'End zone cones and field lines',
                                                 'Bibs',
                                                 'First aid kit and shade'],
                                    'bring': ['Light sports clothing in a light and a dark top',
                                              'Water bottle, hat and sunscreen'],
                                    'source': ('WFDF Beach Ultimate rules and documents',
                                               'https://wfdf.sport/disciplines/beach-ultimate/')},
 'Beach handball': {'about': 'Pass, catch and shoot at goal on sand. The official game rewards some spectacular '
                             'finishes with two points, but a first session can start with simple passing and '
                             'ordinary shots.',
                    'format': 'Official format: IHF beach handball',
                    'rules': [('Players', 'Four on court per team, including the goalkeeper, with substitutions.'),
                              ('Scoring',
                               'Most goals score 1 point. Qualifying creative or spectacular goals, in-flight goals, '
                               '6 m throws and goalkeeper goals score 2.'),
                              ('Match',
                               'Two separate 10-minute periods. A tied period goes to golden goal. If teams win one '
                               'period each, a shoot-out decides the match.'),
                              ('Court', '27 m by 12 m, with a 3 m safety zone. Sand is at least 40 cm deep.'),
                              ('Key rules',
                               'Hold the ball for up to 3 seconds and take up to 3 steps, then pass, shoot or '
                               'legally play it. Only the goalkeeper may stand in the goal area; attackers can jump '
                               'above it and release before landing.')],
                    'provides': ['Beach handball goals',
                                 'Beach handballs in several sizes',
                                 'Bibs and court lines',
                                 'First aid kit and shade'],
                    'bring': ['Light sports clothing',
                              'Ankle supports or sand socks if you like them',
                              'Water bottle, hat and sunscreen'],
                    'source': ('IHF Rules of the Game: Beach Handball (March 2026)',
                               'https://www.ihf.info/sites/default/files/2026-02/09B%20-%20Rules%20of%20the%20Game_Beach%20Handball_E.pdf')},
 'Netball crossover': {'about': 'Bring netball passing, footwork and shooting onto sand. Local netball clubs could '
                                'help trial shorter games and smaller teams, while keeping their usual courts and '
                                'competitions.',
                       'format': 'Club format, to be confirmed',
                       'rules': [('Players',
                                  'The full game has seven a side. A smaller Sandy sand team would be a club '
                                  'variation.'),
                                 ('Scoring',
                                  'In standard netball, the goal shooter or goal attack scores 1 goal by shooting '
                                  'from inside the goal circle.'),
                                 ('Game length', 'Short quarters or halves would be agreed before a sand session.'),
                                 ('Court',
                                  'A marked sand area with properly secured netball posts. Size and position areas '
                                  'are still to be agreed.'),
                                 ('Key rules',
                                  'Standard netball uses a 3-second possession limit, footwork rules and a 0.9 m '
                                  'defending distance. Coaches explain any agreed sand changes before play.')],
                       'provides': ['Netball posts with rings',
                                    'Netballs',
                                    'Position bibs',
                                    'Court lines, first aid kit and shade'],
                       'bring': ['Sports clothing', 'Sand socks if you like them', 'Water bottle, hat and sunscreen'],
                       'source': ('World Netball: rules of netball',
                                  'https://netball.sport/game/the-rules-of-netball/')},
 'AFL crossover': {'about': 'Australian football on sand: kick, handball, mark and tackle, with smaller teams and '
                            'shorter games. Local footy clubs could run skills sessions and exhibition games '
                            'alongside their usual home competitions.',
                   'format': 'Base game: Laws of Australian Football',
                   'rules': [('Players',
                              'The full game has 18 a side. Smaller sand teams would be a club variation.'),
                             ('Scoring', 'A legal kick through the middle posts scores 6. A behind scores 1.'),
                             ('Marking',
                              'Catch a kick that has travelled at least 15 m without being touched or hitting the '
                              'ground. Take your kick or play on.'),
                             ('Tackling',
                              'Legal tackles hold the ball carrier below the shoulders and above the knees. High, '
                              'low, dangerous and in-the-back tackles are penalised.'),
                             ('Holding the ball',
                              'If a player had a chance to dispose of the ball before a legal tackle, they must kick '
                              'or handball immediately. Other holding-the-ball decisions depend on the '
                              'circumstances.'),
                             ('Beach format',
                              'A coach explains contact, field size, teams and game length for the age group before '
                              'play. Kick or handball the ball; do not throw it.')],
                   'provides': ['Footballs', 'Portable goal posts and cones', 'Bibs', 'First aid kit and shade'],
                   'bring': ['Sports clothing',
                             'Mouthguard for any contact drills',
                             'Water bottle, hat and sunscreen'],
                   'source': ('AFL: Laws of Australian Football', 'https://www.afl.com.au/laws')},
 'Touch football': {'about': 'Run forward, pass backwards and keep a teammate in support. A light touch replaces the '
                             'tackle, and the attacking team gets six touches to score. Sand sessions would use '
                             'agreed smaller teams and shorter games.',
                    'format': 'Base game: Touch Football Australia rules',
                    'rules': [('Players',
                               'Six on the field per team, with interchanges through the substitution area.'),
                              ('Scoring', 'Ground the ball on or beyond the try line, before a touch, for 1 point.'),
                              ('Possession',
                               'Six touches, with a rollball after each. The ball also changes hands after a dropped '
                               'ball, forward pass or other possession fault.'),
                              ('Field',
                               '70 m by 50 m between the try lines and sidelines, plus in-goal areas. Beach touch '
                               'uses modified arrangements.'),
                              ('Key rules',
                               'Use minimum force for a touch. Pass backwards or sideways. At a standard rollball, '
                               'defenders retreat 7 m or to their try line. The player picking up the rollball '
                               'cannot score and loses possession if touched.')],
                    'provides': ['Touch footballs in junior and senior sizes',
                                 'Cones and line markers for the field',
                                 'Bibs in two colours',
                                 'First aid kit and shade'],
                    'bring': ['Comfy sports clothes, barefoot is fine on sand', 'Water bottle, hat and sunscreen'],
                    'source': ('Touch Football Australia: Playing Rules, 8th edition',
                               'https://touchfootball.com.au/media/4424/tfa-8th-edition-rulebook-a5-v6.pdf')},
 'Island-made formats': {'about': 'Got another game that could work on sand? Bring the idea. We would try a short '
                                  'version, agree the rules and space, then ask players what to improve. Established '
                                  'sports such as roundnet keep their own rule guides.',
                         'format': 'Club format, to be confirmed',
                         'rules': [('Team size', 'Club format, to be confirmed for each new game.'),
                                   ('Scoring', 'Set and written down before each trial.'),
                                   ('Match length', 'Short trial games.'),
                                   ('Space', 'A sand area sized for the game in the space planner.'),
                                   ('Key rules',
                                    'Every new format gets written rules, a safety check and an equipment list '
                                    'before it is offered to members.')],
                         'provides': ['Trial gear suited to the agreed game',
                                      'Cones, soft balls and markers',
                                      'First aid kit and shade'],
                         'bring': ['Sports clothing', 'Water bottle, hat and sunscreen', 'Your ideas'],
                         'source': ('Play by the Rules: safe and inclusive sport',
                                    'https://www.playbytherules.net.au/')},
 'Sand-trap chip-a-thon': {'about': 'Chip out of a raked sand arena at rings, nets and little flags, on your own, in '
                                    'pairs or as a team. Golfers from the North Stradbroke Island Golf Club would be '
                                    'welcome to come down and play on the club’s multi-sport sand arena, set up with '
                                    'targets for a chipping session. Their course stays their course. It’d be a fun '
                                    'way in for kids, visitors and anyone who’s never held a wedge, and a cheeky '
                                    'challenge for the regulars.',
                           'format': 'Club format, to be confirmed',
                           'rules': [('Players',
                                      'Individuals, pairs or teams, taking turns in marked hitting lanes.'),
                                     ('Scoring',
                                      'Agree target-ring points or a set challenge before starting. This is a '
                                      'proposed club game.'),
                                     ('Round length',
                                      'A set number of practice balls per player or a timed challenge.'),
                                     ('Golf reference',
                                      'Rule 12 explains real bunker play. This target game uses its own written '
                                      'practice rules, agreed with golfers and coaches.'),
                                     ('Setup',
                                      'Keep other people behind the hitting line and stop all hitting before '
                                      'collecting balls. The organiser chooses suitable balls, lanes and '
                                      'supervision.')],
                           'provides': ['Wedges in adult and junior sizes',
                                        'Soft and limited-flight practice balls',
                                        'Target rings, nets and pin flags',
                                        'Rakes and lane markers',
                                        'First aid kit and shade'],
                           'bring': ['Your own wedge if you have one',
                                     'Closed shoes or sand socks',
                                     'Water bottle, hat and sunscreen'],
                           'source': ('The R&A: Rules of Golf, Rule 12 (Bunkers)',
                                      'https://www.randa.org/rog/the-rules-of-golf/rule-12')}}

EQUIP_ALT = {'Mixed beach volleyball': 'beach volleyball equipment laid out on sand: ball, net, antennae and boundary tape',
 'Flag football': 'flag football equipment laid out on sand: football, flag belts and cones',
 'Beach cricket': 'beach cricket equipment laid out on sand: bat, soft ball and stumps',
 'Beach football': 'beach football equipment laid out on sand: ball, gloves and bibs',
 'Beach rugby league': 'rugby league equipment laid out on sand: ball, tags and corner posts',
 'Beach 5s rugby': 'beach rugby equipment laid out on sand: size 4 ball, flags and bibs',
 'AirBadminton': 'AirBadminton equipment laid out on sand: racquets and AirShuttles',
 'Beach tennis': 'beach tennis equipment laid out on sand: paddles and balls',
 'Pickleball': 'solid pickleball paddles and perforated balls beside a low net on sand',
 'Beach bocce': 'two colours of bocce balls, a white pallino and a measuring tape on sand',
 'Roundnet': 'a roundnet set with its round frame, legs, net and small yellow balls on sand',
 'Beach flags and sprints': 'short hose batons, a starting line rope, relay batons and cones on sand',
 'Tug of war': 'a thick tug of war rope with centre markings, marker flags and gloves on sand',
 'Sumo and beach wrestling': 'inflatable sumo suits with padded helmets, a rope circle and an air pump on sand',
 'Ultimate frisbee / flying disc': 'beach ultimate equipment laid out on sand: discs and cones',
 'Beach handball': 'beach handball equipment laid out on sand: balls and bibs',
 'Netball crossover': 'netball equipment laid out on sand: ball and position bibs',
 'AFL crossover': 'Australian football equipment laid out on sand: footballs and cones',
 'Touch football': 'touch footballs, cones and coloured bibs on sand',
 'Island-made formats': 'equipment for new sand games laid out on sand: roundnet set and balls',
 'Sand-trap chip-a-thon': 'golf wedges, soft practice balls, target rings, flags and a rake on sand'}

JUNIOR = {'Mixed beach volleyball': ("Volleyball Australia's Spikezone programme introduces children (about 5 to 12) to "
                            'volleyball and beach volleyball with smaller courts, lower nets and softer balls.',
                            ('Volleyball Australia: Spikezone and Have a Go',
                             'https://volleyball.org.au/get-involved/have-a-go/')),
 'Flag football': ('NFL Flag is the 5 a side, non-contact school format in Australia. American Football Australia '
                   'describes a pathway from school flag to community clubs, the U15 and U17 Junior Flag Nationals '
                   'and national squad selection.',
                   ('American Football Australia: NFL Flag and the junior pathway',
                    'https://www.americanfootball.org.au/post/nfl-flag-sporting-schools-term-1-2027')),
 'Beach cricket': ("Woolworths Cricket Blast is Cricket Australia's entry programme for children 10 and under, using "
                   'plastic bats, softer balls and short modified games.',
                   ('Cricket Australia: Woolworths Cricket Blast',
                    'https://play.cricket.com.au/play/for-kids/junior-blasters')),
 'Beach football': ("Coles MiniRoos is Football Australia's junior programme of short, small sided games for primary "
                    'age children.',
                    ('Football Australia: Coles MiniRoos', 'https://www.miniroos.com.au/')),
 'Beach rugby league': ('Rugby league in Australia uses modified rules and a SafePlay code for each junior age '
                        'group.',
                        ('NRL: Play Rugby League', 'https://www.playrugbyleague.com/')),
 'Beach 5s rugby': ("Rugby Australia's Get into Rugby is the entry programme for children turning 4 to 7, and Tri "
                    'Tag Rugby is its official non-contact format.',
                    ('Rugby Australia: Get into Rugby and Tri Tag Rugby',
                     'https://www.rugby.com.au/participate/get-into-rugby/faqs')),
 'AirBadminton': ("BWF Shuttle Time is the Badminton World Federation's schools programme for children aged about 5 "
                  'to 15, and its first lessons can all be played outdoors.',
                  ('BWF Shuttle Time', 'https://shuttletime.bwfbadminton.com/about')),
 'Beach tennis': None,
 'Pickleball': None,
 'Beach bocce': None,
 'Roundnet': None,
 'Beach flags and sprints': None,
 'Tug of war': None,
 'Sumo and beach wrestling': None,
 'Ultimate frisbee / flying disc': None,
 'Beach handball': None,
 'Netball crossover': ("Woolworths NetSetGo is Netball Australia's programme for children aged 5 to 10, in three age "
                       'based phases.',
                       ('Netball Australia: Woolworths NetSetGo', 'https://netball.com.au/netsetgo')),
 'AFL crossover': ('AFL Auskick and Superkick introduce children to footy through games suited to their age and '
                   'experience. Junior club football follows its own age-group rules.',
                   ('AFL: Auskick and junior football', 'https://play.afl/play/auskick')),
 'Touch football': None,
 'Island-made formats': None,
 'Sand-trap chip-a-thon': None}

STARTER_RULES = {'AFL crossover': {'intro': 'Kick, handball, mark and tackle, with the format explained for the age group.',
                   'rules': [('Players', 'Start with kick-to-kick, then small teams matched by age and experience.'),
                             ('Scoring', 'A legal kick through the middle posts is 6 points; a behind is 1.'),
                             ('Game length', 'Short games with breaks and substitutions.'),
                             ('Field', 'A marked sand field with secured goal posts and clear run-off space.'),
                             ('First rules',
                              'Kick or handball, never throw. A standard mark needs an untouched kick of at least 15 '
                              'm. A coach teaches legal tackling and explains contact rules before a game.')]},
 'AirBadminton': {'intro': 'A racquet, an AirShuttle and a gentle feed. Count a few rallies before worrying about '
                           'the score.',
                  'rules': [('Players', 'Singles, doubles or triples, with partners rotating between games.'),
                            ('Scoring',
                             'Count consecutive returns together, then try a short game to an agreed score.'),
                            ('Game length', 'Short rounds with a breather between games.'),
                            ('Court',
                             'A marked sand court and outdoor badminton net. The organiser explains the dead zone '
                             'beside the net.'),
                            ('First rules',
                             'Send the shuttle upwards over the net and land it beyond the dead zone. Any simplified '
                             'practice drill is agreed before starting.')]},
 'Beach 5s rugby': {'intro': 'Five a side, quick passing and a try line to chase. The organiser explains contact '
                             'before play.',
                    'rules': [('Players', 'Up to five a side, with substitutes joining at breaks in play.'),
                              ('Scoring', 'Ground the ball over the try line for 1 point.'),
                              ('Game length', 'Two short halves, up to 5 minutes each.'),
                              ('Field', 'A sand field marked to suit the agreed club session.'),
                              ('First rules',
                               'Pass backwards or sideways. When held, pass within two seconds. No kicking in open '
                               'play. Learn the tackle and release with the coach first.')]},
 'Beach bocce': {'intro': 'A gentle roll, a small target and a few close calls. Take your time.',
                 'rules': [('Players', 'One, two or four a side, sharing four coloured balls per team.'),
                           ('Scoring',
                            'Once all balls are played, score a point for each of your balls closer than the other '
                            "team's best."),
                           ('Game length', 'Try a short target score or time limit agreed before starting.'),
                           ('Court', 'Firm, fairly level sand with a marked throwing line and target area.'),
                           ('First rules',
                            'Roll the target ball, then the first coloured ball. After that, the team farther away '
                            'plays until it is closer or has no balls left. Use a measure for close calls.')]},
 'Beach cricket': {'intro': 'Backyard cricket, beach style. Everyone gets a bat and a bowl.',
                   'rules': [('Players', 'About 4 to 8 a side, with numbers adjusted to the group.'),
                             ('Scoring',
                              'Run between the wickets. Agree boundaries and any tip-and-run rule before starting.'),
                             ('Game length',
                              'A few overs each, or a set number of balls per batter, so everyone has a turn.'),
                             ('Pitch',
                              'A short pitch on firm sand, with a boundary clear of paths, other games and '
                              'spectators.'),
                             ('First rules',
                              'Use a soft ball. Agree underarm or overarm bowling and whether one-hand, one-bounce '
                              'catches count. These are beach variations, not the standard Laws of Cricket.')]},
 'Beach flags and sprints': {'intro': 'A quick start, a short dash and plenty of turns. Choose a group that suits '
                                      'your pace.',
                             'rules': [('Players',
                                        'Small groups for flags, individual lanes for sprints and teams for relays.'),
                                       ('Scoring',
                                        'Race for the batons in flags, or to the finish line in sprints. Beginner '
                                        'rounds can rotate everyone back in.'),
                                       ('Round length', 'Short races, with recovery time before the next start.'),
                                       ('Area',
                                        'A clear strip of level sand, with a distance chosen for the age group.'),
                                       ('First rules',
                                        'In flags, lie face down facing away from the batons and wait for the '
                                        'signal. Get up, turn and run. Do not push or grab other runners.')]},
 'Beach football': {'intro': 'Official format: FIFA and Beach Soccer Worldwide . Just the gist: the official rules '
                             'have the final say.',
                    'rules': [('Team size', '3 to 5 a side, with everyone taking a turn in goal.'),
                              ('Scoring', 'A goal is a goal.'),
                              ('Game length', 'Short games of 8 to 10 minutes, then swap teams.'),
                              ('Pitch', 'A small sand pitch with pop-up goals.'),
                              ('Easy rules',
                               'Barefoot, no offside, kick-ins or throw-ins from the sideline, no walls at free '
                               'kicks, and the keeper throws it out to restart.')]},
 'Beach handball': {'intro': 'Pass, catch and shoot. Start with ordinary shots before trying the fancy finishes.',
                    'rules': [('Players', 'Three or four a side, including a goalkeeper when goals are used.'),
                              ('Scoring',
                               'Start with 1 point per goal. Any bonus scoring must be explained before play.'),
                              ('Game length', 'Short halves with a chance to rotate positions.'),
                              ('Court', 'A marked sand court with secured goals and a clear goalkeeper area.'),
                              ('First rules',
                               'Take up to three steps and hold the ball for up to three seconds, then pass or '
                               'shoot. No pushing, holding or hitting. Only the keeper stands in the goal area.')]},
 'Beach rugby league': {'intro': 'League on sand, with the tackle game clearly explained before anyone takes the '
                                 'field.',
                        'rules': [('Players',
                                   'Small sides matched by age, size and experience. Final numbers would be agreed '
                                   'with the league organiser.'),
                                  ('Scoring',
                                   'Ground the ball over the try line. Agree the scoring and any goal kicks before '
                                   'play.'),
                                  ('Game length', 'Short halves with water breaks and substitutions.'),
                                  ('Field', 'A marked sand field with clear run-off space.'),
                                  ('First rules',
                                   'Run forward, pass backwards and play the ball after a completed tackle. A coach '
                                   'explains legal tackling, the six-tackle count and the restart before contact '
                                   'play.')]},
 'Beach tennis': {'intro': 'Keep it in the air, share the court and count a few rallies together.',
                  'rules': [('Players', 'Two a side, with partners rotating between games.'),
                            ('Scoring',
                             'Start with a rally count. Add simple point scoring once everyone is comfortable.'),
                            ('Game length', 'Short games with breaks and a chance to swap partners.'),
                            ('Court', 'A sand court with a beach tennis net and clear space around it.'),
                            ('First rules',
                             'Use a gentle serve and return the ball before it lands. Any closer feed is a practice '
                             'variation agreed by the organiser.')]},
 'Flag football': {'intro': 'Official format: IFAF 5v5 flag football . Just the gist: the official rules have the '
                            'final say.',
                   'rules': [('Team size', '4 to 7 a side, mixed teams welcome.'),
                             ('Scoring', 'Run or catch it into the end zone for a touchdown.'),
                             ('Game length', 'Short games of about 15 minutes.'),
                             ('Field', 'A sand field marked with cones and end zones, sized to the group.'),
                             ('Easy rules',
                              'No tackling, pull the flag to stop play, and everyone is eligible to catch. Flags and '
                              'a soft ball supplied, and plays walked through before you start.')]},
 'Island-made formats': {'intro': 'Your idea could be the next game on the sand. Start small and see what works.',
                         'rules': [('Players', 'Choose teams that suit the space and the group.'),
                                   ('Scoring', 'Write down one simple way to score before the first round.'),
                                   ('Game length', 'Short trial rounds, with time to talk between them.'),
                                   ('Area', 'Mark a clear playing space and keep it separate from other activities.'),
                                   ('First rules',
                                    'Agree equipment, contact limits and a stop signal. Try the game, ask everyone '
                                    'what worked, then change one thing at a time.')]},
 'Mixed beach volleyball': {'intro': 'Start with a serve, a pass and a laugh. Short rallies count as a good start.',
                            'rules': [('Players', 'Pairs, fours or a social six, matched to the group.'),
                                      ('Scoring',
                                       'Try keeping a rally going together, then play a short game to an agreed '
                                       'score.'),
                                      ('Game length', 'Short rounds with breaks and a chance to swap teams.'),
                                      ('Court', 'A marked sand court with clear space around the edges.'),
                                      ('First rules',
                                       'Use an underarm serve to get going. Work towards three team touches, then '
                                       'send it over. Any closer serve or catch-and-release drill is a beginner '
                                       'variation agreed before play.')]},
 'Netball crossover': {'intro': 'Practise passing and shooting on a different surface, with the sand rules agreed '
                                'first.',
                       'rules': [('Players', 'Small teams, with numbers and position areas chosen by the coach.'),
                                 ('Scoring',
                                  'Shoot from the agreed goal area. Count 1 per goal unless another system is '
                                  'explained.'),
                                 ('Game length', 'Short quarters or halves with water breaks.'),
                                 ('Court',
                                  'A marked sand court with secured netball posts and clear space around them.'),
                                 ('First rules',
                                  'Pass rather than run with the ball. The coach explains footwork, defending '
                                  'distance and any sand variations. No pushing or holding other players.')]},
 'Pickleball': {'intro': 'Try the paddle skills on sand. This is a club adaptation of the firm-court game.',
                'rules': [('Players', 'Pairs or doubles, with a chance to swap partners.'),
                          ('Scoring', 'Count rallies together, then agree a short target if you want a game.'),
                          ('Session', '10 to 15 minute rotations with breaks.'),
                          ('Court', 'A low net and flat tape lines on level sand, with clear space around them.'),
                          ('First rules',
                           'Use gentle underarm feeds and return the ball in the air. The organiser explains the '
                           'practice area and any local rules before starting.')]},
 'Roundnet': {'intro': 'A small round net and two pairs. Start gently, then find your rhythm.',
              'rules': [('Players', 'Two a side, with partners changing between rounds.'),
                        ('Scoring', 'Either team can score on a rally. Agree a short target before play.'),
                        ('Game length', 'Short rounds with a break to reset.'),
                        ('Area', 'A set on level sand, with clear space all around.'),
                        ('First rules',
                         'Alternate touches with your partner, using up to three before hitting the ball onto the '
                         'net. A rim hit or missed net ends the rally. The organiser explains any simplified serve '
                         'or no-hit-zone rule.')]},
 'Sand-trap chip-a-thon': {'intro': 'A gentle chip towards a target. First-timers and experienced golfers can take '
                                    'turns.',
                           'rules': [('Players',
                                      'One hitter at a time in each cleared lane, with everyone else behind the '
                                      'line.'),
                                     ('Scoring', 'Agree points for the target rings before starting.'),
                                     ('Round length', 'A set number of practice balls each, then swap.'),
                                     ('Area', 'A marked sand hitting lane aimed towards a clear target zone.'),
                                     ('First rules',
                                      "Use soft practice balls for the introductory game. Follow the coach's signal "
                                      'to hit and wait until all hitting stops before anyone collects balls.')]},
 'Sumo and beach wrestling': {'intro': 'A short, supervised padded-suit challenge, if suitable equipment and an '
                                       'approved setup are available.',
                              'rules': [('Players',
                                         "One on one, matched by age and size, within the equipment supplier's "
                                         'limits.'),
                                        ('Scoring',
                                         'The supervisor explains the boundary, how a bout ends and when to stop.'),
                                        ('Bout length',
                                         "Brief rounds with breaks, following the supplier's instructions."),
                                        ('Area',
                                         'Use the supplier-approved surface and clear space. Soft sand alone is not '
                                         'a suitable setup guarantee.'),
                                        ('First rules',
                                         'Fit the protective gear, move in control and stop on the signal. No '
                                         'head-first charges or grabbing heads and necks. Official beach wrestling '
                                         'is a separate coached activity.')]},
 'Touch football': {'intro': 'A light touch, a quick reset and a teammate ready for the next pass.',
                    'rules': [('Players', 'Small teams, often four to six a side.'),
                              ('Scoring',
                               'Ground the ball on or over the try line before being touched for 1 point.'),
                              ('Game length', 'Short halves with breaks and interchanges.'),
                              ('Field',
                               'A smaller sand field, with the lines and retreat distance explained before play.'),
                              ('First rules',
                               'Pass backwards or sideways. Use a light touch, never a grab or shove. Restart with a '
                               'rollball after a touch; after six touches, the other team gets the ball.')]},
 'Tug of war': {'intro': 'Find your rhythm as a team. The organiser checks the teams and explains the signals first.',
                'rules': [('Players', 'Small teams matched by age, size and experience.'),
                          ('Scoring', 'Agree the winning line and number of pulls before starting.'),
                          ('Round length', 'Short pulls with a proper rest between them.'),
                          ('Area', 'A clear, level strip of sand, with room behind both teams.'),
                          ('First rules',
                           "Never wrap the rope around hands or bodies. Start on the organiser's signal. At the "
                           'stop, ease the tension together; do not suddenly drop the rope.')]},
 'Ultimate frisbee / flying disc': {'intro': 'Learn a simple throw, find a teammate and work towards the end zone.',
                                    'rules': [('Players', 'Small teams, often three to five a side.'),
                                              ('Scoring', "Catch a teammate's pass in the end zone for 1 point."),
                                              ('Game length', 'Short games to an agreed score or time limit.'),
                                              ('Field', 'A marked sand area with an end zone at each end.'),
                                              ('First rules',
                                               'Stop running after a catch, then pass. A dropped or intercepted pass '
                                               'changes possession. Keep play non-contact and talk through close '
                                               'calls respectfully.')]}}

