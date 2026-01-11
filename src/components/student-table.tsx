'use client';

import type { Student } from '@/lib/definitions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Edit, Trash2, IndianRupee } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency, cn } from '@/lib/utils';

type StudentTableProps = {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
};

export function StudentTable({ students, onEdit, onDelete }: StudentTableProps) {
    
  const isOverdue = (date: Date) => {
    return new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString();
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[200px]">Name</TableHead>
          <TableHead className="hidden md:table-cell">Contact</TableHead>
          <TableHead>
            <div className='flex items-center gap-2'>
                <IndianRupee size={16} />
                <span>Fees</span>
            </div>
          </TableHead>
          <TableHead className="hidden sm:table-cell">Enrollment</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead className="text-right w-[50px]">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.length > 0 ? (
          students.map((student) => (
            <TableRow key={student.id}>
              <TableCell className="font-medium">{student.name}</TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                <div className="flex flex-col">
                    <span>{student.phone}</span>
                    <span className="text-xs">{student.address}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span>{formatCurrency(student.feesAmount)}</span>
                  <Badge
                    variant={student.feesStatus === 'Paid' ? 'secondary' : 'destructive'}
                    className="w-fit"
                  >
                    {student.feesStatus}
                  </Badge>
                </div>
              </TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">
                {student.enrollmentDate ? format(student.enrollmentDate, 'dd/MM/yyyy') : ''}
              </TableCell>
              <TableCell className={cn(
                student.feesStatus === 'Due' && student.dueDate && isOverdue(student.dueDate) && 'text-destructive font-semibold'
              )}>
                {student.dueDate ? format(student.dueDate, 'dd/MM/yyyy') : ''}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(student)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(student.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={6} className="h-24 text-center">
              No students found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
