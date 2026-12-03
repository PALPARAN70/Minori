import type { Story } from "@/lib/types";

/**
 * Sentence format: space-separated words, each "kana:meaning" (underscores = spaces).
 * A trailing 、or 。 on the kana is rendered as punctuation. Particles may omit the meaning.
 */
export const hiraganaStories: Story[] = [
  {
    "id": "my-morning",
    "title": "My Morning",
    "level": "Beginner",
    "translation": "I wake up at six o’clock every morning. I wash my face and eat breakfast. I also drink delicious tea. And then I go to school.",
    "sentences": [
      "わたし:I は まいあさ:every_morning ろくじ:six_o’clock に おきます。:wake_up",
      "かお:face を あらって、:wash_(and) あさごはん:breakfast を たべます。:eat",
      "おいしい:delicious おちゃ:tea も のみます。:drink",
      "そして、:and_then がっこう:school へ いきます。:go"
    ]
  },
  {
    "id": "at-the-cafe",
    "title": "At the Café",
    "level": "Beginner",
    "translation": "Today I go to a café. Excuse me, tea please. And then, sweet snacks too, please. The tea is very delicious. Thank you very much.",
    "sentences": [
      "きょう:today は きっさてん:café に いきます。:go",
      "すみません、:excuse_me おちゃ:tea を ください。:please_give_me",
      "それから、:and_then あまい:sweet おかし:snacks も おねがいします。:please",
      "おちゃ:tea は とても:very おいしい:delicious です。:is",
      "ありがとう:thank_you ございます。:(polite_ending)"
    ]
  },
  {
    "id": "my-hobby",
    "title": "My Hobby",
    "level": "Beginner",
    "translation": "My hobby is movies. On weekends I watch movies. After the movie, I eat sushi. I think it is a fun hobby.",
    "sentences": [
      "わたし:I の しゅみ:hobby は えいが:movies です。:is",
      "しゅうまつ:weekend に えいが:movies を みます。:watch",
      "えいが:movie の あと、:after すし:sushi を たべます。:eat",
      "たのしい:fun しゅみ:hobby だ:is_(plain) と おもいます。:I_think"
    ]
  },
  {
    "id": "shopping",
    "title": "Shopping",
    "level": "Elementary",
    "translation": "Yesterday I went to a shop with my friend. I bought red clothes. The price was five hundred yen. It was very cheap, and I was happy. I want to go again.",
    "sentences": [
      "きのう:yesterday ともだち:friend と みせ:shop へ いきました。:went",
      "あかい:red ふく:clothes を かいました。:bought",
      "ねだん:price は ごひゃくえん:500_yen でした。:was",
      "とても:very やすくて、:cheap_(and) うれしかった:happy です。:was",
      "また:again いきたい:want_to_go です。:is"
    ]
  },
  {
    "id": "a-weekend-trip",
    "title": "A Weekend Trip",
    "level": "Elementary",
    "translation": "On the weekend I went to the sea with my family. It took about an hour by train. The sea was very beautiful. We played on the beach. It was a fun day.",
    "sentences": [
      "しゅうまつ:weekend に かぞく:family と うみ:sea へ いきました。:went",
      "でんしゃ:train で いちじかん:one_hour ぐらい:about かかりました。:it_took",
      "うみ:sea は とても:very きれい:beautiful でした。:was",
      "わたしたち:we は すなはま:sandy_beach で あそびました。:played",
      "たのしい:fun いちにち:one_day でした。:was"
    ]
  },
  {
    "id": "four-seasons",
    "title": "Four Seasons",
    "level": "Intermediate",
    "translation": "Japan has four seasons. In spring, cherry blossoms bloom. Summer is hot, and autumn is cool. In winter, snow falls.",
    "sentences": [
      "にほん:Japan は よっつ:four の きせつ:seasons が あります。:there_are",
      "はる:spring は さくら:cherry_blossoms が さきます。:bloom",
      "なつ:summer は あつくて、:hot_(and) あき:autumn は すずしい:cool です。:is",
      "ふゆ:winter は ゆき:snow が ふります。:falls"
    ]
  },
  {
    "id": "asking-for-directions",
    "title": "Asking for Directions",
    "level": "Intermediate",
    "translation": "Excuse me, where is the station? Go straight and turn left, please. It is next to the bank. Thank you very much.",
    "sentences": [
      "すみません、:excuse_me えき:station は どこ:where です:is か。",
      "まっすぐ:straight いって、:go_(and) ひだり:left へ まがって:turn ください。:please",
      "ぎんこう:bank の となり:next_to に あります。:it_is",
      "ありがとう:thank_you ございます。:(polite_ending)"
    ]
  },
  {
    "id": "making-fried-rice",
    "title": "Making Fried Rice",
    "level": "Intermediate",
    "translation": "Today I make dinner. First, I cut green onions. Then I stir-fry egg and rice. Finally, I add salt.",
    "sentences": [
      "きょう:today は ばんごはん:dinner を つくります。:make",
      "まず、:first ねぎ:green_onion を きります。:cut",
      "それから、:then たまご:egg と ごはん:rice を いためます。:stir-fry",
      "さいご:last に しお:salt を いれます。:add"
    ]
  },
  {
    id: "a-walk-in-the-park",
    title: "A Walk in the Park",
    level: "Elementary",
    translation: "Yesterday the weather was nice. I went to the park with my dog. The dog ran and looked very happy. On the way home, I drank some water.",
    sentences: [
      "きのう:yesterday は いい:good てんき:weather でした。:was",
      "わたし:I は いぬ:dog と こうえん:park へ いきました。:went",
      "いぬ:dog は はしって、:run_(and) とても:very うれしそう:happy-looking でした。:was",
      "かえりに、:on_the_way_home みず:water を のみました。:drank",
    ],
  },
  {
    id: "my-cat",
    title: "My Cat",
    level: "Beginner",
    translation: "My cat is white. Her name is Yuki. Yuki loves fish. She sleeps in the daytime every day.",
    sentences: [
      "わたし:I の ねこ:cat は しろい:white です。:is",
      "なまえ:name は ゆき:Yuki_(snow) です。:is",
      "ゆき:Yuki は さかな:fish が だいすき:love です。:is",
      "まいにち:every_day ひる:daytime に ねて:sleep います。:is",
    ],
  },
  {
    id: "red-umbrella",
    title: "The Red Umbrella",
    level: "Beginner",
    translation: "It was raining this morning. There were two umbrellas by the door. I took the red one. My little brother opened the blue one.",
    sentences: [
      "けさ:this_morning は あめ:rain でした。:was",
      "げんかん:entryway に かさ:umbrellas が にほん:two ありました。:there_were",
      "わたし:I は あかい:red かさ:umbrella を とりました。:took",
      "おとうと:little_brother は あおい:blue かさ:umbrella を ひらきました。:opened",
    ],
  },
  {
    id: "three-rice-balls",
    title: "Three Rice Balls",
    level: "Beginner",
    translation: "I made three rice balls with my dad. I put salmon in two of them. I put a pickled plum in the last one. Dad chose that one.",
    sentences: [
      "ちち:my_dad と おにぎり:rice_balls を みっつ:three つくりました。:made",
      "ふたつ:two に は さけ:salmon を いれました。:put_in",
      "さいご:last の ひとつ:one に は うめぼし:pickled_plum を いれました。:put_in",
      "ちち:my_dad は それ:that_one を えらびました。:chose",
    ],
  },
  {
    id: "letter-to-grandma",
    title: "A Letter for Grandma",
    level: "Elementary",
    translation: "I wrote my grandmother a letter. I also drew a picture of a flower on the stationery. I put the letter in an envelope and stuck on a stamp. I mailed it on my way to school.",
    sentences: [
      "そぼ:my_grandmother に てがみ:letter を かきました。:wrote",
      "びんせん:stationery に はな:flower の え:picture も かきました。:drew",
      "ふうとう:envelope に てがみ:letter を いれて、:put_in_and きって:stamp を はりました。:stuck_on",
      "がっこう:school に いく:going とちゅう:on_the_way で てがみ:letter を だしました。:mailed",
    ],
  },
  {
    id: "the-sparrows-bath",
    title: "A Bath for a Sparrow",
    level: "Elementary",
    translation: "There was a little puddle in the garden. A sparrow landed beside it. It splashed in the water and shook its wings. A moment later, another sparrow came down too.",
    sentences: [
      "にわ:garden に ちいさな:little みずたまり:puddle が ありました。:there_was",
      "すずめ:sparrow が その:its そば:side に おりました。:landed",
      "みず:water を あびて、:splashed_in_and はね:wings を ふるわせました。:shook",
      "しばらく:a_short_while すると、:later もう:another いちわ:one_bird おりてきました。:came_down",
    ],
  },
  {
    id: "shadow-rabbit",
    title: "A Rabbit on the Wall",
    level: "Intermediate",
    translation: "At night my big sister made a shadow on the wall with her hands. When she moved her fingers, it looked like a rabbit's ears. I tried copying her, too. My rabbit had one short ear.",
    sentences: [
      "よる、:at_night あね:my_big_sister が て:hands で かべ:wall に かげ:shadow を つくりました。:made",
      "ゆび:fingers を うごかす:move と:when うさぎ:rabbit の みみ:ears に みえました。:looked_like",
      "わたし:I も まねして:copying みました。:tried",
      "わたし:myself の うさぎ:rabbit は かたほう:one_side の みみ:ear が みじかかった:was_short です。:polite_ending",
    ],
  },
  {
    id: "the-nest-in-the-tree",
    title: "The Nest in the Tree",
    level: "Beginner",
    translation: "There is a nest in the garden tree. A small bird is sitting in it. My little sister wants to see it too. We watch quietly from the window.",
    sentences: [
      "にわ:garden の き:tree に す:nest が あります。:there_is",
      "ちいさな:little とり:bird が す:nest に すわっています。:is_sitting",
      "いもうと:little_sister も みたがっています。:wants_to_see_it",
      "ふたり:the_two_of_us で まど:window から:from そっと:quietly みます。:watch",
    ],
  },
  {
    id: "shoes-by-the-door",
    title: "Shoes by the Door",
    level: "Beginner",
    translation: "There are little shoes by the door. They belong to my nephew. Only one has a yellow leaf in it. I take the leaf out and hand it to him.",
    sentences: [
      "げんかん:entryway に ちいさな:little くつ:shoes が あります。:there_are",
      "おい:nephew の くつ:shoes です。:they_are",
      "かたほう:one_shoe に だけ:only きいろい:yellow はっぱ:leaf が はいっています。:is_inside",
      "はっぱ:leaf を とって、:take_out_and おい:nephew に わたします。:hand",
    ],
  },
  {
    id: "a-map-in-the-sand",
    title: "A Map in the Sand",
    level: "Elementary",
    translation: "My brother drew a map in the sand. I put a little stone where our house should be. My brother made a road with his finger. A wave came and washed the road away.",
    sentences: [
      "あに:my_older_brother が すな:sand に ちず:map を かきました。:drew",
      "わたし:I は いえ:house の ばしょ:spot に こいし:pebble を おきました。:placed",
      "あに:older_brother は ゆび:finger で みち:road を つくりました。:made",
      "なみ:wave が きて、:came_and みち:road が きえました。:disappeared",
    ],
  },
  {
    id: "the-tea-cup",
    title: "A Cup for Tea",
    level: "Elementary",
    translation: "I took down two teacups from the shelf. One had a picture of a fish on it. Grandpa chose that one. I poured warm tea into both cups.",
    sentences: [
      "たな:shelf から:from ゆのみ:teacups を ふたつ:two おろしました。:took_down",
      "ひとつ:one に は さかな:fish の え:picture が ありました。:there_was",
      "そふ:my_grandfather は そちら:that_one を えらびました。:chose",
      "りょうほう:both の ゆのみ:teacups に あたたかい:warm おちゃ:tea を そそぎました。:poured",
    ],
  },
  {
    id: "the-bell-on-the-path",
    title: "The Bell on the Path",
    level: "Intermediate",
    translation: "I heard a bell on my way home. I turned around, but there was nobody there. When I looked down, a white cat was walking beside me. A little bell was swaying on its collar.",
    sentences: [
      "かえりみち:way_home で すず:bell の おと:sound が きこえました。:could_be_heard",
      "ふりむきました:turned_around が、:but だれ:nobody も いませんでした。:was_there",
      "した:below を みる:look と、:when しろい:white ねこ:cat が となり:beside_me を あるいていました。:was_walking",
      "くびわ:collar に ちいさな:little すず:bell が ゆれていました。:was_swaying",
    ],
  },
  {
    id: "a-folded-crane",
    title: "A Folded Crane",
    level: "Beginner",
    translation: "Grandma gave me some red paper. We folded a crane together. One wing was a little crooked. I put the crane on my desk.",
    sentences: [
      "そぼ:my_grandmother が あかい:red かみ:paper を くれました。:gave_me",
      "いっしょ:together に つる:crane を おりました。:folded",
      "かたほう:one_side の はね:wing が すこし:a_little まがっていました。:was_bent",
      "つくえ:desk の うえ:top に つる:crane を おきました。:placed",
    ],
  },
  {
    id: "footprints-by-the-gate",
    title: "Footprints by the Gate",
    level: "Elementary",
    translation: "This morning there were little footprints in the snow. I followed them from the gate to the shed. A black cat was sitting under the roof. When it saw me, it yawned.",
    sentences: [
      "けさ:this_morning ゆき:snow の うえ:surface に ちいさな:little あしあと:footprints が ありました。:there_were",
      "もん:gate から:from こや:shed まで:as_far_as あしあと:footprints を たどりました。:followed",
      "やね:roof の した:under に くろい:black ねこ:cat が すわっていました。:was_sitting",
      "ねこ:cat は わたし:me を みる:see と、:when あくび:yawn を しました。:gave",
    ],
  },
  {
    id: "the-long-scarf",
    title: "The Long Scarf",
    level: "Beginner",
    translation: "My scarf is long. My little sister wraps one end around her neck. We look in the mirror together. When I walk, she walks too.",
    sentences: [
      "わたし:my の えりまき:scarf は ながい:long です。:is",
      "いもうと:little_sister が はし:end を くび:neck に まきます。:wraps",
      "ふたり:the_two_of_us で かがみ:mirror を みます。:look_in",
      "わたし:I が あるく:walk と、:when いもうと:little_sister も あるきます。:walks",
    ],
  },
  {
    id: "the-sound-of-beans",
    title: "The Sound of Beans",
    level: "Elementary",
    translation: "I put some beans in an empty box. My little brother closed the lid. When he shook the box, it made a funny sound. I sang along with the sound.",
    sentences: [
      "から:empty の はこ:box に まめ:beans を いれました。:put_in",
      "おとうと:little_brother が ふた:lid を しめました。:closed",
      "はこ:box を ふる:shake と、:when おもしろい:funny おと:sound が しました。:came_out",
      "わたし:I は その:that おと:sound に あわせて:in_time_with うたいました。:sang",
    ],
  },
  {
    id: "a-letter-under-the-bowl",
    title: "A Letter Under the Bowl",
    level: "Intermediate",
    translation: "At breakfast I saw some white paper sticking out from under my bowl. I pulled it out, and there was a drawing of a flower on it. My little sister was watching me from across the table. I smiled and thanked her.",
    sentences: [
      "あさごはん:breakfast の とき:time に おわん:bowl の した:under から:from しろい:white かみ:paper が のぞいていました。:was_sticking_out",
      "ひきぬく:pull_it_out と、:when はな:flower の え:picture が かいてありました。:was_drawn_there",
      "むかい:opposite_side で いもうと:little_sister が わたし:me を みていました。:was_watching",
      "わたし:I は わらって:smiled_and ありがとう:thank_you と いいました。:said",
    ],
  },
  {
    id: "a-pear-for-two",
    title: "A Pear for Two",
    level: "Beginner",
    translation: "There is one pear on the plate. My older sister cuts it in half. She gives me the bigger piece. We eat on the veranda.",
    sentences: [
      "おさら:plate の うえ:top に なし:pear が ひとつ:one あります。:there_is",
      "あね:my_older_sister が はんぶん:half に きります。:cuts",
      "おおきい:bigger ほう:piece を わたし:me に くれます。:gives",
      "ふたり:the_two_of_us で えんがわ:veranda で たべます。:eat",
    ],
  },
  {
    id: "the-snails-path",
    title: "The Snail’s Path",
    level: "Beginner",
    translation: "There is a snail on the wall. I go inside to get my little brother. When we come back, the snail is gone. A silvery line shines on the wall.",
    sentences: [
      "かべ:wall に かたつむり:snail が います。:there_is",
      "おとうと:my_little_brother を よび:call に いえ:house に はいります。:go_inside",
      "もどる:come_back と、:when かたつむり:snail は もう:any_longer いません。:is_not_there",
      "かべ:wall に ぎんいろ:silver の せん:line が ひかっています。:is_shining",
    ],
  },
  {
    id: "warm-mitten",
    title: "A Warm Mitten",
    level: "Elementary",
    translation: "My left hand was cold on the way home. I had left one mitten at school. My older brother held my left hand. By the time we got home, both hands were warm.",
    sentences: [
      "かえりみち:way_home で ひだりて:left_hand が つめたく:cold なりました。:became",
      "てぶくろ:mitten を かたほう:one_of_the_pair がっこう:school に わすれてきました。:had_left_behind",
      "あに:my_older_brother が わたし:my の ひだりて:left_hand を にぎってくれました。:held_for_me",
      "いえ:home に つく:arrive ころ:around_the_time に は りょうて:both_hands とも:both あたたかく:warm なっていました。:had_become",
    ],
  },
  {
    id: "the-paper-boat-race",
    title: "The Paper Boat Race",
    level: "Elementary",
    translation: "My friend and I made paper boats. We put them in a little stream. My boat got caught on a twig. My friend nudged the twig out of the way, and the two boats floated off together.",
    sentences: [
      "ともだち:friend と かみ:paper の ふね:boats を つくりました。:made",
      "ちいさな:small おがわ:stream に うかべました。:set_afloat",
      "わたし:my の ふね:boat が こえだ:twig に ひっかかりました。:got_caught",
      "ともだち:friend が こえだ:twig を どける:move_aside と、:when ふたつ:two の ふね:boats は いっしょ:together に ながれていきました。:floated_away",
    ],
  },
  {
    id: "a-wind-chime-at-dusk",
    title: "A Wind Chime at Dusk",
    level: "Intermediate",
    translation: "Grandpa hung a wind chime by the window. I sat there for a while, but it made no sound. Just as I stood up for dinner, a breeze came in. The chime rang once behind me.",
    sentences: [
      "そふ:my_grandfather が まどべ:window に ふうりん:wind_chime を つるしました。:hung",
      "しばらく:for_a_while そこ:there に すわっていました:was_sitting が、:but おと:sound は しませんでした。:did_not_come",
      "ゆうはん:dinner を たべ:eat に たちあがった:stood_up とき、:when かぜ:breeze が はいってきました。:came_in",
      "うしろ:behind_me で ふうりん:wind_chime が いちど:once だけ:only なりました。:rang",
    ],
  },
  {
    id: "the-sleepy-puppy",
    title: "The Sleepy Puppy",
    level: "Beginner",
    translation: "Our puppy is sleeping. One ear moves. I put its ball beside it. It opens one eye, then goes back to sleep.",
    sentences: [
      "うち:our_home の こいぬ:puppy が ねています。:is_sleeping",
      "かたほう:one_side の みみ:ear が うごきます。:moves",
      "わたし:I は そば:beside_it に まり:ball を おきます。:place",
      "こいぬ:puppy は かため:one_eye を あけて、:opens_and また:again ねます。:sleeps",
    ],
  },
  {
    id: "two-persimmons",
    title: "Two Persimmons",
    level: "Beginner",
    translation: "There are two persimmons on the table. One is a little soft. Grandpa peels that one. We eat it together with a spoon each.",
    sentences: [
      "つくえ:table の うえ:top に かき:persimmons が ふたつ:two あります。:there_are",
      "ひとつ:one は すこし:a_little やわらかい:soft です。:is",
      "そふ:my_grandfather が そちら:that_one の かわ:skin を むきます。:peels",
      "ふたり:both_of_us とも:each さじ:spoon で いっしょに:together たべます。:eat",
    ],
  },
  {
    id: "the-shadow-on-the-step",
    title: "The Shadow on the Step",
    level: "Elementary",
    translation: "I marked the tip of a shadow with a stone. I came back after lunch. The shadow had moved onto the steps. The stone was warm in the sun.",
    sentences: [
      "かげ:shadow の さき:tip に いし:stone を おきました。:placed",
      "ひるごはん:lunch の あと:after で もどりました。:came_back",
      "かげ:shadow は かいだん:steps の うえ:top に うつっていました。:had_moved",
      "ひなた:sunshine の いし:stone は あたたかかった:warm です。:was",
    ],
  },
  {
    id: "the-kitten-in-the-basket",
    title: "A Kitten in the Basket",
    level: "Elementary",
    translation: "I took the laundry in from the garden. The basket seemed heavier than usual. When I lifted a towel, I saw two little ears. A kitten was curled up underneath.",
    sentences: [
      "にわ:garden から:from せんたくもの:laundry を とりこみました。:brought_inside",
      "かご:basket が いつも:usual より:than おもく:heavy かんじました。:felt",
      "てぬぐい:hand_towel を めくる:lift と、:when ちいさな:little みみ:ears が ふたつ:two みえました。:were_visible",
      "した:underneath で こねこ:kitten が まるく:in_a_ball なっていました。:was_curled_up",
    ],
  },
  {
    id: "the-tea-shop-sign",
    title: "The Tea Shop Sign",
    level: "Intermediate",
    translation: "On my way home, I noticed that the tea shop sign was upside down. I told the woman at the shop. She laughed and turned it around. On the way past the next morning, I found myself tilting my head to look at it again.",
    sentences: [
      "かえりみち:way_home で おちゃや:tea_shop の かんばん:sign が さかさま:upside_down に なっている:being こと:fact に きがつきました。:noticed",
      "おみせ:shop の ひと:woman に その:that こと:matter を つたえました。:mentioned",
      "その:that ひと:woman は わらいながら:while_laughing かんばん:sign の むき:orientation を なおしました。:corrected",
      "つぎ:next の あさ:morning そこ:there を とおる:pass と、:when つい:without_thinking くび:neck を かしげて:tilted_and かんばん:sign を みました。:looked_at",
    ],
  },
];
