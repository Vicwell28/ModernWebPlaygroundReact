import { useState, useEffect, useCallback, useRef } from "react";

/**
 * @fileoverview Hook personalizado para implementar scroll infinito con Intersection Observer
 * @author Tu nombre
 * @version 1.0.0
 */

/**
 * @typedef {Object} FetchResult
 * @property {Array<any>} data - Array de elementos obtenidos de la API
 * @property {number} [pageSize] - Tamaño de página utilizado (opcional)
 * @property {boolean} [hasMore] - Indica si hay más datos disponibles (opcional)
 */

/**
 * @typedef {Function} FetchFunction
 * @param {number} page - Número de página a obtener
 * @returns {Promise<FetchResult>} Promesa que resuelve con los datos paginados
 */

/**
 * @typedef {Object} UseInfiniteScrollParams
 * @property {FetchFunction} fetchFunction - Función para obtener datos de la API
 * @property {number} [initialPage=1] - Página inicial desde donde empezar
 * @property {number} [threshold=100] - Distancia en píxeles antes del final para cargar más datos
 * @property {boolean} [enabled=true] - Si el scroll infinito está habilitado
 */

/**
 * @typedef {Object} UseInfiniteScrollReturn
 * @property {Array<any>} data - Array acumulativo con todos los datos cargados
 * @property {boolean} loading - Estado de carga actual
 * @property {boolean} hasMore - Indica si hay más datos disponibles para cargar
 * @property {string|null} error - Mensaje de error si ocurrió algún problema
 * @property {Function} lastElementRef - Ref callback para el último elemento visible
 * @property {Function} loadMore - Función para cargar manualmente más datos
 * @property {Function} reset - Función para resetear todo el estado del hook
 * @property {number} page - Página actual (ajustada para mostrar la página real)
 */

/**
 * Hook personalizado para implementar scroll infinito utilizando Intersection Observer API.
 * Maneja automáticamente la carga de datos, paginación, estados de carga y errores.
 *
 * @param {UseInfiniteScrollParams} params - Parámetros de configuración del hook
 * @returns {UseInfiniteScrollReturn} Objeto con datos y funciones para manejar el scroll infinito
 *
 * @example
 * // Uso básico
 * const { data, loading, hasMore, lastElementRef } = useInfiniteScroll({
 *   fetchFunction: fetchItems,
 *   threshold: 200,
 * });
 *
 * @example
 * // Con manejo de errores y reset
 * const { data, loading, error, reset, loadMore } = useInfiniteScroll({
 *   fetchFunction: async (page) => await api.getPosts(page),
 *   initialPage: 1,
 *   enabled: isLoggedIn,
 * });
 */
export const useInfiniteScroll = ({
  fetchFunction,
  initialPage = 1,
  threshold = 100,
  enabled = true,
}) => {
  // Estados principales del hook
  /** @type {[Array<any>, Function]} Array acumulativo de todos los elementos cargados */
  const [data, setData] = useState([]);

  /** @type {[boolean, Function]} Estado de carga actual */
  const [loading, setLoading] = useState(false);

  /** @type {[boolean, Function]} Indica si hay más datos disponibles */
  const [hasMore, setHasMore] = useState(true);

  /** @type {[string|null, Function]} Mensaje de error si algo falla */
  const [error, setError] = useState(null);

  /** @type {[number, Function]} Número de página actual */
  const [page, setPage] = useState(initialPage);

  // Referencias para control interno
  /** @type {React.MutableRefObject<IntersectionObserver>} Referencia al observer */
  const observerRef = useRef();

  /** @type {React.MutableRefObject<boolean>} Flag para prevenir cargas múltiples simultáneas */
  const loadingRef = useRef(false);

  /**
   * Función para cargar más datos de forma asíncrona.
   * Previene cargas múltiples y maneja errores automáticamente.
   *
   * @async
   * @function loadMore
   * @returns {Promise<void>}
   */
  const loadMore = useCallback(async () => {
    // Validaciones para evitar cargas innecesarias
    if (loadingRef.current || !hasMore || !enabled) return;

    // Marcamos como cargando para prevenir múltiples llamadas
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      /** @type {FetchResult} Resultado de la función de fetch */
      const result = await fetchFunction(page);

      // Procesamos los datos si existen
      if (result.data && result.data.length > 0) {
        // Agregamos nuevos datos al array existente
        setData((prevData) => [...prevData, ...result.data]);
        setPage((prevPage) => prevPage + 1);

        // Verificamos si hay más datos basándose en el tamaño de la respuesta
        if (result.data.length < (result.pageSize || 20)) {
          setHasMore(false);
        }
      } else {
        // No hay más datos disponibles
        setHasMore(false);
      }
    } catch (err) {
      // Manejo centralizado de errores
      setError(err.message || "Error loading data");
      console.error("Error in infinite scroll:", err);
    } finally {
      // Limpieza de estados de carga
      setLoading(false);
      loadingRef.current = false;
    }
  }, [fetchFunction, page, hasMore, enabled]);

  /**
   * Callback ref que configura el Intersection Observer en el último elemento.
   * Se ejecuta automáticamente cuando el elemento entra en el viewport.
   *
   * @param {HTMLElement|null} node - Elemento DOM a observar
   * @example
   * // Usar en el último elemento de la lista
   * <div ref={lastElementRef}>Último elemento</div>
   */
  const lastElementRef = useCallback(
    (node) => {
      // No configuramos observer si estamos cargando
      if (loading) return;

      // Desconectamos observer previo si existe
      if (observerRef.current) observerRef.current.disconnect();

      // Creamos nuevo Intersection Observer
      observerRef.current = new IntersectionObserver(
        (entries) => {
          // Si el elemento es visible y tenemos más datos, cargamos
          if (entries[0].isIntersecting && hasMore && enabled) {
            loadMore();
          }
        },
        {
          /** @type {number} Porcentaje de visibilidad requerido */
          threshold: 0.1,
          /** @type {string} Margen adicional para activar la carga */
          rootMargin: `${threshold}px`,
        }
      );

      // Observamos el nuevo elemento si existe
      if (node) observerRef.current.observe(node);
    },
    [loading, hasMore, loadMore, threshold, enabled]
  );

  /**
   * Effect para cargar datos iniciales cuando el hook se monta
   * o cuando se habilita después de estar deshabilitado.
   */
  useEffect(() => {
    if (enabled && data.length === 0 && !loadingRef.current) {
      loadMore();
    }
  }, [enabled]);

  /**
   * Función para resetear completamente el estado del hook.
   * Útil cuando necesitas empezar desde cero (ej: cambio de filtros).
   *
   * @function reset
   * @returns {void}
   * @example
   * // Resetear cuando cambian los filtros
   * useEffect(() => {
   *   reset();
   * }, [searchTerm, category]);
   */
  const reset = useCallback(() => {
    setData([]);
    setPage(initialPage);
    setHasMore(true);
    setError(null);
    setLoading(false);
    loadingRef.current = false;
  }, [initialPage]);

  /**
   * Effect de limpieza para desconectar el observer cuando el componente se desmonta.
   * Previene memory leaks.
   */
  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  // Retornamos todas las propiedades y funciones públicas
  return {
    /** @type {Array<any>} Datos acumulados de todas las páginas */
    data,
    /** @type {boolean} Si está cargando datos actualmente */
    loading,
    /** @type {boolean} Si hay más datos para cargar */
    hasMore,
    /** @type {string|null} Mensaje de error si ocurrió */
    error,
    /** @type {Function} Callback ref para el último elemento */
    lastElementRef,
    /** @type {Function} Función para cargar más datos manualmente */
    loadMore,
    /** @type {Function} Función para resetear el estado */
    reset,
    /** @type {number} Página actual (ajustada para UI) */
    page: page - 1,
  };
};
