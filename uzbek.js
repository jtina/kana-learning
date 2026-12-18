import { html, Component } from './vendor/htm-preact.js';

export const uzTabs = [
  ['grammar', 'Aa', 'Grammar'], ['quiz', '?', 'Quiz'],
  ['phrases', '…', 'Phrases'], ['words', 'Oʻ', 'Words'],
];

// Each lesson pairs a worked example with a separate transfer question.
// The first option is correct before shuffling.
const lessons = [
  ['Word order', 'A neutral sentence usually puts the verb last. Start with who, then what, then the action.',
    'Men choy ichaman.', 'I drink tea.', 'I drink water.', 'Men suv ichaman.', 'Men suv ichasiz.', 'Men choy ichaman.'],
  ['Plurals · -lar', 'Add -lar to make a noun plural. After a number, usually keep the noun singular.',
    'kitob → kitoblar', 'book → books', 'Two books', 'Ikki kitob', 'Ikki kitoblar', 'Bir kitob'],
  ['Location · -da', 'Attach -da to a place to say where someone or something is.',
    'Kitob uyda.', 'The book is at home.', 'The book is at school.', 'Kitob maktabda.', 'Kitob maktabga.', 'Kitob maktabdan.'],
  ['Destination · -ga', 'Use -ga for movement toward a place. After k or q, the ending usually becomes -ka or -qa.',
    'Men maktabga boraman.', 'I go to school.', 'I go home.', 'Men uyga boraman.', 'Men uydan boraman.', 'Men maktabga boraman.'],
  ['Origin · -dan', 'Add -dan to show a starting point. Compare uyda (at home) with uydan (from home).',
    'Men uydan keldim.', 'I came from home.', 'I came from school.', 'Men maktabdan keldim.', 'Men maktabga keldim.', 'Men uydan keldim.'],
  ['Yes or no · -mi', 'For a simple yes-or-no question, attach -mi to the predicate, after the personal ending.',
    'Siz choy ichasizmi?', 'Do you drink tea?', 'Do you drink water?', 'Siz suv ichasizmi?', 'Siz suv ichasiz.', 'Siz choy ichasizmi?'],
  ['Possession · -(i)m', 'To say “my”, add -im after a consonant or -m after a vowel.',
    'kitobim · onam', 'my book · my mother', 'My house', 'Uyim', 'Uylar', 'Uyda'],
  ['Specific objects · -ni', 'Use -ni for a specific direct object. Compare kitob (a book) with kitobni (the book).',
    'Men kitobni o‘qiyman.', 'I read the book.', 'I drink the tea.', 'Men choyni ichaman.', 'Men suvni ichaman.', 'Men choydan ichaman.'],
];

const words = [
  ['men','I'], ['siz','you (polite or plural)'], ['uy','house / home'], ['maktab','school'],
  ['kitob','book'], ['ona','mother'], ['choy','tea'], ['suv','water'], ['non','bread'],
  ['bir','one'], ['ikki','two'], ['uch','three'], ['ichmoq','to drink'], ['bormoq','to go'],
  ['kelmoq','to come'], ['o‘qimoq','to read / study'],
];
const phrases = [
  ['Assalomu alaykum!', 'Hello!'], ['Yaxshimisiz?', 'How are you?'], ['Yaxshi, rahmat.', 'Fine, thank you.'],
  ['Kechirasiz.', 'Excuse me.'], ['Tushunmadim.', 'I didn’t understand.'], ['Sekinroq gapiring, iltimos.', 'Please speak more slowly.'],
  ['Bu qancha turadi?', 'How much does this cost?'], ['Menga suv bering, iltimos.', 'Please give me water.'],
  ['Hojatxona qayerda?', 'Where is the restroom?'], ['Xayr!', 'Goodbye!'],
];

function question(index) {
  const options = lessons[index].slice(5);
  const position = Math.floor(Math.random() * options.length);
  [options[0], options[position]] = [options[position], options[0]];
  return { index, options, answer: null };
}

export class Uzbek extends Component {
  state = { ...question(0), score: 0 };

  quiz() {
    const { index, options, answer, score } = this.state;
    if (index === lessons.length) return html`
      <article><h2>${score} of ${index} correct</h2>
        <button onClick=${() => this.setState({ ...question(0), score: 0 })}>Try again</button>
      </article>`;
    const [title, rule, , , prompt, correct] = lessons[index];
    const choose = choice => {
      if (this.state.answer !== null) return;
      this.setState({ answer: choice, score: score + Number(choice === correct) });
      if (index + 1 === lessons.length) this.props.finish(score + Number(choice === correct));
    };
    return html`<article>
      <small>${index + 1} of ${lessons.length} · ${title}</small>
      <h2>${prompt}</h2>
      ${options.map(option => html`
        <button lang="uz" disabled=${answer !== null} onClick=${() => choose(option)}
          class=${!answer ? '' : option === correct ? 'right' : option === answer ? 'wrong' : ''}>${option}</button>`)}
      <div role="status">${answer && html`
        <p><strong>${answer === correct ? 'Correct!' : 'Answer'} <span lang="uz">${correct}</span></strong></p>
        <p>${rule}</p>`}</div>
      ${answer && html`<button class="next" onClick=${() => this.setState(
        index + 1 === lessons.length ? { index: lessons.length } : question(index + 1)
      )}>${index + 1 === lessons.length ? 'See score' : 'Next question'}</button>`}
    </article>`;
  }

  render({ tab, start, best }) {
    const grammar = tab === 'grammar', quiz = tab === 'quiz';
    const items = grammar ? lessons : tab === 'words' ? words : phrases;
    return html`<div class="page uz">
      <header><small>O‘zbek tili · Beginner</small>
        <h1>${uzTabs.find(([id]) => id === tab)[2]}</h1>
        ${grammar && html`<button class="next" onClick=${start}>Practice grammar →</button>`}
        ${quiz && html`<span>Choose the matching translation. ${best != null && html`Best score · ${best}/${lessons.length}`}</span>`}
      </header>
      ${quiz ? this.quiz() : html`<div class="uz-grid">
        ${items.map(([a, b, example, translation], i) => html`<article>
          ${grammar && html`<small>Lesson ${i + 1}</small><h2>${a}</h2><p>${b}</p>`}
          <strong lang="uz">${example || a}</strong>
          <div>${translation || b}</div>
        </article>`)}
      </div>`}
    </div>`;
  }
}
