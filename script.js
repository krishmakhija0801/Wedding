(() => {
  'use strict';

  const DEFAULT_CONFIG = {
    eventType: 'Wedding Invitation',
    eyebrowCover: 'A double celebration of love',
    coverCaption: 'Two love stories. One unforgettable celebration.',
    couples: [
      {
        first: 'Ashish',
        second: 'Alka',
        logo: 'assets/logo-ashish-alka.jpg',
        logoAlt: 'Ashish and Alka wedding emblem'
      },
      {
        first: 'Rakesh',
        second: 'Manisha',
        logo: 'assets/logo-rakesh-manisha.jpg',
        logoAlt: 'Rakesh and Manisha wedding emblem'
      }
    ],
    names: { first: 'Ashish', second: 'Alka' },
    date: '2027-01-20',
    celebrationDates: [19, 20],
    time: '10:00',
    durationHours: 14,
    timeZone: 'Asia/Kolkata',
    timeZoneLabel: 'IST',
    language: 'en-IN',
    venue: {
      name: 'Hotel Infinity',
      city: 'Jalgaon',
      address: 'Jalgaon, Maharashtra, India',
      mapUrl: 'https://maps.app.goo.gl/dHCAQ4nEgy9KEyx67',
      embedUrl: ''
    },
    letter: {
      greeting: 'Dear Family & Friends,',
      body: 'With hearts overflowing with joy, we invite you to celebrate two cherished unions together. Your presence, warmth, and blessings will make every moment of our festivities truly unforgettable.',
      signoff: 'With love and warmth,',
      signature: 'Ashish & Alka · Rakesh & Manisha'
    },
    schedule: [],
    closing: "Every great story has a favorite chapter—and ours begins this January. With the blessings of our families, we invite you to join us as we celebrate love, laughter, and a lifetime together. It wouldn't be the same without you. Save the date, bring your blessings, and get ready to celebrate with us!",
    closingFooter: 'Made with love, for the people we love.'
  };

  const rawCfg = window.INVITATION_CONFIG || {};
  const cfg = {
    ...DEFAULT_CONFIG,
    ...rawCfg,
    names: { ...DEFAULT_CONFIG.names, ...(rawCfg.names || {}) },
    couples: Array.isArray(rawCfg.couples) && rawCfg.couples.length
      ? rawCfg.couples
      : [{ ...DEFAULT_CONFIG.names, ...(rawCfg.names || {}) }],
    celebrationDates: Array.isArray(rawCfg.celebrationDates) && rawCfg.celebrationDates.length
      ? rawCfg.celebrationDates
      : DEFAULT_CONFIG.celebrationDates,
    schedule: Array.isArray(rawCfg.schedule) ? rawCfg.schedule : [],
    venue: { ...DEFAULT_CONFIG.venue, ...(rawCfg.venue || {}) },
    letter: { ...DEFAULT_CONFIG.letter, ...(rawCfg.letter || {}) }
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReducedMotion = () => reducedMotionQuery.matches;

  const [yearNum, monthNum, dayNum] = cfg.date.split('-').map(Number);
  const [eventHour, eventMinute] = (cfg.time || '20:00').split(':').map(Number);
  const timeZone = cfg.timeZone || 'Asia/Kolkata';
  const durationHours = Number(cfg.durationHours) || 3;

  function getZoneOffsetMs(tz, utcGuessMs) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).formatToParts(new Date(utcGuessMs));
      const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
      const h = map.hour === '24' ? 0 : Number(map.hour);
      const asUtc = Date.UTC(
        Number(map.year),
        Number(map.month) - 1,
        Number(map.day),
        h,
        Number(map.minute),
        Number(map.second)
      );
      return asUtc - utcGuessMs;
    } catch (_) {
      // Fallback to IST (+05:30)
      return 5.5 * 60 * 60 * 1000;
    }
  }

  const naiveUtc = Date.UTC(yearNum, monthNum - 1, dayNum, eventHour, eventMinute, 0);
  const offsetMs = getZoneOffsetMs(timeZone, naiveUtc);
  const targetUtc = naiveUtc - offsetMs;
  const eventEndUtc = targetUtc + durationHours * 60 * 60 * 1000;
  const eventInstant = new Date(targetUtc);

  function formatInZone(options) {
    return new Intl.DateTimeFormat(cfg.language || 'en-IN', {
      timeZone,
      ...options
    }).format(eventInstant);
  }

  function formatTime(hour, minute) {
    const d = new Date(Date.UTC(2000, 0, 1, hour, minute));
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(d);
  }

  function setText(selector, value) {
    $$(selector).forEach(el => {
      el.textContent = value ?? '';
    });
  }

  function populateContent() {
    const couples = cfg.couples;
    const coupleLabels = couples.map(c => `${c.first} & ${c.second}`);
    const fullNames = coupleLabels.join(' · ');
    const longDate = formatInZone({ day: 'numeric', month: 'long', year: 'numeric' });
    const monthYear = formatInZone({ month: 'long', year: 'numeric' });
    const monthShort = formatInZone({ month: 'short' });
    const monthOnly = formatInZone({ month: 'long' }).toUpperCase();
    const yearOnly = formatInZone({ year: 'numeric' });
    const dayPadded = String(dayNum).padStart(2, '0');
    const sortedDays = [...new Set(cfg.celebrationDates)].sort((a, b) => a - b);
    const dayRangeText = sortedDays.length > 1
      ? `${sortedDays[0]} – ${sortedDays[sortedDays.length - 1]}`
      : String(dayNum);
    const dateRangeLong = `${dayRangeText} ${monthYear}`;
    const dateRangeShort = `${dayRangeText} ${monthShort} ${yearNum}`;
    const numericDate = `${sortedDays.map(n => String(n).padStart(2, '0')).join(' – ')} · ${String(monthNum).padStart(2, '0')} · ${yearNum}`;
    const formattedTime = formatTime(eventHour, eventMinute);
    const tzLabel = cfg.timeZoneLabel || 'IST';
    const heroVenue = cfg.venue.city ? `${cfg.venue.name}, ${cfg.venue.city}` : cfg.venue.name;

    setText('[data-cover-eyebrow]', cfg.eyebrowCover);
    setText('[data-cover-caption]', cfg.coverCaption);
    setText('[data-event-type]', cfg.eventType);
    setText('[data-names-upper]', fullNames.toUpperCase());
    setText('[data-date-long]', longDate);
    setText('[data-date-range]', dateRangeLong);
    setText('[data-date-short-range]', dateRangeShort);
    setText('[data-day]', dayPadded);
    setText('[data-month-only]', monthOnly);
    setText('[data-year-only]', yearOnly);
    setText('[data-month-year]', monthYear);
    setText('[data-month]', monthYear);
    setText('[data-date-numeric]', numericDate);
    setText('[data-venue-name]', cfg.venue.name);
    setText('[data-hero-venue]', heroVenue);
    setText('[data-venue-address]', cfg.venue.address);
    setText('[data-greeting]', cfg.letter.greeting);
    setText('[data-letter-body]', cfg.letter.body);
    setText('[data-letter-signoff]', cfg.letter.signoff);
    setText('[data-closing]', cfg.closing);
    setText('[data-closing-footer]', cfg.closingFooter);
    setText('[data-time-note]', `Double Baarat & Varmala at ${formattedTime} ${tzLabel}`);

    // Build structured couple signature so couples wrap as complete units
    const letterSig = $('[data-letter-signature]');
    if (letterSig) {
      const sigNodes = [];
      couples.forEach((c, idx) => {
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.className = 'sig-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '·';
          sigNodes.push(sep);
        }
        const pair = document.createElement('span');
        pair.className = 'sig-couple';
        const firstEl = document.createElement('span');
        firstEl.className = 'sig-partner';
        firstEl.textContent = c.first;
        const ampEl = document.createElement('span');
        ampEl.className = 'sig-amp';
        ampEl.textContent = '&';
        const secondEl = document.createElement('span');
        secondEl.className = 'sig-partner';
        secondEl.textContent = c.second;
        pair.append(firstEl, ampEl, secondEl);
        sigNodes.push(pair);
      });
      letterSig.replaceChildren(...sigNodes);
    }

    // Build full couple names on palace gate cover safely with textContent
    const coverCouples = $('[data-cover-couples]');
    if (coverCouples) {
      const nodes = [];
      couples.forEach((c, idx) => {
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.className = 'cover-couple-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '✦';
          nodes.push(sep);
        }
        const line = document.createElement('span');
        line.className = 'cover-couple-line';
        const firstEl = document.createElement('span');
        firstEl.textContent = c.first;
        const ampEl = document.createElement('span');
        ampEl.className = 'cover-amp';
        ampEl.textContent = '&';
        const secondEl = document.createElement('span');
        secondEl.textContent = c.second;
        line.append(firstEl, ampEl, secondEl);
        nodes.push(line);
      });
      coverCouples.replaceChildren(...nodes);
    }

    function createCoupleLogo(c, variantClass) {
      if (!c.logo) return null;
      const frame = document.createElement('span');
      frame.className = `couple-crest ${variantClass}`;
      const img = document.createElement('img');
      img.className = 'couple-crest-img';
      img.src = c.logo;
      img.alt = c.logoAlt || `${c.first} and ${c.second} wedding logo`;
      img.decoding = 'async';
      frame.append(img);
      return frame;
    }

    // Build Hero couples lockup safely with logos
    const heroNames = $('[data-couples-hero]');
    if (heroNames) {
      const nodes = [];
      couples.forEach((c, idx) => {
        if (idx > 0) {
          const div = document.createElement('span');
          div.className = 'couple-divider';
          div.setAttribute('aria-hidden', 'true');
          div.textContent = '✦';
          nodes.push(div);
        }
        const unit = document.createElement('span');
        unit.className = 'hero-couple-unit';
        const crest = createCoupleLogo(c, 'couple-crest--hero');
        if (crest) unit.append(crest);

        const line = document.createElement('span');
        line.className = 'couple-line';
        const firstEl = document.createElement('span');
        firstEl.textContent = c.first;
        const ampEl = document.createElement('span');
        ampEl.className = 'ampersand';
        ampEl.textContent = '&';
        const secondEl = document.createElement('span');
        secondEl.textContent = c.second;
        line.append(firstEl, ampEl, secondEl);
        unit.append(line);
        nodes.push(unit);
      });
      heroNames.replaceChildren(...nodes);
    }

    // Build Closing couples lockup safely with logos
    const closingCouples = $('[data-couples-closing]');
    if (closingCouples) {
      const nodes = [];
      couples.forEach((c, idx) => {
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.className = 'closing-pair-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '✦';
          nodes.push(sep);
        }
        const unit = document.createElement('div');
        unit.className = 'closing-couple-unit';
        const crest = createCoupleLogo(c, 'couple-crest--closing');
        if (crest) unit.append(crest);

        const p = document.createElement('p');
        p.className = 'closing-names';
        const firstEl = document.createElement('span');
        firstEl.textContent = c.first;
        const ampEl = document.createElement('span');
        ampEl.className = 'closing-amp';
        ampEl.textContent = '&';
        const secondEl = document.createElement('span');
        secondEl.textContent = c.second;
        p.append(firstEl, ampEl, secondEl);
        unit.append(p);
        nodes.push(unit);
      });
      closingCouples.replaceChildren(...nodes);
    }

    document.title = `${fullNames} — ${cfg.eventType}`;
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `An invitation to celebrate ${fullNames}'s wedding festivities on ${dateRangeLong} at ${heroVenue}.`
      );
    }
  }

  function buildSchedule() {
    const container = $('#scheduleGroups');
    if (!container) return;

    const groups = new Map();
    cfg.schedule.forEach(item => {
      const key = item.date || cfg.date;
      if (!groups.has(key)) {
        groups.set(key, { dayLabel: item.dayLabel || key, items: [] });
      }
      groups.get(key).items.push(item);
    });

    const dayOrdinals = ['Day One', 'Day Two', 'Day Three', 'Day Four'];
    const frag = document.createDocumentFragment();
    let dayIndex = 0;

    groups.forEach(group => {
      const card = document.createElement('div');
      card.className = 'schedule-day-group';

      const header = document.createElement('div');
      header.className = 'schedule-day-header';

      const kicker = document.createElement('span');
      kicker.className = 'schedule-day-kicker';
      kicker.textContent = dayOrdinals[dayIndex] || `Day ${dayIndex + 1}`;

      const dateTitle = document.createElement('h3');
      dateTitle.className = 'schedule-day-date';
      dateTitle.textContent = group.dayLabel;

      header.append(kicker, dateTitle);
      card.append(header);

      const list = document.createElement('ul');
      list.className = 'schedule-list';

      group.items.forEach(fn => {
        const li = document.createElement('li');
        li.className = 'schedule-item';

        const top = document.createElement('div');
        top.className = 'schedule-item-top';

        const title = document.createElement('h4');
        title.className = 'schedule-title';
        title.textContent = fn.title;

        const time = document.createElement('span');
        time.className = 'schedule-time';
        time.textContent = fn.timeLabel;

        top.append(title, time);
        li.append(top);

        if (fn.tagline) {
          const tagline = document.createElement('p');
          tagline.className = 'schedule-tagline';
          tagline.textContent = fn.tagline;
          li.append(tagline);
        }

        if (fn.venue) {
          const venue = document.createElement('p');
          venue.className = 'schedule-venue';
          venue.textContent = fn.venue;
          li.append(venue);
        }

        list.append(li);
      });

      card.append(list);
      frag.append(card);
      dayIndex++;
    });

    container.replaceChildren(frag);
  }

  function buildCalendar() {
    const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const weekdayEl = $('#weekdays');
    if (weekdayEl) {
      weekdayEl.replaceChildren(
        ...weekdays.map(day => {
          const el = document.createElement('div');
          el.textContent = day;
          return el;
        })
      );
    }

    const firstWeekday = new Date(Date.UTC(yearNum, monthNum - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(yearNum, monthNum, 0)).getUTCDate();
    const longDate = formatInZone({ day: 'numeric', month: 'long', year: 'numeric' });
    const monthName = formatInZone({ month: 'long', year: 'numeric' });
    const daysEl = $('#calendarDays');
    if (!daysEl) return;

    daysEl.replaceChildren();
    for (let i = 0; i < firstWeekday; i++) {
      const blank = document.createElement('span');
      blank.className = 'blank';
      blank.setAttribute('aria-hidden', 'true');
      daysEl.append(blank);
    }

    for (let n = 1; n <= daysInMonth; n++) {
      const day = document.createElement('span');
      day.textContent = String(n);
      if (n === dayNum) {
        day.className = 'event-day';
        day.setAttribute('aria-label', `Wedding day, ${longDate}`);
      } else if (cfg.celebrationDates.includes(n)) {
        day.className = 'celebration-day';
        day.setAttribute('aria-label', `Wedding festivities, ${n} ${monthName}`);
      }
      daysEl.append(day);
    }
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = targetUtc - now;
    const area = $('#countdown');
    const msg = $('#countdownMessage');
    if (!area || !msg) return;

    if (diff > 0) {
      area.hidden = false;
      msg.hidden = true;
      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      $('#countDays').textContent = String(days).padStart(2, '0');
      $('#countHours').textContent = String(hours).padStart(2, '0');
      $('#countMinutes').textContent = String(minutes).padStart(2, '0');
      $('#countSeconds').textContent = String(seconds).padStart(2, '0');
    } else {
      area.hidden = true;
      msg.hidden = false;
      const formattedTime = formatTime(eventHour, eventMinute);
      const tzLabel = cfg.timeZoneLabel || 'IST';
      const fullNames = cfg.couples.map(c => `${c.first} & ${c.second}`).join(' and ');
      msg.textContent = now < eventEndUtc
        ? `Today is the day! Our wedding celebrations continue at ${formattedTime} ${tzLabel}.`
        : `Thank you for celebrating this unforgettable beginning with ${fullNames}.`;
    }
  }

  function downloadCalendarIcs() {
    const pad2 = n => String(n).padStart(2, '0');
    const esc = s => String(s)
      .replace(/\\/g, '\\\\')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;')
      .replace(/\n/g, '\\n');

    const stampUtc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const fullNames = cfg.couples.map(c => `${c.first} & ${c.second}`).join(' · ');
    const tzLabel = cfg.timeZoneLabel || 'IST';

    const events = cfg.schedule.length
      ? cfg.schedule
      : [{
          date: cfg.date,
          title: 'Wedding Celebration',
          tagline: '',
          startTime: cfg.time || '10:00',
          durationHours,
          venue: `${cfg.venue.name}, ${cfg.venue.address}`
        }];

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ashish Alka and Rakesh Manisha//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE',
      `TZID:${timeZone}`,
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0530',
      'TZOFFSETTO:+0530',
      `TZNAME:${tzLabel}`,
      'END:STANDARD',
      'END:VTIMEZONE'
    ];

    events.forEach((ev, idx) => {
      const [ey, em, ed] = (ev.date || cfg.date).split('-').map(Number);
      const [eh, emin] = (ev.startTime || cfg.time || '10:00').split(':').map(Number);
      const dur = Number(ev.durationHours) || 3;
      const startLocal = `${ey}${pad2(em)}${pad2(ed)}T${pad2(eh)}${pad2(emin)}00`;
      const endObj = new Date(Date.UTC(ey, em - 1, ed, eh + dur, emin, 0));
      const endLocal = `${endObj.getUTCFullYear()}${pad2(endObj.getUTCMonth() + 1)}${pad2(endObj.getUTCDate())}T${pad2(endObj.getUTCHours())}${pad2(endObj.getUTCMinutes())}00`;
      const slug = ev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const desc = ev.tagline ? `${ev.tagline} — ${fullNames}` : `Wedding celebration of ${fullNames}`;

      lines.push(
        'BEGIN:VEVENT',
        `UID:${slug}-${ev.date}-${idx}@invitation.local`,
        `DTSTAMP:${stampUtc(new Date())}`,
        `DTSTART;TZID=${timeZone}:${startLocal}`,
        `DTEND;TZID=${timeZone}:${endLocal}`,
        `SUMMARY:${esc(`${ev.title} — ${fullNames}`)}`,
        `LOCATION:${esc(ev.venue || `${cfg.venue.name}, ${cfg.venue.address}`)}`,
        `DESCRIPTION:${esc(desc)}`,
        `URL:${cfg.venue.mapUrl}`,
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');

    const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Ashish-Alka-Rakesh-Manisha-wedding.ics';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function setupVenue() {
    const link = $('#mapLink');
    if (link) {
      link.href = cfg.venue.mapUrl;
      link.hidden = !cfg.venue.mapUrl;
    }
    if (cfg.venue.embedUrl) {
      const frame = $('#mapFrame');
      if (frame) {
        frame.hidden = false;
        const iframe = frame.querySelector('iframe');
        if (iframe) iframe.src = cfg.venue.embedUrl;
      }
    }
  }

  function createParticles() {
    const coverParticles = $('.particles');
    if (coverParticles) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 42; i++) {
        const p = document.createElement('i');
        p.className = i % 3 === 0 ? 'particle particle--glitter' : 'particle';
        p.style.left = `${(Math.random() * 100).toFixed(2)}%`;
        p.style.top = `${(Math.random() * 100).toFixed(2)}%`;
        p.style.setProperty('--dur', `${(6 + Math.random() * 10).toFixed(2)}s`);
        p.style.setProperty('--delay', `${(-Math.random() * 14).toFixed(2)}s`);
        p.style.setProperty('--size', `${(1.5 + Math.random() * 2.8).toFixed(2)}px`);
        frag.append(p);
      }
      coverParticles.append(frag);
    }

    const sparkleLayer = $('.sparkle-layer');
    if (sparkleLayer) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 28; i++) {
        const s = document.createElement('i');
        s.className = 'sparkle';
        s.style.left = `${(4 + Math.random() * 92).toFixed(2)}%`;
        s.style.top = `${(6 + Math.random() * 88).toFixed(2)}%`;
        s.style.setProperty('--spark-delay', `${(Math.random() * 4.5).toFixed(2)}s`);
        s.style.setProperty('--spark-duration', `${(1.8 + Math.random() * 2.6).toFixed(2)}s`);
        s.style.setProperty('--spark-scale', `${(0.75 + Math.random() * 1.15).toFixed(2)}`);
        s.style.setProperty('--spark-size', `${(11 + Math.random() * 10).toFixed(1)}px`);
        frag.append(s);
      }
      sparkleLayer.append(frag);
    }

    const ambientHolder = $('.ambient-particles');
    if (ambientHolder) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 16; i++) {
        const dot = document.createElement('i');
        dot.className = 'ambient-dot';
        dot.style.left = `${(4 + Math.random() * 92).toFixed(2)}%`;
        dot.style.top = `${(8 + Math.random() * 86).toFixed(2)}%`;
        dot.style.setProperty('--dur', `${(9 + Math.random() * 11).toFixed(2)}s`);
        dot.style.setProperty('--delay', `${(-Math.random() * 10).toFixed(2)}s`);
        dot.style.setProperty('--size', `${(1.5 + Math.random() * 2.2).toFixed(2)}px`);
        frag.append(dot);
      }
      ambientHolder.append(frag);
    }
  }

  function initPalaceGate() {
    const cover = $('#cover');
    const openButton = $('#openInvitation');
    const invitation = $('#invitation');
    const leftGate = $('.gate-left');
    if (!cover || !openButton || !invitation) {
      document.documentElement.classList.remove('curtain-locked');
      return;
    }

    let opened = false;

    const finishOpening = () => {
      if (cover.classList.contains('is-opened')) return;
      cover.classList.add('is-opened');
      cover.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('curtain-locked', 'curtain-opening');
      invitation.setAttribute('aria-hidden', 'false');
      syncResponsiveLayouts();
      try {
        invitation.focus({ preventScroll: true });
      } catch (_) {
        // Ignore focus errors in older browsers
      }
    };

    openButton.addEventListener('click', () => {
      if (opened) return;
      opened = true;
      openButton.disabled = true;

      window.scrollTo(0, 0);
      document.documentElement.classList.add('curtain-opening');
      invitation.setAttribute('aria-hidden', 'false');
      cover.classList.add('is-open');

      if (isReducedMotion()) {
        window.setTimeout(finishOpening, 60);
        return;
      }

      let done = false;
      const onTransitionEnd = e => {
        if (e.target === leftGate && e.propertyName === 'transform' && !done) {
          done = true;
          leftGate.removeEventListener('transitionend', onTransitionEnd);
          finishOpening();
        }
      };

      if (leftGate) {
        leftGate.addEventListener('transitionend', onTransitionEnd);
      }
      // Safety timeout slightly after the 3.8s palace gate swing transition
      window.setTimeout(() => {
        if (!done) {
          done = true;
          if (leftGate) leftGate.removeEventListener('transitionend', onTransitionEnd);
          finishOpening();
        }
      }, 4100);
    });
  }

  function initScratchCard() {
    const scratchWrap = $('#scratchWrap');
    const scratchCanvas = $('#scratchCanvas');
    const revealButton = $('#revealDate');
    const dateContent = $('#dateRevealContent');
    const burstLayer = $('#scratchBurst');
    if (!scratchWrap || !scratchCanvas || !revealButton || !dateContent) return;

    const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
    let revealed = false;
    let scratching = false;
    let lastPoint = null;
    let lastCheck = 0;
    let paintedWidth = 0;
    let paintedHeight = 0;

    function paintScratchSurface(force = false) {
      const rect = scratchWrap.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (!w || !h) return;
      if (!force && w === paintedWidth && h === paintedHeight) return;

      paintedWidth = w;
      paintedHeight = h;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      scratchCanvas.width = Math.round(w * dpr);
      scratchCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      // Rich brushed metallic gold foil gradient
      const foil = ctx.createLinearGradient(0, 0, w, h);
      foil.addColorStop(0, '#f3dfb4');
      foil.addColorStop(0.18, '#c18c45');
      foil.addColorStop(0.36, '#ead099');
      foil.addColorStop(0.54, '#a87232');
      foil.addColorStop(0.74, '#f5e4be');
      foil.addColorStop(0.9, '#b87f3d');
      foil.addColorStop(1, '#e6c589');
      ctx.fillStyle = foil;
      ctx.fillRect(0, 0, w, h);

      // Subtle brushed metallic grain lines
      for (let x = 0; x < w; x += 2) {
        ctx.strokeStyle = x % 6 === 0
          ? 'rgba(255, 250, 232, 0.24)'
          : 'rgba(92, 46, 17, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Fine inner ticket frame & filigree corner arcs
      ctx.strokeStyle = 'rgba(89, 43, 17, 0.42)';
      ctx.lineWidth = 1;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.5)';
      ctx.strokeRect(11, 11, w - 22, h - 22);

      // Subtle foil metallic specks
      for (let i = 0; i < 65; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        const sr = 0.4 + Math.random() * 1.1;
        ctx.fillStyle = i % 2 === 0
          ? 'rgba(255, 250, 228, 0.55)'
          : 'rgba(95, 48, 19, 0.22)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function spawnSparkleBurst() {
      if (!burstLayer || isReducedMotion()) return;
      burstLayer.replaceChildren();
      const frag = document.createDocumentFragment();
      const count = 22;

      for (let i = 0; i < count; i++) {
        const el = document.createElement('i');
        const isStar = i % 2 === 0;
        el.className = isStar ? 'burst-spark' : 'burst-dot';

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const dist = 56 + Math.random() * 88;
        const bx = Math.cos(angle) * dist;
        const by = Math.sin(angle) * dist * 0.72;

        el.style.setProperty('--bx', `${bx.toFixed(1)}px`);
        el.style.setProperty('--by', `${by.toFixed(1)}px`);
        el.style.setProperty('--b-dur', `${(0.85 + Math.random() * 0.5).toFixed(2)}s`);
        el.style.setProperty('--b-delay', `${(Math.random() * 0.14).toFixed(2)}s`);
        el.style.setProperty('--b-size', isStar ? `${(8 + Math.random() * 7).toFixed(1)}px` : `${(3 + Math.random() * 3).toFixed(1)}px`);
        frag.append(el);
      }

      burstLayer.append(frag);
      window.setTimeout(() => {
        if (burstLayer) burstLayer.replaceChildren();
      }, 1700);
    }

    function triggerReveal() {
      if (revealed) return;
      revealed = true;
      scratching = false;
      scratchWrap.classList.remove('is-scratching');
      scratchWrap.classList.add('is-revealed');
      revealButton.classList.add('is-hiding');
      spawnSparkleBurst();

      const hideBtnDelay = isReducedMotion() ? 20 : 320;
      const calendarDelay = isReducedMotion() ? 40 : 950;

      window.setTimeout(() => {
        revealButton.hidden = true;
      }, hideBtnDelay);

      window.setTimeout(() => {
        dateContent.hidden = false;
        dateContent.classList.add('date-content-arrived');
      }, calendarDelay);
    }

    function pointFromClient(clientX, clientY) {
      const r = scratchCanvas.getBoundingClientRect();
      return { x: clientX - r.left, y: clientY - r.top };
    }

    function eraseAt(point) {
      const brush = Math.max(20, Math.min(25, scratchWrap.clientWidth * 0.08));
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000000';
      ctx.fillStyle = '#000000';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = brush;
      ctx.beginPath();
      if (lastPoint) {
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      } else {
        ctx.arc(point.x, point.y, brush / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      lastPoint = point;
    }

    function computeScratchRatio() {
      const data = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
      let cleared = 0;
      let total = 0;
      // Sample every 12th pixel (48 bytes) for fast, accurate coverage estimation
      for (let i = 3; i < data.length; i += 48) {
        total++;
        if (data[i] < 40) cleared++;
      }
      return total ? cleared / total : 0;
    }

    const REVEAL_THRESHOLD = 0.095; // ~9.5% scratched area (within 8-15% target)

    function checkRevealThreshold() {
      if (revealed) return;
      try {
        if (computeScratchRatio() >= REVEAL_THRESHOLD) {
          triggerReveal();
        }
      } catch (_) {
        // Ignore readback errors
      }
    }

    scratchCanvas.addEventListener('pointerdown', e => {
      if (revealed) return;
      e.preventDefault();
      scratching = true;
      scratchWrap.classList.add('is-scratching');
      lastPoint = pointFromClient(e.clientX, e.clientY);
      try {
        scratchCanvas.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore unsupported pointer capture
      }
      eraseAt(lastPoint);
    });

    scratchCanvas.addEventListener('pointermove', e => {
      if (!scratching || revealed) return;
      e.preventDefault();
      eraseAt(pointFromClient(e.clientX, e.clientY));
      const now = performance.now();
      if (now - lastCheck > 120) {
        lastCheck = now;
        checkRevealThreshold();
      }
    });

    const stopScratch = () => {
      if (!scratching) return;
      scratching = false;
      lastPoint = null;
      checkRevealThreshold();
    };

    scratchCanvas.addEventListener('pointerup', stopScratch);
    scratchCanvas.addEventListener('pointercancel', stopScratch);
    scratchCanvas.addEventListener('lostpointercapture', stopScratch);

    // Prevent accidental page scrolling on touch devices while scratching
    scratchCanvas.addEventListener('touchstart', e => {
      if (!revealed) e.preventDefault();
    }, { passive: false });

    scratchCanvas.addEventListener('touchmove', e => {
      if (!revealed) e.preventDefault();
    }, { passive: false });

    revealButton.addEventListener('click', () => {
      if (revealed) return;
      if (isReducedMotion()) {
        triggerReveal();
        return;
      }

      // Silky diagonal foil wipe matching scratch reveal aesthetic
      const rect = scratchWrap.getBoundingClientRect();
      const w = rect.width || 300;
      const h = rect.height || 162;
      scratchWrap.classList.add('is-scratching');
      let step = 0;
      const totalSteps = 8;

      const animateWipe = () => {
        if (revealed) return;
        step++;
        const progress = step / totalSteps;
        lastPoint = { x: w * (0.12 + 0.76 * ((step - 1) / totalSteps)), y: h * (step % 2 === 0 ? 0.35 : 0.65) };
        eraseAt({ x: w * (0.12 + 0.76 * progress), y: h * (step % 2 === 0 ? 0.65 : 0.35) });
        if (step < totalSteps) {
          requestAnimationFrame(animateWipe);
        } else {
          triggerReveal();
        }
      };

      requestAnimationFrame(animateWipe);
    });

    paintScratchSurface(true);
    window.addEventListener('resize', () => {
      if (!revealed) paintScratchSurface(false);
    });
  }

  function initScrollReveals() {
    document.documentElement.classList.add('js-reveal');
    const targets = $$('.reveal');
    if (!('IntersectionObserver' in window) || isReducedMotion()) {
      targets.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach(el => observer.observe(el));
  }

  function syncResponsiveLayouts() {
    const letterSig = $('[data-letter-signature]');
    if (letterSig) {
      letterSig.classList.remove('is-stacked');
      const coupleEls = $$('.sig-couple', letterSig);
      const partnerEls = $$('.sig-partner', letterSig);
      if (coupleEls.length > 1) {
        const firstTop = coupleEls[0].getBoundingClientRect().top;
        const coupleWrapped = coupleEls.some(el => el.getBoundingClientRect().top > firstTop + 4);
        const partnerWrapped = partnerEls.some(el => el.getClientRects().length > 1);
        const overflowed = letterSig.scrollWidth > letterSig.clientWidth + 1;
        letterSig.classList.toggle('is-stacked', coupleWrapped || partnerWrapped || overflowed);
      }
    }

    const scheduleGroups = $('#scheduleGroups');
    if (scheduleGroups) {
      scheduleGroups.classList.remove('is-time-stacked');
      const rows = $$('.schedule-item-top', scheduleGroups);
      const anyTimeWrapped = rows.some(row => {
        const title = row.querySelector('.schedule-title');
        const time = row.querySelector('.schedule-time');
        if (!title || !time) return false;
        const titleRect = title.getBoundingClientRect();
        const timeRect = time.getBoundingClientRect();
        return timeRect.top >= titleRect.bottom - 4 || time.getClientRects().length > 1;
      });
      scheduleGroups.classList.toggle('is-time-stacked', anyTimeWrapped);
    }
  }

  function initResponsiveSync() {
    let lastWidth = -1;
    const onResize = () => {
      const w = document.documentElement.clientWidth;
      if (w === lastWidth) return;
      lastWidth = w;
      syncResponsiveLayouts();
    };

    syncResponsiveLayouts();
    lastWidth = document.documentElement.clientWidth;

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => onResize());
      ro.observe(document.documentElement);
    }
    window.addEventListener('resize', () => {
      lastWidth = -1;
      syncResponsiveLayouts();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncResponsiveLayouts()).catch(() => {});
    }
  }

  populateContent();
  buildSchedule();
  buildCalendar();
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
  setupVenue();
  createParticles();
  initPalaceGate();
  initScratchCard();
  initScrollReveals();
  initResponsiveSync();

  const addCalBtn = $('#addCalendar');
  if (addCalBtn) {
    addCalBtn.addEventListener('click', downloadCalendarIcs);
  }

  window.__INVITATION_READY__ = true;
})();

