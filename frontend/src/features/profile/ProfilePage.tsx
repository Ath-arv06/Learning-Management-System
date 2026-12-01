import React, { useEffect, useRef, useState } from 'react';
import { apiClient } from '../../lib/api-client';
import { useAuth } from '../auth/AuthContext';
import {
  Camera,
  Upload,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  User as UserIcon,
  Phone,
  Mail,
  Building,
  Briefcase,
  GraduationCap
} from 'lucide-react';

interface ProfileResponse {
  id: number;
  uuid: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string | null;
  avatarUrl: string | null;
  bio: string | null;
  roles: string[];
  studentProfile?: {
    studentIdNumber: string;
    admissionYear: number;
    currentSemester: number;
    cumulativeGpa: number;
    departmentName: string;
  };
  instructorProfile?: {
    employeeCode: string;
    designation: string;
    qualification: string;
    officeLocation: string | null;
    officeHours: string | null;
    departmentName: string;
  };
}

function resizeImageToDataUrl(source: HTMLImageElement | HTMLVideoElement, maxSize = 320): string {
  const canvas = document.createElement('canvas');
  const srcWidth = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const srcHeight = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
  const size = Math.min(srcWidth, srcHeight) || maxSize;
  const sx = Math.max(0, (srcWidth - size) / 2);
  const sy = Math.max(0, (srcHeight - size) / 2);

  canvas.width = maxSize;
  canvas.height = maxSize;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(source, sx, sy, size, size, 0, 0, maxSize, maxSize);
  }
  return canvas.toDataURL('image/jpeg', 0.82);
}

export const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Role-specific editable fields
  const [currentSemester, setCurrentSemester] = useState('4');
  const [designation, setDesignation] = useState('');
  const [qualification, setQualification] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [officeHours, setOfficeHours] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Camera modal state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    apiClient
      .get<ProfileResponse>('/profile/me')
      .then((res) => {
        const p = res.data;
        setProfile(p);
        setFirstName(p.firstName || '');
        setLastName(p.lastName || '');
        setPhoneNumber(p.phoneNumber || '');
        setBio(p.bio || '');
        setAvatarUrl(p.avatarUrl || null);

        if (p.studentProfile) {
          setCurrentSemester(String(p.studentProfile.currentSemester || 1));
        }
        if (p.instructorProfile) {
          setDesignation(p.instructorProfile.designation || '');
          setQualification(p.instructorProfile.qualification || '');
          setOfficeLocation(p.instructorProfile.officeLocation || '');
          setOfficeHours(p.instructorProfile.officeHours || '');
        }
      })
      .catch(() => setError('Unable to load your profile details.'))
      .finally(() => setLoading(false));
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
    setCameraError(null);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleOpenCamera = async () => {
    setCameraError(null);
    setCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Camera access denied or unavailable. Please allow camera permission or upload from gallery.');
    }
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const dataUrl = resizeImageToDataUrl(videoRef.current, 320);
    setAvatarUrl(dataUrl);
    setMessage('Photo captured! Click "Save Profile" to store it.');
    stopCamera();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const compressed = resizeImageToDataUrl(img, 320);
        setAvatarUrl(compressed);
        setError(null);
        setMessage('Photo loaded from gallery! Click "Save Profile" to store it.');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const payload: Record<string, unknown> = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phoneNumber.trim(),
        bio: bio.trim(),
        avatarUrl
      };

      if (profile?.studentProfile) {
        payload.currentSemester = Number(currentSemester);
      }
      if (profile?.instructorProfile) {
        payload.designation = designation.trim();
        payload.qualification = qualification.trim();
        payload.officeLocation = officeLocation.trim();
        payload.officeHours = officeHours.trim();
      }

      const res = await apiClient.put<ProfileResponse>('/profile/me', payload);
      setProfile(res.data);
      if (user) {
        setUser({
          ...user,
          firstName: res.data.firstName,
          lastName: res.data.lastName,
          fullName: res.data.fullName,
          avatarUrl: res.data.avatarUrl || undefined
        });
      }
      setMessage('Your profile and photo have been saved!');
    } catch {
      setError('Failed to save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        Loading your profile settings...
      </div>
    );
  }

  const initials = `${firstName?.[0] || 'U'}${lastName?.[0] || ''}`.toUpperCase();
  const isInstructor = Boolean(profile?.instructorProfile);
  const isStudent = Boolean(profile?.studentProfile);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-[#355C7D]">My Profile &amp; Photo</h1>
        <p className="text-sm text-[#6C5B7B] mt-0.5">
          Update your personal details and upload a profile photo from your gallery or live camera.
        </p>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 mr-2 shrink-0 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center text-sm text-rose-700">
          <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Avatar & Photo Upload Card */}
        <div className="bg-white rounded-2xl border border-[#F8B195]/40 p-6 shadow-sm flex flex-col items-center text-center">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile?.fullName || 'Profile'}
                className="w-28 h-28 rounded-full object-cover border-4 border-[#F8B195]/50 shadow-md"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#355C7D] to-[#C06C84] text-white flex items-center justify-center text-3xl font-extrabold shadow-md">
                {initials}
              </div>
            )}
          </div>

          <h2 className="text-lg font-extrabold text-[#355C7D] mt-4">
            {firstName} {lastName}
          </h2>
          <p className="text-xs text-[#6C5B7B] mt-0.5">{profile?.email}</p>

          <span className="mt-2 px-3 py-1 rounded-full bg-[#F8B195]/25 text-[#355C7D] text-xs font-bold">
            {isInstructor
              ? profile?.instructorProfile?.employeeCode || 'Faculty'
              : profile?.studentProfile?.studentIdNumber || 'Student'}
          </span>

          {/* Photo Action Buttons */}
          <div className="w-full space-y-2.5 mt-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#355C7D] text-white text-xs font-bold hover:bg-[#2B4B66] transition shadow-sm"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload from Gallery
            </button>

            <button
              type="button"
              onClick={handleOpenCamera}
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#F67280] text-white text-xs font-bold hover:bg-[#C06C84] transition shadow-sm"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photo (Live Camera)
            </button>

            {avatarUrl && (
              <button
                type="button"
                onClick={() => {
                  setAvatarUrl(null);
                  setMessage('Photo removed. Click "Save Profile" to confirm.');
                }}
                className="w-full inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-rose-50 hover:text-rose-600 transition"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Remove Photo
              </button>
            )}
          </div>
        </div>

        {/* Right Basic Information Form */}
        <form
          onSubmit={handleSave}
          className="md:col-span-2 bg-white rounded-2xl border border-[#F8B195]/40 p-6 shadow-sm space-y-5"
        >
          <h3 className="text-base font-extrabold text-[#355C7D] border-b border-slate-100 pb-3">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                First Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#C06C84] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                Last Name
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#C06C84] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                />
              </div>
            </div>
          </div>

          {isStudent && profile?.studentProfile && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1 flex items-center">
                  <Building className="w-3.5 h-3.5 mr-1 text-[#C06C84]" /> Department
                </label>
                <input
                  type="text"
                  disabled
                  value={profile.studentProfile.departmentName || 'Computer Science & Engineering'}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1 flex items-center">
                  <GraduationCap className="w-3.5 h-3.5 mr-1 text-[#C06C84]" /> Current Semester
                </label>
                <select
                  value={currentSemester}
                  onChange={(e) => setCurrentSemester(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {isInstructor && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1 flex items-center">
                  <Briefcase className="w-3.5 h-3.5 mr-1 text-[#C06C84]" /> Designation
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="Associate Professor"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                  Qualification
                </label>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="Ph.D. in Computer Science"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                  Office Location
                </label>
                <input
                  type="text"
                  value={officeLocation}
                  onChange={(e) => setOfficeLocation(e.target.value)}
                  placeholder="Block B, Room 304"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
                  Office Hours
                </label>
                <input
                  type="text"
                  value={officeHours}
                  onChange={(e) => setOfficeHours(e.target.value)}
                  placeholder="Tue & Thu 2:00 PM - 4:00 PM"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#6C5B7B] uppercase mb-1">
              Academic Bio / About
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a brief introduction, research interests, or academic goals..."
              className="w-full p-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C06C84]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#355C7D] to-[#6C5B7B] text-white text-sm font-bold hover:opacity-95 transition shadow-md disabled:opacity-60"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* Live Camera Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#355C7D] flex items-center">
                <Camera className="w-5 h-5 mr-2 text-[#F67280]" />
                Take Profile Photo
              </h3>
              <button
                type="button"
                onClick={stopCamera}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cameraError ? (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                {cameraError}
              </div>
            ) : (
              <div className="rounded-2xl overflow-hidden bg-slate-900 aspect-square flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={stopCamera}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              {!cameraError && (
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="px-5 py-2 text-sm font-bold bg-[#F67280] text-white rounded-xl hover:bg-[#C06C84] transition"
                >
                  Capture Photo
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
