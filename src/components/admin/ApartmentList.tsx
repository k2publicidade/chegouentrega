"use client";

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatApartment } from '@/lib/utils';
import { Search, Plus, User, Mail, Phone, Hash, Package, Trash2, Edit2, ChevronRight, Building2 } from 'lucide-react';
import type { Apartment } from '@prisma/client';
import { cn } from '@/lib/utils';
import { ApartmentListItem } from './ApartmentListItem';

interface ApartmentWithCount extends Apartment {
  _count: {
    deliveries: number;
  };
}

interface ApartmentListProps {
  apartments: ApartmentWithCount[];
}

export function ApartmentList({ apartments: initialApartments }: ApartmentListProps) {
  const [apartments, setApartments] = useState(initialApartments);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Memoize filtered list to prevent recalculation on every render
  const filteredApartments = useMemo(() => {
    const search = searchTerm.toLowerCase();
    return apartments.filter((apt) =>
      apt.number.toLowerCase().includes(search) ||
      apt.block?.toLowerCase().includes(search) ||
      apt.residentName?.toLowerCase().includes(search)
    );
  }, [apartments, searchTerm]);

  // Memoize delete handler to prevent breaking child component memoization
  const handleDelete = useCallback(async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/admin/api/apartments/${deleteId}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!result.success) {
        alert(result.error || 'Erro ao deletar apartamento');
        return;
      }
      setApartments(apartments.filter((apt) => apt.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      alert('Erro ao deletar apartamento');
    } finally {
      setIsDeleting(false);
    }
  }, [deleteId, apartments]);

  // Memoize onDelete callback for child components
  const handleSetDeleteId = useCallback((id: string) => {
    setDeleteId(id);
  }, []);

  return (
    <div className="space-y-8">
      {/* Search Area */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Buscar por número, bloco ou morador..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-11 h-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-blue-600 focus:border-blue-600 transition-all font-bold text-sm"
          />
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            {filteredApartments.length} Unidades Encontradas
          </span>
        </div>
      </div>

      {/* Mobile-Friendly List / Desktop Table */}
      {filteredApartments.length === 0 ? (
        <div className="text-center py-20 bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200">
          <Building2 className="h-16 w-16 mx-auto text-slate-200 mb-4" />
          <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Nenhuma unidade encontrada</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden xl:block rounded-[2rem] border border-slate-100 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 px-8">Unidade</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Morador</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Contato</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 text-center">Acesso</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 text-center">Entregas</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 text-right pr-8">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApartments.map((apt) => (
                  <ApartmentListItem
                    key={apt.id}
                    apartment={apt}
                    onDelete={handleSetDeleteId}
                    canDelete={true}
                    isMobile={false}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:hidden">
            {filteredApartments.map((apt) => (
              <ApartmentListItem
                key={apt.id}
                apartment={apt}
                onDelete={handleSetDeleteId}
                canDelete={true}
                isMobile={true}
              />
            ))}
          </div>
        </>
      )}

      {/* Summary Footer */}
      <div className="flex flex-wrap gap-2 items-center justify-between px-4 py-4 bg-slate-50/50 rounded-2xl">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Gestão Residencial
        </p>
        <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">
          {filteredApartments.length} Unidades
        </p>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-slate-900">Confirmar Exclusão</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold py-4">
              Tem certeza que deseja deletar este apartamento? Esta ação não pode ser desfeita e todos os dados associados serão removidos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-3 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              disabled={isDeleting}
              className="flex-1 rounded-2xl font-black uppercase tracking-widest text-[10px] py-6 tap-feedback"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex-1 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] py-6 shadow-uplift shadow-rose-100 tap-feedback"
            >
              {isDeleting ? 'Deletando...' : 'Confirmar Exclusão'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
