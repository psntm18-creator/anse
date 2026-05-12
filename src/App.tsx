import { Check, Eye, MessageCircle, Minus, Plus, ShoppingCart, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import leafLogo from './assets/leaf-logo.svg'

type MenuCategoryId = 'entradas' | 'fuertes' | 'bebidas' | 'postres'

type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  categoryId: MenuCategoryId
  badge?: string
  imageUrl?: string
}

type CartLine = {
  itemId: string
  qty: number
}

const CART_STORAGE_KEY = 'antojosselvaticos.cart.v1'
const SHEET_CACHE_KEY = 'antojosselvaticos.sheets.v1'
const SHEET_CACHE_TTL = 1000 * 60 * 10
const IMAGE_PLACEHOLDER =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80'

const categoriesFallback: Array<{ id: MenuCategoryId; label: string; subtitle: string }> = [
  { id: 'entradas', label: 'Entradas', subtitle: 'Para abrir el apetito' },
  { id: 'fuertes', label: 'Platos fuertes', subtitle: 'Sabores con carácter' },
  { id: 'bebidas', label: 'Bebidas', subtitle: 'Frescas y naturales' },
  { id: 'postres', label: 'Postres', subtitle: 'Final dulce' },
]

const menuItemsFallback: MenuItem[] = [
  {
    id: 'ent-arepas-mini',
    name: 'Arepitas mini con hogao',
    description: 'Arepitas doradas, hogao casero y toque de cilantro.',
    price: 12000,
    categoryId: 'entradas',
    badge: 'Más pedido',
  },
  {
    id: 'ent-patacon',
    name: 'Patacón selvático',
    description: 'Patacón crocante con guacamole, pico de gallo y salsa de la casa.',
    price: 16000,
    categoryId: 'entradas',
  },
  {
    id: 'fue-bowl',
    name: 'Bowl Antojos',
    description: 'Base de arroz, proteína a elección, vegetales salteados y salsa forest.',
    price: 32000,
    categoryId: 'fuertes',
    badge: 'Nuevo',
  },
  {
    id: 'fue-burger',
    name: 'Hamburguesa artesanal',
    description: 'Carne jugosa, queso, cebolla crispy, lechuga y salsa especial.',
    price: 28000,
    categoryId: 'fuertes',
  },
  {
    id: 'fue-pollo',
    name: 'Pollo a la parrilla',
    description: 'Marinado cítrico, papas rústicas y ensalada fresca.',
    price: 30000,
    categoryId: 'fuertes',
  },
  {
    id: 'beb-limonada',
    name: 'Limonada de hierbabuena',
    description: 'Refrescante, cítrica y aromática.',
    price: 9000,
    categoryId: 'bebidas',
  },
  {
    id: 'beb-maracuya',
    name: 'Jugo de maracuyá',
    description: 'Natural, con el punto perfecto de acidez.',
    price: 10000,
    categoryId: 'bebidas',
  },
  {
    id: 'pos-cheesecake',
    name: 'Cheesecake de frutos rojos',
    description: 'Cremoso, con coulis artesanal.',
    price: 15000,
    categoryId: 'postres',
  },
  {
    id: 'pos-brownie',
    name: 'Brownie tibio con helado',
    description: 'Chocolate intenso y helado de vainilla.',
    price: 17000,
    categoryId: 'postres',
    badge: 'Top',
  },
]

const defaultCopy: Record<string, string> = {
  brand_title: 'Antojos Selváticos',
  brand_subtitle: 'Sabor artesanal, vibra natural',
  nav_menu: 'Menú',
  nav_destacados: 'Destacados',
  nav_nosotros: 'Nosotros',
  nav_ubicacion: 'Ubicación',
  nav_contacto: 'Contacto',
  hero_badge: 'Cocina artesanal • Ingredientes frescos • Delivery',
  hero_title: 'Antojos Selváticos',
  hero_subtitle: 'una experiencia moderna y deliciosa',
  hero_description:
    'Menú por categorías, sabores intensos y un toque natural. Arma tu pedido en segundos y guarda tu carrito para después.',
  hero_cta_primary: 'Carta Selvatica',
  hero_cta_secondary: 'Abrir carrito',
  hero_stat_1_label: 'Tiempo promedio',
  hero_stat_1_value: '35-45 min',
  hero_stat_2_label: 'Pickup',
  hero_stat_2_value: 'Disponible',
  hero_stat_3_label: 'Pago',
  hero_stat_3_value: 'Tarjeta/efectivo',
  hero_card_title: 'Recomendados de hoy',
  hero_card_meta: 'Actualizado',
  menu_title: 'Menú por categorías',
  menu_description: 'Elige tu antojo y agrégalo al carrito.',
  destacados_1_title: 'Ingredientes frescos',
  destacados_1_text: 'Preparaciones artesanales con sabor real.',
  destacados_2_title: 'Menú dinámico',
  destacados_2_text: 'Categorías claras y destacados del día.',
  destacados_3_title: 'Carrito inteligente',
  destacados_3_text: 'Guarda tu pedido automáticamente.',
  nosotros_title: 'Nuestra vibra',
  nosotros_text:
    'En Antojos Selváticos combinamos lo artesanal con lo moderno: sabores intensos, salsas de la casa y una atención rápida. Este sitio es una demo funcional para navegar el menú, armar carrito y simular un pedido.',
  ubicacion_title: 'Ubicación & horarios',
  ubicacion_direccion_title: 'Dirección',
  ubicacion_direccion_text: 'Jiron Luis Dextre Mz G lt 65 Viñedos de Surco, Surco - Lima - Perú',
  ubicacion_horarios_title: 'Horarios',
  ubicacion_horario_1: 'Lun - Jue: 12:00 - 21:30',
  ubicacion_horario_2: 'Vie - Dom: 12:00 - 23:00',
  pedidos_title: 'Pedidos',
  pedidos_text: 'Arma tu pedido en el carrito. Si quieres, puedes copiar el resumen y enviarlo por WhatsApp.',
  pedidos_cta: 'Ver mi carrito',
  contacto_title: 'Contacto',
  contacto_phone_title: 'Teléfono',
  contacto_phone_value: '+51 901 757 752',
  contacto_email_title: 'Correo',
  contacto_email_value: 'deinithmerinoo@gmail.com',
  contacto_social_title: 'Redes',
  contacto_social_value: '@antojosselvaticos',
  footer_right: 'Hecho por ZTAR TECH con React + Tailwind + Amor',
  cart_title: 'Tu carrito',
  cart_empty: 'Tu carrito está vacío. Agrega algo del menú.',
  cart_total_label: 'Total',
  cart_clear: 'Vaciar',
  cart_confirm: 'Confirmar',
  cart_disclaimer: 'Este botón envia tu pedido por WhatsApp.',
}

const SHEET_ID = '14w9q1IURSPLrC3VT3YGXFWgcNmCZClNJlzi6DV2-HX0'
const WHATSAPP_NUMBER = '51901757752'
const SITE_NAME = 'Antojos Selvaticos'

function readProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return params.get('producto')
}

function getHomeShareUrl() {
  const url = new URL(window.location.href)
  url.searchParams.delete('producto')
  url.hash = ''
  return url.toString()
}

function getProductShareUrl(itemId: string) {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('producto', itemId)
  return url.toString()
}

function getItemImageUrl(item: MenuItem) {
  return item.imageUrl || IMAGE_PLACEHOLDER
}

function toAbsoluteUrl(url: string) {
  try {
    return new URL(url, window.location.origin).toString()
  } catch {
    return IMAGE_PLACEHOLDER
  }
}

function setMetaTag(attribute: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attribute}="${key}"]`
  let tag = document.head.querySelector<HTMLMetaElement>(selector)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonicalUrl(url: string) {
  let tag = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', 'canonical')
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', url)
}

function setJsonLd(id: string, data: Record<string, unknown> | null) {
  const current = document.getElementById(id)
  if (!data) {
    current?.remove()
    return
  }

  let script = current as HTMLScriptElement | null
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = id
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(data)
}

async function fetchSheetCsv(sheetName: string) {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    sheetName,
  )}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`No se pudo cargar la hoja ${sheetName}`)
  return res.text()
}

function parseCsv(input: string) {
  const rows: string[][] = []
  let row: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i]
    const next = input[i + 1]

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      row.push(current)
      current = ''
      continue
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') i += 1
      row.push(current)
      current = ''
      if (row.length > 1 || row[0] !== '') rows.push(row)
      row = []
      continue
    }

    current += char
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current)
    rows.push(row)
  }

  return rows
}

function rowsToObjects(rows: string[][]) {
  if (rows.length === 0) return []
  const [header, ...data] = rows
  return data.map((row) =>
    header.reduce<Record<string, string>>((acc, key, idx) => {
      if (key) acc[key.trim()] = row[idx]?.trim() ?? ''
      return acc
    }, {}),
  )
}

function formatCOP(value: number) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    maximumFractionDigits: 2,
  }).format(value)
}

function clampQty(qty: number) {
  if (!Number.isFinite(qty)) return 1
  return Math.min(99, Math.max(1, Math.round(qty)))
}

function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) return []

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed
      .map((x) => {
        if (!x || typeof x !== 'object') return null
        const line = x as { itemId?: unknown; qty?: unknown }
        if (typeof line.itemId !== 'string') return null
        if (typeof line.qty !== 'number') return null
        return { itemId: line.itemId, qty: clampQty(line.qty) } satisfies CartLine
      })
      .filter((x): x is CartLine => x !== null)
  } catch {
    return []
  }
}

function App() {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>('fuertes')
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cart, setCart] = useState<CartLine[]>(() => parseStoredCart(localStorage.getItem(CART_STORAGE_KEY)))
  const [copy, setCopy] = useState<Record<string, string>>(defaultCopy)
  const [categories, setCategories] = useState(categoriesFallback)
  const [menuItems, setMenuItems] = useState(menuItemsFallback)
  const [menuSearch, setMenuSearch] = useState('')
  const [priceFilter, setPriceFilter] = useState<'all' | 'low' | 'mid' | 'high'>('all')
  const [onlyFeatured, setOnlyFeatured] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => readProductIdFromUrl())
  const [productAddedActionItemId, setProductAddedActionItemId] = useState<string | null>(null)
  const [lastAddedItemId, setLastAddedItemId] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [cartIconBounce, setCartIconBounce] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      return
    }
  }, [cart])

  useEffect(() => {
    if (!lastAddedItemId) return
    const timer = window.setTimeout(() => setLastAddedItemId(null), 1000)
    return () => window.clearTimeout(timer)
  }, [lastAddedItemId])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 1600)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  useEffect(() => {
    if (!cartIconBounce) return
    const timer = window.setTimeout(() => setCartIconBounce(false), 450)
    return () => window.clearTimeout(timer)
  }, [cartIconBounce])

  useEffect(() => {
    setProductAddedActionItemId(null)
  }, [selectedProductId])

  useEffect(() => {
    function syncProductRoute() {
      setSelectedProductId(readProductIdFromUrl())
    }

    window.addEventListener('popstate', syncProductRoute)
    return () => window.removeEventListener('popstate', syncProductRoute)
  }, [])

  useEffect(() => {
    let isMounted = true

    function applySheetData(textosCsv: string, categoriasCsv: string, menuCsv: string) {
      const textosRows = rowsToObjects(parseCsv(textosCsv))
      const categoriasRows = rowsToObjects(parseCsv(categoriasCsv))
      const menuRows = rowsToObjects(parseCsv(menuCsv))

      const nextCopy = { ...defaultCopy }
      textosRows.forEach((row) => {
        const key = row.key?.trim()
        if (key) nextCopy[key] = row.value ?? ''
      })

      const nextCategories = categoriasRows
        .filter((row) => row.id)
        .map((row) => ({
          id: row.id as MenuCategoryId,
          label: row.label || row.id,
          subtitle: row.subtitle || '',
          order: Number(row.order) || 0,
        }))
        .sort((a, b) => a.order - b.order)
        .map((category) => ({
          id: category.id,
          label: category.label,
          subtitle: category.subtitle,
        }))

      const categoryIds = new Set(nextCategories.map((c) => c.id))

      const nextMenu = menuRows
        .filter((row) => row.id)
        .map((row) => ({
          id: row.id,
          name: row.name || row.id,
          description: row.description || '',
          price: Number(row.price) || 0,
          categoryId: row.categoryId as MenuCategoryId,
          badge: row.badge || undefined,
          imageUrl: row.imageUrl || undefined,
          order: Number(row.order) || 0,
        }))
        .filter((row) => {
          if (!row.categoryId || !categoryIds.has(row.categoryId)) {
            console.warn('MENU: categoría inválida', row)
            return false
          }
          return true
        })
        .sort((a, b) => a.order - b.order)
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          categoryId: item.categoryId,
          badge: item.badge,
          imageUrl: item.imageUrl,
        }))

      if (isMounted) {
        setCopy(nextCopy)
        if (nextCategories.length > 0 && nextMenu.length > 0) {
          setCategories(nextCategories)
          setMenuItems(nextMenu)
          return
        }

        if (nextMenu.length > 0) setMenuItems(nextMenu)
      }
    }

    async function loadSheets() {
      try {
        const cachedRaw = localStorage.getItem(SHEET_CACHE_KEY)
        if (cachedRaw) {
          try {
            const cached = JSON.parse(cachedRaw) as {
              timestamp: number
              textosCsv: string
              categoriasCsv: string
              menuCsv: string
            }
            if (Date.now() - cached.timestamp < SHEET_CACHE_TTL) {
              applySheetData(cached.textosCsv, cached.categoriasCsv, cached.menuCsv)
            }
          } catch {
            localStorage.removeItem(SHEET_CACHE_KEY)
          }
        }

        const [textosCsv, categoriasCsv, menuCsv] = await Promise.all([
          fetchSheetCsv('TEXTOS'),
          fetchSheetCsv('CATEGORIAS'),
          fetchSheetCsv('MENU'),
        ])

        applySheetData(textosCsv, categoriasCsv, menuCsv)
        try {
          localStorage.setItem(
            SHEET_CACHE_KEY,
            JSON.stringify({ timestamp: Date.now(), textosCsv, categoriasCsv, menuCsv }),
          )
        } catch {
          return
        }
      } catch (error) {
        console.error('Error cargando Google Sheets', error)
      }
    }

    loadSheets()
    return () => {
      isMounted = false
    }
  }, [])

  const menuById = useMemo(() => {
    const map = new Map<string, MenuItem>()
    for (const i of menuItems) map.set(i.id, i)
    return map
  }, [menuItems])

  const selectedProduct = selectedProductId ? (menuById.get(selectedProductId) ?? null) : null

  const cartDetailed = useMemo(() => {
    return cart
      .map((line) => {
        const item = menuById.get(line.itemId)
        if (!item) return null
        return { item, qty: line.qty, subtotal: item.price * line.qty }
      })
      .filter((x): x is { item: MenuItem; qty: number; subtotal: number } => x !== null)
  }, [cart, menuById])

  const cartCount = useMemo(() => cartDetailed.reduce((acc, x) => acc + x.qty, 0), [cartDetailed])
  const cartTotal = useMemo(
    () => cartDetailed.reduce((acc, x) => acc + x.subtotal, 0),
    [cartDetailed],
  )

  const categoriesWithItems = useMemo(() => {
    const categoryIds = new Set(menuItems.map((item) => item.categoryId))
    const matched = categories.filter((category) => categoryIds.has(category.id))
    if (matched.length > 0) return matched
    return categories
  }, [categories, menuItems])

  const selectedProductCategory = selectedProduct
    ? categoriesWithItems.find((category) => category.id === selectedProduct.categoryId)
    : null

  useEffect(() => {
    const homeUrl = getHomeShareUrl()
    const homeTitle = `${copy.brand_title || SITE_NAME} | Menu artesanal y pedidos por WhatsApp`
    const homeDescription =
      copy.hero_description ||
      'Menu por categorias, sabores intensos y un toque natural. Arma tu pedido en segundos.'

    const seo = selectedProduct
      ? {
          title: `${selectedProduct.name} | ${copy.brand_title || SITE_NAME}`,
          description: `${selectedProduct.description} Precio: ${formatCOP(selectedProduct.price)}.`,
          url: getProductShareUrl(selectedProduct.id),
          image: toAbsoluteUrl(getItemImageUrl(selectedProduct)),
          imageAlt: `${selectedProduct.name} - ${copy.brand_title || SITE_NAME}`,
          type: 'product',
        }
      : {
          title: homeTitle,
          description: homeDescription,
          url: homeUrl,
          image: toAbsoluteUrl('/logo.png'),
          imageAlt: `${copy.brand_title || SITE_NAME} - menu artesanal`,
          type: 'website',
        }

    document.title = seo.title
    setCanonicalUrl(seo.url)
    setMetaTag('name', 'description', seo.description)
    setMetaTag('property', 'og:type', seo.type)
    setMetaTag('property', 'og:site_name', copy.brand_title || SITE_NAME)
    setMetaTag('property', 'og:title', seo.title)
    setMetaTag('property', 'og:description', seo.description)
    setMetaTag('property', 'og:url', seo.url)
    setMetaTag('property', 'og:image', seo.image)
    setMetaTag('property', 'og:image:secure_url', seo.image)
    setMetaTag('property', 'og:image:alt', seo.imageAlt)
    setMetaTag('name', 'twitter:title', seo.title)
    setMetaTag('name', 'twitter:description', seo.description)
    setMetaTag('name', 'twitter:image', seo.image)

    setJsonLd(
      'product-jsonld',
      selectedProduct
        ? {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: selectedProduct.name,
            description: selectedProduct.description,
            image: seo.image,
            brand: {
              '@type': 'Brand',
              name: copy.brand_title || SITE_NAME,
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'PEN',
              price: selectedProduct.price,
              availability: 'https://schema.org/InStock',
              url: seo.url,
            },
          }
        : null,
    )
  }, [copy.brand_title, copy.hero_description, selectedProduct])

  function addToCart(itemId: string) {
    setCart((prev) => {
      const existing = prev.find((x) => x.itemId === itemId)
      if (!existing) return [...prev, { itemId, qty: 1 }]
      return prev.map((x) => (x.itemId === itemId ? { ...x, qty: clampQty(x.qty + 1) } : x))
    })
    setIsCartOpen(true)
    const itemName = menuById.get(itemId)?.name ?? 'Producto'
    setLastAddedItemId(itemId)
    setToastMessage(`Agregado al carrito: ${itemName}`)
    setCartIconBounce(true)
  }

  function addSelectedProductToCart(itemId: string) {
    addToCart(itemId)
    setProductAddedActionItemId(itemId)
  }

  function setQty(itemId: string, qty: number) {
    const nextQty = clampQty(qty)
    setCart((prev) => prev.map((x) => (x.itemId === itemId ? { ...x, qty: nextQty } : x)))
  }

  function decQty(itemId: string) {
    setCart((prev) => {
      const current = prev.find((x) => x.itemId === itemId)
      if (!current) return prev
      if (current.qty <= 1) return prev.filter((x) => x.itemId !== itemId)
      return prev.map((x) => (x.itemId === itemId ? { ...x, qty: clampQty(x.qty - 1) } : x))
    })
  }

  function incQty(itemId: string) {
    setCart((prev) => prev.map((x) => (x.itemId === itemId ? { ...x, qty: clampQty(x.qty + 1) } : x)))
  }

  function clearCart() {
    setCart([])
  }

  function continueShopping() {
    setIsCartOpen(false)
    const menuSection = document.getElementById('menu')
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function continueAddingFromProduct() {
    setIsCartOpen(false)
    const url = new URL(window.location.href)
    url.searchParams.delete('producto')
    url.hash = 'menu'
    window.location.href = url.toString()
  }

  const routeCategory = selectedProduct?.categoryId ?? activeCategory
  const selectedCategory = categoriesWithItems.some((category) => category.id === routeCategory)
    ? routeCategory
    : (categoriesWithItems[0]?.id ?? routeCategory)

  const filteredMenu = useMemo(() => {
    const query = menuSearch.trim().toLowerCase()

    return menuItems.filter((item) => {
      if (item.categoryId !== selectedCategory) return false
      if (onlyFeatured && !item.badge) return false

      if (priceFilter === 'low' && item.price > 20) return false
      if (priceFilter === 'mid' && (item.price < 20 || item.price > 35)) return false
      if (priceFilter === 'high' && item.price < 35) return false

      if (!query) return true
      const searchableText = `${item.name} ${item.description}`.toLowerCase()
      return searchableText.includes(query)
    })
  }, [menuItems, selectedCategory, menuSearch, priceFilter, onlyFeatured])

  const hasMenuFilters = menuSearch.trim().length > 0 || priceFilter !== 'all' || onlyFeatured

  const isMenuCriolloTab = useCallback((label: string) => {
    const normalized = label
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
    return normalized.includes('menu criollo')
  }, [])

  const menuCriolloCategoryId = useMemo(
    () => categoriesWithItems.find((c) => isMenuCriolloTab(c.label))?.id ?? selectedCategory,
    [categoriesWithItems, isMenuCriolloTab, selectedCategory],
  )

  function confirmOrder() {
    if (cartDetailed.length === 0) return

    const lines = cartDetailed.map(({ item, qty, subtotal }) =>
      `• ${item.name} x${qty} = ${formatCOP(subtotal)}`,
    )

    const message = [
      'Hola 👋, quiero hacer este pedido:',
      '',
      ...lines,
      '',
      `Total: ${formatCOP(cartTotal)}`,
    ].join('\n')

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function openProductDetails(item: MenuItem) {
    window.open(getProductShareUrl(item.id), '_blank', 'noopener,noreferrer,width=980,height=760')
  }

  function closeProductWindow() {
    const url = new URL(window.location.href)
    url.searchParams.delete('producto')
    url.hash = 'menu'
    window.close()
    window.setTimeout(() => {
      window.location.href = url.toString()
    }, 120)
  }

  function shareProduct(item: MenuItem) {
    const productUrl = getProductShareUrl(item.id)
    const message = [
      `Hola, quiero consultar este plato: ${item.name}`,
      `${formatCOP(item.price)} - ${item.description}`,
      productUrl,
    ].join('\n')
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function requestProductNow(item: MenuItem) {
    const message = [
      'Hola, quiero solicitar este plato:',
      '',
      `- ${item.name} x1 = ${formatCOP(item.price)}`,
      '',
      `Total: ${formatCOP(item.price)}`,
      getProductShareUrl(item.id),
    ].join('\n')

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const showProductAddedActions = selectedProduct
    ? productAddedActionItemId === selectedProduct.id
    : false

  if (selectedProductId) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <header className="border-b border-white/10 bg-zinc-950/90">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
            <a href={getHomeShareUrl()} className="flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-forest-500/20 ring-1 ring-forest-400/30">
                <img src={leafLogo} alt="Logo hoja verde" className="h-7 w-7" loading="eager" />
              </span>
              <div className="leading-tight">
                <div className="text-sm font-semibold tracking-wide text-white">{copy.brand_title}</div>
                <div className="text-xs text-zinc-400">Detalle del plato</div>
              </div>
            </a>
            <button
              type="button"
              onClick={closeProductWindow}
              className="inline-flex items-center justify-center rounded-xl bg-white/5 p-2 text-white ring-1 ring-white/10 hover:bg-white/10"
              aria-label="Cerrar ventana"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8">
          {selectedProduct ? (
            <section className="overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10">
              <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
                <div className="min-h-[340px] bg-zinc-900">
                  <img
                    src={getItemImageUrl(selectedProduct)}
                    alt={selectedProduct.name}
                    className="h-full min-h-[340px] w-full object-cover object-center"
                    loading="eager"
                  />
                </div>
                <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest-200">
                      Detalle del plato
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <h1 className="text-3xl font-semibold tracking-tight text-white">
                        {selectedProduct.name}
                      </h1>
                      {selectedProduct.badge ? (
                        <span className="rounded-lg bg-forest-500/15 px-2 py-0.5 text-[11px] font-semibold text-forest-100 ring-1 ring-forest-400/20">
                          {selectedProduct.badge}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-300">{selectedProduct.description}</p>
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-black/20 p-4 ring-1 ring-white/10">
                        <div className="text-xs text-zinc-400">Precio</div>
                        <div className="mt-1 text-xl font-semibold text-white">{formatCOP(selectedProduct.price)}</div>
                      </div>
                      <div className="rounded-2xl bg-black/20 p-4 ring-1 ring-white/10">
                        <div className="text-xs text-zinc-400">Categoria</div>
                        <div className="mt-1 text-xl font-semibold text-white">
                          {selectedProductCategory?.label ?? 'Menu'}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 rounded-2xl bg-black/20 p-4 ring-1 ring-white/10">
                      <div className="text-xs text-zinc-400">Link directo</div>
                      <div className="mt-1 break-all text-sm font-medium text-zinc-200">
                        {getProductShareUrl(selectedProduct.id)}
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {showProductAddedActions ? (
                      <>
                        <button
                          type="button"
                          onClick={continueAddingFromProduct}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 px-5 py-3 text-sm font-semibold text-white ring-1 ring-forest-400/40 shadow-[0_0_14px_rgba(34,197,94,0.35)] hover:bg-white/10"
                        >
                          <Plus className="h-4 w-4" />
                          Seguir agregando
                        </button>
                        <button
                          type="button"
                          onClick={confirmOrder}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-500 px-5 py-3 text-sm font-semibold text-white ring-1 ring-forest-300/70 shadow-[0_0_16px_rgba(34,197,94,0.45)] hover:bg-forest-400 disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={cartDetailed.length === 0}
                        >
                          <MessageCircle className="h-4 w-4" />
                          Enviar pedido
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => addSelectedProductToCart(selectedProduct.id)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-500 px-5 py-3 text-sm font-semibold text-white ring-1 ring-forest-300/70 shadow-[0_0_16px_rgba(34,197,94,0.45)] hover:bg-forest-400"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          Agregar al carrito
                        </button>
                        <button
                          type="button"
                          onClick={() => requestProductNow(selectedProduct)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-5 py-3 text-sm font-semibold text-white ring-1 ring-green-300/60 hover:bg-green-400"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Solicitar ahora
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-3xl bg-white/5 p-6 text-sm text-zinc-300 ring-1 ring-white/10">
              Cargando detalle del producto...
            </section>
          )}

          {toastMessage ? (
            <div className="toast-pop fixed bottom-5 right-5 z-[70] rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white ring-1 ring-forest-400/50 shadow-[0_0_18px_rgba(34,197,94,0.35)]">
              {toastMessage}
            </div>
          ) : null}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#inicio" className="flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-forest-500/20 ring-1 ring-forest-400/30">
              <img src={leafLogo} alt="Logo hoja verde" className="h-7 w-7" loading="eager" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide text-white">{copy.brand_title}</div>
              <div className="text-xs text-zinc-400">{copy.brand_subtitle}</div>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-zinc-300 md:flex">
            <a className="hover:text-white" href="#menu">
              {copy.nav_menu}
            </a>
            <a className="hover:text-white" href="#destacados">
              {copy.nav_destacados}
            </a>
            <a className="hover:text-white" href="#nosotros">
              {copy.nav_nosotros}
            </a>
            <a className="hover:text-white" href="#ubicacion">
              {copy.nav_ubicacion}
            </a>
            <a className="hover:text-white" href="#contacto">
              {copy.nav_contacto}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm font-medium text-white ring-1 ring-white/10 hover:bg-white/10"
              aria-label="Abrir carrito"
            >
              <ShoppingCart className={cartIconBounce ? 'cart-bounce h-4 w-4' : 'h-4 w-4'} />
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 ? (
                <span className="ml-1 inline-flex min-w-6 justify-center rounded-lg bg-forest-500 px-2 py-0.5 text-xs font-semibold text-white">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section id="inicio" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-forest-500/25 blur-3xl" />
            <div className="absolute -bottom-52 left-1/3 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-300 ring-1 ring-white/10">
                  <span className="h-2 w-2 rounded-full bg-forest-400" />
                  {copy.hero_badge}
                </div>
                <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  {copy.hero_title}
                  <span className="block text-zinc-300">{copy.hero_subtitle}</span>
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300">
                  {copy.hero_description}
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href="#menu"
                    className="hero-neon-frame inline-flex items-center justify-center rounded-xl bg-forest-500 px-5 py-3 text-sm font-semibold text-white shadow-soft hover:bg-forest-400"
                  >
                    {copy.hero_cta_primary}
                  </a>
                  <a
                    href="#menu"
                    onClick={() => setActiveCategory(menuCriolloCategoryId)}
                    className="hero-neon-frame inline-flex items-center justify-center rounded-xl bg-forest-500/15 px-5 py-3 text-sm font-semibold text-white hover:bg-forest-500/25"
                  >
                    Menu Criollo
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="hero-neon-frame inline-flex items-center justify-center rounded-xl bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    {copy.hero_cta_secondary}
                  </button>
                </div>
                <div className="mt-8 grid grid-cols-3 gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <div>
                    <div className="text-xs text-zinc-400">{copy.hero_stat_1_label}</div>
                    <div className="mt-1 text-sm font-semibold text-white">{copy.hero_stat_1_value}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400">{copy.hero_stat_2_label}</div>
                    <div className="mt-1 text-sm font-semibold text-white">{copy.hero_stat_2_value}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400">{copy.hero_stat_3_label}</div>
                    <div className="mt-1 text-sm font-semibold text-white">{copy.hero_stat_3_value}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-gradient-to-br from-white/10 to-white/5 p-6 ring-1 ring-white/10">
                <div className="rounded-2xl bg-zinc-950/40 p-5 ring-1 ring-white/10">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-white">{copy.hero_card_title}</div>
                    <div className="text-xs text-zinc-400">{copy.hero_card_meta}</div>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {menuItems
                      .filter((x) => x.badge)
                      .slice(0, 3)
                      .map((x) => (
                        <div
                          key={x.id}
                          className="flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="text-sm font-semibold text-white">{x.name}</div>
                              <span className="rounded-lg bg-forest-500/15 px-2 py-0.5 text-[11px] font-semibold text-forest-100 ring-1 ring-forest-400/20">
                                {x.badge}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-zinc-400">{x.description}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(x.id)}
                            className="inline-flex items-center gap-2 rounded-xl bg-black/85 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-black"
                          >
                            {lastAddedItemId === x.id ? (
                              <>
                                <Check className="h-4 w-4" />
                                Agregado ✓
                              </>
                            ) : (
                              <>
                                <Plus className="h-4 w-4" />
                                Agregar
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="menu" className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-semibold text-white">{copy.menu_title}</h2>
              <p className="mt-1 text-sm text-zinc-400">{copy.menu_description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {categoriesWithItems.map((c) => {
                const isActive = c.id === selectedCategory
                const isCriollo = isMenuCriolloTab(c.label)
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCategory(c.id)}
                    className={
                      isActive
                        ? `category-tab neon-active rounded-xl bg-forest-500/20 px-4 py-2 text-sm font-semibold text-white ${isCriollo ? 'menu-criollo-pulse' : ''}`
                        : `category-tab rounded-xl bg-white/5 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-white/10 ${isCriollo ? 'menu-criollo-pulse' : ''}`
                    }
                  >
                    {c.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
            <input
              type="search"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Buscar plato o ingrediente"
              className="w-full rounded-xl bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 ring-1 ring-white/10 outline-none focus:ring-forest-400/60"
              aria-label="Buscar en el menú"
            />
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as 'all' | 'low' | 'mid' | 'high')}
              className="hidden rounded-xl bg-white/5 px-4 py-2.5 text-sm text-white ring-1 ring-white/10 outline-none focus:ring-forest-400/60 md:block"
              aria-label="Filtrar por precio"
            >
              <option value="all" className="bg-zinc-900">
                Todos los precios
              </option>
              <option value="low" className="bg-zinc-900">
                Hasta S/20
              </option>
              <option value="mid" className="bg-zinc-900">
                S/20 a S/35
              </option>
              <option value="high" className="bg-zinc-900">
                Desde S/35
              </option>
            </select>
            <button
              type="button"
              onClick={() => setOnlyFeatured((prev) => !prev)}
              className={
                onlyFeatured
                  ? 'hidden rounded-xl bg-forest-500/20 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-forest-400/60 md:block'
                  : 'hidden rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-white/10 md:block'
              }
            >
              Solo destacados
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuSearch('')
                setPriceFilter('all')
                setOnlyFeatured(false)
              }}
              className="hidden rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 md:block"
              disabled={!hasMenuFilters}
            >
              Limpiar filtros
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {filteredMenu.length === 0 ? (
              <div className="sm:col-span-2 rounded-2xl bg-white/5 p-6 text-sm text-zinc-300 ring-1 ring-white/10">
                No hay resultados con esos filtros. Prueba con otra búsqueda o limpia los filtros.
              </div>
            ) : (
              filteredMenu.map((x) => (
              <div
                key={x.id}
                className="group relative overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-white/10"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                  <img
                    src={getItemImageUrl(x)}
                    alt={x.name}
                    className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => shareProduct(x)}
                  className="absolute left-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/95 text-white ring-1 ring-green-200/40 transition hover:scale-105 hover:bg-green-400"
                  aria-label={`Compartir ${x.name} por WhatsApp`}
                >
                  <MessageCircle className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(x.id)}
                  className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-black/90 text-white ring-1 ring-white/25 transition hover:scale-105 hover:bg-black"
                  aria-label={`Agregar ${x.name} al carrito`}
                >
                  {lastAddedItemId === x.id ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
                </button>
                <div className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-base font-semibold text-white">{x.name}</div>
                      {x.badge ? (
                        <span className="rounded-lg bg-forest-500/15 px-2 py-0.5 text-[11px] font-semibold text-forest-100 ring-1 ring-forest-400/20">
                          {x.badge}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-zinc-400">{x.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openProductDetails(x)}
                        className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/10 hover:bg-white/10"
                      >
                        <Eye className="h-4 w-4" />
                        Ver detalle
                      </button>
                      <button
                        type="button"
                        onClick={() => shareProduct(x)}
                        className="inline-flex items-center gap-2 rounded-xl bg-green-500 px-3 py-2 text-xs font-semibold text-white ring-1 ring-green-300/60 hover:bg-green-400"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-white">{formatCOP(x.price)}</div>
                    <button
                      type="button"
                      onClick={() => addToCart(x.id)}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl bg-black/85 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-black"
                    >
                      {lastAddedItemId === x.id ? (
                        <>
                          <Check className="h-4 w-4" />
                          Agregado ✓
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          Agregar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
              ))
            )}
          </div>
        </section>

        <section id="destacados" className="mx-auto max-w-6xl px-4 pb-14">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-sm font-semibold text-white">{copy.destacados_1_title}</div>
              <div className="mt-1 text-sm text-zinc-400">{copy.destacados_1_text}</div>
            </div>
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-sm font-semibold text-white">{copy.destacados_2_title}</div>
              <div className="mt-1 text-sm text-zinc-400">{copy.destacados_2_text}</div>
            </div>
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-sm font-semibold text-white">{copy.destacados_3_title}</div>
              <div className="mt-1 text-sm text-zinc-400">{copy.destacados_3_text}</div>
            </div>
          </div>
        </section>

        <section id="nosotros" className="mx-auto max-w-6xl px-4 py-12">
          <div className="rounded-3xl bg-gradient-to-br from-white/10 to-white/5 p-8 ring-1 ring-white/10">
            <h2 className="text-2xl font-semibold text-white">{copy.nosotros_title}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">
              {copy.nosotros_text}
            </p>
          </div>
        </section>

        <section id="ubicacion" className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <h2 className="text-xl font-semibold text-white">{copy.ubicacion_title}</h2>
              <div className="mt-3 text-sm text-zinc-300">
                <div className="font-semibold text-white">{copy.ubicacion_direccion_title}</div>
                <div className="mt-1 text-zinc-400">{copy.ubicacion_direccion_text}</div>
                <div className="mt-4 font-semibold text-white">{copy.ubicacion_horarios_title}</div>
                <div className="mt-1 text-zinc-400">{copy.ubicacion_horario_1}</div>
                <div className="text-zinc-400">{copy.ubicacion_horario_2}</div>
              </div>
            </div>
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <h2 className="text-xl font-semibold text-white">{copy.pedidos_title}</h2>
              <p className="mt-3 text-sm text-zinc-400">
                {copy.pedidos_text}
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-forest-500 px-5 py-3 text-sm font-semibold text-white hover:bg-forest-400"
              >
                {copy.pedidos_cta}
              </button>
            </div>
          </div>
        </section>

        <section id="contacto" className="mx-auto max-w-6xl px-4 py-12">
          <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
            <h2 className="text-xl font-semibold text-white">{copy.contacto_title}</h2>
            <div className="mt-3 grid gap-4 text-sm text-zinc-400 sm:grid-cols-3">
              <div>
                <div className="font-semibold text-white">{copy.contacto_phone_title}</div>
                <div className="mt-1">{copy.contacto_phone_value}</div>
              </div>
              <div>
                <div className="font-semibold text-white">{copy.contacto_email_title}</div>
                <div className="mt-1">{copy.contacto_email_value}</div>
              </div>
              <div>
                <div className="font-semibold text-white">{copy.contacto_social_title}</div>
                <div className="mt-1">{copy.contacto_social_value}</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} Antojos Selváticos</div>
          <div className="text-zinc-500">{copy.footer_right}</div>
        </div>
      </footer>

      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`fixed left-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg ring-1 ring-green-300/40 transition hover:scale-105 hover:bg-green-400 ${
          cartCount > 0 ? 'bottom-24 sm:bottom-5' : 'bottom-5'
        }`}
        aria-label="Abrir WhatsApp"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.66 15l-1.17 4.27 4.38-1.15A10 10 0 1 0 12 2Zm5.74 14.3c-.23.64-1.35 1.18-1.86 1.25-.47.06-1.07.09-1.73-.12-.4-.13-.92-.3-1.58-.58-2.78-1.2-4.58-4.02-4.72-4.2-.14-.18-1.13-1.5-1.13-2.86 0-1.36.71-2.03.96-2.31.25-.27.55-.34.73-.34.18 0 .36 0 .52.01.17 0 .4-.06.62.46.23.55.78 1.88.85 2.02.07.14.11.3.02.49-.09.18-.14.3-.28.46-.14.16-.29.36-.42.48-.14.13-.28.27-.12.53.16.27.72 1.19 1.55 1.93 1.07.95 1.98 1.25 2.25 1.4.27.14.42.12.58-.07.16-.18.69-.81.87-1.09.18-.27.36-.23.6-.14.25.09 1.58.75 1.85.89.27.13.45.2.52.32.06.12.06.69-.17 1.33Z" />
        </svg>
      </a>

      <div className={isCartOpen ? 'fixed inset-0 z-50' : 'pointer-events-none fixed inset-0 z-50'}>
        <div
          className={
            isCartOpen
              ? 'absolute inset-0 bg-black/60 opacity-100 transition-opacity'
              : 'absolute inset-0 bg-black/60 opacity-0 transition-opacity'
          }
          onClick={() => setIsCartOpen(false)}
          aria-hidden="true"
        />

        <aside
          className={
            isCartOpen
              ? 'absolute right-0 top-0 h-full w-full max-w-md translate-x-0 border-l border-white/10 bg-zinc-950 transition-transform'
              : 'absolute right-0 top-0 h-full w-full max-w-md translate-x-full border-l border-white/10 bg-zinc-950 transition-transform'
          }
          aria-label="Carrito de compras"
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <div className="text-base font-semibold text-white">{copy.cart_title}</div>
                <div className="text-xs text-zinc-400">{cartCount} ítems • {formatCOP(cartTotal)}</div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center justify-center rounded-xl bg-white/5 p-2 text-white ring-1 ring-white/10 hover:bg-white/10"
                aria-label="Cerrar carrito"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto px-5 py-4">
              {cartDetailed.length === 0 ? (
                <div className="rounded-2xl bg-white/5 p-6 text-sm text-zinc-300 ring-1 ring-white/10">
                  {copy.cart_empty}
                </div>
              ) : (
                <div className="grid gap-3">
                  {cartDetailed.map(({ item, qty, subtotal }) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-white">{item.name}</div>
                          <div className="mt-1 text-xs text-zinc-400">{formatCOP(item.price)} c/u</div>
                        </div>
                        <div className="text-sm font-semibold text-white">{formatCOP(subtotal)}</div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-xl bg-black/20 ring-1 ring-white/10">
                          <button
                            type="button"
                            onClick={() => decQty(item.id)}
                            className="rounded-xl p-2 text-white hover:bg-white/10"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <input
                            value={qty}
                            onChange={(e) => setQty(item.id, Number(e.target.value))}
                            inputMode="numeric"
                            className="w-10 bg-transparent text-center text-sm text-white outline-none"
                            aria-label="Cantidad"
                          />
                          <button
                            type="button"
                            onClick={() => incQty(item.id)}
                            className="rounded-xl p-2 text-white hover:bg-white/10"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.filter((x) => x.itemId !== item.id))}
                          className="text-xs font-semibold text-zinc-300 hover:text-white"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 p-5">
              <div className="flex items-center justify-between text-sm">
                <div className="text-zinc-400">{copy.cart_total_label}</div>
                <div className="font-semibold text-white">{formatCOP(cartTotal)}</div>
              </div>
              <button
                type="button"
                onClick={continueShopping}
                className="mt-4 w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-white ring-1 ring-forest-400/40 shadow-[0_0_14px_rgba(34,197,94,0.35)] hover:bg-white/10"
              >
                Seguir agregando
              </button>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={clearCart}
                  className="rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-white/10"
                  disabled={cartDetailed.length === 0}
                >
                  {copy.cart_clear}
                </button>
                <button
                  type="button"
                  onClick={confirmOrder}
                  className="rounded-xl bg-forest-500 px-4 py-3 text-sm font-semibold text-white ring-1 ring-forest-300/70 shadow-[0_0_16px_rgba(34,197,94,0.55)] hover:bg-forest-400 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={cartDetailed.length === 0}
                >
                  {copy.cart_confirm}
                </button>
              </div>
              <div className="mt-3 text-xs text-zinc-500">
                {copy.cart_disclaimer}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {cartCount > 0 && !isCartOpen ? (
        <div className="fixed inset-x-4 bottom-4 z-[60] rounded-2xl bg-zinc-900/95 p-3 ring-1 ring-white/10 shadow-lg backdrop-blur sm:hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-zinc-400">{cartCount} productos</div>
              <div className="text-sm font-semibold text-white">{formatCOP(cartTotal)}</div>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-black/85 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-black"
            >
              <ShoppingCart className="h-4 w-4" />
              Ver carrito
            </button>
          </div>
        </div>
      ) : null}

      {toastMessage ? (
        <div className="toast-pop fixed bottom-24 right-5 z-[70] rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white ring-1 ring-forest-400/50 shadow-[0_0_18px_rgba(34,197,94,0.35)]">
          {toastMessage}
        </div>
      ) : null}
    </div>
  )
}

export default App
