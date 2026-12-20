# Pending Clinic Confirmations (`TODO.md`)

All unconfirmed clinical details, credentials, and procedures are hidden from the public website until confirmed by Dr. Poonam Agrawal.

## 1. Doctor Credentials (`DermatologistScreen`)
- [ ] Dr. Poonam Agrawal's medical qualifications (e.g., MBBS, MD/DDVL/DNB) and confirm use of "Dermatologist" / "Dermatology"
- [ ] State Medical Council / NMC registration number
- [ ] Confirm exact start year at this clinic (`since 2010`)

## 2. Clinic Hours & Google Maps Link (`VisitScreen`)
- [x] Full address confirmed: `1st Floor, Murarka Complex, ZP Road, Opposite Hospital Main Road, New Radhakisan Plots, Akola 444001`
- [ ] Replace `MAPS_EMBED_URL` / `MAPS_SEARCH_URL` in `src/components/VisitScreen.tsx` with the clinic's own Google Maps `[LINK]`
- [ ] Confirm clinic hours (`Mon–Sat 11 AM–8 PM`, `Sunday by appointment`)

## 3. Unconfirmed Treatments (`src/data/categories.ts`)
- [ ] **Hair**: Hair transplant (confirm if offered, technique, and draft copy)
- [ ] **Cosmetic**: Cosmetic surgery consultation (confirm if offered and draft copy)
- [ ] **Cosmetic**: Body contouring (confirm device/modality and draft copy)

## 4. Draft Treatment Guides (`src/data/categories.ts`)
All visible treatment guides need Dr. Poonam Agrawal's review and approval:
- [ ] **Laser**: Hair removal (face and full body), Skin rejuvenation, Tattoo removal, Pigmentation reduction
- [ ] **Skin**: Acne and acne scars, Keloid and scar revision, Melasma and dark patches, Skin allergies, Chemical peels, Dermal fillers, Anti-ageing, Medical facials
- [ ] **Hair**: Hair fall, Postpartum and female pattern hair loss, Mesotherapy
- [ ] **Cosmetic**: Eyebrow microblending

## 5. Photography Inventory (`public/photos/`)
All images are stored locally as AVIF + WebP (`800w` and `1440w`) with zero hotlinking:
- [x] `laser` — Real Pexels photograph (`17555627`)
- [x] `skin` — Real Pexels photograph (`20377674`)
- [x] `hair` — Real Pexels photograph (`7584168`)
- [x] `skin-treat` — Real Pexels photograph (`29752560`, face & serum dropper)
- [x] `cosmetic` — Real Pexels photograph (`33607400`, eyebrow procedure)
- [x] `doctor` — Real Pexels photograph (`7789616`, consultation room with bed, desk, and chairs)
- [x] `consultation-2` — Real Pexels photograph (`4225880`)
- [x] `consultation-3` — Real Pexels photograph (`7579831`, doctor talking with patient)
- [x] `consultation-4` — Real Pexels photograph (`29509514`)
- [x] `hero` — Real Pexels photograph (`19242406`, skin care treatment close-up)
