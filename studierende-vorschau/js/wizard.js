// Klick-Assistent auf der Startseite: Anliegen -> Folgefrage -> Antwort mit Aktionen
{
  const CAL = 'https://calendly.com/prof_fuchs/sprechstunde';
  const FORM = 'https://calendly.com/prof_fuchs/klausureinsicht_prof_fuchs';
  const APPLY = 'https://app.notion.com/p/1471472810d48357a38381fd93acc443';
  const VP = 'https://business.thws.de/fileadmin/share/vlplan_planungsphase_dozenten/fuchsa.html';
  const t = (de, en) => ({ de, en });
  const ACCESS_FORM = "<form class=\"access-form\" novalidate>\n          <label class=\"field\"><span class=\"de-only\">Kurs</span><span class=\"en-only\">Course</span><select name=\"kurs\" required><option value=\"\">\u2013</option><option value=\"Marketing (Grundstudium)\">Marketing (Grundstudium) / Marketing (foundation)</option><option value=\"Schwerpunkt Marketing\">Schwerpunkt Marketing / Marketing major</option><option value=\"Digitales Marketing\">Digitales Marketing / Digital Marketing</option><option value=\"Marketingkommunikation\">Marketingkommunikation / Marketing Communications</option><option value=\"Markt- und Konsumforschung\">Markt- und Konsumforschung / Market and Consumer Research</option><option value=\"Principles of Marketing\">Principles of Marketing</option><option value=\"Sales Management / CRM\">Sales Management / CRM</option><option value=\"Anderer Kurs\">Anderer Kurs / Other course</option></select></label>\n          <div class=\"field-row\"><label class=\"field field--row\"><span class=\"de-only\">Name</span><span class=\"en-only\">Name</span><input name=\"name\" required autocomplete=\"name\"></label><label class=\"field field--row\"><span class=\"de-only\">Matrikelnummer</span><span class=\"en-only\">Student ID</span><input name=\"matrikel\" required inputmode=\"numeric\"></label></div>\n          <label class=\"field\"><span class=\"de-only\">THWS-E-Mail</span><span class=\"en-only\">THWS email</span><input name=\"mail\" type=\"email\" autocomplete=\"email\" placeholder=\"vorname.nachname@study.thws.de\"></label>\n          <button type=\"submit\" class=\"btn btn--blue btn--md\"><span class=\"de-only\">Anfrage senden</span><span class=\"en-only\">Send request</span> \u2192</button>\n          <p class=\"form-hint\" hidden><span class=\"de-only\">Bitte Kurs, Name und Matrikelnummer ausf\u00fcllen.</span><span class=\"en-only\">Please fill in course, name and student ID.</span></p>\n          <p class=\"note-small\"><span class=\"de-only\">\u00d6ffnet Ihr E-Mail-Programm mit einer fertigen Nachricht an andreas.fuchs@thws.de. Sie m\u00fcssen nur noch auf Senden dr\u00fccken.</span><span class=\"en-only\">Opens your email app with a ready-made message to andreas.fuchs@thws.de. Just press send.</span></p>\n        </form>";
  const book = t('Sprechstunde buchen', 'Book office hours');

  // Knoten: q = Frage, opts = Auswahl; Endknoten: a = Antwort, acts = [label, href, extern?]
  const TREE = {
    q: t('Wie kann ich Ihnen helfen?', 'What can I help you with?'),
    opts: [
      { sep: t('Termin oder Anfrage', 'Appointment or request') },
      { l: t('Sprechstunde buchen', 'Book office hours'), 
        a: t('Die Sprechstunde ist für persönliche Anliegen gedacht, die diese Seite nicht beantwortet. Schauen Sie bei Fragen zu Vorlesungen, Abschlussarbeiten oder Schwerpunkt bitte zuerst auf den jeweiligen Seiten nach.', 'Office hours are for personal matters this site does not answer. For questions on courses, theses or the major, please check the relevant pages first.'),
        acts: [[t('Sprechstunde buchen', 'Book office hours'), 'sprechstunde/index.html'], [t('Doch erst Vorlesungen ansehen', 'See courses first'), 'lehre/index.html']] },
      { l: t('Termin zur Klausureinsicht', 'Book a post-exam review'), s: t('Nur einmal zu Beginn des Semesters', 'Only once, at the start of the semester'),
        a: t('Die Klausureinsicht ist nur einmal zu Beginn des Semesters möglich. Die Einsicht findet in meinem Büro statt: Raum S.3.11, Sanderring 8a, Würzburg. Buchen Sie dafür direkt einen Termin.', 'Exam reviews are only offered once, at the start of the semester. Reviews take place in my office: room S.3.11, Sanderring 8a, Würzburg. Book a slot directly.'),
        acts: [[t('Termin für Klausureinsicht', 'Book a review'), FORM, 1]] },
      { sep: t('Informieren', 'Learn more') },
      { l: t('Abschlussarbeiten bei Prof. Fuchs', 'Theses with Prof. Fuchs'), b: t('Noch Plätze frei · SoSe 2027', 'Places available · summer 2027'), 
        q: t('Was möchten Sie wissen?', 'What would you like to know?'),
        opts: [
          { l: t('Wie melde ich mich an?', 'How do I register?'), a: t('Keine formelle Bewerbung: Sie füllen ein Formular aus, eine erste Themenidee genügt. Einmal pro Semester gibt es eine Frist, alle bekommen am selben Tag Rückmeldung.', 'No formal application: you fill in a form; a first topic idea is enough. There is one deadline per semester and everyone hears back on the same day.'), acts: [[t('Zur Anmeldung', 'Registration'), 'abschlussarbeiten/index.html#anmeldung']] },
          { l: t('Wie läuft die Betreuung?', 'How does supervision work?'), a: t('Von der Zusage über das erste Gespräch, Exposé und Anmeldung bis zur Defense, begleitet vom Bachelor-Seminar. Ab Anmeldung haben Sie fünf Monate.', 'From acceptance via the first meeting, proposal and registration to the defense, accompanied by the bachelor seminar. From registration you have five months.'), acts: [[t('Zur Betreuung', 'Supervision'), 'abschlussarbeiten/index.html#betreuung']] },
          { l: t('Welche Themen gehen?', 'Which topics work?'), a: t('Marketing, Vertrieb und Strategie, z. B. KI im Marketing, MarTech, Kundenverhalten oder Social Media. Gern mit einem Unternehmen als Praxispartner.', 'Marketing, sales and strategy, e.g. AI in marketing, MarTech, customer behavior or social media. A company partner is welcome.'), acts: [[t('Themenfelder ansehen', 'See topic areas'), 'abschlussarbeiten/index.html#anmeldung']] }
        ] },
      { l: t('Vorlesungen von Prof. Fuchs', 'Courses by Prof. Fuchs'), go: 'lehre/index.html' },
      { l: t('Infos zu den Schwerpunkten Marketing', 'About the marketing majors'), 
        q: t('Welcher Schwerpunkt interessiert Sie?', 'Which major interests you?'),
        opts: [
          { l: t('Marketing (deutscher Schwerpunkt)', 'Marketing (German-taught major)'), a: t('Der deutsche Schwerpunkt Marketing: modernes Marketing mit KI, MarTech und Agentic Marketing, dazu Praxisprojekte mit Unternehmen aus der Region.', 'The German marketing major: modern marketing with AI, MarTech and agentic marketing, plus hands-on projects with regional companies.'), acts: [[t('Mehr zum Schwerpunkt', 'More on the major'), 'schwerpunkt/index.html']] },
          { l: t('Marketing & Sales Management (englischer Schwerpunkt)', 'Marketing & Sales Management (English-taught major)'), a: t('Marketing & Sales Management: Marketing- und Vertriebsmanagement auf Englisch, mit internationalen Dual-Degree-Studierenden.', 'Marketing & Sales Management: marketing and sales management in English, with international dual-degree students.'), acts: [[t('Mehr zum Major', 'More on the major'), 'schwerpunkt/index.html']] },
          { l: t('Wie melde ich mich an?', 'How do I sign up?'), a: t('Spätestens im fünften Semester wählen Sie zwei von 19 Schwerpunkten, über die offizielle Schwerpunktwahl der Fakultät. Eine Bewerbung bei mir ist nicht nötig; Termine und Fristen kündigt der Fakultätsservice an.', 'By your fifth semester you choose two of 19 majors via the faculty\'s official major selection. No need to apply to me; the faculty office announces dates and deadlines.'), acts: [[t('Mehr zu den Schwerpunkten', 'More on the majors'), 'schwerpunkt/index.html']] },
          { l: t('Ich bin unsicher', 'I am not sure'), a: t('Beide führen ins moderne Marketing; der englische Major bringt zusätzlich Vertrieb und internationale Kommilitonen. Der Vergleich auf der Seite hilft bei der Entscheidung.', 'Both lead into modern marketing; the English major adds sales and international classmates. The comparison on the page helps you decide.'), acts: [[t('Zum Vergleich', 'Comparison'), 'schwerpunkt/index.html']] }
        ] },
      { l: t('Newsletter Future of Marketing', 'Newsletter Future of Marketing'), b: t('Premium gratis für Studierende', 'Premium free for students'), go: 'newsletter/index.html' },
      { l: t('Vita Prof. Dr. Andreas Fuchs', 'CV Prof. Dr. Andreas Fuchs'), go: 'ueber-mich/index.html' }
    ]
  };

  const card = document.getElementById('wizard');
  if (card) {
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const L = o => `<span class="de-only">${esc(o.de)}</span><span class="en-only">${esc(o.en)}</span>`;
    const byId = {}; TREE.opts.forEach(o => { if (o.id) byId[o.id] = o; });
    let path = [];

    const render = () => {
      const node = path.length ? path[path.length - 1] : TREE;
      const crumbs = path.map(p => `<span class="wz-chip">${L(p.l)}</span>`).join('<span class="wz-sep">›</span>');
      let html = `<div class="wz-top"><span class="form-card__kicker">${path.length ? crumbs : L(t('Grund Ihrer Anfrage', 'Reason for your request'))}</span>`
        + (path.length ? `<button type="button" class="link-change wz-back">← ${L(t('Zurück', 'Back'))}</button>` : '') + '</div>';
      if (node.a) {
        html += `<p class="wz-answer">${L(node.a)}</p>` + (node.form ? ACCESS_FORM : '') + `<div class="wz-acts">`
          + node.acts.map((a, i) => `<a class="btn ${i ? 'btn--line' : 'btn--blue'} btn--md" href="${esc(a[1])}"${a[2] ? ' target="_blank" rel="noopener"' : ''}>${L(a[0])} ${a[2] ? '↗' : '→'}</a>`).join('')
          + `</div><button type="button" class="link-change wz-restart">${L(t('Anderes Anliegen', 'Other request'))}</button>`;
      } else {
        html += `<div class="form-card__q">${L(node.q)}</div><div class="opt-list">`
          + node.opts.map((o, i) => o.sep ? `<div class="wz-sep-row">${L(o.sep)}</div>` : `<button type="button" class="opt" data-i="${i}"><span class="opt__body"><span class="opt__title">${L(o.l)}${o.b ? ` <span class="opt__badge">${L(o.b)}</span>` : ''}</span>${o.s ? `<span class="opt__text">${L(o.s)}</span>` : ''}</span><span class="opt__arrow" aria-hidden="true">→</span></button>`).join('')
          + '</div>';
      }
      card.innerHTML = html;
      card.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
        let o = node.opts[+b.dataset.i];
        if (o.go) { location.href = o.go; return; }
        if (o.next) o = Object.assign({}, byId[o.next], { l: o.l });
        path.push(o); render();
        const f = card.querySelector('.opt, .btn'); if (f) f.focus({ preventScroll: true });
      }));
      const back = card.querySelector('.wz-back'); if (back) back.addEventListener('click', () => { path.pop(); render(); });
      const re = card.querySelector('.wz-restart'); if (re) re.addEventListener('click', () => { path = []; render(); });
    };
    render();
  }
}
