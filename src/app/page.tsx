import { getStudents } from '@/lib/data';
import { StudentManagementPage } from '@/components/student-management-page';
import { PageHeader, PageHeaderHeading, PageHeaderDescription } from '@/components/page-header';

export default async function Home() {
  const students = await getStudents();
  
  return (
    <div className="container relative pb-10">
      <PageHeader>
        <PageHeaderHeading>EduDrive Manager</PageHeaderHeading>
        <PageHeaderDescription>
          Seamlessly manage student details, enrollment, and fee payments.
        </PageHeaderDescription>
      </PageHeader>
      <main>
        <StudentManagementPage initialStudents={students} />
      </main>
    </div>
  );
}
