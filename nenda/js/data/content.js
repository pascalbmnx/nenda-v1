/** Static editorial content, support content and local notification seeds. */

export const TESTIMONIALS = [
  { id: 't1', name: 'Amina Hassan', city: 'Dar es Salaam', rating: 5, quote: 'I booked a seat to Dodoma in under two minutes. The ticket was right on my phone at the terminal.', quoteSw: 'Nilihifadhi kiti kwenda Dodoma kwa chini ya dakika mbili. Tikiti ilikuwa kwenye simu yangu kituoni.', initials: 'AH', color: '#4f46e5' },
  { id: 't2', name: 'Joseph Mwangi', city: 'Arusha', rating: 5, quote: 'The seat map made it easy to sit with my colleague. Everything was clear, including the local simulation notes.', quoteSw: 'Ramani ya viti ilifanya iwe rahisi kukaa na mwenzangu. Kila kitu kilikuwa wazi, pamoja na maelezo ya uigaji.', initials: 'JM', color: '#0891b2' },
  { id: 't3', name: 'Neema Shani', city: 'Mwanza', rating: 4, quote: 'Beautiful app and the fare breakdown helped me plan my budget before travelling to Mwanza.', quoteSw: 'Programu nzuri na mgawanyo wa bei ulinipa uwezo wa kupanga bajeti kabla ya kusafiri Mwanza.', initials: 'NS', color: '#7c3aed' }
];

export const WHY_CHOOSE = [
  { id: 'w1', icon: 'shield-check', title: 'Clear, simple booking', titleSw: 'Ufewepo wazi na rahisi', body: 'See the full fare, choose your exact seat and confirm in a few taps.', bodySw: 'Ona bei yote, chagua kiti chako na uthibitishe kwa mbofyo mdogo.' },
  { id: 'w2', icon: 'wallet', title: 'Transparent fares', titleSw: 'Bei wazi', body: 'Every price, category and service fee is shown before you confirm.', bodySw: 'Kila bei, aina na Ada ya huduma inaonyeshwa kabla ya kuthibitisha.' },
  { id: 'w3', icon: 'ticket', title: 'Ticket on your phone', titleSw: 'Tikiti kwenye simu', body: 'A boarding-pass style ticket with a QR code, saved for offline access.', bodySw: 'Tikiti kama ya ndege yenye QR, iliyohifadhiwa kwa matumizi bila mtandao.' },
  { id: 'w4', icon: 'route', title: 'Journey insights', titleSw: 'Taarifa za safari', body: 'Follow a clearly labelled local journey simulation from booking to arrival.', bodySw: 'Fuata uigaji wa safari ulioainishwa wazi kuanzia uwekaji hadi kuwasili.' }
];

export const BOOKING_STEPS = [
  { id: 's1', title: 'Pick your route', titleSw: 'Chagua njia yako', body: 'Choose departure and arrival cities, dates and passengers.', bodySw: 'Chagua miji, tarehe na idadi ya abiria.' },
  { id: 's2', title: 'Compare buses', titleSw: 'Lingania mabasi', body: 'Filter by operator, category, price and departure time.', bodySw: 'Chuja kwa kampuni, aina, bei na wakati wa kuondoka.' },
  { id: 's3', title: 'Choose your seats', titleSw: 'Chagua viti', body: 'Tap seats on the interactive bus layout and see the total instantly.', bodySw: 'Bofya viti kwenye ramani ya basi na uone jumla mara moja.' },
  { id: 's4', title: 'Keep your ticket', titleSw: 'Weka tikiti yako', body: 'Confirm the local simulation and view, save or print your ticket.', bodySw: 'Thibitisha uigaji na tazama, hifadhi au chapisha tikiti yako.' }
];

export const TRAVEL_TIPS = [
  { id: 'tip1', icon: 'clock', title: 'Arrive early', titleSw: 'Fika mapema', body: 'Be at the terminal at least 45 minutes before departure.', bodySw: 'Fika kituoni angalau dakika 45 kabla ya kuondoka.' },
  { id: 'tip2', icon: 'id', title: 'Carry identification', titleSw: 'Bebe kitambulisho', body: 'Keep a valid ID close to your boarding pass.', bodySw: 'Weka kitambulisho halali karibu na tikiti yako.' },
  { id: 'tip3', icon: 'cloud', title: 'Pack for the weather', titleSw: 'Jitayarisha kwa hali ya hewa', body: 'Coastal routes are warm; highlands can be cool at night.', bodySw: 'Njia za pwani ni za joto; nyanda za juu zinaweza kuwa baridi usiku.' },
  { id: 'tip4', icon: 'phone', title: 'Save your ticket', titleSw: 'Hifadhi tikiti', body: 'Your ticket stays available offline once saved on this device.', bodySw: 'Tikiti yako inapatikana bila mtandao ikihifadhiwa kwenye kifaa hiki.' },
  { id: 'tip5', icon: 'wallet', title: 'Carry small cash', titleSw: 'Bebe fedha taslimu ndogo', body: 'Handy for snacks and terminals even when paying digitally.', bodySw: 'Inafaa kwa vitafunio na vituoni hata unapolipa kidijitali.' },
  { id: 'tip6', icon: 'heart', title: 'Ask for help', titleSw: 'Omba msaada', body: 'Staff at every terminal can assist with boarding questions.', bodySw: 'Wafanyakazi kila kituoni wanaweza kusaidia maswali ya kupanda.' }
];

export const FAQS = [
  { id: 'faq1', q: 'Is this a real bus booking service?', qSw: 'Je, hii ni huduma halisi ya kuweka nafasi ya basi?', a: 'No. NENDA is a frontend demonstration. All searches, bookings, payments and journey updates are simulated and stored only in your browser.', aSw: 'Hapana. NENDA ni maonyesho ya kiolesura. Utafutaji, uwekaji, malipo na taarifa za safari zote ni za uigaji na zinahifadhiwa kwenye kivinjari chako tu.' },
  { id: 'faq2', q: 'Where is my booking stored?', qSw: 'Uwekaji wangu unahifadhiwa wapi?', a: 'Tickets are stored in IndexedDB on this device, with preferences and light records in LocalStorage. Clearing site data removes them.', aSw: 'Tikiti zinahifadhiwa kwenye IndexedDB kwenye kifaa hiki, na mapendeleo kwenye LocalStorage. Kufuta data ya tovuti kuziondoa.' },
  { id: 'faq3', q: 'Will I be charged money?', qSw: 'Nitalipia fedha kweli?', a: 'Never. Payment methods are a labelled simulation mode. No money moves and no operator is notified.', aSw: 'Hapana kamwe. Njia za malipo ni uigaji ulioainishwa. Hakuna fedha zinazohamishwa na hakuna kampuni inayotahadharishwa.' },
  { id: 'faq4', q: 'Can I use my ticket offline?', qSw: 'Naweza kutumia tikiti bila mtandao?', a: 'Yes. Once a ticket is generated it is cached locally. Open the app from the same device to view it offline.', aSw: 'Ndio. Tikiti inapotengenezwa huhifadhiwa kwenye kifaa. Fungua programu kwenye kifaa hicho hicho kuiona bila mtandao.' },
  { id: 'faq5', q: 'How do I change the language or theme?', qSw: 'Ninabadilishaje lugha au mandhari?', a: 'Use the language and theme buttons in the top navigation or the preferences section of your profile.', aSw: 'Tumia vitufe vya lugha na mandhari kwenye uabiri wa juu au sehemu ya mapendeleo kwenye wasifu wako.' },
  { id: 'faq6', q: 'How do I cancel a local ticket?', qSw: 'Ninawezaje kufuta tikiti ya uigaji?', a: 'Open My Tickets, choose the ticket and use Cancel simulation. You can also delete booking records permanently from your dashboard.', aSw: 'Fungua Tikiti Zangu, chagua tikiti na utumie Futa uigaji. Unaweza pia kufuta data ya uwekaji kabisa kwenye dashibodi yako.' },
  { id: 'faq7', q: 'Does the tracking map show a real bus?', qSw: 'Ramani ya ufuatiliaji inaonyesha basi halisi?', a: 'No. It is a local simulation with a configurable route and bus position. It never presents real GPS data.', aSw: 'Hapana. Ni uigaji wa ndani wenye njia na nafasi ya basi unayoweza kudhibiti. Haionyeshi data halisi ya GPS.' }
];

export const CHECKLIST_ITEMS = [
  { id: 'id', label: 'Valid ID or travel document', labelSw: 'Kitambulisho halali au hati ya kusafiri' },
  { id: 'ticket', label: 'Ticket downloaded or saved', labelSw: 'Tikiti imepakuliwa au kuhifadhiwa' },
  { id: 'phone', label: 'Phone charged and available', labelSw: 'Simu imechajiwa na inapatikana' },
  { id: 'water', label: 'Water and light snacks', labelSw: 'Maji na vitafunio vyepesi' },
  { id: 'cash', label: 'Small cash for extras', labelSw: 'Fedha taslimu ndogo kwa mahitaji' },
  { id: 'bag', label: 'Bag packed and labelled', labelSw: 'Mkoba umewekwa na kuandikwa jina' }
];

export const NOTIFICATION_SEEDS = [
  { id: 'n1', title: 'Your ticket works offline', titleSw: 'Tikiti yako inafanya kazi bila mtandao', body: 'Save a ticket and open NENDA later without connectivity.', bodySw: 'Hifadhi tikiti na ufungue NENDA baadaye bila mtandao.', icon: 'download', type: 'tip', createdAt: Date.now() - 1000 * 60 * 30, read: false },
  { id: 'n2', title: 'New route: Dar → Mwanza', titleSw: 'Njia mpya: Dar → Mwanza', body: 'Compare more coaches on popular long-distance routes.', bodySw: 'Lingania mabasi zaidi kwenye njia maarufu za umbali mrefu.', icon: 'route', type: 'route', createdAt: Date.now() - 1000 * 60 * 60 * 4, read: false },
  { id: 'n3', title: 'Simulation mode reminder', titleSw: 'Kumbusho la hali ya uigaji', body: 'NENDA never processes real payments or live tracking.', bodySw: 'NENDA haitoi malipo halisi wala ufuatiliaji wa moja kwa moja.', icon: 'info', type: 'system', createdAt: Date.now() - 1000 * 60 * 60 * 20, read: true }
];

export const SUPPORT_TOPICS = [
  { id: 'booking', label: 'Booking question', labelSw: 'Swali la uwekaji' },
  { id: 'ticket', label: 'Ticket help', labelSw: 'Msaada wa tikiti' },
  { id: 'account', label: 'Profile and preferences', labelSw: 'Wasifu na mapendeleo' },
  { id: 'other', label: 'Something else', labelSw: 'Jambo lingine' }
];

export const FOOTER_LINKS = [
  { id: 'f1', label: 'Find buses', labelSw: 'Tafuta mabasi', route: '#/search' },
  { id: 'f2', label: 'Popular routes', labelSw: 'Njia maarufu', route: '#/routes' },
  { id: 'f3', label: 'My tickets', labelSw: 'Tikiti zangu', route: '#/tickets' },
  { id: 'f4', label: 'Track journey', labelSw: 'Fuata safari', route: '#/tracking' }
];

export const JOURNEY_STAGES = [
  { id: 'booked', label: 'Booking confirmed', labelSw: 'Uwekaji umethibitishwa' },
  { id: 'payment', label: 'Payment status', labelSw: 'Hali ya malipo' },
  { id: 'ready', label: 'Ready for boarding', labelSw: 'Tayari kwa kupanda' },
  { id: 'boarding', label: 'Boarding', labelSw: 'Kupanda' },
  { id: 'departed', label: 'Departed', labelSw: 'Imeondoka' },
  { id: 'road', label: 'On the road', labelSw: 'Barabarani' },
  { id: 'near', label: 'Near destination', labelSw: 'Karibu na mwendo' },
  { id: 'completed', label: 'Completed', labelSw: 'Imekamilika' }
];

export const TRACKING_STATES = [
  { id: 'idle', label: 'Not started', labelSw: 'Haijaanzishwa' },
  { id: 'running', label: 'Simulation running', labelSw: 'Uigaji unaendelea' },
  { id: 'paused', label: 'Simulation paused', labelSw: 'Uigaji umesimamishwa' },
  { id: 'completed', label: 'Simulation complete', labelSw: 'Uigaji umekamilika' }
];
