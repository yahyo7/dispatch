import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

const dispatches = [
  {
    title: "First Week in Seoul",
    location: "Itaewon, Seoul",
    createdAt: new Date("2024-03-05"),
    body: `Dear everyone back home,

I made it. After 14 hours in the air and a confusing bus ride from Incheon, I'm sitting in my tiny studio apartment in Itaewon, watching the city lights from my window.

Seoul is overwhelming in the best way. The streets are alive at midnight. There's a convenience store on every corner (they have everything). The subway is spotless — you could eat off the floor, though I wouldn't recommend it.

I started my orientation today at the school. The other teachers are from all over: Canada, South Africa, Ireland. We bonded over our shared confusion at Korean apartment door locks (they're digital keypads — very sci-fi).

I miss you all already, but I think I'm going to love it here.

With love from across the ocean,
Alex`,
    photos: ["seoul-arrival.jpg", "subway-station.jpg"],
  },
  {
    title: "The Subway System Changed My Life",
    location: "Gangnam, Seoul",
    createdAt: new Date("2024-03-20"),
    body: `You know how back home I used to complain about the bus being 10 minutes late? Well, I'd like to formally apologize to every transit system I've ever criticized.

The Seoul Metro is a work of art. Trains arrive every 3 minutes. Every station has heated seats in winter. The transfer hallways have little shops and cafes. There's even a library in one station.

I got a T-money card (like a transit pass) and I feel invincible. I went from Itaewon to Gangnam in 20 minutes. Gangnam is exactly as flashy as the song suggests — designer stores, massive LED screens, people dressed like they're heading to a fashion show.

But the best part? The subway map is my social life. "Want to meet for dinner?" becomes "I'm two stops away." Everything feels close. The city shrinks when you trust the trains.

I've started thinking of distances in subway stops instead of miles. It's a better unit of measurement, honestly.

Missing your terrible driving,
Alex`,
    photos: ["subway-station.jpg"],
  },
  {
    title: "Learning to Order Coffee in Korean",
    location: "Hongdae, Seoul",
    createdAt: new Date("2024-04-08"),
    body: `Small victory today: I ordered an iced americano entirely in Korean.

"아이스 아메리카노 하나 주세요" — Ice americano one please.

The barista smiled, and I nearly cried. It's been five weeks of pointing at menus and smiling apologetically, so this felt like winning a gold medal.

Hongdae is the neighborhood where I spend most weekends. It's the university area — young, artsy, loud in the best way. Street performers set up every evening. There are vintage shops, tiny galleries, and cafes hidden in every alley.

Korean coffee culture is serious. Not in a pretentious way, but in a "we genuinely care about this" way. Every cafe is beautifully designed. Some have specific themes — I found one that's entirely cat-themed, one that looks like a greenhouse, and one where everything is miniature-sized.

I've also started learning Hangul (the Korean alphabet). King Sejong invented it in the 1400s so that common people could read. The man was a legend. Each character is designed to look like the shape your mouth makes when you say it. It's the most logical alphabet I've ever seen.

Currently caffeinated and proud,
Alex`,
    photos: ["hongdae-cafe.jpg", "korean-street.jpg"],
  },
  {
    title: "Missing Sunday Dinners",
    location: "Mapo-gu, Seoul",
    createdAt: new Date("2024-04-22"),
    body: `It hit me today. Not the culture shock people warned me about — something quieter. I was eating alone at a kimbap place near my apartment when I realized it was Sunday.

Back home, Sundays mean mom's kitchen. The table too small for all of us. Dad arguing about something on TV. The dog begging for scraps.

Here, Sundays are quiet. My apartment doesn't smell like roast chicken. Nobody's arguing about whether the potatoes are done.

Korean food has been my comfort though. There's something deeply caring about the way meals are served here. You order one thing and suddenly there are six side dishes (banchan) appearing. Pickled radish, seasoned spinach, kimchi of course, tiny dried fish, bean sprouts. It's like the restaurant is saying "we want you to be really, truly full."

I had samgyeopsal (grilled pork belly) with my coworker last night. You cook the meat yourself on a grill at the table, wrap it in lettuce with garlic and sauce, and eat it in one big bite. It's communal and messy and wonderful.

I've started a list of Korean dishes to cook for you all when I come home. It's getting long.

Save me a seat at the table,
Alex`,
    photos: ["korean-food.jpg"],
  },
  {
    title: "Cherry Blossoms at Yeouido",
    location: "Yeouido, Seoul",
    createdAt: new Date("2024-04-10"),
    body: `Spring arrived in Seoul like a curtain being pulled open.

One week the trees are bare, and the next — everywhere you look — soft pink blossoms. The entire city transforms. People picnic under the trees, take photos, walk slower than usual. Seoul, which normally moves at a sprint, takes a collective deep breath.

I went to the Yeouido Cherry Blossom Festival with some teacher friends. Thousands of cherry trees line the path along the Han River. Petals drift down like warm snow. Kids run through them, couples walk hand-in-hand, elderly people sit on benches smiling at it all.

I took about 300 photos and none of them capture it properly. Some things just exist better in memory.

I also made my first real Korean friend — Min-ji, a teacher at a nearby school. She's been patiently teaching me Korean slang and I've been teaching her American idioms. She was very confused by "it's raining cats and dogs."

The expat community here is tight. We're all far from home, so we became each other's family fast. Friday nights are for samgyeopsal and soju. Saturdays are for exploring. Sundays are for recovering.

Wishing you could see the blossoms,
Alex`,
    photos: ["cherry-blossoms.jpg", "han-river.jpg"],
  },
  {
    title: "Six Months In — What I've Changed",
    location: "Yongsan, Seoul",
    createdAt: new Date("2024-09-15"),
    body: `Half a year. It's strange to write that.

I've changed in ways I didn't expect. I bow instinctively now — not just to people, but I caught myself bowing at a vending machine once. I take my shoes off at the door without thinking. I say "aigoo" when I'm tired, which is a very Korean grandma thing to do.

My Korean has gotten decent. Not fluent, but functional. I can have basic conversations, order food, give taxi directions, and understand about 60% of what my students say when they think I can't hear them.

Teaching has been harder than expected but more rewarding too. My students are brilliant and funny. They wrote me letters in English last week, full of creative misspellings and genuine warmth. One wrote: "Teacher Alex, you are very fun and sometimes confusing. Please keep being that." I'm framing it.

I climbed Namsan Tower last weekend. You can see all of Seoul from the top — this enormous, beautiful city that I now call home. Six months ago it was just a place on a map. Now I have a favorite convenience store, a regular kimbap order, a route I walk every morning.

I think this is what people mean when they say travel changes you. It's not dramatic. It's the slow accumulation of new habits, new words, new people who matter to you.

Still the same Alex, just with more banchan knowledge,
Alex`,
    photos: ["namsan-tower.jpg", "bukchon-hanok.jpg"],
  },
  {
    title: "Korean Winters Are No Joke",
    location: "Itaewon, Seoul",
    createdAt: new Date("2024-12-20"),
    body: `It's December in Seoul and I understand now why every Korean apartment has ondol (underfloor heating). This cold is PERSONAL.

I'm talking -15°C, wind that makes your face hurt, air so dry you could sand wood with it. But there's a strange beauty to winter here. The mountains around Seoul get dusted with snow, and the city looks like it's inside a snow globe.

Christmas in Korea is different. It's more of a couples' holiday here — like Valentine's Day. My Korean friends think it's funny that we spend it with family. "You eat turkey with your parents? That's so cute," Min-ji said, genuinely meaning it.

I won't lie — this is the hardest time to be away. The holidays amplify everything. I miss the tree, the terrible sweaters, dad burning the cookies. I had a video call with everyone last night and mom cried, which made me cry, which made the dog confused.

But I also had a beautiful moment yesterday. My students threw me a surprise party. They decorated the classroom with paper snowflakes and gave me a card signed by all 30 of them. One of the quietest girls in class handed me a drawing of me teaching, with the caption "Best foreign teacher" in wobbly English.

I put on my warmest coat and walked home through the Itaewon Christmas lights. The cold didn't bother me so much.

Warm thoughts from a cold city,
Alex`,
    photos: ["winter-seoul.jpg"],
  },
  {
    title: "One Year Later",
    location: "Seoul, South Korea",
    createdAt: new Date("2025-03-05"),
    body: `One year ago today, I landed at Incheon Airport with two suitcases and absolutely no idea what I was doing.

Now I have a life here. A real one. I have a favorite seat at my local cafe. The convenience store ajumma recognizes me and always recommends new snacks. My students call me "Alex-ssaem" and argue about who gets to sit closest to my desk.

I've eaten things I never imagined — live octopus, fermented stingray, blood sausage. I've hiked mountains at 6 AM with coworkers who are inexplicably energetic. I've noraebang'd (karaoke'd) until 3 AM more times than I should admit.

I've learned that Korean kindness is quiet and fierce. When I was sick last month, my neighbor — an elderly woman I'd only ever bowed to in the hallway — left homemade soup at my door. No note. Just soup. I cried into that soup and it was delicious.

This year taught me that home isn't a place. It's a feeling you carry and sometimes find in unexpected corners of the world. Seoul became home not when I learned the subway map, but when I started missing it during my trip back for the holidays.

I'm staying for another year. I hope that doesn't surprise anyone.

Thank you for reading my dispatches. Thank you for being my home, even from far away. I'll keep writing.

With all my love, from my home across the ocean,
Alex

P.S. I finally learned to make kimchi. It's not as good as the convenience store version, but it's mine.`,
    photos: ["sunrise-view.jpg", "friends-gathering.jpg"],
  },
];

async function main() {
  // Clear existing data
  await prisma.photo.deleteMany();
  await prisma.dispatch.deleteMany();
  await prisma.bookProject.deleteMany();
  await prisma.order.deleteMany();

  console.log("Cleared existing data");

  // Ensure upload directory exists
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  for (const d of dispatches) {
    // Copy seed images to uploads
    const photoRecords: { fileName: string; filePath: string }[] = [];
    for (const photoName of d.photos) {
      const seedPath = path.join(
        process.cwd(),
        "public",
        "seed-images",
        photoName
      );
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${photoName}`;
      const destPath = path.join(uploadsDir, uniqueName);

      if (fs.existsSync(seedPath)) {
        fs.copyFileSync(seedPath, destPath);
        photoRecords.push({
          fileName: photoName,
          filePath: `/uploads/${uniqueName}`,
        });
      }
    }

    await prisma.dispatch.create({
      data: {
        title: d.title,
        body: d.body,
        location: d.location,
        createdAt: d.createdAt,
        photos: {
          create: photoRecords,
        },
      },
    });

    console.log(`  Seeded: "${d.title}"`);
  }

  console.log(`\nSeeded ${dispatches.length} dispatches with photos.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
