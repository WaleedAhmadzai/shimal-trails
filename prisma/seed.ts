// Fills the database with test accounts and sample data.
// Run with: npx prisma db seed   (safe to run again: it clears first)

import { PrismaClient, type Region, type Tier } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedDestinations } from "./seed-data/destinations";

const prisma = new PrismaClient();

const region = (id: string) => id.toUpperCase().replace(/-/g, "_") as Region;
const hash = (password: string) => bcrypt.hash(password, 12);

async function main() {
  // Clear in an order that respects the relations.
  await prisma.quote.deleteMany();
  await prisma.tripRequest.deleteMany();
  await prisma.itineraryStop.deleteMany();
  await prisma.itinerary.deleteMany();
  await prisma.review.deleteMany();
  await prisma.image.deleteMany();
  await prisma.destination.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  // --- Users: one per role, plus a second traveller for ownership tests ---
  const [admin, user, sara, operator, swatOperator] = await Promise.all([
    prisma.user.create({
      data: { name: "Admin", email: "admin@shimaltrails.test", passwordHash: await hash("Admin@123"), role: "ADMIN" },
    }),
    prisma.user.create({
      data: { name: "Ali Khan", email: "user@shimaltrails.test", passwordHash: await hash("User@123"), role: "USER" },
    }),
    prisma.user.create({
      data: { name: "Sara Ahmed", email: "sara@shimaltrails.test", passwordHash: await hash("User@123"), role: "USER" },
    }),
    prisma.user.create({
      data: {
        name: "Karim Hunzai",
        email: "operator@shimaltrails.test",
        passwordHash: await hash("Operator@123"),
        role: "OPERATOR",
        company: "Karakoram Guides",
        operatorRegions: ["GILGIT_BALTISTAN"],
      },
    }),
    prisma.user.create({
      data: {
        name: "Zara Yousafzai",
        email: "swat@shimaltrails.test",
        passwordHash: await hash("Operator@123"),
        role: "OPERATOR",
        company: "Swat Valley Tours",
        operatorRegions: ["KHYBER_PAKHTUNKHWA", "GALIYAT"],
      },
    }),
  ]);

  // --- Tags (many-to-many with destinations) ---
  const tagNames = [...new Set(seedDestinations.flatMap((d) => d.tags))];
  const tagId = new Map<string, string>();
  for (const name of tagNames) {
    const tag = await prisma.tag.create({ data: { name } });
    tagId.set(name, tag.id);
  }

  // --- Destinations ---
  const destinationId = new Map<string, string>();
  for (const d of seedDestinations) {
    const row = await prisma.destination.create({
      data: {
        slug: d.slug,
        name: d.name,
        aliases: d.aliases,
        region: region(d.region),
        nodeId: d.nodeId,
        coordinates: d.coordinates,
        altitudeM: d.altitudeM,
        difficulty: d.difficulty.toUpperCase() as "EASY" | "MODERATE" | "CHALLENGING",
        familyFriendly: d.familyFriendly,
        bestMonths: d.bestMonths,
        openMonths: d.openMonths,
        closureNote: d.closureNote ?? null,
        recommendedNights: d.recommendedNights,
        costPerNightPkr: d.costPerNightPkr,
        network: d.network,
        summary: d.summary,
        description: d.description,
        highlights: d.highlights,
        thingsToDo: d.thingsToDo,
        tips: d.tips,
        permitNote: d.permitNote ?? null,
        photo: d.photo ?? null,
        sources: d.sources,
        published: true,
        tags: { connect: d.tags.map((name) => ({ id: tagId.get(name)! })) },
      },
    });
    destinationId.set(d.slug, row.id);
  }
  const dest = (slug: string) => destinationId.get(slug)!;

  // --- Favourites (many-to-many between users and destinations) ---
  await prisma.user.update({
    where: { id: user.id },
    data: { favourites: { connect: [{ id: dest("hunza-valley") }, { id: dest("fairy-meadows") }, { id: dest("skardu") }] } },
  });
  await prisma.user.update({
    where: { id: sara.id },
    data: { favourites: { connect: [{ id: dest("swat-kalam") }, { id: dest("nathiagali") }] } },
  });

  // --- Reviews ---
  const reviews: [string, string, number, string][] = [
    [user.id, "hunza-valley", 5, "Stayed three nights in Karimabad in October. The poplars were gold and Eagle's Nest at sunset was unreal."],
    [sara.id, "hunza-valley", 4, "Beautiful and very welcoming. The drive from Islamabad is long, so break it in Chilas or Naran."],
    [user.id, "fairy-meadows", 5, "The jeep track is scary and the hike is steep, but waking up to Nanga Parbat is worth every step."],
    [sara.id, "swat-kalam", 4, "Easy to reach on the motorway now. Ushu forest was the highlight; Mahodand road is rough."],
    [user.id, "skardu", 4, "Upper Kachura lake and the cold desert in one day. Our flight back was cancelled, so keep a spare day."],
    [sara.id, "nathiagali", 5, "Perfect weekend from Islamabad. Mushkpuri at sunrise, then breakfast in the bazaar."],
    [user.id, "deosai-plains", 5, "Went in late July: flowers everywhere and we saw two bears through binoculars. Very cold at night."],
    [sara.id, "naran-kaghan", 3, "Lovely valley but extremely crowded on a July weekend. Go midweek if you can."],
    [user.id, "attabad-lake", 4, "The colour of the water does not look real. Boat ride was short but fun."],
    [sara.id, "neelum-arang-kel", 5, "Arang Kel felt like another world. The climb after the chairlift is harder than it looks."],
  ];
  for (const [userId, slug, rating, comment] of reviews) {
    await prisma.review.create({ data: { userId, destinationId: dest(slug), rating, comment } });
  }

  // --- Saved itineraries ---
  const stops = (list: [string, number][]) =>
    list.map(([slug, nights], position) => ({ destinationId: dest(slug), nights, position }));

  const hunzaTrip = await prisma.itinerary.create({
    data: {
      title: "Hunza in autumn",
      startDate: "2027-10-08",
      startCity: "islamabad",
      travellers: 4,
      tier: "STANDARD",
      userId: user.id,
      stops: { create: stops([["hunza-valley", 3], ["attabad-lake", 0], ["passu-gulmit", 1], ["khunjerab-pass", 0]]) },
    },
  });
  await prisma.itinerary.create({
    data: {
      title: "Skardu and Deosai with family",
      startDate: "2027-07-10",
      startCity: "islamabad",
      travellers: 5,
      tier: "PREMIUM",
      userId: user.id,
      stops: { create: stops([["skardu", 2], ["shigar-valley", 1], ["deosai-plains", 1]]) },
    },
  });
  const swatTrip = await prisma.itinerary.create({
    data: {
      title: "Swat long weekend",
      startDate: "2027-06-18",
      startCity: "islamabad",
      travellers: 2,
      tier: "ECONOMY",
      userId: sara.id,
      stops: { create: stops([["swat-kalam", 2]]) },
    },
  });

  // --- Trip requests and quotes ---
  const request = (data: {
    reference: string;
    status: "NEW" | "QUOTED" | "ACCEPTED";
    owner: { id: string; name: string; email: string };
    mobile: string;
    startDate: string;
    travellers: number;
    tier: Tier;
    stops: { slug: string; name: string; nights: number }[];
    regions: Region[];
    days: number;
    estimatedTotalPkr: number;
    itineraryId?: string;
    notes?: string;
  }) =>
    prisma.tripRequest.create({
      data: {
        reference: data.reference,
        status: data.status,
        fullName: data.owner.name,
        mobile: data.mobile,
        email: data.owner.email,
        contactBy: "whatsapp",
        pickupCity: "Islamabad",
        notes: data.notes ?? null,
        startDate: data.startDate,
        startCity: "islamabad",
        travellers: data.travellers,
        tier: data.tier,
        stops: data.stops,
        regions: data.regions,
        days: data.days,
        estimatedTotalPkr: data.estimatedTotalPkr,
        userId: data.owner.id,
        itineraryId: data.itineraryId ?? null,
      },
    });

  const hunzaRequest = await request({
    reference: "ST-2027-10482",
    status: "QUOTED",
    owner: user,
    mobile: "03001234567",
    startDate: "2027-10-08",
    travellers: 4,
    tier: "STANDARD",
    stops: [
      { slug: "hunza-valley", name: "Hunza Valley", nights: 3 },
      { slug: "attabad-lake", name: "Attabad Lake", nights: 0 },
      { slug: "passu-gulmit", name: "Passu and Gulmit", nights: 1 },
      { slug: "khunjerab-pass", name: "Khunjerab Pass", nights: 0 },
    ],
    regions: ["GILGIT_BALTISTAN"],
    days: 10,
    estimatedTotalPkr: 439760,
    itineraryId: hunzaTrip.id,
    notes: "Two of us are vegetarian. We would like a driver who knows the Khunjerab road well.",
  });
  await prisma.quote.create({
    data: {
      tripRequestId: hunzaRequest.id,
      operatorId: operator.id,
      pricePkr: 415000,
      message:
        "Assalam-o-alaikum! We can run this trip in a Prado with a Hunza-based driver-guide. Price includes fuel, tolls, 3-star hotels with breakfast and the Khunjerab park fees. Vegetarian meals are no problem.",
    },
  });

  await request({
    reference: "ST-2027-23817",
    status: "NEW",
    owner: user,
    mobile: "03001234567",
    startDate: "2027-07-10",
    travellers: 5,
    tier: "PREMIUM",
    stops: [
      { slug: "skardu", name: "Skardu", nights: 2 },
      { slug: "shigar-valley", name: "Shigar Valley", nights: 1 },
      { slug: "deosai-plains", name: "Deosai Plains", nights: 1 },
    ],
    regions: ["GILGIT_BALTISTAN"],
    days: 9,
    estimatedTotalPkr: 912340,
  });

  await request({
    reference: "ST-2027-35590",
    status: "NEW",
    owner: sara,
    mobile: "03219876543",
    startDate: "2027-06-18",
    travellers: 2,
    tier: "ECONOMY",
    stops: [{ slug: "swat-kalam", name: "Swat and Kalam", nights: 2 }],
    regions: ["KHYBER_PAKHTUNKHWA"],
    days: 3,
    estimatedTotalPkr: 86130,
    itineraryId: swatTrip.id,
  });

  const counts = {
    users: await prisma.user.count(),
    destinations: await prisma.destination.count(),
    tags: await prisma.tag.count(),
    reviews: await prisma.review.count(),
    itineraries: await prisma.itinerary.count(),
    stops: await prisma.itineraryStop.count(),
    tripRequests: await prisma.tripRequest.count(),
    quotes: await prisma.quote.count(),
  };
  console.log("Seeded:", counts);
  console.log("Admin:    admin@shimaltrails.test / Admin@123");
  console.log("User:     user@shimaltrails.test / User@123   (second user: sara@shimaltrails.test / User@123)");
  console.log("Operator: operator@shimaltrails.test / Operator@123   (", swatOperator.email, "/ Operator@123 )");
  void admin;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
