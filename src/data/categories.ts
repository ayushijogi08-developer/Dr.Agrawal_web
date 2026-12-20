export interface DetailedTreatment {
  id: string
  name: string
  shortDescription: string
  whatItIs: string
  whoMayConsider: string
  whatHappensInSession: string
  sideEffectsAndAftercare: string
}

export interface CategoryData {
  slug: 'laser' | 'skin' | 'hair' | 'cosmetic'
  chapter: string
  title: string
  route: string
  theme: 'light' | 'dark'
  panelColor: string
  surfaceClassName?: string
  intro: string
  treatments: DetailedTreatment[]
}

export function buildTreatmentWhatsAppUrl(treatmentName: string): string {
  const message = `Hello, I would like to enquire about ${treatmentName} at Dr. Agrawal's Clinic, Akola.`
  return `https://wa.me/917264856882?text=${encodeURIComponent(message)}`
}

export const CATEGORIES: Record<CategoryData['slug'], CategoryData> = {
  laser: {
    slug: 'laser',
    chapter: '01',
    title: 'Laser',
    route: '/laser',
    theme: 'dark',
    panelColor: '#231419',
    intro:
      'Light-based clinical procedures performed after an in-clinic skin and hair assessment.',
    treatments: [
      {
        id: 'hair-removal',
        name: 'Hair removal (face and full body)',
        shortDescription:
          'Targeted light pulses directed at hair follicles across facial or body areas.',
        whatItIs:
          'A medical light-based procedure that directs specific wavelengths toward pigment in hair follicles across facial or body zones.',
        whoMayConsider:
          'Adults seeking long-term management of unwanted facial or body hair, or recurrent ingrown hairs, after suitability is checked for skin tone and hair thickness.',
        whatHappensInSession:
          'The area is cleansed and shaved beforehand. Cooling gel or built-in skin cooling is used while handpiece pulses are applied systematically across the marked zone.',
        sideEffectsAndAftercare:
          'Temporary redness or mild follicular swelling may appear for a few hours. Sun protection, gentle cleansing, and avoiding waxing or plucking between visits are advised.',
      },
      {
        id: 'skin-rejuvenation',
        name: 'Skin rejuvenation',
        shortDescription:
          'Non-ablative light energy applied across uneven tone and surface texture.',
        whatItIs:
          'Controlled non-ablative laser or light energy delivered to superficial skin layers to address uneven tone and fine surface texture.',
        whoMayConsider:
          'Patients looking for non-surgical options for sun-exposed skin, dullness, or mild textural irregularity following clinical evaluation.',
        whatHappensInSession:
          'Protective eyewear is worn while calibrated passes are delivered over the face or neck. Session duration depends on the area covered.',
        sideEffectsAndAftercare:
          'Brief warmth and mild pinkness can occur after the session. Broad-spectrum sunscreen and non-irritating moisturisers are recommended for several days.',
      },
      {
        id: 'tattoo-removal',
        name: 'Tattoo removal',
        shortDescription:
          'Short-pulsed wavelengths aimed at breaking down ink pigment particles.',
        whatItIs:
          'Short-pulsed laser wavelengths aimed at ink particles in the dermis so the body can gradually process fragmented pigment.',
        whoMayConsider:
          'Individuals wishing to fade or clear amateur or professional tattoos after a consultation covering ink colours, depth, and skin type.',
        whatHappensInSession:
          'Topical anaesthetic or cooling may be applied before rapid pulses are directed along the tattoo outline. Multiple spaced sessions are typically required.',
        sideEffectsAndAftercare:
          'Temporary whitening (frosting), mild swelling, or pinpoint crusting can occur. Keep the area clean, apply prescribed ointment, and avoid sun exposure.',
      },
      {
        id: 'pigmentation-reduction',
        name: 'Pigmentation reduction',
        shortDescription:
          'Focused wavelengths calibrated for superficial and deeper melanin spots.',
        whatItIs:
          'Targeted laser pulses calibrated to address localised melanin collections such as sun spots, freckles, or post-inflammatory marks.',
        whoMayConsider:
          'Patients with stable, diagnosed pigmentary concerns where topical care alone has been insufficient or as part of a combined plan.',
        whatHappensInSession:
          'After cleansing and eye protection, specific spots or wider zones are treated with measured energy settings suited to the patient’s skin phototype.',
        sideEffectsAndAftercare:
          'Treated spots may temporarily darken before flaking lightly over a few days. Daily sunscreen and avoiding harsh scrubs are essential.',
      },
    ],
  },

  skin: {
    slug: 'skin',
    chapter: '02',
    title: 'Skin',
    route: '/skin',
    theme: 'light',
    panelColor: '#F3ECE4',
    intro:
      'Clinical skin care for inflammatory, pigmentary, and structural skin concerns.',
    treatments: [
      {
        id: 'acne-scars',
        name: 'Acne and acne scars',
        shortDescription:
          'Medical management for active breakouts and surface scarring.',
        whatItIs:
          'Combined medical and procedural care addressing active acne lesions as well as depressed or textural scars left after breakouts.',
        whoMayConsider:
          'Adolescents and adults experiencing persistent comedones, inflammatory acne, or post-acne textural marks.',
        whatHappensInSession:
          'Active acne is reviewed for topical or oral therapy; scar sessions may involve microneedling, subcision, peels, or energy-based passes depending on scar type.',
        sideEffectsAndAftercare:
          'Mild dryness, flaking, or temporary redness depending on the modality used. Gentle cleansing and non-comedogenic sun protection are advised.',
      },
      {
        id: 'keloid-scar',
        name: 'Keloid and scar revision',
        shortDescription:
          'Clinical options to address raised or fibrotic scar tissue.',
        whatItIs:
          'Medical evaluation and targeted procedures designed to manage raised, thickened, or symptomatic keloid and hypertrophic scars.',
        whoMayConsider:
          'Patients with raised scars following injury, surgery, or ear piercing that cause itching, tenderness, or cosmetic concern.',
        whatHappensInSession:
          'Depending on scar thickness and location, treatment may include intralesional injections, silicone-based care, or staged procedural revision.',
        sideEffectsAndAftercare:
          'Local tenderness or slight bruising at injection sites may occur briefly. Follow-up intervals are scheduled to monitor scar response.',
      },
      {
        id: 'melasma',
        name: 'Melasma and dark patches',
        shortDescription:
          'Evaluated topical and procedural care for facial hyperpigmentation.',
        whatItIs:
          'Structured clinical management for symmetrical facial pigmentation and hormonally or sun-triggered dark patches.',
        whoMayConsider:
          'Individuals noticing persistent brown or grey-brown patches on the cheeks, forehead, or upper lip.',
        whatHappensInSession:
          'A clinical review helps assess pigment depth before prescribing maintenance creams and, where suitable, mild peels.',
        sideEffectsAndAftercare:
          'Mild sensitivity or peeling may happen with active topicals. Strict daily photoprotection and avoiding unprescribed steroid creams are critical.',
      },
      {
        id: 'allergies',
        name: 'Skin allergies',
        shortDescription:
          'Identification of contact triggers and soothing barrier care.',
        whatItIs:
          'Diagnostic assessment and symptom control for eczematous rashes, urticaria, and allergic contact dermatitis.',
        whoMayConsider:
          'Patients with recurring itching, redness, hives, or reactions linked to cosmetics, metals, fabrics, or workplace exposures.',
        whatHappensInSession:
          'Detailed exposure history is taken alongside skin examination to identify likely triggers and establish a calm-down medical plan.',
        sideEffectsAndAftercare:
          'Prescribed barrier emollients and anti-inflammatory creams should be used as directed while suspected triggers are avoided.',
      },
      {
        id: 'chemical-peels',
        name: 'Chemical peels',
        shortDescription:
          'Controlled exfoliating solutions selected for specific skin concerns.',
        whatItIs:
          'Physician-selected acid solutions applied in controlled layers to encourage regulated surface turnover.',
        whoMayConsider:
          'Patients with mild acne, post-acne marks, uneven tone, or dull texture cleared during consultation.',
        whatHappensInSession:
          'Skin is degreased, the chosen peel is applied for a timed interval, and then neutralised or washed off followed by soothing sunscreen.',
        sideEffectsAndAftercare:
          'Mild tingling during application and light flaking over 2–5 days. Avoid picking flaking skin and maintain daily sunscreen.',
      },
      {
        id: 'dermal-fillers',
        name: 'Dermal fillers',
        shortDescription:
          'Physician-administered hyaluronic acid placement for structural support.',
        whatItIs:
          'Medical placement of biodegradable hyaluronic acid gel to restore volume or contour specific facial planes.',
        whoMayConsider:
          'Adults seeking non-surgical facial volume support or fold softening after anatomical assessment.',
        whatHappensInSession:
          'After marking and topical numbing, small aliquots are placed using a fine needle or cannula under sterile clinical technique.',
        sideEffectsAndAftercare:
          'Temporary swelling, tenderness, or minor bruising can occur for a few days. Avoid heavy exercise and facial massage immediately after.',
      },
      {
        id: 'anti-ageing',
        name: 'Anti-ageing',
        shortDescription:
          'Preventive and corrective clinical skin regimens for mature skin.',
        whatItIs:
          'Individualised medical skin-care plans combining evidence-based topicals and in-clinic procedures for photoageing.',
        whoMayConsider:
          'Adults noticing fine lines, laxity, or sun-related texture changes who prefer gradual, clinically guided care.',
        whatHappensInSession:
          'A baseline skin review determines a home routine (retinoids, antioxidants, sunscreen) paired with periodic in-clinic sessions if indicated.',
        sideEffectsAndAftercare:
          'Initial retinoid adjustment can cause mild dryness. Consistent moisturising and daytime sun protection support skin tolerance.',
      },
      {
        id: 'medical-facials',
        name: 'Medical facials',
        shortDescription:
          'Clinical-grade cleansing and hydration protocols under supervision.',
        whatItIs:
          'Doctor-supervised multi-step cleansing, gentle exfoliation, and hydration tailored to sensitive or acne-prone skin.',
        whoMayConsider:
          'Patients seeking routine pore hygiene and barrier hydration without harsh salon fragrances or abrasive scrubs.',
        whatHappensInSession:
          'Gentle hydro-cleansing, mild enzymatic or acid prep, and calming serum infusion are performed in a clinical setting.',
        sideEffectsAndAftercare:
          'Minimal downtime; mild transient flushing settles quickly. Resume normal gentle skincare and sunscreen the same day.',
      },
    ],
  },

  hair: {
    slug: 'hair',
    chapter: '03',
    title: 'Hair',
    route: '/hair',
    theme: 'dark',
    panelColor: '#5F6B58',
    surfaceClassName: 'bg-[var(--color-sage)] text-[var(--color-porcelain)]',
    intro:
      'Diagnostic trichology and medical scalp procedures for shedding and thinning.',
    treatments: [
      {
        id: 'hair-fall',
        name: 'Hair fall',
        shortDescription:
          'Diagnostic evaluation of shedding patterns, nutrition, and scalp health.',
        whatItIs:
          'Clinical assessment of acute or chronic hair shedding, scalp inflammation, and contributing systemic or nutritional factors.',
        whoMayConsider:
          'Men and women noticing increased daily shedding, widening parting, or scalp itching.',
        whatHappensInSession:
          'Scalp and history review are performed; blood tests may be advised to check ferritin, thyroid, or vitamin levels before starting therapy.',
        sideEffectsAndAftercare:
          'Topical or oral treatments are reviewed for tolerance. Consistent use over several months is typically required to evaluate hair cycle response.',
      },
      {
        id: 'female-hair-loss',
        name: 'Postpartum and female pattern hair loss',
        shortDescription:
          'Targeted medical support for hormonal and diffuse thinning.',
        whatItIs:
          'Structured scalp and medical care addressing telogen effluvium after childbirth as well as female pattern thinning.',
        whoMayConsider:
          'Women experiencing diffuse shedding months after delivery or gradual crown/parting thinning.',
        whatHappensInSession:
          'Scalp density is assessed clinically, feeding into a safe, stage-appropriate plan (factoring in breastfeeding status where applicable).',
        sideEffectsAndAftercare:
          'Mild initial shedding can occur when starting certain growth-cycle topicals. Follow-up reviews track density and scalp comfort.',
      },
      {
        id: 'mesotherapy',
        name: 'Mesotherapy',
        shortDescription:
          'Micro-injections of selected nutrients delivered into the scalp.',
        whatItIs:
          'Superficial scalp micro-injections delivering peptides, vitamins, or supportive solutions into the dermal layer.',
        whoMayConsider:
          'Patients with non-scarring hair thinning seeking an adjunct alongside medical scalp therapy.',
        whatHappensInSession:
          'The scalp is cleansed and numbing spray or cooling may be applied before brief micro-injections are spaced across thinning zones.',
        sideEffectsAndAftercare:
          'Mild scalp tenderness or pinpoint redness may last a few hours. Avoid washing hair or applying styling products for 24 hours.',
      },
    ],
  },

  cosmetic: {
    slug: 'cosmetic',
    chapter: '04',
    title: 'Cosmetic',
    route: '/cosmetic',
    theme: 'dark',
    panelColor: '#A81F32',
    surfaceClassName: 'bg-[var(--color-clay)] text-[var(--color-porcelain)]',
    intro:
      'Precision aesthetic procedures and surgical consultations in a clinical setting.',
    treatments: [
      {
        id: 'eyebrow-microblending',
        name: 'Eyebrow microblending',
        shortDescription:
          'Fine, hair-stroke pigment placement along the natural brow arch.',
        whatItIs:
          'Semi-permanent manual pigment placement creating fine, hair-like strokes within the superficial dermis along the brow line.',
        whoMayConsider:
          'Individuals with sparse eyebrows or uneven brow symmetry seeking low-maintenance definition.',
        whatHappensInSession:
          'Brow shape is measured to facial proportions, topical anaesthetic is applied, and fine pigment strokes are placed under sterile single-use protocol.',
        sideEffectsAndAftercare:
          'Pigment appears darker for the first few days with light flaking as skin heals. Keep brows dry and avoid picking during healing.',
      },
    ],
  },
}
