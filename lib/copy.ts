/** Malagasy UI copy, the same as the app's (lib/copy.dart in darijavan/vavaka). */
export const copy = {
  settings: 'Fikirana',
  back: 'Hiverina',
  done: 'Vita',
  share: 'Zarao',
  searchPrayers: 'Hikaroka vavaka',
  searchPrompt: 'Soraty ny teny tadiavina.',
  noResults: 'Tsy nisy vavaka hita.',
  clearHighlight: 'Esory ny fanasongadinana',
  favorites: 'Tiana',
  favoritesEmpty: 'Tsindrio ny kintana mba hitahiry vavaka eto.',
  recent: 'Vao haingana',
  recentEmpty: 'Eto no hisehoan’ny vavaka novakinao farany.',
  bookmark: 'Tahirizo',
  removeBookmark: 'Esory amin’ny tiana',
  bookmarkFailed: 'Tsy voatahiry ny fanovana.',
  shareFailed: 'Tsy nety ny fizarana ny vavaka.',
  textOptions: 'Endriky ny soratra',
  font: 'Endri-tsoratra',
  decreaseTextSize: 'Hampihena ny haben’ny soratra',
  increaseTextSize: 'Hampitombo ny haben’ny soratra',
  prayerNotFound: 'Tsy hita ny vavaka.',
  loadFailed: 'Nisy olana tamin’ny fakana ny vavaka.',
  retry: 'Andramo indray',

  appearance: 'Fisehoana',
  themeSystem: 'Araka ny fitaovana',
  themeLight: 'Mazava',
  themeDark: 'Maizina',
  prayerTextSize: 'Haben’ny soratry ny vavaka',
  prayerSample: 'Ry Andriamanitro!',
  version: 'Dikan-teny',

  privacyPolicy: 'Politika momba ny fiainana manokana',
  privacyIntro:
    'Ity politika ity dia momba ny tranonkala vavaka.app. Tsy manangona, tsy mivarotra ary tsy ' +
    'mizara angona momba anao ny mpamorona azy (Ridjvan). Tsy misy kaonty, tsy misy dokam-barotra ' +
    'ary tsy misy fanaraha-maso ny fampiasana.',
  privacySections: [
    [
      'Ny angona voatahiry',
      'Voatahiry ao amin’ny navigateur-nao ihany ny vavaka tianao, ny vavaka novakinao farany, ny ' +
        'fampahatsiahivana ary ny fikirana. Tsy alefa any amin’ny mpamorona izany.',
    ],
    [
      'Rehefa mitsidika ny tranonkala',
      'Cloudflare no mampiantrano ny tranonkala. Toy ny amin’ny tranonkala rehetra, mahazo ny ' +
        'fangatahan’ny navigateur-nao izy, ao anatin’izany ny adiresy IP, mba handefasana ny pejy ' +
        'sy hiarovana ny tranonkala. Ny politikan’ny Cloudflare no mihatra amin’izany.',
    ],
    [
      'Rehefa mizara vavaka',
      'Rehefa mizara vavaka ianao, dia alefa any amin’ny app nofidinao ny lahatsorany. Ny ' +
        'politikan’io app io no mihatra avy eo.',
    ],
    [
      'Fampahatsiahivana',
      'Ny navigateur-nao ihany no mandefa ny fampahatsiahivana, rehefa misokatra ny Vavaka. Azonao ' +
        'vonoina ao amin’ny Vavaka na ao amin’ny fikiran’ny navigateur izany.',
    ],
    [
      'Famafana ny angona',
      'Azonao esorina ao amin’ny Vavaka ny vavaka tiana sy ny fampahatsiahivana. Raha te hamafa ny ' +
        'angona rehetra ianao, dia fafao ao amin’ny fikiran’ny navigateur ny angon’ny vavaka.app.',
    ],
  ],
  privacyQuestions: 'Fanontaniana',
  privacyContact: 'Raha misy fanontaniana, dia manorata any amin’ny',
  privacyApp: 'Ny politika momba ny app apetraka amin’ny fitaovana, amin’ny teny anglisy sy frantsay',
  privacyUpdated: 'Fanavaozana farany: 16 Desambra 2026',

  contact: 'Fifandraisana',
  contactIntro:
    'Raha misy fanontaniana, hevitra, na hadisoana hitanao ao amin’ny vavaka, dia manorata aminay.',
  contactEmail: 'Mailaka',
  contactIssues: 'Tatitra ao amin’ny GitHub',
  contactIssuesNote: 'Hitan’ny rehetra ny hafatra ao, ka aza asiana ny mombamomba anao.',

  welcomeTitle: 'Vavaka Baháʼí',
  welcome: "Safidio ny sokajy iray eo amin'ny ankavia mba hamakiana ireo vavaka misy ao aminy.",

  reminders: 'Tsiahy',
  remindersEmpty: 'Mametraha fampahatsiahivana mba hivavaka isan’andro.',
  remindersLabel: 'Fampahatsiahivana',
  daily: "Isan'andro",
  reminderDays: 'Andro',
  // Monday first.
  weekdays: ['Alatsinainy', 'Talata', 'Alarobia', 'Alakamisy', 'Zoma', 'Asabotsy', 'Alahady'],
  addReminder: 'Hanampy fampahatsiahivana',
  editReminder: 'Ovay ny fampahatsiahivana',
  reminderLabel: 'Lohateny',
  reminderTime: 'Ora',
  saveReminder: 'Tehirizo',
  cancel: 'Hanafoana',
  reminderTimeInUse: 'Efa misy fampahatsiahivana amin’io ora sy andro io.',
  tooManyReminders:
    'Tsy afaka mihoatra ny 64 isan-kerinandro ny fampahatsiahivana: isaina avy ny andro voafidy. ' +
    'Esory ny sasany na ahenao ny andro.',
  reminderSaveFailed: 'Tsy voatahiry ny fampahatsiahivana.',
  deleteReminder: 'Fafao',
  permissionDenied: 'Tsy nahazo alalana handefa fampahatsiahivana.',
  reminderTitle: 'Fotoana hivavahana',
  reminderBody: 'Andao hivavaka.',
  hours: 'ora',
  minutes: 'minitra',
  choosePrayer: 'Hifidy vavaka',
  removePrayer: 'Esory ny vavaka',
  morningPrayer: 'Vavaka ny maraina',
  eveningPrayer: 'Vavaka ny hariva',
} as const

export const supportEmail = 'support@vavaka.app'
export const issuesUrl = 'https://github.com/darijavan/vavaka/issues'
export const appPrivacyUrl = 'https://github.com/darijavan/vavaka/blob/main/PRIVACY.md'
