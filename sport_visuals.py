"""Illustrated first-session steps shared by all sport guides."""
from html import escape
import re

SPORT_VISUALS = {
  "mixed-beach-volleyball": {
    "title": "Mixed beach volleyball",
    "steps": [
      {
        "title": "Start the rally",
        "caption": "Serve from behind the end line. For a first session, the organiser can agree a closer underarm feed.",
        "alt": "AI concept scene: Woman behind rope end line sending volleyball upwards with an underarm serve across a proper beach volleyball net, other adults ready."
      },
      {
        "title": "Build three touches",
        "caption": "Receive, set and send the ball over. Work with your team to keep the rally going.",
        "alt": "AI concept scene: Adult woman forearm passing a volleyball clearly above her joined forearms, teammate ready near a beach volleyball net."
      },
      {
        "title": "Land it in",
        "caption": "In the regular game, the rally ends when the ball lands or a team makes a fault.",
        "alt": "AI concept scene: Volleyball landing inside rope sideline on opponent side of net while adults reach for it, ball clearly in bounds."
      }
    ]
  },
  "flag-football": {
    "title": "Flag football",
    "steps": [
      {
        "title": "Pass to a teammate",
        "caption": "The passer throws to a teammate. Everyone can practise receiving during the introductory game.",
        "alt": "AI concept scene: Adult woman throwing small American football in clear forward pass, receiver ahead on sand, both wear visible two strip flag belts."
      },
      {
        "title": "Pull the flag",
        "caption": "Remove a flag to stop the ball carrier. Keep hands off their body and clothing.",
        "alt": "AI concept scene: Defender gently pulling one bright belt flag away from runner hip while runner carries American football, no grabbing or tackling."
      },
      {
        "title": "Reach the end zone",
        "caption": "Run or catch the ball in the marked end zone for a touchdown.",
        "alt": "AI concept scene: Adult receiver catching American football beyond a clearly marked end zone rope with corner cones on sand, flag belt visible."
      }
    ]
  },
  "beach-cricket": {
    "title": "Beach cricket",
    "steps": [
      {
        "title": "Bowl to the batter",
        "caption": "Use a soft ball and a short pitch. Agree underarm or overarm bowling before the game.",
        "alt": "AI concept scene: Adult bowler gently bowling soft tennis ball underarm towards adult holding cricket bat beside plastic stumps on firm sand, everyone safely spaced."
      },
      {
        "title": "Hit and run",
        "caption": "After a safe hit, run between the wickets. Take turns so everyone bats and bowls.",
        "alt": "AI concept scene: Two adult batters holding cricket bats running past each other between two sets plastic cricket stumps on sand, soft ball far away with fielder."
      },
      {
        "title": "Try a catch",
        "caption": "For this casual version, the group can agree one-hand, one-bounce catches.",
        "alt": "AI concept scene: Adult fielder catching soft tennis ball with one hand after a low bounce from firm sand, ball just above open hand, casual cricket game distant."
      }
    ]
  },
  "beach-football": {
    "title": "Beach football",
    "steps": [
      {
        "title": "Move the ball",
        "caption": "Pass with your feet and look for a teammate in space.",
        "alt": "AI concept scene: Barefoot adult woman making controlled inside foot pass of football soccer ball on sand towards teammate, small pop up goal far background."
      },
      {
        "title": "Shoot for goal",
        "caption": "A ball through the goal scores. Start with small goals and short games.",
        "alt": "AI concept scene: Barefoot adult striking soccer ball towards small beach football goal, goalkeeper ready inside goal, safe low action."
      },
      {
        "title": "Restart with a kick-in",
        "caption": "For the introductory game, restart from the sideline with a kick-in or a throw-in.",
        "alt": "AI concept scene: Adult barefoot player placing stationary soccer ball beside sand pitch rope sideline ready for a gentle kick in, teammate waiting inside field."
      }
    ]
  },
  "beach-rugby-league": {
    "title": "Beach rugby league",
    "steps": [
      {
        "title": "Run and pass backwards",
        "caption": "Carry the oval ball and pass back to a supporting teammate.",
        "alt": "AI concept scene: Adult oval rugby ball carrier running right while passing ball backwards left to teammate behind, casual sportswear, sand field with cones."
      },
      {
        "title": "Touch is the warm-up",
        "caption": "A quick game of touch to get going. The game itself is tackle.",
        "alt": "AI concept scene: Defender lightly touching ball carrier hip with open hand on sand, rugby oval ball visible in carriers hands, no flag belts."
      },
      {
        "title": "Ground it for a try",
        "caption": "Put the ball down over the try line. After six tackles, the other team gets the ball.",
        "alt": "AI concept scene: Adult player bending to ground rugby league oval ball with hand pressing onto sand beyond rope try line near corner cone, no diving collision."
      }
    ]
  },
  "beach-5s-rugby": {
    "title": "Beach 5s rugby",
    "steps": [
      {
        "title": "Support the ball carrier",
        "caption": "Stay available behind or beside your teammate for a backward or sideways pass.",
        "alt": "AI concept scene: Adult woman carrying rugby oval ball with two teammates positioned behind and beside her on sand ready to receive backwards pass."
      },
      {
        "title": "Warm up with touch",
        "caption": "A quick game of touch to warm up. The real game is tackle: hold the ball carrier, and they’ve got two seconds to pass.",
        "alt": "AI concept scene: Adult rugby ball carrier lightly touched with one open hand by standing defender on sand, no grabbing, no tackle."
      },
      {
        "title": "Ground the ball",
        "caption": "Carry the ball over the try line and ground it for a try.",
        "alt": "AI concept scene: Adult woman safely crouching and pressing rugby oval ball down onto sand beyond rope try line with marker cone, teammates cheering behind."
      }
    ]
  },
  "airbadminton": {
    "title": "AirBadminton",
    "steps": [
      {
        "title": "Feed the shuttle",
        "caption": "Start with a gentle serve so your partner can get into the rally.",
        "alt": "AI concept scene: Adult woman using proper badminton string racket to underarm serve distinctive open plastic skirt outdoor AirShuttle clearly airborne on sand court with badminton net."
      },
      {
        "title": "Keep it flying",
        "caption": "Move under the shuttle and return it over the net. Try counting a rally together first.",
        "alt": "AI concept scene: Adult man striking visible airborne outdoor badminton shuttle with string racket overhead while opponent waits across net on sand, shuttle clearly in air."
      },
      {
        "title": "Add the dead zone",
        "caption": "When you try the official format, hit from outside the marked dead zone and land returns beyond it.",
        "alt": "AI concept scene: Wide side view AirBadminton sand court with proper shoulder height net, parallel rope lines on both sides marking clear near net strips, players positioned well behind near net strip and airborne plastic shuttle above net."
      }
    ]
  },
  "beach-tennis-and-net-games": {
    "title": "Beach tennis",
    "steps": [
      {
        "title": "Feed and rally",
        "caption": "For a first game, start with an underarm feed and a soft ball.",
        "alt": "AI concept scene: Adult woman holding solid beach tennis paddle with holes gently underarm feeding orange yellow low compression tennis ball over shoulder height beach tennis net on sand."
      },
      {
        "title": "Volley before it lands",
        "caption": "Beach tennis keeps the ball in the air. Move with your partner and return it before it touches the sand.",
        "alt": "AI concept scene: Doubles adult players volleying orange yellow tennis ball clearly airborne using solid perforated beach tennis paddles across shoulder high net on sand."
      },
      {
        "title": "Try a short game",
        "caption": "Count rallies together first, then agree a short game and swap partners.",
        "alt": "AI concept scene: Two adult beach tennis doubles pairs greeting each other beside net after short rally on sand, holding solid perforated paddles and soft orange ball, no text scoreboards."
      }
    ]
  },
  "pickleball": {
    "title": "Pickleball",
    "steps": [
      {
        "title": "Begin with a gentle feed",
        "caption": "Use solid pickleball paddles and a perforated plastic ball over a low net.",
        "alt": "AI concept scene: Adult woman gently underarm feeding small perforated yellow pickleball with solid pickleball paddle over low waist height portable net on sand."
      },
      {
        "title": "Keep the ball airborne",
        "caption": "This sand activity is a volley adaptation. The ball barely bounces on sand.",
        "alt": "AI concept scene: Adult man volleying perforated yellow pickleball clearly airborne near solid paddle, partner beside him and opponents across low portable net on pale sand."
      },
      {
        "title": "Agree your local game",
        "caption": "Start by counting a rally together. These sand drills use agreed local rules, not standard hard-court match rules.",
        "alt": "AI concept scene: Adult mixed doubles players on sand discussing play beside low net with solid pickleball paddles and visible yellow perforated ball in hand, organiser pointing to sand boundary rope."
      }
    ]
  },
  "beach-bocce": {
    "title": "Beach bocce",
    "steps": [
      {
        "title": "Set the target",
        "caption": "Roll the small white pallino past halfway, then send the first coloured ball towards it.",
        "alt": "AI concept scene: Adult older woman gently rolling SMALL WHITE pallino along long narrow rope bocce court on firm sand, holding larger blue bocce ball in other hand, distant adults watching."
      },
      {
        "title": "Play the farther team",
        "caption": "After the opening ball, the team that is farther away keeps throwing until it is closer or has no balls left.",
        "alt": "AI concept scene: Adult man underarm rolling red bocce ball towards small white pallino with one blue ball near pallino, calm sand bocce court, other players behind throwing line."
      },
      {
        "title": "Check the closest balls",
        "caption": "Only the closest team scores. Count its balls that beat the other team's nearest ball.",
        "alt": "AI concept scene: Close realistic photo on sand SMALL WHITE pallino, two blue bocce balls closer and one red ball farther, adult hand using measuring tape from pallino towards balls, no labels."
      }
    ]
  },
  "ultimate-and-flying-disc": {
    "title": "Ultimate frisbee / flying disc",
    "steps": [
      {
        "title": "Catch, then stop",
        "caption": "Once you catch the disc, stop running. You can pivot to find a pass.",
        "alt": "AI concept scene: Adult woman stationary on sand holding white flying disc with one foot planted and other foot stepped to side in clear pivot stance, teammate moving in background."
      },
      {
        "title": "Pass into space",
        "caption": "Move when you do not have the disc and offer your teammate an open pass. Keep play non-contact.",
        "alt": "AI concept scene: Adult woman throwing white flying disc horizontally to teammate running into open space on sand while defender stays a clear distance without contact."
      },
      {
        "title": "Catch in the end zone",
        "caption": "Catch a teammate's pass inside the marked end zone for a point.",
        "alt": "AI concept scene: Adult receiver catching white flying disc with both hands beyond rope end zone line beside corner cone on sand, no contact and no diving collision."
      }
    ]
  },
  "beach-handball": {
    "title": "Beach handball",
    "steps": [
      {
        "title": "Pass after three steps",
        "caption": "In the first-session game, take up to three steps with the ball, then pass or shoot.",
        "alt": "AI concept scene: Adult woman with small handball gripped in one hand making a pass to teammate on sand, nearby defender with arms raised at safe distance, beach handball goal background."
      },
      {
        "title": "Stay outside the goal area",
        "caption": "Pass and shoot from outside the goalkeeper's area. Give the keeper room.",
        "alt": "AI concept scene: Adult handball player standing with feet outside curved rope goalkeeper area line on sand preparing overarm shot at proper handball goal, goalkeeper in goal."
      },
      {
        "title": "Start with a simple shot",
        "caption": "Use straightforward shots first. Agree how special and goalkeeper goals will be scored before playing.",
        "alt": "AI concept scene: Adult handball player sending small ball with overarm shot towards sand handball goal while goalkeeper reaches to intercept, all standing with no contact, no acrobatics."
      }
    ]
  },
  "netball-crossover": {
    "title": "Netball crossover",
    "steps": [
      {
        "title": "Stop and find a pass",
        "caption": "Catch, balance and look for a teammate. Introductory footwork can be eased by agreement.",
        "alt": "AI concept scene: Adult woman holding white netball standing balanced on sand, teammates spread out ready, defender standing clear with visible space, netball post in distance."
      },
      {
        "title": "Move without contact",
        "caption": "Offer a passing option while leaving other players room.",
        "alt": "AI concept scene: Adult netball players on sand passing white ball to moving teammate with open hands, defender at safe distance, no contact or dribbling."
      },
      {
        "title": "Shoot from the circle",
        "caption": "In the proposed sand game, shoot from inside the marked circle at a ring with no backboard.",
        "alt": "AI concept scene: Adult woman standing INSIDE rope semicircle on sand shooting white netball towards clearly visible netball ring atop portable post with NO BACKBOARD, ball airborne above hands."
      }
    ]
  },
  "afl-crossover": {
    "title": "AFL crossover",
    "steps": [
      {
        "title": "Practise a handball",
        "caption": "Hold the oval ball in one hand and punch it with the other fist to a teammate.",
        "alt": "AI concept scene: Adult woman performing correct Australian rules handball, oval football resting on open palm of left hand with right closed fist striking beneath ball, teammate ready on sand."
      },
      {
        "title": "Take a mark",
        "caption": "Try kick-to-kick and catch the ball cleanly, with space between players.",
        "alt": "AI concept scene: Adult man on sand catching oval Australian rules football with both hands above forehead after kick from teammate safely distant, no body contact or crowded contest."
      },
      {
        "title": "Kick towards the posts",
        "caption": "Goals are 6 points and behinds 1. AFL 9s games use a touch in place of a tackle.",
        "alt": "AI concept scene: Adult woman kicking red oval Australian rules football towards tall slim portable AFL goal posts on sand field, barefoot planted foot and kicking leg believable, no soccer goal."
      }
    ]
  },
  "touch-football": {
    "title": "Touch football",
    "steps": [
      {
        "title": "Run and pass backwards",
        "caption": "Move the ball to a teammate behind you. Forward passes are not part of the game.",
        "alt": "AI concept scene: Adult woman running right while passing oval touch rugby ball backwards left to teammate behind on sand, no flag belts."
      },
      {
        "title": "Make a light touch",
        "caption": "Touch the ball carrier without grabbing or pushing. Stop for the restart.",
        "alt": "AI concept scene: Standing defender touching rugby ball carrier shoulder lightly with ONE open palm while carrier slows on sand, no tackle no flags."
      },
      {
        "title": "Restart with a rollball",
        "caption": "After a touch, put the ball on the ground and step over it so a teammate can collect it. After six touches, possession changes.",
        "alt": "AI concept scene: Adult ball carrier facing right placing oval touch football lengthways on sand between feet while stepping over it, supporting teammate immediately behind preparing to pick up, defender retreating several metres."
      }
    ]
  },
  "roundnet": {
    "title": "Roundnet",
    "steps": [
      {
        "title": "Serve onto the net",
        "caption": "Send the small ball onto the round rebound net to begin the rally.",
        "alt": "AI concept scene: Adult woman hitting small yellow roundnet ball down onto ONE small yellow rimmed black mesh round net on five short legs standing twenty centimetres above sand, three other adults ready."
      },
      {
        "title": "Use up to three touches",
        "caption": "Work with your partner to control and set the ball, then hit it onto the net.",
        "alt": "AI concept scene: Two adult teammates beside small low circular rebound net on sand, one using open hand to set small yellow ball upwards to partner, two opponents watching ready."
      },
      {
        "title": "Move all around",
        "caption": "After the serve, there are no fixed sides. Keep clear of other players; a rim hit or missed net loses the rally.",
        "alt": "AI concept scene: Wide overhead oblique photo of exactly four adults spread around one small low yellow rim roundnet set on sand, small yellow ball in flight, ample open space all around no dividing net."
      }
    ]
  },
  "sand-trap-chip-a-thon": {
    "title": "Sand-trap chip-a-thon",
    "steps": [
      {
        "title": "Use a clear hitting lane",
        "caption": "Start with soft practice balls. One person hits while everyone else stays behind the hitting line.",
        "alt": "AI concept scene: Adult instructor showing adult beginner stance beside golf wedge and foam practice ball on sand, all other people behind hitter well outside swing area, target hoop ahead separated by cones."
      },
      {
        "title": "Make a short chip",
        "caption": "Try a small controlled swing towards a target ring. A coach can help with the first go.",
        "alt": "AI concept scene: Adult beginner making short controlled golf wedge chip from sand with bright foam practice ball visibly lifting off sand, target hoop ahead, no bystanders forward of hitter."
      },
      {
        "title": "Count the landing points",
        "caption": "This is a proposed club challenge. Agree target-ring points and take turns before collecting the balls together.",
        "alt": "AI concept scene: Foam practice golf balls resting inside and outside coloured target hoops laid flat on sand around short marker flag, adult organiser pointing from safe distance, no golfer swinging."
      }
    ]
  },
  "beach-flags-and-sprints": {
    "title": "Beach flags and sprints",
    "steps": [
      {
        "title": "Wait for the signal",
        "caption": "For flags, lie face down with hands under your chin and heads away from the batons. Wait for the whistle.",
        "alt": "AI concept scene: Three ADULT surf sports participants lying prone on sand side by side hands under chins facing camera, short flexible upright coloured hose batons far BEHIND their feet, marshal standing well to side with whistle."
      },
      {
        "title": "Turn and race",
        "caption": "Get up, turn and sprint towards the short batons. Leave space around the racing area.",
        "alt": "AI concept scene: Adult surf sports athletes rising and turning from prone beach flags start then sprinting away towards short coloured hose batons planted upright in sand, marshal off side."
      },
      {
        "title": "Reach a baton",
        "caption": "There is one fewer baton than runners. No baton means you sit out that round; sprints finish at a line instead.",
        "alt": "AI concept scene: Two adult beach flags competitors reaching towards ONE short flexible hose baton planted upright in sand, safe space between them, no collision, other competitors stopped beyond."
      }
    ]
  },
  "tug-of-war": {
    "title": "Tug of war",
    "steps": [
      {
        "title": "Take a safe grip",
        "caption": "Hold the rope in your hands. Never loop it around your hands, waist or body.",
        "alt": "AI concept scene: Close photo adults wearing practical protective gloves gripping straight thick natural fibre tug rope with both hands, rope clearly straight and NOT wrapped around wrists or bodies, sand background."
      },
      {
        "title": "Pull together",
        "caption": "Match the teams, then lean and pull in time. Keep everyone clear of the rope's path.",
        "alt": "AI concept scene: Side view two opposing mixed adult teams leaning away from centre on sand pulling ONE continuous taut thick rope with red centre ribbon, gloves on every player, rope never wrapped."
      },
      {
        "title": "Move the centre marker",
        "caption": "In the proposed short game, bring the centre marker over your team's line. Stop together on the organiser's signal.",
        "alt": "AI concept scene: Close wide view red centre ribbon tied to taut horizontal thick rope positioned just beyond marked line in sand, gloved adult pullers visible farther left and right, organiser with whistle well away from rope."
      }
    ]
  },
  "sumo-and-beach-wrestling": {
    "title": "Sumo and beach wrestling",
    "steps": [
      {
        "title": "Suit up and agree the stop",
        "caption": "For the recreational sumo game, wear the padded suit and helmet and pair players by size.",
        "alt": "AI concept scene: Two ADULTS of similar height wearing inflated padded recreational sumo suits and soft protective helmets standing in rope sand circle, adult supervisor in ordinary sportswear explaining stop signal with open hand."
      },
      {
        "title": "Keep it controlled",
        "caption": "Use controlled pushes. No head-first charges and no grabbing heads or necks.",
        "alt": "AI concept scene: Two smiling ADULTS in padded inflatable sumo suits and padded helmets gently pushing each other's padded shoulders with open hands inside rope circle on sand, no head contact."
      },
      {
        "title": "Stop at the boundary",
        "caption": "For this starter game, stop when someone is out or down, and reset with the supervisor. Official beach wrestling is a separate format.",
        "alt": "AI concept scene: Two adults wearing padded inflatable sumo suits and helmets at edge of rope sand circle, one foot outside rope, adult supervisor raising open palm to stop the bout, both standing calm."
      }
    ]
  },
  "island-made-formats": {
    "title": "Your sport on sand",
    "steps": [
      {
        "title": "Agree the first rules",
        "caption": "Pick a space, simple scoring and clear stop signals before the first trial.",
        "alt": "AI concept scene: Mixed adult community group planning new sand ball game with cones, soft ball and blank small whiteboard in shade, adult organiser pointing at boundary rope, NO readable text."
      },
      {
        "title": "Try a short round",
        "caption": "Play a short, non-contact trial so everyone can test the idea.",
        "alt": "AI concept scene: Mixed adult group trying playful non contact soft ball passing game within cone marked sand rectangle, visible clear safe spaces and relaxed cooperative energy."
      },
      {
        "title": "Change one thing",
        "caption": "Talk about what worked, adjust one rule and try again. There is no fixed official version yet.",
        "alt": "AI concept scene: Mixed adult group in small circle on sand discussing a new game after play, organiser repositioning a boundary cone while others holding soft balls listen, blank whiteboard nearby with no text."
      }
    ]
  }
}

BLOCK = re.compile(r'<!-- sport-rule-visuals:start -->[\s\S]*?<!-- sport-rule-visuals:end -->')
SECTION = re.compile(r'(<section\b[^>]*\bid="how-its-played"[^>]*>)([\s\S]*?)(</section>)')

def render_sport_visuals(slug):
    item = SPORT_VISUALS.get(slug)
    if not item:
        return ''
    frames = []
    for number, step in enumerate(item['steps'], 1):
        image = f'/assets/rules-{slug}-{number}.webp'
        frames.append(f'<li><figure class="rules-step"><img src="{image}" alt="{escape(step["alt"], quote=True)}" width="768" height="512" loading="lazy" decoding="async"><figcaption><span class="rules-step-number" aria-hidden="true">{number}</span><strong>{escape(step["title"])}</strong><p>{escape(step["caption"])}</p></figcaption></figure></li>')
    return ('<!-- sport-rule-visuals:start -->'
            f'<div class="rules-visuals" data-sport-visuals="{slug}"><h3>Picture your first game</h3>'
            '<p class="rules-visuals-intro">Three moments to help you picture a first session. AI concept scenes showing the starter game and its agreed adaptations. Check the format notes for the full rules.</p>'
            '<ol class="rules-visual-steps">' + ''.join(frames) + '</ol></div>'
            '<!-- sport-rule-visuals:end -->')

def apply_sport_visuals(page, html):
    if not page.startswith('sport-') or not page.endswith('.html'):
        return html
    slug = page[6:-5]
    visual = render_sport_visuals(slug)
    if not visual:
        return html
    html = BLOCK.sub('', html)
    def insert(match):
        opening, body, closing = match.groups()
        marker = '<details class="rules-official">'
        if marker in body:
            body = body.replace(marker, visual + marker, 1)
        else:
            body += visual
        return opening + body + closing
    return SECTION.sub(insert, html, count=1)
