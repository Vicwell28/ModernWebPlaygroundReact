/**
 * @fileoverview Simulador de API con paginación para desarrollo y testing
 * @author Tu nombre
 * @version 1.0.0
 */

/**
 * Genera datos simulados para demostración con estructura realista
 * @param {number} page - Número de página (empezando en 1)
 * @param {number} [pageSize=20] - Cantidad de elementos por página
 * @returns {Array<Object>} Array de objetos con datos simulados
 * @example
 * const data = generateMockData(1, 10);
 * console.log(data); // Array con 10 elementos
 */
const generateMockData = (page, pageSize = 20) => {
  const startIndex = (page - 1) * pageSize;
  const data = [];

  for (let i = 0; i < pageSize; i++) {
    const index = startIndex + i + 1;
    data.push({
      /** @type {number} ID único del elemento */
      id: index,
      /** @type {string} Título descriptivo del item */
      title: `Item ${index}`,
      /** @type {string} Descripción detallada del contenido */
      description: `Esta es la descripción del item número ${index}. Contiene información relevante y útil.`,
      /** @type {string} Categoría aleatoria del contenido */
      category: ["Tecnología", "Ciencia", "Arte", "Deportes", "Música"][
        Math.floor(Math.random() * 5)
      ],
      /** @type {string} URL de imagen placeholder */
      image: `https://picsum.photos/300/200?random=${index}`,
      /** @type {string} Fecha formateada del elemento */
      date: new Date(
        Date.now() - Math.random() * 10000000000
      ).toLocaleDateString(),
      /** @type {number} Número de visualizaciones */
      views: Math.floor(Math.random() * 10000),
      /** @type {number} Número de likes recibidos */
      likes: Math.floor(Math.random() * 1000),
    });
  }

  return data;
};

/**
 * @typedef {Object} ApiResponse
 * @property {Array<Object>} data - Array de elementos obtenidos
 * @property {number} page - Número de página actual
 * @property {number} pageSize - Tamaño de página utilizado
 * @property {boolean} hasMore - Indica si hay más páginas disponibles
 * @property {number} total - Total de elementos disponibles
 */

/**
 * Simula una llamada a API con delay realista y paginación
 * @async
 * @param {number} [page=1] - Número de página a obtener
 * @param {number} [pageSize=20] - Cantidad de elementos por página
 * @returns {Promise<ApiResponse>} Respuesta con datos paginados y metadata
 * @throws {Error} Cuando hay un error en la simulación
 * @example
 * // Obtener primera página con 20 elementos
 * const result = await fetchItems(1, 20);
 * console.log(result.data); // Array con datos
 * console.log(result.hasMore); // true/false
 *
 * @example
 * // Obtener página específica
 * const page3 = await fetchItems(3, 15);
 */
export const fetchItems = async (page = 1, pageSize = 20) => {
  // Simulamos delay de red realista (800ms - 1.8s)
  await new Promise((resolve) =>
    setTimeout(resolve, 800 + Math.random() * 1000)
  );

  // Simulamos que después de la página 15 no hay más datos
  if (page > 15) {
    return {
      data: [],
      page,
      pageSize,
      hasMore: false,
      total: 300,
    };
  }

  const data = generateMockData(page, pageSize);

  return {
    data,
    page,
    pageSize,
    hasMore: page < 15,
    total: 300,
  };
};

/**
 * @typedef {Object} Post
 * @property {number} id - ID único del post
 * @property {string} title - Título del post
 * @property {string} content - Contenido completo del post
 * @property {string} author - Nombre del autor
 * @property {string} timestamp - Fecha y hora en formato ISO
 * @property {Array<string>} tags - Array de etiquetas relacionadas
 */

/**
 * @typedef {Object} PostsResponse
 * @property {Array<Post>} data - Array de posts
 * @property {number} pageSize - Tamaño de página fijo (15)
 */

/**
 * Servicio alternativo para obtener posts con estructura diferente
 * @async
 * @param {number} [page=1] - Número de página a obtener
 * @returns {Promise<PostsResponse>} Respuesta con posts y metadata limitada
 * @example
 * // Obtener posts de la primera página
 * const posts = await fetchPosts(1);
 * posts.data.forEach(post => {
 *   console.log(`${post.title} por ${post.author}`);
 * });
 */
export const fetchPosts = async (page = 1) => {
  // Simulamos delay fijo de 1 segundo
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Límite máximo de 10 páginas
  if (page > 10) {
    return { data: [], pageSize: 15 };
  }

  /**
   * Generamos 15 posts por página con contenido Lorem Ipsum
   */
  const posts = Array.from({ length: 15 }, (_, index) => {
    const id = (page - 1) * 15 + index + 1;
    return {
      id,
      title: `Post ${id}`,
      content: `Este es el contenido del post número ${id}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`,
      author: `Autor ${Math.floor(Math.random() * 10) + 1}`,
      timestamp: new Date(
        Date.now() - Math.random() * 30000000000
      ).toISOString(),
      /** @type {Array<string>} Tags seleccionados aleatoriamente */
      tags: ["react", "javascript", "web", "frontend"].slice(
        0,
        Math.floor(Math.random() * 4) + 1
      ),
    };
  });

  return { data: posts, pageSize: 15 };
};
