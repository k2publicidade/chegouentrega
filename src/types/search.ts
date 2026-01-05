/**
 * Search Types - Type definitions for the global search system
 * Sistema de Busca Global - Definicoes de tipos
 */

// Search result types by entity
export interface CondominiumSearchResult {
  id: string;
  name: string;
  address: string | null;
  adminEmail: string;
  active: boolean;
  _type: 'condominium';
}

export interface PlanSearchResult {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  isActive: boolean;
  _type: 'plan';
}

export interface InvoiceSearchResult {
  id: string;
  invoiceNumber: string;
  status: string;
  amount: number;
  totalAmount: number;
  issuedAt: Date;
  condominiumName?: string;
  _type: 'invoice';
}

export interface UserSearchResult {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  _type: 'user';
}

export interface AuditSearchResult {
  id: string;
  action: string;
  description: string;
  entityType: string;
  entityId: string;
  createdAt: Date;
  adminName?: string;
  _type: 'audit';
}

export interface DeliverySearchResult {
  id: string;
  trackingNumber: string;
  orderNumber: string | null;
  status: string;
  arrivalDate: Date;
  apartmentNumber: string;
  apartmentBlock: string | null;
  residentName: string | null;
  _type: 'delivery';
}

export interface ApartmentSearchResult {
  id: string;
  number: string;
  block: string | null;
  residentName: string | null;
  residentEmail: string | null;
  residentPhone: string | null;
  active: boolean;
  _type: 'apartment';
}

export interface AdminSearchResult {
  id: string;
  name: string;
  email: string;
  active: boolean;
  _type: 'admin';
}

// Union type for all search results
export type SearchResult =
  | CondominiumSearchResult
  | PlanSearchResult
  | InvoiceSearchResult
  | UserSearchResult
  | AuditSearchResult
  | DeliverySearchResult
  | ApartmentSearchResult
  | AdminSearchResult;

// Search types by panel
export type MasterSearchType = 'all' | 'condominiums' | 'plans' | 'invoices' | 'users' | 'audit';
export type AdminSearchType = 'all' | 'deliveries' | 'apartments' | 'admins';
export type ResidentSearchType = 'all' | 'deliveries';

// Search filters
export interface SearchFilters {
  type?: string;
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

// Search request options
export interface SearchOptions {
  query: string;
  type?: string;
  limit?: number;
  offset?: number;
  filters?: SearchFilters;
}

// Master search response
export interface MasterSearchResponse {
  success: boolean;
  query: string;
  type: MasterSearchType;
  results: {
    condominiums: CondominiumSearchResult[];
    plans: PlanSearchResult[];
    invoices: InvoiceSearchResult[];
    users: UserSearchResult[];
    audit: AuditSearchResult[];
  };
  total: number;
  executionTime: number;
  error?: string;
}

// Admin search response
export interface AdminSearchResponse {
  success: boolean;
  query: string;
  type: AdminSearchType;
  results: {
    deliveries: DeliverySearchResult[];
    apartments: ApartmentSearchResult[];
    admins: AdminSearchResult[];
  };
  total: number;
  executionTime: number;
  error?: string;
}

// Resident search response
export interface ResidentSearchResponse {
  success: boolean;
  query: string;
  type: ResidentSearchType;
  results: {
    deliveries: DeliverySearchResult[];
  };
  total: number;
  executionTime: number;
  error?: string;
}

// Generic search response type
export type SearchResponse = MasterSearchResponse | AdminSearchResponse | ResidentSearchResponse;

// Search history item
export interface SearchHistoryItem {
  query: string;
  timestamp: number;
  resultCount: number;
}

// Search state for hooks
export interface SearchState {
  query: string;
  results: SearchResult[];
  isLoading: boolean;
  error: string | null;
  total: number;
  executionTime: number;
}

// Type guard functions
export function isCondominiumResult(result: SearchResult): result is CondominiumSearchResult {
  return result._type === 'condominium';
}

export function isPlanResult(result: SearchResult): result is PlanSearchResult {
  return result._type === 'plan';
}

export function isInvoiceResult(result: SearchResult): result is InvoiceSearchResult {
  return result._type === 'invoice';
}

export function isUserResult(result: SearchResult): result is UserSearchResult {
  return result._type === 'user';
}

export function isAuditResult(result: SearchResult): result is AuditSearchResult {
  return result._type === 'audit';
}

export function isDeliveryResult(result: SearchResult): result is DeliverySearchResult {
  return result._type === 'delivery';
}

export function isApartmentResult(result: SearchResult): result is ApartmentSearchResult {
  return result._type === 'apartment';
}

export function isAdminResult(result: SearchResult): result is AdminSearchResult {
  return result._type === 'admin';
}

// Get result icon based on type
export function getSearchResultIcon(type: SearchResult['_type']): string {
  const icons: Record<SearchResult['_type'], string> = {
    condominium: 'building',
    plan: 'credit-card',
    invoice: 'file-text',
    user: 'user',
    audit: 'scroll',
    delivery: 'package',
    apartment: 'home',
    admin: 'user-cog',
  };
  return icons[type];
}

// Get result link based on type and panel
export function getSearchResultLink(result: SearchResult, panel: 'master' | 'admin' | 'resident'): string {
  switch (result._type) {
    case 'condominium':
      return `/master/condominiums/${result.id}`;
    case 'plan':
      return `/master/plans/${result.id}`;
    case 'invoice':
      return `/master/invoices/${result.id}`;
    case 'user':
      return `/master/users/${result.id}`;
    case 'audit':
      return `/master/audit/${result.id}`;
    case 'delivery':
      return panel === 'admin' ? `/admin/deliveries/${result.id}` : `/resident`;
    case 'apartment':
      return `/admin/apartments/${result.id}`;
    case 'admin':
      return `/admin/settings`;
    default:
      return '#';
  }
}
