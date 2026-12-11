// Default site content. The owner edits it at /admin; saved edits live in data/site.json and are
// merged over these defaults (see sanitize.ts). Read it with getContent() / useContent(), not directly.
// Facts (phones, address, services, FAQ, reviews) come from the current apekshacabservices.in.

const CONTACT = {
  // the business's booking number (calls and WhatsApp); the only number shown on the site
  phone: "+917387348676",
  phoneDisplay: "+91 73873 48676",
  phone2: "",
  phone2Display: "",
  whatsapp: "917387348676",
  email: "", // TODO(client): their current site shows a demo address; add the real one from /admin
  // written as on the Google Business Profile, so name/address/phone match everywhere
  address: "Near Waves Cooperative Society, Sai Satyam Park, Wagholi, Pune – 412207",
  city: "Wagholi, Pune",
};

export const NAV = [
  { label: "Home", href: "/" },
  { label: "Fleet", href: "/fleet" },
  { label: "Routes", href: "/routes" },
  { label: "Destinations", href: "/destinations" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type CarId = "sedan" | "suv";

const FLEET = [
  {
    id: "sedan" as CarId,
    name: "Sedan",
    model: "Maruti Dzire or similar",
    tagline: "Quick, quiet, airport-ready.",
    description: "Ideal for individuals, couples and small families. Airport runs, station pickups, office commutes and errands across Pune in an air-conditioned car.",
    images: ["/images/car-sedan.webp"],
    seats: "4 + driver",
    bags: "2 bags",
    local: "On request",
    perKm: "On request",
    features: ["Air-conditioned", "Verified driver", "Cleaned before every trip", "Music & charging"],
    accent: "#ffc72c",
  },
  {
    id: "suv" as CarId,
    name: "SUV / MUV",
    model: "Toyota Innova Crysta or similar",
    tagline: "Room for the whole family.",
    description: "Seven seats and a big boot for family functions, pilgrimages and outstation trips across Maharashtra.",
    images: ["/images/car-suv.webp", "/images/car-suv-2.webp"],
    seats: "7 + driver",
    bags: "3–4 bags",
    local: "On request",
    perKm: "On request",
    features: ["7-seater comfort", "Air-conditioned", "Large boot", "Highway-ready"],
    accent: "#ff8a1f",
  },
];

// Outstation routes from Pune. Distances and times are approximate.
const ROUTES = [
  { id: "lonavala", from: "Pune", to: "Lonavala", mr: "लोणावळा", km: 65, time: "≈ 1.5 hrs", via: "Mumbai–Pune Expressway", image: "/images/lonavala.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "mahabaleshwar", from: "Pune", to: "Mahabaleshwar", mr: "महाबळेश्वर", km: 120, time: "≈ 3.5 hrs", via: "Wai · Panchgani", image: "/images/mahabaleshwar.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "alibaug", from: "Pune", to: "Alibaug", mr: "अलिबाग", km: 140, time: "≈ 3.5 hrs", via: "Khopoli · Pen", image: "/images/konkan.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "mumbai", from: "Pune", to: "Mumbai", mr: "मुंबई", km: 150, time: "≈ 3 hrs", via: "Mumbai–Pune Expressway", image: "/images/sea-link.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "shirdi", from: "Pune", to: "Shirdi", mr: "शिर्डी", km: 185, time: "≈ 4.5 hrs", via: "Ahmednagar", image: "/images/ghat-drive.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "nashik", from: "Pune", to: "Nashik", mr: "नाशिक", km: 210, time: "≈ 5 hrs", via: "Sangamner · NH 60", image: "/images/trimbakeshwar.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "kolhapur", from: "Pune", to: "Kolhapur", mr: "कोल्हापूर", km: 230, time: "≈ 4.5 hrs", via: "Satara · NH 48", image: "/images/expressway.webp", prices: { sedan: "On request", suv: "On request" } },
  { id: "sambhajinagar", from: "Pune", to: "Sambhajinagar", mr: "संभाजीनगर", km: 235, time: "≈ 5 hrs", via: "Ahmednagar", image: "/images/ghat-drive.webp", prices: { sedan: "On request", suv: "On request" } },
];

// Departures-board rows on the home page. `code` is the board's 3-letter tag.
const SERVICES = [
  { code: "LCL", title: "Local Cab", image: "/images/shaniwar-wada.webp", desc: "Rides within Pune city for every daily errand." },
  { code: "PNQ", title: "Airport Pickup & Drop", image: "/images/car-suv.webp", desc: "Pune Airport transfers. We track your flight and wait for you." },
  { code: "RLY", title: "Railway Station Pickup", image: "/images/car-sedan.webp", desc: "Pune station pickups and drops, on time." },
  { code: "CRP", title: "Corporate Travel", image: "/images/marine-drive.webp", desc: "Meetings, client visits and events." },
  { code: "OUT", title: "Outstation Trips", image: "/images/expressway.webp", desc: "Long-distance travel across Maharashtra in an AC cab." },
  { code: "1WY", title: "One Way Trips", image: "/images/ghat-drive.webp", desc: "Pay one way when you are not coming back with us." },
  { code: "RND", title: "Round Trips", image: "/images/mahabaleshwar.webp", desc: "Out and back with the same driver." },
  { code: "TUR", title: "Tourist Packages", image: "/images/trimbakeshwar.webp", desc: "Forts, ghats and temples, as a day trip or a weekend." },
];

// Real 5-star reviews from the Google Business Profile, newest first, worded as posted. Reviews that
// Google cuts short ("View full review") keep their first full sentence, marked with "…"; nothing is added.
// Left out on purpose: reviews by people connected to the business, and ones without text.
const REVIEWS = [
  { name: "Laxman Mundhe", role: "Google review · 5★", trip: "Pune → Nagpur", text: "We booked Apeksha Cab Services for our Pune to Nagpur journey, and the entire experience was wonderful and comfortable. …" },
  { name: "Chetan Chavan", role: "Google review · 5★", trip: "", text: "It's very good experience. Cab was very clean." },
  { name: "Bidisha Sinha", role: "Local Guide · Google review · 5★", trip: "", text: "Very courteous driver and well-maintained cab. Five stars!" },
  { name: "Avinash Rajwanshi", role: "Google review · 5★", trip: "", text: "One of the best and reliable cab service accross pune, drivers are way polite and punctual and they are perfect at what they do, definitely recommend able" },
  { name: "Rohit R. Patil", role: "Google review · 5★", trip: "", text: "He is a amazing and kind human being. His driving skill is very good. He is professional at his profession. Highly recommended" },
  { name: "Balaji Jadhav", role: "Google review · 5★", trip: "", text: "I had a wonderful experience with Apeksha Cab Services. …" },
  { name: "Kaushal C", role: "Google review · 5★", trip: "", text: "Always have a great experience with overall process of booking the trip till returning back home. …" },
  { name: "Vishal Gosavi", role: "Google review · 5★", trip: "", text: "Great service Polite driver, clean cab, and a smooth ride. Highly recommended 👍" },
];

// Google Business Profile: all reviews, and the "write a review" form
export const GOOGLE_REVIEWS_URL = "https://share.google/cKuMbtG4zsW3gprLY";
export const GOOGLE_WRITE_REVIEW_URL = "https://g.page/r/CYaRRyYzc4LUEAE/review";

const FAQS = [
  { q: "How do I book a cab?", a: "Call or WhatsApp +91 73873 48676, or use the booking form. Tell us pickup, destination, date and time, and we confirm your booking." },
  // asked word for word by people and AI assistants looking for the number
  { q: "What is Apeksha Cab Services' phone number?", a: "Call or WhatsApp +91 73873 48676, 24 hours a day, 7 days a week. Apeksha Cab Services (registered as Apeksha Tours and Travels) is at Near Waves Cooperative Society, Sai Satyam Park, Wagholi, Pune – 412207." },
  { q: "Where is Apeksha Cab Services located?", a: "Near Waves Cooperative Society, Sai Satyam Park, Wagholi, Pune – 412207, Maharashtra. We pick up across Pune, 24/7. Call or WhatsApp +91 73873 48676." },
  { q: "What are your service hours?", a: "24/7, 365 days a year. Early-morning airport runs and late-night pickups included." },
  { q: "Do you do outstation trips?", a: "Yes, across Maharashtra, one way or round trip, with transparent rates and no hidden charges." },
  { q: "Are your drivers verified?", a: "Yes. Every driver goes through a background check and verification, and is experienced on city and ghat roads." },
  { q: "Which cars do you have?", a: "4-seater sedans and 7-seater SUVs/MUVs, all air-conditioned and regularly serviced." },
  { q: "How is the fare calculated?", a: "By distance, time and vehicle type. You get an upfront estimate before the trip. Call us for a quote." },
  { q: "Can I cancel or reschedule?", a: "Yes, contact us. Tell us as early as you can to avoid cancellation charges." },
  { q: "Do you track flights for airport pickup?", a: "Yes. We track your flight timing for Pune Airport pickups so the driver is there when you land." },
  // Asked the way people ask Google and AI assistants. Facts only from the routes and services above.
  { q: "Can I book a cab in Wagholi late at night or early in the morning?", a: "Yes. Apeksha Cab Services runs 24/7 from Wagholi, Pune, including early-morning airport drops and late-night pickups. Call or WhatsApp +91 73873 48676." },
  { q: "How far is Pune to Mumbai by cab?", a: "About 150 km, roughly 3 hours by the Mumbai–Pune Expressway, depending on traffic. We do Pune to Mumbai one way or round trip in a sedan or a 7-seater SUV." },
  { q: "Do you have one-way cabs from Pune to Lonavala, Shirdi or Nashik?", a: "Yes. One-way and round-trip cabs from Pune to Lonavala (about 65 km), Shirdi (about 185 km), Nashik (about 210 km) and other cities across Maharashtra." },
  { q: "Do you have a 7-seater cab in Pune?", a: "Yes. Our SUV/MUV (Toyota Innova Crysta or similar) seats 7 plus the driver and has a large boot, good for families, functions and outstation trips." },
  { q: "Which areas do you serve?", a: "Wagholi and the whole of Pune city for local rides, Pune Airport and Pune railway station transfers, and outstation trips anywhere in Maharashtra." },
];

// Only facts a customer can check: hours, and the Google rating and review count (linked to the
// profile, dated in STATS_AS_OF). These don't update themselves: after new Google reviews, update
// them in /admin (Stats) and change STATS_AS_OF.
const STATS = [
  { value: 24, suffix: "×7", label: "Pickups, day and night" },
  { value: 5, suffix: ".0★", label: "Google rating" },
  { value: 10, suffix: "", label: "Google reviews" },
];
export const STATS_AS_OF = "8 Dec 2026";

const DESTINATIONS = [
  { title: "Lonavala & Khandala", region: "Sahyadri ghats", image: "/images/lonavala.webp", blurb: "Monsoon waterfalls, Tiger's Leap and chikki on the way back." },
  { title: "Mahabaleshwar", region: "Satara", image: "/images/mahabaleshwar.webp", blurb: "Strawberry farms, Venna Lake and Arthur's Seat sunsets." },
  { title: "Mumbai", region: "Konkan coast", image: "/images/sea-link.webp", blurb: "Airport, Sea Link and Marine Drive, door to door." },
  { title: "Nashik & Trimbakeshwar", region: "North Maharashtra", image: "/images/trimbakeshwar.webp", blurb: "Godavari ghats, Trimbakeshwar darshan and the vineyards." },
  { title: "Pune heritage", region: "Pune city", image: "/images/shaniwar-wada.webp", blurb: "Shaniwar Wada, Sinhagad and the old peths, in one day." },
  { title: "Alibaug & Konkan", region: "Konkan coast", image: "/images/konkan.webp", blurb: "Palm-lined beaches and forts by the sea, a weekend away." },
];


// Photo credits shown in the footer ([what, who, licence]).
export const CREDITS: [string, string, string][] = [
  ["3D Hyundai Creta (home page)", "Milan_reVel1 / Sketchfab", "CC Attribution"],
  ["Toyota Innova Crysta, Ertiga on Malshej Ghat", "Zoshua Colah / Unsplash", "Unsplash License"],
  ["Suzuki Dzire", "Ethan Llamas / Wikimedia Commons", "CC BY-SA 4.0"],
  ["Mumbai–Pune Expressway", "Sonika Agarwal / Unsplash", "Unsplash License"],
  ["Lonavala", "Ajit Sandhu / Unsplash", "Unsplash License"],
  ["Mahabaleshwar", "Raj Vachhani / Unsplash", "Unsplash License"],
  ["Bandra–Worli Sea Link", "Manisha Raghunath / Unsplash", "Unsplash License"],
  ["Marine Drive", "Satyajeet Mazumdar / Unsplash", "Unsplash License"],
  ["Shaniwar Wada", "Ravi Bhardwaj / Unsplash", "Unsplash License"],
  ["Trimbakeshwar Temple", "K.Venkataramana / Wikimedia Commons", "CC0"],
  ["Konkan coast", "Satwik Gawand / Unsplash", "Unsplash License"],
];

// Big photos on each page: "hero" = the windshield view at the top.
const PAGES = {
  fleet: { hero: "/images/ghat-drive.webp" },
  routes: { hero: "/images/expressway.webp" },
  destinations: { hero: "/images/lonavala.webp" },
  about: { hero: "/images/shaniwar-wada.webp", photo: "/images/mahabaleshwar.webp" },
  contact: { hero: "/images/marine-drive.webp" },
};

export const DEFAULT_CONTENT = {
  contact: CONTACT,
  fleet: FLEET,
  routes: ROUTES,
  services: SERVICES,
  reviews: REVIEWS,
  faqs: FAQS,
  stats: STATS,
  destinations: DESTINATIONS,
  pages: PAGES,
};
export type Content = typeof DEFAULT_CONTENT;
