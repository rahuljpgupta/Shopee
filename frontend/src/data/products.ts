import { Product } from '@/types'

export const antiqueArtifacts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: "Ancient Egyptian Canopic Jar",
    description: "Authentic limestone canopic jar from the Middle Kingdom period (2055-1650 BCE). Features intricate hieroglyphic inscriptions and depicts the falcon-headed deity Qebehsenuef. Originally used to store the intestines of mummified pharaohs.",
    price: 15750.00,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=center",
    category: "Egyptian",
    stock: 1,
    featured: true
  },
  {
    name: "Ming Dynasty Porcelain Vase",
    description: "Exquisite blue and white porcelain vase from the Ming Dynasty (1368-1644). Features traditional dragon motifs and cloud patterns. Hand-painted with cobalt blue underglaze, showcasing the masterful craftsmanship of imperial Chinese artisans.",
    price: 28500.00,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=faces",
    category: "Chinese",
    stock: 1,
    featured: true
  },
  {
    name: "Roman Amphora",
    description: "Well-preserved terracotta amphora from the 2nd century CE. Used for storing and transporting wine throughout the Roman Empire. Shows beautiful patina and includes original maker's marks on the handles.",
    price: 8900.00,
    image: "https://images.unsplash.com/photo-1594736797933-d0ef5831e890?w=800&h=600&fit=crop&crop=center",
    category: "Roman",
    stock: 2,
    featured: false
  },
  {
    name: "Mayan Obsidian Ceremonial Knife",
    description: "Ritual obsidian knife from the Classic Maya period (250-900 CE). Features an intricately carved jade handle with glyphs representing the rain god Chaac. Used in religious ceremonies and offerings.",
    price: 12400.00,
    image: "https://images.unsplash.com/photo-1566204773863-cf63e6d4ab88?w=800&h=600&fit=crop&crop=center",
    category: "Mayan",
    stock: 1,
    featured: true
  },
  {
    name: "Greek Black-Figure Kylix",
    description: "Attic black-figure kylix (drinking cup) attributed to the workshop of Exekias, circa 530 BCE. Depicts scenes from Homer's Iliad with exceptional detail and artistic skill.",
    price: 45000.00,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=entropy",
    category: "Greek",
    stock: 1,
    featured: true
  },
  {
    name: "Japanese Samurai Tsuba",
    description: "Edo period iron tsuba (sword guard) with sukashi (openwork) design featuring cherry blossoms. Made by the renowned Myochin school of metalworkers, circa 1650-1700 CE.",
    price: 6750.00,
    image: "https://images.unsplash.com/photo-1578939933769-8b17c5b67cf5?w=800&h=600&fit=crop&crop=center",
    category: "Japanese",
    stock: 3,
    featured: false
  },
  {
    name: "Viking Silver Arm Ring",
    description: "9th century silver arm ring discovered in a Norse hoard. Features twisted design typical of Viking Age jewelry. Would have been used as both adornment and currency in trade.",
    price: 4200.00,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop&crop=center",
    category: "Viking",
    stock: 1,
    featured: false
  },
  {
    name: "Aztec Obsidian Mirror",
    description: "Sacred obsidian scrying mirror from Tenochtitlan, 15th century. Used by Aztec priests for divination and communication with the gods. Features a wooden frame with turquoise and gold inlays.",
    price: 35600.00,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=face",
    category: "Aztec",
    stock: 1,
    featured: true
  },
  {
    name: "Persian Safavid Carpet Fragment",
    description: "Rare silk carpet fragment from the Safavid dynasty, 16th century. Features the famous 'hunting carpet' design with intricate floral patterns and medallions. Exceptional preservation of original colors.",
    price: 18900.00,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&crop=center",
    category: "Persian",
    stock: 1,
    featured: false
  },
  {
    name: "Celtic Bronze Torc",
    description: "La Tène period bronze torc from Gaul, 3rd century BCE. Twisted bronze with elaborate terminals featuring Celtic knot patterns. Symbol of high status and divine protection.",
    price: 9850.00,
    image: "https://images.unsplash.com/photo-1578939933769-8b17c5b67cf5?w=800&h=600&fit=crop&crop=entropy",
    category: "Celtic",
    stock: 2,
    featured: false
  },
  {
    name: "Mesopotamian Cuneiform Tablet",
    description: "Sumerian administrative tablet from Ur, circa 2100-2000 BCE. Contains records of barley transactions in cuneiform script. Provides insight into ancient economic systems.",
    price: 7200.00,
    image: "https://images.unsplash.com/photo-1594736797933-d0ef5831e890?w=800&h=600&fit=crop&crop=entropy",
    category: "Mesopotamian",
    stock: 4,
    featured: false
  },
  {
    name: "Byzantine Gold Solidus",
    description: "Gold solidus of Emperor Justinian I (527-565 CE). Features the emperor's portrait and victory inscription. Rare example of Byzantine imperial coinage in exceptional condition.",
    price: 5400.00,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop&crop=entropy",
    category: "Byzantine",
    stock: 3,
    featured: false
  },
  {
    name: "Indus Valley Seal",
    description: "Harappan steatite seal from Mohenjo-daro, 2600-1900 BCE. Features the famous 'unicorn' motif and undeciphered Indus script. One of archaeology's greatest mysteries.",
    price: 22000.00,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=faces",
    category: "Indus Valley",
    stock: 1,
    featured: true
  },
  {
    name: "Etruscan Bucchero Vessel",
    description: "7th century BCE bucchero pottery vessel from central Italy. Characteristic black burnished surface with incised geometric patterns. Exemplifies Etruscan ceramic artistry.",
    price: 11200.00,
    image: "https://images.unsplash.com/photo-1594736797933-d0ef5831e890?w=800&h=600&fit=crop&crop=face",
    category: "Etruscan",
    stock: 2,
    featured: false
  },
  {
    name: "Phoenician Glass Alabastron",
    description: "Core-formed glass vessel from the Eastern Mediterranean, 6th-4th century BCE. Used for storing precious perfumes and oils. Features characteristic zigzag and feather patterns.",
    price: 8750.00,
    image: "https://images.unsplash.com/photo-1578939933769-8b17c5b67cf5?w=800&h=600&fit=crop&crop=face",
    category: "Phoenician",
    stock: 1,
    featured: false
  },
  {
    name: "Anglo-Saxon Garnet Brooch",
    description: "7th century cloisonné garnet brooch from the Kingdom of Kent. Gold and garnet construction with intricate metalwork. Likely belonged to a person of high social standing.",
    price: 16800.00,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop&crop=face",
    category: "Anglo-Saxon",
    stock: 1,
    featured: false
  },
  {
    name: "Nubian Archer's Thumb Ring",
    description: "Bronze archer's thumb ring from the Kingdom of Kush, 8th century BCE. Features hieroglyphic inscriptions and was used by Nubian archers famous throughout the ancient world.",
    price: 3900.00,
    image: "https://images.unsplash.com/photo-1578939933769-8b17c5b67cf5?w=800&h=600&fit=crop&crop=faces",
    category: "Nubian",
    stock: 2,
    featured: false
  },
  {
    name: "Olmec Jade Figurine",
    description: "Ceremonial jade figurine from La Venta, 1200-400 BCE. Depicts a were-jaguar transformation figure central to Olmec religious beliefs. Exceptional craftsmanship in precious jade.",
    price: 38500.00,
    image: "https://images.unsplash.com/photo-1566204773863-cf63e6d4ab88?w=800&h=600&fit=crop&crop=entropy",
    category: "Olmec",
    stock: 1,
    featured: true
  },
  {
    name: "Scythian Gold Plaque",
    description: "4th century BCE gold plaque from a Scythian kurgan burial. Features the famous 'animal style' art depicting a griffin attacking a stag. Exemplifies nomadic steppe artistry.",
    price: 24750.00,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop&crop=faces",
    category: "Scythian",
    stock: 1,
    featured: true
  },
  {
    name: "Han Dynasty Jade Burial Suit Fragment",
    description: "Fragment of a jade burial suit from the Western Han dynasty (206 BCE - 9 CE). Small jade plaques sewn with gold wire. Reserved for the highest nobility and believed to preserve the body.",
    price: 19200.00,
    image: "https://images.unsplash.com/photo-1578939933769-8b17c5b67cf5?w=800&h=600&fit=crop&crop=center",
    category: "Chinese",
    stock: 1,
    featured: false
  }
]

/**
 * Initialize products with IDs and timestamps
 */
export function initializeProducts(): Product[] {
  return antiqueArtifacts.map((artifact, index) => ({
    ...artifact,
    id: `artifact_${(index + 1).toString().padStart(3, '0')}`,
    createdAt: new Date(Date.now() - (Math.random() * 365 * 24 * 60 * 60 * 1000)).toISOString(),
    updatedAt: new Date().toISOString(),
  }))
}

/**
 * Get categories from products
 */
export function getCategories(): string[] {
  const categories = antiqueArtifacts.map(artifact => artifact.category)
  return Array.from(new Set(categories)).sort()
}

/**
 * Get featured products
 */
export function getFeaturedProducts(): Product[] {
  return initializeProducts().filter(product => product.featured)
}

/**
 * Search products by name or description
 */
export function searchProducts(query: string): Product[] {
  const products = initializeProducts()
  const lowercaseQuery = query.toLowerCase()
  
  return products.filter(product => 
    product.name.toLowerCase().includes(lowercaseQuery) ||
    product.description.toLowerCase().includes(lowercaseQuery) ||
    product.category.toLowerCase().includes(lowercaseQuery)
  )
}

/**
 * Filter products by category
 */
export function filterByCategory(category: string): Product[] {
  const products = initializeProducts()
  return products.filter(product => product.category === category)
}

/**
 * Sort products
 */
export function sortProducts(
  products: Product[], 
  sortBy: 'name' | 'price' | 'createdAt', 
  order: 'asc' | 'desc' = 'asc'
): Product[] {
  return [...products].sort((a, b) => {
    let aValue: any = a[sortBy]
    let bValue: any = b[sortBy]
    
    if (sortBy === 'name') {
      aValue = aValue.toLowerCase()
      bValue = bValue.toLowerCase()
    }
    
    if (order === 'desc') {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
    
    return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
  })
}
