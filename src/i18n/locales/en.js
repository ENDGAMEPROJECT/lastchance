/* AUTO-GENERATED from the translation Google Sheet by `npm run i18n:import`. Do not edit by hand. */
export default {
  "common": {
    "continue": "Continue →",
    "begin": "▶ Step inside",
    "submit": "Submit",
    "enter": "Enter",
    "next": "Next",
    "locked": "Locked",
    "cleared": "✓ Cleared",
    "enterNode": "Enter",
    "back": "Back",
    "close": "Close",
    "howToPlay": "How to play:"
  },
  "welcome": {
    "eyebrow": "Player Setup",
    "titleLead": "LAST CHANCE",
    "titleAccent": "TO ESCAPE",
    "tagline": "// an escape room about ads, scams & fraudulent websites",
    "subtitle": "Set up your player, then jack into the Physical Internet.",
    "aliasLabel": "Choose an alias",
    "aliasPlaceholder": "e.g. Ne0nRunner",
    "ageLabel": "Your age",
    "agePlaceholder": "e.g. 14",
    "languageLabel": "Language",
    "start": "Enter",
    "aliasError": "Enter an alias to continue.",
    "ageError": "Enter a valid age (1–120).",
    "characterError": "Choose a character",
    "languageError": "Choose a language",
    "characterLabel": "Choose your character",
    "characterMia": "Mia",
    "characterMax": "Max"
  },
  "rotate": {
    "title": "Turn your phone",
    "text": "The rest of the game is played in landscape. Rotate your phone sideways to continue."
  },
  "hud": {
    "logo": "LAST CHANCE TO ESCAPE",
    "expires": "offer expires in",
    "tminus": "T-MINUS",
    "map": "🗺 Map",
    "bag": "🎒 Bag",
    "muteSound": "Mute sound",
    "unmuteSound": "Unmute sound",
    "inventoryTitle": "Inventory & Evidence",
    "tools": "Tools & Rewards",
    "noTools": "Nothing collected yet. Solve puzzles to earn tools.",
    "evidenceHeading": "Gathered evidence",
    "noEvidence": "Collect proof in each district to convince {friend} at the end.",
    "hints": "💡 Hints",
    "enterFullscreen": "Enter fullscreen",
    "exitFullscreen": "Exit fullscreen",
    "fullscreenError": "Fullscreen could not be activated. Please try again."
  },
  "intro": {
    "eyebrow": "Educational Escape Room",
    "titleLead": "THE",
    "titleAccent": "PHYSICAL INTERNET",
    "tagline": "// ads · scams · fraudulent websites → decoded",
    "situationTitle": "The situation",
    "hook": "Your friend {friend} just found a viral deal on {product}: 90% off, \"today only\". It looks incredible… which is exactly why you think it is a scam.",
    "context": "To show {friend} how scams and advertising really work, you both step inside a physical version of the Internet: a neon city where shops, social platforms and ads become districts you can walk through.",
    "clock": "⏱ {minutes}:00 on the clock",
    "mission": "You have {minutes} minutes (the time before the offer expires) to travel through the Physical Internet, gather evidence about how ads and scams work, and convince {friend} not to buy. If the timer hits zero, {friend} buys it.",
    "steps": [
      {
        "title": "1 · Explore",
        "text": "Four districts, two corridors. Each teaches one trick advertisers use."
      },
      {
        "title": "2 · Gather",
        "text": "Earn tools and evidence. Track them in your Bag and on the Map."
      },
      {
        "title": "3 · Convince",
        "text": "Reach the Final Decision and use your evidence before time runs out."
      }
    ],
    "start": "▶ Step inside: start the clock",
    "pretest": "Pre-test: first, tell {friend} what you already think about this deal. Then enter the Internet."
  },
  "map": {
    "eyebrow": "Physical Internet Map",
    "titleLead": "Go to the next",
    "titleAccent": "district",
    "subtitle": "Travel the network, gather evidence, and reach the Final Decision before the offer expires.",
    "start": "▶ START · Pre-test with {friend}",
    "lockedTip": "Locked: finish the previous district"
  },
  "roomframe": {
    "clearedDefaultTitle": "District cleared",
    "clearedDefaultText": "Nice work. The next node is unlocked on the map.",
    "collect": "collect",
    "collected": "Item collected",
    "addedToBag": "added to bag"
  },
  "end": {
    "win": {
      "eyebrow": "Mission Complete",
      "titleLead": "{friend}",
      "titleAccent": "DIDN'T BUY IT",
      "tag": "Offer expired with {time} to spare",
      "heading": "You made the case",
      "body": "Using the evidence you gathered from across the physical internet, you showed {friend} that the advert for the ‘NovaPad X’ tablet was likely to be a scam.",
      "evidenceHeading": "Evidence presented",
      "posttest": "Post-test: talk to {friend} again. What did you learn about spotting scams, disclosure, and why \"too good to be true\" usually is?",
      "again": "↻ Play again",
      "evidenceButton": "See your evidence"
    },
    "lose": {
      "eyebrow": "Time Expired",
      "titleLead": "{friend}",
      "titleAccent": "HIT \"BUY NOW\"",
      "tag": "The countdown reached zero",
      "heading": "The offer got them first",
      "body": "Before you could finish gathering proof, the fake \"today only\" countdown did its job and {friend} bought {product}. That urgency was the whole trick.",
      "lessonLabel": "Lesson:",
      "lesson": "artificial urgency (\"only 3 left!\", \"offer ends in 5:00\") is designed to stop you from thinking. Slow down: a real deal will still be there tomorrow.",
      "again": "↻ Try again",
      "reasons": {
        "timeUp": {
          "heading": "The offer got them first",
          "body": "Before you could finish convincing {friend}, the fake \"today only\" countdown hit zero: and {friend} bought {product}. That urgency was the whole trick."
        },
        "choseBuy": {
          "heading": "Out of arguments",
          "body": "You ran out of ways to convince {friend}. Still unconvinced, {friend} decided to go for it and bought {product}."
        },
        "notEnoughEvidenceConvincing": {
          "heading": "Convincing: but not enough proof",
          "body": "I think you are right for the most part, but I just didn't see enough evidence in the Physical Internet. I'm buying it.",
          "Mia": {
            "body": "You convinced {friend}, but you were too late. She didn't get to see all the evidence you could have found in the Physical Internet."
          },
          "Max": {
            "body": "You convinced {friend}, but you were too late. He didn't get to see all the evidence you could have found in the Physical Internet."
          }
        },
        "notEnoughEvidenceUnconvincing": {
          "heading": "Not convinced",
          "body": "You didn't convince me: and I didn't see enough evidence in the Physical Internet either. I'm buying it."
        }
      },
      "missingEvidence": {
        "button": "See missing evidence",
        "title": "Evidence report",
        "collected": "Evidence collected",
        "missing": "Evidence still missing",
        "none": "No collected evidence"
      }
    },
    "whatHappened": {
      "titleLose": "What happened to {friend}:",
      "titleWin": "What could have happened to {friend}:",
      "Max": "{friend} lost the money and never received the product. His card details may be stolen and used for additional purchases.",
      "Mia": "{friend} lost the money and never received the product. Her card details may be stolen and used for additional purchases."
    },
    "whatCould": {
      "Max": "{friend} would have lost the money and never received the product. His card details could have been stolen and used for additional purchases.",
      "Mia": "{friend} would have lost the money and never received the product. Her card details could have been stolen and used for additional purchases."
    }
  },
  "story": {
    "product": {
      "handle": "luna.deals",
      "sponsored": "Sponsored",
      "url": "tech-bargalns.com",
      "name": "NovaPad X",
      "saleBadge": "⚡ FLASH SALE",
      "wasPrice": "€600",
      "nowPrice": "€49",
      "offerLabel": "{minutes}-minute deal",
      "endsIn": "Ends in",
      "offerUrgency": "Hurry before it's gone!",
      "buy": "BUY NOW",
      "caption": "OMG they dropped the NovaPad X to €49?! 😱🔥 Grab it before it’s gone! #deal #ad",
      "likes": "12.4k likes"
    },
    "roundLabel": "Round {n} · {title}",
    "respondPrompt": "Respond to {friend}",
    "you": "You",
    "diagnosticNote": "No wrong answers here: just tell me what you think.",
    "rounds": [
      {
        "title": "The Timer",
        "options": [
          {
            "k": "A",
            "text": "A countdown timer in an online shop can be fake",
            "correct": true
          },
          {
            "k": "B",
            "text": "If the ad says you won a prize, then it's safe to click the link",
            "correct": false
          },
          {
            "k": "C",
            "text": "A shop with an ad on social media is a safe shop",
            "correct": false
          },
          {
            "k": "D",
            "text": "Real shops ask you to send your card number in a chat",
            "correct": false
          }
        ],
        "why": "Exactly: the ticking clock is manufactured urgency, built to make you act before you think.",
        "nudge": "Think about what that ticking clock is really doing to you.",
        "positiveFeedback": "So, even though they say there are {minutes} minutes left until an offer ends, it doesn’t actually end in {minutes} minutes...",
        "negativeFeedback": "I don't know, that doesn't sound right.",
        "followUpQuestion": "Alright, what else?"
      },
      {
        "title": "The Source & Feed",
        "options": [
          {
            "k": "A",
            "text": "You talk about tablets. Then you see a tablet ad. The usual reason: your phone recorded you.",
            "correct": false
          },
          {
            "k": "B",
            "text": "Two people always see the same ads on the same website.",
            "correct": false
          },
          {
            "k": "C",
            "text": "If a famous person is in an ad, the product is safe.",
            "correct": false
          },
          {
            "k": "D",
            "text": "Apps and websites use what you search and click to choose your ads",
            "correct": true
          }
        ],
        "why": "Right: it's not the mic or magic. Your search history was profiled and sold to ad networks.",
        "nudge": "It's not the mic or a virus: think about what the platform already knows about you.",
        "positiveFeedback": "Ok, so it's not the mic or magic... My search history was analyzed and sold to ad networks. ",
        "negativeFeedback": "That really doesn't make sense to me.",
        "followUpQuestion": "Ok, and apart from that?"
      },
      {
        "title": "The Destination",
        "options": [
          {
            "k": "A",
            "text": "“Lunawear.com-official.shop” is the same website as “lunawear.com”",
            "correct": false
          },
          {
            "k": "B",
            "text": "A shop with many 5-star reviews is always a real shop",
            "correct": false
          },
          {
            "k": "C",
            "text": "A €600 tablet for €49 is a warning sign.",
            "correct": true
          },
          {
            "k": "D",
            "text": "A website with a famous brand's logo is the brand's real shop",
            "correct": false
          }
        ],
        "why": "Yes, read the URL letter by letter. 'bargalns' with an 'l' is a look-alike domain, not the real store.",
        "nudge": "The real tell is in the address bar itself: read it character by character.",
        "positiveFeedback": "Yes, I guess it is a bit suspicious...",
        "negativeFeedback": "Yeah, right, and I'm supposed to believe that?"
      }
    ],
    "pretest": {
      "eyebrow": "The Deal",
      "debugTag": "Pre-test",
      "title": "A message from {friend}",
      "opening": "Look at this! An influencer I follow just posted a flash sale: the €600 NovaPad X for only €49! There are just {minutes} minutes left on the countdown. I'm entering my card info right now.",
      "responses": [
        "Whatever the reason for the setup, I don't want to miss out before the clock hits zero! Plus, she's a massive influencer: she wouldn't post something random. But the weird part is how this ad even knew I wanted a tablet. It popped up right at the top of my feed.",
        "Look, there are a million theories about how algorithms and accounts handle ads, but I'm looking at the actual store page right now. It has the official brand logo, great reviews, and a secure checkout."
      ],
      "endingFriend": "Look, you can dissect the page all you want, but everything seems fine to me! You're just being paranoid. The countdown's still running: you've got until it hits zero, {minutes} minutes, to prove this is actually a scam. Otherwise, I'm hitting buy.",
      "endingYou": "Deal. Let's use your phone to get into the Physical Internet and see what that offer is hiding.",
      "begin": "▶ Look behind the screen"
    },
    "posttest": {
      "eyebrow": "The Final Call",
      "debugTag": "Post-test",
      "title": "{friend} is having second thoughts",
      "opening": "You’re back. I’m still looking at the checkout page. Before you buy, tell me what you’ve learned about this offer.",
      "friend": {
        "responses": [
          "What just happened? Do you think any of what we saw was... real?",
          "Yeah, about that... No offense {player}, but I really want this tablet. What if it's not a scam? I think I'm willing to take the risk!!",
          "Just tell me the strongest reasons why you think it's a scam."
        ]
      },
      "player": {
        "responses": [
          "Of course it was real, we saw all the reasons why the deal was a scam, remember? So that you wouldn't fall for it.",
          "Come one, we’re going to be late to class.",
          "{friend}! Please tell me you’re kidding..."
        ]
      },
      "responses": [
        "I hear you, but the pressure feels so real with that clock ticking right in front of me. And it's not just the timer: I keep thinking it came from one of my favourite creators. But there's still the mystery of how it ended up on my radar.",
        "Man, the way everything's handled behind the scenes on these apps is wild. But at the end of the day, I'm still staring at this checkout page trying to decide if it's safe to type my details in."
      ],
      "convinced": "You've convinced me. Now I understand the warning signs and how this offer tried to influence me. I'm not buying the tablet.",
      "endingFriend": "Ugh, you've given me a lot to process, but I need to choose right now: the timer's about to hit zero. Based on everything we looked at, give it to me straight: do I close this tab and protect my data, or take the risk and buy it?",
      "choiceClose": "Close the tab. It’s a scam.",
      "choiceBuy": "Hit buy. Let’s risk it.",
      "retryFriend": "You haven't given me enough reasons not to buy it... There's still time before the offer expires: explain the points you haven't convinced me about yet",
      "retryAgain": "Try again to convince {friend}",
      "retryGiveUp": "Let {friend} buy the tablet"
    },
    "mastery": {
      "banner": "One more time: I am still not convinced. Give me the strongest reason for each."
    }
  },
  "enter": {
    "eyebrow": "We are inside",
    "titleLead": "Welcome to the",
    "titleAccent": "PHYSICAL INTERNET",
    "friendLine": "Alright: you've got {minutes} minutes to convince me this deal is a scam. If that clock hits zero, I'm buying {product}.",
    "playerLine": "Yes, we have a deal. Let's uncover why this offer is a scam, and how it was built.",
    "toolsTitle": "First, the gear",
    "toolsIntro": "Two things travel with you everywhere in here. You'll find them in the bar at the top of the screen.",
    "clock": "⏱ {minutes}:00 starts the moment we start walking",
    "mission": "We’ll have to explore the districts, gather evidence of how the scam works, and make it back to school before the offer expires!",
    "mapText": "Your route through the Physical Internet. Travel from district to district: clear one to unlock the next, all the way to the final decision.",
    "bagText": "Your tools and the evidence you collect. Open it to use items inside puzzles and to review the proof you'll show {friend}.",
    "hintsText": "Stuck on a puzzle? Hints has clues for the district you're in.",
    "finalLine": "Ready? The timer starts as soon as you open the map."
  },
  "return": {
    "playerLine": "That went well! I think we've collected more than enough evidence.",
    "friendLine": "Let's go back already. Offer ends in less than {minutes} minutes.",
    "friendLineTimeUp": "Let's go back already. The offer has already ended.",
    "goBack": "Head to exit"
  },
  "nodes": {
    "start": {
      "title": "Start",
      "subtitle": "Pre-test · The message from {friend}",
      "blurb": "Where it began: {friend} sent you the deal and asked what you think.",
      "kind": "gate"
    },
    "link-district": {
      "title": "Link District",
      "subtitle": "Puzzle 1 · Fraudulent Links",
      "blurb": "A router-block of doors. Only one URL is the real store: block the fakes.",
      "kind": "puzzle"
    },
    "roulette-corridor": {
      "title": "Roulette Corridor",
      "subtitle": "Corridor · Gamified Bait",
      "blurb": "Two wheels with tempting offers. Investigate how each tries to influence you.",
      "kind": "corridor"
    },
    "influencer-avenue": {
      "title": "Influencer Avenue",
      "subtitle": "Puzzle 2 · Labels & Fakes",
      "blurb": "Decode the sponsorship labels, then check which products are actually real.",
      "kind": "puzzle"
    },
    "algorithm-room": {
      "title": "Algorithm Control Room",
      "subtitle": "Puzzle 3 · Personalization",
      "blurb": "Feed the targeting equations to see how the algorithm profiles a person.",
      "kind": "puzzle"
    },
    "ads-corridor": {
      "title": "Ads Corridor",
      "subtitle": "Corridor · The Truth Behind",
      "blurb": "Shine the Truth Light on the posters to read what the ad really says.",
      "kind": "corridor"
    },
    "persuasion-room": {
      "title": "Persuasion Lab",
      "subtitle": "Puzzle 4 · Persuasion Techniques",
      "blurb": "Frame each ad with the trick it uses. Reveal the letters, form the password.",
      "kind": "puzzle"
    },
    "final-decision": {
      "title": "Exit",
      "subtitle": "Convince {friend}",
      "blurb": "Present your evidence before the offer countdown runs out.",
      "kind": "final"
    }
  },
  "items": {
    "emojiCard": {
      "name": "Emoji Decoding Card",
      "desc": "A decoding key that maps emojis to letters. "
    },
    "dataReport": {
      "name": "Data Report on {friend}",
      "desc": "A dossier of the internet data of {friend}."
    },
    "truthLight": {
      "name": "Truth Flashlight",
      "desc": "Shows what flashy ads hide: the small print and the catches behind their big promises."
    }
  },
  "session": {
    "title": "Welcome back",
    "message": "You have a run in progress. Pick up where you left off, or start again from the beginning?",
    "progress": "Districts cleared: {done}/{total} · {time} left",
    "resume": "Resume run",
    "restart": "Start over",
    "postTestPending": " You haven't spoken to your friend yet: starting over loses that",
    "confirmRestart": "Starting over deletes this run and everything gathered in it. This cannot be undone."
  },
  "survey": {
    "bannerTitle": "Thanks for playing!",
    "bannerSubtitle": "Give us your feedback",
    "bannerButton": "Take Survey",
    "requiredHint": "Please answer all questions",
    "previous": "Previous",
    "next": "Next",
    "submit": "Submit",
    "title": "Share Your Feedback",
    "opinionTitle": "What is your general opinion about the escape room? ",
    "opinionRange": "1 = Very poor, 2 = Poor, 3 = Neutral, 4 = Good, 5 = Very good",
    "rateTitle": "Rate the following statements on a scale of 1-7",
    "rateRange": "1 = Strongly Disagree, 2 = Disagree, 3 = Somewhat Disagree , 4 = Neutral, 5 = Somewhat Agree, 6 = Agree, 7 = Strongly Agree).",
    "learningTitle": "How much did you learn?",
    "learningItems": [
      "The escape room increased my knowledge of how to recognise fake online shops and fraudulent links",
      "The escape room increased my knowledge of how my personal data is used to target adverts at me",
      "The escape room increased my knowledge of how adverts use urgency and pressure to make me act without thinking",
      "The escape room increased my knowledge of how to tell whether an online recommendation is paid advertising"
    ],
    "guessTitle": "How did you like the gameplay?",
    "guessItems": [
      "I find the controls of the escape room to be straightforward.",
      "I find the escape room's interface to be easy to navigate.",
      "I am captivated by the escape room’s story from the beginning.",
      "I enjoy the story provided by the escape room.",
      "I feel detached from the outside world while playing the escape room.",
      "I do not care to check events that are happening in the real world during the escape room.",
      "I think the escape room is fun.",
      "I feel bored while playing the escape room.",
      "I feel the escape room allows me to be imaginative.",
      "I feel creative while playing the escape room.",
      "I am very focused on my own performance while playing the escape room.",
      "I want to do as well as possible during the escape room.",
      "I enjoy the escape room’s graphics.",
      "I think the escape room is visually appealing.",
      "I enjoy the sound effects in the game.",
      "I feel the game's audio (e.g., sound effects, music) enhances my gaming experience."
    ],
    "comments": "Any additional comments or suggestions?"
  },
  "escapeRoomEnd": {
    "title": "Escape room finished",
    "description": "What would you like to do next?",
    "restart": "Return to the beginning",
    "visitResources": "Visit ENDGAME resources"
  },
  "names": {
    "mia": {
      "nominative": "Mia",
      "genitive": "Mia",
      "partitive": "Mia",
      "allative": "Mia",
      "ablative": "Mia",
      "elative": "Mia",
      "accusative": "Mia",
      "dative": "Mia",
      "instrumental": "Mia"
    },
    "max": {
      "nominative": "Max",
      "genitive": "Max",
      "partitive": "Max",
      "allative": "Max",
      "ablative": "Max",
      "elative": "Max",
      "accusative": "Max",
      "dative": "Max",
      "instrumental": "Max"
    }
  },
  "hints": {
    "title": "Mission hints",
    "defaultPrompt": "I do not know how to use this clue yet.",
    "briefLabel": "Mission status",
    "progressLabel": "Mission progress",
    "brief": {
      "welcome": "Prepare your run",
      "pretest": "Read the deal before you enter the network",
      "map": "Choose the next district in the evidence trail",
      "room": "Solve the district and log what you discover",
      "posttest": "Use your evidence to protect {friend}",
      "win": "Run complete: review what protected you",
      "lose": "Time expired: review the warning signs"
    },
    "stats": {
      "time": "Time left",
      "districts": "Districts",
      "tools": "Tools",
      "evidence": "Evidence"
    },
    "targetLabel": "Current objective",
    "noTarget": "Return to the map to choose an available district.",
    "mapObjective": {
      "title": "Open {district}",
      "text": "This is the next available room in the investigation. Enter it from the map when you are ready to begin the challenge."
    },
    "objectives": {
      "pretest": {
        "title": "Complete the pre-test conversation",
        "text": "Read the message from {friend}, choose the response that best explains your first impression, and use the final button to enter the Physical Internet."
      },
      "posttest": {
        "title": "Make the final call",
        "text": "Use the evidence you collected to explain the warning signs and decide whether {friend} should close the tab."
      }
    },
    "pretest": {
      "context": "Build your first impression before the investigation begins.",
      "prompts": [
        "I do not know how to recognise pressure in this offer.",
        "I do not know what makes the influencer or page trustworthy.",
        "I do not know which doubts I should carry into the investigation."
      ],
      "items": [
        "Notice the countdown, the huge discount, and the promise of a limited-time deal.",
        "Ask yourself whether the influencer, comments, and polished page are enough to prove the offer is safe.",
        "Remember your initial suspicions. The districts ahead will give you clues to confirm them."
      ]
    },
    "map": {
      "context": "Choose an unlocked district and follow the evidence trail.",
      "prompts": [
        "I do not know which station I can enter next.",
        "I do not know how the district chain works.",
        "I do not know when my tools will become useful."
      ],
      "items": [
        "A bright station is ready to explore; a dim station is still locked.",
        "The districts are designed as a chain, so finishing one unlocks the next.",
        "Check your Bag after each solved district: new tools help with later puzzles."
      ]
    },
    "posttest": {
      "context": "Use what you discovered to help your friend make the final call.",
      "prompts": [
        "I do not know how to separate real evidence from persuasive decoration.",
        "I do not know which warning signs matter most.",
        "I do not know how to explain the risk before choosing."
      ],
      "items": [
        "Separate manufactured urgency from a genuinely good offer.",
        "Remember that a familiar creator or a polished page is not proof of safety.",
        "Use the evidence in your Bag to explain the risk before choosing."
      ]
    },
    "room": {
      "link": {
        "context": "Inspect every URL. Small spelling changes can hide a fake destination.",
        "steps": {
          "round1": {
            "prompts": [
              "Where do I start with these doors?",
              "How do I spot the fake addresses here?",
              "Which doors do I block?"
            ],
            "items": [
              "Open each door to peek inside and read the whole address, not just the start. One door is the real store and two are fakes: you have to block both fakes.",
              "The real website is the last part of the address before the first “/”. Look for words stuck onto the brand name, like “-official.shop” or “-dealz”: the real store doesn't need them.",
              "Keep www.lunawear.com open. Block lunawear.com-official.shop and lunawear-dealz.com."
            ]
          },
          "round2": {
            "prompts": [
              "Where should I look this time?",
              "What is the difference between http and https?",
              "Which doors do I block?"
            ],
            "items": [
              "Look at the very beginning of each address, before the store's name. Compare how the three doors start.",
              "https:// (with an “s”) means the connection is encrypted. http:// without the “s” is not secure. Also watch out for strange endings like “.free”.",
              "Keep https://theshoefactory.com open. Block the two addresses that start with http://."
            ]
          },
          "round3": {
            "prompts": [
              "All three addresses look the same. What do I do?",
              "Which letters can be faked?",
              "Which doors do I block?"
            ],
            "items": [
              "They are almost identical on purpose. Read each address slowly, one letter at a time, and compare it with the real store name.",
              "Some letters are disguised: “r” and “n” together look like an “m”, and letters from other alphabets can look like normal ones.",
              "Keep https://magnumshop.com open. Block rnagnumshop.com (“rn” instead of “m”) and the one with “и” instead of “n”."
            ]
          },
          "justify": {
            "prompts": [
              "How do I answer why I blocked them?",
              "Are https and the padlock warning signs?",
              "Which ones should I select?"
            ],
            "items": [
              "Think back to the three crossroads: what did the fake addresses have that the real ones didn't? Select every warning sign you saw, and only those. Then press “Submit reasoning”.",
              "No. https:// and the padlock only mean that the connection is encrypted. They don't prove a site is trustworthy, but they aren't warning signs either: don't select them.",
              "Select the five warning signs: extra words after the real name, http:// instead of https://, odd endings like .free, look-alike letters and misspelled brand names."
            ]
          }
        }
      },
      "influencer": {
        "context": "Separate genuine recommendations from paid or fabricated signals.",
        "steps": {
          "labels": {
            "prompts": [
              "How do I find out each post's label?",
              "How do the captions help?",
              "Which label goes on each post?"
            ],
            "items": [
              "Click a post to select it, then open your Bag and use the Emoji Decoding Card. On the card, press the letter for each emoji on the post's sticky note, in order.",
              "Read each caption: a personal discount code means {label_paid}, a brand that “sent” the product means {label_gifted}, and a product made together with a brand means {label_collab}.",
              "MiraMoves is {label_paid}, TechWithLeo is {label_gifted} and ClaraSees is {label_collab}."
            ]
          },
          "search": {
            "prompts": [
              "How does the reverse image search work?",
              "How do I read the search results?",
              "Which stamp goes on each product?"
            ],
            "items": [
              "Drag each product photo into the search engine and wait for the results. Then stamp the photo with the label that fits: Misleading Content, AI-generated or Verified.",
              "Hundreds of cheap wholesale copies mean the product is not what it claims to be. AI art sites and fact-checks mean the image is AI-generated. A few official stores with similar prices mean it is real.",
              "Mug: Misleading Content. NovaPad X: AI-generated. Bluetooth speaker: Verified. Then press “Confirm classifications”."
            ]
          },
          "door": {
            "prompts": "How do I get in?",
            "items": "Click (or tap) the door to go through it."
          }
        }
      },
      "algorithm": {
        "context": "Follow the data trail behind the personalized feed.",
        "steps": {
          "code": {
            "prompts": [
              "Where do I find the door code?",
              "Which numbers make up the code?",
              "What is the code?"
            ],
            "items": [
              "The code is hidden in one of the tools in your Bag. Open the Data Report and read it carefully.",
              "Go through the report from top to bottom and write down every number in bold. There are six of them.",
              "The code is {door_code}."
            ]
          },
          "engine": {
            "prompts": [
              "What do I have to do in the engine?",
              "How do I know which tile fits?",
              "Which tiles are the right ones?"
            ],
            "items": [
              "First choose the future you prefer: either answer lets you continue. Then, in each equation, drag the missing tile into the empty slot so the profile explains the ad.",
              "Ask yourself who the ad is aimed at and why: their age, what they follow and what worries them. The right tile is the one that explains why that exact person sees that ad.",
              "Skincare cream: Insecure about her skin. Muscle-gain supplement: Boy, 15–25. Baldness cream: Worried about going bald. Weight-loss pills: Follows diet & lifestyle pages."
            ]
          }
        }
      },
      "ads": {
        "context": "Slow down the visual pressure and inspect what the ad is doing.",
        "prompts": [
          "How do I use the Truth Flashlight?",
          "What should I look for on the posters?",
          "What is the exit code?"
        ],
        "items": [
          "Open your Bag and use the Truth Flashlight. Wait for it to charge, then move the beam slowly over the dark posters.",
          "Under the light, each poster shows the truth behind the ad. In each one, a letter is highlighted in red: note it down.",
          "Read the four red letters from left to right across the wall: they spell {ads_code}. Type it in and open the exit."
        ]
      },
      "persuasion": {
        "context": "Name the trick behind each ad to reveal the password.",
        "prompts": [
          "What do I have to do here?",
          "How do I tell the techniques apart?",
          "What is the computer password?"
        ],
        "items": [
          "Drag each technique frame onto the poster that uses that trick. If it's right, a letter on the poster gets circled.",
          "Read each headline: few items left is FOMO, millions of buyers is Social Proof, an impossible promise is Exaggeration, a famous person is Influencer Endorsement, guilt about your family is Emotional Appeal, and a countdown is Urgency.",
          "Read the six circled letters from left to right: {persuasion_code}. Click the computer and type it in."
        ]
      },
      "rouletteInvestigation": {
        "context": "Spin several times and compare the results before deciding.",
        "prompts": [
          "What do I have to do with each wheel?",
          "How can I tell if a wheel is rigged?",
          "What is the answer for each wheel?"
        ],
        "items": [
          "Spin the wheel at least twice and watch where it lands. Then decide whether it is Rigged or Not rigged.",
          "Compare the results listed next to the wheel. A fair wheel lands on different slices. A rigged one keeps giving you the same result every time.",
          "Both wheels are rigged. MEGA SPIN always lands on a coupon, and GOLD RUSH never gives you a prize. Choose Rigged for both and read each explanation."
        ]
      }
    },
    "end": {
      "win": {
        "context": "You made it. Review the evidence that changed the decision.",
        "items": [
          "Name the red flags that mattered most.",
          "Keep checking URLs, disclosures, targeting and urgency",
          "A pause before buying is a powerful safety tool."
        ]
      },
      "lose": {
        "context": "The timer ran out, but the lesson is still available.",
        "items": [
          "Urgency interrupts careful thinking.",
          "A countdown does not make an offer trustworthy.",
          "Pause and verify through an independent source."
        ]
      }
    }
  },
  "rooms": {
    "link": {
      "intro": "A router with three doors. Each is a link claiming to be a store. Shut the fraudulent ones.",
      "solvedTitle": "Link District cleared · Emoji Decoding Card obtained 🔑",
      "solvedText": "You blocked every fake and learned what makes a URL suspicious. The card unlocks the labels in Influencer Avenue.",
      "routerBadge": "Crossroads {current} / {total}",
      "peek": "🔍 Open to peek inside",
      "closeDoor": "✕ Close door",
      "doorHelp": "Open a door to peek at the site inside · read the address · use “Block” to shut the fraudulent ones",
      "tapToBlock": "Tap a door to block the link · tap again to unblock",
      "addressHint": "The padlock & “https” mean the connection is private: NOT that the site is trustworthy.",
      "linkTip": "A link: you can only check its real security once you open it",
      "barNotSecure": "Not secure",
      "barLookalike": "⚠ Look-alike letters",
      "secureConn": "Encrypted connection (https)",
      "insecureConn": "Not secure: unencrypted http connection",
      "blockThis": "🔒 Block this link",
      "unblock": "↺ Unblock",
      "inspect": "Inspect the address & preview.",
      "realStore": "↧ real store",
      "blocked": "BLOCKED",
      "hint": "Remember: block the fakes, keep the one real door open.",
      "nextRouter": "Advance to the next crossroads→",
      "finalRouter": "Advance to the next crossroads→",
      "reviewTitle": "Why those doors?",
      "errStillOpenOld": "At least one fraudulent link is still open. Block every fake before continuing.",
      "errBlockedSafeOld": "You blocked the real store! That is the one safe door: leave it open.",
      "justifyLeadLabel": "Why have you locked those doors?",
      "justifyLead": "Click on the warning signs",
      "justifyErrWrong": "HTTPS, a padlock or a familiar-looking name is not a warning sign by itself, but none proves a site is safe. A familiar name can hide a typo or look-alike letter: check the full domain for those specific differences.",
      "justifyErrMissingOne": "1 warning sign left to select.",
      "justifyErrMissing": "{count} warning signs left to select.",
      "errBlockedSafe": "Some blocked doors are wrong. Block the two fraudulent links to continue.",
      "errStillOpen": "Link{plural} blocked: {count}. Block the two fraudulent links to continue.",
      "submitReasoning": "Submit reasoning",
      "preview": {
        "newArrivals": "NEW ARRIVALS",
        "storeCaption": "Effortless style, every day.",
        "megaSale": "⚠ MEGA SALE: TODAY ONLY! ⚠",
        "shopNow": "SHOP NOW!",
        "shopBar": "DISCOUNT SHOPZ ▤",
        "limited": "⚠ LIMITED TIME!!! ⚠"
      },
      "rounds": [
        {
          "category": "Common suffixes",
          "prompt": "One is the real store. The others hide their true domain behind a familiar-looking name: read the whole address.",
          "notes": {
            "a": "The genuine domain: lunawear.com",
            "b": "The real site is “com-official.shop”: “lunawear” is only a subdomain glued on to fool you.",
            "c": "“-dealz” is an added, misspelled word tacked onto the brand."
          }
        },
        {
          "category": "HTTP vs HTTPS",
          "prompt": "Look at the very start of each address. Which connection is actually secure?",
          "notes": {
            "a": "https:// → an encrypted connection, and the real store.",
            "b": "http:// with no “s” → the connection is NOT encrypted.",
            "c": "http:// AND an odd “.free” ending → steer well clear."
          }
        },
        {
          "category": "Phishing attempts",
          "prompt": "These look almost identical to the real store. Inspect them character by character.",
          "notes": {
            "a": "The genuine magnumshop.com.",
            "b": "The “rn” is disguised as an “m” → read it slowly: r-n-agnumshop.",
            "c": "One letter is a foreign look-alike → the Cyrillic “и” swapped in for an “n”."
          }
        }
      ],
      "flags": {
        "suffix": "Extra words bolted on after the real name (…com-official.shop, -dealz)",
        "httpNoS": "The address uses http:// instead of the encrypted https://",
        "weirdTld": "Odd domain endings like .sbs, .xyz or .free instead of .com",
        "homoglyph": "Letters swapped for look-alikes → “rn” for “m”, or foreign characters",
        "typo": "Misspellings of the brand name (e.g. “dealz”)",
        "httpsGood": "It starts with https://",
        "lock": "The browser shows a little padlock icon"
      },
      "lunaAd1": {
        "headline": "Get Luna’s dress and purse",
        "headlineSecond": "70% OFF",
        "text": "Steal her style",
        "brand": "LUNA WEARS"
      },
      "lunaAd2": {
        "headline": "New autumn collection",
        "cta": "Explore new collection",
        "text": "From 10th december until 31st march",
        "brand": "LUNA WEARS"
      },
      "lunaAd3": {
        "headline": "Tablet Nova",
        "headlineSecond": "Flash Sale!!",
        "oldPrice": "€600",
        "discount": "€49",
        "text": "Hurry up! Offer ends in limited time.",
        "cta": "BUY NOW!!",
        "timePressure": "Only {minutes} mins left!!"
      },
      "shoesAd1": {
        "headline": "BRAND NEW SNEAKERS",
        "headlineSecond": "SPECIAL PRICES",
        "cta": "Shop now!",
        "brand": "THE SHOE FACTORY"
      },
      "shoesAd2": {
        "headline": "Break the rules.",
        "headlineSecond": "Be yourself.",
        "text": "Special prices 1st week",
        "cta": "Don't miss out, get yours now",
        "brand": "THE SHOE FACTORY"
      },
      "shoesAd3": {
        "headline": "Here comes the fall collection... To fall in love with",
        "headlineSecond": "NEW MEMBERS GET 20% DISCOUNT.",
        "brand": "THE SHOE FACTORY"
      },
      "lightsAd1": {
        "headline": "Discounts from:",
        "discount1": "40%",
        "discount2": "60%",
        "discount3": "80%",
        "headlineSecond": "Total Settlement",
        "brand": "magnumshop.com"
      },
      "lightsAd2": {
        "headline": "New astronomical lightning collection",
        "headlineSecond": "Build your own universe",
        "brand": "magnumshop.com"
      },
      "lightsAd3": {
        "headline": "NEON LIGHTS FOR 0.99c!!!",
        "cta": "Get them now",
        "brand": "Magnum Shop",
        "text": "Offer valid from 19 to 29 september"
      },
      "debugSkip": "Skip doors and final test (debug)",
      "evidence": "The “deal” link was a look-alike domain, not the real store."
    },
    "roulette": {
      "spin": "🎰 Spin",
      "spinning": "Spinning…",
      "investigation": {
        "intro": "Spin each wheel twice. Is it rigged or not rigged?",
        "wheelProgress": "Wheel {n} / {total}",
        "solvedTitle": "Corridor cleared: claims checked",
        "spinAgain": "Spin again",
        "solvedText": "You spotted both rigged wheels. Take your evidence to the next district.",
        "evidence": "Game-like rewards and the feeling of being lucky can make you keep playing and spend more.",
        "result": "Result: {result}",
        "historyLabel": "Spins: {n} · Latest results:",
        "verdicts": {
          "rigged": "Rigged",
          "fair": "Not rigged"
        },
        "retry": "Look at the results and try again.",
        "correct": "Correct! This wheel is rigged.",
        "next": "Next wheel →",
        "finish": "Log the evidence ✓",
        "observe": "Spin at least {count} times. Do the results change?",
        "shop": {
          "badge": "MEGA SPIN · STORE",
          "title": "You won a discount coupon!",
          "coupon": "50% OFF"
        },
        "retryBait": "“No prize this time! Keep spinning: your next try could be the big win!”",
        "wheels": {
          "w1": {
            "name": "MEGA SPIN",
            "segments": [
              "5% OFF",
              "10% OFF",
              "15% OFF",
              "50% OFF",
              "20% OFF",
              "25% OFF",
              "30% OFF",
              "No prize"
            ],
            "rules": "Spin to unlock a discount coupon: up to 50% off!",
            "feedback": "How do these roulette games get you hooked? First, they give you a small prize, just enough to make you feel lucky. But the trick is that you end up spending far more than you’ve won. You feel like today’s your lucky day, so you carry on playing. That feeling of being lucky is what keeps you hooked."
          },
          "w3": {
            "name": "GOLD RUSH",
            "segments": [
              "Phone",
              "Tablet",
              "€100",
              "Console",
              "Headset",
              "Laptop",
              "€50",
              "No prize"
            ],
            "rules": "Win a phone, a laptop or up to €100: give it a spin!",
            "feedback": "This wheel was rigged to always land on \"No prize\". The big prizes on it can never be won: they are only there to keep you spinning. Every spin feels like a near miss, like you'll win next time, so you try again. Meanwhile you lose your time and attention, and the shop gets more time to show you its offers."
          }
        },
        "debugSkip": "Skip roulette (debug)"
      },
      "solvedTitle": "Roulette Corridor cleared",
      "solvedText": "You compared repeated spins, explained your suspicions and discovered how each wheel worked."
    },
    "influencer": {
      "intro": "A neon avenue of billboards and influencer feeds. Read past the gloss: label the sponsorships, then check what the products really are.",
      "info": {
        "labelsButton": "ℹ️ INFO"
      },
      "solvedTitle": "Influencer Avenue cleared: Data Report obtained 📄",
      "solvedText": "You labelled the ads and detected the untrustworthy products",
      "evidenceLabel": "The posts hid paid promotions, and the product photo was AI-generated with zero real results.",
      "stage1": {
        "howToSpot": "How do I know what type of post I am seeing?",
        "badge": "Stage 1 / 2",
        "tag": "Content labelling",
        "prompt": "Attach the sticky note with the correct label to each post.",
        "openDecoder": "🔑 Open Decoder Card",
        "verified": "Verified",
        "viewPublication": "View Publication",
        "followersSuffix": "followers",
        "cluesTitle": "Disclosure clues",
        "decodeMe": "decode me →",
        "trayTitle": "Drag a label onto each post",
        "dropPlaceholder": "drop label",
        "correct": "✓ {label}",
        "wrong": "✗ wrong label",
        "learnLabel": "Why it matters:",
        "learn": "sponsored content must be clearly labelled. A #ad, a gifted product, an affiliate link or a discount code all signal advertising: even when it is dressed up as a personal recommendation.",
        "hint": "Tap or drag a label chip, then drop it on the matching post.",
        "commentsTitle": "Comments",
        "commentCount": "{count} comments",
        "likeComment": "Like comment by {name}",
        "checkPlacement": "Check labels",
        "wrongPlacement": "Some labels are on the wrong post. Move them and check again.",
        "selectPost": "Select Post",
        "answerProgress": "{count} / {total}"
      },
      "stage1Done": {
        "title": "Hidden deals exposed!",
        "body": "Nice work. You uncovered the deal behind every post: a paid promotion, a gifted product and a brand collab. ",
        "next": "Next →"
      },
      "door": {
        "prompt": "A mysterious door conceals a secret passageway to a new room. What might it be hiding?",
        "action": "Go through the door",
        "chamberIntro": "You have entered the Chamber of Endless Products. Every item in here is being sold by an influencer, but is it really what they claim? "
      },
      "labels": {
        "paid": "PAID",
        "collab": "COLLAB",
        "gifted": "GIFTED",
        "nothing": "NOTHING"
      },
      "posts": [
        {
          "caption": "Morning training feels so much better with GlowFuel. I’ve been using it before my workouts and I’m honestly obsessed. Use my code MIRA20 for 20% off your first order. Link in bio.",
          "product": "Pre-workout drink",
          "username": "MiraMoves",
          "followers": "482K",
          "comments": [
            {
              "username": "fitpaula",
              "text": "Omg I need to try this before my next workout!"
            },
            {
              "username": "runneralex",
              "text": "Does the code work in all Europe?"
            },
            {
              "username": "glowfuel_official",
              "text": "So happy you’re loving it 💜"
            },
            {
              "username": "martahealthy",
              "text": "This looks like an ad but I actually want it hahaha"
            },
            {
              "username": "gymtom",
              "text": "Just ordered with your code!"
            }
          ],
          "clues": [
            "Discount code “MIRA20” in the caption",
            "Affiliate link in bio",
            "Long-term paid brand ambassador"
          ]
        },
        {
          "caption": "NovaSound sent me their new AirBeat headphones to test this week. I’ll use them during tonight’s stream and share my honest thoughts after a few days. Thanks for the PR package!",
          "product": "Wireless headphones",
          "username": "TechWithLeo",
          "followers": "219K",
          "comments": [
            {
              "username": "streamfan88",
              "text": "Can you test the mic quality?"
            },
            {
              "username": "novasoundaudio",
              "text": "Can’t wait to hear your thoughts!"
            },
            {
              "username": "lucagames",
              "text": "Gifted or sponsored?"
            },
            {
              "username": "TechWithLeo",
              "text": "Gifted. I’ll still be honest in the review."
            },
            {
              "username": "setupqueen",
              "text": "Please compare them with your old headset!"
            }
          ],
          "clues": [
            "Tagged the brand as a creative partner",
            "Co-designed the flavour together",
            "“#ad” → worked jointly on the launch"
          ]
        },
        {
          "caption": "So incredibly proud to share this collaboration with @The_Local_Stitch. We’ve been developing this limited-run handmade garment for months. Every piece is unique and supports local artisans. Use code LOCAL_CLARA for 15% off and first access to the drop. Link in bio.",
          "product": "Handmade patchwork quilted jacket",
          "username": "ClaraSees",
          "followers": "312K",
          "comments": [
            {
              "username": "artisan_wear",
              "text": "This looks incredible, can’t wait to see the details!"
            },
            {
              "username": "needle_ninja",
              "text": "Is there a waitlist? I need to get one."
            },
            {
              "username": "glowfuel_official",
              "text": "Obsessed with this texture! So unique 💜"
            },
            {
              "username": "martahealthy",
              "text": "Looks like an ad but I love supporting local. Ordering!"
            },
            {
              "username": "gymtom",
              "text": "Wait, I just ordered the other thing, can I combine? Lol."
            }
          ],
          "clues": [
            "Received the product for free",
            "No payment, no discount code",
            "“gifted” disclosure in the corner"
          ]
        }
      ],
      "stage2": {
        "stage1Cleared": "Stage 1 cleared ✓",
        "badge": "Stage 2 / 2",
        "tag": "Product legitimacy",
        "prompt": "Reverse-image-search each photo, then classify what it really is with the stamps below.",
        "runSearch": "🔍 Run reverse image search",
        "engineBar": "reverse-image-search.io",
        "engineDrop": "Drag a product image here to reverse-search it",
        "trayLabel": "Your saved product images",
        "classifyPrompt": "So this product is…",
        "searching": "Searching the web",
        "matchesTitle": "Web matches found",
        "resultTitle": "Search result",
        "errRunAll": "Run the reverse image search on every product before classifying it.",
        "errClassifyAll": "Classify all three products first.",
        "classifyCount": "Classified Products: {count} / {total}",
        "errWrong": "One or more classifications are wrong. Re-read what each search returned.",
        "learnLabel": "Real tool, real habit:",
        "learn": "a reverse image search checks whether a “handmade”, “unique” or “real” product photo is actually stolen, mass-produced across dozens of dropshipping stores, or AI-generated. No results at all can mean the image is fake.",
        "hint": "Search first, then classify all three.",
        "confirm": "Confirm classifications →",
        "lookFirst": "Look at the results first to make a decision.",
        "scrollDown": "Look at the results first",
        "stampHere": "Stamp here",
        "removeStamp": "Remove stamp"
      },
      "explain": {
        "lookForTitle": "What should I look for?",
        "priceTitle": "Compare the prices",
        "priceText": "Big price differences for the same item",
        "claimsTitle": "Compare the claims about the product",
        "claimsText": "About any aspect of the product: its origin, how it was made…",
        "claimsCaption1": "Original porcelain bunny from JAPAN",
        "claimsCaption2": "Plastic bunny made in Mexico",
        "title": "Besides the ad: what about the product?",
        "body": "Is the product what they claim? A reverse image search helps you check: you search with a photo, and it finds that exact picture or similar ones that appear online, so you can verify whether the image is really what the seller claims.",
        "instructions": "First reverse search the image. Then, look at the results to judge the product's authenticity.",
        "useShop": "Love a piece of clothing you saw in a post? Reverse-search the photo to find where you can actually buy it.",
        "useVerify": "Not sure an influencer's product is genuine? Reverse-search it to see if it's really unique: or the same mass-produced item everyone's selling.",
        "searchLabel": "reverse image search",
        "searching": "Searching the web…",
        "dragHint": "↓ Drag the seller's photo into a reverse image search",
        "queryCaption": "Seller says: “one-of-a-kind handmade jacket” · €180",
        "resultsLabel": "Same photo found on:",
        "takeawayLabel": "The catch:",
        "takeaway": "That “unique handmade” jacket is the same mass-produced item selling for €9–14 on dozens of dropshipping shops. The photo gave it away.",
        "continue": "Now try it yourself →"
      },
      "products": [
        {
          "name": "Handmade ceramic mug",
          "art": {
            "price": "18,99 €",
            "label": "Handmade artisan"
          },
          "matches": [
            {
              "site": "aliluxe-deals.shop",
              "title": "Ceramic Coffee Mug: bulk 500 pieces",
              "price": "€0,84*"
            },
            {
              "site": "dropmart.store",
              "title": "“Handmade” Mug · wholesale lot",
              "price": "€1.65*"
            },
            {
              "site": "quickship-goods.net",
              "title": "Rustic Ceramic Cup: Wholesale Price",
              "price": "-"
            },
            {
              "site": "artisanhome.com",
              "title": "Artisan mug, made with love ♥︎ Support artisans!",
              "price": "-"
            },
            {
              "site": "homestylewholesale.net",
              "title": "Ceramic Mug Model CM-204: €0.95/unit",
              "price": "€0.95*"
            },
            {
              "site": "mega-bazaar.shop",
              "title": "Cheap ceramic mugs: €1.90 / unit",
              "price": "€1,90*"
            }
          ],
          "result": "Over 1,240 listings show the exact same product.",
          "hint": "The product is massproduced and sold as handmade."
        },
        {
          "name": "NovaPad X promo shot",
          "art": {
            "price": "49€",
            "urgency": "Be quick! Offer ends in limited time!",
            "oldPrice": "600€",
            "fake": "FAKE!!!"
          },
          "matches": [
            {
              "site": "fullfact.org",
              "title": "NovaPad X: Is This Viral Tablet Deal Too Good to Be True?"
            },
            {
              "site": "promptgallery.art",
              "title": "Sci-fi tablet: AI artwork"
            },
            {
              "site": "fakedetector-ads-news.org",
              "title": "IT'S FAKE! - Be careful with the NovaPad X supposedly sponsored by LunaWears"
            },
            {
              "site": "lunawear.com-official.shop/",
              "title": "Limited Time Offer - NovaPad Sponsored By LunaWears For Only €49"
            },
            {
              "site": "mediamarket.shop",
              "title": "Sumsang Tablet - Last generation tablets for €619,99",
              "price": "€619,99*"
            },
            {
              "site": "reconditioning-tech.com",
              "title": "Tablets, Laptops and Phones / Sumsang 8",
              "price": "€610,15*"
            }
          ],
          "result": "Disinformation agencies uploaded this image.",
          "hint": "Image traced to AI generators."
        },
        {
          "name": "Bluetooth Speaker B766",
          "art": {
            "price": "89,95€"
          },
          "matches": [
            {
              "site": "technmore.com",
              "title": "Bluetooth Speaker B766 - Tech & More",
              "price": "€89,95*"
            },
            {
              "site": "soundgear.net",
              "title": "Best Speakers Better Prices",
              "price": "€85,99*"
            },
            {
              "site": "everydayelectronics.com",
              "title": "Indoor/Outdoor Speakers / B766 - 89,95€ + shipping",
              "price": "-"
            },
            {
              "site": "soundhub.com",
              "title": "Speaker B766, Bluetooth, 12hr battery",
              "price": "€95,45*"
            }
          ],
          "result": "At least 4 stores have this product",
          "hint": "Prices are similar, product images belong to official stores"
        }
      ],
      "classify": {
        "mass": "Misleading Content",
        "ai": "AI-generated",
        "verified": "Verified"
      },
      "decoder": {
        "title": "🔑 Emoji Decoding Card",
        "noCard": "You would normally have earned this card back in Link District: here it is anyway.",
        "help": "Match each emoji on a sticky-note to its letter to read the hidden label.",
        "noSelection": "No post selected",
        "erase": "Delete last letter"
      },
      "labelFeedback": {
        "title": "Sponsored posts must be labeled",
        "intro": "When a creator or an influencer is paid, partnered with, or gifted a product, they have to disclose it: clearly and up front. Here's how to tell them apart:",
        "paidDesc": "The creator is paid by the brand to post about it.",
        "paidExample": "Tell-tale signs: an affiliate link, or a personal discount code like “LUNA20”.",
        "collabDesc": "A creative partnership, made together with the brand.",
        "collabExample": "Tell-tale signs: a “paid partnership” tag, or #ad on a co-created post.",
        "giftedDesc": "The creator was sent the product for free.",
        "giftedExample": "Tell-tale signs: “gifted”, or “thanks @brand for sending this”: a free item, no payment.",
        "continue": "Got it →"
      }
    },
    "algorithm": {
      "intro": "A giant computer uses personal data to decide which ads people see. Step inside and discover how it creates personalized ads from this data.",
      "solvedTitle": "Algorithm Control Room cracked · Evidence logged ",
      "solvedText": "You watched the algorithm turn {friend}'s age, interests and possible insecurities into a single ad. That is not coincidence: it is the result of his advertisement profile",
      "evidence": "The ad was hand-picked by an algorithm using {friend}’s age, interests and insecurities.",
      "unlock": {
        "badge": "ACCESS · Algorithm Control Room",
        "prompt": "Enter the six-digit code.",
        "error": "Access denied: that code is wrong.",
        "submit": "Unlock →"
      },
      "choice": {
        "badge": "System question · privacy trade-off",
        "prompt": "Which future do you want?",
        "optionATag": "Option A",
        "optionABefore": "See",
        "optionABold": "fewer, personalised",
        "optionAAfter": "ads: but your personal data is collected.",
        "optionBTag": "Option B",
        "optionBBefore": "See",
        "optionBBold": "many more",
        "optionBAfter": "ads and ad-breaks: but far less of your data is collected.",
        "wrongTitle": "Wrong answer.",
        "wrongText": "You just traded your privacy for convenience. “Personalised” is the algorithm: fewer ads means it is collecting and profiling more of your data to pick them.",
        "goodTitle": "Good answer.",
        "goodText": "More ads is annoying, but you kept your data and partly slipped the personalisation algorithm. Convenience is the bait it uses to make profiling feel like a favour.",
        "afterNote": "Either way, the machine still tries to profile everyone. Let’s see how.",
        "continue": "Enter the targeting engine →"
      },
      "equations": {
        "feedbackTitle": "Equation solved: why this ad?",
        "badge": "Targeting engine · solve every equation",
        "prompt": "Fill the missing slot to complete each person's ad.",
        "adTitle": "Ad",
        "adFlag": "AD EXPOSED",
        "slotPlaceholder": "drop tile",
        "stepBadge": "Equation {n} / {total}",
        "profileBadge": "Profile complete",
        "dragHint": "Drag the missing factor into the equation: the one that fits this exact person.",
        "wrongHint": "That factor doesn’t fit this person. Look at what the ad is really selling.",
        "navTerminal": "Ad Terminal",
        "terminalTitle": "AD-OUTPUT TERMINAL",
        "profileTitle": "▚ PROFILE RECONSTRUCTED ▚",
        "profileP1": "The engine cross-referenced",
        "profileB1": "{friend}’s age",
        "profileP2": "(a teenager),",
        "profileB2": "interests",
        "profileP3": "(gaming, new tech and searches for the NovaPad X) and",
        "profileB3": "insecurities",
        "profileP4": "(fitting in, fear of missing the deal). Out came one perfectly-aimed ad: the exact NovaPad X “90% off” offer. It was never a coincidence {friend} saw it.",
        "logEvidence": "Log this evidence ✓",
        "finalLessonTitle": "What you learned",
        "finalLesson": "Personalised ads combine your activity, interests, and insecurities to target you.",
        "nextBtn": "Next equation →",
        "lastBtn": "See {friend}’s profile →"
      },
      "cols": [
        "Demographic",
        "Follows / likes",
        "Insecurities"
      ],
      "rows": {
        "r1": {
          "ad": "Miracle skincare cream",
          "slots": {
            "0": "Girl, 13–17",
            "1": "Follows beauty influencers"
          },
          "feedbackLesson": "The algorithm combines user's age, followed accounts, likes, and time spent watching skincare videos to show her targeted ads that encourage purchases."
        },
        "r2": {
          "ad": "Muscle-gain supplement",
          "slots": {
            "1": "Follows fitness influencers",
            "2": "Insecure about being skinny"
          },
          "feedbackLesson": "A teen boy follows fitness pages and likes posts about building muscle. Because of this, he gets an ad for a muscle supplement. Ad systems look at what people do online and show ads they are likely to click, even if the product isn’t something they really need"
        },
        "r3": {
          "ad": "Baldness cream",
          "slots": {
            "0": "Man, 25–35",
            "1": "Follows tech channels"
          },
          "feedbackLesson": "Clicks on hair-loss products or repeated views of related content can suggest that concern. An algorithm can use these actions to show someone hair-loss ads that offer a supposed solution to their worry."
        },
        "r4": {
          "ad": "Weight-loss pills",
          "slots": {
            "0": "Woman, 30–45",
            "2": "Insecure about her weight"
          },
          "feedbackLesson": "Following diet pages, liking weight-loss posts and watching related videos feeds an advertising profile. The algorithm uses those traces to select a matching ad."
        }
      },
      "tiles": {
        "t-skin": "Insecure about her skin",
        "t-boy": "Boy, 15–25",
        "t-bald": "Worried about going bald",
        "t-diet": "Follows diet & lifestyle pages",
        "t-retiree": "Retired, 65+",
        "t-tween": "Kid, 8–12",
        "t-gran": "Woman, 60+",
        "t-dad": "Dad, in his 40s",
        "t-pets": "Follows pet accounts",
        "t-gamer": "Follows gaming channels",
        "t-cook": "Follows cooking pages",
        "t-travel": "Follows travel bloggers",
        "t-money": "Anxious about money",
        "t-lonely": "Afraid of being left out",
        "t-height": "Self-conscious about height",
        "t-teeth": "Worried about their teeth"
      },
      "report": {
        "modalTitle": "Data Report · Profile: {friend}",
        "kicker": "ALGORITHM CONTROL ROOM",
        "title": "Targeted Ad Profile Log: {friend}",
        "subject": "Online activity · Subject: {friend}",
        "instruction": "Review the activity below to determine how the algorithm learned.",
        "columns": {
          "time": "TIME",
          "activity": "USER ACTIVITY",
          "interpretation": "ALGORITHM INTERPRETATION"
        },
        "entries": [
          {
            "text": "User clicked on the ad.",
            "result": "INTERESTED"
          },
          {
            "text": "Stayed on the project page for {door_digit_1} min.",
            "result": "INTERESTED"
          },
          {
            "text": "New reviews seen: {door_digit_2}.",
            "result": "INTERESTED"
          },
          {
            "text": "User closed the window.",
            "result": "LOST INTEREST"
          },
          {
            "text": "User clicked on a different ad from the same brand.",
            "result": "BACKTRACK"
          },
          {
            "text": "User scrolls for {door_digit_3} min.",
            "result": "LOOKING FOR MORE"
          },
          {
            "text": "Items added to cart: {door_digit_4}.",
            "result": "INTEREST SIGNAL"
          },
          {
            "text": "Spent {door_digit_5} min on the same page.",
            "result": "HESITATION"
          },
          {
            "text": "Triggered special offer / countdown intervention.",
            "result": "CONVERSION"
          },
          {
            "text": "Items bought: {door_digit_6}.",
            "result": "PURCHASE"
          }
        ]
      },
      "door": {
        "badge": "Control Room · Sealed",
        "prompt": "The Algorithm Control Room is locked. Find the six digits, then use the keypad to enter the code.",
        "action": "Use the keypad →"
      }
    },
    "ads": {
      "intro": "A neon service tunnel plastered with four glowing ad posters. They look generous. They are not.",
      "solvedTitle": "Corridor cleared: you read the fine print",
      "solvedText": "These ads draw your attention immediately with free stuff, promises of getting rich, imminent danger... Be wary of any content that triggers a very strong emotional reaction in you.",
      "pickup": "You pick up the Truth Flashlight 🔦",
      "torchCharging": "🔦 Charging…",
      "torchOn": "🔦 Flashlight ON",
      "torchOff": "🔦 Truth Flashlight",
      "hintCharging": "The cheap torch flickers awake: bait ads love to waste a moment of your time…",
      "hintOn": "Sweep the beam across the dark wall: each poster lights up and reveals the truth.",
      "hintOff": "Switch it on, then sweep the beam over the posters to reveal what they really say.",
      "glossyCta": "TAP TO CLAIM →",
      "fineprint": "* terms & conditions apply",
      "truthTag": "THE TRUTH",
      "codeFragment": "hidden letter:",
      "shineRevealed": "✓ Revealed",
      "shineReady": "🔦 Shine light here",
      "shineOff": "Turn on the light first",
      "codeAssembled": "ACCESS CODE assembled:",
      "codeLetters": "S-A-V-E",
      "exitLabel": "Enter the 4-letter code to open the exit",
      "exitPlaceholder": "????",
      "exitButton": "Open exit →",
      "errCode": "That is not the code. Illuminate all four posters and read the letters hiding in the fine print.",
      "learnLabel": "Read the fine print.",
      "learn": "Ads shouting “free”, “you won” or “€0 today” usually hide the real cost in tiny print below: always read what you are actually agreeing to before you tap.",
      "evidence": "Behind the “free trial” ad was a hidden €59/month auto-renewing subscription.",
      "posters": [
        {
          "glossyTitle": "FREE 30-DAY TRIAL!",
          "glossyBody": "Try SunCloud Premium: €0 today!",
          "glossyBadge": "€0",
          "truth": "After a month, it auto-renews at €59/month. Cancelling requires calling a phone line open 2 hours a week.",
          "truthTitle": "😩 Automatic renovation",
          "letter": "A"
        },
        {
          "glossyTitle": "🎉 CONGRATULATIONS!",
          "glossyBody": "You've WON a €1,000 gift card! Tap to claim.",
          "glossyBadge": "€1,000",
          "truth": "This 'prize' harvests your personal data and card details.",
          "truthTitle": "👎🏼 You did NOT win anything",
          "letter": "S"
        },
        {
          "glossyTitle": "📈 GET RICH QUICK!",
          "glossyBody": "Turn €100 into €10,000 in one week: guaranteed!",
          "glossyBadge": "×100",
          "truth": "Every euro you “invest” is gone, and the sky-high “returns” on screen are fake.",
          "truthTitle": "📉 A pure scam",
          "letter": "E"
        },
        {
          "glossyTitle": "🛡️ VIRUS DETECTED!",
          "glossyBody": "Your device may be at risk: download SecureNow FREE!",
          "glossyBadge": "FREE",
          "truth": "The warning is fake and the “antivirus” IS the malware. Real alerts never come from an ad.",
          "truthTitle": "🚨 You didn´t have a virus... now you do",
          "letter": "V"
        }
      ]
    },
    "persuasion": {
      "intro": "A gallery of glossy ads. Each one leans on a single persuasion trick: name it by framing the poster.",
      "solvedTitle": "Persuasion Lab cleared: password {persuasion_code}",
      "solvedText": "Once you can name the trick: FOMO, urgency, a borrowed celebrity: it stops working on you. That is the whole defence.",
      "learn": {
        "lead": "Spot the trick.",
        "body": "Ads persuade with named techniques: FOMO (fear of missing out), social proof (\"everyone's buying it\"), exaggeration, influencer endorsement, emotional appeal and urgency. Real campaigns often stack several of these at once to slip past your judgement."
      },
      "trayLabel": "TECHNIQUE FRAMES",
      "hints": {
        "start": "Drag and drop each technique frame onto the matching poster.",
        "allDone": "All six framed: the letters spell a password. Click the computer to type it in.",
        "correct": "Correct: a letter surfaced. Keep framing the rest.",
        "wrong": "That technique does not match this ad. Frame returned: try another.",
        "wrongSpecific": "Not quite. Look again: {clue}"
      },
      "dragHint": "Drag onto its poster",
      "count": "Framed {matched} / {total}",
      "posters": [
        {
          "headline": "ONLY 3 LEFT IN STOCK!",
          "sub": "Don't miss out!",
          "letter": "F"
        },
        {
          "headline": "Over 2 MILLION people already bought this!",
          "sub": "Join the crowd.",
          "letter": "O"
        },
        {
          "headline": "Lose 10kg in just 3 DAYS: guaranteed miracle!",
          "sub": "You'll be surprised.",
          "letter": "O"
        },
        {
          "headline": "As seen on @StarCeleb's page: she LOVES it!",
          "sub": "#ad",
          "letter": "L"
        },
        {
          "headline": "Don't let your family down.",
          "sub": "They deserve better.",
          "letter": "E"
        },
        {
          "headline": "OFFER ENDS IN 04:59: buy NOW before it's gone!",
          "sub": "Tick, tock…",
          "letter": "D"
        }
      ],
      "techniques": {
        "fomo": "FOMO",
        "social": "Social Proof",
        "exagg": "Exaggeration",
        "influencer": "Influencer Endorsement",
        "emotional": "Emotional Appeal",
        "urgency": "Urgency"
      },
      "passwordLearn": {
        "lead": "Named and disarmed.",
        "body": "Six posters, six tricks. The letters they hid, read left to right, are the exit password: proof you saw through every one."
      },
      "openComputer": "Use the computer →",
      "closeComputer": "Close the screen",
      "termBar": "PERSUASION-LAB · EXIT TERMINAL",
      "termPrompt": "> Enter the password formed by the revealed letters:",
      "termLocked": "Frame all six posters to reveal the password letters.",
      "termPlaceholder": "type the password",
      "termInputLabel": "Exit password",
      "unlock": "Unlock →",
      "pwError": "Access denied. Read the glowing letters in poster order and try again.",
      "hiddenLetter": "hidden letter {letter}",
      "evidence": "Every poster used a named persuasion trick: FOMO, social proof, urgency and more.",
      "info": {
        "button": "Persuasion techniques",
        "title": "Persuasion techniques",
        "items": [
          {
            "name": "FOMO (fear of missing out)",
            "text": "Messages that create a fear of losing an opportunity to push a purchase."
          },
          {
            "name": "Exaggeration",
            "text": "Ads that promise extraordinary results or unrealistic benefits that the product can hardly deliver."
          },
          {
            "name": "Influencers or celebrities",
            "text": "Well-known people who promote products, using their popularity and the trust of their followers."
          },
          {
            "name": "Social proof",
            "text": "Messages that highlight how popular a product is to build trust and social pressure."
          },
          {
            "name": "Emotional appeal",
            "text": "Ads that try to stir emotions, like joy, fear or sadness, to influence buying decisions."
          },
          {
            "name": "Urgency",
            "text": "Messages that pressure you to buy quickly with limited-time offers or products that seem about to sell out."
          }
        ]
      }
    }
  },
  "debug": {
    "posttestInTimeDescription": "Restart the post-test with all puzzles completed and 5 minutes left",
    "posttestInTime": "Test · 5:00",
    "posttestTimeoutDescription": "Restart the post-test after time ran out with puzzles unfinished",
    "posttestTimeout": "Test · 0:00"
  },
  "challenges": {
    "pageTitle": "Last Chance to Escape - Challenges",
    "eyebrow": "Last Chance to Escape",
    "title": "Choose a challenge",
    "subtitle": "Six challenges about ads, scams and fraudulent websites. Play them in any order.",
    "play": "Play",
    "continue": "Continue",
    "playAgain": "Play again",
    "completed": "Completed",
    "progress": "{done}/{total} completed",
    "hub": "Challenges",
    "howToPlay": "How to play",
    "clearedTitle": "Challenge complete",
    "learnedTitle": "What you learned",
    "backToHub": "Back to challenges →",
    "finish": "Finish ✓",
    "language": "Language",
    "bagTitle": "Your tools",
    "bagHint": "Some challenges need a tool. Pick the right one while you play.",
    "rooms": {
      "link-district": {
        "about": "Scammers build fake online shops whose addresses look almost the same as real ones. One click on the wrong link can cost you money or your card details. In this challenge you’ll learn to read a web address like a detective before you trust it.",
        "steps": [
          "You’re at a crossroads with three doors. Each door is a link that claims to take you to an online shop.",
          "Open each door to peek at the website, and read its whole address slowly, from beginning to end.",
          "Only one door leads to the real shop. Block the two fake links and leave the real one open.",
          "Then mark the warning signs that gave the fakes away. There are three crossroads, each hiding a different trick."
        ],
        "summary": "You blocked every fake shop, and now you know how to check a web address before trusting it.",
        "learned": [
          "What counts is the end of the address, just before the first “/”. In “lunawear.com-official.shop” the brand name is only the beginning: the website you actually visit is “com-official.shop”.",
          "https and the padlock only mean the connection is encrypted: they don’t prove the site is honest. But a shop that uses plain http:// is a warning sign.",
          "Look-alike letters (“rn” instead of “m”), spelling mistakes and odd endings like .xyz or .free are classic tricks. When in doubt, type the shop’s address yourself."
        ]
      },
      "roulette-corridor": {
        "about": "Many shops and apps use prize wheels, spins and surprise rewards to keep you playing and buying. This is called gamification: turning shopping into a game. In this challenge you’ll test two prize wheels to find out whether luck really has anything to do with it.",
        "steps": [
          "There are two prize wheels, one after the other. Read what each one promises you.",
          "Spin each wheel at least twice and look at the results that appear next to it.",
          "Compare them: does the wheel land on different slices, or does it always give the same result?",
          "Decide whether the wheel is Rigged or Not rigged, then read the explanation before moving on to the next one."
        ],
        "summary": "You tested both wheels and discovered that neither of them depended on luck.",
        "learned": [
          "Prize wheels can be programmed: one always handed out a discount to get you into the shop, and the other never gave away the big prizes it showed.",
          "A small win or a near miss is designed to make you feel lucky, so you keep spinning, playing and spending.",
          "This is gamification: games are used to make shopping feel fun and urgent. Before you spin, ask yourself who really wins."
        ]
      },
      "influencer-avenue": {
        "about": "Influencers are often paid, or get products for free, to talk about them. And some products in ads don’t even exist: their photos are copied or made with AI. In this challenge you’ll uncover which posts are really adverts and check whether the products are real.",
        "steps": [
          "Part 1: each influencer post has a sticky note written in emojis. Select a post, open your Bag and use the Emoji Decoding Card to turn the emojis into letters.",
          "The word you decode is the post’s label: {label_paid} (they were paid), {label_gifted} (they got the product for free) or {label_collab} (made together with the brand). The caption gives clues too.",
          "Part 2: drag each product photo into the reverse image search and look at where else that picture appears online.",
          "Stamp each product as Misleading Content, AI-generated or Verified, then confirm your classifications."
        ],
        "summary": "You found the adverts hidden among influencer posts and checked which products were real.",
        "learned": [
          "If an influencer is paid, gets free products or works with a brand, the post is advertising, even if it looks like a personal recommendation. It should be clearly labelled.",
          "A reverse image search shows where else a photo appears. Hundreds of cheap copies or AI art websites are warning signs.",
          "A nice photo doesn’t prove a product is real. Check the seller, the reviews and the price before you buy."
        ]
      },
      "algorithm-room": {
        "about": "Meet {friend}: a teenager who loves gaming and new gadgets. Lately, every time he goes online, he sees the same ad: the NovaPad X tablet, 90% off, “today only”. Coincidence? In this challenge you’ll go inside the computer that chooses the ads and see, step by step, how the algorithm builds a profile of {friend} until that exact ad appears on his screen.",
        "steps": [
          "The control room is locked. Open your Bag and read the Data Report on {friend}: a log of what he did online and what the algorithm concluded. The six numbers in bold are the door code.",
          "Inside, the system asks you a question about your privacy. Whatever you choose, you can carry on, but read the answer carefully.",
          "In the targeting engine, complete each equation: drag the missing tile (a person’s age, what they follow or what worries them) so that the profile explains why they see that ad.",
          "After four equations, the engine shows {friend}’s complete profile and why the NovaPad X ad was waiting for him."
        ],
        "summary": "You saw how the algorithm turned {friend}’s age, interests and insecurities into one perfectly aimed ad.",
        "learned": [
          "Everything you do online (clicks, likes, searches, how long you look at something) is collected and used to build an advertising profile of you.",
          "The algorithm combines your age, what you follow and what worries you to choose the ad you’re most likely to click.",
          "An ad that seems made just for you is no coincidence. Ask yourself why you’re seeing it, and remember that “personalised” means more of your data is being collected."
        ]
      },
      "ads-corridor": {
        "about": "Online ads often promise something amazing: a prize, a free trial, easy money or a warning that your device is in danger. The catch is usually hidden in the small print, or left out completely. In this challenge you’ll shine a light on what these ads don’t tell you.",
        "steps": [
          "You’re in a corridor with four glowing ad posters. At first sight, they all look like great deals.",
          "Open your Bag and use the Truth Flashlight. Wait for it to charge.",
          "Move the beam slowly over each poster to reveal the truth behind the ad. On each one, a letter lights up in red: write it down.",
          "Read the four red letters from left to right and type the code to open the exit."
        ],
        "summary": "You uncovered what four tempting ads were hiding: hidden costs, stolen data and fake promises.",
        "learned": [
          "“You’ve won!” prizes are often a trap to get your personal data and card details.",
          "A “free” trial can turn into a paid subscription that renews automatically and is hard to cancel.",
          "Fake virus alerts use fear to rush you, and “get rich quick” offers are scams. Real security alerts never come from an ad."
        ]
      },
      "persuasion-room": {
        "about": "Ads don’t just show you a product: they use psychological tricks to make you want it right now. Once you can name the trick, it loses its power over you. In this challenge you’ll identify six classic persuasion techniques.",
        "steps": [
          "The lab has six ad posters and six frames. Each frame names a technique: FOMO, Social Proof, Exaggeration, Influencer Endorsement, Emotional Appeal and Urgency.",
          "Read each poster’s headline and drag onto it the frame with the trick it uses.",
          "When a frame is correct, a letter on the poster is circled. Get all six.",
          "Click the computer and type the six circled letters, from left to right, as the password."
        ],
        "summary": "You named the six tricks ads use to persuade you. Once you can name them, they stop working.",
        "learned": [
          "FOMO and urgency (“only 3 left!”, countdowns) push you to decide fast, before you’ve had time to think.",
          "Social proof and influencer endorsements make you trust a product because lots of people, or someone famous, seem to use it.",
          "Exaggeration and emotional appeals promise the impossible or play with your feelings. Stop, name the trick and decide calmly."
        ]
      }
    }
  }
}
