'use server';

import { z } from 'zod';
import { addStudent, deleteStudent, updateStudent, getStudents } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import type { Student } from '@/lib/definitions';

const StudentSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  age: z.coerce
    .number({ invalid_type_error: 'Age must be a number.' })
    .int()
    .positive({ message: 'Age must be a positive number.' })
    .min(5, { message: 'Student must be at least 5 years old.' }),
  address: z.string().min(5, { message: 'Address is too short.' }),
  phone: z.string().regex(/^\d{10}$/, { message: 'Phone number must be 10 digits.' }),
  feesAmount: z.coerce
    .number({ invalid_type_error: 'Fees must be a number.' })
    .positive({ message: 'Fees must be a positive amount.' }),
  enrollmentDate: z.string().min(1, { message: 'Enrollment date is required.' }),
  dueDate: z.string().min(1, { message: 'Due date is required.' }),
  feesStatus: z.enum(['Paid', 'Due']),
});

export type FormState = {
  errors?: {
    [key in keyof Omit<Student, 'id'>]?: string[];
  } & { server?: string };
  message?: string;
  students?: Student[];
};

export async function saveStudentAction(
  id: string | undefined,
  data: FormData
): Promise<FormState> {
  const values = Object.fromEntries(data.entries());

  const validatedFields = StudentSchema.safeParse({
    name: values.name,
    age: values.age,
    address: values.address,
    phone: values.phone,
    feesAmount: values.feesAmount,
    enrollmentDate: values.enrollmentDate,
    dueDate: values.dueDate,
    feesStatus: values.feesStatus,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Validation failed. Please check the fields.',
    };
  }

  try {
    if (id) {
      await updateStudent(id, validatedFields.data);
    } else {
      await addStudent(validatedFields.data);
    }
    
    revalidatePath('/');
    const students = await getStudents();

    return { 
      message: `Successfully ${id ? 'updated' : 'added'} student.`,
      students,
    };

  } catch (e) {
    return {
        errors: { server: ["An error occurred while saving the student data."] },
        message: 'Failed to save student data.',
    };
  }
}


export async function deleteStudentAction(id: string) {
    try {
        await deleteStudent(id);
        revalidatePath('/');
        const students = await getStudents();
        return { message: "Student deleted successfully.", students };
    } catch (e) {
        return { message: "Failed to delete student." };
    }
}
