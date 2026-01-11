'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import type { Student, StudentFormValues } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { saveStudentAction } from '@/app/actions';

const StudentFormSchema = z.object({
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
  feesStatus: z.enum(['Paid', 'Due'], { required_error: 'Fee status is required.' }),
});

type StudentFormProps = {
  student: Student | null;
  onSuccess: (students: Student[]) => void;
};

export function StudentForm({ student, onSuccess }: StudentFormProps) {
  const [isPending, startTransition] = React.useTransition();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof StudentFormSchema>>({
    resolver: zodResolver(StudentFormSchema),
    defaultValues: {
      name: student?.name || '',
      age: student?.age || undefined,
      address: student?.address || '',
      phone: student?.phone || '',
      feesAmount: student?.feesAmount || undefined,
      enrollmentDate: student?.enrollmentDate ? format(new Date(student.enrollmentDate), 'yyyy-MM-dd') : '',
      dueDate: student?.dueDate ? format(new Date(student.dueDate), 'yyyy-MM-dd') : '',
      feesStatus: student?.feesStatus || 'Due',
    },
  });

  const onSubmit = (values: z.infer<typeof StudentFormSchema>) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
            formData.append(key, String(value));
        });

      const result = await saveStudentAction(student?.id, formData);
      if (result.errors) {
        toast({
          variant: 'destructive',
          title: 'Error saving student',
          description: result.message || 'Please check the form fields.',
        });
      } else {
        toast({
          title: 'Success!',
          description: result.message || `Student ${student ? 'updated' : 'added'} successfully.`,
        });
        if (result.students) {
          onSuccess(result.students);
        }
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter student's full name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Age</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Enter student's age" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input placeholder="Enter student's address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input placeholder="Enter 10-digit phone number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="feesAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fees Amount (INR)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 500" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="enrollmentDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Enrollment Date</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    className="w-full"
                    {...field}
                    value={field.value ? format(new Date(field.value), 'yyyy-MM-dd') : ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fee Due Date</FormLabel>
                <FormControl>
                   <Input
                    type="date"
                    className="w-full"
                    {...field}
                    value={field.value ? format(new Date(field.value), 'yyyy-MM-dd') : ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="feesStatus"
            render={({ field }) => (
              <FormItem className="space-y-3 md:col-span-2">
                <FormLabel>Fees Status</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex space-x-4"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Paid" />
                      </FormControl>
                      <FormLabel className="font-normal">Paid</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Due" />
                      </FormControl>
                      <FormLabel className="font-normal">Due</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : student ? 'Update Student' : 'Add Student'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
