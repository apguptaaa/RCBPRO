export interface GoogleReview {
  id: string;
  name: string;
  rating: 5;
  timeAgo: string;
  quote: string;
  avatar: string | null;
  avatarInitial?: string;
  avatarTone?: 'purple' | 'green';
}

export const GOOGLE_REVIEWS: readonly GoogleReview[] = [
  {
    id: 'krishna-kushwah',
    name: 'Krishna Kushwah',
    rating: 5,
    timeAgo: '5 months ago',
    quote: 'Excellent quality and great taste. The cake was fresh, beautifully prepared, and made the celebration even more special. Highly recommended!',
    avatar: '/images/google-reviews/krishna-kushwah.png'
  },
  {
    id: 'suraj-tiwari',
    name: 'Suraj Tiwari',
    rating: 5,
    timeAgo: '2 weeks ago',
    quote: 'Loved the cake! Fresh, soft, and delicious. Thank you for the great service. Will definitely order again!',
    avatar: '/images/google-reviews/suraj-tiwari.png'
  },
  {
    id: 'khushi-bhadoria',
    name: 'khushi bhadoria',
    rating: 5,
    timeAgo: '4 months ago',
    quote: 'Amazing service! I shared a custom design, and they prepared the exact cake perfectly in a very short time. The person on the call was incredibly polite and well-behaved. Highly recommended!',
    avatar: '/images/google-reviews/khushi-bhadoria.png'
  },
  {
    id: 'bhagyashri-shirlakar',
    name: 'bhagyashri shirlakar',
    rating: 5,
    timeAgo: '6 days ago',
    quote: "Hi, First of all it was nice experience with Royal Cake Bakery...I was randomly searching for a home made cake bakery, and found such a nice place in gwalior ,and I have ordered 4 cakes as of now and all four of them was beyond my expectations.... The design i gave they prepared as per the design and taste was too yummy.... I'm highly recommend this place , if you are in gwalior and searching for yummy and tasty cake for your loved ones you should definitely try this place.... Thanku so much Royal Cake Bakery for making my all the occasions memorable with such a tasty cake.... ❤️",
    avatar: '/images/google-reviews/bhagyashri-shirlakar.png'
  },
  {
    id: 'abhishek-agarwal',
    name: 'Abhishek Agarwal',
    rating: 5,
    timeAgo: 'a month ago',
    quote: 'The cake was tasty, and the custom design was top notch! Thankyou! It was easy to order the cake, they were responsive over whatsapp.',
    avatar: '/images/google-reviews/abhishek-agarwal.png'
  },
  {
    id: 'namisha-jain',
    name: 'namisha jain',
    rating: 5,
    timeAgo: 'a month ago',
    quote: 'I ordered this rasmalai cake from this amazing homebaker. I will highly recommend ordering from royal cake bakery. I had asked for something that would compete with high end brands. And I got what I asked for. Highly recommend.',
    avatar: '/images/google-reviews/namisha-jain.png'
  },
  {
    id: 'anjali-kushwaha',
    name: 'Anjali Kushwaha',
    rating: 5,
    timeAgo: 'a week ago',
    quote: 'I have ordered my 1st blueberry cake in18th oct that was super delicious 😊 another one in 12December Bento chocolate cake is super tasty 😍 Thankyou so much Royal bakery for making our day more special',
    avatar: null,
    avatarInitial: 'A',
    avatarTone: 'purple'
  },
  {
    id: 'manjulata-kushwah',
    name: 'Manjulata Kushwah',
    rating: 5,
    timeAgo: 'a week ago',
    quote: 'The cake was so beautiful and tasted amazing! ❤️ Mera birthday aur bhi special bana diya. Thank you for all the love and effort! Bahut achha laga! Keep growing and shining! 🥰💖✨',
    avatar: '/images/google-reviews/manjulata-kushwah.png'
  },
  {
    id: 'kratika-parashar',
    name: 'Kratika Parashar',
    rating: 5,
    timeAgo: 'a month ago',
    quote: 'Thank you so much, Royal Bakery, for this absolutely beautiful cake! ❤️ Honestly, words are not enough to express how amazing it was. The taste was beyond delicious, and the cake was even better than I had expected. The bucket was also such a wonderful surprise and exceeded all my expectations! Everything was just perfect. Truly loved every bit of it. Highly recommended! 🥰🎂 Thank you for making our celebration even more special! ❤️',
    avatar: null,
    avatarInitial: 'K',
    avatarTone: 'green'
  }
];
