// Hoy is a fictional brand. Everything the pages say about a phone comes from here.
const C = { red: '#d8232a', yellow: '#ffcb1f', blue: '#0f4aa1', white: '#fbfaf6', ink: '#15140f' };

const LINES = {
  k: {
    letter: 'K', route: 'k-everyday', kind: 'Everyday', name: 'Hoy K',
    means: 'I wish to communicate with you',
    line: 'The everyday phone. Two days on a charge, and you can change the battery yourself',
    price: 499, sizes: [['128 GB', 0], ['256 GB', 60]],
    dims: [72, 152, 8.6], screen: '6.1 in', weight: 181, battery: 4700, lasts: '2 days',
    cams: '50 MP wide, 12 MP ultrawide', water: '1 m for 30 min',
    facts: [
      ['4 screws', 'Hold the back on. The screwdriver is in the box'],
      ['7 years', 'Of system and security updates from the day it goes on sale'],
      ['$29', 'For a new battery, posted to you with fresh seals'],
    ],
  },
  f: {
    letter: 'F', route: 'f-folding', kind: 'Folding', name: 'Hoy F',
    means: 'I am disabled; communicate with me',
    line: 'The one that folds. A square in your pocket, a full-size phone in your hand',
    price: 899, sizes: [['256 GB', 0], ['512 GB', 80]],
    dims: [74, 168, 7.2], screen: '6.8 in, folds', weight: 189, battery: 4200, lasts: '1 day',
    cams: '50 MP wide, 12 MP ultrawide', water: '1 m for 30 min',
    facts: [
      ['400,000', 'Folds before the hinge is due a service. That is 100 a day for ten years'],
      ['84 mm', 'Tall when shut, a little shorter than a bank card is long'],
      ['Any angle', 'The hinge holds from 40 to 150 degrees, so the phone is its own stand'],
    ],
  },
  p: {
    letter: 'P', route: 'p-photo', kind: 'Photo', name: 'Hoy P',
    means: 'All persons should report on board as the vessel is about to proceed to sea',
    line: 'The camera phone. Three lenses, from the whole harbor to one face on a ferry',
    price: 999, sizes: [['256 GB', 0], ['512 GB', 100]],
    dims: [76, 160, 9.1], screen: '6.5 in', weight: 214, battery: 5000, lasts: '1½ days',
    cams: '13, 26 and 120 mm, 50 MP each', water: '1 m for 30 min',
    facts: [
      ['3 lenses', '13, 26 and 120 mm. At 240 mm the phone uses the middle of the longest one'],
      ['1 inch', 'Sensor type behind the 26 mm lens, the one you will use most'],
      ['2 stages', 'On the shutter button. Half a press focuses, a full press takes the picture'],
    ],
  },
  g: {
    letter: 'G', route: 'g-games', kind: 'Games', name: 'Hoy G',
    means: 'I require a pilot',
    line: 'The games phone. A 165 Hz screen, two shoulder buttons and a fan you can hear working',
    price: 749, sizes: [['256 GB', 0], ['512 GB', 80]],
    dims: [78, 170, 10.2], screen: '6.8 in, 165 Hz', weight: 238, battery: 6000, lasts: '7 hours of games',
    cams: '50 MP wide', water: 'Splashes only',
    facts: [
      ['165 Hz', 'A new picture every 6 milliseconds, against 17 on a 60 Hz phone'],
      ['41 °C', 'Where the back settles after an hour of play with the fan on'],
      ['2 buttons', 'On the shoulder, with real travel, so your thumbs stay off the picture'],
    ],
  },
  u: {
    letter: 'U', route: 'u-outdoors', kind: 'Outdoors', name: 'Hoy U',
    means: 'You are running into danger',
    line: 'The outdoor phone. Drop it on concrete, lose it off a quay, then use it as a flashlight',
    price: 649, sizes: [['128 GB', 0], ['256 GB', 50]],
    dims: [80, 164, 13.8], screen: '6.3 in', weight: 286, battery: 6500, lasts: '3 days',
    cams: '50 MP wide, 8 MP night', water: '6 m for 60 min',
    facts: [
      ['2 m', 'Onto concrete, on every edge and corner'],
      ['6 m', 'Under water for an hour, salt or fresh'],
      ['−30 °C', 'Still charges, still takes a gloved thumb'],
    ],
  },
  n: {
    letter: 'N', route: 'n-quiet', kind: 'Quiet', name: 'Hoy N',
    means: 'No',
    line: 'The small, quiet phone. Eight apps, no feeds, and six days between charges',
    price: 299, sizes: [['64 GB', 0]],
    dims: [60, 124, 9.4], screen: '4.7 in', weight: 122, battery: 3000, lasts: '6 days',
    cams: '12 MP wide', water: '1 m for 30 min',
    facts: [
      ['8 apps', 'Calls, messages, maps, camera, music, notes, clock and wallet'],
      ['0 feeds', 'There is no app store and no browser, on purpose'],
      ['122 g', 'About the weight of a deck and a half of cards'],
    ],
  },
};
const ORDER = ['k', 'f', 'p', 'g', 'u', 'n'];
const FINISH = { flag: 'Signal flag', red: 'Hull red', black: 'Tar black' };
const money = n => '$' + n.toLocaleString('en-US');
