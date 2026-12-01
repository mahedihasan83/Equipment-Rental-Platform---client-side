import { computeUnits, SERVICE_FEE_RATE } from "../pricing"
import type {
  Booking,
  BookingStatus,
  Equipment,
  PaymentStatus,
  User,
} from "../types"

export { computeUnits, SERVICE_FEE_RATE }

export interface DemoUser extends User {
  password: string
}

export interface DemoFavorite {
  userId: string
  equipmentId: string
  createdAt: string
}

export interface DemoDB {
  users: DemoUser[]
  equipment: Equipment[]
  bookings: Booking[]
  favorites: DemoFavorite[]
  counter: number
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`

const iso = (date: Date) => date.toISOString()
const daysFromNow = (days: number) => {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return date
}

const dayString = (days: number) => daysFromNow(days).toISOString().slice(0, 10)

const owner = (
  id: string,
  name: string,
  email: string,
  phone: string,
  location: string,
) => ({
  _id: id,
  name,
  email,
  phone,
  location,
  role: "owner" as const,
  createdAt: iso(daysFromNow(-320)),
})

const marcus = owner(
  "usr_owner_1",
  "Marcus Vale",
  "marcus@rigrent.app",
  "+1 (415) 555-0173",
  "Oakland, CA",
)
const aisha = owner(
  "usr_owner_2",
  "Aisha Bello",
  "aisha@rigrent.app",
  "+1 (415) 555-0188",
  "San Francisco, CA",
)
const lena = owner(
  "usr_owner_3",
  "Lena Fischer",
  "lena@rigrent.app",
  "+1 (209) 555-0114",
  "Fresno, CA",
)

function makeEquipment(
  index: number,
  data: Omit<Equipment, "_id" | "createdAt" | "rating" | "reviewCount"> & {
    createdAtDays?: number
    rating?: number
  },
): Equipment {
  const { createdAtDays = -index * 3, rating, ...rest } = data
  return {
    _id: `eq_${String(index).padStart(3, "0")}`,
    createdAt: iso(daysFromNow(createdAtDays)),
    rating: rating ?? 4.6 + ((index * 7) % 4) / 10,
    reviewCount: 8 + ((index * 13) % 40),
    ...rest,
  }
}

export function buildSeed(): DemoDB {
  const equipment: Equipment[] = [
    makeEquipment(1, {
      name: "CAT 320 Hydraulic Excavator",
      description:
        "A 20-tonne tracked excavator with a 1.2 m³ bucket, ideal for trenching, site clearance and foundation work. Delivered on a low-loader with a certified operator available on request.",
      category: "Construction Equipment",
      location: "Oakland, CA",
      price: 540,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 2,
      condition: "excellent",
      brand: "Caterpillar",
      model: "320 GC",
      image: img("photo-1517089596392-fb9a9033e05b"),
      terms:
        "Operator licence required. Fuel is charged at return. A $500 refundable deposit applies and is released within 48 hours of inspection.",
      status: "approved",
      featured: true,
      owner: marcus,
      rating: 4.9,
      createdAtDays: -2,
    }),
    makeEquipment(2, {
      name: "DeWalt 20V Hammer Drill Kit",
      description:
        "Brushless hammer drill with two 5.0Ah batteries, charger and a 40-piece bit set in a rugged case. Perfect for concrete anchoring and heavy timber work.",
      category: "Construction Equipment",
      location: "Berkeley, CA",
      price: 38,
      rentalType: "daily",
      quantity: 8,
      availableQuantity: 6,
      condition: "good",
      brand: "DeWalt",
      model: "DCD996P2",
      image: img("photo-1572981779307-38b8cabb2407"),
      terms:
        "Return with a full charge. Missing bits are charged at $3 each. Late returns are billed at 50% of the daily rate per extra day.",
      status: "approved",
      featured: false,
      owner: marcus,
    }),
    makeEquipment(3, {
      name: "6m Mobile Scaffold Tower",
      description:
        "Aluminium access tower with guard rails, outriggers and lockable castors. Certified to 150 kg per platform and assembles in under 15 minutes with two people.",
      category: "Construction Equipment",
      location: "San Jose, CA",
      price: 46,
      rentalType: "daily",
      quantity: 4,
      availableQuantity: 4,
      condition: "excellent",
      brand: "Youngman",
      model: "Boss Tower 6.2",
      image: img("photo-1599707254554-027aeb4deacd"),
      terms:
        "Must be erected by a competent person. Wind speed limit 17 mph. Collection from our San Jose yard or delivery from $45.",
      status: "approved",
      owner: aisha,
    }),
    makeEquipment(4, {
      name: "Mobile Welding Rig — 200A",
      description:
        "MIG/TIG welder on a wheeled trolley with gas bottle, helmet, gloves and 15 m of cable. Suitable for steel fabrication and on-site repairs.",
      category: "Construction Equipment",
      location: "San Francisco, CA",
      price: 120,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 1,
      condition: "good",
      brand: "Lincoln Electric",
      model: "Power MIG 210",
      image: img("photo-1504328345606-18bbc8c9d7d1"),
      terms:
        "Welding certification required. Consumables are not included. Fire watch equipment must be provided by the renter.",
      status: "approved",
      owner: aisha,
    }),
    makeEquipment(5, {
      name: "Sony A7 III Mirrorless Kit",
      description:
        "Full-frame 24MP body with the 28-70mm kit lens, three batteries, dual charger and a 128GB UHS-II card. A dependable workhorse for events and interviews.",
      category: "Photography Equipment",
      location: "San Francisco, CA",
      price: 85,
      rentalType: "daily",
      quantity: 3,
      availableQuantity: 2,
      condition: "excellent",
      brand: "Sony",
      model: "ILCE-7M3",
      image: img("photo-1516035069371-29a1b244cc32"),
      terms:
        "A $300 hold is placed on a valid card. Any sensor or lens damage is assessed by a Sony service centre. Return by 11am on the last day.",
      status: "approved",
      featured: true,
      owner: aisha,
      rating: 5,
      createdAtDays: -1,
    }),
    makeEquipment(6, {
      name: "Canon EOS R6 + 24-70mm f/2.8",
      description:
        "A low-light powerhouse with in-body stabilisation and 4K 60p video. Comes with two LP-E6NH batteries, a 64GB CFexpress card and a padded shoulder bag.",
      category: "Photography Equipment",
      location: "Oakland, CA",
      price: 110,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 2,
      condition: "excellent",
      brand: "Canon",
      model: "EOS R6",
      image: img("photo-1502920917128-1aa500764cbd"),
      terms:
        "Lens hood and caps must be returned. Water damage voids the deposit. Airport pickup available with 24 hours notice.",
      status: "approved",
      featured: true,
      owner: aisha,
    }),
    makeEquipment(7, {
      name: "DJI Mavic 3 Pro Drone",
      description:
        "Triple-camera drone with 4/3 CMOS Hasselblad sensor, 43-minute flight time and obstacle sensing. Includes RC controller, three batteries and a travel case.",
      category: "Photography Equipment",
      location: "Berkeley, CA",
      price: 140,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 1,
      condition: "excellent",
      brand: "DJI",
      model: "Mavic 3 Pro",
      image: img("photo-1508614589041-895b88991e3e"),
      terms:
        "Pilot must hold a Part 107 certificate for commercial work. Flight logs are reviewed on return. Crash damage is billed at cost.",
      status: "approved",
      featured: true,
      owner: aisha,
      rating: 4.9,
    }),
    makeEquipment(8, {
      name: "Polaroid Now+ Instant Camera",
      description:
        "Bluetooth-connected instant camera with five lens attachments and a tripod mount. A favourite for weddings, parties and editorial shoots.",
      category: "Photography Equipment",
      location: "San Francisco, CA",
      price: 24,
      rentalType: "daily",
      quantity: 5,
      availableQuantity: 5,
      condition: "good",
      brand: "Polaroid",
      model: "Now+ Gen 2",
      image: img("photo-1526170375885-4d8ecf77b99f"),
      terms:
        "Film is not included. Two packs can be added for $38. Keep away from direct sun when not in use.",
      status: "approved",
      owner: aisha,
    }),
    makeEquipment(9, {
      name: "26ft Box Truck — Liftgate",
      description:
        "International box truck with a 2,500 lb liftgate, 26 ft cargo bed and a loading ramp. Ideal for studio moves and event logistics.",
      category: "Vehicles & Transportation",
      location: "Oakland, CA",
      price: 185,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 1,
      condition: "good",
      brand: "International",
      model: "MV607",
      image: img("photo-1519003722824-194d4455a60c"),
      terms:
        "Valid Class C licence and proof of insurance required. 150 miles per day included, then $0.65 per mile. Fuel at return.",
      status: "approved",
      featured: true,
      owner: marcus,
    }),
    makeEquipment(10, {
      name: "Porsche Panamera Turbo",
      description:
        "Four-door performance sedan available for weddings, photo shoots and executive travel. Detailed before every rental and delivered with a full tank.",
      category: "Vehicles & Transportation",
      location: "San Francisco, CA",
      price: 390,
      rentalType: "daily",
      quantity: 1,
      availableQuantity: 1,
      condition: "excellent",
      brand: "Porsche",
      model: "Panamera Turbo",
      image: img("photo-1503376780353-7e6692767b70"),
      terms:
        "Drivers must be 27+ with a clean record. $1,000 refundable deposit. No track use. 100 miles per day included.",
      status: "approved",
      owner: lena,
      rating: 5,
    }),
    makeEquipment(11, {
      name: "Royal Enfield Classic 350",
      description:
        "A relaxed single-cylinder retro motorcycle with saddle bags and a phone mount. A great companion for coastal shoots and city errands.",
      category: "Vehicles & Transportation",
      location: "Berkeley, CA",
      price: 58,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 2,
      condition: "good",
      brand: "Royal Enfield",
      model: "Classic 350",
      image: img("photo-1558981806-ec527fa84c39"),
      terms:
        "Motorcycle endorsement required. Helmet included. Riders must be 21+ with two years of experience.",
      status: "approved",
      owner: marcus,
    }),
    makeEquipment(12, {
      name: "John Deere 6120M Tractor",
      description:
        "120 hp utility tractor with front loader, pallet forks and a three-point hitch. Serviced every 250 hours and delivered with a full diesel tank.",
      category: "Agriculture Equipment",
      location: "Fresno, CA",
      price: 310,
      rentalType: "daily",
      quantity: 1,
      availableQuantity: 1,
      condition: "excellent",
      brand: "John Deere",
      model: "6120M",
      image: img("photo-1530267981375-f0de937f5f13"),
      terms:
        "Delivery within 40 miles included. Operator training provided on handover. Damage to tyres or hydraulics is billed at cost.",
      status: "approved",
      featured: true,
      owner: lena,
      rating: 4.9,
    }),
    makeEquipment(13, {
      name: "Field Irrigation Kit — 2 Acres",
      description:
        "Drip irrigation bundle with 400 m of line, 120 emitters, a 1.5 hp pump and a programmable timer. Everything needed to keep a smallholding watered.",
      category: "Agriculture Equipment",
      location: "Fresno, CA",
      price: 70,
      rentalType: "weekly",
      quantity: 3,
      availableQuantity: 2,
      condition: "good",
      brand: "Rain Bird",
      model: "XFS Drip Kit",
      image: img("photo-1563514227147-6d2ff665a6a0"),
      terms:
        "Clean and coil all lines before return. Damaged emitters are charged at $1.50 each. Pump must not run dry.",
      status: "approved",
      owner: lena,
    }),
    makeEquipment(14, {
      name: '4K Laser Projector + 120" Screen',
      description:
        "6,000 lumen laser projector with a tensioned 120-inch screen, HDMI and wireless casting. Built for screenings, conferences and pop-up cinemas.",
      category: "Electronics",
      location: "San Jose, CA",
      price: 120,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 2,
      condition: "excellent",
      brand: "Epson",
      model: "EB-PU1007B",
      image: img("photo-1524985069026-dd778a71c7b4"),
      terms:
        "Projector must be ceiling or stand mounted by two people. Bulb hours are logged. A $250 hold applies to the screen.",
      status: "approved",
      featured: true,
      owner: aisha,
    }),
    makeEquipment(15, {
      name: "Portable PA System — 1,200W",
      description:
        "Two powered 12-inch tops and a 15-inch sub with a digital mixer, two wireless mics and all cabling. Covers up to 250 guests indoors.",
      category: "Electronics",
      location: "San Francisco, CA",
      price: 95,
      rentalType: "daily",
      quantity: 3,
      availableQuantity: 3,
      condition: "excellent",
      brand: "JBL",
      model: "EON712 / EON718S",
      image: img("photo-1545454675-3531b543be5d"),
      terms:
        "Return all cabling coiled. Outdoor use requires a covered stage. Sound limits must comply with local venue rules.",
      status: "approved",
      owner: marcus,
    }),
    makeEquipment(16, {
      name: "MacBook Pro Editing Station",
      description:
        "14-inch M3 Pro MacBook Pro with 36GB memory, a 1TB SSD and a calibrated colour profile. Loaded with DaVinci Resolve Studio and Adobe CC.",
      category: "Electronics",
      location: "Oakland, CA",
      price: 65,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 2,
      condition: "excellent",
      brand: "Apple",
      model: "MacBook Pro M3 Pro",
      image: img("photo-1517336714731-489689fd1ca8"),
      terms:
        "Wiped and reset on return. Do not install unlicensed software. A $600 hold applies for the duration of the rental.",
      status: "approved",
      owner: aisha,
    }),
    makeEquipment(17, {
      name: "Banquet Table & Chair Set",
      description:
        "Ten round 60-inch tables with linens and eighty white folding chairs. Stackable, event-ready and cleaned between every booking.",
      category: "Event Equipment",
      location: "San Jose, CA",
      price: 42,
      rentalType: "daily",
      quantity: 12,
      availableQuantity: 9,
      condition: "good",
      brand: "Lifetime",
      model: "Round 60",
      image: img("photo-1519167758481-83f550bb49b3"),
      terms:
        "Tables must be folded and stacked for collection. Linens returned unsoiled or a $12 per cloth cleaning fee applies.",
      status: "approved",
      owner: lena,
    }),
    makeEquipment(18, {
      name: "Wedding Marquee & Staging",
      description:
        "A 12x24 m sailcloth marquee with a raised 6x4 m stage, festoon lighting and a dance floor. Installation and crew are included in the weekly rate.",
      category: "Event Equipment",
      location: "Napa, CA",
      price: 680,
      rentalType: "weekly",
      quantity: 1,
      availableQuantity: 1,
      condition: "excellent",
      brand: "Sailcloth Co.",
      model: "Coastal 12x24",
      image: img("photo-1464366400600-7168b8af9bc3"),
      terms:
        "Site survey required two weeks before delivery. Ground anchoring is included. Cancellations within 14 days forfeit 30%.",
      status: "approved",
      featured: true,
      owner: lena,
      rating: 5,
    }),
    makeEquipment(19, {
      name: "Stage Lighting Package",
      description:
        "Eight moving-head spots, four LED washes, a DMX controller and all trussing. Programmed by our technician before every handover.",
      category: "Event Equipment",
      location: "San Francisco, CA",
      price: 210,
      rentalType: "daily",
      quantity: 2,
      availableQuantity: 2,
      condition: "excellent",
      brand: "Chauvet",
      model: "Rogue R2X",
      image: img("photo-1516450360452-9312f5e86fc7"),
      terms:
        "Rigging must be signed off by a qualified technician. Outdoor use requires IP-rated housing. One spare lamp is included.",
      status: "approved",
      owner: marcus,
    }),
    makeEquipment(20, {
      name: "White Bar Stool — Set of 10",
      description:
        "Ten powder-coated steel bar stools with a 75 cm seat height. A clean, minimal look for receptions, pop-ups and product launches.",
      category: "Event Equipment",
      location: "Oakland, CA",
      price: 35,
      rentalType: "daily",
      quantity: 20,
      availableQuantity: 20,
      condition: "good",
      brand: "HAY",
      model: "Revolt",
      image: img("photo-1503602642458-232111445657"),
      terms:
        "Set of ten. Scuffs beyond normal wear are charged at $18 per stool. Return stacked and wiped down.",
      status: "approved",
      owner: marcus,
    }),
    makeEquipment(21, {
      name: "Concrete Mixer 350L",
      description:
        "Diesel-powered 350 litre drum mixer on a braked trailer. Mixes up to 0.25 m³ per batch and arrives cleaned and fuelled.",
      category: "Construction Equipment",
      location: "San Jose, CA",
      price: 96,
      rentalType: "daily",
      quantity: 3,
      availableQuantity: 3,
      condition: "good",
      brand: "Belle",
      model: "Premix 350",
      image: img("photo-1504307651254-35680f356dfd"),
      terms:
        "Drum must be washed out before return. Diesel usage is charged at $4.20 per litre. Towing vehicle must have a 2,000 kg rating.",
      status: "pending",
      featured: false,
      owner: lena,
    }),
    makeEquipment(22, {
      name: "Mini Excavator 1.7T",
      description:
        "Compact zero-tail excavator ideal for landscaped gardens and tight access sites. Trailer included with the rental.",
      category: "Construction Equipment",
      location: "Berkeley, CA",
      price: 280,
      rentalType: "daily",
      quantity: 1,
      availableQuantity: 1,
      condition: "good",
      brand: "Kubota",
      model: "U17-3",
      image: img("photo-1599707254554-027aeb4deacd"),
      terms:
        "Proof of experience required. Trailer must be towed by a suitable vehicle. Damage to tracks is billed at cost.",
      status: "pending",
      owner: aisha,
    }),
  ]

  const admin: DemoUser = {
    _id: "usr_admin",
    name: "Riley Chen",
    email: "admin@rigrent.app",
    role: "admin",
    phone: "+1 (415) 555-0100",
    address: "1180 Harbor Works, Oakland, CA",
    createdAt: iso(daysFromNow(-400)),
    password: "Admin@123",
    photoURL: "",
  }

  const customer: DemoUser = {
    _id: "usr_customer",
    name: "Jordan Blake",
    email: "customer@rigrent.app",
    role: "customer",
    phone: "+1 (415) 555-0121",
    address: "48 Alder Street, Oakland, CA",
    createdAt: iso(daysFromNow(-120)),
    password: "Customer@123",
    photoURL: "",
  }

  const users: DemoUser[] = [
    admin,
    {
      _id: marcus._id,
      name: marcus.name,
      email: marcus.email,
      role: "owner",
      phone: marcus.phone,
      address: "2100 Embarcadero, Oakland, CA",
      createdAt: marcus.createdAt,
      password: "Owner@123",
    },
    {
      _id: aisha._id,
      name: aisha.name,
      email: aisha.email,
      role: "owner",
      phone: aisha.phone,
      address: "77 Hayes Street, San Francisco, CA",
      createdAt: aisha.createdAt,
      password: "Owner@123",
    },
    {
      _id: lena._id,
      name: lena.name,
      email: lena.email,
      role: "owner",
      phone: lena.phone,
      address: "1204 Van Ness, Fresno, CA",
      createdAt: lena.createdAt,
      password: "Owner@123",
    },
    customer,
    {
      _id: "usr_cust_2",
      name: "Priya Nair",
      email: "priya@example.com",
      role: "customer",
      phone: "+1 (510) 555-0139",
      address: "9 Rose Lane, Berkeley, CA",
      createdAt: iso(daysFromNow(-96)),
      password: "Customer@123",
    },
    {
      _id: "usr_cust_3",
      name: "Tom Whitaker",
      email: "tom@example.com",
      role: "customer",
      phone: "+1 (559) 555-0172",
      address: "88 Cedar Ave, Fresno, CA",
      createdAt: iso(daysFromNow(-64)),
      password: "Customer@123",
    },
    {
      _id: "usr_cust_4",
      name: "Leo Martens",
      email: "leo@example.com",
      role: "customer",
      phone: "+1 (415) 555-0155",
      address: "310 Mission St, San Francisco, CA",
      createdAt: iso(daysFromNow(-28)),
      password: "Customer@123",
    },
  ]

  const summary = (user: DemoUser) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    photoURL: user.photoURL,
    createdAt: user.createdAt,
  })

  const bookingEquipment = (item: Equipment) => ({
    _id: item._id,
    name: item.name,
    image: item.image,
    category: item.category,
    price: item.price,
    rentalType: item.rentalType,
    location: item.location,
  })

  const makeBooking = (
    id: string,
    equipmentIndex: number,
    customerId: string,
    startOffset: number,
    endOffset: number,
    quantity: number,
    paymentStatus: PaymentStatus,
    bookingStatus: BookingStatus,
    notes = "",
  ): Booking => {
    const item = equipment[equipmentIndex]
    const cust = users.find((user) => user._id === customerId) ?? customer
    const units = computeUnits(
      dayString(startOffset),
      dayString(endOffset),
      item.rentalType,
    )
    const subtotal = item.price * units * quantity
    const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE)
    return {
      _id: id,
      customer: summary(cust),
      owner: summary(users.find((user) => user._id === item.owner._id)!),
      equipment: bookingEquipment(item),
      startDate: dayString(startOffset),
      endDate: dayString(endOffset),
      quantity,
      units,
      unitPrice: item.price,
      subtotal,
      serviceFee,
      totalAmount: subtotal + serviceFee,
      contactNumber: cust.phone ?? "+1 (415) 555-0121",
      deliveryAddress: cust.address ?? "48 Alder Street, Oakland, CA",
      notes,
      paymentStatus,
      bookingStatus,
      transactionId: paymentStatus === "paid" ? `pi_demo_${id.slice(-4)}` : undefined,
      paidAt: paymentStatus === "paid" ? iso(daysFromNow(-14)) : undefined,
      createdAt: iso(daysFromNow(-Math.abs(startOffset) - 3)),
    }
  }

  const bookings: Booking[] = [
    makeBooking("bk_1001", 0, customer._id, -32, -29, 1, "paid", "completed"),
    makeBooking("bk_1002", 4, customer._id, 6, 9, 1, "paid", "confirmed"),
    makeBooking("bk_1003", 8, customer._id, 14, 16, 1, "unpaid", "pending"),
    makeBooking("bk_1004", 13, "usr_cust_2", -18, -16, 1, "paid", "completed"),
    makeBooking("bk_1005", 16, "usr_cust_2", 3, 5, 4, "paid", "confirmed"),
    makeBooking("bk_1006", 11, "usr_cust_3", -8, -6, 1, "paid", "completed"),
    makeBooking("bk_1007", 18, "usr_cust_3", 9, 12, 1, "unpaid", "pending"),
    makeBooking("bk_1008", 6, "usr_cust_4", -46, -44, 1, "paid", "completed"),
    makeBooking("bk_1009", 14, "usr_cust_4", 2, 4, 1, "paid", "ongoing"),
    makeBooking("bk_1010", 19, "usr_cust_4", -60, -58, 2, "paid", "completed"),
    makeBooking(
      "bk_1011",
      2,
      customer._id,
      -90,
      -88,
      1,
      "paid",
      "completed",
    ),
    makeBooking("bk_1012", 9, "usr_cust_2", -110, -108, 1, "paid", "completed"),
  ]

  // Keep availability in sync with confirmed, ongoing and pending bookings.
  bookings.forEach((booking) => {
    if (["cancelled", "completed"].includes(booking.bookingStatus)) return
    const item = equipment.find((eq) => eq._id === booking.equipment._id)
    if (item) {
      item.availableQuantity = Math.max(
        0,
        item.availableQuantity - booking.quantity,
      )
    }
  })

  return {
    users,
    equipment,
    bookings,
    favorites: [
      {
        userId: customer._id,
        equipmentId: "eq_006",
        createdAt: iso(daysFromNow(-6)),
      },
      {
        userId: customer._id,
        equipmentId: "eq_012",
        createdAt: iso(daysFromNow(-12)),
      },
    ],
    counter: 2000,
  }
}
