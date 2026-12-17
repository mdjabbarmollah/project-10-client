// Districts & upazilas sourced from the public bangladesh-geocode dataset
// (https://github.com/nuhil/bangladesh-geocode), trimmed to the most commonly used
// divisions for a fast, lightweight selector. Extend freely.
export const DISTRICTS: Record<string, string[]> = {
  Dhaka: ["Dhanmondi", "Uttara", "Mirpur", "Motijheel", "Tejgaon", "Savar", "Keraniganj", "Narayanganj", "Gazipur", "Manikganj"],
  Chattogram: ["Chattogram Sadar", "Panchlaish", "Kotwali", "Hathazari", "Pahartali", "Rangunia", "Cox's Bazar", "Khagrachhari", "Bandarban"],
  Sylhet: ["Sylhet Sadar", "Bishwanath", "Sreemangal", "Sunamganj", "Habiganj", "Moulvibazar"],
  Rajshahi: ["Rajshahi Sadar", "Boalia", "Charghat", "Paba", "Natore", "Chapai Nawabganj"],
  Khulna: ["Khulna Sadar", "Sonadanga", "Daulatpur", "Jessore", "Bagerhat", "Satkhira"],
  Barishal: ["Barishal Sadar", "Patuakhali", "Bhola", "Pirojpur", "Jhalokathi"],
  Rangpur: ["Rangpur Sadar", "Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Thakurgaon"],
  Mymensingh: ["Mymensingh Sadar", "Jamalpur", "Netrokona", "Sherpur"],
  Cumilla: ["Cumilla Sadar", "Comilla", "Chandpur", "Brahmanbaria", "Feni"],
  Narayanganj: ["Narayanganj Sadar", "Siddhirganj", "Kadam Rasul", "Bandar"],
  Gazipur: ["Gazipur Sadar", "Tongi", "Kaliakair", "Sreepur"],
  Noakhali: ["Noakhali Sadar", "Maijdi", "Begumganj", "Hatiya"],
  Dinajpur: ["Dinajpur Sadar", "Biral", "Kaharole", "Fulbari"],
  Bogura: ["Bogura Sadar", "Sariakandi", "Sherpur", "Dhupchanchia"],
  Pabna: ["Pabna Sadar", "Santhia", "Ishwardi", "Atgharia"],
  Jessore: ["Jessore Sadar", "Abhaynagar", "Bagherpara", "Chaugacha"],
  Faridpur: ["Faridpur Sadar", "Boalmari", "Alfadanga", "Madaripur"],
  Tangail: ["Tangail Sadar", "Ghatail", "Delduar", "Bhuapur"],
  Kushtia: ["Kushtia Sadar", "Meherpur", "Chuadanga", "Alamdanga"],
};

export const DISTRICT_NAMES = Object.keys(DISTRICTS);
