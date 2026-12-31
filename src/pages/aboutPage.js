import { SITE_CONFIG } from '../data/site.js';
import { el } from '../utils/dom.js';
import { createRuntimeWordmark, createRuntimeMark } from '../components/brandMark.js';
import { wireMobileAccordion, createCarouselHint } from '../utils/appControls.js';

export function renderAboutPage() {
  const hero = el(
    'section',
    { className: 'ab-me' },
    el(
      'div',
      { className: 'container' },
      el('a', { className: 'ew-back ab-back', text: '← Back to home', attrs: { href: '/' } }),
      el(
        'h1',
        { className: 'ab-me__title' },
        createRuntimeWordmark({ className: 'rntm-inline-wordmark' }),
        ' ',
        createRuntimeMark({ className: 'rntm-inline-mark', circled: true }),
        ' - a developer and hackathon collective at Chitkara University.'
      ),
      el(
        'div',
        { className: 'ab-me__cols' },
        el(
          'div',
          {},
          el('p', {
            className: 'ab-me__p',
            text: "Runtime didn't begin with a plan, a name, or even a team. It began with three people who happened to share a classroom.",
          }),
          el(
            'p',
            { className: 'ab-me__p' },
            'When ',
            el('a', { className: 'ab-name-link', text: 'Sehjal Saxena', attrs: { href: '/team/sehjal-saxena' } }),
            ' and ',
            el('a', { className: 'ab-name-link', text: 'Sambhav Jain', attrs: { href: '/team/sambhav-jain' } }),
            ' first came to college, they barely knew each other. Sehjal had posted about participating in a hackathon, and Sambhav reached out with a simple question: ',
            el('em', { text: 'What all do you know?' }),
            ' What followed was the beginning of a collaboration built around curiosity and making things.'
          )
        ),
        el(
          'div',
          {},
          el(
            'p',
            { className: 'ab-me__p' },
            el('a', { className: 'ab-name-link', text: 'Deepak Rawat', attrs: { href: '/team/deepak-rawat' } }),
            ' entered the story during an entrepreneurship session at college, bringing the three together in a group named ',
            el('em', { text: 'Crazy Rich Chitkarians' }),
            '. Hackathons, shared challenges, and the excitement of building brought them closer into ',
            el('strong', { text: 'Runtime' }),
            '.'
          ),
          el('p', {
            className: 'ab-me__p',
            text: 'Three different beginnings, one shared instinct: to build, to experiment, and to turn ideas into things that actually work.',
          })
        )
      )
    )
  );

  const whatCards = el(
    'div',
    { className: 'ab-sv__texts' },
    [
      {
        title: 'Products & Experiences',
        desc: 'We build digital products that feel considered, work reliably, and solve problems worth caring about.',
      },
      {
        title: 'Applied Intelligence',
        desc: 'We explore how software, data, and machine learning can create systems that think beyond predefined workflows.',
      },
      {
        title: 'Experiments & Explorations',
        desc: 'From unconventional concepts to ambitious prototypes, we build to test possibilities, challenge assumptions, and see how far an idea can go.',
      },
    ].map((card) =>
      el(
        'div',
        { className: 'ab-sv__card reveal' },
        el('h2', { className: 'ab-sv__card-t', text: card.title }),
        el('p', { className: 'ab-sv__card-d', text: card.desc })
      )
    )
  );

  const whatWeDo = el(
    'section',
    { className: 'rntm-section rntm-dark ab-sv' },
    el(
      'div',
      { className: 'container' },
      el('div', { className: 'ab-sv__kicker mono', text: 'What we build' }),
      el(
        'div',
        { className: 'ab-sv__display' },
        'Products ',
        el('span', { className: 'ab-slash', text: '/' }),
        ' Intelligence ',
        el('span', { className: 'ab-slash', text: '/' }),
        ' Experiments'
      ),
      whatCards,
      createCarouselHint(whatCards, 3)
    )
  );

  const exploreCards = el(
    'div',
    { className: 'ab-sv__texts' },
    [
      {
        title: 'Curiosity Beyond Convention',
        desc: 'We look beyond familiar solutions, question how things work, and follow ideas that spark genuine curiosity.',
      },
      {
        title: 'Emerging Technology',
        desc: 'From intelligent systems to unconventional engineering, we explore technologies that open new ways to solve problems.',
      },
      {
        title: 'Uncharted Possibilities',
        desc: 'We venture into unfamiliar domains, experiment with new concepts, and discover what becomes possible when curiosity meets code.',
      },
    ].map((card) =>
      el(
        'div',
        { className: 'ab-sv__card reveal' },
        el('h2', { className: 'ab-sv__card-t', text: card.title }),
        el('p', { className: 'ab-sv__card-d', text: card.desc })
      )
    )
  );

  const toolsSection = el(
    'section',
    { className: 'rntm-section rntm-dark ab-sv' },
    el(
      'div',
      { className: 'container' },
      el('div', { className: 'ab-sv__kicker mono', text: 'What We Explore' }),
      el(
        'div',
        { className: 'ab-sv__display' },
        'Curiosity ',
        el('span', { className: 'ab-slash', text: '/' }),
        ' Emerging Technology ',
        el('span', { className: 'ab-slash', text: '/' }),
        ' New Possibilities'
      ),
      exploreCards,
      createCarouselHint(exploreCards, 3)
    )
  );

  const stepsSection = el(
    'section',
    { className: 'rntm-section rntm-dark ab-steps' },
    el(
      'div',
      { className: 'container' },
      el('div', { className: 'ab-sv__kicker mono', text: 'How we work' }),
      el(
        'div',
        { className: 'ab-steps__grid' },
        [
          { num: '01', title: 'Explore', desc: 'Start with a problem worth solving, free of hype or unnecessary complexity.' },
          { num: '02', title: 'Design', desc: 'Shape the interface, information hierarchy, and user experience with intent.' },
          { num: '03', title: 'Build', desc: 'Write clean, readable code in Kotlin, Swift, Python, or Vanilla JS/CSS.' },
          { num: '04', title: 'Ship', desc: 'Test against real scenarios, measure outcomes, and release working software.' },
        ].map((s) =>
          el(
            'div',
            { className: 'ab-step reveal' },
            el('span', { className: 'ab-step__num', text: s.num }),
            el('h3', { className: 'ab-step__t', text: s.title }),
            el('p', { className: 'ab-step__d', text: s.desc })
          )
        )
      )
    )
  );

  const briefRows = [
    {
      q: 'Collective',
      a: 'Three builders - Sehjal Saxena, Sambhav Jain, and Deepak Rawat - with different strengths and a shared drive to create.',
    },
    {
      q: 'Identity',
      a: 'An independent developer collective exploring ideas at the intersection of software, design, and emerging technology.',
    },
    {
      q: 'Focus',
      a: 'Digital experiences, intelligent systems, experimental engineering, and unconventional projects.',
    },
    {
      q: 'Perspective',
      a: 'We look beyond familiar solutions, question established patterns, and explore what technology can make possible.',
    },
    {
      q: 'Culture',
      a: 'Collaborative by nature, experimental by instinct, and driven by the freedom to explore ideas beyond the obvious.',
    },
  ];

  const briefList = el(
    'dl',
    { className: 'sv-faq__list' },
    briefRows.map((row) =>
      el(
        'div',
        { className: 'sv-faq__row reveal' },
        el('dt', { className: 'sv-faq__q', text: row.q }),
        el('dd', { className: 'sv-faq__a', text: row.a })
      )
    )
  );
  wireMobileAccordion(briefList, '.sv-faq__row', '.sv-faq__q', { defaultOpenIndex: 0 });

  const briefSection = el(
    'section',
    { className: 'rntm-section rntm-dark sv-faq' },
    el(
      'div',
      { className: 'container' },
      el('h2', { className: 'rntm-h2-sm', style: 'margin-bottom: 3rem;', text: 'Runtime in Brief' }),
      briefList,
      el(
        'div',
        { className: 'ab-design-link-wrap' },
        el('a', {
          className: 'ab-design-link',
          text: 'Read the story behind this design →',
          attrs: { href: '/design' },
        })
      )
    )
  );

  const cta = el(
    'section',
    { className: 'ab-cta' },
    el(
      'div',
      { className: 'container ab-cta__grid' },
      el('h2', { className: 'ab-cta__title', text: 'Have a project or hackathon idea in mind?' }),
      el(
        'div',
        { className: 'ab-cta__side' },
        el('p', {
          className: 'ab-cta__sub',
          text: 'Always open to building meaningful software and collaborating.',
        }),
        el(
          'a',
          { className: 'ab-cta__go', attrs: { href: '/contact' } },
          el('span', { className: 'ab-cta__fill', attrs: { 'aria-hidden': 'true' } }),
          el('span', { className: 'ab-cta__label', text: 'Get in touch →' })
        )
      )
    )
  );

  const page = el('div', { className: 'ab-page' }, hero, whatWeDo, toolsSection, stepsSection, briefSection, cta);

  return {
    title: 'about - runtime',
    description: 'The story behind Team Runtime, what we believe, and how we build.',
    element: page,
  };
}
