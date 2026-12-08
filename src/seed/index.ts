/**
 * Fills an empty CMS with the approved design copy. Safe to run more than once:
 * it skips anything that already exists, so it never overwrites edits.
 *   npm run seed
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { doc, h2, p, ul } from './lexical'

const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(`[seed] ${m}`)

const card = (title: string, body: string, imageHint: string, extra: Record<string, unknown> = {}) => ({ title, body, imageHint, ...extra })
const list = <K extends string>(key: K, items: string[]) => items.map((v) => ({ [key]: v }) as Record<K, string>)
const faq = (question: string, answer: string) => ({ question, answer })

const isEmpty = async (slug: 'home' | 'about' | 'contact' | 'journal') => {
  const g = (await payload.findGlobal({ slug, depth: 0 })) as { hero?: { heading?: string } }
  return !g.hero?.heading
}

// ---------- Team & awards ----------
let founderId: number | undefined
if ((await payload.count({ collection: 'team' })).totalDocs === 0) {
  const founder = await payload.create({
    collection: 'team',
    data: { name: '[Datuk Dr Inder]', role: 'Founder & lead doctor', credentials: 'MBBS · ABHRS Diplomate · LCP', order: 0 },
  })
  founderId = founder.id
  for (const [i, [name, role]] of [
    ['[Doctor name]', 'Resident doctor, hair restoration'],
    ['[Name]', 'Senior hair technician'],
    ['[Name]', 'Patient care nurse'],
    ['[Name]', 'Patient coordinator (WhatsApp)'],
  ].entries()) {
    await payload.create({ collection: 'team', data: { name, role, order: i + 1 } })
  }
  log('team created')
} else {
  founderId = (await payload.find({ collection: 'team', sort: 'order', limit: 1 })).docs[0]?.id
}

if ((await payload.count({ collection: 'awards' })).totalDocs === 0) {
  for (const [i, [title, year]] of [
    ['GlobalHealth Asia-Pacific Awards', '2020–2023, 2025 [confirm categories]'],
    ['SOBA Awards', '2020–21'],
    ['NiagaTimes Award', '2020'],
  ].entries()) {
    await payload.create({ collection: 'awards', data: { title, year, order: i } })
  }
  log('awards created')
}

// ---------- Journal article ----------
let postId: number | undefined
const existingPost = await payload.find({ collection: 'posts', where: { slug: { equals: 'why-women-lose-hair' } }, limit: 1, draft: true })
if (existingPost.docs.length === 0) {
  const post = await payload.create({
    collection: 'posts',
    data: {
      _status: 'published',
      title: 'Why women lose hair, and when a transplant can help',
      slug: 'why-women-lose-hair',
      excerpt: 'Female hair loss is common, often treatable and rarely talked about. Here is what causes it, how doctors tell the types apart, and who is a good candidate for surgery.',
      category: 'hair-loss',
      readTime: '7 min read',
      publishedAt: new Date().toISOString(),
      coverHint: 'Cover photo: woman running her fingers through long dark hair, face not shown',
      author: founderId,
      medicallyReviewed: true,
      content: doc(
        p("Many women notice thinning at some point in their lives, yet most wait years before seeing a doctor, often because they assume hair loss is a man's problem. It is not, and the earlier it is diagnosed, the more can be done."),
        h2('What causes hair loss in women?'),
        p('Unlike men, women rarely develop bald patches. Hair usually thins across the top of the head while the hairline stays in place. The most common causes are:'),
        ul([
          ['Female pattern hair loss', ' — inherited sensitivity of the follicles to hormones.'],
          ['Telogen effluvium', ' — heavy shedding a few months after childbirth, illness, surgery or stress.'],
          ['Traction alopecia', ' — thinning at the edges from tight buns, braids, extensions or headwear.'],
          ['Medical conditions', ' — thyroid problems, low iron, PCOS and some medicines.'],
        ]),
        h2('How a doctor finds the cause'),
        p('Diagnosis starts with your history and a close look at the scalp using a magnifying camera (trichoscopy). This shows how many hairs grow from each follicle and whether they are getting finer. Blood tests may be suggested to check iron, thyroid and hormone levels.'),
        h2('Who is a good candidate for a transplant?'),
        p('A transplant moves healthy follicles from a strong area to a thin one, so it works best when there is a clear edge to the loss and a healthy donor area. Good candidates often have a high forehead, temple recession, traction loss or a scar. Women with thinning spread evenly over the whole scalp usually do better with medical treatment first.'),
        h2('Treatments besides surgery'),
        p('Doctor-prescribed medication, PRP and other in-clinic therapies can slow shedding and thicken existing hair. They are often used before a transplant, or alongside it to protect the hair you already have.'),
      ),
      faqs: [
        faq('Can hair loss after pregnancy grow back?', 'Usually yes. Shedding after childbirth often settles within 6 to 12 months. If it has not, see a doctor to check for another cause.'),
        faq('Does wearing a hijab cause hair loss?', 'Not by itself. Loss can happen if the scarf or an underscarf is worn very tight in the same place every day. Loosening it and changing pressure points helps.'),
        faq('At what age can women have a hair transplant?', 'There is no fixed age, but the hair loss should be stable. The doctor will assess this at your consultation.'),
        faq('Is female hair loss permanent?', 'It depends on the cause. Some types recover fully; others can be slowed and improved with treatment.'),
      ],
      meta: {
        title: 'Why Women Lose Hair & When a Transplant Helps | Malaysia',
        description: 'A doctor explains the causes of female hair loss, how it is diagnosed, and who is a good candidate for a female hair transplant in Malaysia.',
      },
    },
  })
  postId = post.id
  log('article created')
} else {
  postId = existingPost.docs[0].id
}

// ---------- Treatment page ----------
let treatmentId: number | undefined
const existingT = await payload.find({ collection: 'treatments', where: { slug: { equals: 'female-hair-transplant' } }, limit: 1 })
if (existingT.docs.length === 0) {
  const t = await payload.create({
    collection: 'treatments',
    data: {
      title: 'Female hair transplant',
      slug: 'female-hair-transplant',
      pill: 'Free first assessment on WhatsApp',
      heading: 'Female hair transplant,',
      accent: "planned around a woman's hairline.",
      intro: 'Healthy follicles are moved, one by one, from an area of strong growth to where hair has thinned. Done well, the new hair grows in naturally and keeps growing for life. We only recommend it when your hair loss is stable and well defined.',
      heroImageHint: 'Photo: long hair parted to show a hidden donor area — no face',
      stats: [
        { value: '[6–8 hours]', label: 'Procedure, under local anaesthetic' },
        { value: '[7–10 days]', label: 'Until most redness settles' },
        { value: '3–4 months', label: 'When new growth usually starts' },
        { value: '~12 months', label: 'When the result is assessed' },
      ],
      fits: {
        eyebrow: 'Who it is for',
        heading: 'A good fit when your hair loss',
        accent: 'has edges.',
        items: [
          card('High forehead', 'Lower and soften a naturally high hairline.', 'Photo: soft feminine hairline profile'),
          card('Temple recession', 'Fill thinning at the temples and edges.', 'Photo: temple area, hair pulled back'),
          card('Traction loss', 'Restore edges thinned by years of tight styles.', 'Photo: braids or bun from behind'),
          card('Scars and gaps', 'Cover a scar from surgery, injury or a facelift.', 'Photo: hair parted over a healed area'),
        ],
        note: 'Thinning all over the scalp? A transplant may not be the right first step. Medical and non-surgical treatment usually comes first, and we will tell you honestly.',
      },
      steps: {
        eyebrow: 'How it works',
        heading: 'Your treatment day,',
        accent: 'step by step.',
        items: [
          card('Design your hairline', 'The doctor draws your new hairline with you, using a soft, rounded shape that suits your face.', 'Photo: doctor marking a hairline'),
          card('Numb the area', 'Local anaesthetic is applied to the donor and recipient areas.', 'Photo: calm patient reclining'),
          card('Collect the follicles', 'Healthy follicles are taken one at a time from the donor area.', 'Photo: magnified follicles in a dish'),
          card('Place each graft', 'Grafts are placed at the natural angle and direction of your hair.', 'Photo: gloved hands, close-up'),
          card('Go home the same day', 'You leave with written aftercare and a direct WhatsApp line to our nurse.', 'Photo: aftercare kit on a tray'),
        ],
      },
      aftercare: {
        eyebrow: 'Aftercare',
        heading: 'The first two weeks,',
        accent: 'made simple.',
        items: list('text', [
          'Sleep with your head raised for the first few nights.',
          'Wash gently from day [3], as shown by our nurse.',
          'Avoid exercise and heavy lifting for [7] days.',
          'Skip hair colour and heat styling for [4] weeks.',
          'Expect transplanted hair to shed at 2–6 weeks. This is normal.',
          'Come back for reviews at [1, 6 and 12] months.',
        ]),
      },
      faqs: [
        faq('Will I need to shave my head?', 'Often not. Where suitable, the doctor takes follicles from a small section that stays hidden under your long hair [confirm technique]. This is discussed at your consultation.'),
        faq('Does it hurt?', 'The scalp is numbed with local anaesthetic, so most women feel pressure rather than pain. You stay awake and can rest, watch something or pray between stages.'),
        faq('When can I wear my hijab again?', 'Usually after a few days, with a loose, clean scarf. The doctor will give you exact timing for your case [confirm].'),
        faq('Is the result permanent?', 'Transplanted follicles usually keep growing for life. Your other hair can still thin over time, so ongoing care may be advised.'),
        faq('How much does it cost?', 'It depends on the area and number of grafts. You receive a written quote after your assessment.'),
      ],
      cardLabel: "Women's hair assessment",
      cardText: 'Scalp analysis, doctor consultation and a written plan with your graft estimate and quote.',
      relatedPost: postId,
      meta: {
        title: 'Female Hair Transplant Malaysia | Women-Only Clinic, Subang Jaya',
        description: 'Female hair transplant planned by a woman doctor. Private, hijab-friendly, women-only clinic in Subang Jaya. Free first assessment on WhatsApp.',
      },
    },
  })
  treatmentId = t.id
  log('treatment created')
} else {
  treatmentId = existingT.docs[0].id
}

// ---------- Settings ----------
const settings = await payload.findGlobal({ slug: 'settings' })
if (!settings.whatsappDisplay) {
  await payload.updateGlobal({
    slug: 'settings',
    data: {
      brandName: '[Brand name]',
      tagline: 'Female Hair Transplant Malaysia',
      whatsappDisplay: '[+60 XX-XXX XXXX]',
      phoneDisplay: '[+603-XXXX XXXX]',
      clinicName: '[Licensed clinic name]',
      address: '[Full address]\nSubang Jaya, Selangor',
      hours: '[Mon–Fri 10am–7pm]\n[Sat 10am–4pm · Sun closed]',
      parking: '[Parking details]',
      transport: '[Nearest LRT / landmark]',
      companyLine: '[Registered company name & no.]',
      kkmLicence: '[licence no.]',
      kkliuNumber: '[KKLIU No.]',
    },
  })
  log('settings filled')
}

// ---------- Home ----------
if (await isEmpty('home')) {
  await payload.updateGlobal({
    slug: 'home',
    data: {
      hero: {
        eyebrow: 'Women-only hair restoration · Subang Jaya',
        heading: 'Hair restoration made for women,',
        accent: 'led by a woman doctor.',
        intro: "Thinning at the parting, a wider forehead, or hair that never grew back after pregnancy. Female hair loss has different causes from men's, so we start with a proper diagnosis — then recommend a transplant only if it is right for you.",
        imageHint: 'Real photo: lead doctor with a patient in the consultation suite — patient facing away or consented',
      },
      trustPoints: list('text', ['Female doctor & all-female team [confirm]', 'Private, hijab-friendly suites', 'KKM-licensed clinic']),
      stats: [
        { value: 'ABHRS', label: 'Diplomate-led hair restoration [confirm]' },
        { value: '[10,000+]', label: 'Hair cases by our group [confirm figure]' },
        { value: 'Women only', label: 'Dedicated Subang Jaya service' },
      ],
      concerns: {
        eyebrow: 'Does this sound like you?',
        heading: 'Women lose hair differently.',
        accent: 'So we treat it differently.',
        intro: 'Most women thin all over rather than going bald in patches, which is why many are not good transplant candidates. Knowing which pattern you have comes first.',
        items: [
          card('A widening parting', 'The centre line looks broader and the scalp shows more under light. The most common pattern of female hair loss.', "Photo: top-down view of a woman's centre parting"),
          card('A high or receding hairline', 'A naturally high forehead or a hairline that has moved back at the temples.', "Photo: woman's forehead and hairline, side angle"),
          card('Traction hair loss', 'Thinning at the edges from years of tight buns, ponytails, extensions or snug headwear.', 'Photo: tight bun or ponytail from behind'),
          card('After pregnancy or hormones', 'Shedding after childbirth, with PCOS or around menopause that has not fully recovered.', 'Photo: mother with baby, hair in soft focus'),
          card('Thinning crown', 'Less volume at the top of the head, often noticed in photos taken from above.', 'Photo: crown of head seen from above'),
          card('Thin or over-plucked eyebrows', 'Brows that no longer grow back, or gaps you fill in every morning.', 'Photo: close-up of a natural brow'),
        ],
      },
      why: {
        eyebrow: 'Why a women-only clinic',
        heading: 'Comfort is part of the',
        accent: 'treatment.',
        intro: 'Talking about hair loss is personal. Our Subang Jaya service was set up so you never have to do it in a waiting room full of men.',
        items: [
          card('A woman doctor plans your case', 'Your hairline, density and donor area are assessed by a female specialist who designs for a feminine shape.', 'Photo: female doctor sketching a hairline'),
          card('Private and hijab-friendly', 'Women-only consultation and procedure rooms, so you can remove your headscarf in comfort.', 'Photo: calm private consultation room'),
          card('Diagnosis before any procedure', 'Scalp analysis and, when needed, blood tests to find the cause. If you are not a candidate for surgery, we will tell you.', 'Photo: scalp camera on hair'),
          card('Follow-up for the full year', 'Regrowth takes months. We review your progress at planned visits until the final result.', 'Photo: woman smiling, touching her hair'),
        ],
      },
      treatments: {
        eyebrow: 'Treatment options',
        heading: 'The doctor chooses the method.',
        accent: 'You get the reasons.',
        items: [
          card('Hair & scalp diagnosis', 'Magnified scalp analysis, medical history and, if needed, blood tests.', 'Photo: trichoscopy screen showing follicles', { tag: 'Always first', bestFor: 'every new patient' }),
          card('Medical & regenerative therapy', 'Doctor-prescribed treatment and in-clinic therapies such as PRP to slow loss and support existing hair [confirm list].', 'Photo: scalp treatment in a bright room', { tag: 'Non-surgical', bestFor: 'early or diffuse thinning' }),
          card('Female hair transplant (FUE)', 'Individual follicles moved to the thinning area, with a long-hair option where suitable [confirm].', 'Photo: long hair, donor area hidden', { tag: 'Surgical', bestFor: 'stable, defined areas of loss', link: treatmentId }),
          card('Hairline design & lowering', "A softer, rounder hairline that suits a woman's face.", 'Photo: soft feminine hairline profile', { tag: 'Surgical', bestFor: 'high foreheads and temple recession' }),
          card('Eyebrow transplant', 'Natural, permanent brow hair placed at the right angle and direction.', 'Photo: defined natural brows, close-up', { tag: 'Surgical', bestFor: 'over-plucked or sparse brows' }),
        ],
      },
      doctor: {
        eyebrow: 'Your doctor',
        heading: '[Datuk Dr Inder] —',
        accent: 'a woman who understands what this feels like.',
        intro: '[Confirm wording and approval] Diplomate of the American Board of Hair Restoration Surgery and the only female ABHRS Diplomate in Malaysia. Every plan at this clinic is designed and reviewed by her.',
        credentials: list('text', ['MBBS', 'ABHRS Diplomate', 'LCP (MOH)', 'FISHRS [confirm]', 'MMC No. [—]']),
        imageHint: 'Real portrait of lead doctor',
      },
      process: {
        eyebrow: 'How it works',
        heading: 'From first message to',
        accent: 'first new growth.',
        steps: [
          card('Send photos on WhatsApp', 'Share a few photos for a free first view from our team.', 'Photo: woman holding phone, chat open'),
          card('Private consultation', 'Scalp analysis and an unhurried talk with the doctor in Subang Jaya.', 'Photo: doctor and patient talking'),
          card('Your written plan', 'Diagnosis, recommended treatment, number of sessions or grafts, and cost.', 'Photo: plan document and hair diagram'),
          card('Treatment & aftercare', 'Your procedure, then planned reviews through the first year.', 'Photo: relaxed patient after treatment'),
        ],
        note: 'Results vary by individual. Transplanted hair typically takes [9–12] months to grow in fully. Consultation required.',
      },
      cost: {
        eyebrow: 'Cost',
        heading: 'An honest quote,',
        accent: 'after an honest diagnosis.',
        intro: 'Cost depends on the area, the number of grafts and whether you need a transplant at all. You receive a written quote at your consultation, with no obligation to proceed.',
        cardLabel: "Women's hair assessment",
        cardText: 'Includes scalp analysis, doctor consultation and a written plan [confirm inclusions].',
        imageHint: 'Photo: welcoming reception of the Subang Jaya clinic',
      },
      faqs: [
        faq('Am I a suitable candidate for a hair transplant?', 'Only an examination can tell. Women with a stable, defined area of loss (a high hairline, traction loss, a scar or thin brows) are often good candidates. Women with diffuse thinning all over usually do better with medical and non-surgical treatment first.'),
        faq('Do I need to shave my head?', 'Not always. Depending on your case, the doctor may use a technique that keeps your hair long so the donor area stays hidden [confirm techniques offered]. This is discussed at your consultation.'),
        faq('Is everyone I meet at the clinic female?', 'Your doctor and the team who look after you are women [confirm], and consultations take place in a private room. You are welcome to bring a family member.'),
        faq('Why is my hair thinning?', 'Common reasons in women include genetics (female pattern hair loss), hormonal changes after pregnancy or around menopause, thyroid problems, low iron, stress and tight hairstyles. We may suggest blood tests to find the cause before treating.'),
        faq('How long until I see results?', 'Transplanted hair usually sheds in the first weeks, starts growing at around three to four months, and is assessed at about a year. Results vary by individual.'),
        faq('How much does it cost?', 'It depends on the area and the number of grafts needed. You will receive a written quote after your assessment.'),
      ],
      meta: {
        title: 'Female Hair Transplant Malaysia | Women-Only Clinic in Subang Jaya',
        description: 'Women-only hair restoration in Subang Jaya, led by a woman doctor. Diagnosis first, private hijab-friendly rooms. Free hair assessment on WhatsApp.',
      },
    },
  })
  log('home filled')
}

// ---------- About ----------
if (await isEmpty('about')) {
  await payload.updateGlobal({
    slug: 'about',
    data: {
      hero: {
        eyebrow: 'About us',
        heading: 'A hair clinic for women,',
        accent: 'built by women.',
        intro: '[Brand name] is the women-only hair restoration service of [Klinik Dr Inder], a doctor-led group with [30+] years in aesthetic and hair medicine. We opened in Subang Jaya so women could talk about hair loss privately, with a female doctor, and get honest advice.',
        imageHint: 'Real photo: the Subang Jaya clinic reception or team',
      },
      stats: [
        { value: '[10,000+]', label: 'Hair cases across our group' },
        { value: '[30+]', label: 'Years in practice' },
        { value: '[15+]', label: 'Industry awards' },
        { value: '1', label: 'Clinic just for women, in Subang Jaya' },
      ],
      story: {
        eyebrow: 'Our story',
        heading: 'Why we started a',
        accent: 'women-only clinic.',
        paragraphs: list('text', [
          "For years, women came to our hair clinic and sat in a waiting room full of men. Many told us they had put off asking for help because hair loss felt like a man's problem. Some wear the hijab and did not want to remove it in front of male staff.",
          'So we built a separate service: a female doctor, a female team and private rooms, with treatment planned around how hair loss actually happens in women.',
        ]),
        quote: '[Short quote from the founder about why this service matters to her.]',
        quoteBy: '[Datuk Dr Inder], founder',
        imageHint: 'Photo: women-only consultation suite',
      },
      founder: {
        eyebrow: 'Founder & lead doctor',
        heading: '[Datuk Dr Inder] —',
        accent: 'the only one of her kind in Malaysia.',
        intro: '[Confirm wording] The only female Diplomate of the American Board of Hair Restoration Surgery (ABHRS) in Malaysia. She leads every hair restoration plan at this clinic, from the first diagnosis to the final review.',
        credentials: list('text', [
          'MBBS — registered medical practitioner, MMC No. [—]',
          'Diplomate, American Board of Hair Restoration Surgery (ABHRS)',
          'Letter of Credentialing and Privileging (LCP), Ministry of Health',
          'Fellow, International Society of Hair Restoration Surgery (FISHRS) [confirm]',
          'Member, [IBHRS · AAAM — confirm memberships]',
        ]),
        imageHint: 'Real portrait of the founder',
      },
      team: { eyebrow: 'Your care team', heading: 'The women who will', accent: 'look after you.' },
      values: {
        eyebrow: 'What we believe',
        heading: 'Three promises to',
        accent: 'every patient.',
        items: [
          card('Diagnosis first', 'We find the cause before we suggest a treatment, and we tell you if surgery is not right for you.', 'Photo: doctor examining scalp with a dermoscope'),
          card('Privacy, always', 'Women-only rooms, female staff and discreet follow-up messages.', 'Photo: private room with soft light'),
          card('Honest expectations', 'Clear timelines, realistic results and a written quote before you decide.', 'Photo: doctor explaining a plan on a tablet'),
        ],
      },
      awards: { eyebrow: 'Recognition', heading: 'Awards for our', accent: 'group.' },
      cta: { heading: 'Ready to talk,', accent: 'woman to woman?', intro: 'Send a few photos on WhatsApp for a free first view, or book a private consultation in Subang Jaya.' },
      meta: {
        title: 'About Us | Women-Only Hair Clinic in Subang Jaya',
        description: 'Meet the female doctor and team behind our women-only hair restoration clinic in Subang Jaya, part of a doctor-led group with decades of experience.',
      },
    },
  })
  log('about filled')
}

// ---------- Contact ----------
if (await isEmpty('contact')) {
  await payload.updateGlobal({
    slug: 'contact',
    data: {
      hero: {
        eyebrow: 'Contact',
        heading: 'Talk to us,',
        accent: 'your way.',
        intro: 'Every message is answered by a woman on our team. Ask a question, send photos for a free first view, or book a private consultation.',
      },
      visit: { eyebrow: 'Our clinic', heading: 'Subang Jaya', accent: 'women-only clinic', imageHint: 'Map image or clinic street photo' },
      booking: {
        eyebrow: 'Book online',
        heading: 'Request a private',
        accent: 'consultation.',
        concernOptions: list('label', ['Thinning at the parting', 'High or receding hairline', 'Traction hair loss', 'Hair loss after pregnancy', 'Thin eyebrows', 'Not sure yet']),
        goodToKnow: list('text', [
          'This clinic sees women only. A female companion or family member is welcome.',
          'Consultations are by appointment, so you never wait in a busy room [confirm walk-in policy].',
          'Private, hijab-friendly rooms. You only uncover your hair in private.',
          'Your first visit takes about [45–60] minutes.',
          'Bring any recent blood test results if you have them.',
        ]),
      },
      meta: {
        title: 'Contact & Book | Women-Only Hair Clinic, Subang Jaya',
        description: 'WhatsApp, call or book a private consultation at our women-only hair restoration clinic in Subang Jaya.',
      },
    },
  })
  log('contact filled')
}

// ---------- Journal ----------
if (await isEmpty('journal')) {
  await payload.updateGlobal({
    slug: 'journal',
    data: {
      hero: {
        eyebrow: 'Journal',
        heading: 'Hair loss in women,',
        accent: 'explained by a doctor.',
        intro: 'Clear, medically reviewed answers about female hair loss, treatment options and recovery.',
      },
      meta: {
        title: 'Journal | Female Hair Loss Explained by a Doctor',
        description: 'Medically reviewed articles about hair loss in women, female hair transplants and recovery.',
      },
    },
  })
  log('journal filled')
}

log('done')
process.exit(0)
