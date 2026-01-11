export type Student = {
  id: string;
  name: string;
  age: number;
  address: string;
  phone: string;
  feesAmount: number;
  enrollmentDate: Date | null;
  dueDate: Date | null;
  feesStatus: 'Paid' | 'Due';
};

export type StudentFormValues = Omit<Student, 'id' | 'enrollmentDate' | 'dueDate'> & {
  id?: string;
  enrollmentDate: string;
  dueDate: string;
};
