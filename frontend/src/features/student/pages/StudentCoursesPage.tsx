import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../../lib/api-client';
import { EnrolledCourse } from '../types';
import { CheckCircle, BookOpen, Users } from 'lucide-react';

interface CatalogCourse {
  id: number;
  code: string;
  title: string;
  description: string;
  credits: number;
  capacity: number;
  coverImageUrl: string;
  departmentName: string;
  enrolledCount: number;
  moduleCount: number;
}

export const StudentCoursesPage: React.FC = () => {
  const [enrolled, setEnrolled] = useState<EnrolledCourse[]>([]);
  const [catalog, setCatalog] = useState<CatalogCourse[]>([]);
  const [category, setCategory] = useState<string>('ALL');
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCourses = () => {
    Promise.all([
      apiClient.get('/student/dashboard'),
      apiClient.get<CatalogCourse[]>('/portal/courses')
    ])
      .then(([dashRes, catRes]) => {
        setEnrolled(dashRes.data?.enrolledCourses || []);
        setCatalog(Array.isArray(catRes.data) ? catRes.data : []);
      })
      .catch((err) => console.error('Failed to load courses:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleEnroll = async (courseId: number) => {
    setEnrollingId(courseId);
    try {
      await apiClient.post(`/student/courses/${courseId}/enroll`);
      loadCourses();
    } catch (err) {
      console.error('Failed to enroll:', err);
    } finally {
      setEnrollingId(null);
    }
  };

  const enrolledMap = new Map(enrolled.map((e) => [e.courseId, e]));
  const categories = ['ALL', ...Array.from(new Set(catalog.map((c) => c.departmentName)))];

  const filtered = catalog.filter((c) => category === 'ALL' || c.departmentName === category);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading courses...</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">All Courses</h1>
          <p className="text-sm text-slate-500">
            Access enrolled classrooms or enroll in additional Spring 2026 university courses.
          </p>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              category === cat
                ? 'bg-gradient-to-r from-[#355C7D] to-[#C06C84] text-white shadow-sm'
                : 'bg-white text-[#355C7D] border border-[#F8B195]/50 hover:bg-[#F8B195]/15'
            }`}
          >
            {cat === 'ALL' ? 'All' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((course) => {
          const enrolledInfo = enrolledMap.get(course.id);
          return (
            <div
              key={course.id}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="h-40 w-full relative">
                  <img
                    src={course.coverImageUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600'}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-[#0F1D42]/90 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow">
                    {course.code}
                  </span>
                  {enrolledInfo && (
                    <span className="absolute top-3 right-3 bg-emerald-500 text-white px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center shadow">
                      <CheckCircle className="w-3 h-3 mr-1" /> Enrolled
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                    {course.departmentName}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mt-1 line-clamp-1">{course.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center">
                      <BookOpen className="w-3.5 h-3.5 mr-1 text-blue-600" /> {course.credits} Credits
                    </span>
                    <span className="flex items-center">
                      <Users className="w-3.5 h-3.5 mr-1 text-slate-400" /> {course.enrolledCount}/{course.capacity}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2">
                {enrolledInfo ? (
                  <Link
                    to={`/student/courses/${course.id}`}
                    className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#355C7D] to-[#6C5B7B] text-white text-xs font-bold hover:opacity-95 transition"
                  >
                    Enter Classroom →
                  </Link>
                ) : (
                  <button
                    onClick={() => handleEnroll(course.id)}
                    disabled={enrollingId === course.id}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#F67280] text-white text-xs font-bold hover:bg-[#C06C84] transition disabled:opacity-60"
                  >
                    {enrollingId === course.id ? 'Enrolling...' : 'Enroll Now'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
