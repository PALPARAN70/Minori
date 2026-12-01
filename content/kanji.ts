import type { Story } from "@/lib/types";

/** Kanji words are written "漢字/かんじ:meaning" so the reading is known. */
export const kanjiStories: Story[] = [
  {
    id: "my-day",
    title: "My Day",
    level: "Beginner",
    translation: "I wake up at six o’clock every morning. I go to school. I study Japanese with my friends. Today the weather is good.",
    sentences: [
      "私/わたし:I は 毎朝/まいあさ:every_morning 六時/ろくじ:six_o’clock に 起きます/おきます。:wake_up",
      "学校/がっこう:school へ 行きます/いきます。:go",
      "友達/ともだち:friend と 日本語/にほんご:Japanese を 勉強します/べんきょうします。:study",
      "今日/きょう:today は 天気/てんき:weather が いい:good です。:is",
    ],
  },
  {
    id: "going-to-tokyo",
    title: "Going to Tokyo",
    level: "Elementary",
    translation: "Last week I went to Tokyo with my family. It took two hours by train. Tokyo is a big town with many people. The night view was very beautiful.",
    sentences: [
      "先週/せんしゅう:last_week 家族/かぞく:family と 東京/とうきょう:Tokyo へ 行きました/いきました。:went",
      "電車/でんしゃ:train で 二時間/にじかん:two_hours かかりました。:it_took",
      "東京/とうきょう:Tokyo は 人/ひと:people が 多くて/おおくて、:many_(and) 大きい/おおきい:big 町/まち:town です。:is",
      "夜/よる:night の 景色/けしき:view は とても:very 美しかった/うつくしかった:beautiful です。:was",
    ],
  },
  {
    id: "my-family",
    title: "My Family",
    level: "Beginner",
    translation: "My family has four people. My father works at a company. My mother is a teacher. My younger brother is an elementary school student.",
    sentences: [
      "私/わたし:I の 家族/かぞく:family は 四人/よにん:four_people です。:is",
      "父/ちち:father は 会社/かいしゃ:company で 働きます/はたらきます。:work",
      "母/はは:mother は 先生/せんせい:teacher です。:is",
      "弟/おとうと:younger_brother は 小学生/しょうがくせい:elementary_student です。:is",
    ],
  },
  {
    id: "at-the-station",
    title: "At the Station",
    level: "Beginner",
    translation: "The station is near my school. I ride the train every day. In the morning there are many people. I meet my friend at the station.",
    sentences: [
      "駅/えき:station は 学校/がっこう:school の 近く/ちかく:near に あります。:is",
      "毎日/まいにち:every_day 電車/でんしゃ:train に 乗ります/のります。:ride",
      "朝/あさ:morning は 人/ひと:people が 多い/おおい:many です。:is",
      "駅/えき:station で 友達/ともだち:friend に 会います/あいます。:meet",
    ],
  },
  {
    id: "rainy-weather",
    title: "Rainy Weather",
    level: "Elementary",
    translation: "It is raining today. Next week it will probably be sunny. In spring there are many warm days. I like winter more than summer.",
    sentences: [
      "今日/きょう:today は 雨/あめ:rain が 降って/ふって:fall います。:is",
      "来週/らいしゅう:next_week は 晴れる/はれる:be_sunny でしょう。:probably",
      "春/はる:spring は 暖かい/あたたかい:warm 日/ひ:days が 多い/おおい:many です。:is",
      "私/わたし:I は 夏/なつ:summer より:than 冬/ふゆ:winter が 好き/すき:like です。:is",
    ],
  },
  {
    id: "part-time-job",
    title: "A Part-time Job",
    level: "Elementary",
    translation: "I work at a shop on weekends. Many of the customers are kind people. The work is hard, but it is very fun.",
    sentences: [
      "私/わたし:I は 週末/しゅうまつ:weekends に 店/みせ:shop で 働いて/はたらいて:work います。:am",
      "お客様/おきゃくさま:customers は 親切/しんせつ:kind な:(linking_adjective) 人/ひと:people が 多い/おおい:many です。:are",
      "仕事/しごと:work は 大変/たいへん:hard です:is が、:but",
      "とても:very 楽しい/たのしい:fun です。:is",
    ],
  },
  {
    id: "study-abroad",
    title: "Studying Abroad",
    level: "Intermediate",
    translation: "Next year I will study abroad in Japan. I want to study Japanese and learn about Japanese culture. I want to make many friends. In the future I want to become an interpreter.",
    sentences: [
      "来年/らいねん:next_year 日本/にほん:Japan へ 留学/りゅうがく:study_abroad します。:do",
      "日本語/にほんご:Japanese を 勉強/べんきょう:study して、:do_(and) 日本/にほん:Japan の 文化/ぶんか:culture を 知りたい/しりたい:want_to_know です。:is",
      "友達/ともだち:friends を たくさん:many 作りたい/つくりたい:want_to_make です。:is",
      "将来/しょうらい:future は 通訳/つうやく:interpreter に なりたい:want_to_become です。:is",
    ],
  },
  {
    id: "at-the-library",
    title: "At the Library",
    level: "Intermediate",
    translation: "The library is quiet and has many books. I go there every Sunday. I will return the book I borrowed next week. I want to borrow one more.",
    sentences: [
      "図書館/としょかん:library は 静か/しずか:quiet で、:and 本/ほん:books が たくさん:many あります。:there_are",
      "私/わたし:I は 毎週/まいしゅう:every_week 日曜日/にちようび:Sunday に 行きます/いきます。:go",
      "借りた/かりた:borrowed 本/ほん:book は 来週/らいしゅう:next_week 返します/かえします。:return",
      "もう:another 一冊/いっさつ:one_book 借りたい/かりたい:want_to_borrow です。:is",
    ],
  },
];
