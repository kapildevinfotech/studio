export type Student = {
  id: string;
  name: string;
  age: number;
  address: string;
  phone: string;
  feesAmount: number;
  enrollmentDate: Date;
  dueDate: Date;
  feesStatus: 'Paid' | 'Due';
};

export type StudentFormValues = Omit<Student, 'id' | 'enrollmentDate' | 'dueDate'> & {
  id?: string;
  enrollmentDate: Date | undefined;
  dueDate: Date | undefined;
};
