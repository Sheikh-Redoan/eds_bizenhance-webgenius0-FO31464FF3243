import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../redux/slices/authSlice';
import { useDeleteCourseMutation, useGetCourseQuery, useRequestToJoinCourseMutation } from '../../../redux/api/communityApi';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { chamberError, chamberPath, isClassLink } from './chamberUtils';

export default function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const detail = useGetCourseQuery(courseId, { refetchOnMountOrArgChange: true });
  const [join, joining] = useRequestToJoinCourseMutation();
  const [remove, removing] = useDeleteCourseMutation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const course = detail.currentData;
  const error = joining.error || removing.error;
  const base = `${chamberPath}/courses/${courseId}`;

  if (detail.isError) return <p role="alert">{chamberError(detail.error, 'Could not load this chamber.')} <Link to={chamberPath}>Back to Study Chambers</Link></p>;
  if (!course) return <p>Loading chamber...</p>;
  const host = course.join_status === 'host';
  const approved = course.join_status === 'approved';
  const student = ['student', 'user'].includes(user?.role?.toLowerCase());
  const busy = detail.isFetching || joining.isLoading || removing.isLoading;

  return <section className="max-w-5xl mx-auto space-y-6 text-white font-Merriweather">
    <Link to={chamberPath} className="underline">Back to Study Chambers</Link>
    <header className="bg-[#B49267]/30 border border-[#B49267]/50 p-6 space-y-3">
      <p>{course.language?.name} · {course.topic}</p>
      <h1 className="text-3xl font-MetalMania">{course.title}</h1>
      <p>Hosted by {course.creator.name} · {course.approved_members_count} approved members</p>
      <p className="whitespace-pre-line">{course.description}</p>
    </header>
    <div className="grid gap-5 md:grid-cols-2">
      <section className="bg-[#B49267]/30 border border-[#B49267]/50 p-6 space-y-3">
        <h2 className="text-2xl font-MetalMania">Upcoming session</h2>
        <time dateTime={course.session_date_time}>{new Date(course.session_date_time).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'long' })}</time>
        {(host || approved) && <p>{isClassLink(course.external_class_link)
          ? <a href={course.external_class_link} target="_blank" rel="noopener noreferrer" className="underline">Open class link</a>
          : 'No class link available.'}</p>}
      </section>
      <section className="bg-[#B49267]/30 border border-[#B49267]/50 p-6 space-y-3">
        <h2 className="text-2xl font-MetalMania">{host ? 'Host controls' : 'Membership'}</h2>
        {host ? <div className="flex flex-wrap gap-4 items-center">
          <Link to={`${base}/requests`} className="underline">Manage requests</Link>
          <Link to={`${base}/edit`} className="underline">Edit chamber</Link>
          <button disabled={busy} onClick={() => setConfirmDelete(true)}>Delete chamber</button>
        </div> : course.join_status === 'none' ? (
          student && course.status === 'published'
            ? <Button disabled={busy} className="px-5 py-2" onClick={() => join(courseId)}>{joining.isLoading ? 'Submitting...' : 'Request to join'}</Button>
            : <p>Enrollment is available to students in published chambers.</p>
        ) : <p role="status">{approved ? 'You are enrolled.' : `Request status: ${course.join_status}`}</p>}
        {error && <p role="alert">{chamberError(error, 'Could not complete the chamber action.')}</p>}
      </section>
    </div>
    <ConfirmDialog isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} isDestructive
      title="Delete this chamber?" message={`Deleting ${course.title} cannot be undone.`} confirmText="Delete"
      onConfirm={async () => { const result = await remove(courseId); if (!result.error) navigate(chamberPath, { replace: true }); }} />
  </section>;
}
