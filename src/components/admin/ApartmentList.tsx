"use client";

import { useState } from 'react';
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

  const filteredApartments = apartments.filter((apt) => {
    const search = searchTerm.toLowerCase();
    return (
      apt.number.toLowerCase().includes(search) ||
      apt.block?.toLowerCase().includes(search) ||
      apt.residentName?.toLowerCase().includes(search)
    );
  });

  const handleDelete = async () => {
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
  };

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
          <div className="hidden md:block rounded-[2rem] border border-slate-100 overflow-hidden">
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
                  <TableRow key={apt.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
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
                          onClick={() => setDeleteId(apt.id)}
                          disabled={apt._count.deliveries > 0}
                          className="h-10 w-10 p-0 rounded-xl hover:bg-rose-50 hover:text-rose-600 text-slate-300 transition-all tap-feedback"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredApartments.map((apt) => (
              <div key={apt.id} className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-soft space-y-4">
                <div className="flex justify-between items-start">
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

                <div className="flex items-center justify-between pt-2">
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
            ))}
          </div>
        </>
      )}

      {/* Summary Footer */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 rounded-2xl">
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
