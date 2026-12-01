/**
 * Doventra Solution - Complete Interactive Features & State Engine
 * Includes Full Multi-Category / Collection SPA Engine, Cart Drawer, RFQ Modal, Live Search
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  // ==========================================
  // Comprehensive Enterprise Hardware Catalog
  // ==========================================
  const catalog = [
    // --- Displays & Monitors ---
    {
      id: 'p1',
      title: 'LG 50UL3Q-E signage display Digital signage flat panel 50" LED Wi-Fi 350 cd/m² 4K Ultra HD Black WebOS 16/7',
      sku: '50UL3Q-E',
      brand: 'LG',
      category: 'monitors-displays',
      subcategory: 'Digital Signage',
      price: 465.99,
      comparePrice: 589.00,
      image: '/assets/images/tE2I4PBw5Ua_2cc4YAQyUw.c-m_23674a2b-a4fd-4560-a63a-7283a240c4cd.jpg',
      specs: '50" | 3840 x 2160 (UHD) | 16:9 | 60Hz | 350 cd/m²',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p2',
      title: 'LG 55UL3Q-E signage display Digital signage flat panel 55" LED Wi-Fi 350 cd/m² 4K Ultra HD Black 16/7',
      sku: '55UL3Q-E',
      brand: 'LG',
      category: 'monitors-displays',
      subcategory: 'Digital Signage',
      price: 512.70,
      comparePrice: 649.00,
      image: '/assets/images/z-oi6glYaEyQwvsAypCAXg.c-m_5fc542ad-5f2b-4739-9e79-495e242d0034.jpg',
      specs: '55" | 3840 x 2160 (UHD) | 16:9 | 60Hz | 350 cd/m²',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p3',
      title: 'LG 55UH7Q-E signage display Digital signage flat panel 55" LED 700 cd/m² 4K Ultra HD Black WebOS 24/7',
      sku: '55UH7Q-E',
      brand: 'LG',
      category: 'monitors-displays',
      subcategory: 'High Brightness Displays',
      price: 1131.31,
      comparePrice: 1399.00,
      image: '/assets/images/hww4Je4SOEmTpP7yvTdhTQ.c-m.jpg',
      specs: '55" | 3840 x 2160 (UHD) | 16:9 | 60Hz | 700 cd/m² 24/7 Run',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p4',
      title: 'LG 55UL5Q-M signage display Digital signage flat panel 55" LED Wi-Fi 500 cd/m² 4K Ultra HD Black WebOS 24/7',
      sku: '55UL5Q-M',
      brand: 'LG',
      category: 'monitors-displays',
      subcategory: 'Digital Signage',
      price: 540.95,
      comparePrice: 680.00,
      image: '/assets/images/d837qnS_hkuqroJtsdKsyA.c-m.jpg',
      specs: '55" | 3840 x 2160 (UHD) | 16:9 | 60Hz | 500 cd/m²',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p5',
      title: 'DELL Pro 65 Plus P6524QT Interactive flat panel 64.53" LCD 350 cd/m² 4K Ultra HD Black Touchscreen',
      sku: 'DELL-P6524QT',
      brand: 'DELL',
      category: 'monitors-displays',
      subcategory: 'Interactive Whiteboards',
      price: 3362.35,
      comparePrice: 3899.00,
      image: '/assets/images/bNEpX_NVIE6f--YJWn4Rkg.c-m.jpg',
      specs: '64.53" Touchscreen | 4K UHD | 20-point touch | Anti-glare',
      stock: 'FACTORY SEALED',
      featured: true
    },
    {
      id: 'p6',
      title: 'LG 65UL3Q-E signage display Digital signage flat panel 65" LED Wi-Fi 350 cd/m² 4K Ultra HD Black WebOS 16/7',
      sku: '65UL3Q-E',
      brand: 'LG',
      category: 'monitors-displays',
      subcategory: 'Digital Signage',
      price: 715.39,
      comparePrice: 890.00,
      image: '/assets/images/2k6qwIJi5U2idOE2tUEYXw.c-m.jpg',
      specs: '65" | 3840 x 2160 (UHD) | 16:9 | 60Hz | 350 cd/m²',
      stock: 'IN STOCK',
      featured: true
    },

    // --- Networking Equipment & Connectivity ---
    {
      id: 'p8',
      title: 'AddOn Networks QSFP-100G-LR-S-CW29-AO network transceiver module Fiber optic 100000 Mbit/s QSFP28 1290 nm',
      sku: 'QSFP-100G-LR-SCW29AO',
      brand: 'AddOn',
      category: 'networking-and-connectivity-solutions',
      subcategory: 'Transceivers & Optics',
      price: 1613.88,
      comparePrice: 1950.00,
      image: '/assets/images/image_35.png',
      specs: '100Gbps | QSFP28 | Singlemode Fiber | 10km Reach',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p11',
      title: 'Cisco Catalyst 9300 48-Port PoE+ Managed Gigabit Switch Network Essentials',
      sku: 'C9300-48P-E',
      brand: 'Cisco',
      category: 'networking-and-connectivity-solutions',
      subcategory: 'Network Switches',
      price: 3450.00,
      comparePrice: 4100.00,
      image: '/assets/images/image_35.png',
      specs: '48x 1G PoE+ (437W) | StackWise-480 | Modular Uplinks | Layer 3',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p14',
      title: 'HPE Aruba Networking CX 6300M 24-port SFP+ and 4-port SFP56 Switch High-Performance Layer 3',
      sku: 'JL658A',
      brand: 'HPE Aruba',
      category: 'networking-and-connectivity-solutions',
      subcategory: 'Network Switches',
      price: 4890.00,
      comparePrice: 5600.00,
      image: '/assets/images/image_35.png',
      specs: '24x 1/10G SFP+ | 4x 1/10/25/50G SFP56 | Modular Power | VSF Stacking',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p15',
      title: 'Extreme Networks 5520-24X Network Switch Managed L2/L3 24x 10Gb SFP+ with 100Gb Uplinks',
      sku: '5520-24X',
      brand: 'Extreme Networks',
      category: 'networking-and-connectivity-solutions',
      subcategory: 'Network Switches',
      price: 3120.00,
      comparePrice: 3800.00,
      image: '/assets/images/image_35.png',
      specs: '24x 10G SFP+ | 4x 100G QSFP28 | ExtremeXOS / VOSS Universal Hardware',
      stock: 'IN STOCK',
      featured: false
    },
    {
      id: 'p16',
      title: 'Juniper Networks EX4400-48MXP Multi-Gigabit Ethernet Switch 48-Port PoE++ Cloud-Ready',
      sku: 'EX4400-48MXP',
      brand: 'Juniper',
      category: 'networking-and-connectivity-solutions',
      subcategory: 'Power Over Ethernet Switches',
      price: 4950.00,
      comparePrice: 5750.00,
      image: '/assets/images/image_35.png',
      specs: '36x 100M/1/2.5GbE PoE++ | 12x 100M/1/2.5/5/10GbE PoE++ | 100G Uplinks',
      stock: 'FACTORY SEALED',
      featured: false
    },
    {
      id: 'p17',
      title: 'Fortinet FortiGate 100F Enterprise Network Security Hardware Firewall Appliance',
      sku: 'FG-100F',
      brand: 'Fortinet',
      category: 'networking-and-connectivity-solutions',
      subcategory: 'Hardware Firewalls',
      price: 2490.00,
      comparePrice: 2950.00,
      image: '/assets/images/image_35.png',
      specs: '1 Gbps Threat Protection | 10 Gbps Firewall | Dual 10GE SFP+ Slots | ASIC SOC4',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Computers & Laptops ---
    {
      id: 'p13',
      title: 'Lenovo ThinkPad P16 Gen 2 Mobile Workstation 16" Intel Core i7-13700HX 32GB 1TB RTX A2000',
      sku: '21FA001KUS',
      brand: 'Lenovo',
      category: 'computers',
      subcategory: 'Business Laptops',
      price: 2199.00,
      comparePrice: 2699.00,
      image: '/assets/images/image_38_1.png',
      specs: '16" WQXGA 165Hz | i7-13700HX | 32GB DDR5 | 1TB NVMe | RTX A2000 8GB',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p18',
      title: 'Dell Precision 7680 16" Mobile Workstation Intel Core i9-13950HX 64GB 2TB RTX 4000 Ada',
      sku: 'PRECISION-7680-MAX',
      brand: 'DELL',
      category: 'computers',
      subcategory: 'Mobile Workstations',
      price: 3899.00,
      comparePrice: 4500.00,
      image: '/assets/images/image_38_1.png',
      specs: '16" UHD+ OLED | i9-13950HX 24-Core | 64GB DDR5 | 2TB Gen4 | RTX 4000 Ada 12GB',
      stock: 'FACTORY SEALED',
      featured: false
    },
    {
      id: 'p19',
      title: 'HP ZBook Fury 16 G10 Mobile Workstation Intel Core i7 32GB 1TB RTX 3500 Ada Windows 11 Pro',
      sku: '8B028UT#ABA',
      brand: 'HP',
      category: 'computers',
      subcategory: 'Business Laptops',
      price: 2850.00,
      comparePrice: 3400.00,
      image: '/assets/images/image_38_1.png',
      specs: '16" WUXGA | i7-13850HX | 32GB RAM | 1TB SSD | RTX 3500 Ada 12GB',
      stock: 'IN STOCK',
      featured: false
    },
    {
      id: 'p20',
      title: 'Dell OptiPlex 7010 Micro Desktop PC Intel Core i7-13700T 16GB RAM 512GB NVMe Windows 11 Pro',
      sku: 'OPT-7010-MFF',
      brand: 'DELL',
      category: 'computers',
      subcategory: 'Desktop Computers',
      price: 949.00,
      comparePrice: 1150.00,
      image: '/assets/images/image_38_1.png',
      specs: 'Ultra-compact MFF | Core i7-13700T 16-Core | 16GB DDR5 | 512GB SSD | WiFi 6E',
      stock: 'IN STOCK',
      featured: false
    },
    {
      id: 'p21',
      title: 'Lenovo ThinkCentre M90a Gen 3 All-in-One PC 23.8" FHD Intel Core i7 16GB 512GB SSD',
      sku: '11VF0033US',
      brand: 'Lenovo',
      category: 'computers',
      subcategory: 'All-in-One Computers',
      price: 1399.00,
      comparePrice: 1680.00,
      image: '/assets/images/image_38_1.png',
      specs: '23.8" FHD IPS | Core i7-12700 | 16GB DDR4 | 512GB NVMe | RGBIR 5MP Camera',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Servers & Server Management ---
    {
      id: 'p9',
      title: 'Dell PowerEdge R750xs 2U Rack Server 2x Intel Xeon Silver 4314 64GB RAM PERC H755 8-Bay SFF',
      sku: 'PE-R750XS-01',
      brand: 'DELL',
      category: 'servers-and-server-management',
      subcategory: 'Rack Servers',
      price: 4299.00,
      comparePrice: 4950.00,
      image: '/assets/images/image_48.png',
      specs: '2U Rack | 2x Xeon Silver 4314 16C | 64GB DDR4 | Dual 800W Redundant PSU',
      stock: 'FACTORY SEALED',
      featured: true
    },
    {
      id: 'p10',
      title: 'HPE ProLiant DL380 Gen10 2U Rack Server Intel Xeon Gold 5218 32GB RAM P408i-a 8SFF',
      sku: 'HPE-DL380-G10',
      brand: 'HPE',
      category: 'servers-and-server-management',
      subcategory: 'Rack Servers',
      price: 3850.00,
      comparePrice: 4400.00,
      image: '/assets/images/image_48.png',
      specs: '2U Rack | Xeon Gold 5218 16C | 32GB DDR4 | Smart Array P408i-a 2GB',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p22',
      title: 'Lenovo ThinkSystem SR650 V2 2U Rack Server Intel Xeon Silver 4310 32GB RAM 8x 2.5" Hot-Swap',
      sku: '7Z73A04JNA',
      brand: 'Lenovo',
      category: 'servers-and-server-management',
      subcategory: 'Rack Servers',
      price: 3690.00,
      comparePrice: 4250.00,
      image: '/assets/images/image_48.png',
      specs: '2U Rack | Xeon Silver 4310 12C | 32GB TruDDR4 | RAID 9350-8i | Dual 750W PSU',
      stock: 'IN STOCK',
      featured: false
    },
    {
      id: 'p23',
      title: 'Cisco UCS C220 M6 1U Rack Server 2x Intel Xeon Silver 4314 64GB RAM 10x SFF Bays',
      sku: 'UCSC-C220-M6S',
      brand: 'Cisco',
      category: 'servers-and-server-management',
      subcategory: 'Rack Servers',
      price: 3950.00,
      comparePrice: 4600.00,
      image: '/assets/images/image_48.png',
      specs: '1U Rack High-Density | 2x Xeon 4314 | 64GB DDR4 | Cisco 12G SAS RAID',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Power Infrastructure / UPS ---
    {
      id: 'p12',
      title: 'APC Smart-UPS On-Line SRT 3000VA 120V 2U Rackmount/Tower Extended Run LCD',
      sku: 'SRT3000RMXLA',
      brand: 'APC',
      category: 'ups-power-supplies',
      subcategory: 'Rackmount UPS',
      price: 2680.00,
      comparePrice: 3100.00,
      image: '/assets/images/image_44_1.png',
      specs: '3000VA / 2700W | Double-Conversion Online | 2U Rack/Tower | SmartSlot Network Card',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p24',
      title: 'APC Smart-UPS X 1500VA Rack/Tower LCD 120V with Network Management Card',
      sku: 'SMX1500RM2UNC',
      brand: 'APC',
      category: 'ups-power-supplies',
      subcategory: 'Rackmount UPS',
      price: 1150.00,
      comparePrice: 1390.00,
      image: '/assets/images/image_44_1.png',
      specs: '1500VA / 1200W | Line-Interactive | 2U Rack/Tower | Pre-installed AP9641 Card',
      stock: 'IN STOCK',
      featured: false
    },
    {
      id: 'p25',
      title: 'Eaton 9PX 2000VA 1800W 120V 2U Rack/Tower Online Double Conversion UPS',
      sku: '9PX2000RT',
      brand: 'Eaton',
      category: 'ups-power-supplies',
      subcategory: 'Rackmount UPS',
      price: 1750.00,
      comparePrice: 2100.00,
      image: '/assets/images/image_44_1.png',
      specs: '2000VA / 1800W | ABM Battery Technology | Graphical LCD | Energy Star V2.0',
      stock: 'FACTORY SEALED',
      featured: false
    },
    {
      id: 'p26',
      title: 'APC NetShelter Metered Rack PDU 120V/20A (24) 5-20R Receptacles 10ft Cord',
      sku: 'AP7802B',
      brand: 'APC',
      category: 'ups-power-supplies',
      subcategory: 'Power Distribution Units (PDUs)',
      price: 495.00,
      comparePrice: 590.00,
      image: '/assets/images/image_44_1.png',
      specs: '0U Vertical Rack PDU | 120V 20A Input | Local Current Monitoring Display',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Storage & Memory ---
    {
      id: 'p27',
      title: 'Samsung PM9A3 3.84TB NVMe PCIe 4.0 x4 Enterprise U.2 2.5" Solid State Drive',
      sku: 'MZQL23T8HCLS-00A07',
      brand: 'Samsung',
      category: 'storage-memory',
      subcategory: 'Enterprise SSDs',
      price: 489.00,
      comparePrice: 590.00,
      image: '/assets/images/image_44_1.png',
      specs: '3.84TB U.2 NVMe | Read 6,900 MB/s | Write 4,100 MB/s | Power Loss Protection',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p28',
      title: 'Seagate Exos X20 20TB Enterprise 7200 RPM SATA 6Gb/s 3.5" Internal Hard Drive 256MB Cache',
      sku: 'ST20000NM007D',
      brand: 'Seagate',
      category: 'storage-memory',
      subcategory: 'Enterprise Hard Drives',
      price: 349.00,
      comparePrice: 420.00,
      image: '/assets/images/image_44_1.png',
      specs: '20TB Capacity | 7200 RPM | 2.5M-hr MTBF | FastFormat (512e/4Kn) | Helium Sealed',
      stock: 'IN STOCK',
      featured: false
    },
    {
      id: 'p29',
      title: 'Synology DiskStation DS1821+ 8-Bay NAS Storage Enclosure AMD Ryzen Quad-Core',
      sku: 'DS1821+',
      brand: 'Synology',
      category: 'storage-memory',
      subcategory: 'NAS Storage Systems',
      price: 1029.00,
      comparePrice: 1199.00,
      image: '/assets/images/image_44_1.png',
      specs: '8 Drive Bays (Expandable to 18) | Ryzen V1500B | Dual M.2 NVMe Cache Slots | PCIe Gen3',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Printers & Copiers ---
    {
      id: 'p30',
      title: 'HP LaserJet Enterprise M608dn High-Speed Workgroup Monochrome Laser Printer Duplex',
      sku: 'K0Q18A#BGJ',
      brand: 'HP',
      category: 'printers-copiers-fax-machines',
      subcategory: 'Laser Printers',
      price: 1299.00,
      comparePrice: 1550.00,
      image: '/assets/images/image_33.png',
      specs: 'Up to 65 ppm | Automatic Duplex | HP Sure Start Security | 650-sheet input',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p31',
      title: 'Zebra ZT411 Industrial Thermal Transfer Barcode Label Printer 203 dpi USB Ethernet Bluetooth',
      sku: 'ZT41142-T010000Z',
      brand: 'Zebra',
      category: 'printers-copiers-fax-machines',
      subcategory: 'Label & Barcode Printers',
      price: 1199.00,
      comparePrice: 1420.00,
      image: '/assets/images/image_33.png',
      specs: '4.09" Print Width | 14 ips Speed | Color Touch Display | All-metal Enclosure',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Communications & Collaboration ---
    {
      id: 'p7',
      title: 'HP Poly CCX 600 Business Media Phone with Open SIP with Power Supply',
      sku: '84C17AA#ABA',
      brand: 'HP',
      category: 'communications-1',
      subcategory: 'VoIP Media Phones',
      price: 628.62,
      comparePrice: 749.00,
      image: '/assets/images/9RSWg12IZUKgrcnI4Ro5BQ.c-m.jpg',
      specs: '7" Touchscreen | Integrated Wi-Fi & Bluetooth | HD Voice | Acoustic Clarity',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p32',
      title: 'Poly Studio X50 4K All-in-One Video Bar with TC8 Touch Controller for Medium Rooms',
      sku: '2200-86270-001',
      brand: 'Poly',
      category: 'communications-1',
      subcategory: 'Video Conferencing Systems',
      price: 2790.00,
      comparePrice: 3250.00,
      image: '/assets/images/9RSWg12IZUKgrcnI4Ro5BQ.c-m.jpg',
      specs: '4K UltraHD Camera | Auto Framing & Speaker Tracking | Dual Screen Support | Next-Gen Audio',
      stock: 'IN STOCK',
      featured: false
    },

    // --- Computer Accessories ---
    {
      id: 'p33',
      title: 'Lenovo ThinkPad Universal Thunderbolt 4 Enterprise Docking Station 100W PD Dual 4K 60Hz',
      sku: '40B00135US',
      brand: 'Lenovo',
      category: 'computer-accessories',
      subcategory: 'Docking Stations',
      price: 289.00,
      comparePrice: 349.00,
      image: '/assets/images/image_37.png',
      specs: 'Thunderbolt 4 / USB4 | 100W Dynamic Power Delivery | 2x DP 1.4, 1x HDMI 2.1 | Gigabit LAN',
      stock: 'IN STOCK',
      featured: true
    },
    {
      id: 'p34',
      title: 'Logitech MX Master 3S Wireless Performance Mouse 8K DPI Quiet Clicks Darkfield Sensor',
      sku: '910-006557',
      brand: 'Logitech',
      category: 'computer-accessories',
      subcategory: 'Keyboards & Mice',
      price: 99.99,
      comparePrice: 119.00,
      image: '/assets/images/image_37.png',
      specs: '8,000 DPI Glass Tracking | MagSpeed Electromagnetic Scroll | Bluetooth & Logi Bolt',
      stock: 'IN STOCK',
      featured: false
    }
  ];

  // ==========================================
  // Category Metadata Dictionary
  // ==========================================
  const categoryMetadata = {
    'computers': {
      title: 'Computers, Laptops & Mobile Workstations',
      icon: '/assets/images/Computer_Laptop.svg',
      count: '1,890+ Hardware Items Available',
      desc: 'Source business laptops, high-performance mobile workstations, space-saving all-in-one PCs, and micro desktops from Lenovo, Dell, HP, and Acer with open volume pricing and net payment terms.',
      subcategories: ['All', 'Business Laptops', 'Mobile Workstations', 'Desktop Computers', 'All-in-One Computers', 'Thin Clients']
    },
    'laptop': {
      title: 'Enterprise Business Laptops & Notebooks',
      icon: '/assets/images/Computer_Laptop.svg',
      count: '950+ Laptops in Stock',
      desc: 'Commercial-grade laptops built for business durability, enterprise manageability, and multi-day battery life.',
      subcategories: ['All', 'Business Laptops', 'Mobile Workstations', 'Convertible 2-in-1', 'Rugged Laptops']
    },
    'monitors-displays': {
      title: 'Monitors, Digital Signage & Commercial Displays',
      icon: '/assets/images/Monitors_and_displays.svg',
      count: '1,420+ Commercial Displays Available',
      desc: 'High-brightness digital signage flat panels, interactive touch whiteboards, desktop computer monitors, and video wall systems from LG, Dell, Samsung, and ViewSonic.',
      subcategories: ['All', 'Digital Signage', 'High Brightness Displays', 'Interactive Whiteboards', 'Computer Monitors', 'Mounts & Stands']
    },
    'displays': {
      title: 'Commercial Displays & Video Wall Screens',
      icon: '/assets/images/Monitors_and_displays.svg',
      count: '820+ Displays Ready for Deployment',
      desc: '24/7 continuous operation commercial displays, 4K ultra-HD digital signage, and modular video wall panels.',
      subcategories: ['All', 'Digital Signage', 'High Brightness Displays', 'Interactive Whiteboards']
    },
    'networking-and-connectivity-solutions': {
      title: 'Networking Equipment & Enterprise Connectivity',
      icon: '/assets/images/Networking_Hub.svg',
      count: '3,840+ Active Network Components',
      desc: 'Enterprise Layer 2/3 managed switches, PoE+ multi-gigabit hardware, optical transceivers, enterprise firewalls, and routers from Cisco, HPE Aruba, Extreme, Juniper, and AddOn Networks.',
      subcategories: ['All', 'Network Switches', 'Power Over Ethernet Switches', 'Transceivers & Optics', 'Hardware Firewalls', 'Wireless Access Points']
    },
    'network-switches': {
      title: 'Managed & Unmanaged Network Switches',
      icon: '/assets/images/Networking_Hub.svg',
      count: '1,960+ Switches in Stock',
      desc: 'Core, distribution, and access layer switches supporting 1G, 10G, 25G, 40G, and 100G wire-speed switching.',
      subcategories: ['All', 'Network Switches', 'Power Over Ethernet Switches', 'Multi-Gigabit Switches']
    },
    'ups-power-supplies': {
      title: 'Power Infrastructure for IT and Data Centers',
      icon: '/assets/images/Power_Enterprise.svg',
      count: '1,280+ Power Protection Systems',
      desc: 'Uninterruptible power supply (UPS) units, double-conversion online systems, rack PDUs, and extended-run replacement battery packs from APC by Schneider Electric, Eaton, and CyberPower.',
      subcategories: ['All', 'Rackmount UPS', 'Power Distribution Units (PDUs)', 'Tower UPS', 'Replacement Batteries']
    },
    'servers-and-server-management': {
      title: 'Servers & Server Architecture Infrastructure',
      icon: '/assets/images/Servers_Server_Management.svg',
      count: '1,150+ Enterprise Server Configurations',
      desc: 'Factory-sealed 1U, 2U, and 4U rack servers, tower servers, processors, memory modules, and RAID storage controllers from Dell PowerEdge, HPE ProLiant, Lenovo ThinkSystem, and Cisco UCS.',
      subcategories: ['All', 'Rack Servers', 'Tower Servers', 'Blade Servers', 'Server Processors', 'Server Memory']
    },
    'printers-copiers-fax-machines': {
      title: 'Printers, Copiers & Enterprise Document Solutions',
      icon: '/assets/images/Printers.svg',
      count: '910+ Printing Solutions',
      desc: 'High-volume workgroup laser printers, industrial thermal barcode label printers, multifunction all-in-ones, and genuine OEM toner supplies from HP, Zebra, Canon, and Brother.',
      subcategories: ['All', 'Laser Printers', 'Label & Barcode Printers', 'Multifunction Copiers', 'OEM Toners']
    },
    'storage-memory': {
      title: 'Enterprise Data Storage & High-Speed Memory',
      icon: '/assets/images/Storage_Memory.svg',
      count: '2,650+ Enterprise Storage Products',
      desc: 'Data center NVMe U.2/M.2 SSDs, high-capacity enterprise SAS hard drives, network attached storage (NAS) systems, and tape storage from Samsung, Seagate, Micron, and Synology.',
      subcategories: ['All', 'Enterprise SSDs', 'Enterprise Hard Drives', 'NAS Storage Systems', 'Server Memory (RAM)']
    },
    'computer-accessories': {
      title: 'Computer Accessories & Workspace Peripherals',
      icon: '/assets/images/Computer_Accessories.svg',
      count: '4,100+ Commercial Accessories',
      desc: 'Thunderbolt 4 / USB-C docking stations, commercial keyboards, ergonomic mice, KVM switches, adapter dongles, and security cables from Lenovo, Dell, Logitech, and StarTech.',
      subcategories: ['All', 'Docking Stations', 'Keyboards & Mice', 'KVM Switches', 'Cables & Adapters']
    },
    'communications-1': {
      title: 'Unified Communications & Video Collaboration',
      icon: '/assets/images/Communications.svg',
      count: '890+ UC Solutions',
      desc: 'Open SIP VoIP media business phones, 4K all-in-one conference video bars, meeting room touch controllers, and audio conferencing bridges from Poly, Yealink, Cisco, and Logitech.',
      subcategories: ['All', 'VoIP Media Phones', 'Video Conferencing Systems', 'Audio Conferencing', 'Headsets']
    },
    'all': {
      title: 'Shop All Enterprise Hardware & Products',
      icon: '/assets/images/Group_82_49c28376-2d52-46df-84e1-de326e701cdf.svg',
      count: '32,000+ Active Hardware Catalog Products',
      desc: 'Browse our complete catalog of certified IT hardware for data center, enterprise campus, and branch office deployments with verified lead times and manufacturer warranties.',
      subcategories: ['All', 'Network Switches', 'Business Laptops', 'Rack Servers', 'Digital Signage', 'Rackmount UPS', 'Enterprise SSDs']
    }
  };

  // ==========================================
  // Shopping Cart & Enterprise Checkout Engine
  // ==========================================
  let cart = [];
  try {
    const saved = localStorage.getItem('doventra_cart');
    if (saved) cart = JSON.parse(saved);
  } catch (e) {
    cart = [];
  }

  // Pre-seed cart with demo item if empty for immediate visual fidelity
  if (cart.length === 0) {
    cart.push({
      id: 'p1',
      title: 'LG 50UL3Q-E signage display 50" LED 4K UHD WebOS 16/7',
      sku: '50UL3Q-E',
      price: 465.99,
      image: '/assets/images/tE2I4PBw5Ua_2cc4YAQyUw.c-m_23674a2b-a4fd-4560-a63a-7283a240c4cd.jpg',
      quantity: 2
    });
    saveCart();
  }

  function saveCart() {
    try {
      localStorage.setItem('doventra_cart', JSON.stringify(cart));
    } catch (e) {}
    renderCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const freeShippingThreshold = 2500;
    const progressPct = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
    const amountNeeded = Math.max(0, freeShippingThreshold - subtotal);

    // Update Header Badges
    document.querySelectorAll('.cart-count-badge, .cart-icon-count, .cart-bubble, .header__icon--cart .cart-count').forEach(el => {
      el.textContent = totalItems;
    });

    const cartTrigger = document.querySelector('a[href="/cart"], .header-cart, .cart-button');
    if (cartTrigger) {
      let badge = cartTrigger.querySelector('.cart-custom-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-count-badge cart-custom-badge';
        cartTrigger.style.position = 'relative';
        cartTrigger.appendChild(badge);
      }
      badge.textContent = totalItems;
    }

    const drawerItemsContainer = document.getElementById('cart-drawer-items-list');
    const drawerSubtotal = document.getElementById('cart-drawer-subtotal');
    const drawerTotal = document.getElementById('cart-drawer-total');
    const drawerShippingText = document.getElementById('cart-shipping-desc');
    const drawerProgressBar = document.getElementById('cart-progress-fill-bar');

    if (drawerItemsContainer) {
      if (cart.length === 0) {
        drawerItemsContainer.innerHTML = `
          <div class="cart-empty-state">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:46px; height:auto; margin:0 auto 14px; display:block; opacity:0.9;" />
            <div class="cart-empty-title">Your Procurement Cart is Empty</div>
            <div class="cart-empty-desc">Explore our catalog or upload your Bill of Materials (BOM) for volume pricing.</div>
            <button class="cart-checkout-btn" style="background:#0D35A5;" onclick="closeCartDrawer()">Continue Browsing</button>
          </div>
        `;
      } else {
        drawerItemsContainer.innerHTML = cart.map(item => `
          <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.title}" onerror="this.src='/assets/images/image_48.png'">
            <div class="cart-item-details">
              <div class="cart-item-name">${item.title}</div>
              <div style="font-size:11px;color:#6b7280;margin-bottom:4px;">SKU: ${item.sku}</div>
              <div class="cart-item-price">$${item.price.toFixed(2)}</div>
              <div class="cart-item-controls">
                <div class="cart-qty-picker">
                  <button class="cart-qty-btn" onclick="updateItemQty('${item.id}', -1)">-</button>
                  <span class="cart-qty-num">${item.quantity}</span>
                  <button class="cart-qty-btn" onclick="updateItemQty('${item.id}', 1)">+</button>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">Remove</button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }

    if (drawerSubtotal) drawerSubtotal.textContent = `$${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (drawerTotal) drawerTotal.textContent = `$${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (drawerProgressBar) drawerProgressBar.style.width = `${progressPct}%`;
    if (drawerShippingText) {
      if (amountNeeded <= 0) {
        drawerShippingText.innerHTML = `&#10004; <strong>Congratulations!</strong> You qualify for <strong>Free Standard Freight Shipping</strong>.`;
      } else {
        drawerShippingText.innerHTML = `Add <strong>$${amountNeeded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong> more to qualify for <strong>Free Standard Shipping</strong> over $2,500.`;
      }
    }
  }

  window.updateItemQty = function (id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== id);
      showToast('Item Removed', `${item.title.slice(0, 30)}... removed from cart`, 'info');
    }
    saveCart();
  };

  window.removeFromCart = function (id) {
    const item = cart.find(i => i.id === id);
    cart = cart.filter(i => i.id !== id);
    if (item) showToast('Item Removed', `${item.title.slice(0, 30)}... removed`, 'info');
    saveCart();
  };

  window.addToCart = function (productObj) {
    const existing = cart.find(i => i.id === productObj.id);
    if (existing) {
      existing.quantity += (productObj.quantity || 1);
    } else {
      cart.push({
        id: productObj.id,
        title: productObj.title,
        sku: productObj.sku,
        price: productObj.price,
        image: productObj.image,
        quantity: productObj.quantity || 1
      });
    }
    saveCart();
    showToast('Added to Cart', `${productObj.title.slice(0, 35)}...`, 'success');
    openCartDrawer();
  };

  // ==========================================
  // Cart Drawer & Checkout Modal Setup
  // ==========================================
  function setupCartDrawer() {
    let backdrop = document.querySelector('.cart-drawer-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'cart-drawer-backdrop';
      backdrop.onclick = closeCartDrawer;
      document.body.appendChild(backdrop);
    }

    let drawer = document.getElementById('doventra-cart-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'doventra-cart-drawer';
      drawer.className = 'cart-drawer';
      drawer.innerHTML = `
        <div class="cart-drawer-header">
          <h3 class="cart-drawer-title">Enterprise Cart</h3>
          <button class="cart-drawer-close" onclick="closeCartDrawer()">&times;</button>
        </div>
        <div class="cart-shipping-bar">
          <div id="cart-shipping-desc" class="cart-shipping-text">
            Add $2,500 for Free Shipping
          </div>
          <div class="cart-progress-track">
            <div id="cart-progress-fill-bar" class="cart-progress-fill"></div>
          </div>
        </div>
        <div id="cart-drawer-items-list" class="cart-drawer-items"></div>
        <div class="cart-drawer-footer">
          <div class="cart-summary-row">
            <span>Subtotal</span>
            <span id="cart-drawer-subtotal" style="font-weight:600;">$0.00</span>
          </div>
          <div class="cart-summary-row">
            <span>Estimated Shipping</span>
            <span style="color:#10B981;font-weight:600;">Calculated at Next Step</span>
          </div>
          <div class="cart-summary-row total">
            <span>Estimated Total</span>
            <span id="cart-drawer-total">$0.00</span>
          </div>
          <button class="cart-checkout-btn" style="background:#353FA3; display:flex; align-items:center; justify-content:center; gap:8px;" onclick="startSupportCheckout()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            Proceed to Checkout via Live Chat
          </button>
          <div style="font-size:11px; color:#6B7280; text-align:center; margin:6px 0 10px;">
            🔒 Order confirmation, invoice &amp; payment instructions are completed directly with support via Live Chat.
          </div>
          <button class="cart-quote-btn" onclick="openQuoteModalForCart()">Request Bulk RFQ for this Cart</button>
        </div>
      `;
      document.body.appendChild(drawer);
    }

    // Checkout Modal
    let checkoutModal = document.getElementById('checkout-modal-backdrop');
    if (!checkoutModal) {
      checkoutModal = document.createElement('div');
      checkoutModal.id = 'checkout-modal-backdrop';
      checkoutModal.className = 'quote-modal-backdrop';
      checkoutModal.innerHTML = `
        <div class="quote-modal" style="max-width:680px;">
          <div class="quote-modal-header" style="background:#353FA3; display:flex; align-items:center; gap:14px;">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:36px; height:auto; filter:brightness(0) invert(1);" />
            <div style="flex:1;">
              <h3 style="margin:0; font-size:18px; color:#FFFFFF;">DoventraSolution &bull; Enterprise B2B Checkout</h3>
              <p style="margin:2px 0 0; font-size:12px; color:rgba(255,255,255,0.85);">Direct factory dispatch order placement with Net 30 or payment terms.</p>
            </div>
            <button class="quote-modal-close" onclick="closeCheckoutModal()">&times;</button>
          </div>
          <div class="quote-modal-body">
            <form id="enterprise-checkout-form" onsubmit="submitCheckoutOrder(event)">
              <div class="quote-form-grid">
                <div class="quote-form-field">
                  <label>Authorized Contact Name *</label>
                  <input type="text" name="name" required placeholder="e.g. Michael Vance">
                </div>
                <div class="quote-form-field">
                  <label>Business Email *</label>
                  <input type="email" name="email" required placeholder="e.g. mvance@enterprise.com">
                </div>
                <div class="quote-form-field">
                  <label>Company / Organization *</label>
                  <input type="text" name="company" required placeholder="e.g. Apex Global Tech">
                </div>
                <div class="quote-form-field">
                  <label>Phone Number *</label>
                  <input type="tel" name="phone" required placeholder="e.g. (315) 555-0182">
                </div>
              </div>

              <div class="quote-form-grid">
                <div class="quote-form-field">
                  <label>Purchase Order (PO) Number</label>
                  <input type="text" name="poNumber" placeholder="e.g. PO-2026-4401">
                </div>
                <div class="quote-form-field">
                  <label>Payment Terms / Method *</label>
                  <select name="paymentMethod">
                    <option value="Net 30 Enterprise Terms">Net 30 Enterprise Invoicing</option>
                    <option value="Corporate Credit Card">Corporate Credit Card (Visa/MC/Amex)</option>
                    <option value="Wire Transfer / ACH">Wire Transfer / ACH</option>
                  </select>
                </div>
              </div>

              <div class="quote-form-field" style="margin-bottom:18px;">
                <label>Shipping / Receiving Facility Address *</label>
                <textarea name="shippingAddress" rows="2" required placeholder="Street address, Dock/Suite #, City, State, ZIP"></textarea>
              </div>

              <div id="checkout-order-summary" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:14px;margin-bottom:18px;font-size:13px;">
                <!-- Filled dynamically -->
              </div>

              <button type="submit" id="btn-submit-order" class="cart-checkout-btn" style="background:#0D35A5;">
                Place Enterprise Order & Generate Invoice
              </button>
            </form>
          </div>
        </div>
      `;
      document.body.appendChild(checkoutModal);
    }

    document.querySelectorAll('a[href="/cart"], .cart-link, [data-cart-drawer-trigger]').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openCartDrawer();
      });
    });
  }

  window.openCartDrawer = function () {
    const drawer = document.getElementById('doventra-cart-drawer');
    const backdrop = document.querySelector('.cart-drawer-backdrop');
    if (drawer) drawer.classList.add('active');
    if (backdrop) backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeCartDrawer = function () {
    const drawer = document.getElementById('doventra-cart-drawer');
    const backdrop = document.querySelector('.cart-drawer-backdrop');
    if (drawer) drawer.classList.remove('active');
    if (backdrop) backdrop.classList.remove('active');
    document.body.style.overflow = '';
  };

  window.startSupportCheckout = function (singleItem) {
    if (typeof closeCartDrawer === 'function') closeCartDrawer();
    if (typeof closeProductDetailModal === 'function') closeProductDetailModal();
    if (typeof closeCheckoutModal === 'function') closeCheckoutModal();

    let itemsList = [];
    let totalAmount = 0;

    if (singleItem) {
      const qty = singleItem.quantity || 1;
      const price = singleItem.price || 0;
      totalAmount = price * qty;
      itemsList.push(`• ${qty}x ${singleItem.title} (SKU: ${singleItem.sku || 'N/A'}) - $${(price * qty).toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
    } else if (cart && cart.length > 0) {
      totalAmount = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
      itemsList = cart.map(i => `• ${i.quantity}x ${i.title} (SKU: ${i.sku || 'N/A'}) - $${(i.price * i.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
    } else {
      itemsList.push('• General Hardware Purchase Inquiry');
    }

    const message = `Hello! I would like to purchase the following hardware:\n${itemsList.join('\n')}\n\nEstimated Total: $${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}\nPlease provide payment and delivery instructions.`;

    if (window.smartsupp) {
      try {
        smartsupp('variables', {
          order_intent: 'Checkout Purchase',
          order_total: '$' + totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 }),
          order_items: itemsList.join(' | ')
        });
        smartsupp('chat:open');
        smartsupp('chat:message', message);
      } catch (err) {
        console.warn('[Smartsupp Checkout Error]', err);
      }
    }

    if (typeof showToast === 'function') {
      showToast('Connecting to Support', 'Opening Live Chat with our sales specialist to complete your purchase...', 'success');
    }
  };

  // Ensure any checkout trigger routes directly to Live Support chat
  window.openCheckoutModal = window.startSupportCheckout;

  window.closeCheckoutModal = function () {
    const modal = document.getElementById('checkout-modal-backdrop');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  // Real Backend Connected Checkout Submission
  window.submitCheckoutOrder = async function (e) {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('btn-submit-order');
    btn.disabled = true;
    btn.textContent = 'Processing Order with Factory Backend...';

    const formData = new FormData(form);
    const orderPayload = {
      name: formData.get('name'),
      email: formData.get('email'),
      company: formData.get('company'),
      phone: formData.get('phone'),
      poNumber: formData.get('poNumber'),
      paymentMethod: formData.get('paymentMethod'),
      shippingAddress: formData.get('shippingAddress'),
      items: cart
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const result = await res.json();

      if (result.success) {
        closeCheckoutModal();
        cart = [];
        saveCart();
        showToast('Order Placed Successfully!', `Order #${result.orderId} recorded in backend. Dispatch underway.`, 'success');
        alert(`Order Confirmed! \nOrder ID: ${result.orderId}\nPayment Terms: ${result.order.paymentMethod}\nStatus: ${result.order.status}\n\nYour order has been recorded in the backend. You can verify it in the Admin Portal at /admin.`);
      } else {
        showToast('Order Error', result.error || 'Failed to place order.', 'error');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      showToast('Network Error', 'Check server connection.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Place Enterprise Order & Generate Invoice';
    }
  };

  // ==========================================
  // Request Enterprise Quote Modal
  // ==========================================
  function setupQuoteModal() {
    let backdrop = document.getElementById('quote-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'quote-modal-backdrop';
      backdrop.className = 'quote-modal-backdrop';
      backdrop.innerHTML = `
        <div class="quote-modal">
          <div class="quote-modal-header" style="background:#353FA3; display:flex; align-items:center; gap:14px;">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:36px; height:auto; filter:brightness(0) invert(1);" />
            <div style="flex:1;">
              <h3 style="margin:0; font-size:18px; color:#FFFFFF;">DoventraSolution &bull; Request Enterprise Hardware Quote</h3>
              <p style="margin:2px 0 0; font-size:12px; color:rgba(255,255,255,0.85);">Guaranteed response in 4-8 business hours with volume discounting &amp; lead times.</p>
            </div>
            <button class="quote-modal-close" onclick="closeQuoteModal()">&times;</button>
          </div>
          <div class="quote-modal-body">
            <form id="enterprise-rfq-form" onsubmit="submitQuoteForm(event)">
              <div class="quote-form-grid">
                <div class="quote-form-field">
                  <label>Full Name *</label>
                  <input type="text" name="name" required placeholder="e.g. John Miller">
                </div>
                <div class="quote-form-field">
                  <label>Business Email *</label>
                  <input type="email" name="email" required placeholder="e.g. jmiller@enterprise.com">
                </div>
                <div class="quote-form-field">
                  <label>Company Name *</label>
                  <input type="text" name="company" required placeholder="e.g. Acme Technologies Inc.">
                </div>
                <div class="quote-form-field">
                  <label>Phone Number *</label>
                  <input type="tel" name="phone" required placeholder="e.g. (315) 555-0199">
                </div>
              </div>

              <div class="quote-form-field" style="margin-bottom:16px;">
                <label>Project Urgency / Deployment Timeline</label>
                <select name="urgency">
                  <option value="immediate">Immediate (Need stock within 48-72 hours)</option>
                  <option value="2weeks">Next 2-4 Weeks</option>
                  <option value="planning">Budget Planning / Next Quarter</option>
                </select>
              </div>

              <div class="quote-form-field" style="margin-bottom:16px;">
                <label>Hardware Specifications, Part Numbers, or BOM Details *</label>
                <textarea id="quote-modal-details" name="details" rows="3" required placeholder="List manufacturer part numbers (SKUs), quantities, or project requirements..."></textarea>
              </div>

              <div class="quote-form-field">
                <label>Upload BOM File (.xlsx, .csv, .pdf)</label>
                <div class="modal-dropzone" id="modal-bom-dropzone" onclick="document.getElementById('modal-bom-file-input').click()">
                  <div style="font-size:24px;margin-bottom:6px;">&#128196;</div>
                  <div style="font-size:13px;font-weight:600;color:#0D35A5;" id="modal-dropzone-text">Click to choose or drag BOM sheet here</div>
                  <div style="font-size:11px;color:#6b7280;margin-top:2px;">Supported: CSV, Excel XLSX, PDF (Max 25MB)</div>
                  <input type="file" id="modal-bom-file-input" style="display:none;" onchange="handleModalFileSelect(event)">
                </div>
              </div>

              <button type="submit" class="cart-checkout-btn" style="background:#0D35A5;margin-top:8px;">Submit RFQ to Hardware Specialist</button>
            </form>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }

    document.querySelectorAll('a[href*="quote"], .btn-quote, .request-quote-button, [data-quote-trigger]').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openQuoteModal();
      });
    });
  }

  window.openQuoteModal = function (prefillNotes) {
    const backdrop = document.getElementById('quote-modal-backdrop');
    if (backdrop) {
      if (prefillNotes) {
        const txt = document.getElementById('quote-modal-details');
        if (txt) txt.value = prefillNotes;
      }
      backdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeQuoteModal = function () {
    const backdrop = document.getElementById('quote-modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  window.openQuoteModalForCart = function () {
    closeCartDrawer();
    const itemsList = cart.map(i => `${i.quantity}x ${i.title} (SKU: ${i.sku})`).join('\n');
    openQuoteModal(`Bulk RFQ for Cart items:\n${itemsList}`);
  };

  let attachedBomFile = null;

  window.handleModalFileSelect = function (e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (evt) {
        attachedBomFile = {
          name: file.name,
          size: file.size,
          data: evt.target.result // Base64 data URL
        };
        document.getElementById('modal-dropzone-text').innerHTML = `&#10004; Attached: <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)`;
      };
      reader.readAsDataURL(file);
    }
  };

  // Real Backend Connected RFQ Submission
  window.submitQuoteForm = async function (e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Transmitting RFQ to Hardware Backend...';

    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      company: formData.get('company'),
      phone: formData.get('phone'),
      urgency: formData.get('urgency'),
      details: formData.get('details'),
      fileName: attachedBomFile ? attachedBomFile.name : null,
      fileData: attachedBomFile ? attachedBomFile.data : null
    };

    try {
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();

      if (result.success) {
        closeQuoteModal();
        showToast('Quote Request Received', `Assigned ID: ${result.quoteId}. Sourcing underway.`, 'success');
        form.reset();
        attachedBomFile = null;
        document.getElementById('modal-dropzone-text').textContent = 'Click to choose or drag BOM sheet here';
        alert(`RFQ Confirmed!\n\nReference: ${result.quoteId}\nStatus: ${result.status}\n\nYour BOM specifications have been logged to the backend system. An IT hardware specialist will respond within 4-8 business hours.\n\nYou can track this RFQ anytime in the Admin Portal at /admin.`);
      } else {
        showToast('Submission Error', result.error || 'Failed to submit quote.', 'error');
      }
    } catch (err) {
      console.error('RFQ error:', err);
      showToast('Network Error', 'Please check server connection.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Submit RFQ to Hardware Specialist';
    }
  };

  // Connect Homepage BOM multi-step form to backend
  function setupHomepageBomForm() {
    const homeForm = document.querySelector('.multi-step-form, #bom-section form');
    if (!homeForm) return;

    homeForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const submitBtn = homeForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting BOM...';
      }

      const fd = new FormData(homeForm);
      const payload = {
        name: fd.get('name') || fd.get('contact[name]') || 'Enterprise Lead',
        email: fd.get('email') || fd.get('contact[email]') || '',
        company: fd.get('company') || fd.get('contact[company]') || 'Commercial Account',
        phone: fd.get('phone') || fd.get('contact[phone]') || '',
        urgency: fd.get('urgency') || 'immediate',
        details: fd.get('details') || fd.get('contact[body]') || 'BOM Homepage Form Submission'
      };

      try {
        const res = await fetch('/api/rfq', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (result.success) {
          showToast('BOM Submitted', `Assigned ${result.quoteId}. IT Specialist assigned.`, 'success');
          alert(`BOM Received!\nReference ID: ${result.quoteId}\nStatus: ${result.status}\nTrack in /admin`);
          homeForm.reset();
        }
      } catch (err) {
        console.error('BOM submission error:', err);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit BOM Sheet';
        }
      }
    });
  }

  // Connect Footer Newsletter Form to backend
  function setupNewsletterForm() {
    const forms = document.querySelectorAll('form[action*="contact"], .footer-block__newsletter form, .email-signup-form');
    forms.forEach(f => {
      f.addEventListener('submit', async function (e) {
        e.preventDefault();
        const input = f.querySelector('input[type="email"]');
        if (!input || !input.value) return;

        try {
          const res = await fetch('/api/newsletter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: input.value })
          });
          const result = await res.json();
          if (result.success) {
            showToast('Subscribed!', result.message, 'success');
            input.value = '';
          }
        } catch (err) {
          console.error('Newsletter error:', err);
        }
      });
    });
  }

  // ==========================================
  // Live Instant Search with Dropdown
  // ==========================================
  function setupLiveSearch() {
    const searchInputs = document.querySelectorAll('input[type="search"], .search-form__input, .search__input, input[name="q"]');
    
    searchInputs.forEach(input => {
      const container = input.closest('form') || input.parentElement;
      container.style.position = 'relative';

      let dropdown = container.querySelector('.search-results-dropdown');
      if (!dropdown) {
        dropdown = document.createElement('div');
        dropdown.className = 'search-results-dropdown';
        container.appendChild(dropdown);
      }

      input.addEventListener('input', function (e) {
        const query = e.target.value.trim().toLowerCase();
        if (query.length < 2) {
          dropdown.classList.remove('active');
          dropdown.innerHTML = '';
          return;
        }

        const matches = catalog.filter(p => 
          p.title.toLowerCase().includes(query) ||
          p.sku.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
        ).slice(0, 6);

        if (matches.length === 0) {
          dropdown.innerHTML = `
            <div style="padding:16px;text-align:center;color:#6b7280;font-size:13px;">
              No exact product match for "<strong>${query}</strong>".<br>
              <a href="javascript:void(0)" onclick="openQuoteModal('Part inquiry: ${query}')" style="color:#0D35A5;font-weight:600;display:inline-block;margin-top:6px;">Submit RFQ for this Part Number &rarr;</a>
            </div>
          `;
        } else {
          dropdown.innerHTML = matches.map(p => `
            <a class="search-result-item" href="javascript:void(0)" onclick="openProductQuickView('${p.id}')">
              <img src="${p.image}" alt="${p.title}" onerror="this.src='/assets/images/image_48.png'">
              <div class="search-result-info">
                <div class="search-result-title">${p.title}</div>
                <div class="search-result-sku">SKU: ${p.sku} &bull; Brand: ${p.brand}</div>
              </div>
              <div class="search-result-price">$${p.price.toFixed(2)}</div>
            </a>
          `).join('') + `
            <div style="padding:10px 16px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:right;">
              <span style="font-size:12px;color:#0D35A5;font-weight:600;cursor:pointer;" onclick="openQuoteModal('Custom search request: ' + '${query}')">Can't find a part? Request Quote &rarr;</span>
            </div>
          `;
        }
        dropdown.classList.add('active');
      });

      document.addEventListener('click', function (e) {
        if (!container.contains(e.target)) {
          dropdown.classList.remove('active');
        }
      });
    });
  }

  // ==========================================
  // DEDICATED CATEGORY / COLLECTION PAGE ENGINE
  // ==========================================
  function setupCollectionNavigation() {
    // Intercept clicks on any collection link
    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href*="/collections/"]');
      if (link) {
        const href = link.getAttribute('href');
        // Ignore external links
        if (href.startsWith('http') && !href.includes(window.location.host)) return;
        
        e.preventDefault();
        const handle = href.replace(/^.*\/collections\//, '').split('?')[0].replace(/\/$/, '');
        showCollectionPage(handle);
      }

      // Also intercept Home links and Logo
      const homeLink = e.target.closest('a[href="/"], .header__heading-link, .logo-link');
      if (homeLink) {
        const href = homeLink.getAttribute('href');
        if (href === '/' || href === '') {
          e.preventDefault();
          showHomePage();
        }
      }
    });

    // Handle browser Back / Forward history buttons
    window.addEventListener('popstate', function () {
      const pathname = window.location.pathname;
      if (pathname.includes('/collections/')) {
        const handle = pathname.replace(/^.*\/collections\//, '').split('?')[0].replace(/\/$/, '');
        showCollectionPage(handle, false);
      } else {
        showHomePage(false);
      }
    });

    // Initial load check
    const currentPath = window.location.pathname;
    if (currentPath.includes('/collections/')) {
      const handle = currentPath.replace(/^.*\/collections\//, '').split('?')[0].replace(/\/$/, '');
      showCollectionPage(handle, false);
    }
  }

  function resolveCategoryKey(handle) {
    if (!handle || handle === 'all' || handle === 'all-products') return 'all';
    
    // Map specific subcategory handles to parent category keys
    if (handle.includes('computer') || handle.includes('laptop') || handle.includes('desktop') || handle.includes('workstation') || handle.includes('tablet')) {
      return 'computers';
    }
    if (handle.includes('monitor') || handle.includes('display') || handle.includes('projector') || handle.includes('television') || handle.includes('whiteboard')) {
      return 'monitors-displays';
    }
    if (handle.includes('network') || handle.includes('switch') || handle.includes('firewall') || handle.includes('router') || handle.includes('modem') || handle.includes('transceiver') || handle.includes('poe')) {
      return 'networking-and-connectivity-solutions';
    }
    if (handle.includes('ups') || handle.includes('power') || handle.includes('pdu') || handle.includes('battery')) {
      return 'ups-power-supplies';
    }
    if (handle.includes('server') || handle.includes('barebones')) {
      return 'servers-and-server-management';
    }
    if (handle.includes('printer') || handle.includes('copier') || handle.includes('toner') || handle.includes('fax')) {
      return 'printers-copiers-fax-machines';
    }
    if (handle.includes('storage') || handle.includes('memory') || handle.includes('backup') || handle.includes('ssd') || handle.includes('hard-drive')) {
      return 'storage-memory';
    }
    if (handle.includes('accessori') || handle.includes('dock') || handle.includes('cable') || handle.includes('mount')) {
      return 'computer-accessories';
    }
    if (handle.includes('communication') || handle.includes('phone') || handle.includes('audio') || handle.includes('conferenc') || handle.includes('av-')) {
      return 'communications-1';
    }
    return 'all';
  }

  window.showCollectionPage = function (handle, updateHistory = true) {
    const catKey = resolveCategoryKey(handle);
    const meta = categoryMetadata[catKey] || categoryMetadata['all'];
    const friendlyName = meta.title.split(',')[0];

    // Filter products for this category
    let products = catKey === 'all' ? catalog : catalog.filter(p => p.category === catKey);
    if (products.length === 0) products = catalog; // Fallback to catalog

    // Extract unique brands for filter sidebar
    const brands = [...new Set(products.map(p => p.brand))];

    // 1. Hide all homepage-specific sections
    const homepageSectionIds = [
      'shopify-section-template--34414558380285__new_banner_section_4qKC9H',
      'shopify-section-template--34414558380285__stats_section_HWifad',
      'shopify-section-template--34414558380285__partner_logos_section_KmVmEr',
      'shopify-section-template--34414558380285__hardware_collection_przbqK',
      'shopify-section-template--34414558380285__it_infrastructure_solutions_8qKdYN',
      'shopify-section-template--34414558380285__products_collection_section_r4RRaK',
      'shopify-section-template--34414558380285__supply_chain_section_7Dpcg8',
      'shopify-section-template--34414558380285__corporate_features_section_MVEr3T',
      'shopify-section-template--34414558380285__process_steps_section_H6UP6L',
      'shopify-section-template--34414558380285__bom_form_section_eVeFmq'
    ];

    homepageSectionIds.forEach(sid => {
      const el = document.getElementById(sid);
      if (el) el.style.display = 'none';
    });

    // 2. Ensure collection container exists inside MainContent
    let mainContent = document.getElementById('MainContent');
    if (!mainContent) mainContent = document.body;

    let colView = document.getElementById('collection-page-view');
    if (!colView) {
      colView = document.createElement('div');
      colView.id = 'collection-page-view';
      mainContent.prepend(colView);
    }
    colView.style.display = 'block';

    // 3. Render Collection Page Markup
    colView.innerHTML = `
      <div class="collection-page-wrapper">
        <!-- Breadcrumbs -->
        <div class="collection-breadcrumbs">
          <a href="/" onclick="event.preventDefault(); showHomePage();">Home</a>
          <span class="separator">/</span>
          <a href="/collections/all" onclick="event.preventDefault(); showCollectionPage('all');">Hardware Collections</a>
          <span class="separator">/</span>
          <span class="current">${friendlyName}</span>
        </div>

        <!-- Category Hero Banner -->
        <div class="collection-hero-banner">
          <div class="collection-hero-content">
            <div class="collection-hero-badge">
              <span>&#9881; Certified OEM Hardware</span> &bull; <span>${meta.count}</span>
            </div>
            <h1 class="collection-hero-title">${meta.title}</h1>
            <p class="collection-hero-desc">${meta.desc}</p>
          </div>
          <img class="collection-hero-icon" src="${meta.icon}" alt="${meta.title}" onerror="this.style.display='none'">
        </div>

        <!-- Subcategory Filter Pills -->
        <div class="subcategory-pills-bar">
          ${meta.subcategories.map((sub, idx) => `
            <button class="subcategory-pill ${idx === 0 ? 'active' : ''}" onclick="filterBySubcategory(this, '${sub}', '${catKey}')">
              ${sub}
            </button>
          `).join('')}
        </div>

        <!-- Main Collection Layout (Sidebar + Grid) -->
        <div class="collection-main-layout">
          <!-- Filter Sidebar -->
          <aside class="collection-sidebar">
            <div class="filter-group">
              <div class="filter-group-title">Availability</div>
              <ul class="filter-options-list">
                <li>
                  <label class="filter-checkbox-label">
                    <input type="checkbox" checked onchange="filterProductsGrid('${catKey}')">
                    <span>In Stock (Ready to Ship)</span>
                  </label>
                </li>
                <li>
                  <label class="filter-checkbox-label">
                    <input type="checkbox" checked onchange="filterProductsGrid('${catKey}')">
                    <span>Factory Sealed OEM</span>
                  </label>
                </li>
              </ul>
            </div>

            <div class="filter-group">
              <div class="filter-group-title">Manufacturer / Brand</div>
              <ul class="filter-options-list" id="sidebar-brands-filter">
                ${brands.map(b => `
                  <li>
                    <label class="filter-checkbox-label">
                      <input type="checkbox" checked value="${b}" onchange="filterProductsGrid('${catKey}')">
                      <span>${b}</span>
                    </label>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="filter-group">
              <div class="filter-group-title">Procurement SLA</div>
              <ul class="filter-options-list">
                <li style="font-size:12px;color:#4b5563;line-height:1.4;">
                  &#10004; Standard 1-3 Business Days Delivery<br>
                  &#10004; Net 30 Terms for Qualified Accounts<br>
                  &#10004; Manufacturer Direct Warranty
                </li>
              </ul>
            </div>

            <button class="btn-quick-quote" style="width:100%;margin-top:14px;" onclick="openQuoteModal('Bulk RFQ for: ${friendlyName}')">
              Request Custom RFQ
            </button>
          </aside>

          <!-- Products Area -->
          <div class="collection-content-area">
            <!-- Toolbar -->
            <div class="collection-toolbar">
              <div class="collection-results-count" id="collection-results-counter">
                Showing ${products.length} Products
              </div>
              <div class="collection-toolbar-actions">
                <span style="font-size:13px;color:#6b7280;">Sort By:</span>
                <select class="collection-sort-select" onchange="sortCollectionProducts(this.value, '${catKey}')">
                  <option value="featured">Featured / Best Value</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Product Name A-Z</option>
                </select>
              </div>
            </div>

            <!-- Products Grid -->
            <div class="collection-products-grid" id="collection-grid-container">
              ${renderProductCardsMarkup(products)}
            </div>

            <!-- Sourcing RFQ Banner at bottom -->
            <div class="collection-rfq-banner">
              <h4>Need a specific part number, high-density config, or custom Bill of Materials (BOM)?</h4>
              <p>Our dedicated IT procurement specialists negotiate directly with Tier-1 distributors to fulfill complex enterprise hardware orders.</p>
              <div style="display:flex;justify-content:center;gap:12px;">
                <button class="cart-checkout-btn" style="width:auto;padding:12px 28px;margin:0;" onclick="openQuoteModal('Custom BOM upload request for: ' + '${friendlyName}')">
                  Submit Your BOM / RFQ Sheet
                </button>
                <a href="tel:+13159304535" class="btn-quick-quote" style="display:inline-flex;align-items:center;padding:12px 20px;text-decoration:none;">
                  Call (315) 930-4535
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // 4. Update Browser History URL
    if (updateHistory) {
      history.pushState({ page: 'collection', handle: handle }, '', '/collections/' + handle);
    }

    // 5. Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.showHomePage = function (updateHistory = true) {
    // Hide collection view
    const colView = document.getElementById('collection-page-view');
    if (colView) colView.style.display = 'none';

    // Show all homepage sections
    const homepageSectionIds = [
      'shopify-section-template--34414558380285__new_banner_section_4qKC9H',
      'shopify-section-template--34414558380285__stats_section_HWifad',
      'shopify-section-template--34414558380285__partner_logos_section_KmVmEr',
      'shopify-section-template--34414558380285__hardware_collection_przbqK',
      'shopify-section-template--34414558380285__it_infrastructure_solutions_8qKdYN',
      'shopify-section-template--34414558380285__products_collection_section_r4RRaK',
      'shopify-section-template--34414558380285__supply_chain_section_7Dpcg8',
      'shopify-section-template--34414558380285__corporate_features_section_MVEr3T',
      'shopify-section-template--34414558380285__process_steps_section_H6UP6L',
      'shopify-section-template--34414558380285__bom_form_section_eVeFmq'
    ];

    homepageSectionIds.forEach(sid => {
      const el = document.getElementById(sid);
      if (el) el.style.display = 'block';
    });

    if (updateHistory) {
      history.pushState({ page: 'home' }, '', '/');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function renderProductCardsMarkup(items) {
    if (items.length === 0) {
      return `
        <div style="grid-column:1/-1;padding:60px 20px;text-align:center;background:#fff;border-radius:8px;border:1px solid #e5e7eb;">
          <h3 style="font-size:18px;color:#111827;margin-bottom:8px;">No products match current filter criteria</h3>
          <p style="color:#6b7280;font-size:14px;margin-bottom:16px;">Try adjusting your filters or request an enterprise quote for specific SKUs.</p>
          <button class="cart-checkout-btn" style="width:auto;padding:10px 24px;" onclick="openQuoteModal('Sourcing request for unlisted part')">Request Quote</button>
        </div>
      `;
    }

    return items.map(p => `
      <div class="custom-product-card" data-id="${p.id}" style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <span style="background:${p.stock === 'IN STOCK' ? '#d1fae5' : '#e0e7ff'};color:${p.stock === 'IN STOCK' ? '#065f46' : '#1e40af'};font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px;">
              ${p.stock}
            </span>
            <span style="font-size:11px;font-weight:600;color:#6b7280;">SKU: ${p.sku}</span>
          </div>
          <div style="text-align:center;padding:12px;background:#fff;border-radius:6px;margin-bottom:12px;height:180px;display:flex;align-items:center;justify-content:center;">
            <img src="${p.image}" alt="${p.title}" onclick="openProductDetailModal('${p.sku}')" style="max-height:160px;max-width:100%;object-fit:contain;cursor:pointer;" title="Click to view full specifications & datasheet" onerror="this.src='/assets/images/image_48.png'">
          </div>
          <div style="font-size:11px;font-weight:700;color:#0D35A5;text-transform:uppercase;margin-bottom:4px;">${p.brand}</div>
          <h4 onclick="openProductDetailModal('${p.sku}')" style="font-size:14px;font-weight:600;color:#111827;line-height:1.4;margin:0 0 8px 0;height:40px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;cursor:pointer;" title="Click to view full specifications & datasheet">
            ${p.title}
          </h4>
          <div style="font-size:12px;color:#6b7280;margin-bottom:12px;line-height:1.3;">${p.specs}</div>
        </div>
        <div>
          <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:14px;">
            <span style="font-size:20px;font-weight:800;color:#0D35A5;">$${p.price.toFixed(2)}</span>
            ${p.comparePrice ? `<span style="font-size:13px;color:#9ca3af;text-decoration:line-through;">$${p.comparePrice.toFixed(2)}</span>` : ''}
          </div>
          <div class="custom-card-actions">
            <button class="btn-add-cart" onclick="addToCart({ id: '${p.id}', title: '${escapeStr(p.title)}', sku: '${p.sku}', price: ${p.price}, image: '${p.image}' })">
              Add to Cart
            </button>
            <button class="btn-quick-quote" onclick="openQuoteModal('Quote inquiry for SKU: ${p.sku} (${escapeStr(p.title)})')">
              RFQ
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  window.filterBySubcategory = function (btn, subName, catKey) {
    document.querySelectorAll('.subcategory-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    let items = catKey === 'all' ? catalog : catalog.filter(p => p.category === catKey);
    if (subName !== 'All') {
      items = items.filter(p => p.subcategory && p.subcategory.toLowerCase().includes(subName.toLowerCase()));
    }

    const grid = document.getElementById('collection-grid-container');
    const counter = document.getElementById('collection-results-counter');
    if (grid) grid.innerHTML = renderProductCardsMarkup(items);
    if (counter) counter.textContent = `Showing ${items.length} Products`;
  };

  window.filterProductsGrid = function (catKey) {
    const selectedBrands = Array.from(document.querySelectorAll('#sidebar-brands-filter input:checked')).map(i => i.value);
    let items = catKey === 'all' ? catalog : catalog.filter(p => p.category === catKey);

    if (selectedBrands.length > 0) {
      items = items.filter(p => selectedBrands.includes(p.brand));
    }

    const grid = document.getElementById('collection-grid-container');
    const counter = document.getElementById('collection-results-counter');
    if (grid) grid.innerHTML = renderProductCardsMarkup(items);
    if (counter) counter.textContent = `Showing ${items.length} Products`;
  };

  window.sortCollectionProducts = function (sortType, catKey) {
    let items = catKey === 'all' ? [...catalog] : catalog.filter(p => p.category === catKey);
    
    if (sortType === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sortType === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sortType === 'name') {
      items.sort((a, b) => a.title.localeCompare(b.title));
    }

    const grid = document.getElementById('collection-grid-container');
    if (grid) grid.innerHTML = renderProductCardsMarkup(items);
  };

  function escapeStr(str) {
    return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
  }

  // ==========================================
  // Quick View Modal
  // ==========================================
  window.openProductQuickView = function (id) {
    const product = catalog.find(p => p.id === id);
    if (!product) return;
    openQuoteModal(`Product Specification Inquiry:\nProduct: ${product.title}\nSKU: ${product.sku}\nUnit Price: $${product.price.toFixed(2)}`);
  };

  // ==========================================
  // Toast Notification System
  // ==========================================
  function setupToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  }

  window.showToast = function (title, message, type = 'info') {
    setupToastContainer();
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    
    let icon = '&#128172;';
    if (type === 'success') icon = '&#10004;';
    if (type === 'error') icon = '&#9888;';

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastSlideOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  // ==========================================
  // Header Sticky Scroll Effect
  // ==========================================
  const siteHeader = document.getElementById('site-header');
  window.addEventListener('scroll', function () {
    if (siteHeader) {
      if (window.scrollY > 30) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    }
  });

  // ==========================================
  // Initialize Everything
  // ==========================================
  setupCartDrawer();
  setupQuoteModal();
  setupLiveSearch();
  setupHomepageBomForm();
  setupNewsletterForm();
  setupCollectionNavigation();
  renderCart();

  console.log('Doventra Solution interactive SPA & Collection engine loaded successfully.');
});


  // ==========================================
  // DoventraSolution - Account & Client Portal Modal
  // ==========================================
  window.openAccountModal = function(mode = 'login') {
    let backdrop = document.getElementById('account-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'account-modal-backdrop';
      backdrop.className = 'quote-modal-backdrop';
      document.body.appendChild(backdrop);
    }

    backdrop.innerHTML = `
      <div class="account-modal-card">
        <div class="account-modal-header">
          <button class="account-modal-close" onclick="closeAccountModal()">&times;</button>
          <img src="/branding/logo-dark.svg" alt="DoventraSolution" class="brand-logo-img" />
          <h3>${mode === 'login' ? 'Corporate Account Sign In' : 'Create Enterprise Account'}</h3>
          <p>${mode === 'login' ? 'Access volume pricing, Net 30 invoices, and dedicated rep quotes.' : 'Register your organization for contract pricing and procurement terms.'}</p>
        </div>
        <div class="account-modal-body">
          <form onsubmit="handleAccountSubmit(event, '${mode}')">
            ${mode === 'register' ? `
              <div class="account-form-group">
                <label>Company / Organization Name *</label>
                <input type="text" name="company" required placeholder="e.g. Apex Global Solutions Inc." />
              </div>
              <div class="account-form-group">
                <label>Full Name *</label>
                <input type="text" name="name" required placeholder="e.g. Michael Vance" />
              </div>
            ` : ''}
            <div class="account-form-group">
              <label>Corporate Email *</label>
              <input type="email" name="email" required placeholder="e.g. procurement@company.com" />
            </div>
            <div class="account-form-group">
              <label>Password *</label>
              <input type="password" name="password" required placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" />
            </div>
            <button type="submit" class="account-submit-btn">
              ${mode === 'login' ? 'Sign In to Client Portal' : 'Register Corporate Account'}
            </button>
          </form>
          <div class="account-switch-text">
            ${mode === 'login' 
              ? `Need a corporate account? <a href="javascript:void(0)" onclick="openAccountModal('register')">Register here</a>`
              : `Already registered? <a href="javascript:void(0)" onclick="openAccountModal('login')">Sign in</a>`
            }
          </div>
        </div>
      </div>
    `;

    backdrop.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  };

  window.closeAccountModal = function() {
    const backdrop = document.getElementById('account-modal-backdrop');
    if (backdrop) {
      backdrop.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  window.handleAccountSubmit = function(e, mode) {
    e.preventDefault();
    const email = e.target.email ? e.target.email.value : 'Authorized Representative';
    closeAccountModal();
    showToast(`${mode === 'login' ? 'Welcome back' : 'Account registered for'} ${email}! Enterprise contract rates active.`);
  };

  // Wire up account links
  document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href*="/account/login"], a[href*="/account"], .mobile-bottom-link[href*="/account"]');
    if (link) {
      e.preventDefault();
      openAccountModal('login');
    }
  });


  // ==========================================
  // DoventraSolution - Product Detail Page (PDP) & Technical Datasheet
  // ==========================================
  window.openProductDetailModal = function(sku) {
    if (!sku) return;
    const p = (window.productsCatalog || []).find(item => item.sku.toLowerCase() === sku.toLowerCase()) || {
      id: 'dov-' + sku,
      title: 'Enterprise Server Component - ' + sku,
      sku: sku,
      category: 'Data Center Hardware',
      brand: 'Doventra Certified',
      price: 1299,
      stock: 'IN STOCK',
      specs: 'Enterprise architecture, high-efficiency power, certified 24/7 reliability.',
      image: '/assets/images/image_48.png'
    };

    let backdrop = document.getElementById('pdp-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'pdp-modal-backdrop';
      backdrop.className = 'quote-modal-backdrop';
      document.body.appendChild(backdrop);
    }

    const price = (p.price || 0);
    const tier1 = price;
    const tier2 = Math.round(price * 0.94); // 6% discount for 5+
    const tier3 = Math.round(price * 0.88); // 12% discount for 20+

    backdrop.innerHTML = `
      <div class="quote-modal" style="max-width:880px; width:95%; max-height:90vh; overflow-y:auto; border-radius:12px; padding:0;">
        <div style="background:#353FA3; color:#fff; padding:18px 24px; display:flex; align-items:center; justify-content:space-between; border-radius:12px 12px 0 0;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:32px; height:auto; filter:brightness(0) invert(1);" />
            <div>
              <h3 style="margin:0; font-size:17px; font-weight:700; color:#fff;">DoventraSolution &bull; Enterprise Hardware Specification</h3>
              <p style="margin:2px 0 0; font-size:12px; color:#C7D2FE;">Factory-certified hardware &bull; ISO-compliant distribution</p>
            </div>
          </div>
          <button class="quote-modal-close" onclick="closeProductDetailModal()">&times;</button>
        </div>

        <div style="padding:24px 28px;">
          <div class="pdp-layout-grid" style="display:grid; grid-template-columns: 1fr 1.3fr; gap:32px; margin-bottom:28px;">
            <!-- Left: Gallery & Datasheet Action -->
            <div style="text-align:center;">
              <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; padding:24px; display:flex; align-items:center; justify-content:center; height:280px; margin-bottom:16px;">
                <img src="${p.image}" alt="${p.title}" style="max-height:240px; max-width:100%; object-fit:contain;" onerror="this.src='/assets/images/image_48.png'" />
              </div>
              
              <div style="display:flex; flex-direction:column; gap:10px;">
                <a href="/api/products/datasheet?sku=${encodeURIComponent(p.sku)}" target="_blank" class="datasheet-btn" style="display:inline-flex; align-items:center; justify-content:center; gap:8px; background:#F1F5F9; color:#1E293B; border:1.5px solid #CBD5E1; padding:12px 16px; border-radius:6px; font-weight:700; font-size:13px; text-decoration:none; transition:all 0.2s;">
                  <span>&#128196; Download Technical Datasheet (PDF)</span>
                </a>
                <span style="font-size:11px; color:#64748B;">Includes pinouts, environmental ratings, and compliance tables</span>
              </div>
            </div>

            <!-- Right: Details, Pricing, Procurement -->
            <div>
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
                <span style="background:#EFF1FC; color:#353FA3; font-size:11px; font-weight:800; text-transform:uppercase; padding:3px 8px; border-radius:4px;">${p.brand || 'Enterprise'}</span>
                <span style="background:${p.stock === 'IN STOCK' ? '#ECFDF5' : '#EFF6FF'}; color:${p.stock === 'IN STOCK' ? '#047857' : '#1D4ED8'}; font-size:11px; font-weight:700; padding:3px 8px; border-radius:4px;">
                  ${p.stock === 'IN STOCK' ? '&#10004; ' + p.stock + ' (Ready to Dispatch)' : p.stock}
                </span>
                <span style="font-size:11px; color:#64748B; margin-left:auto;">MPN: <strong>${p.sku}</strong></span>
              </div>

              <h2 style="font-size:20px; font-weight:800; color:#111827; margin:0 0 12px; line-height:1.35;">${p.title}</h2>
              <p style="font-size:13px; color:#4B5563; line-height:1.5; margin-bottom:16px;">${p.specs}</p>

              <!-- Pricing & Volume Tiers -->
              <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:14px; margin-bottom:20px;">
                <div style="display:flex; align-items:baseline; gap:10px; margin-bottom:8px;">
                  <span style="font-size:26px; font-weight:800; color:#353FA3;">$${price.toLocaleString()}</span>
                  <span style="font-size:13px; color:#64748B;">USD / Unit</span>
                </div>
                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; text-align:center; font-size:11px;">
                  <div style="background:#fff; border:1px solid #E2E8F0; padding:6px; border-radius:4px;">
                    <div style="color:#64748B;">Qty 1 - 4</div>
                    <div style="font-weight:700; color:#111827;">$${tier1.toLocaleString()}</div>
                  </div>
                  <div style="background:#fff; border:1px solid #CBD5E1; padding:6px; border-radius:4px;">
                    <div style="color:#64748B;">Qty 5 - 19</div>
                    <div style="font-weight:700; color:#353FA3;">$${tier2.toLocaleString()} (-6%)</div>
                  </div>
                  <div style="background:#fff; border:1.5px solid #353FA3; padding:6px; border-radius:4px;">
                    <div style="color:#353FA3; font-weight:600;">Qty 20+</div>
                    <div style="font-weight:800; color:#353FA3;">$${tier3.toLocaleString()} (-12%)</div>
                  </div>
                </div>
              </div>

              <!-- Cart & Chat to Buy Actions -->
              <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
                <div style="display:flex; gap:10px;">
                  <div style="display:flex; align-items:center; border:1.5px solid #CBD5E1; border-radius:6px; overflow:hidden;">
                    <button type="button" onclick="adjustPdpQty(-1)" style="padding:10px 14px; background:#F8FAFC; border:none; cursor:pointer; font-weight:700; font-size:14px;">-</button>
                    <input type="number" id="pdp-qty-input" value="1" min="1" max="999" style="width:48px; border:none; text-align:center; font-weight:700; font-size:14px; outline:none;" />
                    <button type="button" onclick="adjustPdpQty(1)" style="padding:10px 14px; background:#F8FAFC; border:none; cursor:pointer; font-weight:700; font-size:14px;">+</button>
                  </div>
                  <button type="button" class="btn-add-cart" style="flex:1; padding:12px 18px; font-size:14px;" onclick="addPdpToCart('${p.sku}')">
                    Add to Cart
                  </button>
                </div>
                <button type="button" class="cart-checkout-btn" style="width:100%; padding:12px; font-size:14px; background:#353FA3; margin:0; display:flex; align-items:center; justify-content:center; gap:8px;" onclick="buyItemViaSupport('${p.sku}')">
                  💬 Buy via Live Support Chat
                </button>
              </div>

              <button type="button" class="btn-quick-quote" style="width:100%; padding:12px; font-size:14px;" onclick="openQuoteModalForSku('${p.sku}', '${escapeStr(p.title)}')">
                Request Contract Pricing Quote (RFQ) &rarr;
              </button>
            </div>
          </div>

          <!-- Technical Specs Table -->
          <div style="border-top:1px solid #E2E8F0; padding-top:20px;">
            <h4 style="font-size:15px; font-weight:700; color:#111827; margin:0 0 14px;">Technical Specifications &amp; Compatibility</h4>
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:12px; font-size:13px;">
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Hardware Category:</span> <strong style="color:#111827; float:right;">${p.category || 'Data Center Infrastructure'}</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Manufacturer SKU:</span> <strong style="color:#111827; float:right;">${p.sku}</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Condition &amp; Tier:</span> <strong style="color:#111827; float:right;">Brand New Factory Sealed</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Warranty Coverage:</span> <strong style="color:#111827; float:right;">3-Year Advance Hardware Replacement</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Dispatch Lead Time:</span> <strong style="color:#047857; float:right;">Same Day Dispatch (before 4PM EST)</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Certification:</span> <strong style="color:#111827; float:right;">CE, FCC, RoHS, ISO 9001</strong></div>
            </div>
          </div>
        </div>
      </div>
    `;

    backdrop.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  };

  window.closeProductDetailModal = function() {
    const backdrop = document.getElementById('pdp-modal-backdrop');
    if (backdrop) {
      backdrop.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  window.adjustPdpQty = function(delta) {
    const input = document.getElementById('pdp-qty-input');
    if (input) {
      let val = parseInt(input.value, 10) || 1;
      val = Math.max(1, val + delta);
      input.value = val;
    }
  };

  window.addPdpToCart = function(sku) {
    const p = (window.productsCatalog || []).find(item => item.sku.toLowerCase() === sku.toLowerCase());
    if (!p) return;
    const qtyInput = document.getElementById('pdp-qty-input');
    const qty = qtyInput ? (parseInt(qtyInput.value, 10) || 1) : 1;

    for (let i = 0; i < qty; i++) {
      window.addToCart({
        id: p.id,
        title: p.title,
        sku: p.sku,
        price: p.price,
        image: p.image
      });
    }
    closeProductDetailModal();
    showToast(`Added ${qty}x ${p.title} to your procurement cart.`);
  };

  window.buyItemViaSupport = function(sku) {
    const p = (window.productsCatalog || []).find(item => item.sku.toLowerCase() === sku.toLowerCase());
    if (!p) return;
    const qtyInput = document.getElementById('pdp-qty-input');
    const qty = qtyInput ? (parseInt(qtyInput.value, 10) || 1) : 1;
    window.startSupportCheckout({
      id: p.id,
      title: p.title,
      sku: p.sku,
      price: p.price,
      quantity: qty
    });
  };

  window.openQuoteModalForSku = function(sku, title) {
    closeProductDetailModal();
    window.openQuoteModal(`Request Volume Project Quote for MPN: ${sku} (${title})`);
  };

  // Listen for direct URL route like /products/:sku or ?sku=:sku
  function checkUrlForPdp() {
    const path = window.location.pathname;
    if (path.includes('/products/')) {
      const parts = path.split('/products/');
      const sku = parts[1]?.split('?')[0]?.replace('/', '');
      if (sku) {
        setTimeout(() => window.openProductDetailModal(sku), 300);
      }
    } else {
      const urlParams = new URLSearchParams(window.location.search);
      const sku = urlParams.get('sku') || urlParams.get('product');
      if (sku) {
        setTimeout(() => window.openProductDetailModal(sku), 300);
      }
    }
  }
  window.addEventListener('DOMContentLoaded', checkUrlForPdp);
