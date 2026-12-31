import { el } from '../utils/dom.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';
import { createRuntimeWordmark } from '../components/brandMark.js';
import { mountInlineBootPreview } from '../components/BootIntro.js';
import { PROJECTS } from '../data/projects.js';
import { TEAM_MEMBERS } from '../data/team.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { createMobileTabBar } from '../utils/appControls.js';

function createChapterHead(num, title, subtitle) {
  return el(
    'header',
    { className: 'ds-ch-head' },
    el('span', { className: 'ds-ch-num mono', text: num }),
    el('h2', { className: 'ds-ch-title', text: title }),
    subtitle ? el('p', { className: 'ds-ch-sub', text: subtitle }) : null
  );
}

function createParagraphs(lines) {
  return el(
    'div',
    { className: 'ds-prose' },
    ...lines.map((line) => el('p', { className: 'ds-p', text: line }))
  );
}

export function renderDesignPage() {
  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });
  const smokeWindow = el('div', { className: 'ds-smoke-canvas', attrs: { 'aria-hidden': 'true' } });

  const hero = el(
    'header',
    { className: 'ew-hero ds-hero' },
    el('h1', { className: 'ew-title ds-hero-title', text: 'The Story Behind Our Design' }),
    el(
      'div',
      { className: 'ds-hero-lede' },
      el('p', {
        className: 'ds-p',
        text: "When we started designing the Runtime portfolio, we didn't want to make just another developer website. We wanted something that had its own personality, something that felt like us. Every visual element, animation, and small interaction was an opportunity to express a part of our identity. Some decisions were purely aesthetic, while others had a meaning attached to them.",
      }),
      el('p', {
        className: 'ds-p ds-p-muted',
        text: "Here's the thinking behind some of the details you'll notice throughout the website.",
      })
    )
  );

  const firePreview = el(
    'div',
    { className: 'ds-fire-preview', attrs: { 'aria-hidden': 'true' } },
    createRuntimeWordmark({ muted: false, className: 'ds-fire-wordmark' })
  );

  let inlineBoot = { replay() {}, destroy() {} };

  const replayBtn = el('button', {
    className: 'ds-replay-btn',
    text: 'Play again',
    attrs: { type: 'button' },
  });
  replayBtn.addEventListener('click', () => {
    inlineBoot.replay();
  });

  const fireSection = el(
    'section',
    { className: 'ds-chapter reveal', attrs: { id: 'fire' } },
    createChapterHead('01', 'The Fire', 'Let the Work Speak.'),
    el(
      'div',
      { className: 'ds-split' },
      createParagraphs([
        "The first thing you see when opening our website is the burning fire in the boot animation. And no, it's not there just because fire looks cool.",
        'The idea behind it is pretty simple. Team Runtime spends its time building things, participating in hackathons, experimenting with ideas, and constantly trying to achieve more. All that work, effort, and those achievements are what fuel the fire.',
        "There's also a little rebellious meaning behind it. The fire represents the jealousy of people who watch others build and achieve things. While some people spend their time hating, we spend ours working. Let them burn. We'll keep building.",
        "It's a little bold, maybe a little arrogant, but that's exactly the attitude we wanted to capture. We would rather let our work speak for us.",
      ]),
      el(
        'div',
        { className: 'ds-artifact ds-fire-card' },
        firePreview,
        el(
          'div',
          { className: 'ds-artifact-foot' },
          el('span', { className: 'ds-artifact-cap mono', text: 'Opening burn animation' }),
          replayBtn
        )
      )
    )
  );

  const smokeSection = el(
    'section',
    { className: 'ds-chapter reveal', attrs: { id: 'smoke' } },
    createChapterHead('02', 'The Smoke', 'Even After the Fire, Something Remains.'),
    el(
      'div',
      { className: 'ds-split ds-split--rev' },
      el(
        'div',
        { className: 'ds-artifact ds-smoke-card' },
        smokeWindow,
        el(
          'div',
          { className: 'ds-artifact-foot' },
          el('span', { className: 'ds-artifact-cap mono', text: 'Live smoke background' })
        )
      ),
      createParagraphs([
        "Once the boot animation finishes, the fire disappears, but the smoke doesn't.",
        "You'll notice it continuing onto the landing page and appearing throughout the other pages of the website. This was intentional. We didn't want the fire animation to feel like an isolated opening effect that ends and is immediately forgotten.",
        "The smoke creates a connection between the boot animation and the rest of the website. The fire may have disappeared, but its presence is still felt. It's almost like the work we've done leaves something behind, even after the moment has passed.",
        'It also helps maintain the overall atmosphere of the website, making the transition from the boot animation to the actual content feel more connected.',
      ])
    )
  );

  const ulBoxComplete = el(
    'div',
    { className: 'ds-ul-box' },
    el('span', { className: 'ds-ul-label mono', text: 'Complete underline' }),
    el(
      'div',
      { className: 'ds-ul-samples' },
      el('a', { className: 'rntm-nav-link is-active ds-ul-link', text: 'home', attrs: { href: '/' } }),
      el(
        'a',
        { className: 'rntm-nav-link is-active ds-ul-link', attrs: { href: '/team' } },
        'team',
        el('sup', { className: 'rntm-nav-count', text: `(${TEAM_MEMBERS.length})` })
      ),
      el('a', { className: 'rntm-nav-link is-active ds-ul-link', text: 'about', attrs: { href: '/about' } })
    ),
    el('p', {
      className: 'ds-ul-note',
      text: 'Line runs cleanly under the full label, including the count on team.',
    })
  );

  const ulBoxIncomplete = el(
    'div',
    { className: 'ds-ul-box is-unfinished' },
    el('span', { className: 'ds-ul-label mono', text: 'Intentionally incomplete' }),
    el(
      'div',
      { className: 'ds-ul-samples' },
      el(
        'a',
        { className: 'rntm-nav-link is-active ds-ul-link', attrs: { href: '/work' } },
        'work',
        el('sup', { className: 'rntm-nav-count', text: `(${PROJECTS.length})` })
      ),
      el(
        'a',
        { className: 'rntm-nav-link is-active ds-ul-link', attrs: { href: '/achievements' } },
        'achievements',
        el('sup', { className: 'rntm-nav-count', text: `(${ACHIEVEMENTS.length})` })
      )
    ),
    el('p', {
      className: 'ds-ul-note',
      text: 'Stops short before the superscript count. Still in progress.',
    })
  );

  const ulTabs = createMobileTabBar(['Complete', 'Incomplete'], [ulBoxComplete, ulBoxIncomplete]);
  const underlineSpecimen = el('div', { className: 'ds-underline-grid' }, ulBoxComplete, ulBoxIncomplete);

  const underlineSection = el(
    'section',
    { className: 'ds-chapter reveal', attrs: { id: 'underline' } },
    createChapterHead('03', 'The Underline', "We're Still Far From Done."),
    ulTabs,
    underlineSpecimen,
    el(
      'div',
      { className: 'ds-prose ds-prose--cols' },
      el(
        'div',
        { className: 'ds-prose' },
        el('p', { className: 'ds-p', text: "There's another small detail in the navbar that you might not notice immediately." }),
        el(
          'p',
          { className: 'ds-p' },
          'Whenever you navigate to a page, an underline appears beneath its name to indicate which page you are currently viewing. For most pages, this underline is complete. However, ',
          el('strong', { text: 'Work' }),
          ' and ',
          el('strong', { text: 'Achievements' }),
          ' are different. Their underlines are intentionally incomplete.'
        ),
        el('p', { className: 'ds-p', text: 'Why?' }),
        el('p', { className: 'ds-p', text: "Because we don't consider either of them finished." })
      ),
      el(
        'div',
        { className: 'ds-prose' },
        el('p', {
          className: 'ds-p',
          text: 'The work we have done so far is only a part of what we want to accomplish. There are still countless ideas we want to explore, projects we want to build, competitions we want to participate in, and achievements we want to add to our journey.',
        }),
        el('p', {
          className: 'ds-p',
          text: 'Those incomplete underlines represent exactly that. Our work is still in progress, and our achievements are nowhere near their final destination.',
        }),
        el('p', {
          className: 'ds-p',
          text: "We could have made all the underlines identical, but leaving these two unfinished felt more meaningful. It's a small reminder to ourselves that there's still a long way to go.",
        })
      )
    )
  );

  const uiuxSection = el(
    'section',
    { className: 'ds-chapter reveal', attrs: { id: 'craft' } },
    createChapterHead('04', 'The UI/UX', 'Unfinished Journey, Finished Experience.'),
    el(
      'div',
      { className: 'ds-prose ds-prose--cols ds-prose--flush' },
      createParagraphs([
        "Now, there's an interesting contrast here.",
        "While we've intentionally left certain visual elements incomplete to represent our journey, we didn't want the actual website to feel unfinished in any way.",
        'The rest of the UI and UX has been designed and refined to feel polished, consistent, and complete. From the layouts and typography to the animations, transitions, spacing, hover effects, and smaller interactions, we wanted every part of the website to feel intentional.',
      ]),
      createParagraphs([
        "We paid attention to the details because we believe that small things make a huge difference in how someone experiences a product. We didn't want visitors to feel like they were navigating a rough portfolio or a collection of unfinished experiments. We wanted it to feel like an actual product, something that was carefully designed, built, and refined.",
        "The idea is that while our journey as a team is still incomplete, the experience we're presenting to the world shouldn't be.",
      ])
    )
  );

  const closeSection = el(
    'section',
    { className: 'ds-close reveal', attrs: { id: 'idea' } },
    el('span', { className: 'ds-ch-num mono', text: '05' }),
    el('h2', { className: 'ds-close-head', text: "So, What's the Whole Idea?" }),
    el(
      'div',
      { className: 'ds-prose ds-close-prose' },
      el('p', { className: 'ds-p', text: 'When you put everything together, the design starts making a little more sense.' }),
      el('p', {
        className: 'ds-p',
        text: "The fire represents our attitude and the work that fuels us. The smoke carries that presence throughout the website. The incomplete underlines remind us that we haven't achieved everything we set out to achieve. And the polished UI/UX represents the standard we hold ourselves to, even while we're still figuring things out and growing as developers.",
      }),
      el('p', {
        className: 'ds-p',
        text: "We didn't want to make every element meaningful just for the sake of it. But where we could add a little thought behind a design decision, we did.",
      }),
      el('p', {
        className: 'ds-p',
        text: "At the end of the day, this website is more than just a place to showcase our projects. It's a small representation of who we are, how we think, and where we're headed.",
      })
    ),
    el('p', {
      className: 'ds-thesis',
      text: "We've built a lot. We've achieved a few things. But we're nowhere near done.",
    }),
    el('p', {
      className: 'ds-p ds-p-muted ds-coda',
      text: "And that's exactly how we want it.",
    }),
    el(
      'div',
      { className: 'ds-close-links' },
      el('a', { className: 'ds-link-primary', text: 'Explore work', attrs: { href: '/work' } }),
      el('a', { className: 'ds-link-quiet', text: 'See achievements', attrs: { href: '/achievements' } }),
      el('a', { className: 'ds-link-quiet', text: 'Meet the team', attrs: { href: '/team' } })
    )
  );

  const page = el(
    'div',
    { className: 'ew-main ds-page' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      el('a', { className: 'ew-back', text: '← Back to home', attrs: { href: '/' } }),
      hero,
      fireSection,
      smokeSection,
      underlineSection,
      uiuxSection,
      closeSection
    )
  );

  let cleanupSmoke = () => {};
  let cleanupWindow = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
    cleanupWindow = initRntmShader(smokeWindow, { invert: false, intensity: 0.95 });
    inlineBoot = mountInlineBootPreview(firePreview, { autoStart: true });
  });

  return {
    title: 'design story - runtime',
    description: 'The thinking behind the fire, smoke, incomplete underlines, and interface design of Team Runtime.',
    element: page,
    cleanup() {
      cleanupSmoke();
      cleanupWindow();
      inlineBoot.destroy();
    },
  };
}
