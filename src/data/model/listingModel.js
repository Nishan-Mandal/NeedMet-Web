import { Timestamp, GeoPoint } from "firebase/firestore";

/* =========================
   Geo Class
========================= */
class Geo {
  constructor({ lat = 0.0, lng = 0.0 } = {}) {
    this.lat = lat;
    this.lng = lng;
  }

  static fromJson(json) {
    if (!json) return new Geo();

    if (json instanceof GeoPoint) {
      return new Geo({
        lat: json.latitude,
        lng: json.longitude,
      });
    }

    const parse = (val) => {
      if (typeof val === "number") return val;
      if (typeof val === "string") return parseFloat(val) || 0.0;
      return 0.0;
    };

    return new Geo({
      lat: parse(json.lat),
      lng: parse(json.lng),
    });
  }

  toJson() {
    return {
      lat: this.lat,
      lng: this.lng,
    };
  }
}

/* =========================
   ImageFile Class
========================= */
class ImageFile {
  constructor({ fileId = "", fullUrl = "", thumbUrl = "" } = {}) {
    this.fileId = fileId;
    this.fullUrl = fullUrl;
    this.thumbUrl = thumbUrl;
  }

  static fromJson(json = {}) {
    return new ImageFile({
      fileId: json.fileId || "",
      fullUrl: json.fullUrl || "",
      thumbUrl: json.thumbUrl || "",
    });
  }

  toJson() {
    return {
      fileId: this.fileId,
      fullUrl: this.fullUrl,
      thumbUrl: this.thumbUrl,
    };
  }
}

/* =========================
   TimeSlot Class
========================= */
class TimeSlot {
  constructor({ open = "00:00", close = "00:00" } = {}) {
    this.open = open;
    this.close = close;
  }

  to12Hour() {
    return `${TimeSlot.to12(this.open)} - ${TimeSlot.to12(this.close)}`;
  }

  static to12(time24) {
    if (!time24) return "";

    const [h, m] = time24.split(":");
    let hour = parseInt(h, 10);

    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;

    return `${hour}:${m} ${ampm}`;
  }

  static fromJson(json = {}) {
    return new TimeSlot({
      open: json.open || "00:00",
      close: json.close || "00:00",
    });
  }

  toJson() {
    return {
      open: this.open,
      close: this.close,
    };
  }
}

/* =========================
   DaySchedule Class
========================= */
class DaySchedule {
  constructor({ isClosed = false, is24Hours = false, slots = [] } = {}) {
    this.isClosed = isClosed;
    this.is24Hours = is24Hours;
    this.slots = slots;
  }

  toReadable() {
    if (this.is24Hours) return "Open 24 Hours";
    if (this.isClosed) return "Closed";

    return this.slots.map(slot =>
      slot.to12Hour()
    );
  }

  static fromJson(json) {
    if (!json) {
      return new DaySchedule({
        isClosed: true,
        is24Hours: false,
        slots: [],
      });
    }

    return new DaySchedule({
      isClosed: json.isClosed || false,
      is24Hours: json.is24Hours || json.is24hours || false,
      slots: (json.slots || []).map(slot =>
        TimeSlot.fromJson(slot)
      ),
    });
  }

  toJson() {
    return {
      isClosed: this.isClosed,
      is24Hours: this.is24Hours,
      slots: this.slots.map(slot =>
        slot.toJson()
      ),
    };
  }
}

const capitalizeWords = (str = "") =>
  str
    .trim()
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/* =========================
   Listing Class
========================= */
class Listing {
  constructor({
    listingId = "",
    contributionId = "",
    name = "",
    address = "",
    description = "",
    details = {},
    detailsOrder = [],
    geo = new Geo(),
    phone = "",
    alternatePhone = "",
    email = "",
    category = "",
    categoryId = "",
    tags = [],
    addedBy = "",
    updatedBy = "",
    isClaimed = false,
    isPremium = false,
    ownerId = "",
    ownerName = "Unknown",
    claimStatus = "unclaimed",
    verifiedBy = null,
    createdAt = null,
    updatedAt = null,
    images = [],
    reviews = 0,
    ratingCount = 0,
    rating = 0.0,
    since = 2025,
    likes = 0,
    views = 0,
    social = {
      instagram: "",
      facebook: "",
      website: "",
      linkedin: "",
      whatsapp: "",
    }, 
    ratingStats = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
    factorAvgRatings = {'behaviour': 0, 'quality': 0, 'value': 0},
    businessHours = {},
  } = {}) {
    this.listingId = listingId;
    this.contributionId = contributionId;
    this.name = name;
    this.address = address;
    this.description = description;
    this.details = details;
    this.detailsOrder = detailsOrder
    this.geo = geo;
    this.phone = phone;
    this.alternatePhone = alternatePhone;
    this.email = email;
    this.category = category;
    this.categoryId = categoryId;
    this.tags = tags;
    this.addedBy = addedBy;
    this.updatedBy = updatedBy;
    this.isClaimed = isClaimed;
    this.isPremium = isPremium;
    this.ownerId = ownerId;
    this.ownerName = ownerName;
    this.claimStatus = claimStatus;
    this.verifiedBy = verifiedBy;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.images = images;
    this.reviews = reviews;
    this.ratingCount = ratingCount;
    this.rating = rating;
    this.since = since;
    this.likes = likes;
    this.views = views;
    this.social = social;
    this.ratingStats = ratingStats;
    this.factorAvgRatings = factorAvgRatings;
    this.businessHours = businessHours;
  }

  static fromJson(json = {}) {
    return new Listing({
      listingId: json.listingId || "",
      contributionId: json.contributionId || "",
      name: capitalizeWords(json.name) || "",
      address: capitalizeWords(json.address) || "",
      description: json.description || "",
      details: json.details || {},
      detailsOrder: json.detailsOrder || [],

      geo: Geo.fromJson(json.geo),

      phone: json.phone || "",
      alternatePhone: json.alternatePhone || "",
      email: json.email || "",

      category: json.category || "",
      categoryId: json.categoryId || "",
      tags: json.tags || [],

      addedBy: json.addedBy || "",
      updatedBy: json.updatedBy || "",
      isClaimed: json.isClaimed || false,
      isPremium: json.isPremium || false,

      ownerId: json.ownerId || "",
      ownerName: capitalizeWords(json.ownerName) || "Unknown",
      claimStatus: json.claimStatus || "unclaimed",
      verifiedBy: json.verifiedBy || null,

      createdAt:
        json.createdAt instanceof Timestamp
          ? json.createdAt.toDate()
          : json.createdAt || null,

      updatedAt:
        json.updatedAt instanceof Timestamp
          ? json.updatedAt.toDate()
          : json.updatedAt || null,

      images: (json.images || []).map((e) => ImageFile.fromJson(e)),

      reviews: json.reviews || 0,
      ratingCount: json.ratingCount || 0,
      rating: Number(json.rating || 0),

      since: json.since || 2025,
      likes: Math.max(0, Number(json.likes || 0)),
      views: Math.max(0, Number(json.views || 0)),

      social: {
        instagram: json.social?.Instagram || "",
        facebook: json.social?.Facebook || "",
        website: json.social?.Website || "",
        linkedin: json.social?.LinkedIn || "",
        whatsapp: json.social?.WhatsApp || "",
      },

      ratingStats: {
        '5': Number(json.ratingStats?.['5'] ?? 0),
        '4': Number(json.ratingStats?.['4'] ?? 0),
        '3': Number(json.ratingStats?.['3'] ?? 0),
        '2': Number(json.ratingStats?.['2'] ?? 0),
        '1': Number(json.ratingStats?.['1'] ?? 0),
      },

      factorAvgRatings: json.factorAvgRatings || {'behaviour': 0, 'quality': 0, 'value': 0},

      businessHours: Object.fromEntries(
        Object.entries(json.businessHours || {}).map(([day, val]) => [
          day,
          DaySchedule.fromJson(val),
        ])
      ),
    });
  }

  toJson() {
    return {
      listingId: this.listingId,
      contributionId: this.contributionId,

      name: this.name,
      address: this.address,
      description: this.description,
      details: this.details,
      detailsOrder: this.detailsOrder, 

      geo: this.geo.toJson(),

      phone: this.phone,
      alternatePhone: this.alternatePhone,
      email: this.email,

      category: this.category,
      categoryId: this.categoryId,
      tags: this.tags,

      addedBy: this.addedBy,
      updatedBy: this.updatedBy,

      isClaimed: this.isClaimed,
      isPremium: this.isPremium,

      ownerId: this.ownerId,
      ownerName: this.ownerName,

      claimStatus: this.claimStatus,
      verifiedBy: this.verifiedBy,

      createdAt: this.createdAt,
      updatedAt: this.updatedAt,

      images: this.images.map((e) => e.toJson()),

      reviews: this.reviews,
      ratingCount: this.ratingCount,
      rating: this.rating,

      likes: this.likes,
      views: this.views,

      social: {
        Instagram: this.social.instagram,
        Facebook: this.social.facebook,
        Website: this.social.website,
        LinkedIn: this.social.linkedin,
        WhatsApp: this.social.whatsapp,
      },

      ratingStats: this.ratingStats,
      factorAvgRatings: this.factorAvgRatings,

      since: this.since,

      businessHours: Object.fromEntries(
        Object.entries(this.businessHours || {}).map(([day, val]) => [
          day,
          val.toJson(),
        ])
      ),
    };
  }
}

export { Listing, Geo, ImageFile, TimeSlot, DaySchedule };