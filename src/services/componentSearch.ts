// ============================================
// ELECTROMATE AI — Component Search Service
// Search for components, prices, and references
// ============================================

import { ComponentInfo, PriceInfo } from '../types';

// Mock component database with real-world data
const COMPONENT_DATABASE: Record<string, ComponentInfo> = {
  'led': {
    id: 'led',
    name: 'Light Emitting Diode (LED)',
    description: 'A semiconductor diode that emits light when current flows through it. Available in various colors (red, green, blue) and brightness levels.',
    prices: [
      { website: 'Amazon IN', price: 15, currency: 'INR', link: 'https://amazon.in/s?k=LED' },
      { website: 'Electronics Bazaar', price: 12, currency: 'INR', link: 'https://electronicsbazaar.com' },
      { website: 'Arduino Shop', price: 20, currency: 'INR', link: 'https://store.arduino.cc' },
    ],
    websites: ['amazon.in', 'electronicsbazaar.com', 'robokits.co.in'],
    youtubeLinks: ['https://youtube.com/results?search_query=LED+tutorial+arduino', 'https://youtube.com/results?search_query=LED+circuit+basics'],
    alternatives: ['RGB LED', 'High-brightness LED', 'Addressable LED (WS2812)']
  },
  'arduino': {
    id: 'arduino',
    name: 'Arduino Microcontroller',
    description: 'Open-source hardware platform for building digital devices and interactive objects. Most popular: Arduino Uno, Arduino Nano.',
    prices: [
      { website: 'Amazon IN', price: 550, currency: 'INR', link: 'https://amazon.in/s?k=Arduino+Uno' },
      { website: 'Arduino Official', price: 800, currency: 'INR', link: 'https://store.arduino.cc' },
      { website: 'RoboKits', price: 450, currency: 'INR', link: 'https://robokits.co.in' },
    ],
    websites: ['arduino.cc', 'amazon.in', 'robokits.co.in', 'electronicsclub.info'],
    youtubeLinks: ['https://youtube.com/results?search_query=Arduino+beginner+tutorial', 'https://youtube.com/results?search_query=Arduino+projects'],
    alternatives: ['Arduino Nano', 'Arduino Mega', 'Arduino MKR', 'Raspberry Pi']
  },
  'esp32': {
    id: 'esp32',
    name: 'ESP32 WiFi Microcontroller',
    description: 'Dual-core WiFi and Bluetooth microcontroller with GPIO pins. Perfect for IoT projects. Much cheaper than Arduino with built-in connectivity.',
    prices: [
      { website: 'Amazon IN', price: 350, currency: 'INR', link: 'https://amazon.in/s?k=ESP32' },
      { website: 'Electronics Bazaar', price: 300, currency: 'INR', link: 'https://electronicsbazaar.com' },
      { website: 'AliExpress', price: 250, currency: 'INR', link: 'https://aliexpress.com/wholesale?SearchText=ESP32' },
    ],
    websites: ['espressif.com', 'amazon.in', 'electronicsbazaar.com'],
    youtubeLinks: ['https://youtube.com/results?search_query=ESP32+WiFi+tutorial', 'https://youtube.com/results?search_query=ESP32+IoT+projects'],
    alternatives: ['ESP8266', 'STM32', 'Raspberry Pi Pico']
  },
  'resistor': {
    id: 'resistor',
    name: 'Resistor',
    description: 'Component that limits electric current. Available in various resistance values (measured in Ohms). Essential in almost every circuit.',
    prices: [
      { website: 'Amazon IN', price: 50, currency: 'INR', link: 'https://amazon.in/s?k=resistor+kit' },
      { website: 'Electronics Bazaar', price: 40, currency: 'INR', link: 'https://electronicsbazaar.com' },
      { website: 'Arduino Shop', price: 60, currency: 'INR', link: 'https://store.arduino.cc' },
    ],
    websites: ['amazon.in', 'electronicsbazaar.com', 'robokits.co.in'],
    youtubeLinks: ['https://youtube.com/results?search_query=resistor+color+code', 'https://youtube.com/results?search_query=resistor+tutorial'],
    alternatives: ['Variable Resistor (Potentiometer)', 'Thermistor']
  },
  'capacitor': {
    id: 'capacitor',
    name: 'Capacitor',
    description: 'Stores electrical charge. Used for filtering, smoothing power supplies, and timing circuits. Types: Electrolytic, Ceramic, Film.',
    prices: [
      { website: 'Amazon IN', price: 80, currency: 'INR', link: 'https://amazon.in/s?k=capacitor+kit' },
      { website: 'Electronics Bazaar', price: 70, currency: 'INR', link: 'https://electronicsbazaar.com' },
      { website: 'RoboKits', price: 90, currency: 'INR', link: 'https://robokits.co.in' },
    ],
    websites: ['amazon.in', 'electronicsbazaar.com', 'robokits.co.in'],
    youtubeLinks: ['https://youtube.com/results?search_query=capacitor+tutorial', 'https://youtube.com/results?search_query=electrolytic+vs+ceramic'],
    alternatives: ['Electrolytic Capacitor', 'Ceramic Capacitor', 'Film Capacitor']
  },
  'dht22': {
    id: 'dht22',
    name: 'DHT22 Temperature & Humidity Sensor',
    description: 'Digital sensor that measures temperature and humidity. Commonly used with Arduino/ESP32 for weather stations and environmental monitoring.',
    prices: [
      { website: 'Amazon IN', price: 250, currency: 'INR', link: 'https://amazon.in/s?k=DHT22+sensor' },
      { website: 'RoboKits', price: 280, currency: 'INR', link: 'https://robokits.co.in' },
      { website: 'Electronics Bazaar', price: 220, currency: 'INR', link: 'https://electronicsbazaar.com' },
    ],
    websites: ['amazon.in', 'robokits.co.in', 'electronicsbazaar.com'],
    youtubeLinks: ['https://youtube.com/results?search_query=DHT22+Arduino+tutorial', 'https://youtube.com/results?search_query=temperature+humidity+sensor+project'],
    alternatives: ['DHT11', 'BME280', 'SHT31']
  },
  'servo': {
    id: 'servo',
    name: 'Servo Motor',
    description: 'Motor with precise position control. Can rotate to specific angles. Used in robotics, RC projects, and automation.',
    prices: [
      { website: 'Amazon IN', price: 400, currency: 'INR', link: 'https://amazon.in/s?k=servo+motor+9g' },
      { website: 'RoboKits', price: 350, currency: 'INR', link: 'https://robokits.co.in' },
      { website: 'Electronics Bazaar', price: 380, currency: 'INR', link: 'https://electronicsbazaar.com' },
    ],
    websites: ['amazon.in', 'robokits.co.in', 'electronicsbazaar.com'],
    youtubeLinks: ['https://youtube.com/results?search_query=servo+motor+tutorial', 'https://youtube.com/results?search_query=Arduino+servo+control'],
    alternatives: ['9G Servo', 'Metal Gear Servo', 'DC Motor']
  },
  'buzzer': {
    id: 'buzzer',
    name: 'Buzzer (Piezo/Active)',
    description: 'Electronic component that produces sound/buzzing noise. Used for alarms, notifications, and feedback in projects.',
    prices: [
      { website: 'Amazon IN', price: 50, currency: 'INR', link: 'https://amazon.in/s?k=buzzer' },
      { website: 'Electronics Bazaar', price: 40, currency: 'INR', link: 'https://electronicsbazaar.com' },
      { website: 'RoboKits', price: 60, currency: 'INR', link: 'https://robokits.co.in' },
    ],
    websites: ['amazon.in', 'electronicsbazaar.com', 'robokits.co.in'],
    youtubeLinks: ['https://youtube.com/results?search_query=buzzer+Arduino', 'https://youtube.com/results?search_query=piezo+buzzer+tutorial'],
    alternatives: ['Piezo Buzzer', 'Speaker']
  },
  'ultrasonic': {
    id: 'ultrasonic',
    name: 'HC-SR04 Ultrasonic Sensor',
    description: 'Measures distance using ultrasonic waves. Used for obstacle detection, robotics, and range finding.',
    prices: [
      { website: 'Amazon IN', price: 150, currency: 'INR', link: 'https://amazon.in/s?k=HC-SR04' },
      { website: 'RoboKits', price: 140, currency: 'INR', link: 'https://robokits.co.in' },
      { website: 'Electronics Bazaar', price: 130, currency: 'INR', link: 'https://electronicsbazaar.com' },
    ],
    websites: ['amazon.in', 'robokits.co.in', 'electronicsbazaar.com'],
    youtubeLinks: ['https://youtube.com/results?search_query=HC-SR04+Arduino', 'https://youtube.com/results?search_query=ultrasonic+distance+measurement'],
    alternatives: ['LIDAR Sensor', 'Infrared Sensor']
  },
  'relay': {
    id: 'relay',
    name: 'Relay Module',
    description: 'Electromagnetic switch that allows microcontroller to control high-voltage devices. Essential for controlling AC appliances.',
    prices: [
      { website: 'Amazon IN', price: 120, currency: 'INR', link: 'https://amazon.in/s?k=relay+module' },
      { website: 'Electronics Bazaar', price: 100, currency: 'INR', link: 'https://electronicsbazaar.com' },
      { website: 'RoboKits', price: 130, currency: 'INR', link: 'https://robokits.co.in' },
    ],
    websites: ['amazon.in', 'electronicsbazaar.com', 'robokits.co.in'],
    youtubeLinks: ['https://youtube.com/results?search_query=relay+module+Arduino', 'https://youtube.com/results?search_query=relay+circuit+design'],
    alternatives: ['Solid State Relay', 'MOSFET', 'Transistor']
  },
};

/**
 * Search for component information
 * Supports partial matching (e.g., "led" matches "LED")
 */
export const searchComponent = (query: string): ComponentInfo | null => {
  const normalized = query.toLowerCase().trim();
  
  // Direct match
  if (COMPONENT_DATABASE[normalized]) {
    return COMPONENT_DATABASE[normalized];
  }

  // Partial match
  for (const [key, component] of Object.entries(COMPONENT_DATABASE)) {
    if (key.includes(normalized) || 
        component.name.toLowerCase().includes(normalized) ||
        component.alternatives?.some(alt => alt.toLowerCase().includes(normalized))) {
      return component;
    }
  }

  return null;
};

/**
 * Extract components mentioned in a message
 * Returns array of found components with prices and references
 */
export const extractComponentsFromMessage = (message: string): ComponentInfo[] => {
  const components: ComponentInfo[] = [];
  const seen = new Set<string>();

  // Common component keywords
  const keywords = [
    'led', 'arduino', 'esp32', 'resistor', 'capacitor', 'dht22', 
    'servo', 'buzzer', 'ultrasonic', 'relay', 'sensor', 'motor'
  ];

  keywords.forEach(keyword => {
    if (message.toLowerCase().includes(keyword) && !seen.has(keyword)) {
      const component = searchComponent(keyword);
      if (component) {
        components.push(component);
        seen.add(keyword);
      }
    }
  });

  return components;
};

/**
 * Format component information for display in chat
 */
export const formatComponentInfo = (component: ComponentInfo): string => {
  let result = `\n📦 **${component.name}**\n`;
  result += `${component.description}\n\n`;

  // Prices
  result += `💰 **Prices (Comparison):**\n`;
  component.prices.forEach(price => {
    result += `- **${price.website}**: ₹${price.price} ([Link](${price.link}))\n`;
  });

  // Best price
  const bestPrice = component.prices.reduce((a, b) => a.price < b.price ? a : b);
  result += `\n✅ **Best Price**: ₹${bestPrice.price} on ${bestPrice.website}\n`;

  // Websites
  result += `\n🌐 **Where to Buy:**\n`;
  component.websites.forEach(site => {
    result += `- ${site}\n`;
  });

  // YouTube references
  if (component.youtubeLinks && component.youtubeLinks.length > 0) {
    result += `\n▶️ **YouTube Tutorials:**\n`;
    component.youtubeLinks.forEach(link => {
      result += `- [Search tutorials](${link})\n`;
    });
  }

  // Alternatives
  if (component.alternatives && component.alternatives.length > 0) {
    result += `\n🔄 **Similar Components:**\n`;
    component.alternatives.forEach(alt => {
      result += `- ${alt}\n`;
    });
  }

  return result;
};
