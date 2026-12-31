import { SITE_CONFIG } from '../data/site.js';
import { TEAM_MEMBERS_ORDERED } from '../data/team.js';
import { el } from '../utils/dom.js';
import { initRntmShader } from '../components/RntmShaderCanvas.js';

export function renderContactPage() {
  const smokeBg = el('div', { className: 'ew-smoke-bg', attrs: { 'aria-hidden': 'true' } });

  const defaultState = {
    name: '',
    email: '',
    org: '',
    type: 'Product Build',
    scope: 'New Idea / MVP',
    timeline: 'Flexible',
    message: '',
    website: '',
  };
  const state = { ...defaultState };
  let lastSubmitAt = 0;

  function createUnderlineField(labelText, key, { type = 'text', placeholder = '', required = false, autocomplete = 'off' } = {}) {
    const input =
      type === 'textarea'
        ? el('textarea', {
            className: 'ct-input ct-textarea',
            attrs: { id: `ct-${key}`, name: key, placeholder, rows: 3, ...(required ? { required: 'true' } : {}) },
          })
        : el('input', {
            className: 'ct-input',
            attrs: { id: `ct-${key}`, type, name: key, placeholder, autocomplete, ...(required ? { required: 'true' } : {}) },
          });

    input.addEventListener('input', () => {
      state[key] = input.value;
    });

    return el(
      'label',
      { className: 'ct-field' },
      el('span', { className: 'ct-field__label mono', text: labelText }),
      el('span', { className: 'ct-field__line' }, input)
    );
  }

  function createChipGroup(legendText, key, options) {
    const chips = options.map((opt) => {
      const radio = el('input', {
        className: 'ct-chip__radio',
        attrs: { type: 'radio', name: key, value: opt, ...(state[key] === opt ? { checked: 'true' } : {}) },
      });
      radio.addEventListener('change', () => {
        if (radio.checked) {
          state[key] = opt;
        }
      });
      return el(
        'label',
        { className: 'ct-chip' },
        radio,
        el('span', { className: 'ct-chip__in', text: opt })
      );
    });

    return el(
      'div',
      { className: 'ct-chips-block' },
      el('span', { className: 'ct-field__label mono', text: legendText }),
      el('div', { className: 'ct-chips' }, ...chips)
    );
  }

  const statusMsg = el('p', { className: 'ct-status mono', attrs: { role: 'status', 'aria-live': 'polite' } });

  const submitBtn = el(
    'button',
    { className: 'ct-submit', attrs: { type: 'submit' } },
    el('span', { className: 'ct-submit__fill', attrs: { 'aria-hidden': 'true' } }),
    el('span', { className: 'ct-submit__label', text: 'Send the brief →' })
  );
  const submitLabel = submitBtn.querySelector('.ct-submit__label');

  const honeypot = el('input', {
    className: 'ct-hp',
    attrs: {
      type: 'text',
      name: 'website',
      tabindex: '-1',
      autocomplete: 'off',
      'aria-hidden': 'true',
    },
    on: {
      input(e) {
        state.website = e.target.value;
      },
    },
  });

  const form = el(
    'form',
    { className: 'ct-form', attrs: { novalidate: 'true' } },
    honeypot,
    el(
      'fieldset',
      { className: 'ct-step' },
      el('legend', { className: 'ct-step__title', text: '01 / About you' }),
      createUnderlineField('Your name *', 'name', { placeholder: 'e.g. Aarav Sharma', required: true, autocomplete: 'name' }),
      createUnderlineField('Email address *', 'email', { type: 'email', placeholder: 'you@domain.com', required: true, autocomplete: 'email' }),
      createUnderlineField('Team / Organization', 'org', { placeholder: 'University, company, or solo', autocomplete: 'organization' })
    ),
    el(
      'fieldset',
      { className: 'ct-step' },
      el('legend', { className: 'ct-step__title', text: '02 / The project' }),
      createChipGroup('Collaboration type', 'type', [
        'Product Build',
        'Design & Frontend',
        'Full-Stack / Systems',
        'AI / Experimental',
        'General Inquiry',
      ]),
      createUnderlineField('Project details *', 'message', {
        type: 'textarea',
        placeholder: 'Tell us what you want to build...',
        required: true,
      })
    ),
    el(
      'fieldset',
      { className: 'ct-step' },
      el('legend', { className: 'ct-step__title', text: '03 / Scope & timing' }),
      createChipGroup('Primary focus', 'scope', ['New Idea / MVP', 'Collaboration', 'Feedback / Advice']),
      createChipGroup('Timeline', 'timeline', ['Immediate', '2–4 weeks', 'Flexible'])
    ),
    el(
      'div',
      { className: 'ct-step ct-step--submit' },
      submitBtn,
      statusMsg
    )
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const hpVal = (form.elements.website?.value ?? state.website).trim();
    if (hpVal) {
      statusMsg.classList.remove('is-error');
      statusMsg.textContent = "Brief sent! We'll get back to you soon.";
      form.reset();
      Object.assign(state, defaultState);
      return;
    }

    const now = Date.now();
    if (lastSubmitAt && now - lastSubmitAt < 15000) {
      statusMsg.classList.add('is-error');
      statusMsg.textContent = 'Please wait a few seconds before sending another brief.';
      return;
    }

    // Read directly from form elements so browser autofill values are always captured
    const nameVal = (form.elements.name?.value ?? state.name).trim();
    const emailVal = (form.elements.email?.value ?? state.email).trim();
    const orgVal = (form.elements.org?.value ?? state.org).trim();
    const msgVal = (form.elements.message?.value ?? state.message).trim();
    const typeVal = form.elements.type?.value || state.type;
    const scopeVal = form.elements.scope?.value || state.scope;
    const timelineVal = form.elements.timeline?.value || state.timeline;

    if (!nameVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) || !msgVal) {
      statusMsg.textContent = 'Please fill in your name, a valid email, and project details.';
      statusMsg.classList.add('is-error');
      return;
    }
    statusMsg.classList.remove('is-error');

    const payload = {
      name: nameVal,
      email: emailVal,
      org: orgVal,
      type: typeVal,
      scope: scopeVal,
      timeline: timelineVal,
      message: msgVal,
      website: '',
    };

    if (SITE_CONFIG.contactEndpoint) {
      submitBtn.disabled = true;
      submitLabel.textContent = 'Sending...';
      try {
        await fetch(SITE_CONFIG.contactEndpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
        lastSubmitAt = Date.now();
        statusMsg.textContent = "Brief sent! We'll get back to you soon.";
        form.reset();
        Object.assign(state, defaultState);
      } catch {
        statusMsg.classList.add('is-error');
        statusMsg.textContent = 'Could not send right now. Please try again or reach us via GitHub.';
      } finally {
        submitBtn.disabled = false;
        submitLabel.textContent = 'Send the brief →';
      }
      return;
    }

    const formatted = [
      `From: ${payload.name} (${payload.email})`,
      payload.org ? `Organization: ${payload.org}` : null,
      `Type: ${payload.type}`,
      `Scope: ${payload.scope}`,
      `Timeline: ${payload.timeline}`,
      '',
      payload.message,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      statusMsg.textContent = 'Brief copied to clipboard — paste into email or LinkedIn (endpoint not set yet).';
    } catch {
      statusMsg.textContent = 'Brief validated — reach us via GitHub or team LinkedIn below.';
    }
  });

  const activeChannels = (SITE_CONFIG.contactChannels || []).filter((ch) => Boolean(ch.href));

  const channels = el(
    'section',
    { className: 'ct-channels reveal' },
    el('h2', { className: 'ct-field__label mono', text: 'Direct channels' }),
    el(
      'div',
      { className: 'ct-channels__grid' },
      ...activeChannels.map((ch) => {
        const isMail = ch.href.startsWith('mailto:');
        const display = ch.href.replace(/^mailto:/, '').replace(/^https?:\/\//, '');
        return el(
          'a',
          {
            className: 'pj-contrib-item',
            attrs: {
              href: ch.href,
              ...(isMail ? {} : { target: '_blank', rel: 'noopener noreferrer' }),
            },
          },
          el('h3', { className: 'pj-contrib-name', text: `${ch.label}${isMail ? '' : ' ↗'}` }),
          el('p', { className: 'pj-contrib-role mono', text: display })
        );
      }),
      ...TEAM_MEMBERS_ORDERED.map((m) =>
        el(
          'a',
          { className: 'pj-contrib-item', attrs: { href: `/team/${m.slug}` } },
          el('h3', { className: 'pj-contrib-name', text: `${m.name} →` }),
          el('p', { className: 'pj-contrib-role', text: m.role })
        )
      )
    )
  );

  const page = el(
    'div',
    { className: 'ew-main ct-main' },
    smokeBg,
    el(
      'div',
      { className: 'container ew-main-inner' },
      el('a', { className: 'ew-back', text: '← Back to home', attrs: { href: '/' } }),
      el(
        'div',
        { className: 'ct-avail' },
        el('span', { className: 'rntm-red-dot', attrs: { 'aria-hidden': 'true' } }),
        'Open to new builds.'
      ),
      el(
        'header',
        { className: 'ew-hero ct-hero' },
        el('h1', { className: 'ew-title', text: "Let's talk" }),
        el('p', {
          className: 'ew-lede',
          text: 'Have a product idea, hackathon collaboration, or engineering challenge? Fill out the brief below or reach us directly through GitHub and our profiles.',
        })
      ),
      el('div', { className: 'ct-grid ct-grid--single' }, form),
      channels
    )
  );

  let cleanupSmoke = () => {};
  requestAnimationFrame(() => {
    cleanupSmoke = initRntmShader(smokeBg, { invert: true, intensity: 0.42 });
  });

  return {
    title: 'contact - runtime',
    description: 'Get in touch with Team Runtime for hackathon collaborations and project builds.',
    element: page,
    cleanup() {
      cleanupSmoke();
    },
  };
}
