"use client";

import { memo } from 'react';
import Link from 'next/link';
import {
  TableCell,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, Edit2, Trash2, Building2, Package } from 'lucide-react';
import type { Apartment } from '@prisma/client';

interface ApartmentWithCount extends Apartment {
  _count: {
    deliveries: number;
  };
}

interface ApartmentListItemProps {
  apartment: ApartmentWithCount;
  onDelete: (id: string) => void;
  canDelete?: boolean;
  isMobile?: boolean;
}

/**
 * Memoized apartment list item component for both desktop and mobile views.
 * Prevents unnecessary re-renders when other apartments are updated.
 */
const ApartmentListItemComponent = ({
  apartment: apt,
  onDelete,
  canDelete = true,
  isMobile = false,
}: ApartmentListItemProps) => {
  if (isMobile) {
    // Mobile Card View
    return (
      <div className="p-4 sm:p-6 [overflow-wrap:anywhere] bg-white border border-slate-100 rounded-[2rem] shadow-soft space-y-4">
        <div className="flex flex-wrap gap-2 justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">UNIDADE</p>
              <p className="font-black text-slate-900 text-lg">Apt {apt.number}</p>
            </div>
          </div>
          <div className="px-3 py-1.5 bg-blue-600 text-white rounded-xl font-mono font-black text-base shadow-uplift shadow-blue-100">
            {apt.accessCode}
          </div>
        </div>

        <div className="space-y-3 py-4 border-y border-slate-50">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">MORADOR</p>
              <p className="font-bold text-slate-700 text-sm">{apt.residentName || 'Não Informado'}</p>
            </div>
          </div>
          {(apt.residentEmail || apt.residentPhone) && (
            <div className="flex flex-col gap-2 pl-11">
              {apt.residentEmail && <p className="text-xs text-slate-500 font-medium truncate">{apt.residentEmail}</p>}
              {apt.residentPhone && <p className="text-xs text-slate-500 font-medium">{apt.residentPhone}</p>}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-slate-300" />
            <span className="text-xs font-black text-slate-900">{apt._count.deliveries} Entregas</span>
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/apartments/${apt.id}`}>
              <Button variant="outline" size="sm" className="rounded-xl font-bold text-[10px] uppercase tracking-widest border-slate-100 tap-feedback">
                Editar
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Table View
  return (
    <TableRow className="border-slate-50 hover:bg-slate-50/50 transition-colors">
      <TableCell className="py-6 px-8">
        <p className="font-black text-slate-900 leading-none">Apt {apt.number}</p>
        {apt.block && (
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Bloco {apt.block}</p>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <User className="h-4 w-4" />
          </div>
          <p className="font-bold text-slate-700">{apt.residentName || '-'}</p>
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-1">
          {apt.residentEmail && (
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Mail className="h-3 w-3 text-slate-300" />
              {apt.residentEmail}
            </div>
          )}
          {apt.residentPhone && (
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Phone className="h-3 w-3 text-slate-300" />
              {apt.residentPhone}
            </div>
          )}
        </div>
      </TableCell>
      <TableCell className="text-center">
        <div className="inline-block px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl font-mono font-black text-base shadow-sm">
          {apt.accessCode}
        </div>
      </TableCell>
      <TableCell className="text-center">
        <span className="text-xs font-black text-slate-900 px-3 py-1 bg-slate-100 rounded-full">
          {apt._count.deliveries}
        </span>
      </TableCell>
      <TableCell className="text-right pr-8">
        <div className="flex items-center justify-end gap-2">
          <Link href={`/admin/apartments/${apt.id}`}>
            <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-xl hover:bg-slate-100 hover:text-blue-600 transition-all tap-feedback">
              <Edit2 className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(apt.id)}
            disabled={apt._count.deliveries > 0 || !canDelete}
            className="h-10 w-10 p-0 rounded-xl hover:bg-rose-50 hover:text-rose-600 text-slate-300 transition-all tap-feedback"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

/**
 * Custom comparison function for React.memo to prevent unnecessary re-renders
 * Only re-render if apartment data or delivery count changes
 */
function areEqual(prevProps: ApartmentListItemProps, nextProps: ApartmentListItemProps) {
  return (
    prevProps.apartment.id === nextProps.apartment.id &&
    prevProps.apartment.number === nextProps.apartment.number &&
    prevProps.apartment.block === nextProps.apartment.block &&
    prevProps.apartment.residentName === nextProps.apartment.residentName &&
    prevProps.apartment.residentEmail === nextProps.apartment.residentEmail &&
    prevProps.apartment.residentPhone === nextProps.apartment.residentPhone &&
    prevProps.apartment.accessCode === nextProps.apartment.accessCode &&
    prevProps.apartment._count.deliveries === nextProps.apartment._count.deliveries &&
    prevProps.canDelete === nextProps.canDelete &&
    prevProps.isMobile === nextProps.isMobile &&
    // Only compare handler identity, not invocation
    prevProps.onDelete === nextProps.onDelete
  );
}

export const ApartmentListItem = memo(ApartmentListItemComponent, areEqual);
