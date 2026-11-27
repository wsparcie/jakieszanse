import {
  PrismaClient,
  UniversityType,
  StudyLevel,
  StudyMode,
  MaturaLevel,
} from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Admin user: only with SEED_ADMIN_PASSWORD (12+ characters). Created once; later runs
  // never reset the password.
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? ''
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@jakieszanse.pl'
  if (adminPassword.length >= 12) {
    const adminHash = await bcrypt.hash(adminPassword, 12)
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        passwordHash: adminHash,
        name: 'Administrator',
        role: 'ADMIN',
        emailVerifiedAt: new Date(),
      },
    })
  } else {
    console.log('No admin account: SEED_ADMIN_PASSWORD is not set or shorter than 12 characters')
  }

  if (process.env.SEED_DEMO_DATA === 'false') {
    console.log('SEED_DEMO_DATA=false: no demo or sample data')
    return
  }

  // Demo data goes into an empty database only, so the container can run the seed on every start.
  if ((await prisma.university.count()) > 0) {
    console.log('Universities already present, skipping demo data')
    await seedSamples()
    return
  }

  // Universities
  const universities = await Promise.all([
    prisma.university.upsert({
      where: { slug: 'uw' },
      update: {},
      create: {
        name: 'Uniwersytet Warszawski',
        slug: 'uw',
        shortName: 'UW',
        city: 'Warszawa',
        voivodeship: 'mazowieckie',
        type: UniversityType.PUBLIC,
        website: 'https://www.uw.edu.pl',
        description:
          'Największy i najlepszy polski uniwersytet, założony w 1816 roku.',
        researchCount: 4200,
        patentCount: 180,
        foundedYear: 1816,
      },
    }),
    prisma.university.upsert({
      where: { slug: 'uj' },
      update: {},
      create: {
        name: 'Uniwersytet Jagielloński',
        slug: 'uj',
        shortName: 'UJ',
        city: 'Kraków',
        voivodeship: 'małopolskie',
        type: UniversityType.PUBLIC,
        website: 'https://www.uj.edu.pl',
        description: 'Najstarsza polska uczelnia, założona w 1364 roku.',
        researchCount: 3800,
        patentCount: 160,
        foundedYear: 1364,
      },
    }),
    prisma.university.upsert({
      where: { slug: 'pw' },
      update: {},
      create: {
        name: 'Politechnika Warszawska',
        slug: 'pw',
        shortName: 'PW',
        city: 'Warszawa',
        voivodeship: 'mazowieckie',
        type: UniversityType.PUBLIC,
        website: 'https://www.pw.edu.pl',
        description:
          'Wiodąca polska uczelnia techniczna, założona w 1915 roku.',
        researchCount: 3100,
        patentCount: 420,
        foundedYear: 1915,
      },
    }),
    prisma.university.upsert({
      where: { slug: 'pwr' },
      update: {},
      create: {
        name: 'Politechnika Wrocławska',
        slug: 'pwr',
        shortName: 'PWr',
        city: 'Wrocław',
        voivodeship: 'dolnośląskie',
        type: UniversityType.PUBLIC,
        website: 'https://pwr.edu.pl',
        description: 'Jedna z czołowych polskich uczelni technicznych.',
        researchCount: 2600,
        patentCount: 380,
        foundedYear: 1945,
      },
    }),
    prisma.university.upsert({
      where: { slug: 'agh' },
      update: {},
      create: {
        name: 'AGH Akademia Górniczo-Hutnicza',
        slug: 'agh',
        shortName: 'AGH',
        city: 'Kraków',
        voivodeship: 'małopolskie',
        type: UniversityType.PUBLIC,
        website: 'https://www.agh.edu.pl',
        description: 'Czołowa polska uczelnia techniczna w Krakowie.',
        researchCount: 2400,
        patentCount: 350,
        foundedYear: 1919,
      },
    }),
  ])

  console.log(`✅ Created ${universities.length} universities`)

  // Fields of study
  const fields = await Promise.all([
    prisma.fieldOfStudy.upsert({
      where: { slug: 'informatyka-inzynierska' },
      update: {},
      create: {
        name: 'Informatyka',
        slug: 'informatyka-inzynierska',
        level: StudyLevel.BACHELOR,
        isced: '0613',
        description:
          'Kierunek obejmujący programowanie, algorytmikę, systemy informatyczne i inżynierię oprogramowania.',
      },
    }),
    prisma.fieldOfStudy.upsert({
      where: { slug: 'informatyka-magisterska' },
      update: {},
      create: {
        name: 'Informatyka',
        slug: 'informatyka-magisterska',
        level: StudyLevel.MASTER,
        isced: '0613',
        description: 'Studia II stopnia z informatyki.',
      },
    }),
    prisma.fieldOfStudy.upsert({
      where: { slug: 'prawo' },
      update: {},
      create: {
        name: 'Prawo',
        slug: 'prawo',
        level: StudyLevel.UNIFIED,
        isced: '0421',
        description: 'Jednolite studia magisterskie z zakresu prawa.',
      },
    }),
    prisma.fieldOfStudy.upsert({
      where: { slug: 'medycyna' },
      update: {},
      create: {
        name: 'Lekarski',
        slug: 'medycyna',
        level: StudyLevel.UNIFIED,
        isced: '0912',
        description:
          'Jednolite studia magisterskie przygotowujące do wykonywania zawodu lekarza.',
      },
    }),
    prisma.fieldOfStudy.upsert({
      where: { slug: 'ekonomia' },
      update: {},
      create: {
        name: 'Ekonomia',
        slug: 'ekonomia',
        level: StudyLevel.BACHELOR,
        isced: '0311',
        description:
          'Kierunek obejmujący mikroekonomię, makroekonomię, finanse i politykę gospodarczą.',
      },
    }),
    prisma.fieldOfStudy.upsert({
      where: { slug: 'psychologia' },
      update: {},
      create: {
        name: 'Psychologia',
        slug: 'psychologia',
        level: StudyLevel.UNIFIED,
        isced: '0313',
        description: 'Jednolite studia magisterskie z psychologii.',
      },
    }),
    prisma.fieldOfStudy.upsert({
      where: { slug: 'budownictwo' },
      update: {},
      create: {
        name: 'Budownictwo',
        slug: 'budownictwo',
        level: StudyLevel.BACHELOR,
        isced: '0732',
        description:
          'Kierunek techniczny obejmujący projektowanie i budowę obiektów budowlanych.',
      },
    }),
  ])

  console.log(`✅ Created ${fields.length} fields of study`)

  // University programs
  const [uw, uj, pw, pwr, agh] = universities
  const [
    informatykaInz,
    informatykaMag,
    prawo,
    medycyna,
    ekonomia,
    psychologia,
    budownictwo,
  ] = fields

  const programs = await Promise.all([
    prisma.universityProgram.create({
      data: {
        universityId: pw.id,
        fieldId: informatykaInz.id,
        mode: StudyMode.STATIONARY,
        ects: 210,
        durationSemesters: 7,
        maturaSubjects: ['matematyka', 'informatyka', 'język angielski'],
        specializations: [
          'Sztuczna inteligencja',
          'Cyberbezpieczeństwo',
          'Inżynieria oprogramowania',
        ],
        programUrl: 'https://www.elka.pw.edu.pl',
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: pwr.id,
        fieldId: informatykaInz.id,
        mode: StudyMode.STATIONARY,
        ects: 210,
        durationSemesters: 7,
        maturaSubjects: ['matematyka', 'informatyka', 'język angielski'],
        specializations: [
          'Systemy rozproszone',
          'Data Science',
          'Sieci komputerowe',
        ],
        programUrl: 'https://wit.pwr.edu.pl',
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: agh.id,
        fieldId: informatykaInz.id,
        mode: StudyMode.STATIONARY,
        ects: 210,
        durationSemesters: 7,
        maturaSubjects: ['matematyka', 'informatyka'],
        specializations: [
          'Uczenie maszynowe',
          'Grafika komputerowa',
          'Bazy danych',
        ],
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: uw.id,
        fieldId: prawo.id,
        mode: StudyMode.STATIONARY,
        ects: 300,
        durationSemesters: 10,
        maturaSubjects: ['język polski', 'historia', 'wiedza o społeczeństwie'],
        specializations: [
          'Prawo cywilne',
          'Prawo karne',
          'Prawo gospodarcze',
          'Prawo międzynarodowe',
        ],
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: uj.id,
        fieldId: prawo.id,
        mode: StudyMode.STATIONARY,
        ects: 300,
        durationSemesters: 10,
        maturaSubjects: ['język polski', 'historia', 'wiedza o społeczeństwie'],
        specializations: [
          'Prawo europejskie',
          'Prawo finansowe',
          'Kryminologia',
        ],
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: uw.id,
        fieldId: ekonomia.id,
        mode: StudyMode.STATIONARY,
        ects: 180,
        durationSemesters: 6,
        maturaSubjects: ['matematyka', 'język angielski'],
        specializations: ['Ekonomia menedżerska', 'Finanse', 'Ekonometria'],
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: uj.id,
        fieldId: psychologia.id,
        mode: StudyMode.STATIONARY,
        ects: 300,
        durationSemesters: 10,
        maturaSubjects: ['biologia', 'język polski'],
        specializations: [
          'Psychologia kliniczna',
          'Psychologia społeczna',
          'Neuropsychologia',
        ],
      },
    }),
    prisma.universityProgram.create({
      data: {
        universityId: pw.id,
        fieldId: budownictwo.id,
        mode: StudyMode.STATIONARY,
        ects: 210,
        durationSemesters: 7,
        maturaSubjects: ['matematyka', 'fizyka'],
        specializations: [
          'Konstrukcje budowlane',
          'Drogi i mosty',
          'Geotechnika',
        ],
      },
    }),
  ])

  console.log(`✅ Created ${programs.length} programs`)

  // Yearly stats for IT at PW
  const pwItProgram = programs[0]
  await prisma.programYearlyStats.createMany({
    skipDuplicates: true,
    data: [
      {
        programId: pwItProgram.id,
        year: 2021,
        pointThreshold: 68.5,
        acceptanceLimit: 180,
        applicantsCount: 1240,
        enrolledCount: 178,
        graduatesCount: null,
        dropoutsCount: null,
        acceptanceRate: 0.143,
        completionRate: null,
      },
      {
        programId: pwItProgram.id,
        year: 2022,
        pointThreshold: 72.1,
        acceptanceLimit: 180,
        applicantsCount: 1380,
        enrolledCount: 174,
        graduatesCount: 142,
        dropoutsCount: 22,
        acceptanceRate: 0.126,
        completionRate: 0.866,
        dropoutRate: 0.134,
      },
      {
        programId: pwItProgram.id,
        year: 2023,
        pointThreshold: 74.3,
        acceptanceLimit: 200,
        applicantsCount: 1520,
        enrolledCount: 196,
        graduatesCount: null,
        dropoutsCount: null,
        acceptanceRate: 0.129,
      },
    ],
  })

  // Employment stats for IT at PW
  await prisma.employmentStats.createMany({
    skipDuplicates: true,
    data: [
      {
        programId: pwItProgram.id,
        year: 2022,
        unemploymentRisk: 0.021,
        relativeUnemploymentIndex: 0.42,
        avgJobSearchTimeMonths: 0.8,
        workingInFirstYearPct: 0.94,
        workTimePercent: 0.91,
        medianSalary: 8200,
        relativeWageIndex: 1.68,
        p25Salary: 6400,
        p75Salary: 11500,
        p90Salary: 16000,
      },
      {
        programId: pwItProgram.id,
        year: 2023,
        unemploymentRisk: 0.018,
        relativeUnemploymentIndex: 0.38,
        avgJobSearchTimeMonths: 0.6,
        workingInFirstYearPct: 0.95,
        workTimePercent: 0.93,
        medianSalary: 9400,
        relativeWageIndex: 1.82,
        p25Salary: 7200,
        p75Salary: 13000,
        p90Salary: 18500,
      },
    ],
  })

  // Matura stats
  await prisma.maturaStats.createMany({
    skipDuplicates: true,
    data: [
      {
        year: 2023,
        subject: 'Matematyka',
        level: MaturaLevel.EXTENDED,
        avgScore: 48.2,
        p25Score: 35.0,
        p50Score: 46.0,
        p75Score: 62.0,
        p90Score: 78.0,
        graduates: 165400,
      },
      {
        year: 2023,
        subject: 'Matematyka',
        level: MaturaLevel.BASIC,
        avgScore: 62.1,
        p25Score: 50.0,
        p50Score: 63.0,
        p75Score: 76.0,
        p90Score: 87.0,
        graduates: 145200,
      },
      {
        year: 2023,
        subject: 'Język polski',
        level: MaturaLevel.BASIC,
        avgScore: 58.4,
        p25Score: 48.0,
        p50Score: 58.0,
        p75Score: 70.0,
        p90Score: 80.0,
        graduates: 310000,
      },
      {
        year: 2023,
        subject: 'Język angielski',
        level: MaturaLevel.EXTENDED,
        avgScore: 71.3,
        p25Score: 58.0,
        p50Score: 74.0,
        p75Score: 87.0,
        p90Score: 95.0,
        graduates: 190000,
      },
      {
        year: 2023,
        subject: 'Informatyka',
        level: MaturaLevel.EXTENDED,
        avgScore: 59.8,
        p25Score: 44.0,
        p50Score: 60.0,
        p75Score: 76.0,
        p90Score: 90.0,
        graduates: 18200,
      },
      {
        year: 2023,
        subject: 'Fizyka',
        level: MaturaLevel.EXTENDED,
        avgScore: 52.4,
        p25Score: 38.0,
        p50Score: 51.0,
        p75Score: 67.0,
        p90Score: 83.0,
        graduates: 42100,
      },
      {
        year: 2023,
        subject: 'Biologia',
        level: MaturaLevel.EXTENDED,
        avgScore: 54.1,
        p25Score: 40.0,
        p50Score: 53.0,
        p75Score: 68.0,
        p90Score: 82.0,
        graduates: 85600,
      },
      {
        year: 2023,
        subject: 'Chemia',
        level: MaturaLevel.EXTENDED,
        avgScore: 46.8,
        p25Score: 31.0,
        p50Score: 45.0,
        p75Score: 62.0,
        p90Score: 79.0,
        graduates: 35900,
      },
      {
        year: 2023,
        subject: 'Historia',
        level: MaturaLevel.EXTENDED,
        avgScore: 55.7,
        p25Score: 42.0,
        p50Score: 56.0,
        p75Score: 70.0,
        p90Score: 82.0,
        graduates: 52300,
      },
      // 2022
      {
        year: 2022,
        subject: 'Matematyka',
        level: MaturaLevel.EXTENDED,
        avgScore: 45.9,
        p25Score: 32.0,
        p50Score: 44.0,
        p75Score: 59.0,
        p90Score: 75.0,
        graduates: 158000,
      },
      {
        year: 2022,
        subject: 'Informatyka',
        level: MaturaLevel.EXTENDED,
        avgScore: 57.2,
        p25Score: 42.0,
        p50Score: 58.0,
        p75Score: 74.0,
        p90Score: 88.0,
        graduates: 15800,
      },
      // 2021
      {
        year: 2021,
        subject: 'Matematyka',
        level: MaturaLevel.EXTENDED,
        avgScore: 43.1,
        p25Score: 30.0,
        p50Score: 41.0,
        p75Score: 56.0,
        p90Score: 72.0,
        graduates: 152000,
      },
    ],
  })

  // Dormitories
  await prisma.dormitory.createMany({
    skipDuplicates: true,
    data: [
      {
        universityId: pw.id,
        name: 'Dom Studencki Babilon',
        address: 'ul. Noakowskiego 10, Warszawa',
        monthlyPrice: 680,
        capacity: 580,
      },
      {
        universityId: pw.id,
        name: 'Dom Studencki Riviera',
        address: 'ul. Rozbrat 26, Warszawa',
        monthlyPrice: 720,
        capacity: 420,
      },
      {
        universityId: uw.id,
        name: 'Dom Studencki Sokrates',
        address: 'ul. Żwirki i Wigury 93, Warszawa',
        monthlyPrice: 650,
        capacity: 380,
      },
      {
        universityId: uj.id,
        name: 'Dom Studencki Bydgostianin',
        address: 'ul. Piastowska 47, Kraków',
        monthlyPrice: 590,
        capacity: 280,
      },
    ],
  })

  // News
  await prisma.news.createMany({
    skipDuplicates: true,
    data: [
      {
        universityId: pw.id,
        title:
          'Politechnika Warszawska na liście najlepszych uczelni technicznych',
        content:
          'QS World University Rankings umieścił PW w gronie 500 najlepszych uczelni na świecie.',
        publishedAt: new Date('2024-06-10'),
      },
      {
        universityId: uj.id,
        title: 'UJ wprowadza nowe kierunki studiów na rok 2025/2026',
        content:
          'Wydział Matematyki i Informatyki UJ uruchomi nowy kierunek Data Science w roku akademickim 2025/2026.',
        publishedAt: new Date('2024-05-20'),
      },
      {
        universityId: agh.id,
        title: 'AGH otwiera nowe laboratorium sztucznej inteligencji',
        content:
          'Akademia Górniczo-Hutnicza uruchomia nowoczesne laboratorium AI w ramach projektu współfinansowanego przez UE.',
        publishedAt: new Date('2024-04-15'),
      },
    ],
  })

  await seedSamples()
  console.log('✅ Seeding complete!')
}

/**
 * Sample content ELA does not publish: events, student organisations, recruitment and
 * dormitory deadlines, more news, recent matura results. Each part is added once (when its
 * table is empty or the row is missing), also to a database that already holds ELA data.
 */
async function seedSamples() {
  const unis = await prisma.university.findMany({
    where: { slug: { in: ['uw', 'uj', 'pw', 'pwr', 'agh'] } },
  })
  const uni: Record<string, number> = Object.fromEntries(unis.map((u) => [u.slug, u.id]))
  const allFive = ['uw', 'uj', 'pw', 'pwr', 'agh'].every((s) => uni[s])

  if ((await prisma.event.count()) === 0 && allFive) {
    await prisma.event.createMany({
      data: [
        {
          universityId: uni.pw,
          title: 'Drzwi Otwarte Politechniki Warszawskiej',
          location: 'Gmach Główny PW, pl. Politechniki 1, Warszawa',
          startDate: new Date('2027-03-13T10:00:00+01:00'),
          endDate: new Date('2027-03-13T16:00:00+01:00'),
          registrationUrl: 'https://www.pw.edu.pl',
        },
        {
          universityId: uni.uw,
          title: 'Dzień Otwarty Uniwersytetu Warszawskiego',
          location: 'Kampus Centralny UW, Warszawa',
          startDate: new Date('2027-03-20T10:00:00+01:00'),
          registrationUrl: 'https://www.uw.edu.pl',
        },
        {
          universityId: uni.uj,
          title: 'Dni Otwarte UJ: wydziały i kierunki',
          description: 'Spotkania z wykładowcami i studentami, oprowadzanie po kampusie 600-lecia.',
          location: 'Kraków',
          startDate: new Date('2027-04-10T09:00:00+02:00'),
          endDate: new Date('2027-04-11T15:00:00+02:00'),
        },
        {
          universityId: uni.agh,
          title: 'AGH dla maturzystów: webinar o rekrutacji',
          description: 'Jak liczymy punkty rekrutacyjne i jak wybrać kierunek.',
          startDate: new Date('2027-01-21T18:00:00+01:00'),
          isOnline: true,
          registrationUrl: 'https://www.agh.edu.pl',
        },
        {
          universityId: uni.pwr,
          title: 'Dzień Otwarty Politechniki Wrocławskiej',
          location: 'Kampus PWr, Wrocław',
          startDate: new Date('2027-03-06T10:00:00+01:00'),
        },
        {
          title: 'Salon Maturzystów 2027',
          description: 'Uczelnie z całej Polski w jednym miejscu, konsultacje o maturze.',
          location: 'Warszawa',
          startDate: new Date('2027-09-14T10:00:00+02:00'),
        },
      ],
    })
  }

  if ((await prisma.studentOrganization.count()) === 0 && allFive) {
    await prisma.studentOrganization.createMany({
      data: [
        { universityId: uni.pw, name: 'Koło Naukowe Robotyków', category: 'koło naukowe', description: 'Roboty mobilne, zawody i projekty z przemysłem.' },
        { universityId: uni.pw, name: 'Samorząd Studentów PW', category: 'samorząd' },
        { universityId: uni.uw, name: 'Koło Naukowe Prawa Nowych Technologii', category: 'koło naukowe' },
        { universityId: uni.uw, name: 'Akademickie Radio Kampus', category: 'media', website: 'https://radiokampus.fm' },
        { universityId: uni.uj, name: 'Koło Naukowe Psychologii Poznawczej', category: 'koło naukowe' },
        { universityId: uni.agh, name: 'AGH Space Systems', category: 'koło naukowe', description: 'Rakiety, łaziki marsjańskie i satelity.' },
        { universityId: uni.pwr, name: 'PWr Racing Team', category: 'koło naukowe', description: 'Bolidy na zawody Formula Student.' },
      ],
    })
  }

  // The next admission round of the programmes that have sample thresholds.
  if ((await prisma.recruitmentDeadline.count()) === 0) {
    const programs = await prisma.universityProgram.findMany({
      where: { maturaSubjects: { isEmpty: false } },
      select: { id: true },
    })
    await prisma.recruitmentDeadline.createMany({
      data: programs.flatMap((p) => [
        { programId: p.id, year: 2027, phase: 1, startDate: new Date('2027-06-01'), endDate: new Date('2027-07-10'), resultsDate: new Date('2027-07-17') },
        { programId: p.id, year: 2027, phase: 2, startDate: new Date('2027-08-20'), endDate: new Date('2027-09-10'), resultsDate: new Date('2027-09-17') },
      ]),
    })
  }

  // Sample thresholds, limits and applicants of the last two rounds (ELA has none of these).
  const thresholds: Record<string, [number, number, number]> = {
    // field: threshold (points %), places, applicants
    Informatyka: [76, 200, 1610],
    Prawo: [79, 420, 2950],
    Lekarski: [92, 300, 4100],
    Ekonomia: [65, 350, 1480],
    Psychologia: [83, 160, 1890],
    Budownictwo: [58, 300, 760],
  }
  const scored = await prisma.universityProgram.findMany({
    where: { maturaSubjects: { isEmpty: false } },
    include: { fieldOfStudy: { select: { name: true } }, yearlyStats: true },
  })
  for (const program of scored) {
    const sample = thresholds[program.fieldOfStudy.name]
    if (!sample) continue
    const [threshold, places, applicants] = sample
    for (const [year, shift] of [[2024, -1.5], [2025, 0]]) {
      const row = program.yearlyStats.find((y) => y.year === year)
      if (row?.pointThreshold != null) continue
      const values = {
        pointThreshold: threshold + shift,
        acceptanceLimit: places,
        applicantsCount: Math.round(applicants * (year === 2024 ? 0.94 : 1)),
        acceptanceRate: Math.round((places / applicants) * 1000) / 1000,
      }
      await prisma.programYearlyStats.upsert({
        where: { programId_year: { programId: program.id, year } },
        update: values,
        create: { programId: program.id, year, ...values },
      })
    }
  }

  await prisma.dormitory.updateMany({
    where: { applicationDeadline: null },
    data: { applicationDeadline: new Date('2027-08-15') },
  })

  const news = [
    {
      slug: 'pw',
      title: 'Rekrutacja 2027/2028: nowe zasady liczenia punktów na kierunkach technicznych',
      content: 'Od rekrutacji 2027 matematyka na poziomie rozszerzonym będzie miała wagę 1,0, a fizyka lub informatyka 0,8.',
      publishedAt: '2026-10-02',
    },
    {
      slug: 'uw',
      title: 'UW otwiera nowe miejsca w akademikach',
      content: 'Po remoncie Domu Studenckiego nr 1 przybędzie 240 miejsc; wnioski przez USOSweb do 15 sierpnia.',
      publishedAt: '2026-09-18',
    },
    {
      slug: 'agh',
      title: 'Absolwenci kierunków inżynierskich AGH szybko znajdują pracę',
      content: 'Według danych ELA absolwenci informatyki i automatyki AGH szukają pierwszej pracy średnio krócej niż miesiąc.',
      publishedAt: '2026-09-05',
    },
  ]
  for (const n of news) {
    if (!uni[n.slug] || (await prisma.news.findFirst({ where: { title: n.title } }))) continue
    await prisma.news.create({
      data: { universityId: uni[n.slug], title: n.title, content: n.content, publishedAt: new Date(n.publishedAt) },
    })
  }

  // Recent matura results; existing years stay as they are.
  const matura: [string, MaturaLevel, number, number, number, number, number, number, number][] = [
    // subject, level, year, avg, p25, p50, p75, p90, takers
    ['Matematyka', MaturaLevel.BASIC, 2024, 60, 44, 62, 78, 90, 262000],
    ['Matematyka', MaturaLevel.BASIC, 2025, 67, 52, 70, 84, 94, 259000],
    ['Matematyka', MaturaLevel.EXTENDED, 2024, 39, 22, 36, 54, 72, 98000],
    ['Matematyka', MaturaLevel.EXTENDED, 2025, 42, 24, 40, 58, 76, 101000],
    ['Język polski', MaturaLevel.BASIC, 2024, 61, 50, 62, 72, 80, 263000],
    ['Język polski', MaturaLevel.BASIC, 2025, 57, 46, 58, 68, 77, 260000],
    ['Język angielski', MaturaLevel.EXTENDED, 2024, 66, 52, 68, 82, 90, 182000],
    ['Język angielski', MaturaLevel.EXTENDED, 2025, 67, 53, 69, 83, 91, 185000],
    ['Informatyka', MaturaLevel.EXTENDED, 2024, 34, 16, 30, 50, 68, 11900],
    ['Informatyka', MaturaLevel.EXTENDED, 2025, 37, 18, 33, 54, 72, 12600],
    ['Biologia', MaturaLevel.EXTENDED, 2024, 39, 24, 37, 53, 68, 76000],
    ['Biologia', MaturaLevel.EXTENDED, 2025, 41, 26, 39, 55, 70, 74000],
    ['Chemia', MaturaLevel.EXTENDED, 2024, 39, 22, 36, 55, 72, 38000],
    ['Chemia', MaturaLevel.EXTENDED, 2025, 42, 24, 40, 58, 75, 37000],
    ['Fizyka', MaturaLevel.EXTENDED, 2024, 38, 22, 35, 53, 70, 19000],
    ['Fizyka', MaturaLevel.EXTENDED, 2025, 41, 24, 38, 57, 74, 20000],
  ]
  await prisma.maturaStats.createMany({
    skipDuplicates: true,
    data: matura.map(([subject, level, year, avgScore, p25Score, p50Score, p75Score, p90Score, graduates]) => ({
      subject,
      level,
      year,
      avgScore,
      p25Score,
      p50Score,
      p75Score,
      p90Score,
      graduates,
    })),
  })
  console.log('✅ Sample events, organisations, deadlines and matura results in place')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
