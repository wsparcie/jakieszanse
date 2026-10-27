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
      },
    })
  } else {
    console.log('No admin account: SEED_ADMIN_PASSWORD is not set or shorter than 12 characters')
  }

  // Demo data goes into an empty database only, so the container can run the seed on every start.
  if ((await prisma.university.count()) > 0) {
    console.log('Universities already present, skipping demo data')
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: pw.id,
          fieldId: informatykaInz.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: pwr.id,
          fieldId: informatykaInz.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: agh.id,
          fieldId: informatykaInz.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: uw.id,
          fieldId: prawo.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: uj.id,
          fieldId: prawo.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: uw.id,
          fieldId: ekonomia.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
        universityId: uw.id,
        fieldId: ekonomia.id,
        mode: StudyMode.STATIONARY,
        ects: 180,
        durationSemesters: 6,
        maturaSubjects: ['matematyka', 'język angielski'],
        specializations: ['Ekonomia menedżerska', 'Finanse', 'Ekonometria'],
      },
    }),
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: uj.id,
          fieldId: psychologia.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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
    prisma.universityProgram.upsert({
      where: {
        universityId_fieldId_mode: {
          universityId: pw.id,
          fieldId: budownictwo.id,
          mode: StudyMode.STATIONARY,
        },
      },
      update: {},
      create: {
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

  console.log('✅ Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
