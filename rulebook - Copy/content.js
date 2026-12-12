const readingList = [
  { title:"The Happiness Trap", author:"Russ Harris", lens:"Values in action", color:"iris", note:"For naming what matters and acting on it while uncomfortable feelings are still present.", url:"https://www.shambhala.com/the-happiness-trap-9781645470403.html" },
  { title:"Set Boundaries, Find Peace", author:"Nedra Glover Tawwab", lens:"Needs and limits", color:"rose", note:"For putting your needs into words and getting specific about the support you can offer.", url:"https://www.penguinrandomhouse.com/books/647316/set-boundaries-find-peace-by-nedra-glover-tawwab/9780593192092/" },
  { title:"Four Thousand Weeks", author:"Oliver Burkeman", lens:"Time and trade-offs", color:"aqua", note:"For deciding what deserves your limited time and what can stay undone.", url:"https://us.macmillan.com/books/9781250834386/fourthousandweeks/" },
  { title:"Designing Your Life", author:"Bill Burnett & Dave Evans", lens:"Small experiments", color:"orange", note:"For trying a possible direction on a small scale before committing to it.", url:"https://www.penguinrandomhouse.com/books/249885/designing-your-life-by-bill-burnett-and-dave-evans/9781101875322/" },
  { title:"Your Money or Your Life", author:"Vicki Robin & Joe Dominguez", lens:"Money and priorities", color:"green", note:"For reflecting on how earning and spending support the life you want.", url:"https://www.penguinrandomhouse.com/books/303637/your-money-or-your-life-by-vicki-robin-and-joe-dominguez/9781101539705/" },
  { title:"The Defining Decade", author:"Meg Jay", lens:"Choices in your twenties", color:"peach", note:"For thinking deliberately about early-adult choices in work, love and identity.", url:"https://canongate.co.uk/books/2242-the-defining-decade-why-your-twenties-matter-and-how-to-make-the-most-of-them-now/" }
];

// Original exercises informed by the reading list, separate from the core question IDs.
const starterGuides = [
  { book:0, prompts:["When did I feel most like myself recently? What did my actions show I cared about?", "Which part of the person I am trying to become would still matter if nobody could applaud it?", "What small decision this week would put that value into practice?"] },
  { book:1, prompts:["What do I keep saying yes to and later resent?", "What am I afraid will happen if I say what I can realistically offer?", "What one sentence could I use to communicate that limit kindly and clearly?"] },
  { book:2, prompts:["What gets the best hours of my week? What tends to get the leftovers?", "Which expectation, pastime, or ambition would I willingly do less of to make space for what matters?", "What recurring time would I protect, and what will I let go of to protect it?"] },
  { book:3, prompts:["What do I want a regular workday to contain, even when nobody is impressed by my job title?", "Which qualities of a job am I willing to trade for others, and which matter too much to trade?", "What conversation, project, or trial could help me test a direction before I commit?"] },
  { book:4, prompts:["What would feeling financially secure let me decide more freely?", "Which expenses genuinely support the life I want, and which mainly help me keep up appearances?", "What spending, saving, or financial boundary would I choose if I were the only person keeping score?"] },
  { book:3, prompts:["What skill or creative activity would I pursue without needing it to become an achievement?", "What keeps getting in the way, and which part of that obstacle could I change?", "What could I try for two weeks to learn whether I want more of this in my life?"] },
  { book:5, prompts:["What would I want an ordinary evening with a partner to feel like?", "Which expectations about marriage or timelines feel like my own? Which feel borrowed?", "What topic would I want us to discuss clearly before making a larger commitment?"] },
  { book:1, prompts:["What kind of support or caregiving do I genuinely want to offer my family?", "What do I have capacity to give in time, money, or care on an ordinary week?", "What limit or arrangement could I discuss early so that the responsibility can be shared?"] },
  { book:5, prompts:["After which interactions do I feel more understood or more like myself?", "Which relationships do I want to invest in, and which do I mainly maintain out of habit or obligation?", "What regular action could help me build the kind of friendship or community I want?"] },
  { book:0, prompts:["What draws me toward parenthood, away from it, or leaves me undecided?", "Which feelings or expectations come from others, and what still matters after I name them?", "What would I want to learn, discuss, or experience before making a decision about children?"] },
  { book:3, prompts:["What does a good ordinary day look like where I live, from waking up to getting home?", "What might I trade for that day, and what ties or practical needs do I want to protect?", "How could I test one possible way of living for a short time before making a bigger change?"] },
  { book:2, prompts:["What form of rest or care helps me feel more present in my everyday life?", "What expectation crowds out that care, and what would I be willing to do less of?", "What modest habit could I keep on a busy week, and when would I revisit whether it helps?"] }
];

const domains = [
    {
        "id":  1,
        "name":  "Identity \u0026 personal values",
        "full":  "IDENTITY AND PERSONAL VALUES",
        "title":  "Who am I when nobody is evaluating me?",
        "purpose":  "Help users identify their core values, definitions of success, personal aspirations and inherited beliefs.",
        "questions":  [
                          "If nobody could see my life, no Instagram, no relatives, no friends, what would I still want?",
                          "What experiences make me feel most alive?",
                          "What qualities do I respect most in other people?",
                          "What qualities do I want people to associate with me?",
                          "What makes me lose respect for someone?",
                          "What makes me lose respect for myself?",
                          "What are three things I could never imagine sacrificing permanently?",
                          "What am I willing to work extremely hard for?",
                          "What am I not willing to work extremely hard for?",
                          "Which matters more to me in different situations: freedom, stability, achievement, creativity, love, belonging, security, adventure, status, contribution or peace?",
                          "Which of my current goals are genuinely mine?",
                          "Which goals might I have inherited from my parents, culture, friends, school or society?",
                          "What does success mean if nobody is impressed by it?",
                          "What does a good ordinary Tuesday look like for me?",
                          "What would make me think at 40, \"I built a life that feels like mine\"?"
                      ],
        "synthesis":  [
                          "My five most important values.",
                          "My definition of success.",
                          "What I want my life to stand for.",
                          "What I would rather have than what society might consider impressive."
                      ],
        "rule":  "The life I am trying to build is one in which ______."
    },
    {
        "id":  2,
        "name":  "Self-respect \u0026 boundaries",
        "full":  "SELF-RESPECT, BOUNDARIES AND PEOPLE-PLEASING",
        "title":  "What am I no longer willing to betray in myself?",
        "purpose":  "Help users understand their boundaries, identify people-pleasing patterns and develop healthier ways of expressing their needs.",
        "questions":  [
                          "What do I tend to say yes to when I actually want to say no?",
                          "Whose disappointment is hardest for me to tolerate?",
                          "What am I afraid people will think if I make the choice I actually want?",
                          "When do I confuse being a good person with being available to everyone?",
                          "What behaviours from other people are unacceptable to me?",
                          "What am I willing to tolerate temporarily, but not permanently?",
                          "What does respect look like to me?",
                          "What does disrespect look like?",
                          "What boundaries do I need with family?",
                          "What boundaries do I need with a partner?",
                          "What boundaries do I need at work?",
                          "What do I owe other people, and what do I not owe them?",
                          "Can someone be disappointed in me without me having done something wrong?",
                          "What would I do differently if I stopped trying to prove that I am a good daughter, son, friend, partner or employee?",
                          "What guilt am I willing to experience in order to remain true to myself?"
                      ],
        "synthesis":  [
                          "My emotional boundaries.",
                          "My relationship boundaries.",
                          "What I will no longer tolerate.",
                          "Situations in which I need to communicate my needs."
                      ],
        "rule":  "Someone else\u0027s disappointment is not automatically evidence that I made the wrong decision."
    },
    {
        "id":  3,
        "name":  "Time \u0026 lifestyle",
        "full":  "TIME, LIFESTYLE AND PRIORITIES",
        "title":  "What do I want my everyday life to feel like?",
        "purpose":  "Help users understand how they want to spend their finite time and what kind of lifestyle they genuinely want.",
        "questions":  [
                          "How much do I actually want to work?",
                          "How important is free time to me?",
                          "Do I want a highly ambitious life or a relatively peaceful one?",
                          "How much uncertainty can I tolerate?",
                          "What do I want my weekdays to feel like?",
                          "What do I want my weekends to feel like?",
                          "How much travel do I want?",
                          "How much solitude do I need?",
                          "How much social life do I need?",
                          "What activities deserve recurring space in my calendar?",
                          "What am I willing to sacrifice to achieve my ambitions?",
                          "What am I not willing to sacrifice?",
                          "If I could only optimize for three things—career, relationships, health, money, creativity, family, leisure and learning—which three would I choose?",
                          "What am I currently doing simply because that\u0027s what adults do?",
                          "What would I stop doing if I accepted that I cannot experience every possible version of life?"
                      ],
        "synthesis":  [
                          "My ideal everyday lifestyle.",
                          "My top three priorities.",
                          "My desired balance between work and life.",
                          "What deserves more of my time."
                      ],
        "rule":  "I will not build a life that looks successful but feels ______."
    },
    {
        "id":  4,
        "name":  "Career \u0026 ambition",
        "full":  "CAREER AND AMBITION",
        "title":  "What does success look like on my terms?",
        "purpose":  "Help users separate their own professional ambitions from prestige, social comparison and conventional career expectations.",
        "questions":  [
                          "What parts of work give me energy?",
                          "What parts consistently drain me?",
                          "Do I want mastery, leadership, creativity, autonomy, money, recognition, stability or impact—or some combination?",
                          "How important is creative expression?",
                          "How important is intellectual stimulation?",
                          "Do I want to make things or manage people?",
                          "Do I want to be a specialist or generalist?",
                          "Do I want to work for a large organization, small company, studio, independently, or some combination?",
                          "How much do I care about prestige?",
                          "How much money would make career decisions substantially easier?",
                          "Would I take a lower-paying job if it gave me significantly more creative freedom?",
                          "How much of my identity should come from my career?",
                          "What kind of work would I still want to do if AI made my current job obsolete?",
                          "What skills do I want to become exceptionally good at?",
                          "What kind of professional life would I find intolerable?",
                          "What does enough look like professionally?",
                          "At what point would I say I am optimizing my career at the expense of my life?"
                      ],
        "synthesis":  [
                          "My professional definition of success.",
                          "My preferred working environment.",
                          "My ambition and financial priorities.",
                          "My career non-negotiables.",
                          "My professional boundaries."
                      ],
        "rule":  "I want a career that gives me ______ without consistently taking away ______."
    },
    {
        "id":  5,
        "name":  "Money \u0026 independence",
        "full":  "MONEY AND FINANCIAL INDEPENDENCE",
        "title":  "What do I want money to make possible?",
        "purpose":  "Help users examine their relationship with money, financial security, spending, saving, independence and family responsibilities.",
        "questions":  [
                          "What does money mean to me?",
                          "What does being financially secure mean to me?",
                          "What does financial freedom mean to me?",
                          "What did my family teach me about money?",
                          "What money beliefs did I inherit that I want to keep?",
                          "Which ones do I want to reject?",
                          "How much lifestyle inflation do I want?",
                          "What do I want money to enable?",
                          "What am I happy spending money on?",
                          "What do I consider wasteful?",
                          "How important is home ownership?",
                          "How much financial independence do I want from a partner?",
                          "Would I ever financially support my parents?",
                          "If yes, what level of responsibility feels reasonable?",
                          "How much risk am I comfortable taking?",
                          "Do I want to retire early, or do I simply want freedom to choose my work?",
                          "What financial number would make me feel safe?",
                          "What am I unwilling to sacrifice for money?"
                      ],
        "synthesis":  [
                          "My definition of enough money.",
                          "What financial independence means to me.",
                          "My spending and saving priorities.",
                          "My position on family financial responsibilities."
                      ],
        "rule":  "I want money to give me ______, not to prove ______."
    },
    {
        "id":  6,
        "name":  "Learning \u0026 creativity",
        "full":  "LEARNING, CREATIVITY AND PERSONAL GROWTH",
        "title":  "Who do I want to keep becoming?",
        "purpose":  "Help users identify their curiosity, learning goals, creative identity and personal development priorities.",
        "questions":  [
                          "What do I want to become exceptionally good at?",
                          "What do I want to learn purely because I\u0027m curious?",
                          "What creative activities do I want to maintain regardless of whether they\u0027re commercially useful?",
                          "Do I want to continue formal education?",
                          "What kind?",
                          "Why?",
                          "What kind of person do I want to become intellectually?",
                          "How do I want to keep changing as I age?",
                          "What opinions do I currently hold that I\u0027m willing to change?",
                          "How will I know whether I\u0027m growing or simply consuming information?",
                          "What experiences would stretch me?",
                          "What would I regret never attempting?"
                      ],
        "synthesis":  [
                          "Skills I want to develop.",
                          "Creative practices I want to protect.",
                          "Experiences I want to pursue.",
                          "What continuous learning means to me."
                      ],
        "rule":  "I want to remain someone who never stops ______."
    },
    {
        "id":  7,
        "name":  "Love \u0026 partnership",
        "full":  "ROMANTIC RELATIONSHIPS AND MARRIAGE",
        "title":  "What kind of partnership do I want to build?",
        "purpose":  "Help users examine their expectations of love, marriage, intimacy, commitment, independence and partnership.",
        "questions":  [
                          "Do I actually want marriage?",
                          "If yes, why?",
                          "If marriage had no social status attached to it, would I still want it?",
                          "What do I think marriage is supposed to provide?",
                          "What do I think marriage is not supposed to provide?",
                          "What does partnership mean to me?",
                          "What does commitment mean to me?",
                          "What does lifelong compatibility mean to me?",
                          "What would make me choose someone as my life partner?",
                          "What would make me walk away?",
                          "What qualities are genuinely non-negotiable?",
                          "Which qualities are preferences?",
                          "What kind of emotional relationship do I need?",
                          "How important is physical affection?",
                          "How important is sexual compatibility?",
                          "How important is communication?",
                          "How much independence do I need within a relationship?",
                          "What does healthy conflict look like to me?",
                          "What does emotional safety mean to me?",
                          "How do I want decisions to be made?",
                          "How should household responsibilities be divided?",
                          "How should finances work?",
                          "What role should both families play?",
                          "What does loyalty mean to me?",
                          "What does privacy mean to me?",
                          "How much personal space do I need?",
                          "What kind of lifestyle do I want to build with someone?",
                          "Am I choosing a partner because I genuinely want them, or because the relationship represents security?",
                          "Am I staying because the relationship is right, or because leaving would disappoint people?",
                          "Am I compromising because the issue genuinely doesn\u0027t matter to me, or because I\u0027m afraid of conflict?",
                          "What would I never want to become in a marriage?",
                          "What parts of myself must remain mine after marriage?",
                          "What would I regret giving up?",
                          "What does settling mean to me?",
                          "What does being realistic mean to me?",
                          "Where is the line between compromise and self-abandonment?"
                      ],
        "synthesis":  [
                          "My reasons for wanting or not wanting marriage.",
                          "My ideal relationship dynamic.",
                          "My emotional and physical needs.",
                          "My relationship non-negotiables.",
                          "My expectations around independence, money and family.",
                          "Questions I need to discuss before commitment."
                      ],
        "rule":  "I want a relationship in which I can ______ without having to give up ______."
    },
    {
        "id":  8,
        "name":  "Family \u0026 responsibilities",
        "full":  "FAMILY, PARENTS AND FAMILY RESPONSIBILITIES",
        "title":  "How do I love my family without losing myself?",
        "purpose":  "Help users explore family values, intergenerational expectations, caregiving, financial responsibilities and independence.",
        "questions":  [
                          "What do I genuinely want my relationship with my parents to look like as an adult?",
                          "What do I believe I owe my parents?",
                          "What do I believe I don\u0027t owe them?",
                          "What responsibilities am I willing to take on as they age?",
                          "What responsibilities am I unwilling or unable to take on?",
                          "How financially involved do I want to be?",
                          "How much physical caregiving would I be willing to provide?",
                          "Would I relocate for family?",
                          "Under what circumstances?",
                          "How involved should parents be in my marriage?",
                          "How involved should parents be in major life decisions?",
                          "What family traditions do I want to preserve?",
                          "Which traditions do I want to abandon?",
                          "What happens when my family\u0027s expectations conflict with my partner\u0027s needs?",
                          "What happens when my parents disagree with my decision?",
                          "What does being a good daughter or son mean according to me?",
                          "Which parts of that definition came from me?",
                          "Which came from society?"
                      ],
        "synthesis":  [
                          "My relationship with family.",
                          "My position on caregiving.",
                          "My financial and emotional responsibilities.",
                          "My boundaries around family decisions.",
                          "Traditions I want to preserve or question."
                      ],
        "rule":  "I can love my family deeply while still choosing ______."
    },
    {
        "id":  9,
        "name":  "Friendship \u0026 community",
        "full":  "FRIENDSHIP AND COMMUNITY",
        "title":  "Where do I belong?",
        "purpose":  "Help users understand their social needs, expectations of friendship, reciprocity and belonging.",
        "questions":  [
                          "What makes someone a close friend to me?",
                          "How many genuinely close relationships do I want?",
                          "How much effort am I willing to put into friendships?",
                          "What behaviours make me distance myself from someone?",
                          "Can friendships survive disagreement?",
                          "What do I expect from friends during difficult periods?",
                          "How much emotional support do I want to give?",
                          "How much do I expect in return?",
                          "What kinds of friendships do I want as I get older?",
                          "Do I want a large social circle or a small intimate one?",
                          "How important is community to my happiness?"
                      ],
        "synthesis":  [
                          "My ideal friendships.",
                          "My expectations of reciprocity.",
                          "What I value in community.",
                          "How I want to show up for people."
                      ],
        "rule":  "I want friendships where ______."
    },
    {
        "id":  10,
        "name":  "Children \u0026 parenthood",
        "full":  "CHILDREN AND PARENTHOOD",
        "title":  "What does family look like on my terms?",
        "purpose":  "Help users independently explore whether they want children, what parenting means and what responsibilities they would accept.",
        "questions":  [
                          "Do I want children?",
                          "Why?",
                          "If nobody expected me to have children, would I still want them?",
                          "What excites me about parenthood?",
                          "What scares me?",
                          "What parts of my current life would I be unwilling to give up?",
                          "How much would I want my identity to revolve around being a parent?",
                          "How would responsibilities be divided between partners?",
                          "What does equal parenting mean to me?",
                          "How much career sacrifice would I accept?",
                          "How much caregiving would I expect from grandparents?",
                          "What kind of childhood would I want to create?",
                          "What values would I want to pass on?",
                          "What values from my own upbringing would I deliberately change?",
                          "What if I never have children?",
                          "What if having children becomes difficult?",
                          "What would enough family life look like?"
                      ],
        "synthesis":  [
                          "My current position on parenthood.",
                          "My reasons and reservations.",
                          "My expectations around parenting responsibilities.",
                          "My uncertainties and areas requiring further exploration."
                      ],
        "rule":  "I will make decisions about parenthood based on ______, not simply because ______."
    },
    {
        "id":  11,
        "name":  "Home \u0026 location",
        "full":  "HOME, LOCATION AND LIFESTYLE",
        "title":  "Where and how do I want to live?",
        "purpose":  "Help users explore geography, independence, housing, travel and their ideal everyday environment.",
        "questions":  [
                          "Where do I actually want to live?",
                          "City or smaller town?",
                          "India or abroad?",
                          "Near family or independently?",
                          "How important is a beautiful home?",
                          "How important is nature?",
                          "How important is walkability?",
                          "How important is travel?",
                          "What kind of neighbourhood do I want?",
                          "What kind of daily environment makes me feel like myself?",
                          "Do I want one permanent home or multiple bases?",
                          "What does settling down mean to me?",
                          "Do I actually want to settle down?"
                      ],
        "synthesis":  [
                          "My preferred living environment.",
                          "My relationship with home and independence.",
                          "My location preferences.",
                          "What settling down means to me."
                      ],
        "rule":  "I want to live somewhere that allows me to ______."
    },
    {
        "id":  12,
        "name":  "Health \u0026 aging",
        "full":  "HEALTH, WELLBEING AND AGING",
        "title":  "What do I want to protect over a lifetime?",
        "purpose":  "Help users explore their relationship with physical wellbeing, rest, appearance, habits and aging without encouraging body shame or unrealistic standards.",
        "questions":  [
                          "What does being healthy mean to me?",
                          "How important is physical strength?",
                          "What relationship do I want with food?",
                          "What relationship do I want with exercise?",
                          "How important is appearance to me?",
                          "What amount of effort am I willing to put into maintaining my body?",
                          "What habits do I want to protect even when life becomes busy?",
                          "What does rest mean to me?",
                          "How do I want to age?",
                          "What do I want my 40-year-old self to thank my younger self for?"
                      ],
        "synthesis":  [
                          "My definition of wellbeing.",
                          "Habits I want to maintain.",
                          "My relationship with rest.",
                          "What I want to prioritize as I age."
                      ],
        "rule":  "I want to care for my body because ______."
    }
];
