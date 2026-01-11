'use client';

import * as React from 'react';
import type { Student } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Search } from 'lucide-react';
import { StudentTable } from '@/components/student-table';
import { StudentFormDialog } from '@/components/student-form-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { deleteStudentAction, getStudents } from '@/app/actions';
import { saveStudentAction } from '@/app/actions';


export function StudentManagementPage({ initialStudents }: { initialStudents: Student[] }) {
  const [students, setStudents] = React.useState(initialStudents);
  const [filter, setFilter] = React.useState('');
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingStudent, setEditingStudent] = React.useState<Student | null>(null);
  
  const [studentToDelete, setStudentToDelete] = React.useState<string | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);

  const [isPending, startTransition] = React.useTransition();
  const { toast } = useToast();

  React.useEffect(() => {
    setStudents(initialStudents);
  }, [initialStudents]);

  const filteredStudents = React.useMemo(() => {
    if (!filter) return students;
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(filter.toLowerCase()) ||
        String(student.phone).includes(filter) ||
        student.address.toLowerCase().includes(filter.toLowerCase())
    );
  }, [students, filter]);

  const handleAdd = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };
  
  const handleDelete = (id: string) => {
    setStudentToDelete(id);
    setIsDeleteAlertOpen(true);
  };

  const confirmDelete = () => {
    if (!studentToDelete) return;
    startTransition(async () => {
      const result = await deleteStudentAction(studentToDelete);
      if (result.message.includes('Success')) {
        toast({
          title: 'Success',
          description: result.message,
        });
        if (result.students) {
          setStudents(result.students);
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not delete student.',
        });
      }
      setIsDeleteAlertOpen(false);
      setStudentToDelete(null);
    });
  };

  const handleSuccess = (updatedStudents: Student[]) => {
    setStudents(updatedStudents);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter students..."
            className="pl-9"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Student
        </Button>
      </div>

      <div className="rounded-lg border shadow-sm">
        <StudentTable students={filteredStudents} onEdit={handleEdit} onDelete={handleDelete} />
      </div>

      <StudentFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        student={editingStudent}
        onSuccess={handleSuccess}
      />

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the student's record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={isPending}>
              {isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
