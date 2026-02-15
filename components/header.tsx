"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  Search,
  User,
  Loader2,
  Heart,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/logo";
import { useCategories } from "@/hooks/use-categories";
import { useFavorites } from "@/contexts/favorites-context";
import { useAuth } from "@/contexts/auth-context";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const categoriesTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const registerTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { categories, loading: categoriesLoading } = useCategories();
  const {
    state: { items: favorites },
  } = useFavorites();
  const { user, logout, isAdmin } = useAuth();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isTyping, setIsTyping] = useState(false);
  const router = useRouter();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize searchTerm from URL params
  useEffect(() => {
    if (searchParams) {
      const q = searchParams?.get("q") || "";
      setSearchTerm(q);
    }
  }, [searchParams]);

  // Autocomplete state
  const [suggestions, setSuggestions] = useState<
    Array<{
      id: string | number;
      name: string;
      brand_slug: string | null;
      brand: string | null;
    }>
  >([]);
  const [suggesting, setSuggesting] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Sync search term with URL params, but only when URL actually changes
  useEffect(() => {
    const q = searchParams?.get("q") || "";
    // Only update if the URL search param is different from current search term
    // and user is not currently typing
    if (q !== searchTerm && !isTyping) {
      setSearchTerm(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Dynamic navigation (debounced) - only navigate when user stops typing
  useEffect(() => {
    if (isTyping) return; // Don't navigate while user is typing

    const handler = setTimeout(() => {
      const q = searchTerm.trim();
      const onProductsPage = pathname?.startsWith("/productos");

      // Only navigate if we're not on the products page or if the search term is different
      if (!onProductsPage && q.length > 0) {
        const targetPath = "/productos";
        const url = `${targetPath}?q=${encodeURIComponent(q)}`;
        router.replace(url);
      } else if (onProductsPage && q.length === 0) {
        // If we're on products page and search is empty, preserve other params like brand
        const currentBrand = searchParams?.get("brand");
        const url = currentBrand ? `/productos?brand=${currentBrand}` : "/productos";
        router.replace(url);
      } else if (onProductsPage && q.length > 0) {
        // Only update URL if the search term is actually different
        const currentQ = searchParams?.get("q") || "";
        if (currentQ !== q) {
          const currentBrand = searchParams?.get("brand");
          const brandParam = currentBrand ? `&brand=${currentBrand}` : "";
          const url = `/productos?q=${encodeURIComponent(q)}${brandParam}`;
          router.replace(url);
        }
      }
    }, 500); // Increased debounce time to be less aggressive
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, isTyping]);

  // Autocomplete: fetch product suggestions from Supabase
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const term = searchTerm.trim();
      if (term.length < 2) {
        setSuggestions([]);
        setSuggesting(false);
        return;
      }
      setSuggesting(true);
      try {
        const supabase = getSupabaseClient();
        if (!supabase) return;
        // Búsqueda normal primero
        let { data, error } = await supabase
          .from("products")
          .select("id,name,brand_slug,brand")
          .eq("is_published", true)
          .ilike("name", `%${term}%`)
          .limit(6);

        // Excepción especial para POWERMAKER
        if (term.toLowerCase().includes("powermaker")) {
          console.log("🔍 Buscando POWERMAKER en autocomplete...");
          const { data: powermakerData, error: powermakerError } =
            await supabase
              .from("products")
              .select("id,name,brand_slug,brand")
              .eq("is_published", true)
              .ilike("name", "%POWERMAKER%")
              .limit(3);

          if (!powermakerError && powermakerData && powermakerData.length > 0) {
            // Combinar resultados
            const existingIds = (data || []).map((p) => p.id);
            const powermakerProducts = powermakerData.filter(
              (p) => !existingIds.includes(p.id)
            );
            data = [...(data || []), ...powermakerProducts];
            console.log(
              "✅ POWERMAKER agregado al autocomplete:",
              powermakerProducts
            );
          }
        }
        if (!cancelled) {
          if (error) {
            console.error("Autocomplete error:", error);
            setSuggestions([]);
          } else {
            setSuggestions(data || []);
            setShowSuggestions(true);
          }
        }
      } catch (e) {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSuggesting(false);
      }
    };
    const t = setTimeout(run, 300); // Increased debounce for autocomplete
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [searchTerm]);

  // Close dropdown on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (categoriesTimeoutRef.current) {
        clearTimeout(categoriesTimeoutRef.current);
      }
      if (registerTimeoutRef.current) {
        clearTimeout(registerTimeoutRef.current);
      }
    };
  }, []);

  const triggerSearch = () => {
    const q = searchTerm.trim();
    const targetPath = "/productos";
    const url =
      q.length > 0 ? `${targetPath}?q=${encodeURIComponent(q)}` : targetPath;
    router.push(url);
  };

  const goToProduct = (id: string | number, name?: string) => {
    setShowSuggestions(false);
    setSearchTerm(name || "");

    // Siempre navegar a la página de productos con el filtro de búsqueda
    const q = name?.trim() || "";
    const targetPath = "/productos";
    const url = `${targetPath}?q=${encodeURIComponent(q)}`;
    router.push(url);
  };

  const handleCategoriesMouseEnter = () => {
    if (categoriesTimeoutRef.current) {
      clearTimeout(categoriesTimeoutRef.current);
    }
    setIsCategoriesOpen(true);
  };

  const handleCategoriesMouseLeave = () => {
    categoriesTimeoutRef.current = setTimeout(() => {
      setIsCategoriesOpen(false);
    }, 150); // Small delay before closing
  };

  const handleRegisterMouseEnter = () => {
    if (registerTimeoutRef.current) {
      clearTimeout(registerTimeoutRef.current);
    }
    setIsRegisterOpen(true);
  };

  const handleRegisterMouseLeave = () => {
    registerTimeoutRef.current = setTimeout(() => {
      setIsRegisterOpen(false);
    }, 150); // Small delay before closing
  };

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-foreground hover:text-primary transition-colors"
            >
              Inicio
            </Link>
            <Link
              href="/productos"
              className="text-foreground hover:text-primary transition-colors"
            >
              Productos
            </Link>
            <div 
              className="relative"
              onMouseEnter={handleCategoriesMouseEnter}
              onMouseLeave={handleCategoriesMouseLeave}
            >
              <button className="text-foreground hover:text-primary transition-colors flex items-center gap-1">
                Categorías
                <ChevronDown className="w-4 h-4" />
              </button>
              <div className={`absolute left-0 top-full w-64 bg-background border border-border rounded-lg shadow-lg p-4 transition-opacity duration-200 ${isCategoriesOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {categoriesLoading
                    ? Array.from({ length: 5 }).map((_, index) => (
                        <div
                          key={index}
                          className="h-4 bg-muted rounded animate-pulse"
                        />
                      ))
                    : categories.slice(0, 5).map((category) => (
                        <Link
                          key={category.id}
                          href={`/categoria/${category.slug}`}
                          className="block text-sm hover:text-primary transition-colors"
                        >
                          {category.name}
                        </Link>
                      ))}
                  <button
                    onClick={() => {
                      // Si estamos en la página principal, hacer scroll a la sección de categorías
                      if (pathname === '/') {
                        const categoriesSection = document.getElementById('categories-section');
                        if (categoriesSection) {
                          categoriesSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      } else {
                        // Si estamos en otra página, navegar a la página principal con scroll
                        router.push('/#categories-section');
                      }
                    }}
                    className="block text-sm text-primary hover:text-primary/80 transition-colors font-medium text-left"
                  >
                    Ver todas las categorías →
                  </button>
                </div>
              </div>
            </div>
            <div 
              className="relative"
              onMouseEnter={handleRegisterMouseEnter}
              onMouseLeave={handleRegisterMouseLeave}
            >
              <button className="text-foreground hover:text-primary transition-colors flex items-center gap-1">
                Quiero ser parte
                <ChevronDown className="w-4 h-4" />
              </button>
              <div className={`absolute left-0 top-full w-64 bg-background border border-border rounded-lg shadow-lg p-4 transition-opacity duration-200 ${isRegisterOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                <div className="space-y-2">
                  <a
                    href="https://portal.omnilife.com/registro?distributor_code=570053832CJZ&country_code=COL&lang=es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm hover:text-primary transition-colors"
                  >
                    Regístrate como distribuidor
                  </a>
                  <a
                    href="https://portal.omnilife.com/registro-cliente?distributor_code=570053832CJZ&country_code=COL&lang=es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm hover:text-primary transition-colors"
                  >
                    Regístrate como cliente admirable
                  </a>
                </div>
              </div>
            </div>
          </nav>

          {/* Search Bar */}
          <div className="hidden lg:flex items-center space-x-4 flex-1 max-w-md mx-8">
            <div className="relative flex-1" ref={dropdownRef}>
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors h-4 w-4" />
              <Input
                placeholder="Buscar productos..."
                className="pl-10 bg-muted/50 border-0 focus:bg-background"
                value={searchTerm}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsTyping(true);

                  // Clear existing timeout
                  if (typingTimeoutRef.current) {
                    clearTimeout(typingTimeoutRef.current);
                  }

                  // Reset typing state after a delay
                  typingTimeoutRef.current = setTimeout(() => {
                    setIsTyping(false);
                  }, 1000);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setIsTyping(false);
                    triggerSearch();
                  }
                }}
                onBlur={() => {
                  setTimeout(() => setIsTyping(false), 200);
                }}
              />

              {/* Autocomplete dropdown */}
              {showSuggestions &&
                (searchTerm.trim().length > 0 || suggesting) && (
                  <div className="absolute z-50 mt-2 w-full bg-background border border-border rounded-lg shadow-lg overflow-hidden">
                    {suggesting && (
                      <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" /> Buscando...
                      </div>
                    )}
                    {!suggesting && suggestions.length === 0 && (
                      <div className="px-3 py-2 text-sm text-muted-foreground">
                        Sin resultados
                      </div>
                    )}
                    {!suggesting &&
                      suggestions.map((s) => (
                        <button
                          key={s.id}
                          className="w-full text-left px-3 py-2 hover:bg-muted/50 text-sm"
                          onClick={() => goToProduct(s.id, s.name)}
                        >
                          <div className="font-medium">{s.name}</div>
                          {s.brand && (
                            <div className="text-xs text-muted-foreground">
                              {s.brand}
                            </div>
                          )}
                        </button>
                      ))}
                    {!suggesting && (
                      <button
                        className="w-full text-left px-3 py-2 hover:bg-muted/50 text-sm text-primary border-t border-border"
                        onClick={triggerSearch}
                      >
                        Ver todos los resultados para "{searchTerm.trim()}"
                      </button>
                    )}
                  </div>
                )}
            </div>
            <Button variant="outline" size="sm" onClick={triggerSearch} className="hover:bg-primary hover:text-primary-foreground hover:border-primary">
              Buscar
            </Button>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="text-foreground hover:text-primary transition-colors"
                      aria-label="Cuenta"
                      type="button"
                    >
                      <User className="w-5 h-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {(user.firstName || "").trim()} {(user.lastName || "").trim()}
                        </span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                        {isAdmin && (
                          <span className="text-xs text-muted-foreground">Administrador</span>
                        )}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={isAdmin ? "/admin/productos" : "/cuenta"}>Mi cuenta</Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin/productos">Administración</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={async (e) => {
                        e.preventDefault();
                        await logout();
                      }}
                    >
                      Cerrar sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Link
                  href="/cuenta/favoritos"
                  className="text-foreground hover:text-primary transition-colors relative"
                >
                  <Heart className="w-5 h-5" />
                  {favorites.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {favorites.length}
                    </span>
                  )}
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="text-foreground hover:text-primary transition-colors"
              >
                <User className="w-5 h-5" />
              </Link>
            )}
            <button
              className="md:hidden p-2 rounded-md hover:bg-muted"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-background border-t border-border">
            <div className="container mx-auto px-4 py-4 space-y-4">
              <Link
                href="/"
                className="block text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Inicio
              </Link>
              <Link
                href="/productos"
                className="block text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Productos
              </Link>
              <div className="space-y-2">
                <div className="text-foreground font-medium">Categorías</div>
                <div className="pl-4 space-y-2">
                  {categoriesLoading
                    ? Array.from({ length: 3 }).map((_, index) => (
                        <div
                          key={index}
                          className="h-4 bg-muted rounded animate-pulse"
                        />
                      ))
                    : categories.slice(0, 5).map((category) => (
                        <Link
                          key={category.id}
                          href={`/categoria/${category.slug}`}
                          className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          {category.name}
                        </Link>
                      ))}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      // Si estamos en la página principal, hacer scroll a la sección de categorías
                      if (pathname === '/') {
                        setTimeout(() => {
                          const categoriesSection = document.getElementById('categories-section');
                          if (categoriesSection) {
                            categoriesSection.scrollIntoView({ behavior: 'smooth' });
                          }
                        }, 100); // Pequeño delay para que se cierre el menú primero
                      } else {
                        // Si estamos en otra página, navegar a la página principal con scroll
                        router.push('/#categories-section');
                      }
                    }}
                    className="block text-sm text-primary hover:text-primary/80 transition-colors font-medium text-left"
                  >
                    Ver todas las categorías →
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-foreground font-medium">Regístrate</div>
                <div className="pl-4 space-y-2">
                  <a
                    href="https://portal.omnilife.com/registro?distributor_code=570053832CJZ&country_code=COL&lang=es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Regístrate como distribuidor
                  </a>
                  <a
                    href="https://portal.omnilife.com/registro-cliente?distributor_code=570053832CJZ&country_code=COL&lang=es"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Regístrate como cliente admirable
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
