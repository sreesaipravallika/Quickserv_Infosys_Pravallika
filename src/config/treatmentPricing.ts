// Treatment-specific pricing configuration
// Each treatment type has its own base price

export interface TreatmentPrice {
  name: string;
  basePrice: number;
  duration: string;
}

export const TREATMENT_PRICING: Record<string, TreatmentPrice> = {
  // Haircut & Styling treatments
  "Layer Cut": { name: "Layer Cut", basePrice: 299, duration: "45 min" },
  "Bob Cut": { name: "Bob Cut", basePrice: 349, duration: "50 min" },
  "Feather Cut": { name: "Feather Cut", basePrice: 329, duration: "45 min" },
  "U-Cut": { name: "U-Cut", basePrice: 279, duration: "40 min" },
  "V-Cut": { name: "V-Cut", basePrice: 279, duration: "40 min" },
  "Blunt Cut": { name: "Blunt Cut", basePrice: 259, duration: "35 min" },
  "Curly Styling": { name: "Curly Styling", basePrice: 399, duration: "60 min" },
  "Straight Styling": { name: "Straight Styling", basePrice: 449, duration: "60 min" },

  // Hair Coloring treatments
  "Global Color": { name: "Global Color", basePrice: 1499, duration: "2-3 hrs" },
  "Highlights": { name: "Highlights", basePrice: 1999, duration: "2-3 hrs" },
  "Balayage": { name: "Balayage", basePrice: 2499, duration: "3-4 hrs" },
  "Ombre": { name: "Ombre", basePrice: 2299, duration: "3-4 hrs" },
  "Root Touch-up": { name: "Root Touch-up", basePrice: 899, duration: "1-2 hrs" },
  "Fashion Colors": { name: "Fashion Colors", basePrice: 2999, duration: "3-4 hrs" },

  // Facial & Cleanup treatments
  "Detox Cleanup": { name: "Detox Cleanup", basePrice: 599, duration: "60 min" },
  "Casmara Cleanup": { name: "Casmara Cleanup", basePrice: 799, duration: "75 min" },
  "Gold Facial": { name: "Gold Facial", basePrice: 1299, duration: "90 min" },
  "Diamond Facial": { name: "Diamond Facial", basePrice: 1499, duration: "90 min" },
  "Fruit Facial": { name: "Fruit Facial", basePrice: 699, duration: "60 min" },
  "Anti-Aging Facial": { name: "Anti-Aging Facial", basePrice: 1799, duration: "90 min" },

  // Manicure & Pedicure treatments
  "Classic Manicure": { name: "Classic Manicure", basePrice: 349, duration: "45 min" },
  "Gel Manicure": { name: "Gel Manicure", basePrice: 599, duration: "60 min" },
  "French Manicure": { name: "French Manicure", basePrice: 499, duration: "50 min" },
  "Spa Pedicure": { name: "Spa Pedicure", basePrice: 549, duration: "60 min" },
  "Gel Pedicure": { name: "Gel Pedicure", basePrice: 699, duration: "75 min" },
  "Nail Art": { name: "Nail Art", basePrice: 299, duration: "30 min" },

  // Spa & Massage treatments
  "Swedish Massage": { name: "Swedish Massage", basePrice: 1499, duration: "90 min" },
  "Deep Tissue": { name: "Deep Tissue", basePrice: 1699, duration: "90 min" },
  "Aromatherapy": { name: "Aromatherapy", basePrice: 1799, duration: "90 min" },
  "Hot Stone": { name: "Hot Stone", basePrice: 1999, duration: "90 min" },
  "Thai Massage": { name: "Thai Massage", basePrice: 1899, duration: "90 min" },
  "Body Scrub": { name: "Body Scrub", basePrice: 1299, duration: "60 min" },

  // Men's treatments
  "Regular Cut": { name: "Regular Cut", basePrice: 199, duration: "30 min" },
  "Fade Cut": { name: "Fade Cut", basePrice: 249, duration: "35 min" },
  "Undercut": { name: "Undercut", basePrice: 229, duration: "30 min" },
  "Crew Cut": { name: "Crew Cut", basePrice: 179, duration: "25 min" },
  "Buzz Cut": { name: "Buzz Cut", basePrice: 149, duration: "20 min" },
  "French Beard": { name: "French Beard", basePrice: 99, duration: "15 min" },
  "Full Beard Trim": { name: "Full Beard Trim", basePrice: 129, duration: "20 min" },
  "Goatee": { name: "Goatee", basePrice: 89, duration: "15 min" },

  // Cleaning services
  "1 BHK": { name: "1 BHK", basePrice: 999, duration: "3-4 hrs" },
  "2 BHK": { name: "2 BHK", basePrice: 1499, duration: "4-5 hrs" },
  "3 BHK": { name: "3 BHK", basePrice: 1999, duration: "5-6 hrs" },
  "4 BHK": { name: "4 BHK", basePrice: 2499, duration: "6-7 hrs" },
  "Villa": { name: "Villa", basePrice: 3499, duration: "7-8 hrs" },
  "Studio Apartment": { name: "Studio Apartment", basePrice: 799, duration: "2-3 hrs" },

  // Pest Control treatments
  "General Pest Control": { name: "General Pest Control", basePrice: 699, duration: "1-2 hrs" },
  "Termite Treatment": { name: "Termite Treatment", basePrice: 1499, duration: "2-3 hrs" },
  "Bed Bug Treatment": { name: "Bed Bug Treatment", basePrice: 1299, duration: "2-3 hrs" },
  "Rodent Control": { name: "Rodent Control", basePrice: 899, duration: "1-2 hrs" },
  "Ant Control": { name: "Ant Control", basePrice: 599, duration: "1 hr" },
  "Lizard Control": { name: "Lizard Control", basePrice: 549, duration: "1 hr" },

  // Body Massage (Men's)
  "Sports Massage": { name: "Sports Massage", basePrice: 1299, duration: "90 min" },
  "Reflexology": { name: "Reflexology", basePrice: 999, duration: "60 min" },
  "Back & Shoulder": { name: "Back & Shoulder", basePrice: 799, duration: "45 min" },
  "Full Body": { name: "Full Body", basePrice: 1499, duration: "90 min" },
};

// Helper function to get treatment price
export const getTreatmentPrice = (treatmentName: string, fallbackPrice: number = 299): number => {
  const treatment = TREATMENT_PRICING[treatmentName];
  return treatment ? treatment.basePrice : fallbackPrice;
};

// Helper function to get treatment duration
export const getTreatmentDuration = (treatmentName: string, fallbackDuration: string = "60 min"): string => {
  const treatment = TREATMENT_PRICING[treatmentName];
  return treatment ? treatment.duration : fallbackDuration;
};

// Helper function to check if treatment exists
export const hasTreatmentPricing = (treatmentName: string): boolean => {
  return treatmentName in TREATMENT_PRICING;
};
