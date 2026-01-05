"use client";

import { memo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Loader2,
  Clock,
  Building,
  CreditCard,
  FileText,
  User,
  ScrollText,
  Package,
  Home,
  UserCog,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSearch } from '@/hooks/useSearch';
import type { SearchResult } from '@/types/search';
import { getSearchResultLink } from '@/types/search';

type PanelType = 'master' | 'admin' | 'resident';

interface SearchOverlayProps {
  /** Which panel this search is for */
  panel: PanelType;
  /** Whether the overlay is open */
  isOpen: boolean;
  /** Callback when overlay should close */
  onClose: () => void;
  /** Variant for styling */
  variant?: 'default' | 'dark';
  /** Placeholder text */
  placeholder?: string;
}

const iconMap: Record<SearchResult['_type'], React.ElementType> = {
  condominium: Building,
  plan: CreditCard,
  invoice: FileText,
  user: User,
  audit: ScrollText,
  delivery: Package,
  apartment: Home,
  admin: UserCog,
};

const typeLabels: Record<SearchResult['_type'], string> = {
  condominium: 'Condominio',
  plan: 'Plano',
  invoice: 'Fatura',
  user: 'Usuario',
  audit: 'Auditoria',
  delivery: 'Entrega',
  apartment: 'Apartamento',
  admin: 'Admin',
};

export const SearchOverlay = memo(function SearchOverlay({
  panel,
  isOpen,
  onClose,
  variant = 'default',
  placeholder = 'Buscar...',
}: SearchOverlayProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    query,
    setQuery,
    results,
    groupedResults,
    isLoading,
    error,
    total,
    executionTime,
    clearResults,
    history,
    removeFromHistory,
    clearHistory,
  } = useSearch({ panel });

  const isDark = variant === 'dark';

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Clear results when closed
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      clearResults();
    }
  }, [isOpen, setQuery, clearResults]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleResultClick = useCallback(
    (result: SearchResult) => {
      const link = getSearchResultLink(result, panel);
      router.push(link);
      onClose();
    },
    [panel, router, onClose]
  );

  const handleHistoryClick = useCallback(
    (historyQuery: string) => {
      setQuery(historyQuery);
    },
    [setQuery]
  );

  const renderResultIcon = (type: SearchResult['_type']) => {
    const Icon = iconMap[type];
    return <Icon className="h-4 w-4" />;
  };

  const getResultTitle = (result: SearchResult): string => {
    switch (result._type) {
      case 'condominium':
        return result.name;
      case 'plan':
        return result.name;
      case 'invoice':
        return result.invoiceNumber;
      case 'user':
        return result.name;
      case 'audit':
        return result.action;
      case 'delivery':
        return result.trackingNumber;
      case 'apartment':
        return `Apto ${result.number}${result.block ? ` - ${result.block}` : ''}`;
      case 'admin':
        return result.name;
      default:
        return 'Resultado';
    }
  };

  const getResultSubtitle = (result: SearchResult): string => {
    switch (result._type) {
      case 'condominium':
        return result.address || result.adminEmail;
      case 'plan':
        return `R$ ${result.monthlyPrice.toFixed(2)}/mes`;
      case 'invoice':
        return result.condominiumName || result.status;
      case 'user':
        return result.email;
      case 'audit':
        return result.description.slice(0, 50) + (result.description.length > 50 ? '...' : '');
      case 'delivery':
        return `Apto ${result.apartmentNumber} - ${result.status}`;
      case 'apartment':
        return result.residentName || 'Sem morador';
      case 'admin':
        return result.email;
      default:
        return '';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={cn(
            'fixed inset-0 z-50',
            isDark ? 'bg-slate-900/95' : 'bg-background/95',
            'backdrop-blur-xl'
          )}
        >
          <div className="flex flex-col h-full max-w-2xl mx-auto px-4">
            {/* Search Header */}
            <div className="flex items-center gap-3 h-16 pt-safe">
              <div className="flex-1 relative">
                <Search
                  className={cn(
                    'absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5',
                    isDark ? 'text-white/40' : 'text-muted-foreground'
                  )}
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={placeholder}
                  className={cn(
                    'w-full h-11 pl-10 pr-4 rounded-xl',
                    'transition-all duration-200',
                    isDark
                      ? 'bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20'
                      : 'bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20',
                    'focus:outline-none'
                  )}
                />
                {isLoading && (
                  <Loader2
                    className={cn(
                      'absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin',
                      isDark ? 'text-white/50' : 'text-muted-foreground'
                    )}
                  />
                )}
              </div>

              <button
                onClick={onClose}
                className={cn(
                  'p-2.5 rounded-xl transition-colors',
                  isDark
                    ? 'hover:bg-white/5 active:bg-white/10'
                    : 'hover:bg-accent active:bg-accent/80'
                )}
              >
                <X
                  className={cn(
                    'h-5 w-5',
                    isDark ? 'text-white/70' : 'text-muted-foreground'
                  )}
                />
              </button>
            </div>

            {/* Results or History */}
            <div className="flex-1 overflow-y-auto py-4">
              {query.length < 2 ? (
                // Show search history
                history.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3
                        className={cn(
                          'text-sm font-medium',
                          isDark ? 'text-white/60' : 'text-muted-foreground'
                        )}
                      >
                        Buscas recentes
                      </h3>
                      <button
                        onClick={clearHistory}
                        className={cn(
                          'text-xs',
                          isDark
                            ? 'text-white/40 hover:text-white/60'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        Limpar
                      </button>
                    </div>

                    <div className="space-y-1">
                      {history.map((item) => (
                        <div
                          key={item.query}
                          className={cn(
                            'flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors',
                            isDark
                              ? 'hover:bg-white/5'
                              : 'hover:bg-accent'
                          )}
                          onClick={() => handleHistoryClick(item.query)}
                        >
                          <Clock
                            className={cn(
                              'h-4 w-4',
                              isDark ? 'text-white/40' : 'text-muted-foreground'
                            )}
                          />
                          <span
                            className={cn(
                              'flex-1 text-sm',
                              isDark ? 'text-white/80' : 'text-foreground'
                            )}
                          >
                            {item.query}
                          </span>
                          <span
                            className={cn(
                              'text-xs',
                              isDark ? 'text-white/40' : 'text-muted-foreground'
                            )}
                          >
                            {item.resultCount} resultados
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFromHistory(item.query);
                            }}
                            className={cn(
                              'p-1 rounded hover:bg-white/10',
                              isDark ? 'text-white/40' : 'text-muted-foreground'
                            )}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ) : results.length === 0 && !isLoading ? (
                // Empty state
                <div className="flex flex-col items-center justify-center py-12">
                  <Search
                    className={cn(
                      'h-12 w-12 mb-4',
                      isDark ? 'text-white/20' : 'text-muted-foreground/30'
                    )}
                  />
                  <p
                    className={cn(
                      'text-sm',
                      isDark ? 'text-white/40' : 'text-muted-foreground'
                    )}
                  >
                    Nenhum resultado encontrado para &quot;{query}&quot;
                  </p>
                </div>
              ) : (
                // Results
                <div>
                  {total > 0 && (
                    <p
                      className={cn(
                        'text-xs mb-4',
                        isDark ? 'text-white/40' : 'text-muted-foreground'
                      )}
                    >
                      {total} resultado{total !== 1 ? 's' : ''} em {executionTime}ms
                    </p>
                  )}

                  <div className="space-y-4">
                    {Object.entries(groupedResults).map(([type, items]) => {
                      if (!items || items.length === 0) return null;

                      return (
                        <div key={type}>
                          <h3
                            className={cn(
                              'text-xs font-medium uppercase tracking-wider mb-2',
                              isDark ? 'text-white/40' : 'text-muted-foreground'
                            )}
                          >
                            {type === 'condominiums' && 'Condominios'}
                            {type === 'plans' && 'Planos'}
                            {type === 'invoices' && 'Faturas'}
                            {type === 'users' && 'Usuarios'}
                            {type === 'audit' && 'Auditoria'}
                            {type === 'deliveries' && 'Entregas'}
                            {type === 'apartments' && 'Apartamentos'}
                            {type === 'admins' && 'Administradores'}
                          </h3>

                          <div className="space-y-1">
                            {items.map((result) => (
                              <motion.div
                                key={`${result._type}-${result.id}`}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={cn(
                                  'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                                  isDark
                                    ? 'hover:bg-white/5 active:bg-white/10'
                                    : 'hover:bg-accent active:bg-accent/80'
                                )}
                                onClick={() => handleResultClick(result)}
                              >
                                <div
                                  className={cn(
                                    'flex-shrink-0 p-2 rounded-lg',
                                    isDark ? 'bg-white/10' : 'bg-muted'
                                  )}
                                >
                                  {renderResultIcon(result._type)}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <p
                                    className={cn(
                                      'text-sm font-medium truncate',
                                      isDark ? 'text-white' : 'text-foreground'
                                    )}
                                  >
                                    {getResultTitle(result)}
                                  </p>
                                  <p
                                    className={cn(
                                      'text-xs truncate',
                                      isDark ? 'text-white/50' : 'text-muted-foreground'
                                    )}
                                  >
                                    {getResultSubtitle(result)}
                                  </p>
                                </div>

                                <span
                                  className={cn(
                                    'text-[10px] px-2 py-0.5 rounded-full',
                                    isDark
                                      ? 'bg-white/10 text-white/60'
                                      : 'bg-muted text-muted-foreground'
                                  )}
                                >
                                  {typeLabels[result._type]}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
