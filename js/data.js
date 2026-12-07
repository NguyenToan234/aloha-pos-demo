// Aloha POS Demo - Static Master Data (Vietnamese ASCII Menu Items + Authentic English Aloha UI)

export const STORE_INFO = {
  brand: "SMITH & WOLLENSKY",
  subtitle: "AMERICA'S STEAKHOUSE",
  branch: "SAIGON",
  station: "CASHIER STN 1",
  systemName: "ALOHA / SpeedUP POS (FOH)",
  dob: "26/11/2026",
  taxRate: 0.10, // 10% VAT
};

export const EMPLOYEES = [
  { id: "100", name: "TESTING MANAGER", shortName: "TESTING", jobCode: "STORE MNGR", role: "MANAGER" },
  { id: "101", name: "MINH ANH", shortName: "MINH ANH", jobCode: "SERVER", role: "SERVER" },
  { id: "102", name: "QUOC BAO", shortName: "QUOC BAO", jobCode: "CASHIER", role: "CASHIER" },
  { id: "103", name: "THAO MY", shortName: "THAO MY", jobCode: "SERVER", role: "SERVER" },
];

// Exact GF DINING Floor Plan coordinates (percentage-based on a 1000x760 canvas)
export const FLOOR_TABLES_GF = [
  // Top row
  { id: "2", label: "2", shape: "diamond", x: 18, y: 12, w: 7.2, h: 9.2 },
  { id: "1", label: "1", shape: "circle", x: 35, y: 11.5, w: 7.4, h: 9.6 },
  { id: "209", label: "209", shape: "square", x: 43, y: 1.5, w: 5.8, h: 7.5 },

  // Diagonal line tables (along wall)
  { id: "208", label: "208", shape: "square", x: 50, y: 11.5, w: 5.5, h: 7.2 },
  { id: "207", label: "207", shape: "square", x: 56.5, y: 20.5, w: 5.5, h: 7.2 },
  { id: "206", label: "206", shape: "square", x: 63.5, y: 29.5, w: 5.5, h: 7.2 },
  { id: "205", label: "205", shape: "square", x: 70, y: 38.5, w: 5.5, h: 7.2 },
  { id: "204", label: "204", shape: "square", x: 76.5, y: 47.5, w: 5.5, h: 7.2 },

  // Right column inside floor plan
  { id: "200", label: "200", shape: "square", x: 84.5, y: 22.5, w: 5.8, h: 7.5 },
  { id: "201", label: "201", shape: "circle", x: 84.5, y: 33.5, w: 5.8, h: 7.5 },
  { id: "202", label: "202", shape: "square", x: 84.5, y: 45, w: 5.8, h: 7.5 },
  { id: "203", label: "203", shape: "square", x: 84.5, y: 57, w: 5.8, h: 7.5 },

  // Middle row 1 (main tables)
  { id: "33", label: "33", shape: "circle", x: 1.8, y: 40.5, w: 7.2, h: 9.4 },
  { id: "12", label: "12", shape: "square", x: 16.5, y: 34.5, w: 10.5, h: 13.5 },
  { id: "11", label: "11", shape: "square", x: 34.5, y: 34.5, w: 10.5, h: 13.5 },
  { id: "10", label: "10", shape: "diamond", x: 53.5, y: 36, w: 7.8, h: 10 },

  // Middle row 2
  { id: "34", label: "34", shape: "square", x: 1.8, y: 55.5, w: 7.2, h: 9.4 },
  { id: "23", label: "23", shape: "diamond", x: 13, y: 57, w: 7.4, h: 9.6 },
  { id: "22", label: "22", shape: "diamond", x: 26, y: 57, w: 7.4, h: 9.6 },
  { id: "21", label: "21", shape: "diamond", x: 39.5, y: 57, w: 7.4, h: 9.6 },
  { id: "20", label: "20", shape: "diamond", x: 52.5, y: 57, w: 7.4, h: 9.6 },

  // Bottom row
  { id: "25", label: "25", shape: "circle", x: 1.8, y: 79.5, w: 7.2, h: 9.4 },
  { id: "32", label: "32", shape: "circle", x: 13, y: 80.5, w: 7.2, h: 9.4 },
  { id: "31", label: "31", shape: "circle", x: 26.5, y: 80.5, w: 7.2, h: 9.4 },
  { id: "30", label: "30", shape: "diamond", x: 40, y: 80, w: 7.6, h: 9.8 },
  { id: "28", label: "28", shape: "square", x: 54.5, y: 83, w: 9, h: 11.5 },
  { id: "26", label: "26", shape: "circle", x: 70.5, y: 69, w: 7.4, h: 9.6 },
  { id: "27", label: "27", shape: "circle", x: 70.5, y: 84, w: 7.8, h: 10 },
];

export const FLOOR_TABLES_TAKEOUT = [
  { id: "TO1", label: "TO 1", shape: "square", x: 12, y: 18, w: 13, h: 16 },
  { id: "TO2", label: "TO 2", shape: "square", x: 32, y: 18, w: 13, h: 16 },
  { id: "TO3", label: "TO 3", shape: "square", x: 52, y: 18, w: 13, h: 16 },
  { id: "GR1", label: "GRAB 1", shape: "square", x: 12, y: 48, w: 13, h: 16 },
  { id: "GR2", label: "GRAB 2", shape: "square", x: 32, y: 48, w: 13, h: 16 },
  { id: "DL1", label: "DELIV 1", shape: "square", x: 52, y: 48, w: 13, h: 16 },
];

// Submenus (English Category Names matching Aloha PDF, 2 pages)
export const MENU_CATEGORIES = [
  // Page 0
  { id: "SERVICES", label: "SERVICES", page: 0 },
  { id: "STARTERS", label: "STARTERS", page: 0 },
  { id: "SOUP_SALAD", label: "SOUP&SALAD", page: 0 },
  { id: "SHELLFISH", label: "SHELLFISH", page: 0 },
  { id: "FRESH_CATCH", label: "FRESH CATCH", page: 0 },
  { id: "DRY_AGED", label: "DRY-AGED & SHARE", page: 0 },
  { id: "STEAKS", label: "STEAKS & FILETS", page: 0 },
  { id: "SIDES", label: "SIDES", page: 0 },
  { id: "ENHANCEMENTS", label: "ENHANCEMENTS", page: 0 },
  // Page 1
  { id: "DESSERTS", label: "DESSERTS", page: 1 },
  { id: "COFFEE_TEA", label: "COFFEE & TEA", page: 1 },
  { id: "NON_ALCOHOLIC", label: "NON ALCOHOLIC", page: 1 },
  { id: "ALCOHOLICS", label: "ALCOHOLICS", page: 1 },
  { id: "WINE", label: "WINE", page: 1 },
  { id: "BRUNCH_COCKTAIL", label: "BRUNCH COCKTAIL", page: 1 },
];

// Menu Items in Vietnamese WITHOUT diacritics (TIENG VIET KHONG DAU)
export const MENU_ITEMS = {
  SERVICES: [
    { id: "course_div", name: "----------------", price: 0, station: "KITCHEN", isDivider: true, subLabel: "CHIA COURSE" },
    { id: "sv1", name: "PHI NUOC LOC", price: 25000, station: "BAR" },
    { id: "sv2", name: "BANH MY BO", price: 35000, station: "KITCHEN" },
    { id: "sv3", name: "BANH MY LON", price: 65000, station: "KITCHEN" },
    { id: "sv4", name: "MON KHAI VI TANG", price: 0, station: "KITCHEN" },
    { id: "sv5", name: "MON AN TU CHON", price: 100000, station: "KITCHEN" },
    { id: "sv6", name: "DO UONG TU CHON", price: 80000, station: "BAR" },
    { id: "sv7", name: "PHI RUOU VANG", price: 500000, station: "BAR" },
    { id: "sv8", name: "PHI RUOU MANH", price: 700000, station: "BAR" },
    { id: "sv9", name: "PHI BANH KEM", price: 200000, station: "KITCHEN" },
    { id: "sv10", name: "PHI PHONG VIP", price: 1000000, station: "BAR" },
    { id: "sv11", name: "PHI PHUC VU VIP", price: 300000, station: "BAR" },
    { id: "sv12", name: "BAO BEP DOT 1", price: 0, station: "KITCHEN" },
    { id: "sv13", name: "BAO BEP DOT 2", price: 0, station: "KITCHEN" },
    { id: "sv14", name: "BAO BEP DOT 3", price: 0, station: "KITCHEN" },
    { id: "sv15", name: "BAO BEP DOT 4", price: 0, station: "KITCHEN" },
    { id: "sv16", name: "LEN MON CHINH 1", price: 0, station: "KITCHEN" },
    { id: "sv17", name: "LEN MON CHINH 2", price: 0, station: "KITCHEN" },
    { id: "sv18", name: "LEN TRANG MIENG", price: 0, station: "KITCHEN" },
    { id: "sv19", name: "THEM DIA TRONG", price: 0, station: "KITCHEN" },
    { id: "sv20", name: "KHOAI CHIEN BAR", price: 55000, station: "KITCHEN" },
    { id: "sv21", name: "RAU BINA CHIEN GION", price: 65000, station: "KITCHEN" },
  ],
  STARTERS: [
    { id: "st1", name: "THIT XONG KHOI", price: 145000, station: "KITCHEN" },
    { id: "st2", name: "CA NGU POKE", price: 185000, station: "KITCHEN" },
    { id: "st3", name: "PHOMAI BURRATA", price: 165000, station: "KITCHEN" },
    { id: "st4", name: "BO SONG TARTARE", price: 220000, station: "KITCHEN", autoMod: true },
    { id: "st5", name: "BACH TUOC NUONG", price: 210000, station: "KITCHEN" },
    { id: "st6", name: "GAN NGONG AP CHAO", price: 320000, station: "KITCHEN", autoMod: true, modTitle: "Modify Gan Ngong Ap Chao" },
    { id: "st7", name: "TOM CHIEN CAY", price: 195000, station: "KITCHEN" },
    { id: "st8", name: "SO DIEP AP CHAO", price: 240000, station: "KITCHEN" },
    { id: "st9", name: "CHA CUA BIEN", price: 215000, station: "KITCHEN" },
    { id: "st10", name: "KHAI VI BO BA", price: 450000, station: "KITCHEN" },
    { id: "st11", name: "KHAI VI BO DOI", price: 320000, station: "KITCHEN" },
  ],
  SOUP_SALAD: [
    { id: "ss1", name: "SUP TRONG NGAY", price: 110000, station: "KITCHEN" },
    { id: "ss2", name: "SUP TOM HUM", price: 190000, station: "KITCHEN" },
    { id: "ss3", name: "SUP HANH TAY", price: 135000, station: "KITCHEN" },
    { id: "ss4", name: "SUP DAU XANH", price: 115000, station: "KITCHEN" },
    { id: "ss5", name: "SALAD CAESAR", price: 160000, station: "KITCHEN" },
    { id: "ss6", name: "SALAD CA NGU", price: 195000, station: "KITCHEN" },
    { id: "ss7", name: "SALAD XA LACH", price: 145000, station: "KITCHEN" },
    { id: "ss8", name: "SALAD WOLENSKY", price: 180000, station: "KITCHEN" },
  ],
  SHELLFISH: [
    { id: "sf1", name: "THIT CUA HOANG DE", price: 390000, station: "KITCHEN" },
    { id: "sf2", name: "HAU TUOI PHAP", price: 280000, station: "KITCHEN" },
    { id: "sf3", name: "TOM HUM LANH", price: 650000, station: "KITCHEN" },
    { id: "sf4", name: "THAP HAI SAN LON", price: 1450000, station: "KITCHEN" },
    { id: "sf5", name: "TOM SU HAP GUNG", price: 260000, station: "KITCHEN" },
    { id: "sf6", name: "NGHEU HAP SA", price: 175000, station: "KITCHEN" },
  ],
  FRESH_CATCH: [
    { id: "fc1", name: "TOM HUM & CA TUYET", price: 680000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "fc2", name: "CA HOI AP CHAO", price: 420000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "fc3", name: "CA TUYET NUONG BO", price: 560000, station: "KITCHEN" },
    { id: "fc4", name: "CA CHEM SOT CHANH", price: 390000, station: "KITCHEN" },
    { id: "fc5", name: "MUC ONG NUONG MUOI", price: 295000, station: "KITCHEN" },
  ],
  DRY_AGED: [
    { id: "da1", name: "BO TOMAHAWK", price: 1850000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "da2", name: "BO PORTERHOUSE", price: 1450000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "da3", name: "SUON BO MY U KHO", price: 1250000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "da4", name: "BO RIBEYE U KHO", price: 1150000, station: "KITCHEN", autoMod: true, hasTemp: true },
  ],
  STEAKS: [
    { id: "sk1", name: "THAN NOI ROSSINI", price: 980000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "sk2", name: "THAN NOI BO MY", price: 750000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "sk3", name: "THAN NGOAI NEW YORK", price: 720000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "sk4", name: "SUON CUU NUONG", price: 680000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "sk5", name: "BO WAGYU A5", price: 1650000, station: "KITCHEN", autoMod: true, hasTemp: true },
    { id: "sk6", name: "UC VIT AP CHAO", price: 460000, station: "KITCHEN", autoMod: true, hasTemp: true },
  ],
  SIDES: [
    { id: "sd1", name: "KHOAI TAY CHIEN", price: 95000, station: "KITCHEN" },
    { id: "sd2", name: "KHOAI TAY NGHIEN", price: 95000, station: "KITCHEN" },
    { id: "sd3", name: "MANG TAY NUONG", price: 125000, station: "KITCHEN" },
    { id: "sd4", name: "NAM XAO BO TOI", price: 115000, station: "KITCHEN" },
    { id: "sd5", name: "RAU BINA SOT KEM", price: 120000, station: "KITCHEN" },
    { id: "sd6", name: "BAP MY NUONG BO", price: 90000, station: "KITCHEN" },
    { id: "sd7", name: "COM CHIEN TOI", price: 85000, station: "KITCHEN" },
  ],
  ENHANCEMENTS: [
    { id: "en1", name: "SOT TIEU DEN", price: 45000, station: "KITCHEN" },
    { id: "en2", name: "SOT NAM TRUFFLE", price: 85000, station: "KITCHEN" },
    { id: "en3", name: "SOT VANG DO", price: 55000, station: "KITCHEN" },
    { id: "en4", name: "BO TOI THAO MOC", price: 45000, station: "KITCHEN" },
    { id: "en5", name: "THEM GAN NGONG", price: 280000, station: "KITCHEN" },
  ],
  DESSERTS: [
    { id: "ds1", name: "BANH KEM ALASKA", price: 220000, station: "KITCHEN" },
    { id: "ds2", name: "BANH SOCOLA CHAY", price: 185000, station: "KITCHEN" },
    { id: "ds3", name: "BANH PHOMAI NUONG", price: 175000, station: "KITCHEN" },
    { id: "ds4", name: "KEM SUNDAE", price: 155000, station: "KITCHEN" },
    { id: "ds5", name: "TRANG MIENG NGAY", price: 145000, station: "KITCHEN" },
    { id: "ds6", name: "KEM TUOI Y", price: 120000, station: "KITCHEN" },
    { id: "ds7", name: "KEM AFFOGATO", price: 135000, station: "KITCHEN" },
    { id: "ds8", name: "BANH MY BO NONG", price: 95000, station: "KITCHEN" },
    { id: "ds9", name: "BANH TAO NUONG", price: 165000, station: "KITCHEN" },
    { id: "ds10", name: "BANH TANG SINH NHAT", price: 0, station: "KITCHEN" },
  ],
  COFFEE_TEA: [
    { id: "ct1", name: "CA PHE DEN DA", price: 65000, station: "BAR" },
    { id: "ct2", name: "CA PHE SUA DA", price: 75000, station: "BAR" },
    { id: "ct3", name: "CAPPUCCINO", price: 85000, station: "BAR" },
    { id: "ct4", name: "LATTE NONG", price: 85000, station: "BAR" },
    { id: "ct5", name: "TRA DAO CAM SA", price: 80000, station: "BAR" },
    { id: "ct6", name: "TRA HOA CUC MAT ONG", price: 75000, station: "BAR" },
  ],
  NON_ALCOHOLIC: [
    { id: "na1", name: "NUOC SUOI LAVIE", price: 45000, station: "BAR" },
    { id: "na2", name: "NUOC KHOANG CO GA", price: 75000, station: "BAR" },
    { id: "na3", name: "COCA COLA", price: 55000, station: "BAR" },
    { id: "na4", name: "NUOC EP CAM TUOI", price: 85000, station: "BAR" },
    { id: "na5", name: "NUOC EP DUA HAU", price: 80000, station: "BAR" },
    { id: "na6", name: "CHANH TUYET DA XAY", price: 85000, station: "BAR" },
  ],
  ALCOHOLICS: [
    { id: "al1", name: "BIA HEINEKEN", price: 85000, station: "BAR" },
    { id: "al2", name: "BIA SAPPORO", price: 90000, station: "BAR" },
    { id: "al3", name: "WHISKY MACALLAN", price: 380000, station: "BAR" },
    { id: "al4", name: "GIN TONIC", price: 220000, station: "BAR" },
    { id: "al5", name: "MOJITO BAC HA", price: 195000, station: "BAR" },
  ],
  WINE: [
    { id: "wn1", name: "VANG DO PHAP (LY)", price: 260000, station: "BAR" },
    { id: "wn2", name: "VANG TRANG Y (LY)", price: 240000, station: "BAR" },
    { id: "wn3", name: "VANG DO MY (CHAI)", price: 1950000, station: "BAR" },
    { id: "wn4", name: "CHAMPAGNE (CHAI)", price: 2850000, station: "BAR" },
  ],
  BRUNCH_COCKTAIL: [
    { id: "bc1", name: "MIMOSA CAM", price: 190000, station: "BAR" },
    { id: "bc2", name: "BLOODY MARY", price: 210000, station: "BAR" },
    { id: "bc3", name: "APEROL SPRITZ", price: 220000, station: "BAR" },
    { id: "bc4", name: "ESPRESSO MARTINI", price: 230000, station: "BAR" },
  ],
};

// Modifier Groups matching Aloha POS PDF screenshots
export const MODIFIER_GROUPS = {
  SEAT_MOD: {
    id: "SEAT_MOD",
    label: "SEAT MOD",
    options: [
      "SEAT 1", "SEAT 2", "SEAT 3",
      "SEAT 4", "SEAT 5", "SEAT 6",
      "SEAT 7", "SEAT 8", "SEAT 9",
      "SEAT 10", "SEAT 11", "SEAT 12",
    ],
  },
  TEMP_MOD: {
    id: "TEMP_MOD",
    label: "COOK TEMP",
    options: [
      "BLUE RARE", "RARE", "M. RARE",
      "MEDIUM", "M. WELL", "WELL DONE",
    ],
  },
  FOOD_MOD: {
    id: "FOOD_MOD",
    label: "FOOD MOD",
    options: [
      "NO", "HOLD", "CUT",
      "CUT 1/2", "CUT 1/4", "SLICE",
      "SPILT 2", "SPILT 3", "ADD",
      "SEE SERVER", "LESS", "EXTRA",
      "SPICY", "CRISPY", "CHARRED",
      "SAUCE", "ON SIDE", "RG",
      "TO GO", "DON'T MAKE", "SHARE",
    ],
  },
};

// Discount / Comp Programs matching PDF Page 26
export const COMP_PROGRAMS = [
  { id: "disc10", label: "10% Discout", name: "10% Discount", rate: 0.10 },
  { id: "disc20", label: "20% Discount", name: "20% Discount", rate: 0.20 },
  { id: "marketing", label: "MARKETING", name: "MARKETING (100%)", rate: 1.00 },
  { id: "diplomat", label: "DIPLOMAT", name: "DIPLOMAT (15%)", rate: 0.15 },
  { id: "emp_bday", label: "EMP BIRTHDAY", name: "EMP BIRTHDAY (50%)", rate: 0.50 },
  { id: "band", label: "BAND COMPLIMENT", name: "BAND COMPLIMENT (100%)", rate: 1.00 },
  { id: "happy_hr", label: "HAPPY HOUR DRINK", name: "HAPPY HOUR (25%)", rate: 0.25 },
];

// Promo Programs
export const PROMO_PROGRAMS = [
  { id: "promo_vip", label: "VIP MEMBER 15%", name: "VIP MEMBER 15%", rate: 0.15 },
  { id: "promo_bank", label: "BANK CARD 10%", name: "BANK CARD 10%", rate: 0.10 },
  { id: "promo_lunch", label: "SET LUNCH 5%", name: "SET LUNCH 5%", rate: 0.05 },
];

// Payment methods matching PDF Page 18
export const PAYMENT_QUICK_AMOUNTS = [
  { label: "VND10000", amount: 10000 },
  { label: "VND20000", amount: 20000 },
  { label: "VND50000", amount: 50000 },
  { label: "VND100000", amount: 100000 },
  { label: "VND200000", amount: 200000 },
  { label: "VND500000", amount: 500000 },
];

export const PAYMENT_CARD_METHODS = [
  { id: "PAYOO_CARD", label: "Payoo Card", needsCard: true },
  { id: "PAYOO_QR", label: "Payoo QR", needsCard: false },
  { id: "MASTER", label: "MASTER", needsCard: true },
  { id: "DINERS", label: "DINERS", needsCard: true },
];

// 8 Appendices Demo Scenarios & Guided Steps
export const DEMO_SCENARIOS = [
  {
    id: "app1",
    short: "PL 1: Clock-In",
    title: "Phu luc 1: Cham cong vao ca & So do ban",
    steps: [
      { screen: "login", hint: "Nhap ma nhan vien 100 tren ban phim so, sau do nhan OK.", highlight: "[data-key='OK']" },
      { screen: "clockin", hint: "Kiem tra ten TESTING MANAGER, Job Code STORE MNGR va nhan nut Clock In.", highlight: "[data-action='clock-in']" },
      { screen: "floorplan", hint: "Hoan tat! Ban da vao man hinh So do ban GF DINING. Hay kham pha cac nut chuc nang ben phai.", highlight: null },
    ],
  },
  {
    id: "app2",
    short: "PL 2: Cash Drawer",
    title: "Phu luc 2: Gan nhan vien vao ngan keo tien",
    steps: [
      { screen: "floorplan", hint: "Tai so do ban, nhan nut MANAGER FUNCTION (mau cam o cot ben phai).", highlight: "[data-action='manager-func']" },
      { screen: "specialFunctions", hint: "Nhan chon nut Financial o giua man hinh.", highlight: "[data-action='open-financial']" },
      { screen: "financial", hint: "Nhan chon nut Cash Drawers o hang tren cung.", highlight: "[data-action='open-cash-drawers']" },
      { screen: "cashDrawers", hint: "Nhan nut Assign phia duoi cot Cash_1 Drawer 1 (hoac nhan Done neu da gan).", highlight: "[data-action='assign-drawer-1'], [data-action='drawer-done']" },
      { screen: "selectEmployee", hint: "Cham chon 100 TESTING MANAGER o cot trai, sau do nhan OK.", highlight: "[data-action='emp-ok']" },
    ],
  },
  {
    id: "app3",
    short: "PL 3: Goi mon",
    title: "Phu luc 3: Mo ban, nhap so khach & Goi mon (Modifiers)",
    steps: [
      { screen: "floorplan", hint: "Cham chon ban trong so 12 (Table 12) tren so do ban.", highlight: "[data-table='12']" },
      { screen: "guestCount", hint: "Nhap so luong khach (VD: 3) bang ban phim so va nhan OK.", highlight: "[data-action='guest-ok']" },
      { screen: "menu", hint: "Chon danh muc STARTERS -> cham TOM CHIEN CAY hoac GAN NGONG AP CHAO de thu man hinh Modifiers.", highlight: "[data-cat='STARTERS']" },
      { screen: "modifiers", hint: "Chon SEAT 1 -> chuyen sang FOOD MOD chon ghi chu (SPICY, ON SIDE...) -> nhan OK.", highlight: "[data-action='mod-ok']" },
    ],
  },
  {
    id: "app4",
    short: "PL 4: Gui Bep",
    title: "Phu luc 4: Gui order xuong Bep / Quay Bar",
    steps: [
      { screen: "menu", hint: "Ban 12 da co san mon chua gui (chu xanh duong). Nhan SEND ORDER o goc tren ben phai.", highlight: "[data-action='send-order']" },
      { screen: "menu-sent", hint: "Cac mon da chuyen sang MAU DEN (da in phieu Bep/Bar). Nhan bieu tuong Cai ban o goc tren trai de ve so do.", highlight: "[data-action='back-floor']" },
      { screen: "floorplan", hint: "Ban 12 da chuyen sang MAU XANH LA (dang phuc vu)!", highlight: "[data-table='12']" },
    ],
  },
  {
    id: "app5",
    short: "PL 5: Thanh toan",
    title: "Phu luc 5: In tam tinh & Thanh toan (Tien mat / The)",
    steps: [
      { screen: "menu", hint: "Nhan nut Close o goc duoi ben trai de vao man hinh Thanh toan (Payment).", highlight: "[data-action='open-payment']" },
      { screen: "payment", hint: "Thu nhan Print de in tam tinh, sau do nhan Cash de tra 1 phan (VD 1,000,000) va MASTER de tra phan con lai!", highlight: "[data-action='pay-cash']" },
      { screen: "cashKeypad", hint: "Nhap so tien khach dua bang ban phim so roi nhan OK.", highlight: "[data-action='pay-ok']" },
      { screen: "cardKeypad", hint: "Nhap so the (Card #) va nhan OK. Sau do nhan Close o giua man hinh de dong ban.", highlight: "[data-action='card-ok']" },
    ],
  },
  {
    id: "app6",
    short: "PL 6: Giam gia",
    title: "Phu luc 6: Ap dung giam gia / Chiet khau (Comp)",
    steps: [
      { screen: "menu", hint: "Nhan nut Close o goc duoi ben trai de mo man hinh Payment.", highlight: "[data-action='open-payment']" },
      { screen: "payment", hint: "Nhan tab Comp o goc tren ben phai, sau do chon 20% Discount de xem hoa don tru chiet khau.", highlight: "[data-paytab='comp']" },
    ],
  },
  {
    id: "app7",
    short: "PL 7: Chuyen ban",
    title: "Phu luc 7: Chuyen ban (Transfer Table 12 -> 11)",
    steps: [
      { screen: "menu", hint: "Nhan nut Transfer o thanh cong cu duoi cung ben trai.", highlight: "[data-action='start-transfer']" },
      { screen: "selectEmployee", hint: "Chon nhan vien tiep nhan (100 TESTING MANAGER) va nhan OK.", highlight: "[data-action='emp-ok']" },
      { screen: "transferTab", hint: "Nhap so ban moi can chuyen toi (VD: 11) va nhan OK.", highlight: "[data-action='tab-ok']" },
      { screen: "transferXfers", hint: "Cham the Table 12 - 11 trong muc - Xfers -, sau do nhan nut New Order o goc duoi trai.", highlight: "[data-action='xfer-new-order']" },
      { screen: "transferTableNum", hint: "Nhap lai so ban moi (11) va nhan OK.", highlight: "[data-action='tnum-ok']" },
      { screen: "guestCount", hint: "Xac nhan so khach (# Guests) va nhan OK de hoan tat chuyen sang Ban 11!", highlight: "[data-action='guest-ok']" },
    ],
  },
  {
    id: "app8",
    short: "PL 8: Tach Bill",
    title: "Phu luc 8: Repeat / Quantity / Delete / Add & Split Check",
    steps: [
      { screen: "menu", hint: "Thu cac nut Repeat, Quantity, Delete, Add o thanh duoi, hoac nhan Split o thanh tren cung de tach hoa don theo ghe!", highlight: "[data-action='open-split']" },
      { screen: "splitChecks", hint: "Nhan Add o goc duoi trai de tao Check 2, Check 3 -> cham chon cac mon SEAT 2 roi cham vao cot Check 2 -> nhan OK.", highlight: "[data-action='split-add']" },
    ],
  },
];
