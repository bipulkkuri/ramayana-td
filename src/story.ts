import type { CodexEntry, KandaData } from './types.ts';

export const KANDAS: KandaData[] = [
  {
    id: 1,
    name: 'Bala Kanda',
    englishTitle: 'The Book of Childhood',
    virtue: 'Learning & Duty',
    theme: {
      bgDeep: '#1b2620',
      bgGarden: '#233329',
      gridLine: '#2e4436',
      pathFill: '#4d3e2b',
      pathBorder: '#e2b96f',
      pathPulse: '#fde68a',
      sanctuaryLabel: 'ASHRAM',
      badgeColor: '#f6c453',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Joyful Birth in Ayodhya',
        summary: 'Ayodhya celebrates the arrival of baby Rama and his brothers Bharata, Lakshmana, and Shatrughna!',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Welcome to Ayodhya! Let us practice kindness and teamwork together.',
          },
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Wherever you go, Brother Rama, I will stand right beside you!',
          },
        ],
        quiz: {
          question: 'Who are the four royal brothers born in Ayodhya?',
          options: [
            'Rama, Bharata, Lakshmana, and Shatrughna',
            'Rama, Hanuman, Sugriva, and Jatayu',
            'Rama, Lava, Kusha, and Vibhishana',
          ],
          correctIndex: 0,
          explanation: 'King Dasharatha had four loving sons: Rama, Bharata, Lakshmana, and Shatrughna!',
        },
        spawnMix: [
          { type: 'sprite', count: 7 },
          { type: 'deer', count: 2 },
        ],
      },
      {
        waveNumber: 2,
        title: "Guarding Vishwamitra's Ashram",
        summary: 'Sage Vishwamitra asks young Rama and Lakshmana to protect his peaceful forest school from noisy sprites.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Sage Vishwamitra taught us to stay calm and help others in need.',
          },
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Look out—those cheeky cloud sprites are trying to interrupt prayer time!',
          },
        ],
        quiz: {
          question: 'Which wise sage invited Rama and Lakshmana to guard his peaceful ashram?',
          options: ['Sage Vishwamitra', 'King Ravana', 'Sugriva'],
          correctIndex: 0,
          explanation: 'Sage Vishwamitra guided the young princes and taught them special skills!',
        },
        spawnMix: [
          { type: 'sprite', count: 8 },
          { type: 'rakshasa', count: 3 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Blessing at the Forest Stone',
        summary: 'On the road to Mithila, Rama gently helps free Ahalya with a warm lotus blessing.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Everyone deserves patience and a fresh start when they are sorry.',
          },
          {
            speaker: 'Jatayu',
            portrait: 'jatayu',
            text: 'Chirp! Look how bright the forest flowers bloom when kindness leads the way!',
          },
        ],
        quiz: {
          question: 'Which kingdom were Rama and Vishwamitra traveling toward?',
          options: ['Mithila', 'Lanka', 'Kishkindha'],
          correctIndex: 0,
          explanation: 'They walked to King Janaka’s cheerful kingdom of Mithila!',
        },
        spawnMix: [
          { type: 'sprite', count: 8 },
          { type: 'deer', count: 4 },
          { type: 'rakshasa', count: 3 },
        ],
      },
      {
        waveNumber: 4,
        title: "Lifting Shiva's Giant Bow",
        summary: 'In King Janaka’s courtyard, Little Rama lifts the mighty Pinaka bow with steady grace.',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Oh my! That giant bow is heavier than ten elephants—good luck, Rama!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'With a calm mind and gentle strength, let us give it our very best!',
          },
        ],
        quiz: {
          question: "Whose daughter was Princess Sita, raised in Mithila?",
          options: ['King Janaka', 'King Sugriva', 'Sage Valmiki'],
          correctIndex: 0,
          explanation: 'Kind King Janaka found baby Sita in a ploughed field and raised her with love!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 5 },
          { type: 'deer', count: 4 },
          { type: 'sprite', count: 6 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Mithila Wedding Celebration',
        summary: 'Flower petals rain over Mithila as Rama and Sita are wed with music and joy!',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Thank you for keeping our celebration peaceful and full of golden light!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Onward to Ayodhya—and our next adventure in Ayodhya Kanda!',
          },
        ],
        quiz: {
          question: 'What happens at the joyful end of Bala Kanda?',
          options: [
            'Rama and Sita get married in Mithila',
            'Hanuman leaps over the ocean',
            'Nala builds a bridge of stones',
          ],
          correctIndex: 0,
          explanation: 'Bala Kanda concludes with the joyful royal wedding in Mithila!',
        },
        spawnMix: [
          { type: 'sprite', count: 8 },
          { type: 'rakshasa', count: 5 },
          { type: 'giant', count: 1 },
        ],
      },
    ],
  },
  {
    id: 2,
    name: 'Ayodhya Kanda',
    englishTitle: 'The Book of Promises',
    virtue: 'Honesty & Devotion',
    theme: {
      bgDeep: '#281c29',
      bgGarden: '#362335',
      gridLine: '#4a3248',
      pathFill: '#5c3d2e',
      pathBorder: '#fbbf24',
      pathPulse: '#fed7aa',
      sanctuaryLabel: 'PALACE',
      badgeColor: '#fb923c',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Festival Lanterns in Ayodhya',
        summary: 'Ayodhya hangs golden lanterns to celebrate Prince Rama—keep cheeky sprites away from the banners!',
        dialogues: [
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'The whole city is decorated with marigolds and lamps for Brother Rama!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Let us make sure every neighbor feels safe and happy today.',
          },
        ],
        quiz: {
          question: 'Why was Ayodhya decorating its streets at the start of Ayodhya Kanda?',
          options: [
            'To celebrate Rama becoming crown prince',
            'To build a bridge across the sea',
            'To welcome Chibi Ravana',
          ],
          correctIndex: 0,
          explanation: 'Everyone was excited for kind Prince Rama’s coronation!',
        },
        spawnMix: [
          { type: 'sprite', count: 9 },
          { type: 'deer', count: 4 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Keeping a Sacred Promise',
        summary: 'To honor King Dasharatha’s word, Rama cheerfully agrees to spend 14 years exploring the forest.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Keeping a promise matters more than wearing a golden crown.',
          },
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Where you go, Rama, Lakshmana and I will gladly walk together!',
          },
        ],
        quiz: {
          question: 'For how many years did Rama agree to live in the forest to honor his father’s promise?',
          options: ['14 years', '2 days', '100 years'],
          correctIndex: 0,
          explanation: 'Rama promised to live in the forest for 14 years with calm courage.',
        },
        spawnMix: [
          { type: 'sprite', count: 8 },
          { type: 'rakshasa', count: 5 },
          { type: 'deer', count: 3 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Crossing the Ganga with Guha',
        summary: 'Friendly boatman Guha helps Rama, Sita, and Lakshmana row safely across the wide river.',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Look how the river sparkles! Good friends like Guha make every journey bright.',
          },
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Keep watch on the riverbanks so the boat crosses smoothly!',
          },
        ],
        quiz: {
          question: 'Who kindly helped Rama, Sita, and Lakshmana cross the river by boat?',
          options: ['Guha the boatman', 'Kumbhakarna', 'Maricha'],
          correctIndex: 0,
          explanation: 'Loyal friend Guha welcomed them warmly and ferried them across the Ganga!',
        },
        spawnMix: [
          { type: 'deer', count: 6 },
          { type: 'rakshasa', count: 5 },
          { type: 'sprite', count: 6 },
        ],
      },
      {
        waveNumber: 4,
        title: "Bharata & Rama's Sandals",
        summary: 'Loving brother Bharata asks Rama to return, then carries Rama’s sandals (Padukas) to rule fairly in his name.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Thank you for your love, Bharata. Take my sandals to remind everyone I am watching over Ayodhya.',
          },
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Such caring brothers! Love and respect keep families strong.',
          },
        ],
        quiz: {
          question: 'What did Bharata place on Ayodhya’s throne while Rama was in the forest?',
          options: ["Rama's sandals (Padukas)", 'A giant flute', 'A golden deer'],
          correctIndex: 0,
          explanation: 'Bharata placed Rama’s Padukas on the throne as a symbol of love and trust!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 6 },
          { type: 'deer', count: 5 },
          { type: 'giant', count: 1 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Path to Chitrakoot Hills',
        summary: 'Clear the mountain trail as Rama, Sita, and Lakshmana settle into peaceful Chitrakoot.',
        dialogues: [
          {
            speaker: 'Jatayu',
            portrait: 'jatayu',
            text: 'The forest birds are singing! Next stop: the deep green woods of Aranya Kanda!',
          },
        ],
        quiz: {
          question: 'What virtue shines brightest in Ayodhya Kanda?',
          options: [
            'Keeping promises and loving family',
            'Flying to the moon',
            'Forgetting your friends',
          ],
          correctIndex: 0,
          explanation: 'Rama, Sita, Lakshmana, and Bharata show deep honesty and family love!',
        },
        spawnMix: [
          { type: 'sprite', count: 8 },
          { type: 'rakshasa', count: 6 },
          { type: 'giant', count: 1 },
        ],
      },
    ],
  },
  {
    id: 3,
    name: 'Aranya Kanda',
    englishTitle: 'The Book of the Forest',
    virtue: 'Courage & Kindness',
    theme: {
      bgDeep: '#122923',
      bgGarden: '#193830',
      gridLine: '#234e43',
      pathFill: '#3b3326',
      pathBorder: '#34d399',
      pathPulse: '#a7f3d0',
      sanctuaryLabel: 'COTTAGE',
      badgeColor: '#34d399',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Friends of Dandaka Forest',
        summary: 'Wise forest sages welcome Rama and share stories of harmony with nature.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'The forest is full of gentle deer, singing birds, and wise teachers!',
          },
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'We will keep these peaceful woodland trails safe for everyone.',
          },
        ],
        quiz: {
          question: 'What does "Aranya" mean in Aranya Kanda?',
          options: ['Forest', 'Ocean', 'Palace'],
          correctIndex: 0,
          explanation: 'Aranya means "forest"—this chapter follows their woodland adventures!',
        },
        spawnMix: [
          { type: 'sprite', count: 10 },
          { type: 'rakshasa', count: 4 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Cozy Panchavati Cottage',
        summary: 'Lakshmana builds a cozy leaf-and-bamboo cottage near the Godavari River.',
        dialogues: [
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Ta-da! A sturdy leaf cottage by the river—cool in summer and cozy in rain!',
          },
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'It feels just like home, Lakshmana. Thank you for working so hard!',
          },
        ],
        quiz: {
          question: 'Who built the cozy forest cottage at Panchavati?',
          options: ['Lakshmana', 'Chibi Ravana', 'Sugriva'],
          correctIndex: 0,
          explanation: 'Skillful Lakshmana built the lovely leaf cottage beside the river!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 7 },
          { type: 'deer', count: 5 },
        ],
      },
      {
        waveNumber: 3,
        title: 'The Tricky Golden Illusion Deer',
        summary: 'Maricha disguises himself as a sparkling golden deer to lure the heroes away from the cottage!',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Oh, look at that shimmering golden deer! Careful, Rama—it might be a magic trick!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Stay safe inside the cottage with Lakshmana while I check on it!',
          },
        ],
        quiz: {
          question: 'Who disguised himself as the sparkly Golden Deer?',
          options: ['Maricha (an illusion sprite)', 'Hanuman', 'Jatayu'],
          correctIndex: 0,
          explanation: 'Maricha used magic disguise to look like a golden deer!',
        },
        spawnMix: [
          { type: 'deer', count: 9 },
          { type: 'sprite', count: 7 },
        ],
      },
      {
        waveNumber: 4,
        title: "Noble Jatayu's Sky Defense",
        summary: 'When Chibi Ravana swoops down in his flying chariot, brave elder bird Jatayu rises to protect Sita!',
        dialogues: [
          {
            speaker: 'Chibi Ravana',
            portrait: 'ravana',
            text: 'Mwahaha! My flying chariot is the fastest in the sky—hey, watch the feathers!',
          },
          {
            speaker: 'Jatayu',
            portrait: 'jatayu',
            text: 'Even at my age, I will always stand up for what is right! Hold on, Sita!',
          },
        ],
        quiz: {
          question: 'Which brave bird tried to protect Sita when Ravana carried her away?',
          options: ['Jatayu', 'Nala', 'Bharata'],
          correctIndex: 0,
          explanation: 'Noble Jatayu bravely flew up to defend Sita and later told Rama which way they went!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 7 },
          { type: 'deer', count: 5 },
          { type: 'giant', count: 1 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Following the Lotus Clues',
        summary: 'Jatayu points south toward Kishkindha while Sita’s dropped flower ornaments guide the heroes.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Thank you, dear friend Jatayu. We will follow your clue south and find Sita!',
          },
        ],
        quiz: {
          question: 'How did Rama and Lakshmana know which direction Sita was taken?',
          options: [
            'Brave Jatayu told them and Sita dropped clues',
            'They checked a weather app',
            'They stayed in Ayodhya',
          ],
          correctIndex: 0,
          explanation: 'Jatayu shared the direction and the Vanaras later found Sita’s dropped ornaments!',
        },
        spawnMix: [
          { type: 'sprite', count: 8 },
          { type: 'rakshasa', count: 7 },
          { type: 'giant', count: 1 },
        ],
      },
    ],
  },
  {
    id: 4,
    name: 'Kishkindha Kanda',
    englishTitle: 'The Monkey Kingdom',
    virtue: 'Friendship & Teamwork',
    theme: {
      bgDeep: '#1d2b1d',
      bgGarden: '#293d29',
      gridLine: '#385438',
      pathFill: '#4f402d',
      pathBorder: '#a3e635',
      pathPulse: '#fef08a',
      sanctuaryLabel: 'GROVE',
      badgeColor: '#a3e635',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Meeting Kind Hanuman',
        summary: 'At Rishyamukha Hill, cheerful Hanuman meets Rama and Lakshmana and becomes their lifelong friend!',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Namaste, friends! Welcome to Kishkindha! Let me carry your packs and help!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'What a warm, polite voice! With you beside us, Hanuman, we feel twice as strong!',
          },
        ],
        quiz: {
          question: 'Who became Rama’s loyal Vanara friend and helper in Kishkindha Kanda?',
          options: ['Hanuman', 'Maricha', 'Guha'],
          correctIndex: 0,
          explanation: 'Hanuman greeted Rama with kindness and became his greatest friend and helper!',
        },
        spawnMix: [
          { type: 'sprite', count: 10 },
          { type: 'deer', count: 6 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Friendship Pact with Sugriva',
        summary: 'Rama and Vanara King Sugriva promise to help each other like true friends.',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Sugriva kept Sita’s sparkly scarf safe! Together our kingdoms can do anything!',
          },
        ],
        quiz: {
          question: 'Who was the Vanara leader who formed a friendship pact with Rama?',
          options: ['Sugriva', 'Ravana', 'Janaka'],
          correctIndex: 0,
          explanation: 'Sugriva promised his entire Vanara search team to help find Sita!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 7 },
          { type: 'deer', count: 6 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Restoring Peace in Kishkindha',
        summary: 'Fairness returns to Kishkindha as Sugriva becomes king and unites the Vanara clans.',
        dialogues: [
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Now the whole Vanara kingdom is united and ready to help!',
          },
        ],
        quiz: {
          question: 'What kind of creatures are the Vanaras of Kishkindha?',
          options: ['Forest-dwelling monkey heroes', 'Deep-sea whales', 'Snow dragons'],
          correctIndex: 0,
          explanation: 'The Vanaras are clever, brave forest monkey-people led by Sugriva and Hanuman!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 8 },
          { type: 'sprite', count: 8 },
          { type: 'giant', count: 1 },
        ],
      },
      {
        waveNumber: 4,
        title: 'Four Search Teams Set Out',
        summary: 'After the monsoon rains, Vanara scouts search North, East, West, and South for clues.',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Rama gave me his special ring so Sita will know I came from him!',
          },
        ],
        quiz: {
          question: 'What did Rama give Hanuman to show Sita so she would trust him?',
          options: ['His royal signet ring', 'A wooden boat', 'A crown of leaves'],
          correctIndex: 0,
          explanation: 'Rama gave Hanuman his ring engraved with his name!',
        },
        spawnMix: [
          { type: 'deer', count: 8 },
          { type: 'rakshasa', count: 8 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Reaching the Southern Ocean',
        summary: 'Wise Jambavan reminds Hanuman of his childhood superpower—soaring across the sky!',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Whoa—I forgot I can leap like the wind! Next stop: across the sea in Sundara Kanda!',
          },
        ],
        quiz: {
          question: 'Who reminded Hanuman of his forgotten power to leap across the ocean?',
          options: ['Wise bear Jambavan', 'Chibi Ravana', 'Maricha'],
          correctIndex: 0,
          explanation: 'Gentle elder bear Jambavan encouraged Hanuman to believe in himself!',
        },
        spawnMix: [
          { type: 'sprite', count: 9 },
          { type: 'rakshasa', count: 7 },
          { type: 'giant', count: 2 },
        ],
      },
    ],
  },
  {
    id: 5,
    name: 'Sundara Kanda',
    englishTitle: 'The Beautiful Book',
    virtue: 'Hope & Cleverness',
    theme: {
      bgDeep: '#16203a',
      bgGarden: '#1e2c4f',
      gridLine: '#2d3f70',
      pathFill: '#243c5a',
      pathBorder: '#38bdf8',
      pathPulse: '#bae6fd',
      sanctuaryLabel: 'GARDEN',
      badgeColor: '#38bdf8',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Giant Leap & Surasa’s Riddle',
        summary: 'Hanuman soars over the blue sea and outsmarts sea-guardian Surasa by shrinking tiny!',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'She grew huge to block the sky, so I shrank as tiny as a bumblebee and zipped past—boop!',
          },
        ],
        quiz: {
          question: 'How did clever Hanuman pass Surasa’s size-growing test over the ocean?',
          options: [
            'He shrank tiny and flew right out again',
            'He swam in circles for a year',
            'He turned back to Kishkindha',
          ],
          correctIndex: 0,
          explanation: 'Hanuman used quick thinking—shrinking tiny when Surasa grew giant!',
        },
        spawnMix: [
          { type: 'deer', count: 8 },
          { type: 'sprite', count: 10 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Sneaking into Glowing Lanka',
        summary: 'Smaller than a firefly, Hanuman tiptoes past Lanka’s golden walls under the starry night.',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Tip-toe, tip-toe! Where could Princess Sita be in this big golden city?',
          },
        ],
        quiz: {
          question: 'Why is Sundara Kanda called "The Beautiful Book"?',
          options: [
            'Because Hanuman brings hope and comfort to Sita',
            'Because Ravana wins a baking contest',
            'Because it snows in Lanka',
          ],
          correctIndex: 0,
          explanation: 'Sundara Kanda celebrates Hanuman’s courage, devotion, and message of hope!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 8 },
          { type: 'deer', count: 7 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Finding Sita in Ashok Vatika',
        summary: 'Hanuman spots Sita under a shady Ashoka tree and gently hands her Rama’s ring.',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Rama’s ring! Oh, kind Hanuman, hearing news of Rama fills my heart with hope!',
          },
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Do not worry, Mother Sita—Rama and all our friends are coming very soon!',
          },
        ],
        quiz: {
          question: 'In which peaceful garden did Hanuman find Princess Sita?',
          options: ['Ashok Vatika', 'Ayodhya Square', 'Chitrakoot Cave'],
          correctIndex: 0,
          explanation: 'Sita was waiting patiently beneath the Ashoka trees in Ashok Vatika!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 9 },
          { type: 'sprite', count: 9 },
          { type: 'giant', count: 1 },
        ],
      },
      {
        waveNumber: 4,
        title: 'Playful Garden Escape',
        summary: 'Hanuman bounces through the mango groves, reminding Ravana to kindly let Sita go home.',
        dialogues: [
          {
            speaker: 'Chibi Ravana',
            portrait: 'ravana',
            text: 'Hey! Who is that bouncy little monkey eating all the mangoes?!',
          },
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Listen to wise advice, Ravana—send Sita home safely and make peace!',
          },
        ],
        quiz: {
          question: 'What did Hanuman tell King Ravana when they met in Lanka?',
          options: [
            'To be wise, respect Sita, and return her safely',
            'To give him all the golden crowns',
            'To build a treehouse',
          ],
          correctIndex: 0,
          explanation: 'Hanuman bravely spoke the truth and urged Ravana to choose kindness and peace.',
        },
        spawnMix: [
          { type: 'rakshasa', count: 9 },
          { type: 'deer', count: 8 },
          { type: 'giant', count: 2 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Returning with Hope',
        summary: 'Hanuman leaps back across the ocean carrying Sita’s hairpin token to cheer up Rama!',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Hooray, Hanuman! You brought hope to everyone—now let us cross the sea together!',
          },
        ],
        quiz: {
          question: 'What token did Sita send back to Rama with Hanuman?',
          options: ['Her shining hairpin (Chudamani)', 'A golden bow', 'A stone brick'],
          correctIndex: 0,
          explanation: 'Sita sent her Chudamani jewel as a token of hope back to Rama!',
        },
        spawnMix: [
          { type: 'sprite', count: 10 },
          { type: 'rakshasa', count: 8 },
          { type: 'giant', count: 2 },
        ],
      },
    ],
  },
  {
    id: 6,
    name: 'Yuddha Kanda',
    englishTitle: 'Bridge & Homecoming',
    virtue: 'Teamwork & Justice',
    theme: {
      bgDeep: '#231b38',
      bgGarden: '#2d2247',
      gridLine: '#3f3163',
      pathFill: '#475569',
      pathBorder: '#f472b6',
      pathPulse: '#fbcfe8',
      sanctuaryLabel: 'SETU',
      badgeColor: '#f472b6',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Building the Ram Setu Bridge',
        summary: 'Engineers Nala and Neela lead the Vanaras—even tiny squirrels help carry pebbles to build a floating bridge!',
        dialogues: [
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Big boulders and tiny squirrel pebbles alike—every bit of teamwork builds our bridge!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'No helper is ever too small when we work together with love.',
          },
        ],
        quiz: {
          question: 'Who helped build the floating stone bridge (Ram Setu) across the sea?',
          options: [
            'Nala, Neela, the Vanaras, and even a little squirrel',
            'Only Chibi Ravana',
            'King Janaka alone',
          ],
          correctIndex: 0,
          explanation: 'Nala and Neela engineered the bridge while every friend—even a tiny squirrel—pitched in!',
        },
        spawnMix: [
          { type: 'sprite', count: 10 },
          { type: 'rakshasa', count: 8 },
          { type: 'deer', count: 6 },
        ],
      },
      {
        waveNumber: 2,
        title: 'Kind Vibhishana Joins the Team',
        summary: 'Ravana’s gentle younger brother Vibhishana chooses truth and is warmly welcomed by Rama.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Welcome, Vibhishana! Anyone who stands for kindness and truth is always our friend.',
          },
        ],
        quiz: {
          question: 'Who was Ravana’s kind younger brother who joined Rama’s side for truth?',
          options: ['Vibhishana', 'Kumbhakarna', 'Maricha'],
          correctIndex: 0,
          explanation: 'Wise Vibhishana stood up for what was right and became a trusted friend of Rama!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 10 },
          { type: 'deer', count: 8 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Sleepy Giant Kumbhakarna',
        summary: 'Ravana wakes his giant sleepy brother Kumbhakarna—who mostly wants a nap and a snack!',
        dialogues: [
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Whoa, look at that giant yawning! Use wind gusts and lotus shields to slow him down!',
          },
        ],
        quiz: {
          question: 'What was Ravana’s giant brother Kumbhakarna famous for doing for months at a time?',
          options: ['Sleeping soundly', 'Writing poetry', 'Sailing boats'],
          correctIndex: 0,
          explanation: 'Kumbhakarna loved sleeping for six months straight!',
        },
        spawnMix: [
          { type: 'giant', count: 3 },
          { type: 'rakshasa', count: 8 },
        ],
      },
      {
        waveNumber: 4,
        title: "Chibi Ravana's Grand Finale",
        summary: 'Rama faces 10-headed Chibi Ravana—bonk his illusions with golden light so Sita can reunite with Rama!',
        dialogues: [
          {
            speaker: 'Chibi Ravana',
            portrait: 'ravana',
            text: 'Ten crowns, ten mustaches! Wait—stop agreeing with Rama, left head #4!',
          },
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Pride fades away when truth and kindness shine bright!',
          },
        ],
        quiz: {
          question: 'Why did Ravana have ten heads in the Ramayana stories?',
          options: [
            'To symbolize his immense learning—though pride got in his way',
            'Because he wore ten hats in winter',
            'Because he was ten monkeys in a coat',
          ],
          correctIndex: 0,
          explanation: 'Ravana was very learned, reminding us that wisdom needs humility and kindness!',
        },
        spawnMix: [
          { type: 'ravana', count: 1 },
          { type: 'rakshasa', count: 8 },
          { type: 'deer', count: 6 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Diwali Homecoming in Ayodhya',
        summary: 'Rama, Sita, Lakshmana, and Hanuman fly home to Ayodhya as families light rows of warm clay lamps (diyas)!',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Look at all the twinkling Diwali lamps welcoming us home to Ayodhya!',
          },
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Yay! Good triumphing over mischief calls for sweets and celebration!',
          },
        ],
        quiz: {
          question: 'Which festival of lights celebrates Rama, Sita, and Lakshmana returning home to Ayodhya?',
          options: ['Diwali', 'Makar Sankranti', 'Onam'],
          correctIndex: 0,
          explanation: 'People lit rows of clay lamps (Deepavali / Diwali) to light their path home!',
        },
        spawnMix: [
          { type: 'sprite', count: 10 },
          { type: 'deer', count: 7 },
          { type: 'giant', count: 1 },
        ],
      },
    ],
  },
  {
    id: 7,
    name: 'Uttara Kanda',
    englishTitle: 'Stories & Harmony',
    virtue: 'Wisdom & Storytelling',
    theme: {
      bgDeep: '#242038',
      bgGarden: '#2f294a',
      gridLine: '#423966',
      pathFill: '#544132',
      pathBorder: '#f6c453',
      pathPulse: '#fef08a',
      sanctuaryLabel: 'AYODHYA',
      badgeColor: '#f6c453',
    },
    waves: [
      {
        waveNumber: 1,
        title: 'Peaceful Rama Rajya Gardens',
        summary: 'Under Rama’s kind leadership, Ayodhya blooms with libraries, gardens, and happy neighbors.',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'A true leader listens carefully and makes sure every citizen is cared for.',
          },
        ],
        quiz: {
          question: 'What does "Rama Rajya" describe in the story?',
          options: [
            'A peaceful, fair kingdom where everyone is cared for',
            'A desert island',
            'A noisy thunderstorm',
          ],
          correctIndex: 0,
          explanation: 'Rama Rajya stands for fairness, harmony, and caring for all people!',
        },
        spawnMix: [
          { type: 'sprite', count: 11 },
          { type: 'deer', count: 7 },
        ],
      },
      {
        waveNumber: 2,
        title: "Lava & Kusha at Valmiki's Ashram",
        summary: 'Sita’s cheerful twin sons Lava and Kusha grow up learning music, kindness, and courage at Sage Valmiki’s forest school.',
        dialogues: [
          {
            speaker: 'Princess Sita',
            portrait: 'sita',
            text: 'Listen closely to Sage Valmiki’s stories, Lava and Kusha—music carries wisdom far and wide!',
          },
        ],
        quiz: {
          question: 'Which wise sage taught Lava and Kusha and wrote the Ramayana?',
          options: ['Sage Valmiki', 'Guha', 'Surasa'],
          correctIndex: 0,
          explanation: 'Poet-sage Valmiki composed the Ramayana and taught the twins to sing it!',
        },
        spawnMix: [
          { type: 'rakshasa', count: 9 },
          { type: 'deer', count: 8 },
        ],
      },
      {
        waveNumber: 3,
        title: 'Singing the Ramayana',
        summary: 'Lava and Kusha practice their golden veena harmonies while woodland animals gather to listen.',
        dialogues: [
          {
            speaker: 'Jatayu',
            portrait: 'jatayu',
            text: 'Even the forest birds hum along to the twins’ sweet Ramayana song!',
          },
        ],
        quiz: {
          question: 'What are the names of Rama and Sita’s musical twin sons?',
          options: ['Lava and Kusha', 'Nala and Neela', 'Rama and Lakshmana'],
          correctIndex: 0,
          explanation: 'Brave, musical twins Lava and Kusha learned the entire Ramayana by heart!',
        },
        spawnMix: [
          { type: 'sprite', count: 10 },
          { type: 'rakshasa', count: 9 },
          { type: 'giant', count: 1 },
        ],
      },
      {
        waveNumber: 4,
        title: 'The Playful Royal Horse',
        summary: 'Curiosity sparks a gentle test when the royal horse wanders near Valmiki’s ashram and meets the twins!',
        dialogues: [
          {
            speaker: 'Lakshmana',
            portrait: 'lakshmana',
            text: 'Haha, these two brave kids remind me so much of Brother Rama when we were young!',
          },
        ],
        quiz: {
          question: 'How did the people of Ayodhya recognize Lava and Kusha’s special gift?',
          options: [
            'Through their gentle courage and heartfelt singing',
            'By their purple flying chariot',
            'By a golden deer map',
          ],
          correctIndex: 0,
          explanation: 'Their courage and sweet song touched everyone’s hearts in Ayodhya!',
        },
        spawnMix: [
          { type: 'deer', count: 10 },
          { type: 'rakshasa', count: 9 },
          { type: 'giant', count: 2 },
        ],
      },
      {
        waveNumber: 5,
        title: 'Grand Ramayana Recital',
        summary: 'All friends reunite in Ayodhya to celebrate the timeless story of truth, friendship, and dharma!',
        dialogues: [
          {
            speaker: 'Little Rama',
            portrait: 'rama',
            text: 'Thank you for journeying through all 7 Kandas with us—remember to lead with kindness every day!',
          },
          {
            speaker: 'Little Hanuman',
            portrait: 'hanuman',
            text: 'Bravo, Dharma Defender! You completed the entire Ramayana storybook adventure!',
          },
        ],
        quiz: {
          question: 'How many Kandas (books) make up the traditional Ramayana?',
          options: ['7 Kandas', '3 Kandas', '12 Kandas'],
          correctIndex: 0,
          explanation: 'Bala, Ayodhya, Aranya, Kishkindha, Sundara, Yuddha, and Uttara—7 wonderful Kandas!',
        },
        spawnMix: [
          { type: 'ravana', count: 1 },
          { type: 'giant', count: 2 },
          { type: 'rakshasa', count: 8 },
          { type: 'sprite', count: 10 },
        ],
      },
    ],
  },
];

export const CODEX_ENTRIES: CodexEntry[] = [
  {
    id: 'rama',
    name: 'Little Rama',
    role: 'Prince of Ayodhya & Sunbeam Archer',
    virtue: 'Calm Truthfulness',
    portrait: 'rama',
    unlockKanda: 1,
    kidBio: 'Rama always keeps his promises, stays calm under pressure, and treats everyone—big or small—with respect.',
  },
  {
    id: 'sita',
    name: 'Princess Sita',
    role: 'Daughter of King Janaka',
    virtue: 'Kindness & Inner Strength',
    portrait: 'sita',
    unlockKanda: 1,
    kidBio: 'Born in Mithila and raised with care, Sita never loses hope and brings warmth wherever she goes.',
  },
  {
    id: 'lakshmana',
    name: 'Lakshmana',
    role: 'Devoted Brother & Shield Guardian',
    virtue: 'Loyalty & Craftsmanship',
    portrait: 'lakshmana',
    unlockKanda: 1,
    kidBio: 'Lakshmana builds cozy forest cottages and cheerfully protects his family through every adventure.',
  },
  {
    id: 'jatayu',
    name: 'Jatayu',
    role: 'Noble Sky Guardian',
    virtue: 'Brave Protection',
    portrait: 'jatayu',
    unlockKanda: 3,
    kidBio: 'A wise elder eagle who proves you are never too old to stand up bravely for a friend in trouble.',
  },
  {
    id: 'hanuman',
    name: 'Little Hanuman',
    role: 'Son of the Wind & Loyal Helper',
    virtue: 'Selfless Courage',
    portrait: 'hanuman',
    unlockKanda: 4,
    kidBio: 'Playful, humble, and mighty—Hanuman can shrink as tiny as a bee or leap across whole oceans to help friends!',
  },
  {
    id: 'ravana',
    name: 'Chibi Ravana',
    role: 'Ten-Headed King of Lanka',
    virtue: 'Lesson: Humility Over Pride',
    portrait: 'ravana',
    unlockKanda: 6,
    kidBio: 'Very clever and musical, yet his story teaches kids that being smart works best when paired with kindness and humility.',
  },
];
