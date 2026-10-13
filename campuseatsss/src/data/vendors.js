const vendors = [
  {
    id: 'my-restaurant',
    name: 'Aizen',
    location: 'Petronas Twin Tower, KLCC, Ground Floor',
    openHours: '9:00 am - 9:00 pm',
    isOpen: true,
    menu: [
      { id: 'my-1', name: 'Carbonara', description: 'Italian Spagetti with creamy parmegiano cheese', price: 15, category: 'Spagetti', available: true },
      { id: 'my-2', name: 'Triple Trouble', description: 'Tripple patty smash burgers with special house sauce', price: 21, category: 'Burger', available: true },
      { id: 'my-3', name: 'Bloody Mary', description: 'Rich honey caramel hot milk', price: 6, category: 'Drinks', available: false },
    ],
  },
  {
    id: 'kafe-aminah',
    name: 'Kafe Mahallah Aminah',
    location: 'Mahallah Aminah, Ground Floor',
    openHours: '8:00 am - 9:00 pm',
    isOpen: true,
    menu: [
      { id: 'ami-1', name: 'Nasi Ayam Penyet', description: 'Smashed fried chicken with sambal and rice', price: 9, category: 'Rice', available: true },
      { id: 'ami-2', name: 'Air Bandung', description: 'Rose syrup with milk', price: 3, category: 'Drinks', available: true },
    ],
  },
]

export default vendors