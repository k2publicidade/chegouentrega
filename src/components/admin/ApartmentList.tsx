'use client';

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
import type { Apartment } from '@prisma/client';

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

  // Filter apartments based on search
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

      // Remove from list
      setApartments(apartments.filter((apt) => apt.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      alert('Erro ao deletar apartamento');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex items-center gap-4">
        <Input
          placeholder="Buscar por número, bloco ou morador..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Table */}
      {filteredApartments.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {searchTerm
            ? 'Nenhum apartamento encontrado.'
            : 'Nenhum apartamento cadastrado ainda.'}
        </div>
      ) : (
        <div className="rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Apartamento</TableHead>
                <TableHead>Bloco</TableHead>
                <TableHead>Morador</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead className="text-center">Código de Acesso</TableHead>
                <TableHead className="text-center">Entregas</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApartments.map((apartment) => (
                <TableRow key={apartment.id}>
                  <TableCell className="font-medium">
                    {apartment.number}
                  </TableCell>
                  <TableCell>{apartment.block || '-'}</TableCell>
                  <TableCell>{apartment.residentName || '-'}</TableCell>
                  <TableCell className="text-sm">
                    {apartment.residentEmail || '-'}
                  </TableCell>
                  <TableCell className="text-sm">
                    {apartment.residentPhone || '-'}
                  </TableCell>
                  <TableCell className="text-center">
                    {apartment.accessCode ? (
                      <code className="bg-primary/10 text-primary px-2 py-1 rounded font-mono font-bold text-lg">
                        {apartment.accessCode}
                      </code>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {apartment._count.deliveries}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Link href={`/admin/apartments/${apartment.id}`}>
                      <Button variant="outline" size="sm">
                        Editar
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteId(apartment.id)}
                      disabled={apartment._count.deliveries > 0}
                    >
                      Deletar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja deletar este apartamento? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deletando...' : 'Deletar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
