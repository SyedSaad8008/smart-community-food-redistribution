import type { Donation, Donor, NGO, Volunteer } from '../types';

function isoOffsetMinutes(minutesDelta: number): string {
  const dt = new Date(Date.now() + minutesDelta * 60 * 1000);
  return dt.toISOString().slice(0, 19);
}

function timeLabelOffsetMinutes(minutesDelta: number): string {
  const dt = new Date(Date.now() + minutesDelta * 60 * 1000);
  return `${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, Today`;
}

export function createInitialSeedData(): {
  donors: Donor[];
  ngos: NGO[];
  volunteers: Volunteer[];
  donations: Donation[];
} {
  const seedTs = isoOffsetMinutes(-300);

  const donors: Donor[] = [
    {
      id: 1,
      name: 'Lords College Cafeteria',
      organization_type: 'College Cafeteria',
      location: 'Lords College Campus, Himayatnagar, Hyderabad',
      contact: '+91 98490 11223',
      created_at: seedTs,
    },
    {
      id: 2,
      name: 'Green Leaf Restaurant',
      organization_type: 'Restaurant',
      location: 'Road No. 12, Banjara Hills, Hyderabad',
      contact: '+91 98490 44556',
      created_at: seedTs,
    },
    {
      id: 3,
      name: 'City Event Catering',
      organization_type: 'Event Organizer',
      location: 'HITEX Exhibition Grounds, Madhapur, Hyderabad',
      contact: '+91 98490 77889',
      created_at: seedTs,
    },
  ];

  const ngos: NGO[] = [
    {
      id: 1,
      name: 'Hope Shelter',
      location: 'Nampally Station Road, Hyderabad',
      contact: '+91 90001 22334',
      capacity_meals: 150,
      created_at: seedTs,
    },
    {
      id: 2,
      name: 'Helping Hands Foundation',
      location: 'Paradise Circle, Secunderabad, Hyderabad',
      contact: '+91 90001 55667',
      capacity_meals: 200,
      created_at: seedTs,
    },
    {
      id: 3,
      name: 'Community Care Center',
      location: 'KPHB Phase 3, Kukatpally, Hyderabad',
      contact: '+91 90001 88990',
      capacity_meals: 120,
      created_at: seedTs,
    },
  ];

  const volunteers: Volunteer[] = [
    {
      id: 1,
      name: 'Ahmed',
      phone: '+91 91234 10001',
      zone: 'Central Hyderabad (Himayatnagar / Nampally)',
      vehicle_type: 'Two-Wheeler Cargo',
      created_at: seedTs,
    },
    {
      id: 2,
      name: 'Rahul',
      phone: '+91 91234 10002',
      zone: 'West Hyderabad (Madhapur / Kukatpally)',
      vehicle_type: 'Mini Delivery Van',
      created_at: seedTs,
    },
    {
      id: 3,
      name: 'Priya',
      phone: '+91 91234 10003',
      zone: 'Banjara Hills & Secunderabad',
      vehicle_type: 'Hatchback Car',
      created_at: seedTs,
    },
  ];

  const donations: Donation[] = [
    {
      id: 4,
      donation_code: 'DON-1004',
      food_name: 'Fresh Rice and Dal',
      food_category: 'Cooked Meals',
      quantity: 40,
      quantity_unit: 'meals',
      dietary_type: 'Vegetarian',
      donor_id: 1,
      donor_name: 'Lords College Cafeteria',
      pickup_location: 'Lords College Campus, Himayatnagar, Hyderabad',
      preparation_time: timeLabelOffsetMinutes(-300),
      pickup_deadline: timeLabelOffsetMinutes(-60),
      contact_info: '+91 98490 11223 (Cafeteria Manager)',
      description: 'Steamed sona masoori rice and yellow moong dal safely delivered to evening shelter residents.',
      status: 'Completed',
      ngo_id: 2,
      ngo_name: 'Helping Hands Foundation',
      ngo_location: 'Paradise Circle, Secunderabad, Hyderabad',
      volunteer_id: 1,
      volunteer_name: 'Ahmed',
      volunteer_phone: '+91 91234 10001',
      created_at: isoOffsetMinutes(-285),
      accepted_at: isoOffsetMinutes(-260),
      assigned_at: isoOffsetMinutes(-240),
      collected_at: isoOffsetMinutes(-200),
      delivered_at: isoOffsetMinutes(-150),
      completed_at: isoOffsetMinutes(-130),
    },
    {
      id: 3,
      donation_code: 'DON-1003',
      food_name: 'Event Lunch Packets',
      food_category: 'Packed Meal Boxes',
      quantity: 100,
      quantity_unit: 'meals',
      dietary_type: 'Mixed',
      donor_id: 3,
      donor_name: 'City Event Catering',
      pickup_location: 'HITEX Exhibition Grounds, Madhapur, Hyderabad',
      preparation_time: timeLabelOffsetMinutes(-135),
      pickup_deadline: timeLabelOffsetMinutes(120),
      contact_info: '+91 98490 77889 (Event Coordinator)',
      description: 'Individually sealed conference lunch boxes (60 veg & 40 chicken) untouched from corporate seminar.',
      status: 'Accepted',
      ngo_id: 1,
      ngo_name: 'Hope Shelter',
      ngo_location: 'Nampally Station Road, Hyderabad',
      volunteer_id: null,
      volunteer_name: null,
      volunteer_phone: null,
      created_at: isoOffsetMinutes(-120),
      accepted_at: isoOffsetMinutes(-50),
      assigned_at: null,
      collected_at: null,
      delivered_at: null,
      completed_at: null,
    },
    {
      id: 2,
      donation_code: 'DON-1002',
      food_name: 'Fresh Chapati and Curry',
      food_category: 'Cooked Meals',
      quantity: 50,
      quantity_unit: 'meals',
      dietary_type: 'Vegetarian',
      donor_id: 2,
      donor_name: 'Green Leaf Restaurant',
      pickup_location: 'Road No. 12, Banjara Hills, Hyderabad',
      preparation_time: timeLabelOffsetMinutes(-90),
      pickup_deadline: timeLabelOffsetMinutes(150),
      contact_info: '+91 98490 44556 (Chef Karthik)',
      description: 'Warm whole-wheat chapatis and paneer-vegetable curry sealed in food-grade foil trays.',
      status: 'Available',
      ngo_id: null,
      ngo_name: null,
      ngo_location: null,
      volunteer_id: null,
      volunteer_name: null,
      volunteer_phone: null,
      created_at: isoOffsetMinutes(-70),
      accepted_at: null,
      assigned_at: null,
      collected_at: null,
      delivered_at: null,
      completed_at: null,
    },
    {
      id: 1,
      donation_code: 'DON-1001',
      food_name: 'Vegetable Biryani',
      food_category: 'Cooked Meals',
      quantity: 80,
      quantity_unit: 'meals',
      dietary_type: 'Vegetarian',
      donor_id: 1,
      donor_name: 'Lords College Cafeteria',
      pickup_location: 'Lords College Campus, Himayatnagar, Hyderabad',
      preparation_time: timeLabelOffsetMinutes(-60),
      pickup_deadline: timeLabelOffsetMinutes(180),
      contact_info: '+91 98490 11223 (Cafeteria Manager)',
      description: 'Freshly prepared surplus veg biryani packed in hygienic insulated steel containers with raita.',
      status: 'Available',
      ngo_id: null,
      ngo_name: null,
      ngo_location: null,
      volunteer_id: null,
      volunteer_name: null,
      volunteer_phone: null,
      created_at: isoOffsetMinutes(-45),
      accepted_at: null,
      assigned_at: null,
      collected_at: null,
      delivered_at: null,
      completed_at: null,
    },
  ];

  return { donors, ngos, volunteers, donations };
}
