// Regeltest: questions on the rules from the blue boxes of 3.6 (TSW S. 53, 54/55) and the notes around them
// (chaque/chacun, personne … ne, tout le monde, tous/toutes, on, quelqu'un d'autre, un groupe).
// kind 'mc': tap one of the options (the first one is right, they are shuffled when shown).
// kind 'type': type the answer; every form in `ok` counts. `q` may show the gap as ___ ; `hint` is the German.
// `why` explains the rule after answering. Ids are fixed, so saved results stay with their question.
const QUIZ_TOPICS = {
  homme: 'L’homme: Mann – Mensch',
  dame: 'madame – dame',
  pron: 'Personalpronomen',
  chaque: 'chaque, chacun & Co.',
};
const QUIZ = [
  // ---------- L'homme: Mann – Mensch (S. 53) ----------
  { id: 'h1', topic: 'homme', kind: 'mc', q: 'Tous les hommes ont le droit de vivre en paix.', ask: 'Was heisst hier „les hommes“?', options: ['die Menschen', 'die Männer', 'die Leute'],
    why: '<i>L’homme</i> heisst Mann, aber auch <b>Mensch</b>. In diesem Satz geht es um alle Menschen.' },
  { id: 'h2', topic: 'homme', kind: 'type', ask: 'Auf Französisch:', hint: 'die Menschenrechte', ok: ['les droits de l\'homme'],
    why: 'les droits de l’homme = die Menschenrechte (wörtlich „die Rechte des Menschen“).' },
  { id: 'h3', topic: 'homme', kind: 'mc', ask: 'Welches Wort heisst nur „Mensch“ und nie „Mann“?', options: ['un être humain', 'un homme', 'un monsieur'],
    why: '<i>un être humain</i> = Mensch. <i>un homme</i> kann Mann oder Mensch heissen, <i>un monsieur</i> = Herr.' },

  // ---------- madame – dame (S. 54) ----------
  { id: 'd1', topic: 'dame', kind: 'mc', q: 'Bonjour, ___ !', ask: 'Du begrüsst eine Frau.', options: ['madame', 'dame', 'la dame'],
    why: '<i>Madame</i> nur als <b>Anrede</b>: Bonjour, madame!' },
  { id: 'd2', topic: 'dame', kind: 'mc', q: 'Regarde ___ là-bas ! C’est ma prof de maths.', ask: 'Schau mal die Frau dahinten!', options: ['la dame', 'madame', 'la madame'],
    why: 'Wenn du <b>über</b> eine Frau sprichst (keine Anrede), sagst du <i>une dame / la dame</i>.' },
  { id: 'd3', topic: 'dame', kind: 'mc', q: 'Une ___ m’a expliqué le chemin.', ask: 'Eine Frau hat mir den Weg erklärt.', options: ['dame', 'madame'],
    why: 'Keine Anrede, also <i>une dame</i>.' },
  { id: 'd4', topic: 'dame', kind: 'type', ask: 'Plural von „un monsieur“:', hint: 'Herren', ok: ['des messieurs', 'les messieurs'],
    why: 'un monsieur → <b>des messieurs</b> (im Buch unterstrichen).' },

  // ---------- Personalpronomen (S. 54/55) ----------
  { id: 'p1', topic: 'pron', kind: 'mc', q: 'Qui veut de l’eau ? – ___ !', ask: 'Wer möchte Wasser? – Ich!', options: ['Moi', 'Je', 'Me'],
    why: 'Allein stehend braucht es das betonte Pronomen: <b>moi</b>, toi, lui, elle, nous, vous, eux, elles.' },
  { id: 'p2', topic: 'pron', kind: 'mc', q: 'Qui vient avec toi ? ___ ou elle ?', ask: 'Wer kommt mit dir? Er oder sie?', options: ['Lui', 'Il', 'Le'],
    why: 'Allein stehend: <b>lui</b> (er), nicht <i>il</i>.' },
  { id: 'p3', topic: 'pron', kind: 'mc', q: 'Il parle avec ___.', ask: 'Er spricht mit ihr.', options: ['elle', 'la', 'lui'],
    why: 'Nach Präpositionen (avec, sans, pour …) das betonte Pronomen: avec <b>elle</b>.' },
  { id: 'p4', topic: 'pron', kind: 'mc', q: 'Je joue avec ___.', ask: 'Ich spiele mit ihnen (den Jungs).', options: ['eux', 'ils', 'leur'],
    why: 'Betont, männlich Plural: <b>eux</b>. Nach Präpositionen nie <i>ils</i>.' },
  { id: 'p5', topic: 'pron', kind: 'mc', q: 'Elles parlent avec ___.', ask: 'Sie sprechen mit ihnen (den Mädchen).', options: ['elles', 'eux', 'les'],
    why: 'Betont, weiblich Plural: <b>elles</b>.' },
  { id: 'p6', topic: 'pron', kind: 'mc', q: 'Je pars sans ___.', ask: 'Ich gehe ohne dich.', options: ['toi', 'tu', 'te'],
    why: 'Nach <i>sans</i> das betonte Pronomen: sans <b>toi</b>.' },
  { id: 'p7', topic: 'pron', kind: 'mc', q: 'C’est pour ___.', ask: 'Das ist für ihn.', options: ['lui', 'il', 'le'],
    why: 'Nach <i>pour</i>: pour <b>lui</b>. Deine Notiz: „Nach den Präpositionen!! ihm → avec lui, sans lui“.' },
  { id: 'p8', topic: 'pron', kind: 'type', q: 'Tu viens avec ___ ?', ask: 'Kommst du mit uns?', ok: ['nous'],
    why: 'avec <b>nous</b>: bei nous und vous sind Subjekt- und betontes Pronomen gleich.' },
  { id: 'p9', topic: 'pron', kind: 'type', q: 'Il travaille sans ___.', ask: 'Er arbeitet ohne mich.', ok: ['moi'],
    why: 'sans <b>moi</b> (nicht je).' },
  { id: 'p10', topic: 'pron', kind: 'mc', ask: 'Welches Subjektpronomen für „sie“, wenn es mehrere Frauen sind?', options: ['elles', 'ils', 'eux'],
    why: '<i>ils</i> = sie (männlich oder gemischt), <b>elles</b> = sie (nur weiblich). <i>eux</i> ist betont, nicht Subjekt.' },
  { id: 'p11', topic: 'pron', kind: 'mc', ask: 'Was steht nach Präpositionen wie avec, sans, pour?', options: ['das betonte Pronomen (moi, toi, lui …)', 'das Subjektpronomen (je, tu, il …)'],
    why: 'Nach Präpositionen immer <b>moi, toi, lui, elle, nous, vous, eux, elles</b>.' },

  // ---------- chaque, chacun & Co. (S. 55/56) ----------
  { id: 'q1', topic: 'chaque', kind: 'mc', q: '___ enfant a un cadeau.', ask: 'Jedes Kind hat ein Geschenk.', options: ['Chaque', 'Chacun'],
    why: '<b>chaque + Nomen</b> (chaque enfant). <i>chacun</i> steht allein.' },
  { id: 'q2', topic: 'chaque', kind: 'mc', q: '___ a apporté quelque chose.', ask: 'Jeder hat etwas mitgebracht.', options: ['Chacun', 'Chaque'],
    why: 'Ohne Nomen: <b>chacun</b> (jeder) / <b>chacune</b> (jede).' },
  { id: 'q3', topic: 'chaque', kind: 'mc', q: 'Les filles ? ___ a son vélo.', ask: 'Die Mädchen? Jede hat ihr Velo.', options: ['Chacune', 'Chacun', 'Chaque'],
    why: 'Ohne Nomen und weiblich: <b>chacune</b>.' },
  { id: 'q4', topic: 'chaque', kind: 'type', q: '___ personne est différente.', ask: 'Jede Person ist anders.', ok: ['chaque'],
    why: 'Mit Nomen (personne): <b>chaque</b>.' },
  { id: 'q5', topic: 'chaque', kind: 'mc', q: '___ n’est venu.', ask: 'Niemand ist gekommen.', options: ['Personne', 'Quelqu’un', 'Chacun'],
    why: '<b>personne … ne</b> = niemand als <b>Subjekt</b>: Personne n’est venu.' },
  { id: 'q6', topic: 'chaque', kind: 'mc', q: 'Je ne vois ___.', ask: 'Ich sehe niemanden.', options: ['personne', 'quelqu’un', 'chacun'],
    why: '<b>ne … personne</b> = niemand als <b>Objekt</b>: Je ne vois personne (im Buch unterstrichen).' },
  { id: 'q7', topic: 'chaque', kind: 'type', ask: 'Auf Französisch:', hint: 'Niemand ist gekommen.', ok: ['Personne n\'est venu.', 'Personne n\'est venue.'],
    why: 'Personne <b>n’</b>est venu: das <i>ne</i> nicht vergessen!' },
  { id: 'q8', topic: 'chaque', kind: 'mc', q: 'Tout le monde ___ prêt ?', ask: 'Sind alle fertig?', options: ['est', 'sont'],
    why: 'Nach <i>tout le monde</i> steht das Verb im <b>Singular</b> (im Buch unterstrichen).' },
  { id: 'q9', topic: 'chaque', kind: 'mc', q: 'Les garçons ? Ils sont ___ là.', ask: 'Sie sind alle da.', options: ['tous', 'tout', 'toutes'],
    why: 'alle (männlich/gemischt): <b>tous</b>; nur weiblich: <b>toutes</b>.' },
  { id: 'q10', topic: 'chaque', kind: 'mc', q: 'Les filles ? Elles sont ___ là.', ask: 'Sie sind alle da.', options: ['toutes', 'tous', 'tout'],
    why: 'Nur weiblich: <b>toutes</b>.' },
  { id: 'q11', topic: 'chaque', kind: 'mc', q: 'Ce soir, ___ regarde un film ?', ask: 'Schauen wir heute Abend einen Film? (gesprochen)', options: ['on', 'nous', 'personne'],
    why: 'Im Gespräch sagt man oft <b>on</b> statt <i>nous</i>. Das Verb steht dann wie bei il/elle: on regarde.' },
  { id: 'q12', topic: 'chaque', kind: 'type', ask: 'Auf Französisch:', hint: 'jemand anderes', ok: ['quelqu\'un d\'autre'],
    why: '<b>quelqu’un d’autre</b> = jemand anderes/anderen/anderem.' },
  { id: 'q13', topic: 'chaque', kind: 'mc', q: 'J’appelle ___.', ask: 'Ich rufe jemand anderen an.', options: ['quelqu’un d’autre', 'quelqu’un autre', 'un autre quelqu’un'],
    why: 'Immer mit <i>d’</i>: quelqu’un <b>d’</b>autre.' },
  { id: 'q14', topic: 'chaque', kind: 'mc', q: 'Vous êtes en retard, ___ sont déjà partis.', ask: '…, die anderen sind schon weg.', options: ['les autres', 'l’autre', 'autres'],
    why: 'die anderen = <b>les autres</b> (Plural von l’autre).' },
  { id: 'q15', topic: 'chaque', kind: 'mc', q: 'Ils sont tous venus, ___ avec des cadeaux.', ask: 'Sie sind alle gekommen, einige mit Geschenken.', options: ['certains', 'chaque', 'chacun'],
    why: '<b>certains, certaines</b> = einige (Synonym: quelques-uns, quelques-unes).' },
  { id: 'q16', topic: 'chaque', kind: 'mc', q: 'J’appartiens à ___ groupe de théâtre.', ask: 'Ich gehöre zu einer Theatergruppe.', options: ['un', 'une'],
    why: '<b>un groupe</b> ist maskulin (Randnotiz im Buch).' },
];
if (typeof module !== 'undefined') module.exports = { QUIZ, QUIZ_TOPICS };
