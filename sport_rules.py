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



# Concise single rules lists for every sport page. Each sport gets one rules list, with its court or
# field size first, then a short folded section for youth, age group and other size notes.
# A size is either formal (from the governing body, cited in sources.html#sport-sizes) or labelled
# "Suggested". Optional keys: 'format' and 'source' replace the values in SPORT_RULES.
CONCISE_RULES = {
 'Mixed beach volleyball': {
    'rules': [
        ('Court size', 'The official playing court is 16 m by 8 m, with a free zone at least 3 m wide on all sides. Lines are 5 cm wide.'),
        ('Players', 'Two a side, with no substitutes. Sandy Sports would lead with mixed doubles, one woman and one man per side, and could also run social fours or a social six.'),
        ('Touches', 'Each team may touch the ball up to three times before sending it over, and a block counts as one of those touches. After a block, the blocker may take the next touch; otherwise the same player cannot touch the ball twice in a row. Catching, throwing and open-hand tips are faults.'),
        ('Scoring', 'Every rally wins a point. Sets go to 21 points, and a deciding third set goes to 15, each won by two clear points. A match is best of three sets.'),
        ('Changing ends', 'Teams swap ends every 7 points, or every 5 points in the deciding set.'),
        ('Beginners', 'Short games to an agreed score work well, and any catch-and-release drill is agreed before play.'),
    ],
    'more_label': 'Net heights, youth and sand',
    'more': [
        ('Net height', "Adult nets are 2.43 m for men and 2.24 m for women. Sandy's mixed net height is still to be agreed."),
        ('Youth net heights', 'The FIVB lists lower nets for younger age groups: 2.24 m for 16 and under, 2.12 m for 14 and under, and 2.00 m for 12 and under, the same for girls and boys.'),
        ('Youth court', 'The FIVB rules give no separate court size for juniors, so the 16 m by 8 m court applies. Entry programmes such as Spikezone use smaller courts and softer balls for young children.'),
        ('Sand', 'The sand should be level and free of anything that could cause injury. For FIVB, world and official competitions it must be at least 40 cm deep.'),
    ]},
 'Beach tennis': {
    'rules': [
        ('Court size', 'The court is 16 m long and 8 m wide for doubles, or 4.5 m wide for singles.'),
        ('Players', 'Doubles is two a side and singles is one a side. Social sessions can swap partners between games.'),
        ('Scoring', 'Tennis scores: 15, 30, 40, game. At 40-all, the next point wins. The event sets the number of sets, and social games can be short and agreed first.'),
        ('Serve and play', 'There is one serve per point and no service let, so a serve that clips the net and lands in is still in play. The ball must be returned before it bounces.'),
    ],
    'more_label': 'Net heights and juniors',
    'more': [
        ('Net height', 'The net is 1.80 m for men and 18 and under boys, and 1.70 m for women, 18 and under girls and mixed doubles.'),
        ('Juniors', 'The full 16 m by 8 m court is used for 18 and under, and for 16 and under and 14 and under events that are not ITF sanctioned. A 12 and under event that is not ITF sanctioned may use a reduced court of 14 m by 7 m with a 1.50 m net. Orange Stage 2 balls are used for all junior beach tennis.'),
        ('Sand', 'The surface is levelled sand, as flat and uniform as possible and free of rocks and shells.'),
    ]},
 'Pickleball': {
    'rules': [
        ('Suggested court size', 'Suggested, not a formal beach size: the standard pickleball court of 13.4 m by 6.1 m, about the size of a badminton court, marked with flat tape lines on level sand with clear space around it.'),
        ('Players', 'Pairs or doubles, with a chance to swap partners. Try 10 to 15 minute rotations with breaks.'),
        ('Scoring', 'Count a rally together first, then agree a short target if you want a game.'),
        ('Sand version', 'Loose sand gives almost no bounce, so sand sessions use local rules agreed before play rather than the standard bounce rules.'),
    ],
    'more_label': 'The standard firm-court game',
    'more': [
        ('Serve and bounce', 'Serve diagonally. Let the serve bounce, then let its return bounce before volleying. Never volley while touching the kitchen, the marked area beside the net.'),
        ('Scoring', 'Traditional scoring is usually to 11, win by two.'),
        ('Youth', 'No youth court size is set here. The organiser agrees the court and net for the age group.'),
    ]},
 'AirBadminton': {
    'rules': [
        ('Court size', 'The court is 16 m long, and 6 m wide for doubles or triples or 5 m wide for singles. The 2 m strip beside the net on each side is a dead zone: hit from outside it and land returns beyond it, and you may step or land there after the shot.'),
        ('Players', 'Singles, doubles or triples. In triples, teammates alternate returns.'),
        ('Scoring', 'Best of five games to 11. At 10-all, win by two; at 12-all, the next point wins. Players change ends when the leading score reaches 6 and at the end of each game.'),
        ('Serve', 'Serve from behind the 3 m marker with both feet still. Strike the shuttle below net height and send it upwards.'),
    ],
    'more_label': 'Net and recreational play',
    'more': [
        ('Net height', 'On sand the net is 1.45 m high at the centre, with posts 1.5 m high. AirBadminton is for outdoor play only.'),
        ('Youth and recreation', 'The Badminton Oceania guide gives no separate youth court. For recreational play the scoring can be changed to suit the group.'),
    ]},
 'Roundnet': {
    'rules': [
        ('Court size', 'The outer boundary is a circle with a radius of 8.5 m from the centre of the net, so 17 m across. A no-hit zone is marked 1 m from the centre of the net.'),
        ('Players', 'Two teams of two.'),
        ('Scoring', 'Either team can score on a rally. The event sets the target score and winning margin.'),
        ('Rally rules', 'Use up to three touches, alternating teammates, then hit the ball onto the net. After the serve there are no fixed sides. A ball on the ground, a rim hit or a missed return ends the rally.'),
    ],
    'more_label': 'The set and youth play',
    'more': [
        ('The set', 'The net set is circular, 91.4 cm across the top inner edge and 20.3 cm high.'),
        ('Youth', 'The IRF rules give no separate youth court. Use the full circle or a smaller marked area with clear space all round, and agree any simplified serve with the organiser.'),
    ]},
 'Flag football': {
    'format': 'Official format: IFAF beach flag football (4 on 4, 2023 edition)',
    'source': ('IFAF International Flag Football Rules 2023, Beach Flag 4 on 4', 'https://storage.googleapis.com/meg-sports.appspot.com/leagues/flagmorelos/reglamento_ifaf_2023_en.pdf'),
    'rules': [
        ('Field size', 'The beach field of play is 25 yards by 25 yards (about 22.9 m square), plus a 10 yard end zone at each end. That is about 41 m by 23 m overall. Organisers may change it for the site or for age, from 20 by 20 yards up to 30 by 30 yards.'),
        ('Players', 'Four a side, with up to 10 on a roster. Everyone is eligible to catch.'),
        ('Scoring', 'A touchdown is 6 points. The extra play after it scores 1 or 2 points, depending on where it starts.'),
        ('Time and plays', 'Two halves of 15 minutes. A team has a limited number of plays, called downs, to score, and there is no middle line on the beach field. Organisers may cut the downs to three.'),
        ('Contact', 'No tackling, blocking or screening. A flag pull ends the run. In the marked no-running zone 5 yards from each goal line, the attacking team must pass.'),
        ('Footwear', 'The IFAF beach rules do not allow shoes. The session lead advises on sand socks.'),
    ],
    'more_label': 'Juniors and the 5 on 5 game',
    'more': [
        ('Youth', 'Youth and junior games need not use pop-style flags, and mixed games may use a youth size ball.'),
        ('5 on 5 game', 'The full 5 on 5 field is 50 yards by 25 yards between the goal lines plus 10 yard end zones, about 64 m by 23 m. That is much bigger than a beach field, so sand sessions use the 4 on 4 size.'),
    ]},
 'Touch football': {
    'rules': [
        ('Suggested field size', 'Suggested, not a formal size: about 31 m by 25 m between the try lines, plus a short in-goal area, the same size as the World Rugby Beach Fives field. Touch Football Australia publishes no beach field size.'),
        ('Players', 'Six on the field per team in the standard game, with interchanges. Sand sessions often use four to six a side.'),
        ('Scoring', 'Ground the ball on or beyond the try line, before a touch, for 1 point.'),
        ('Possession', 'Six touches, with a rollball after each. The ball also changes hands after a dropped ball, a forward pass or another possession fault.'),
        ('Key rules', 'Use minimum force for a touch, never a grab or shove, and pass backwards or sideways. At a standard rollball, defenders retreat 7 m or to their try line, and the player picking up the rollball cannot score.'),
    ],
    'more_label': 'The standard field and juniors',
    'more': [
        ('Standard field', 'The standard grass field is 70 m by 50 m between the try lines, plus in-goal areas. The rules allow variations if they are set in the competition conditions.'),
        ('Beach and juniors', 'Touch Football Australia asks people to contact it about the rules for Beach Touch and junior competitions.'),
    ]},
 'Beach football': {
    'rules': [
        ('Pitch size', 'The pitch is 35 to 37 m long and 26 to 28 m wide, on sand at least 40 cm deep. Goals are 5.5 m wide and 2.2 m high.'),
        ('Players', 'Five a side including a goalkeeper, with up to seven substitutes and unlimited changes through the marked substitution zone. Smaller social teams are a club variation.'),
        ('Match', 'Three periods of 12 minutes. The clock stops for goals, fouls, injuries and other referee stoppages. A tied competition match goes to extra time, then penalties if needed.'),
        ('Key rules', 'No offside and no direct goal from kick-off. No wall at a free kick. A sideline restart can be a kick-in or throw-in, and the goalkeeper throws the ball out from a goal clearance.'),
    ],
    'more_label': 'Youth and grassroots',
    'more': [
        ('Youth', 'FIFA lets national associations and confederations change the pitch size, ball, goal size and period length for youth, veterans, disability and grassroots beach soccer, so there is no single youth size. A Sandy session would agree a smaller pitch and shorter games for the age group.'),
    ]},
 'Beach 5s rugby': {
    'rules': [
        ('Field size', 'The field is 31 m long and 25 m wide, plus a 3 m deep in-goal area at each end, with a tolerance of 1 m either way. Event organisers may vary the dimensions.'),
        ('Players', 'Up to five a side on the field, with up to seven substitutes. Substitutions are made when the ball is dead, with incoming players entering at halfway.'),
        ('Scoring and time', 'Ground the ball in the in-goal area for a try worth 1 point. Play two halves of up to 5 minutes, plus any permitted lost time.'),
        ('Tackling', 'A held ball carrier must pass within two seconds. If both players go to ground, the tackler releases and moves away, and the carrier passes immediately.'),
        ('Key rules', 'Pass backwards or sideways. There is no kicking in open play, and no scrums, rucks, mauls or lineouts. Use a size 4 rugby ball.'),
    ],
    'more_label': 'Youth and size changes',
    'more': [
        ('Youth', 'The law gives no separate youth field size, so organisers may vary the dimensions. A coach teaches the tackle and release before any contact play.'),
    ]},
 'Beach bocce': {
    'rules': [
        ('Court size', 'Suggested for sand, not a formal beach size: a firm, level lane of about 18 m by 3.7 m, the size of the Special Olympics court (18.29 m by 3.66 m). That court has side and end walls, so a sand lane is a club variation.'),
        ('Players', 'Singles, doubles or four a side. Each team has four balls: four each in singles, two each in doubles, or one each in fours.'),
        ('Scoring', 'Once all balls are played, the closer team scores 1 point for each ball nearer than the other team\'s best. Agree a target score or time limit before starting.'),
        ('Key rules', 'Deliver underarm from behind the foul line. The pallino must reach the permitted target area. Measure close calls rather than guessing.'),
    ],
    'more_label': 'Surface and youth',
    'more': [
        ('Surface', 'The Special Olympics court surface can be stone dust, dirt, clay, grass or artificial. Sand is not listed, so a firm, level sand lane is a club variation.'),
        ('Youth', 'No separate youth court is set here. The organiser agrees the lane for the age group.'),
    ]},
 'Beach cricket': {
    'rules': [
        ('Suggested pitch size', 'Suggested, not a formal size: a pitch strip with stumps about 15 m apart on firm sand, shorter for younger players, and a boundary agreed on the day and kept clear of paths, other games and spectators. The standard pitch under the Laws of Cricket is 22 yards (20.12 m) long and 3.05 m wide.'),
        ('Players', 'About 4 to 8 a side, with numbers adjusted to the group.'),
        ('Scoring', 'Runs are scored as in cricket. Agree boundaries and any tip and run rule before starting.'),
        ('Game length', 'A few overs each, or a set number of balls per batter, so everyone has a turn.'),
        ('Key rules', 'Use a soft ball. Agree underarm or overarm bowling and whether one-hand, one-bounce catches count. These are beach variations, not the standard Laws of Cricket.'),
    ],
    'more_label': 'Juniors',
    'more': [
        ('Juniors', 'Use underarm bowling and a soft ball for younger players, with the pitch and boundaries shortened to suit the age group. The sport lead confirms the junior version.'),
    ]},
 'Beach flags and sprints': {
    'rules': [
        ('Course lengths', 'Beach flags run about 15 m for U8 to U14 and Masters, and about 20 m for U15 to Open. Beach sprints are about 70 m for U8 to U14 and Masters, and about 90 m for U15 to Open. Surf Life Saving Australia marks these distances as approximate.'),
        ('Players', 'Small groups for flags, individual lanes for sprints, and teams of four for relays, with each runner completing one leg.'),
        ('Beach flags', 'Start face down, looking away from the batons. On the signal, turn and race for one. Fewer batons than runners means runners are eliminated.'),
        ('Sprints', 'The course is a rectangle marked by four coloured 2 m poles, so everyone runs the same distance. Toes and fingers stay on or behind the start line.'),
        ('Fair play', 'Do not deliberately impede another runner. Officials decide close baton claims and any run-offs.'),
    ],
    'more_label': 'Age groups and sessions',
    'more': [
        ('Age groups', 'Distances step up from U15, as in the course lengths. The organiser sets age groups, distances and whether beginner rounds use elimination or rotation.'),
    ]},
 'Beach handball': {
    'rules': [
        ('Court size', 'The court is 27 m long and 12 m wide, with a 3 m safety zone around it, on sand at least 40 cm deep. Goal-area lines are 6 m from the goal line, and goals are 3 m wide and 2 m high.'),
        ('Players', 'Four on court per team, including the goalkeeper, with substitutions.'),
        ('Scoring', 'Most goals score 1 point. Creative or spectacular goals, in-flight goals, 6 m throws and goalkeeper goals score 2.'),
        ('Match', 'Two separate 10 minute periods. A tied period goes to a golden goal, and if each team wins one period, a shoot-out decides the match.'),
        ('Key rules', 'Hold the ball for up to 3 seconds and take up to 3 steps, then pass, shoot or legally play it. Only the goalkeeper stands in the goal area; attackers can jump above it and release before landing.'),
    ],
    'more_label': 'Youth courts',
    'more': [
        ('Youth', 'The IHF allows a smaller ball for children but sets no youth court. National federations set their own: Denmark uses a 20 m by 10 m mini court for under 7 to under 9, and the Netherlands uses 21 m by 12 m with 2 m by 1.6 m goals for ages 7 to 8, then the full 27 m by 12 m court from age 9.'),
    ]},
 'Beach rugby league': {
    'format': 'Base game: International Rugby League laws, with the 2015 beach rules for size',
    'source': ('Rugby League International Federation: Beach Rugby League Rules (2015)', 'https://europeanrugbyleague.com/media/file/6490/Beach+Rugby+League+Rules.pdf'),
    'rules': [
        ('Field size', 'Governing body minimum: at least 40 m long and 25 m wide, from the 2015 Rugby League International Federation beach rules, which let the size vary to suit local facilities. There are no goalposts on the pitch.'),
        ('Players', 'The 2015 beach rules use seven or nine a side with five interchange players. Sandy sessions would match smaller sides by age, size and experience, with numbers agreed with the league organiser.'),
        ('Scoring', 'Ground the ball over the try line. A try is 4 points, or 5 in the bonus zone, a box 5 m wide in the middle of the in-goal area. Without goalposts, a beach game uses tries only.'),
        ('Possession', 'The full game has six tackles, then the ball changes hands, and the ball carrier plays the ball backwards with a foot after each tackle. The 2015 beach rules hand the ball over after the fifth tackle, so the sand game\'s count is agreed with the league organiser.'),
        ('Passing', 'Pass backwards or sideways. Forward passes and knock-ons give possession to the other team.'),
        ('Contact', 'League includes tackling. High tackles, shoulder charges and dangerous lifting are not allowed, and a coach explains legal tackling before any contact play.'),
    ],
    'more_label': 'Match time and juniors',
    'more': [
        ('Match time', 'The 2015 beach rules use two 7.5 minute periods with a 2 minute half time.'),
        ('Juniors', 'Juniors use their age-group rules, taught by a suitably qualified coach.'),
    ]},
 'Netball crossover': {
    'format': 'Base game: Netball Australia beach netball rules',
    'source': ('Netball Australia: Beach Netball rules (NetFest)', 'https://netball.com.au/sites/default/files/2020-08/Beach-Rules.pdf'),
    'rules': [
        ('Court size', 'The beach court is 12 m by 15 m with regulation goal posts 3.05 m high, from Netball Australia\'s beach netball rules. The full indoor court is 30.5 m by 15.25 m.'),
        ('Players', 'Four on court at a time, and a match can start with three. No more than two players from each team may be in the goal zone at once.'),
        ('Scoring', 'Any player can shoot. A goal from the goal zone is 1 point, and a goal from the 3 point zone outside it is 3 points.'),
        ('Match', 'Two 6 minute halves with a 2 minute break. One substitution is allowed after each goal, and play does not stop for it.'),
        ('Key rules', 'Standard netball rules apply, including stepping, the 3 second limit and a 0.9 m defending distance. Players may dive on the sand for the ball, then play it from the ground or stand and play it.'),
    ],
    'more_label': 'Juniors and other beach netball',
    'more': [
        ('Juniors', 'Australian Beach Netball plays five a side for two 5 minute halves, with groups for 12 and under, 13 to 16 and adults 17 and over. Sandy sessions would agree court and team size by age with the coach.'),
    ]},
 'AFL crossover': {
    'rules': [
        ('Suggested field size', 'Suggested, not a formal size: about 40 m by 25 m on firm sand, with goal posts or marker cones at each end. The Laws of Australian Football set a full ground of 135 to 185 m by 110 to 155 m, so a sand game is a much smaller club variation.'),
        ('Players', 'The full game has 18 a side. Smaller sand teams would be a club variation.'),
        ('Scoring', 'A legal kick through the middle posts scores 6. A behind scores 1.'),
        ('Marking', 'Catch a kick that has travelled at least 15 m without being touched or hitting the ground. Take your kick or play on.'),
        ('Tackling', 'Legal tackles hold the ball carrier below the shoulders and above the knees. High, low, dangerous and in-the-back tackles are penalised.'),
        ('Holding the ball', 'If a player had a chance to dispose of the ball before a legal tackle, they must kick or handball immediately. Kick or handball; do not throw.'),
    ],
    'more_label': 'Juniors and non-contact footy',
    'more': [
        ('Juniors', 'Junior football follows its own age-group rules, and a coach explains contact, teams and game length for the age group before play.'),
        ('Non-contact option', 'AFL International\'s Beach Footy 7s is a non-contact handball game on a 30 m by 15 m sand field, for anyone who wants a no-tackle version.'),
    ]},
 'Ultimate frisbee / flying disc': {
    'rules': [
        ('Field size', 'The field is 75 m long and 25 m wide, with two 15 m end zones and a 45 m central zone. If space is tight, a smaller field can be approved, down to 70 m by 25 m with end zones of at least 12.5 m.'),
        ('Players', 'Five a side on the field. A 4 a side version is also played.'),
        ('Scoring', 'One point for each catch in the end zone you attack. Games go to a points target or time cap set by the event.'),
        ('Key rules', 'The thrower cannot run with the disc, and an incomplete pass is a turnover. Players make their own calls and settle them respectfully.'),
    ],
    'more_label': 'Clear space and youth',
    'more': [
        ('Clear space', 'A restraining line is set at least 3 m from the perimeter line, and adjacent fields are at least 3 m apart.'),
        ('Youth', 'The WFDF beach appendix gives no separate youth field size.'),
    ]},
 'Sumo and beach wrestling': {
    'rules': [
        ('Circle size', 'Beach wrestling is held in a 7 m circle on sand at least 30 cm deep, cleared of hard objects. Padded-suit sumo has no governing body size; no size is suggested until a supplier is chosen, and the supplier\'s ring size and surface apply.'),
        ('Players', 'One on one, in the event\'s age and weight categories.'),
        ('Scoring', 'A takedown or step-out earns 1 point. Exposing the opponent\'s back to the ground in a takedown or throw earns 3. First to 3 wins.'),
        ('Bout', 'One period of up to 3 minutes.'),
        ('Key rules', 'No striking, dangerous holds or throws onto the head or neck. Officials apply the detailed scoring rules and stop unsafe action.'),
    ],
    'more_label': 'Age groups and padded suits',
    'more': [
        ('Age groups', 'United World Wrestling beach wrestling has U15, U17 and U20 age categories, and the 7 m circle is the same for all of them.'),
        ('Suits are separate', 'Padded-suit activities do not use the UWW competition format. Follow the supplier\'s age, size, surface, supervision and operating requirements.'),
    ]},
 'Tug of war': {
    'rules': [
        ('Suggested pulling area', 'Suggested, not a formal size: a level sand strip about 25 m long and 3 m wide, with room behind both teams. The outdoor rules of the Tug of War International Federation call for a flat, level grass surface with one centre line, and give no sand size.'),
        ('Players', 'Official teams have eight pullers and compete in set weight classes, with a mixed 4 by 4 category. Smaller sand teams would be a club variation.'),
        ('Winning a pull', 'In outdoor competition, pull the rope until the opposing 4 m marker crosses the centre line. Match structure depends on the event.'),
        ('Technique', 'Use the prescribed grip and stay on your feet. Do not sit, lock the rope against the body or make loops around yourself.'),
        ('Club briefing', 'The organiser explains grip, footwear, start and stop signals, and how to ease the tension together.'),
    ],
    'more_label': 'Juniors and weight classes',
    'more': [
        ('Juniors', 'The federation\'s junior category runs from the year a puller turns 14 to the end of the year they turn 18, with team weight limits for each class. Sandy sessions would match teams by age, size and experience.'),
    ]},
 'Sand-trap chip-a-thon': {
    'rules': [
        ('Suggested lane size', 'Suggested, not a formal size: lanes about 2 m wide, with targets 8 to 15 m away and at least 5 m clear behind the hitting line. Shorter targets suit younger players.'),
        ('Players', 'Individuals, pairs or teams, with one hitter at a time in each cleared lane and everyone else behind the line.'),
        ('Scoring', 'Agree points for the target rings before starting.'),
        ('Round length', 'A set number of practice balls per player, or a timed challenge.'),
        ('Safety', 'Use soft practice balls. Follow the coach\'s signal and wait until all hitting stops before anyone collects balls.'),
    ],
    'more_label': 'Golf reference and juniors',
    'more': [
        ('Golf reference', 'Rule 12 of the Rules of Golf explains real bunker play. This target game uses its own written practice rules, agreed with golfers and coaches.'),
        ('Juniors', 'Younger players use shorter targets, soft balls and close supervision.'),
    ]},
 'Island-made formats': {
    'rules': [
        ('Suggested size', 'Suggested, not a formal size: start with a marked area of about 15 m by 10 m for a small trial, check it in the space planner, and keep it separate from other activities.'),
        ('Players', 'Choose teams that suit the space and the group.'),
        ('Scoring', 'Set one simple way to score and write it down before the first round.'),
        ('Game length', 'Short trial rounds, with time to talk between them.'),
        ('Key rules', 'Every new format gets written rules, a safety check and an equipment list before it is offered to members. Agree equipment, contact limits and a stop signal first.'),
    ],
    'more_label': 'Youth',
    'more': [
        ('Youth', 'Agree a version for each age group, with its own space and contact limits, and include the youngest players in the safety check.'),
    ]},
}


# Where each size on the sport pages comes from, shown in sources.html#sport-sizes.
# kind is 'Formal' (a governing body size) or 'Suggested' (no formal beach size exists, so the page labels it as a suggestion).
SIZE_SOURCES = [
 ('mixed-beach-volleyball', 'Mixed beach volleyball', 'Formal',
  'The playing court is a rectangle measuring 16 x 8 m, surrounded by a free zone at least 3 m wide on all sides (Rule 1.1.1). Adult nets are 2.43 m for men and 2.24 m for women, with lower nets for 16, 14 and 12 and under (Rule 2.1.1).',
  [('FIVB Official Beach Volleyball Rules 2025 to 2028', 'https://www.fivb.com/wp-content/uploads/2025/02/FIVB-BeachVolleyball_Rules2025_2028-EN-v01.pdf')]),
 ('beach-tennis-and-net-games', 'Beach tennis', 'Formal',
  'The court is 16.0 m long and 8.0 m wide for doubles, or 4.5 m wide for singles (Rule 1). Appendix VIII sets the junior courts: 16 x 8 m for 18 and under, and a reduced 14 x 7 m court with a 1.50 m net for 12 and under events that are not ITF sanctioned.',
  [('ITF Rules of Beach Tennis 2026', 'https://www.itftennis.com/media/15548/rules-of-beach-tennis-2026.pdf')]),
 ('pickleball', 'Pickleball', 'Suggested',
  'There is no formal sand size. The suggested 13.4 x 6.1 m court is the standard pickleball court, described by Pickleball Australia as a badminton-sized court.',
  [('Pickleball Australia: how to play pickleball', 'https://www.pickleballaus.au/play/how-to-play-pickleball')]),
 ('airbadminton', 'AirBadminton', 'Formal',
  'The court is 16 m long, 6 m wide for doubles and triples and 5 m wide for singles, with a 2 m dead zone at the front of each side. On sand the net is 1.45 m high at the centre.',
  [('Badminton Oceania: AirBadminton Getting Started (BWF AirBadminton)', 'https://badmintonoceania.org/wp-content/uploads/2020/07/AirBadminton-Oceania-Getting-Started-compressed.pdf')]),
 ('roundnet', 'Roundnet', 'Formal',
  'The outer boundary is a circle with a radius of 8.5 m from the centre of the court (1.2.3), and the net set is 91.4 cm across and 20.3 cm high (1.1.2). The no-hit zone is 100 cm from the centre of the net.',
  [('International Roundnet Federation: Rules Set, July 2026', 'https://www.roundnetfederation.org/s/FINAL-IRF-Rulesset_-July-2026-1.pdf')]),
 ('flag-football', 'Flag football', 'Formal',
  'Beach Flag 4 on 4 uses a field of play of 25 x 25 yards (22.90 m each way) plus 10 yard end zones, so about 41 x 23 m overall. Organisers may change it for the site or age, from 20 x 20 up to 30 x 30 yards. The 5 on 5 field of play is 50 x 25 yards plus 10 yard end zones. This is the 2023 edition of the IFAF rules, hosted as a copy by a flag football league.',
  [('IFAF International Flag Football Rules 2023 (Beach Flag 4 on 4, 2023 edition)', 'https://storage.googleapis.com/meg-sports.appspot.com/leagues/flagmorelos/reglamento_ifaf_2023_en.pdf')]),
 ('touch-football', 'Touch football', 'Suggested',
  'Touch Football Australia sets 70 m by 50 m for the standard grass field (rule 1.1) and gives no beach size. The suggested 31 x 25 m field borrows the World Rugby Beach Fives size (Law 1.2).',
  [('Touch Football Australia: Playing Rules, 8th edition', 'https://touchfootball.com.au/media/4424/tfa-8th-edition-rulebook-a5-v6.pdf'), ('World Rugby: Beach Fives Rugby laws', 'https://passport.world.rugby/media/043lnjvv/beach_fives_rugby_en.pdf')]),
 ('beach-football', 'Beach football', 'Formal',
  'The pitch is 35 to 37 m long and 26 to 28 m wide (Law 1, Pitch dimensions). The goals are 5.5 m wide and 2.2 m high, and national associations may change the pitch size for youth and grassroots beach soccer.',
  [('FIFA Beach Soccer Laws of the Game 2025-26 (hosted by Beach Soccer Worldwide)', 'https://beachsoccer.com/wp-content/uploads/2026/01/Beach-Soccer-Laws-of-the-Game-2025-2026_EN.pdf'), ('FIFA: a guide to beach soccer rules', 'https://inside.fifa.com/en/news/brief-guide-to-beach-soccer-rules')]),
 ('beach-5s-rugby', 'Beach 5s rugby', 'Formal',
  'The field of play is 31 m long and 25 m wide, with a 3 m deep in-goal area at each end and a tolerance of 1 m (Law 1.2). Match organisers may vary the dimensions.',
  [('World Rugby: Beach Fives Rugby laws', 'https://passport.world.rugby/media/043lnjvv/beach_fives_rugby_en.pdf')]),
 ('beach-bocce', 'Beach bocce', 'Suggested',
  'Special Olympics sets a court 3.66 m (12 ft) wide and 18.29 m (60 ft) long, with walls, on a firm surface. It gives no sand size, so the suggested sand lane borrows that court size.',
  [('Special Olympics: Bocce sport rules (2024)', 'https://media.specialolympics.org/resources/sports-essentials/sport-rules/Sports-Essentials-Bocce-Rules-2024.pdf')]),
 ('beach-cricket', 'Beach cricket', 'Suggested',
  'No governing body sets a beach cricket size. The suggested pitch is a casual guide only. The standard pitch in the Laws of Cricket is 22 yards (20.12 m) long and 10 ft (3.05 m) wide (Law 6.1).',
  [('Lord\'s: The Laws of Cricket, Law 6 The Pitch', 'https://lawsofcricket.lords.org/laws-of-cricket/setting-up-the-game/the-pitch')]),
 ('beach-flags-and-sprints', 'Beach flags and sprints', 'Formal',
  'Beach flags run about 15 m (U8 to U14 and Masters) or 20 m (U15 to Open) (Figure 46). Beach sprints are about 70 m or 90 m for the same groups (Figure 44). Distances are marked as approximate.',
  [('Surf Life Saving Australia: Surf Sports Manual, 38th edition (December 2025)', 'https://www.surflifesaving.com.au/wp-content/uploads/sites/2/2024/03/SLSA_SurfSportsManual_38thEdition_Dec2025.pdf')]),
 ('beach-handball', 'Beach handball', 'Formal',
  'The playing court is 27 m long and 12 m wide, with a 3 m safety zone and sand at least 40 cm deep (Rule 1). The IHF sets no youth court. Denmark uses a 20 x 10 m mini court for under 7 to under 9 (Rule 5), and the Netherlands uses 21 x 12 m for ages 7 to 8 and the full 27 x 12 m court from age 9.',
  [('IHF Rules of the Game: Beach Handball (1 March 2026)', 'https://www.ihf.info/sites/default/files/2026-02/09B%20-%20Rules%20of%20the%20Game_Beach%20Handball_E.pdf'), ('Dansk Haandbold Forbund: Beach handball special rules for children and young people (2024)', 'https://cms.dhf.dk/media/4h3dbr13/beach-handball-s%C3%A6rregler-for-b%C3%B8rn-og-unge-i-danmark.pdf'), ('Nederlands Handbal Verbond: Jeugd Beach Handball rules (2024)', 'https://www.handbal.nl/app/uploads/2024/11/Spelregels-Jeugd-Beach-Handball.pdf')]),
 ('beach-rugby-league', 'Beach rugby league', 'Formal',
  'Governing body minimum: the pitch should be at least 40 m long and 25 m wide, and its size may vary to suit local facilities. These are the 2015 rules (copyright RLIF 2015), an older document than the other sources on this page, and the current International Rugby League may publish different beach rules.',
  [('Rugby League International Federation: Beach Rugby League Rules (2015)', 'https://europeanrugbyleague.com/media/file/6490/Beach+Rugby+League+Rules.pdf')]),
 ('netball-crossover', 'Netball crossover', 'Formal',
  'Netball Australia\'s beach netball rules (NetFest) set a court of 12 m by 15 m with regulation goal posts 3.05 m high. The standard indoor court is 30.5 m by 15.25 m (World Netball). Australian Beach Netball is a separate competition with five players a side.',
  [('Netball Australia: Beach Netball rules (NetFest, 2020)', 'https://netball.com.au/sites/default/files/2020-08/Beach-Rules.pdf'), ('World Netball: Rules of Netball 2024', 'https://netball.sport/wp-content/uploads/2024/01/World-Netball-Rules-Book-2024.pdf'), ('Australian Beach Netball: rules', 'https://australianbeachnetball.com.au/rules/')]),
 ('afl-crossover', 'AFL crossover', 'Suggested',
  'The Laws of Australian Football set a full ground of 135 to 185 m by 110 to 155 m and give no beach size for the tackling game. The suggested 40 x 25 m field is a club guide, similar to the minimum for beach rugby league. AFL International\'s non-contact Beach Footy 7s uses a 30 m by 15 m sand field.',
  [('AFL: Laws of Australian Football (13 February 2026)', 'https://resources.afl.com.au/afl/document/2026/02/13/8676d880-481a-4211-a479-305f138ce8b6/Laws-of-Australian-Football-Final-13-February-2026-.pdf'), ('AFL International: Beach Footy 7s rules', 'https://www.aflinternational.com/beach-footy/rules/')]),
 ('ultimate-and-flying-disc', 'Ultimate frisbee / flying disc', 'Formal',
  'The playing field is 75 m long by 25 m wide, with a 45 m central zone and 15 m end zones (Appendix A1.2). A smaller field may be approved, with a minimum of 70 m by 25 m and end zones of at least 12.5 m (A1.6).',
  [('WFDF Beach Ultimate Rules 2025 to 2028, Appendix', 'https://wfdf.sport/wp-content/uploads/2025/06/WFDF_Rules_Beach_Ultimate_2025_2028_APPENDIX.pdf')]),
 ('sumo-and-beach-wrestling', 'Sumo and beach wrestling', 'Formal',
  'Beach wrestling takes place in a 7 m ring filled with at least 30 cm of sand. Padded-suit sumo has no governing body size, so no size is suggested: the supplier\'s ring size and surface apply.',
  [('United World Wrestling: Beach Wrestling rules, 2026', 'https://cdn.uww.org/2026-04/beach_wrestling_rules.pdf')]),
 ('tug-of-war', 'Tug of war', 'Suggested',
  'The federation\'s outdoor rules (rule 10) call for a flat, level grass surface with one centre line and give no sand size, so the suggested sand strip is a club guide. Junior pullers are eligible from the year they turn 14 to the end of the year they turn 18.',
  [('Tug of War International Federation: Rules Manual 2026', 'https://tugofwar-twif.org/wp-content/uploads/2026/08/TWIF-RULES-MANUAL-2026-.pdf')]),
 ('sand-trap-chip-a-thon', 'Sand-trap chip-a-thon', 'Suggested',
  'This is a proposed club game, so no governing body sets a size. The suggested lane is a club guide, and the Rules of Golf (Rule 12, Bunkers) cover real bunker play only.',
  [('The R&A: Rules of Golf, Rule 12 (Bunkers)', 'https://www.randa.org/rog/the-rules-of-golf/rule-12')]),
 ('island-made-formats', 'Island-made formats', 'Suggested',
  'New formats have no governing body, so the suggested trial area is a starting point to test in the space planner.',
  [('Play by the Rules: safe and inclusive sport', 'https://www.playbytherules.net.au/')]),
]
