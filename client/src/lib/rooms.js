// Homework 3 rooms. Keep in sync with server/config/rooms.js
export const ROOMS = [
  {
    id: 'community-appeal-hub',
    name: 'Community Appeal Hub',
    description: '#JusticeForHimassTanVuu evidence verification'
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    description: 'Khiem & Huong Giang tactical room'
  }
];

export const ROOM_IDS = ROOMS.map(r => r.id);
