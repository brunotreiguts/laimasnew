// Load .env files. Unlike `next dev`, a standalone tsx script does not load
// .env automatically, so PAYLOAD_SECRET/DATABASE_URL would otherwise be
// undefined here (same pattern used in vitest.setup.ts).
import 'dotenv/config'

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const dirname = path.dirname(fileURLToPath(import.meta.url))

async function seed() {
  const payload = await getPayload({ config })

  // --- Services ---
  const servicesData = [
    {
      icon: 'sand',
      order: 1,
      lv: {
        title: 'Smilšu spēles terapija',
        description:
          'Dziļa neverbāla metode bērniem un pieaugušajiem, kas palīdz izteikt emocijas, pārvarēt trauksmi un atrast iekšējo līdzsvaru caur simbolisku smilšu pasaules veidošanu.',
        formatLabel: 'Individuālas sesijas',
        durationLabel: '45-60 min',
        pageContent:
          'Smilšu spēles terapija ir maiga, neverbāla pieeja, kas ļauj bērniem un pieaugušajiem izteikt to, ko bieži ir grūti pateikt vārdos. Izmantojot smiltis un nelielas figūriņas, klients rada savu iekšējo pasauli redzamā veidā, kas palīdz terapeitam un klientam kopā izprast emocijas, bailes un konfliktus. Metode ir īpaši noderīga bērniem ar trauksmi, uzvedības grūtībām vai pārdzīvotu stresu, kā arī pieaugušajiem, kuri meklē dziļāku pašizpratni.',
      },
      en: {
        title: 'Sand Play Therapy',
        description:
          'A deep non-verbal method for children and adults that helps express emotions, overcome anxiety, and find inner balance through symbolic sand-world building.',
        formatLabel: 'Individual sessions',
        durationLabel: '45-60 min',
        pageContent:
          'Sand play therapy is a gentle, non-verbal approach that lets children and adults express what is often hard to put into words. Using sand and small figures, the client shapes an inner world made visible, helping therapist and client together understand emotions, fears, and conflicts. The method is especially useful for children with anxiety, behavioral difficulties, or experienced stress, as well as adults seeking deeper self-understanding.',
      },
    },
    {
      icon: 'montessori',
      order: 2,
      lv: {
        title: 'Montesorī skoliņa',
        description:
          'Attīstošas nodarbības bērniem, balstītas uz Marijas Montesorī pedagoģiskajiem principiem. Veicina patstāvību, loģisko domāšanu, radošumu un koncentrēšanos.',
        formatLabel: 'Grupās un individuāli',
        durationLabel: 'Vecums: 1.5 - 7 gadi',
        pageContent:
          'Mūsu Montesorī skoliņa piedāvā rūpīgi sagatavotu vidi, kurā bērns pats izvēlas nodarbes atbilstoši savām interesēm un attīstības tempam. Pedagogi novēro katru bērnu individuāli, sniedzot atbalstu tieši tad, kad tas nepieciešams. Nodarbībās izmanto Montesorī materiālus, kas attīsta sīko motoriku, loģisko domāšanu, valodu un patstāvību, vienlaikus veidojot cieņpilnu attieksmi pret sevi, citiem un apkārtējo vidi.',
      },
      en: {
        title: 'Montessori Nursery',
        description:
          'Developmental classes for children based on Maria Montessori\'s educational principles. Builds independence, logical thinking, creativity, and focus.',
        formatLabel: 'Group and individual',
        durationLabel: 'Ages: 1.5 - 7',
        pageContent:
          'Our Montessori nursery offers a carefully prepared environment where each child chooses activities suited to their own interests and pace of development. Teachers observe every child individually, stepping in with support exactly when it is needed. Classes use Montessori materials that build fine motor skills, logical thinking, language, and independence, while fostering a respectful attitude toward oneself, others, and the surrounding environment.',
      },
    },
    {
      icon: 'psychology',
      order: 3,
      lv: {
        title: 'Bērnu un ģimenes psihologi',
        description:
          'Profesionāls atbalsts krīzes situācijās, uzvedības un saskarsmes grūtību risināšanā, attiecību veidošanā starp vecākiem un bērniem, kā arī pusaudžu vecumposma izaicinājumos.',
        formatLabel: 'Konsultācijas',
        durationLabel: 'Bērniem & Vecākiem',
        pageContent:
          'Mūsu psihologi strādā gan ar bērniem un pusaudžiem, gan ar vecākiem, palīdzot risināt uzvedības, emociju regulācijas un ģimenes attiecību jautājumus. Konsultācijās tiek izmantotas vecumam atbilstošas metodes — sarunas, spēles, zīmēšana un citi radoši paņēmieni, kas palīdz bērnam justies droši, izsakot savas domas un jūtas. Vecākiem piedāvājam praktiskus ieteikumus, kā atbalstīt bērnu ikdienā un mājās turpināt terapijā aizsākto darbu.',
      },
      en: {
        title: 'Child & Family Psychologists',
        description:
          'Professional support in crisis situations, resolving behavioral and communication difficulties, building relationships between parents and children, and navigating teenage challenges.',
        formatLabel: 'Consultations',
        durationLabel: 'For children & parents',
        pageContent:
          'Our psychologists work with children, teenagers, and parents alike, helping resolve behavioral issues, emotional regulation, and family relationship challenges. Sessions use age-appropriate methods — conversation, play, drawing, and other creative techniques that help a child feel safe expressing their thoughts and feelings. For parents, we offer practical guidance on supporting their child day to day and continuing the work started in therapy at home.',
      },
    },
    {
      icon: 'special-ed',
      order: 4,
      lv: {
        title: 'Speciālais pedagogs',
        description:
          'Palīdzība mācīšanās grūtību novēršanā, uzmanības un uztveres trenēšanā, kā arī atbalsts bērniem ar īpašām mācību vajadzībām un sagatavošanās skolai.',
        formatLabel: 'Individuāls plāns',
        durationLabel: 'Regulāras nodarbības',
        pageContent:
          'Speciālais pedagogs izstrādā katram bērnam individuālu atbalsta plānu, kas balstīts uz konkrētajām mācīšanās vajadzībām — vai tā būtu lasīšana, rakstīšana, matemātika, uzmanības noturība vai uztveres grūtības. Regulārās nodarbībās izmanto strukturētas, secīgas metodes, kas ļauj bērnam pakāpeniski apgūt jaunas prasmes un just panākumus. Cieša sadarbība ar vecākiem un, ja nepieciešams, ar skolu palīdz radīt vienotu, atbalstošu vidi bērna attīstībai.',
      },
      en: {
        title: 'Special Education Teacher',
        description:
          'Help overcoming learning difficulties, training attention and perception, and support for children with special learning needs and school preparation.',
        formatLabel: 'Individual plan',
        durationLabel: 'Regular sessions',
        pageContent:
          'Our special education teacher builds an individual support plan for each child based on their specific learning needs — whether that\'s reading, writing, math, attention, or perception difficulties. Regular sessions use structured, sequential methods that let the child gradually master new skills and feel a sense of progress. Close cooperation with parents, and with school when needed, helps create a consistent, supportive environment for the child\'s development.',
      },
    },
    {
      icon: 'parent-groups',
      order: 5,
      lv: {
        title: 'Vecāku sarunu grupas & kursi',
        description:
          'Pieredzes apmaiņa un praktiski padomi par bērnu audzināšanu, robežu noteikšanu, emociju vadīšanu un mierīgas, atbalstošas mājas vides radīšanu.',
        formatLabel: 'Mazās grupas',
        durationLabel: 'Vakaros & Brīvdienās',
      },
      en: {
        title: 'Parent Discussion Groups & Courses',
        description:
          'Shared experience and practical advice on raising children, setting boundaries, managing emotions, and creating a calm, supportive home environment.',
        formatLabel: 'Small groups',
        durationLabel: 'Evenings & weekends',
      },
    },
    {
      icon: 'consultation',
      order: 6,
      lv: {
        title: 'Pieteikties pirmajai sarunai',
        description:
          'Neesat pārliecināti, kurš virziens ir piemērotākais? Sazinieties ar mūsu koordinatoru, lai kopīgi izvērtētu situāciju un piemeklētu labāko speciālistu.',
        formatLabel: 'Rakstīt mums',
        durationLabel: 'Atbildam 24h laikā',
      },
      en: {
        title: 'Book Your First Conversation',
        description:
          'Not sure which direction is right for you? Contact our coordinator so we can assess the situation together and find the best specialist for you.',
        formatLabel: 'Write to us',
        durationLabel: 'We reply within 24h',
      },
    },
  ] as const

  const createdServices: Record<string, number> = {}

  for (const service of servicesData) {
    const doc = await payload.create({
      collection: 'services',
      locale: 'lv',
      data: {
        title: service.lv.title,
        description: service.lv.description,
        formatLabel: service.lv.formatLabel,
        durationLabel: service.lv.durationLabel,
        pageContent: 'pageContent' in service.lv ? service.lv.pageContent : undefined,
        icon: service.icon,
        order: service.order,
      },
    })
    await payload.update({
      collection: 'services',
      id: doc.id,
      locale: 'en',
      data: {
        title: service.en.title,
        description: service.en.description,
        formatLabel: service.en.formatLabel,
        durationLabel: service.en.durationLabel,
        pageContent: 'pageContent' in service.en ? service.en.pageContent : undefined,
      },
    })
    createdServices[service.icon] = doc.id
  }

  // --- Pricing items ---
  const pricingData = [
    { icon: 'sand', priceEur: 40, lv: 'Smilšu spēles terapija', en: 'Sand play therapy', order: 1 },
    { icon: 'montessori', priceEur: 35, lv: 'Montesorī nodarbība', en: 'Montessori session', order: 2 },
    { icon: 'psychology', priceEur: 45, lv: 'Psihologa konsultācija', en: 'Psychologist consultation', order: 3 },
    { icon: 'special-ed', priceEur: 40, lv: 'Speciālā pedagoga nodarbība', en: 'Special education session', order: 4 },
  ]

  for (const item of pricingData) {
    const doc = await payload.create({
      collection: 'pricing-items',
      locale: 'lv',
      data: {
        label: item.lv,
        price: item.priceEur,
        unitLabel: '/ sesija',
        service: createdServices[item.icon],
        order: item.order,
      },
    })
    await payload.update({
      collection: 'pricing-items',
      id: doc.id,
      locale: 'en',
      data: {
        label: item.en,
        unitLabel: '/ session',
      },
    })
  }

  // --- Site settings ---
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'lv',
    data: {
      phone: '+371 28356402',
      email: 'info@laimas.lv',
      address: 'Rīga, Meža iela 4, 5. stāvs, LV-1046',
      hoursLabel: 'P.-Pk. 09:00 - 19:00',
      navLabels: {
        home: 'Sākums',
        services: 'Speciālisti',
        psychologists: 'Psihologi',
        sandTherapy: 'Smilšu terapija',
        montessori: 'Montesori skoliņa',
        specialEducation: 'Speciālais pedagogs',
        speechTherapy: 'Logopēds',
        gallery: 'Galerija',
        pricing: 'Cenas',
        contact: 'Kontakti',
      },
    },
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      address: 'Riga, Meža iela 4, 5th floor, LV-1046',
      hoursLabel: 'Mon-Fri 09:00 - 19:00',
      navLabels: {
        home: 'Home',
        services: 'Specialists',
        psychologists: 'Psychologists',
        sandTherapy: 'Sand Therapy',
        montessori: 'Montessori Nursery',
        specialEducation: 'Special Educator',
        speechTherapy: 'Speech Therapist',
        gallery: 'Gallery',
        pricing: 'Pricing',
        contact: 'Contact',
      },
    },
  })

  // --- Home page ---
  // NOTE: `stats` is an array field with localized subfields. Payload/Postgres
  // treats each locale-scoped `updateGlobal` on an array field as
  // authoritative for that locale's rows — writing a second locale without
  // reusing the first write's row `id`s wipes the first locale's array data
  // (verified directly; this is how the admin UI itself avoids the problem,
  // by editing the same rows across a locale switch rather than recreating
  // them). Capture the LV write's returned row ids and reuse them in the EN
  // write below.
  const homePageLv = await payload.updateGlobal({
    slug: 'home-page',
    locale: 'lv',
    data: {
      eyebrow: 'Mājas lieliem un maziem',
      heading: 'Vieta, kur bērniem un ģimenēm augt dzīvespriekā un harmonijā',
      introText:
        'Mūsu „LAIMAS" lai ir kā māju nosaukums. Nu jau teju astoņu gadu laikā zem viena jumta esam sapulcējušies dažādi speciālisti, kurus vieno vēlme un zināšanas palīdzēt gan bērniem, gan viņu vecākiem.',
      secondaryText:
        'Esam centriņš ģimenēm, tātad lielam un mazam. Mazam, lai augtu gan garīgi, gan fiziski dzīvespriecīgs, lielam, lai dzīves prieks un gudrība pietiktu gan pašam, gan tiem, par kuriem esam atbildīgi.',
      primaryCtaLabel: 'Mūsu pakalpojumi',
      secondaryCtaLabel: 'Laimas zīmju nozīme',
      stats: [
        { value: '8+', label: 'Gadu pieredze un atbalsts' },
        { value: '100%', label: 'Sertificēti speciālisti' },
      ],
    },
  })
  const homeStatsEn = [
    { label: 'Years of experience and support' },
    { label: 'Certified specialists' },
  ]
  await payload.updateGlobal({
    slug: 'home-page',
    locale: 'en',
    data: {
      eyebrow: 'A home for the big and small',
      heading: 'A place for children and families to grow in joy and harmony',
      introText:
        'Let our "LAIMAS" be like the name of a home. For nearly eight years now, various specialists united by the desire and knowledge to help both children and their parents have gathered under one roof.',
      secondaryText:
        'We are a small center for families, big and small alike. For the little ones, to grow joyful in mind and body; for the grown-ups, so that life\'s joy and wisdom is enough both for themselves and those they are responsible for.',
      primaryCtaLabel: 'Our services',
      secondaryCtaLabel: 'The meaning of the Laima symbols',
      // Reuse the LV write's row ids so this update edits the same rows
      // instead of replacing them (see NOTE above).
      stats: (homePageLv.stats ?? []).map((row, i) => ({
        id: row.id,
        value: row.value,
        label: homeStatsEn[i].label,
      })),
    },
  })

  // --- About page ---
  // Same locale-array-id caveat as home-page.stats above applies to
  // philosophySymbols — capture LV's row ids and reuse them in the EN write.
  const aboutPageLv = await payload.updateGlobal({
    slug: 'about-page',
    locale: 'lv',
    data: {
      heading: 'Par centru "LAIMAS"',
      introText:
        'Esam atbalsta un attīstības centrs ģimenēm, kas apvieno dažādus speciālistus zem viena jumta, lai sniegtu cieņpilnu un profesionālu atbalstu katram bērnam un vecākam.',
      philosophyEyebrow: 'Mūsu saknes un simbolika',
      philosophyQuote: '„Laima - Liktenis. Mūžs. Sakārtots, ritmisks laiks. Laime svētība, veiksme."',
      philosophyIntro:
        'Laimas galvenā izpausme sadarbībā ar Dievu ir cilvēku mūža darināšana, likšana, vēlēšana, lemšana. Laimas ziņā ir viss, kas saistīts ar mūžu, likteni, viņa ir arī bāreņu aizbildne, dod ļaudīm padomu un rāda pareizo ceļu uz veiksmi un labklājību.',
      philosophySymbols: [
        {
          name: 'Laimas zīme',
          subtitle: 'Mūžība un ritms',
          description:
            'Simbolizē mūžību un ritmu. Likteņa klātbūtni un svētību katram dzīves posmam.',
        },
        {
          name: 'Laimas slotiņa',
          subtitle: 'Aizsardzība un jauns sākums',
          description:
            'It kā aizslauka nevēlamo un aizsargā no ļauna. Vertikālās svītras rakstā simbolizē sākumu un beigas - ir beidzies viens posms un sācies nākamais.',
        },
      ],
    },
  })
  const philosophySymbolsEn = [
    {
      name: 'Laimas zīme (The Sign of Laima)',
      subtitle: 'Eternity and rhythm',
      description: 'Symbolizes eternity and rhythm — the presence of fate and a blessing for every stage of life.',
    },
    {
      name: 'Laimas slotiņa (The Broom of Laima)',
      subtitle: 'Protection and new beginnings',
      description:
        'As if sweeping away the unwanted and guarding against harm. The vertical strokes in the pattern symbolize an ending and a beginning — one stage has closed and the next has begun.',
    },
  ]
  await payload.updateGlobal({
    slug: 'about-page',
    locale: 'en',
    data: {
      heading: 'About the "LAIMAS" Center',
      introText:
        'We are a support and development center for families, bringing together specialists from different fields under one roof to offer respectful, professional support to every child and parent.',
      philosophyEyebrow: 'Our roots and symbolism',
      philosophyQuote: '"Laima - Fate. Life. Ordered, rhythmic time. Happiness, blessing, fortune."',
      philosophyIntro:
        'Laima\'s main role, in partnership with God, is the shaping and deciding of human life. Everything connected to life and fate falls under Laima\'s care; she is also the guardian of orphans, giving people guidance toward the right path to fortune and wellbeing.',
      // Reuse the LV write's row ids so this update edits the same rows
      // instead of replacing them (see NOTE above).
      philosophySymbols: (aboutPageLv.philosophySymbols ?? []).map((row, i) => ({
        id: row.id,
        name: philosophySymbolsEn[i].name,
        subtitle: philosophySymbolsEn[i].subtitle,
        description: philosophySymbolsEn[i].description,
      })),
    },
  })

  // --- Services page ---
  await payload.updateGlobal({
    slug: 'services-page',
    locale: 'lv',
    data: {
      eyebrow: 'Zināšanas un sirsnība',
      heading: 'Mūsu speciālistu pakalpojumi un nodarbības',
      introText: 'Katram bērnam un vecākam nodrošinām individuāli pielāgotu, cieņpilnu un profesionālu pieeju.',
    },
  })
  await payload.updateGlobal({
    slug: 'services-page',
    locale: 'en',
    data: {
      eyebrow: 'Knowledge and warmth',
      heading: 'Our specialists\' services and classes',
      introText: 'We provide every child and parent with an individually tailored, respectful, and professional approach.',
    },
  })

  // --- Contact page ---
  await payload.updateGlobal({
    slug: 'contact-page',
    locale: 'lv',
    data: {
      eyebrow: 'Mēs jūs gaidām',
      heading: 'Sazinieties ar mums vai piesakiet konsultāciju',
      introText: 'Mūsu mājīgās telpas ir pielāgotas tam, lai gan bērns, gan pieaugušais justos brīvi, mierīgi un pieņemti.',
      pricingPolicyText: 'Konsultācijas un nodarbības no 35 € / sesija',
      directionsText:
        'Tramvaji – 1, 2, 5\nAutobusi – 22, 32, 43, 3\nTrolejbuss – 9\nIr pieejama arī autostāvieta pie ieejas uz vienu stundu (Draudzīgs atgādinājums - noteikti norādiet laiku, kurā novietojāt auto!)',
    },
  })
  await payload.updateGlobal({
    slug: 'contact-page',
    locale: 'en',
    data: {
      eyebrow: 'We look forward to meeting you',
      heading: 'Get in touch or book a consultation',
      introText: 'Our cozy space is designed so that both children and adults feel free, calm, and welcome.',
      pricingPolicyText: 'Consultations and sessions from €35 / session',
      directionsText:
        'Trams – 1, 2, 5\nBuses – 22, 32, 43, 3\nTrolleybus – 9\nParking is also available by the entrance for up to one hour (Friendly reminder — please note the time you parked!)',
    },
  })

  // --- Pricing page ---
  await payload.updateGlobal({
    slug: 'pricing-page',
    locale: 'lv',
    data: {
      eyebrow: 'Skaidra un godīga cenu politika',
      heading: 'Pakalpojumu cenas',
      introText: 'Konsultācijas un nodarbības no 35 € / sesija. Precīzu cenu par konkrētu pakalpojumu variet redzēt zemāk.',
    },
  })
  await payload.updateGlobal({
    slug: 'pricing-page',
    locale: 'en',
    data: {
      eyebrow: 'Clear, fair pricing',
      heading: 'Service Pricing',
      introText: 'Consultations and sessions from €35 / session. See the exact price for each service below.',
    },
  })

  // --- Specialists page ---
  await payload.updateGlobal({
    slug: 'specialists-page',
    locale: 'lv',
    data: {
      eyebrow: 'Iepazīsties ar komandu',
      heading: 'Mūsu speciālisti',
      introText: 'Katru klientu pavada pieredzējis speciālists, kas rūpīgi izvēlēts atbilstoši jūsu vajadzībām.',
    },
  })
  await payload.updateGlobal({
    slug: 'specialists-page',
    locale: 'en',
    data: {
      eyebrow: 'Meet the team',
      heading: 'Our Specialists',
      introText: 'Every client is guided by an experienced specialist, carefully matched to their needs.',
    },
  })

  // --- Gallery page ---
  // No images seeded — add photos through the admin UI (Gallery Page global).
  await payload.updateGlobal({
    slug: 'gallery-page',
    locale: 'lv',
    data: {
      eyebrow: 'Ieskats ikdienā',
      heading: 'Galerija',
      introText: 'Mirkļi no mūsu telpām un nodarbībām.',
    },
  })
  await payload.updateGlobal({
    slug: 'gallery-page',
    locale: 'en',
    data: {
      eyebrow: 'A look inside',
      heading: 'Gallery',
      introText: 'Moments from our spaces and sessions.',
    },
  })

  // --- Specialists ---
  const specialistsData = [
    {
      photo: 'photo-1.png',
      firstName: 'Vārds',
      lastName: 'Ābele',
      phone: '+371 28356402',
      email: 'test@example.com',
      lv: 'Psiholoģiskā konsultēšana individuāli un ģimenēm\nDarbs ar smilšu spēļu terapijas metodi\nMontesori terapija\nAttīstošās nodarbības bērniem',
      en: 'Individual and family psychological counseling\nWork with the sand play therapy method\nMontessori therapy\nDevelopmental classes for children',
      order: 1,
    },
    {
      photo: 'photo-2.png',
      firstName: 'Vārds',
      lastName: 'Paraugs',
      phone: '+371 20000000',
      email: undefined,
      lv: 'Psiholoģiskā konsultēšana individuāli un ģimenēm\nDiagnostika\nDarbs ar smilšu spēļu terapijas metodi',
      en: 'Individual and family psychological counseling\nDiagnostics\nWork with the sand play therapy method',
      order: 2,
    },
    {
      photo: 'photo-3.png',
      firstName: 'Vārds',
      lastName: 'Paraugs',
      phone: '+371 20000000',
      email: undefined,
      lv: 'Speciālais pedagogs\nMontesori terapija\nAttīstošās nodarbības bērniem',
      en: 'Special education teacher\nMontessori therapy\nDevelopmental classes for children',
      order: 3,
    },
    {
      photo: 'photo-4.png',
      firstName: 'Vārds',
      lastName: 'Paraugs',
      phone: '+371 20000000',
      email: undefined,
      lv: 'Klīniskā psiholoģe\nPsihoterapeite apmācībā',
      en: 'Clinical psychologist\nPsychotherapist in training',
      order: 4,
    },
  ] as const

  for (const specialist of specialistsData) {
    const photoPath = path.resolve(dirname, 'seed-assets/specialists', specialist.photo)
    const photoBuffer = fs.readFileSync(photoPath)
    const media = await payload.create({
      collection: 'media',
      locale: 'lv',
      data: { alt: `${specialist.firstName} ${specialist.lastName}` },
      file: {
        data: photoBuffer,
        mimetype: 'image/png',
        name: specialist.photo,
        size: photoBuffer.length,
      },
    })

    const doc = await payload.create({
      collection: 'specialists',
      locale: 'lv',
      data: {
        image: media.id,
        firstName: specialist.firstName,
        lastName: specialist.lastName,
        phone: specialist.phone,
        email: specialist.email,
        description: specialist.lv,
        order: specialist.order,
      },
    })
    await payload.update({
      collection: 'specialists',
      id: doc.id,
      locale: 'en',
      data: { description: specialist.en },
    })
  }

  console.log('Seed complete.')
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
