import Link from "next/link";
import { kanjiGroups } from "@/content/common-kanji";
import { toRomaji } from "@/lib/romaji";

export default function KanjiReference({ onQuiz }: { onQuiz: () => void }) {
  return (
    <>
      <div className="row">
        <p>Read each kanji in a word from a Minori story.</p>
        <button onClick={onQuiz}>Quiz me on kanji</button>
      </div>
      {kanjiGroups.map(group => (
        <section className="kana-section" key={group.title}>
          <h3>{group.title}</h3>
          <ul className="kanji-entries">
            {group.entries.map(({ character, meaning, word }) => (
              <li key={character}>
                <strong lang="ja">{character}</strong>
                <div>
                  <b>{meaning}</b>
                  <div><span lang="ja">{word.text}（{word.reading}）</span></div>
                  <div>{toRomaji(word.reading)} · {word.meaning}</div>
                  <Link href={`/kanji/${word.storyId}`}>{word.storyTitle}</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
