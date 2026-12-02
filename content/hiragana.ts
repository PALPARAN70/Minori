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
];
