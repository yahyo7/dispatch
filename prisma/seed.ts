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
  {
    title: "The Bakery Lady Knows My Order",
    location: "Itaewon, Seoul",
    createdAt: new Date("2024-03-12"),
    body: `There's a tiny bakery two blocks from my apartment. The owner is a woman in her sixties who runs it alone. I stopped in for coffee on my third day in Seoul and accidentally ordered a sweet bean bun (I thought it was chocolate).\n\nI went back the next morning. Then the morning after. Today she handed me my coffee and bun before I'd even pointed at anything. She said something in Korean I didn't understand, but the way she smiled told me it was the good kind of recognition.\n\nThis is how a city becomes home — one small kindness at a time.`,
    photos: ["korean-street.jpg"],
  },
  {
    title: "First Korean Lesson",
    location: "Hongdae, Seoul",
    createdAt: new Date("2024-03-28"),
    body: `Started Korean classes tonight at a tiny language school above a chicken restaurant. Six of us: two German exchange students, a French chef, an Australian engineer, a Vietnamese nurse, and me.\n\nWe spent an hour learning to introduce ourselves. "안녕하세요, 저는 알렉스입니다." Hello, I am Alex. I have said this sentence maybe forty times tonight and I still mess up the bow.\n\nThe teacher is patient in a way that makes me feel like a child being taught to tie shoes. I love it.`,
    photos: ["hongdae-cafe.jpg"],
  },
  {
    title: "Lost in Myeongdong",
    location: "Myeongdong, Seoul",
    createdAt: new Date("2024-04-02"),
    body: `Took a wrong turn out of the subway and ended up wandering Myeongdong for three hours. Turns out getting lost in Seoul is the best way to find things.\n\nI ate tteokbokki from a street cart, watched a busker cover Beatles songs in Korean, and accidentally walked into a skincare store where a very enthusiastic clerk gave me eight free samples. I now own a sheet mask shaped like a panda.\n\nThe city rewards aimlessness.`,
    photos: ["korean-street.jpg"],
  },
  {
    title: "A Letter for Grandma",
    location: "Mapo-gu, Seoul",
    createdAt: new Date("2024-04-15"),
    body: `Grandma, this one is for you. I know you'll never figure out the internet, so mom is going to read this aloud to you on the phone.\n\nI'm safe. I'm eating well — too well. The food here is wonderful, and people are kind in a quiet way you would understand. There's an older woman at my building who reminds me of you. She doesn't speak any English and I don't speak much Korean, but she always pats my arm when we meet in the elevator.\n\nI'll bring you a scarf when I come home. The good kind, with the silk lining.`,
    photos: ["bukchon-hanok.jpg"],
  },
  {
    title: "Rainy Day in Bukchon",
    location: "Bukchon, Seoul",
    createdAt: new Date("2024-04-30"),
    body: `Rain in Bukchon is something else. The hanok rooftops glisten, the alleys empty out, and you can hear water hitting tile from every direction.\n\nI ducked into a teahouse to wait it out. The owner served me a clay pot of barley tea and refused payment because, in her words, "the rain brought you here, not money."\n\nI stayed for two hours.`,
    photos: ["bukchon-hanok.jpg"],
  },
  {
    title: "The Han River at Night",
    location: "Yeouido, Seoul",
    createdAt: new Date("2024-05-08"),
    body: `Bought a six-pack of Cass and rode my bike to the Han River park after sunset. Half of Seoul does this on Thursday nights. Picnic mats everywhere. Fried chicken delivery scooters weaving between the blankets.\n\nThe bridges light up in slow color cycles. Across the water, the skyline blinks like it's breathing. I sat next to a Korean couple who shared their watermelon with me without saying a word.\n\nI think this is my favorite thing in the city.`,
    photos: ["han-river.jpg"],
  },
  {
    title: "The Word for Spicy",
    location: "Sinchon, Seoul",
    createdAt: new Date("2024-05-22"),
    body: `매워요. Maeweoyo. It means "spicy." It is the most useful word I have learned.\n\nI used it tonight at a dakgalbi place where the chef kept ladling more gochujang into the pan. I waved my hands and said "매워요, 매워요!" and he laughed and brought me a glass of milk. The whole table cheered.\n\nLanguage progress is measured in survival.`,
    photos: ["korean-food.jpg"],
  },
  {
    title: "A Wedding I Wasn't Invited To",
    location: "Gangnam, Seoul",
    createdAt: new Date("2024-06-04"),
    body: `Walked past a wedding hall in Gangnam today. A bride was outside in her dress having photos taken, surrounded by family. She caught my eye and waved. I waved back like an idiot.\n\nKorean weddings happen on assembly lines — one couple every hour, in massive halls. It sounds unromantic until you see one. Everyone is dressed beautifully. Grandparents weep. Kids run between the chairs.\n\nLove looks the same everywhere.`,
    photos: ["friends-gathering.jpg"],
  },
  {
    title: "Climbing Bukhansan",
    location: "Bukhansan National Park",
    createdAt: new Date("2024-06-19"),
    body: `Min-ji convinced me to hike Bukhansan, the mountain that sits inside the city. "It's not too hard," she said. She lied.\n\nFour hours of granite scrambling later, we were at the summit. Seoul stretched out below us in every direction — endless apartment blocks, the river, the haze. The Korean grandpas who passed me on the way up were already at the top, eating boiled eggs and laughing.\n\nMy legs are ruined. Worth it.`,
    photos: ["sunrise-view.jpg"],
  },
  {
    title: "Monsoon Season",
    location: "Itaewon, Seoul",
    createdAt: new Date("2024-07-10"),
    body: `Jangma — the monsoon — is here. It has rained for nine days straight. Not the polite drizzle of back home but actual sheets of water that turn streets into rivers.\n\nI bought rubber boots from Daiso for three dollars and now I am unstoppable. The convenience store ajusshi laughed when he saw them. He was wearing the same pair.\n\nThere is something humbling about a city that just accepts the weather and keeps moving.`,
    photos: ["seoul-arrival.jpg"],
  },
  {
    title: "Chuseok with Strangers",
    location: "Mapo-gu, Seoul",
    createdAt: new Date("2024-09-17"),
    body: `Chuseok is the Korean Thanksgiving. Most of my coworkers went home to their families and I had three days alone in an empty Seoul.\n\nMin-ji's mother wouldn't allow it. She drove two hours from Daejeon to pick me up and brought me back to a house full of relatives I'd never met. They fed me songpyeon (rice cakes shaped like little half-moons) and asked me a hundred questions through Min-ji's translation.\n\nI cried a little on the drive back. The good kind of crying.`,
    photos: ["korean-food.jpg"],
  },
  {
    title: "Autumn in Naksan Park",
    location: "Naksan, Seoul",
    createdAt: new Date("2024-10-22"),
    body: `Korean autumn might be the most beautiful season I've ever experienced. The whole city turns gold and red in the span of two weeks.\n\nI walked the old fortress wall at Naksan Park this evening. The trees were on fire. Couples were everywhere taking photos. An older man was painting the view in watercolors and let me look over his shoulder for a while.\n\nI took zero photos. Sometimes you have to just look.`,
    photos: ["bukchon-hanok.jpg"],
  },
  {
    title: "First Snow",
    location: "Itaewon, Seoul",
    createdAt: new Date("2024-11-19"),
    body: `Koreans have a tradition: if you are with someone you love when the first snow of the year falls, your relationship will last.\n\nIt fell tonight while I was walking home alone from the convenience store carrying ramyeon and a banana milk. The flakes were huge and slow. The whole street looked like a movie set.\n\nI stopped under a streetlight and watched it for ten minutes. I am in love with this city. I think that counts.`,
    photos: ["winter-seoul.jpg"],
  },
  {
    title: "Teaching 'Stop'",
    location: "Yongsan, Seoul",
    createdAt: new Date("2025-01-14"),
    body: `Today my third graders learned the word "stop." We played red light green light in the classroom. They screamed every time I said "green light" and froze every time I said "stop," except for one boy who froze with his arms in the air like a statue and refused to move until the bell rang.\n\nHe is my favorite student. Don't tell the others.`,
    photos: ["korean-street.jpg"],
  },
  {
    title: "The Jjimjilbang",
    location: "Yongsan, Seoul",
    createdAt: new Date("2025-01-30"),
    body: `Finally went to a jjimjilbang — a Korean bathhouse and sauna. I had been putting it off because of the whole "everyone is naked" thing. Turns out nobody cares. Truly nobody.\n\nYou wash, you soak, you sweat in a kiln-like room, you nap on a heated floor. I ate a hard-boiled egg and drank sikhye (sweet rice drink) at midnight in a cotton uniform that made me look like a hospital patient.\n\nI think I finally understand what relaxed feels like.`,
    photos: ["winter-seoul.jpg"],
  },
  {
    title: "An Email from Dad",
    location: "Itaewon, Seoul",
    createdAt: new Date("2025-02-08"),
    body: `Dad sent me an email today. Dad does not send emails. The subject line was "thinking of you" with no body. I called him immediately.\n\nWe talked for an hour about nothing — the dog, the new neighbor's truck, the price of eggs. At the end he said "I'm proud of you, kid" and then hung up before I could answer.\n\nI'm going to print that email and put it on my fridge.`,
    photos: ["sunrise-view.jpg"],
  },
  {
    title: "Lunar New Year",
    location: "Mapo-gu, Seoul",
    createdAt: new Date("2025-02-19"),
    body: `Seollal — Lunar New Year — and the city is empty again. Min-ji brought me to her grandmother's house this time. I learned to bow properly (sebae) and received a small envelope of money like a child, which made everyone laugh.\n\nGrandma fed me tteokguk, the rice cake soup you eat to gain a year of age. "Now you are 31," she announced. I was 30 when I walked in. I'll take it.`,
    photos: ["korean-food.jpg"],
  },
  {
    title: "Last Cherry Blossoms",
    location: "Yeouido, Seoul",
    createdAt: new Date("2025-04-05"),
    body: `Two springs in Seoul now. The blossoms are back at Yeouido and they hit different the second time around — less awe, more recognition. Like running into an old friend.\n\nI brought a book and sat under the same tree as last year. A petal landed on the page mid-sentence. I left it there.\n\nNext year I'll bring someone with me.`,
    photos: ["cherry-blossoms.jpg"],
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
