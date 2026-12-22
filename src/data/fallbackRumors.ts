import type { CaseTwist, RumorCase, SeasonTheme } from '../types/rumorRun';

/**
 * 10 hand-written mystery rumor cases covering every theme, motive,
 * clue spot hint, and archetype quote so the game works instantaneously offline.
 */
export const FALLBACK_CASES: RumorCase[] = [
  {
    id: 'src-lanyard-fine',
    title: '₹200 Lanyard Fine!',
    theme: 'Orientation',
    rumorText: 'Library fine of ₹200 without a green lanyard!',
    truth: 'FALSE',
    truthSummary: 'Temporary ID slips work all week. Zero fines charged!',
    motive: 'Prank to scare freshers before first period.',
    twist: 'none',
    sourceCount: 1,
    mutations: [
      'No lanyard = no library!',
      '₹200 fine at gate too!!',
      'Suspended without green strap!',
    ],
    clueSpots: {
      notice_board: 'Orientation Sheet: Temporary slips valid till Monday. No fines!',
      cctv: 'CCTV 9:12 AM: First red phone ping lit right near Canteen.',
      canteen: 'Uncle says a student giggled while typing a fake fine message.',
      library: 'Librarian confirms nobody paid a ₹200 fine all morning.',
    },
    archetypeQuotes: {
      gossip: 'OMG someone literally swore security fined 3 freshers!',
      liar: 'I heard a totally random guy near the stairs started it.',
      topper: 'I double-checked. The exact student who texted me is right here.',
      sleeper: 'huh? fine? I was half asleep near the window.',
      panic_kid: 'I am borrowing money for my lanyard right now!!',
      skeptic: 'Wait—check the CCTV corner, the timestamps look fake.',
    },
  },
  {
    id: 'src-exam-postponed',
    title: 'DBMS Exam Postponed!',
    theme: 'Internals',
    rumorText: 'DBMS internal tomorrow shifted to next Friday!',
    truth: 'FALSE',
    truthSummary: 'Only Mech batch moved. CSE exam is still tomorrow 9:30 AM.',
    motive: 'Wanted everyone to stop studying out of jealousy.',
    twist: 'none',
    sourceCount: 1,
    mutations: [
      'Exam postponed to Fri?!',
      'All internals cancelled!!',
      'No exams this month!!',
    ],
    clueSpots: {
      notice_board: 'Board: MECH-B moved. CSE-B unchanged (Hall 302, 9:30 AM).',
      cctv: 'CCTV 4:08 PM: Screenshot cropped by a student at Library desk.',
      canteen: 'Barista overheard someone betting nobody would check the header.',
      library: 'Two printed Mech notices were left next to the copier.',
    },
    archetypeQuotes: {
      gossip: 'Whole row closed their laptops screaming yay!',
      liar: 'Definitely blame the guy sitting near the door.',
      topper: 'Only one person forwarded me that cropped image.',
      sleeper: 'wait DBMS is tomorrow? cool.',
      panic_kid: 'I already ordered celebratory biryani!!',
      skeptic: 'Whoever started this cropped out the department name.',
    },
  },
  {
    id: 'src-attendance-85',
    title: '85% Attendance Cutoff!',
    theme: 'Internals',
    rumorText: 'Minimum attendance raised from 75% to 85%!',
    truth: 'FALSE',
    truthSummary: 'Still 75% for regular batch; 85% is a draft for next year Honors.',
    motive: 'Genuine misunderstanding after skipping page 2 of the PDF.',
    twist: 'friendly_source',
    sourceCount: 1,
    mutations: [
      'Cutoff jumped to 85%!',
      'Under 80% detained today!!',
      'Half the class repeating year!',
    ],
    clueSpots: {
      notice_board: 'Memo #12: Regular B.Tech eligibility remains 75%.',
      cctv: 'CCTV 11:20 AM: First worried message sent from front desks.',
      canteen: 'Someone read a highlighted line out loud without page 2.',
      library: 'Academic handbook PDF page 2 says "2027 Honors proposal".',
    },
    archetypeQuotes: {
      gossip: 'A red highlighted screenshot broke the whole chat!',
      liar: 'No idea who sent it, probably the sleeper.',
      topper: 'Trace carefully — the starter honestly misread page 2.',
      sleeper: 'if it is 85% I am living in the canteen.',
      panic_kid: 'I AM AT 76.4% HELP ME!!',
      skeptic: 'Notice the tone — sounds like panic, not malice.',
    },
  },
  {
    id: 'src-dj-curfew',
    title: 'DJ Night Till 11 PM?',
    theme: 'Fest',
    rumorText: 'Hostel gates open till 11 PM for DJ Night!',
    truth: 'PARTIAL',
    truthSummary: 'Stage ends 10:30 PM; hostel gate extension is NOT signed yet.',
    motive: 'Hype exaggeration trying to sell extra fest passes.',
    twist: 'partly_true',
    sourceCount: 1,
    mutations: [
      'Curfew extended to 11!',
      'Midnight concert unlocked!',
      'Gates open all night!!',
    ],
    clueSpots: {
      notice_board: 'Permit #19: Warden signature still PENDING.',
      cctv: 'CCTV 6:05 PM: Rumor sparked near fest flyer pile.',
      canteen: 'Students buying late cabs because someone said "100% locked".',
      library: 'Old gate notice still shows 9:30 PM sharp.',
    },
    archetypeQuotes: {
      gossip: 'Everyone is booking late night rides already!',
      liar: 'Trust me, a club senior told me it was stamped!',
      topper: 'Partly true: stage runs late, gate rule is NOT signed.',
      sleeper: 'speakers aren’t even plugged in yet.',
      panic_kid: 'What if we get locked outside?!',
      skeptic: 'Always check whether the warden actually signed it.',
    },
  },
  {
    id: 'src-os-lab-off',
    title: 'OS Lab Cancelled Today!',
    theme: 'Lab Records',
    rumorText: '2 PM OS Lab cancelled — IT rack upgrade!',
    truth: 'TRUE',
    truthSummary: 'Actually TRUE, though a prankster spread fake viva threats too.',
    motive: 'Real IT shutdown turned into a chaotic surprise-viva hoax.',
    twist: 'partly_true',
    sourceCount: 1,
    mutations: [
      'Lab 2 closed till 4:30!',
      'No record checking today!',
      'Surprise oral viva in Rm 105!',
    ],
    clueSpots: {
      notice_board: 'IT Wing: Rack maintenance 1:30–4:30 PM. Rescheduled Monday.',
      cctv: 'CCTV 1:40 PM: Two rumors collided near Lab entrance.',
      canteen: 'Technician came in for chai after locking Lab 2.',
      library: 'Backup lab sheet shows zero rooms booked at 2 PM.',
    },
    archetypeQuotes: {
      gossip: 'Someone heard the switches got unplugged!',
      liar: 'No seriously, viva moved to room 105! Run!',
      topper: 'Main shutdown is true — the extra viva twist is fake.',
      sleeper: 'literally saw a padlock on the glass door.',
      panic_kid: 'I sprinted here in slippers just in case!!',
      skeptic: 'Ask who added the scary viva part.',
    },
  },
  {
    id: 'src-canteen-free',
    title: 'Free Samosa Coupon!',
    theme: 'Orientation',
    rumorText: 'Freshers get free unlimited samosas at canteen!',
    truth: 'FALSE',
    truthSummary: 'It was only a ₹10 bookshop voucher handed out at orientation.',
    motive: 'Prank to send 40 hungry students sprinting downstairs.',
    twist: 'none',
    sourceCount: 1,
    mutations: [
      'Free samosa coupon!',
      'Unlimited canteen lunch!',
      'Dean buying biryani for all!',
    ],
    clueSpots: {
      notice_board: 'Orientation Kit: ₹10 discount slip valid at Bookshop only.',
      cctv: 'CCTV 12:02 PM: Huge rush started straight from Canteen line.',
      canteen: 'Cashier is exhausted telling everyone there is no free food.',
      library: 'Freshers left 3 blue discount slips on the desk.',
    },
    archetypeQuotes: {
      gossip: 'They are practically giving away plates!',
      liar: 'Ask the sleeper, he started the whole line!',
      topper: 'Clearly a prank — I remember who whispered it first.',
      sleeper: 'food? okay now I am listening.',
      panic_kid: 'Save me a samosa before they finish!!',
      skeptic: 'Check the fine print on the slip!',
    },
  },
  {
    id: 'src-portal-crash',
    title: 'Portal Crashed — Extended!',
    theme: 'Lab Records',
    rumorText: 'Portal dead! Record submission extended 2 days!',
    truth: 'FALSE',
    truthSummary: 'Campus Wi-Fi works fine; only mobile redirect lagged 5 minutes.',
    motive: 'Tried stalling the deadline because their PDF wasn’t done.',
    twist: 'framing',
    sourceCount: 1,
    mutations: [
      'Portal lagging bad!',
      'Extended by 2 full days!',
      'Upload cancelled completely!',
    ],
    clueSpots: {
      notice_board: 'CS Dept: Deadline remains TONIGHT 11:59 PM sharp.',
      cctv: 'CCTV 5:18 PM: Laptop uploader still open on a front desk.',
      canteen: 'Someone joked they could buy 48 hours with one text.',
      library: 'Desktop portal just processed 11 PDFs without error.',
    },
    archetypeQuotes: {
      gossip: 'Everyone’s screenshots show Error 500!',
      liar: 'Totally NOT me — blame the topper instead!',
      topper: 'Beware: the real source tried framing someone else!',
      sleeper: 'wait I haven’t even typed my name on the PDF.',
      panic_kid: 'MY FILE GOT EATEN??',
      skeptic: 'Cross-check two students before accusing!',
    },
  },
  {
    id: 'src-fest-od',
    title: '+15% Free Fest OD!',
    theme: 'Fest',
    rumorText: 'Every fest volunteer gets +15% attendance bonus!',
    truth: 'PARTIAL',
    truthSummary: 'Approved volunteers only get duty leave for up to 3 classes.',
    motive: 'Wanted more friends to sign up for the decoration committee.',
    twist: 'two_sources',
    sourceCount: 2,
    mutations: [
      'Duty leave for volunteers!',
      '+15% automatic attendance!',
      'Skip a whole month free!',
    ],
    clueSpots: {
      notice_board: 'OD Policy: Max 3 periods credited on official event day.',
      cctv: 'CCTV 3:14 PM: Two different phones pinged simultaneously!',
      canteen: 'Club flyers were passed across two tables at once.',
      library: 'Volunteer form mentions duty leave only, zero percentage bonus.',
    },
    archetypeQuotes: {
      gossip: 'Signing up for 6 clubs right now!',
      liar: '100% attendance if you hold one banner!',
      topper: 'Heads up — looks like MORE than one student started this!',
      sleeper: 'can I get duty leave for napping?',
      panic_kid: 'Are sign-up slots closing?!',
      skeptic: 'Track BOTH chains carefully!',
    },
  },
  {
    id: 'src-prep-holiday',
    title: 'Extra Prep Day Added!',
    theme: 'Study Leave',
    rumorText: 'Monday holiday added for campus polling booths!',
    truth: 'TRUE',
    truthSummary: 'CONFIRMED TRUE — Hall tickets shifted Algorithms to Tuesday.',
    motive: 'Excited early leak before the Dean sent the group email.',
    twist: 'friendly_source',
    sourceCount: 1,
    mutations: [
      'Monday polling holiday!',
      'Extra study day confirmed!',
      'Whole week cancelled?!',
    ],
    clueSpots: {
      notice_board: 'Registrar #112: Polling in Block A & B. Monday holiday!',
      cctv: 'CCTV 10:50 AM: First leak came right after booth trucks arrived.',
      canteen: 'Security told bikes to clear parking by Sunday night.',
      library: 'Revised Hall Ticket v2 live showing Tuesday 9:30 AM.',
    },
    archetypeQuotes: {
      gossip: 'Trucks literally unloaded voting booths outside!',
      liar: 'Fake news! Only Arts campus gets it!',
      topper: 'Surprisingly true rumor — still find who leaked it first!',
      sleeper: 'extra sleep day? miracle.',
      panic_kid: 'Tell me if I should pause revision!!',
      skeptic: 'Even true leaks start with one phone ping.',
    },
  },
  {
    id: 'src-color-ticket',
    title: 'Color Hall Ticket Only!',
    theme: 'Finals',
    rumorText: 'B&W hall tickets rejected at exam door tomorrow!',
    truth: 'FALSE',
    truthSummary: 'Rule #4 explicitly accepts clear B&W A4 prints with QR code.',
    motive: 'Overblown print-shop joke repeated by stressed seniors.',
    twist: 'none',
    sourceCount: 1,
    mutations: [
      'Color print preferred?!',
      'B&W rejected at door!!',
      'Need glossy photo paper!!',
    ],
    clueSpots: {
      notice_board: 'Exam Rule #4: B&W or Color A4 acceptable if QR scans.',
      cctv: 'CCTV 8:02 PM: Panic exploded outside copy queue.',
      canteen: 'Print shop sold out of color toner in 18 minutes!',
      library: 'Sample exam instruction sheet clearly says B&W OK.',
    },
    archetypeQuotes: {
      gossip: '90 people are fighting at Shree Xerox!',
      liar: 'Heard they check glossy watermark too!',
      topper: 'Zero color rule exists. Trace who scared everyone.',
      sleeper: 'I used crumpled B&W every single sem.',
      panic_kid: 'Running to the shop in one shoe!!',
      skeptic: 'Classic finals-week panic chain.',
    },
  },
];

export function pickFallbackCase(
  theme?: SeasonTheme,
  twist?: CaseTwist,
  sourceCount = 1,
  excludeIds: string[] = [],
): RumorCase {
  const pool = theme ? FALLBACK_CASES.filter((c) => c.theme === theme) : FALLBACK_CASES;
  const fresh = pool.filter((c) => !excludeIds.includes(c.id));
  const base = fresh.length > 0 ? fresh[Math.floor(Math.random() * fresh.length)] : FALLBACK_CASES[Math.floor(Math.random() * FALLBACK_CASES.length)];
  return {
    ...base,
    twist: twist || base.twist,
    sourceCount,
    generatedBy: 'fallback',
  };
}

export function pickDailyFallbackCase(dateKey: string): RumorCase {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const chosen = FALLBACK_CASES[hash % FALLBACK_CASES.length];
  return {
    ...chosen,
    id: `daily-${dateKey}-${chosen.id}`,
    isDaily: true,
    dailyDate: dateKey,
    sourceCount: 1,
    generatedBy: 'fallback',
  };
}

export function getFallbackSeniorRecap(
  won: boolean,
  rumorTitle: string,
  sourceName: string,
  motive: string,
): string {
  if (won) {
    return `Senior says: "Busted ${sourceName} red-handed on '${rumorTitle}'! Turns out the motive was: ${motive}"`;
  }
  return `Senior says: "Oof, ${sourceName} escaped this time! Classic '${rumorTitle}' chaos — trust the clue spots first next run!"`;
}
