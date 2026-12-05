/*
  Royal Ruby Wedding Invitation Configuration
  Ashish & Alka · Rakesh & Manisha
  Edit this object to update couples, event dates, schedule functions, venue, or copy.
  No background music or microphone access is used.
*/
window.INVITATION_CONFIG = {
  eventType: 'Wedding Invitation',
  eyebrowCover: 'A double celebration of love',
  coverCaption: 'Two love stories. One unforgettable celebration.',
  couples: [
    {
      first: 'Ashish',
      second: 'Alka',
      logo: 'assets/logo-ashish-alka.png',
      logoAlt: 'Ashish and Alka wedding emblem'
    },
    {
      first: 'Rakesh',
      second: 'Manisha',
      logo: 'assets/logo-rakesh-manisha.png',
      logoAlt: 'Rakesh and Manisha wedding emblem'
    }
  ],
  // Primary couple fallback for single-name helpers
  names: { first: 'Ashish', second: 'Alka' },
  date: '2027-01-20',
  celebrationDates: [19, 20],
  time: '10:00', // 10:00 AM IST (Double Baarat & Varmala)
  durationHours: 14,
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  language: 'en-IN',
  venue: {
    name: 'Hotel Infinity',
    city: 'Jalgaon',
    address: 'Jalgaon, Maharashtra, India',
    mapUrl: 'https://maps.app.goo.gl/dHCAQ4nEgy9KEyx67',
    embedUrl: '' // Optional: set a valid Google Maps embed URL if desired
  },
  theme: {
    ruby: '#1a0207',
    velvet: '#4a0915',
    red: '#8f1426',
    gold: '#d9b47c',
    ivory: '#f7eee6',
    ink: '#241319'
  },
  letter: {
    greeting: 'Dear Family & Friends,',
    body: 'With hearts overflowing with joy, we invite you to celebrate two cherished unions together. Your presence, warmth, and blessings will make every moment of our festivities truly unforgettable.',
    signoff: 'With love and warmth,',
    signature: 'Ashish & Alka · Rakesh & Manisha'
  },
  schedule: [
    {
      date: '2027-01-19',
      dayLabel: '19 January 2027',
      dayShort: '19 Jan',
      title: 'Carnival',
      tagline: 'Sun, smiles & pastel vibes',
      timeLabel: 'From 12:00 PM onwards',
      startTime: '12:00',
      durationHours: 5,
      venue: 'Hotel Infinity, Jalgaon'
    },
    {
      date: '2027-01-19',
      dayLabel: '19 January 2027',
      dayShort: '19 Jan',
      title: 'Netflix Night',
      tagline: 'Two love stories, one blockbuster premiere',
      timeLabel: 'From 9:00 PM onwards',
      startTime: '21:00',
      durationHours: 3,
      venue: 'Hotel Infinity, Jalgaon'
    },
    {
      date: '2027-01-20',
      dayLabel: '20 January 2027',
      dayShort: '20 Jan',
      title: 'Mukut Bandhan',
      tagline: 'The crown before the vows',
      timeLabel: '9:00 AM',
      startTime: '09:00',
      durationHours: 1,
      venue: 'Hotel Infinity, Jalgaon'
    },
    {
      date: '2027-01-20',
      dayLabel: '20 January 2027',
      dayShort: '20 Jan',
      title: 'Baarat',
      tagline: 'The Double Baarat & Varmala',
      timeLabel: '10:00 AM',
      startTime: '10:00',
      durationHours: 4,
      venue: 'Hotel Infinity, Jalgaon'
    },
    {
      date: '2027-01-20',
      dayLabel: '20 January 2027',
      dayShort: '20 Jan',
      title: 'After Party',
      tagline: 'Just married & ready to party!',
      timeLabel: 'From 9:00 PM onwards',
      startTime: '21:00',
      durationHours: 4,
      venue: 'Hotel Infinity, Jalgaon'
    }
  ],
  closing: "Every great story has a favorite chapter—and ours begins this January. With the blessings of our families, we invite you to join us as we celebrate love, laughter, and a lifetime together. It wouldn't be the same without you. Save the date, bring your blessings, and get ready to celebrate with us!",
  closingFooter: 'Made with love, for the people we love.'
};

