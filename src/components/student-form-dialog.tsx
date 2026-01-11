'use client';

import type { Student } from '@/lib/definitions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { StudentForm } from '@/components/student-form';

type StudentFormDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  student: Student | null;
};

export function StudentFormDialog({ isOpen, onOpenChange, student }: StudentFormDialogProps) {
  const handleSuccess = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{student ? 'Edit Student' : 'Add New Student'}</DialogTitle>
          <DialogDescription>
            {student ? "Update the student's details below." : "Fill in the form to add a new student."}
          </DialogDescription>
        </DialogHeader>
        <StudentForm student={student} onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  );
}
