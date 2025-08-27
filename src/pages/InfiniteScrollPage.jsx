import React, { useState } from "react";
import { useInfiniteScroll } from "@hooks/useInfiniteScroll";
import { fetchItems, fetchPosts } from "@services/dataService";
import { ItemCard } from "@components/ItemCard";
import { LoadingSpinner, LoadingSkeleton } from "@components/LoadingSpinner";

const InfiniteScrollPage = () => {
  const [activeTab, setActiveTab] = useState("items");

  // Hook para items
  const {
    data: items,
    loading: itemsLoading,
    hasMore: hasMoreItems,
    error: itemsError,
    lastElementRef: itemsRef,
    reset: resetItems,
  } = useInfiniteScroll({
    fetchFunction: fetchItems,
    enabled: activeTab === "items",
  });

  // Hook para posts
  const {
    data: posts,
    loading: postsLoading,
    hasMore: hasMorePosts,
    error: postsError,
    lastElementRef: postsRef,
    reset: resetPosts,
  } = useInfiniteScroll({
    fetchFunction: fetchPosts,
    enabled: activeTab === "posts",
  });

  const handleTabChange = (tab) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
    }
  };

  const handleReset = () => {
    if (activeTab === "items") {
      resetItems();
    } else {
      resetPosts();
    }
  };

  const renderItems = () => {
    const currentData = activeTab === "items" ? items : posts;
    const currentLoading = activeTab === "items" ? itemsLoading : postsLoading;
    const currentHasMore = activeTab === "items" ? hasMoreItems : hasMorePosts;
    const currentError = activeTab === "items" ? itemsError : postsError;
    const currentRef = activeTab === "items" ? itemsRef : postsRef;

    if (currentError) {
      return (
        <div className="text-center py-12">
          <div className="text-red-600 mb-4">
            <svg
              className="w-12 h-12 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error al cargar los datos
          </h3>
          <p className="text-gray-600 mb-4">{currentError}</p>
          <button
            onClick={handleReset}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Intentar nuevamente
          </button>
        </div>
      );
    }

    if (currentData.length === 0 && currentLoading) {
      return <LoadingSkeleton />;
    }

    if (currentData.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No hay datos disponibles
          </h3>
          <p className="text-gray-600">
            No se encontraron elementos para mostrar.
          </p>
        </div>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentData.map((item, index) => {
            if (activeTab === "items") {
              return (
                <ItemCard
                  key={item.id}
                  item={item}
                  isLast={index === currentData.length - 1}
                  lastElementRef={currentRef}
                />
              );
            } else {
              return (
                <div
                  key={item.id}
                  ref={index === currentData.length - 1 ? currentRef : null}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm mb-3">{item.content}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Por {item.author}</span>
                    <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            }
          })}
        </div>

        {currentLoading && <LoadingSpinner text="Cargando más elementos..." />}

        {!currentHasMore && currentData.length > 0 && (
          <div className="text-center py-8">
            <p className="text-gray-600">
              🎉 ¡Has llegado al final! No hay más elementos para cargar.
            </p>
            <button
              onClick={handleReset}
              className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
            >
              Volver al inicio
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Infinite Scroll Demo
          </h1>
          <p className="text-gray-600">
            Desplázate hacia abajo para cargar más contenido automáticamente
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md">
            <button
              onClick={() => handleTabChange("items")}
              className={`px-4 py-2 rounded-md transition-all ${
                activeTab === "items"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Items ({items.length})
            </button>
            <button
              onClick={() => handleTabChange("posts")}
              className={`px-4 py-2 rounded-md transition-all ${
                activeTab === "posts"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Posts ({posts.length})
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {activeTab === "items" ? items.length : posts.length}
              </div>
              <div className="text-sm text-gray-600">Elementos cargados</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {activeTab === "items"
                  ? hasMoreItems
                    ? "✓"
                    : "✗"
                  : hasMorePosts
                    ? "✓"
                    : "✗"}
              </div>
              <div className="text-sm text-gray-600">Más disponibles</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {activeTab === "items"
                  ? itemsLoading
                    ? "⟳"
                    : "✓"
                  : postsLoading
                    ? "⟳"
                    : "✓"}
              </div>
              <div className="text-sm text-gray-600">Estado</div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">{renderItems()}</div>
      </div>
    </div>
  );
};

export default InfiniteScrollPage;
