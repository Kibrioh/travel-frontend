// Content for the safari experiences, Google rating, client reviews and partner strip.

// ---------------------------------------------------------------------------
// GOOGLE RATING: copy the real figures from your Google Business Profile.
// Example: { rating: 4.8, count: 37, url: 'https://g.page/r/your-link/review' }
// Until rating, count and url are all filled in, the live site hides this section
// and `npm run dev` shows a marked preview.
// ---------------------------------------------------------------------------
export const googleRating = { rating: null, count: null, url: '' }

// ---------------------------------------------------------------------------
// CLIENT REVIEWS: add real reviews only, with the client's permission.
// Example: { name: 'First name', country: 'United Kingdom', code: 'UK', trip: 'Maasai Mara', rating: 5, text: '...', source: 'Google' }
// While this list is empty the live site hides the section and `npm run dev`
// shows marked placeholders.
// ---------------------------------------------------------------------------
export const clientReviews = []

export const reviewPlaceholders = [
  { code: 'UK', country: 'United Kingdom' },
  { code: 'US', country: 'United States' },
  { code: 'PH', country: 'Philippines' },
  { code: 'DE', country: 'Germany' },
  { code: 'AU', country: 'Australia' },
  { code: 'KE', country: 'Kenya' },
]

// Add `href` with your own profile or listing to make a partner clickable.
// Add `logo` to show an image in place of the icon and text. Logos sit on a white background.
export const partners = [
  { id: 'tripadvisor', name: 'Tripadvisor', note: 'Traveller reviews', href: '', logo: { src: '/tripadvisor-logo.webp', width: 675, height: 144, alt: 'Tripadvisor' } },
  { id: 'tra', name: 'TRA', note: 'Tourism Regulatory Authority', href: '', logo: { src: '/tra-logo.webp', width: 554, height: 123, alt: 'Tourism Regulatory Authority (TRA)' } },
  { id: 'safaribookings', name: 'SafariBookings', note: 'Safari marketplace', href: '' },
  { id: 'google', name: 'Google', note: 'Ratings & reviews', href: '' },
]

export const safariExperiences = [
  {
    slug: 'night', name: 'Night Safaris', tag: 'AFTER DARK', image: 'photo-1419242902214-272b3f66ee7a',
    text: 'Go out with a guide after sunset to look for the animals that daytime drives rarely find.',
    intro: 'A guided drive after sunset, using a spotlight to look for nocturnal wildlife in areas where night driving is permitted.',
    about: 'The bush changes once the sun goes down. A night drive is slower and quieter than a daytime drive, with a guide or spotter scanning for eye-shine. You may come across bushbabies, genets, white-tailed mongooses, hyenas or a hunting cat, but sightings are never guaranteed.',
    time: 'Usually one and a half to two hours, before or after dinner.',
    fit: 'Returning safari travellers, keen wildlife watchers and guests with at least two nights in one place.',
    where: 'Night drives are generally not allowed inside Kenya’s national parks and reserves, including the Maasai Mara National Reserve. They are offered mainly in private and community conservancies, so where you stay decides whether you can do one.',
    expect: ['A short safety briefing before you leave camp', 'An open or adapted vehicle with a guide and a spotlight', 'Quiet stops to listen, watch the sky and look for movement', 'A return to camp the same evening'],
    bring: ['A warm layer and a windproof jacket, even in dry months', 'Closed shoes and insect repellent', 'A camera that copes with low light; flash is not used on wildlife', 'Binoculars and a small torch for walking in camp'],
    confirm: 'Ask us to confirm that your camp is in an area that permits night drives, the minimum age, whether the drive is shared or private, and whether it is included or charged separately.',
  },
  {
    slug: 'balloon', name: 'Balloon Safaris', tag: 'SUNRISE FROM ABOVE', image: 'photo-1507608616759-54f48f0af0ee',
    text: 'Lift off at dawn and drift over the plains as the first light reaches the savannah.',
    intro: 'An early-morning hot-air balloon flight over the savannah, most often planned as part of a Maasai Mara stay.',
    about: 'Balloon flights leave around sunrise, when the air is usually calmest. You drift with the wind at changing heights, with wide views of the plains and sometimes of wildlife below. Many operators finish with breakfast in the bush before you return to camp or continue on a game drive.',
    time: 'About one hour in the air. Allow most of the morning, including a pre-dawn pick-up and breakfast.',
    fit: 'Couples, photographers, special occasions and anyone who wants a different view of the landscape.',
    where: 'The Maasai Mara is the best-known place for balloon flights in Kenya. Other locations may be possible, depending on licensed operators and the season.',
    expect: ['A pre-dawn transfer from your camp to the launch site', 'A pilot’s safety briefing, including the landing position', 'A flight whose direction and landing point depend on the wind', 'Breakfast after landing where the operator includes it'],
    bring: ['Layers, as mornings start cold and warm up quickly', 'Flat closed shoes and trousers for climbing into the basket', 'A hat, as the burner gives off heat overhead', 'A camera with a secure strap'],
    confirm: 'Tell us early about pregnancy, recent surgery, mobility limits, heart or back conditions, and children’s ages and heights, because operators set their own limits. Flights can be cancelled for weather, so ask for the refund or rebooking terms in writing.',
  },
  {
    slug: 'air', name: 'Air Safaris', tag: 'FLY-IN JOURNEYS', image: 'photo-1436491865332-7a61a109cc05',
    text: 'Fly between parks and the coast, and spend more of your trip on safari than on the road.',
    intro: 'A fly-in safari that links Nairobi, the parks and the coast by light aircraft, so more of your time goes on the safari itself.',
    about: 'Light aircraft serve airstrips close to many of Kenya’s main wildlife areas. Flying can replace a long road transfer, makes it easier to combine distant regions, and gives you a view of the landscape on the way. Your camp or guide usually meets you at the airstrip.',
    time: 'Many domestic safari flights take around an hour, sometimes with stops at other airstrips along the way.',
    fit: 'Shorter trips, travellers who prefer to avoid long drives, and routes that combine distant parks or the coast.',
    where: 'Common fly-in areas include the Maasai Mara, Amboseli, Samburu and Diani. Many safari flights use Nairobi’s Wilson Airport rather than Jomo Kenyatta International Airport, so allow time for the transfer between them.',
    expect: ['Check-in at the domestic terminal or airstrip', 'A small aircraft that may stop to collect other guests', 'A pick-up at the airstrip by your camp or guide', 'Game drives in a vehicle based at your destination'],
    bring: ['Soft-sided bags; light aircraft have strict size and weight limits, often around 15 kg including hand luggage', 'Medicines, documents and valuables in your hand luggage', 'Sunglasses and a light layer for the flight', 'Your passport or ID for check-in'],
    confirm: 'Ask us to confirm the airport, baggage allowance, airstrip transfers and what happens if weather delays a flight. Leave a good buffer before any international connection.',
  },
]
