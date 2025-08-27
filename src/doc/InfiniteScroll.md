# Infinite Scroll

## Introducción

Este sistema implementa un **scroll infinito** (infinite scrolling) completamente funcional y modular para aplicaciones React. El infinite scroll es una técnica de UX que carga contenido automáticamente cuando el usuario se acerca al final de la página, eliminando la necesidad de paginación manual.

---

## 🏗️ Arquitectura del Sistema

```
src/
├── hooks/
│   └── useInfiniteScroll.js     # Hook principal con toda la lógica
├── services/
│   └── dataService.js           # Simulación de APIs
├── components/
│   ├── ItemCard.jsx             # Componente de tarjeta individual
│   └── LoadingSpinner.jsx       # Componentes de loading
├── pages/
│   └── InfiniteScrollPage.jsx   # Página principal
└── App.jsx                      # Componente raíz
```

---

## 🪝 useInfiniteScroll Hook - Análisis Detallado

### **Propósito**
Este hook encapsula toda la lógica compleja del infinite scroll, haciéndolo reutilizable y fácil de implementar.

### **Parámetros de Entrada**
```javascript
const {
  data,
  loading,
  hasMore,
  error,
  lastElementRef,
  loadMore,
  reset,
  page
} = useInfiniteScroll({
  fetchFunction,    // Función que obtiene los datos
  initialPage = 1,  // Página inicial
  threshold = 100,  // Distancia en px para activar carga
  enabled = true    // Si está habilitado o no
});
```

### **Estados Internos**

#### 1. **Estado de Datos**
```javascript
const [data, setData] = useState([]);
```
- **Propósito**: Almacena todos los elementos cargados
- **Comportamiento**: Se acumulan nuevos datos con el spread operator `[...prevData, ...result.data]`

#### 2. **Estado de Carga**
```javascript
const [loading, setLoading] = useState(false);
```
- **Propósito**: Indica si hay una petición en curso
- **Uso**: Evita múltiples peticiones simultáneas y muestra indicadores visuales

#### 3. **Estado de Disponibilidad**
```javascript
const [hasMore, setHasMore] = useState(true);
```
- **Propósito**: Indica si quedan más datos por cargar
- **Lógica**: Se actualiza basado en la cantidad de datos recibidos vs esperados

#### 4. **Estado de Error**
```javascript
const [error, setError] = useState(null);
```
- **Propósito**: Almacena mensajes de error para mostrar al usuario
- **Manejo**: Se limpia en cada nueva petición exitosa

#### 5. **Página Actual**
```javascript
const [page, setPage] = useState(initialPage);
```
- **Propósito**: Controla qué página solicitar en la próxima petición
- **Incremento**: Se aumenta después de cada carga exitosa

### **Refs Críticos**

#### 1. **Observer Ref**
```javascript
const observerRef = useRef();
```
- **Propósito**: Mantiene referencia al `IntersectionObserver`
- **Limpieza**: Se desconecta automáticamente en cleanup

#### 2. **Loading Ref**
```javascript
const loadingRef = useRef(false);
```
- **Propósito**: Previene race conditions usando una ref en lugar de state
- **Ventaja**: Evita renders innecesarios y asegura consistencia

### **Funciones Principales**

#### 1. **loadMore() - Función de Carga**
```javascript
const loadMore = useCallback(async () => {
  if (loadingRef.current || !hasMore || !enabled) return;
  
  loadingRef.current = true;
  setLoading(true);
  setError(null);

  try {
    const result = await fetchFunction(page);
    
    if (result.data && result.data.length > 0) {
      setData(prevData => [...prevData, ...result.data]);
      setPage(prevPage => prevPage + 1);
      
      if (result.data.length < (result.pageSize || 20)) {
        setHasMore(false);
      }
    } else {
      setHasMore(false);
    }
  } catch (err) {
    setError(err.message || 'Error loading data');
  } finally {
    setLoading(false);
    loadingRef.current = false;
  }
}, [fetchFunction, page, hasMore, enabled]);
```

**Flujo de ejecución:**
1. **Validaciones**: Verifica que no esté cargando, haya más datos y esté habilitado
2. **Preparación**: Activa loading y limpia errores
3. **Petición**: Llama a la función de fetch con la página actual
4. **Procesamiento**: Acumula datos y determina si hay más disponibles
5. **Manejo de errores**: Captura y almacena errores para mostrar al usuario
6. **Limpieza**: Desactiva loading sin importar el resultado

#### 2. **lastElementRef() - Callback Ref para Observer**
```javascript
const lastElementRef = useCallback((node) => {
  if (loading) return;
  
  if (observerRef.current) observerRef.current.disconnect();
  
  observerRef.current = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore && enabled) {
        loadMore();
      }
    },
    {
      threshold: 0.1,
      rootMargin: `${threshold}px`
    }
  );
  
  if (node) observerRef.current.observe(node);
}, [loading, hasMore, loadMore, threshold, enabled]);
```

**Explicación del IntersectionObserver:**
- **threshold: 0.1**: Se activa cuando el 10% del elemento es visible
- **rootMargin**: Área adicional alrededor del viewport para activación temprana
- **Reconexión**: Se reconecta cada vez que cambia el último elemento

#### 3. **reset() - Función de Reinicio**
```javascript
const reset = useCallback(() => {
  setData([]);
  setPage(initialPage);
  setHasMore(true);
  setError(null);
  setLoading(false);
  loadingRef.current = false;
}, [initialPage]);
```

### **Effects y Ciclo de Vida**

#### 1. **Carga Inicial**
```javascript
useEffect(() => {
  if (enabled && data.length === 0 && !loadingRef.current) {
    loadMore();
  }
}, [enabled]);
```
- **Propósito**: Carga datos iniciales cuando el hook se habilita
- **Condiciones**: Solo si está habilitado, no hay datos y no está cargando

#### 2. **Cleanup del Observer**
```javascript
useEffect(() => {
  return () => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }
  };
}, []);
```
- **Propósito**: Limpia el observer al desmontar el componente
- **Importancia**: Evita memory leaks

---

## 🔧 Data Service - Simulación de API

### **Funciones Principales**

#### 1. **fetchItems()**
```javascript
export const fetchItems = async (page = 1, pageSize = 20) => {
  // Simula delay de red
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
  
  // Simula fin de datos después de página 15
  if (page > 15) {
    return {
      data: [],
      page,
      pageSize,
      hasMore: false,
      total: 300
    };
  }
  
  const data = generateMockData(page, pageSize);
  
  return {
    data,
    page,
    pageSize,
    hasMore: page < 15,
    total: 300
  };
};
```

**Características del servicio:**
- **Delay realista**: Entre 800ms y 1200ms para simular red real
- **Paginación**: 20 items por página por defecto
- **Límite de datos**: 15 páginas máximo (300 items total)
- **Formato consistente**: Retorna siempre el mismo formato de respuesta

#### 2. **generateMockData()**
```javascript
const generateMockData = (page, pageSize = 20) => {
  const startIndex = (page - 1) * pageSize;
  const data = [];
  
  for (let i = 0; i < pageSize; i++) {
    const index = startIndex + i + 1;
    data.push({
      id: index,
      title: `Item ${index}`,
      description: `Descripción del item ${index}...`,
      category: ['Tecnología', 'Ciencia', 'Arte'][Math.floor(Math.random() * 3)],
      image: `https://picsum.photos/300/200?random=${index}`,
      date: new Date(Date.now() - Math.random() * 10000000000).toLocaleDateString(),
      views: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 1000)
    });
  }
  
  return data;
};
```

---

## 🧩 Componentes UI

### **ItemCard Component**

#### **Propósito**
Renderiza cada item individual con un diseño atractivo y funcional.

#### **Props**
```javascript
<ItemCard 
  item={item}                    // Objeto con datos del item
  isLast={index === length - 1}  // Si es el último elemento
  lastElementRef={ref}           // Ref para el observer
/>
```

#### **Ref Condicional**
```javascript
const cardRef = isLast ? lastElementRef : null;
```
- **Lógica**: Solo el último elemento recibe la ref del observer
- **Optimización**: Evita observers innecesarios en todos los elementos

### **Loading Components**

#### 1. **LoadingSpinner**
```javascript
<LoadingSpinner 
  size="md"                    // 'sm', 'md', 'lg'
  text="Cargando más..."       // Texto personalizable
/>
```

#### 2. **LoadingSkeleton**
- **Propósito**: Muestra placeholders mientras carga el contenido inicial
- **Animación**: Utiliza `animate-pulse` de Tailwind
- **Layout**: Mantiene el mismo diseño que los elementos reales

---

## 📄 Página Principal - InfiniteScrollPage

### **Estado y Lógica**

#### **Múltiples Hooks**
```javascript
// Hook para items
const {
  data: items,
  loading: itemsLoading,
  // ... otros estados
} = useInfiniteScroll({
  fetchFunction: fetchItems,
  enabled: activeTab === 'items'
});

// Hook para posts
const {
  data: posts,
  loading: postsLoading,
  // ... otros estados
} = useInfiniteScroll({
  fetchFunction: fetchPosts,
  enabled: activeTab === 'posts'
});
```

**Ventajas de múltiples hooks:**
- **Independencia**: Cada tab mantiene su propio estado
- **Performance**: Solo el tab activo hace peticiones
- **Consistencia**: Cada tab recuerda su progreso

#### **Sistema de Tabs**
```javascript
const [activeTab, setActiveTab] = useState('items');

const handleTabChange = (tab) => {
  if (tab !== activeTab) {
    setActiveTab(tab);
  }
};
```

### **Renderizado Condicional**

#### **Manejo de Estados**
```javascript
const renderItems = () => {
  const currentData = activeTab === 'items' ? items : posts;
  const currentLoading = activeTab === 'items' ? itemsLoading : postsLoading;
  const currentHasMore = activeTab === 'items' ? hasMoreItems : hasMorePosts;
  const currentError = activeTab === 'items' ? itemsError : postsError;
  const currentRef = activeTab === 'items' ? itemsRef : postsRef;

  // Lógica de renderizado basada en el estado actual...
};
```

#### **Estados de la UI**

1. **Estado de Error**
   - Muestra icono de alerta
   - Mensaje de error específico
   - Botón "Intentar nuevamente"

2. **Estado de Carga Inicial**
   - Muestra skeleton loading
   - Mantiene layout consistente

3. **Estado Vacío**
   - Mensaje amigable al usuario
   - Icono descriptivo

4. **Estado Normal**
   - Grid responsivo de elementos
   - Indicador de carga al final

5. **Estado de Fin**
   - Mensaje de finalización
   - Opción para reiniciar

---

## 🔄 Flujo de Funcionamiento

### **1. Inicialización**
```
Usuario entra a la página
    ↓
Hook se inicializa con enabled=true
    ↓
useEffect detecta data.length === 0
    ↓
Llama automáticamente a loadMore()
    ↓
Muestra LoadingSkeleton mientras carga
```

### **2. Carga de Datos**
```
loadMore() se ejecuta
    ↓
Valida condiciones (no cargando, hay más datos, habilitado)
    ↓
Activa loading state (muestra spinner)
    ↓
Llama a fetchFunction con página actual
    ↓
Procesa respuesta y acumula datos
    ↓
Actualiza page counter
    ↓
Determina si hay más datos disponibles
    ↓
Actualiza UI con nuevos elementos
```

### **3. Scroll Infinito**
```
Usuario hace scroll hacia abajo
    ↓
Último elemento se acerca al viewport
    ↓
IntersectionObserver detecta intersección
    ↓
Callback se ejecuta si (isIntersecting && hasMore && enabled)
    ↓
Llama a loadMore() automáticamente
    ↓
Proceso se repite hasta que no hay más datos
```

### **4. Cambio de Tab**
```
Usuario clickea nueva tab
    ↓
setActiveTab cambia el estado
    ↓
Hook anterior se deshabilita (enabled=false)
    ↓
Hook nuevo se habilita (enabled=true)
    ↓
Si no hay datos, inicia carga automática
    ↓
Observer se reconecta al nuevo conjunto de datos
```

---

## ⚡ Optimizaciones Implementadas

### **1. Prevención de Race Conditions**
```javascript
const loadingRef = useRef(false);

if (loadingRef.current || !hasMore || !enabled) return;
loadingRef.current = true;
```
- **Problema**: Múltiples peticiones simultáneas
- **Solución**: Ref que se actualiza sincrónicamente

### **2. Observer Reconexión Inteligente**
```javascript
if (observerRef.current) observerRef.current.disconnect();
observerRef.current = new IntersectionObserver(/* ... */);
```
- **Problema**: Memory leaks y observers obsoletos
- **Solución**: Desconectar antes de crear nuevo observer

### **3. Callback Memoization**
```javascript
const loadMore = useCallback(async () => {
  // ...
}, [fetchFunction, page, hasMore, enabled]);
```
- **Problema**: Recreación innecesaria de funciones
- **Solución**: useCallback con dependencias específicas

### **4. Lazy Loading de Imágenes**
```javascript
<img 
  src={item.image}
  loading="lazy"    // Navegador maneja la carga diferida
  // ...
/>
```

### **5. Threshold Configurable**
```javascript
rootMargin: `${threshold}px`
```
- **Propósito**: Permite ajustar cuándo activar la carga
- **Default**: 100px antes de llegar al final

---

## 🎨 Características de UX/UI

### **1. Estados Visuales Claros**
- **Skeleton Loading**: Para carga inicial
- **Spinner**: Para más contenido
- **Estados de error**: Con opciones de recuperación
- **Estado vacío**: Mensajes informativos

### **2. Feedback Visual**
- **Contadores en tiempo real**: Elementos cargados
- **Indicadores de estado**: Más disponibles, cargando
- **Transiciones suaves**: Hover effects, animaciones

### **3. Diseño Responsivo**
```css
grid-cols-1 md:grid-cols-2 lg:grid-cols-3
```
- **Mobile**: 1 columna
- **Tablet**: 2 columnas  
- **Desktop**: 3 columnas

### **4. Accesibilidad**
- **Alt texts**: En todas las imágenes
- **Loading states**: Para screen readers
- **Semantic HTML**: Estructura clara

---

## 🛠️ Casos de Uso y Extensiones

### **1. Diferentes Tipos de Contenido**
```javascript
// Para feeds de redes sociales
const feedHook = useInfiniteScroll({
  fetchFunction: fetchSocialPosts,
  threshold: 200  // Carga más temprano
});

// Para productos de e-commerce
const productsHook = useInfiniteScroll({
  fetchFunction: fetchProducts,
  initialPage: 0  // API que empieza en 0
});
```

### **2. Filtros y Búsquedas**
```javascript
const searchHook = useInfiniteScroll({
  fetchFunction: (page) => searchItems(query, page),
  enabled: query.length > 2  // Solo buscar con 3+ caracteres
});

// Resetear cuando cambie la búsqueda
useEffect(() => {
  searchHook.reset();
}, [query]);
```

### **3. Configuración Avanzada**
```javascript
const advancedHook = useInfiniteScroll({
  fetchFunction: fetchData,
  threshold: 300,        // Carga 300px antes
  initialPage: 1,        // Página inicial
  enabled: !isOffline    // Deshabilitar cuando offline
});
```

---

## 🐛 Manejo de Errores

### **1. Errores de Red**
```javascript
try {
  const result = await fetchFunction(page);
} catch (err) {
  setError(err.message || 'Error loading data');
  console.error('Error in infinite scroll:', err);
}
```

### **2. Retry Functionality**
```javascript
const handleReset = () => {
  if (activeTab === 'items') {
    resetItems();  // Limpia error y reinicia
  }
};
```

### **3. Estados de Gracia**
- **Timeout handling**: En el servicio de datos
- **Fallback UI**: Estados vacíos informativos
- **Error boundaries**: Para capturar errores de componentes

---

## 📊 Métricas y Monitoring

### **1. Estados Observables**
```javascript
// Datos para analytics
const stats = {
  totalItems: data.length,
  currentPage: page - 1,
  hasMore: hasMore,
  isLoading: loading,
  errorCount: error ? 1 : 0
};
```

### **2. Performance Tracking**
```javascript
// En el servicio, podrías agregar:
const startTime = performance.now();
const result = await fetchFunction(page);
const loadTime = performance.now() - startTime;
console.log(`Page ${page} loaded in ${loadTime}ms`);
```

---

## 🚀 Mejoras Futuras

### **1. Virtualizacion**
Para listas muy largas, implementar windowing:
```javascript
// Con react-window o react-virtualized
import { FixedSizeList as List } from 'react-window';
```

### **2. Cache Inteligente**
```javascript
// Cache de páginas ya cargadas
const cache = useRef(new Map());

const loadMore = useCallback(async () => {
  if (cache.current.has(page)) {
    const cachedData = cache.current.get(page);
    setData(prev => [...prev, ...cachedData]);
    return;
  }
  // ... resto de la lógica
}, []);
```

### **3. Prefetching**
```javascript
// Cargar siguiente página en background
const prefetchNext = useCallback(async () => {
  if (!loading && hasMore) {
    const nextPage = page + 1;
    fetchFunction(nextPage).then(result => {
      cache.current.set(nextPage, result.data);
    });
  }
}, [page, loading, hasMore]);
```

### **4. Offline Support**
```javascript
// Con service workers o IndexedDB
const offlineHook = useInfiniteScroll({
  fetchFunction: async (page) => {
    if (navigator.onLine) {
      return await fetchOnlineData(page);
    } else {
      return await fetchOfflineData(page);
    }
  }
});
```

---

## ✅ Conclusión

Este sistema de infinite scroll proporciona:

- **Modularidad**: Componentes reutilizables y bien separados
- **Performance**: Optimizaciones para evitar renders innecesarios
- **UX**: Estados claros y transiciones suaves
- **Escalabilidad**: Fácil de extender y personalizar
- **Robustez**: Manejo completo de errores y edge cases

La implementación sigue las mejores prácticas de React y es completamente funcional para proyectos reales.