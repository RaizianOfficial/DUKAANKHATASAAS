import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  KeyRound,
  FileText,
  Copy,
  Check,
  Calendar,
  Save,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface AdminProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminProfileModal: React.FC<AdminProfileModalProps> = ({ isOpen, onClose }) => {
  const { userProfile, updateAdminProfile, changeAdminPassword } = useAuth();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'account'>('profile');

  // Profile Form State
  const [name, setName] = useState(userProfile?.name || '');
  const [bio, setBio] = useState(userProfile?.bio || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [passSuccessMsg, setPassSuccessMsg] = useState<string | null>(null);
  const [passErrorMsg, setPassErrorMsg] = useState<string | null>(null);

  // Copy state for UID
  const [copiedUid, setCopiedUid] = useState(false);

  if (!isOpen) return null;

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 10) score += 25;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 25;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 25;
    return score;
  };

  const passStrength = getPasswordStrength(newPassword);

  const getStrengthBadge = (score: number) => {
    if (score <= 25) return { label: 'Weak', color: 'bg-red-500/20 text-red-400 border-red-500/30' };
    if (score <= 50) return { label: 'Fair', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
    if (score <= 75) return { label: 'Good', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };
    return { label: 'Strong', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
  };

  // Quick preset bio templates
  const bioSuggestions = [
    'Platform Administrator & Founder 🚀',
    'Lead Systems Architect | DukaanKhata 💻',
    'Super Admin • Managing Enterprise Tenants 🛡️',
    'Operations & Growth Lead 📈',
  ];

  // Handle Profile Update
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErrorMsg(null);
    setProfileSuccessMsg(null);
    setIsSavingProfile(true);

    try {
      await updateAdminProfile({
        name: name.trim(),
        bio: bio.trim(),
        phone: phone.trim(),
      });
      setProfileSuccessMsg('Profile updated successfully!');
      setTimeout(() => setProfileSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      setProfileErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handle Password Update
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErrorMsg(null);
    setPassSuccessMsg(null);

    if (!currentPassword) {
      setPassErrorMsg('Please enter your current password.');
      return;
    }

    if (newPassword.length < 6) {
      setPassErrorMsg('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassErrorMsg('New passwords do not match.');
      return;
    }

    setIsChangingPass(true);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      setPassSuccessMsg('Password changed successfully! You can now use your new password.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPassSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error('Failed to change password:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setPassErrorMsg('Current password is incorrect. Please verify and try again.');
      } else if (err.code === 'auth/weak-password') {
        setPassErrorMsg('New password is too weak. Please use a stronger password.');
      } else {
        setPassErrorMsg(err.message || 'Failed to update password.');
      }
    } finally {
      setIsChangingPass(false);
    }
  };

  const handleCopyUid = () => {
    if (userProfile?.id) {
      navigator.clipboard.writeText(userProfile.id);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl bg-[#121215] border border-white/[0.12] rounded-3xl p-5 sm:p-7 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-sm shadow-inner">
              {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">Admin Profile & Settings</h3>
                <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Admin
                </span>
              </div>
              <p className="text-xs text-zinc-400 truncate max-w-[280px] sm:max-w-md">
                {userProfile?.email}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 transition-all"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-white/15 text-white shadow-sm border border-white/10'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile & Bio</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'security'
                ? 'bg-white/15 text-white shadow-sm border border-white/10'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Password & Security</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'account'
                ? 'bg-white/15 text-white shadow-sm border border-white/10'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Account Details</span>
          </button>
        </div>

        {/* TAB 1: PROFILE & BIO */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            {profileSuccessMsg && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs animate-fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{profileSuccessMsg}</span>
              </div>
            )}

            {profileErrorMsg && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{profileErrorMsg}</span>
              </div>
            )}

            {/* Display Name */}
            <div>
              <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5 mb-1.5">
                <User className="w-3.5 h-3.5 text-zinc-400" />
                <span>Admin Full Name / Display Name</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunny Sharma"
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
              />
            </div>

            {/* Bio Field with Char Count & Suggestions */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Bio (About Me)</span>
                </label>
                <span className={`text-[10px] font-mono ${bio.length > 230 ? 'text-amber-400' : 'text-zinc-500'}`}>
                  {bio.length} / 250
                </span>
              </div>
              <textarea
                value={bio}
                onChange={(e) => {
                  if (e.target.value.length <= 250) {
                    setBio(e.target.value);
                  }
                }}
                rows={3}
                placeholder="Write a short bio describing your role, focus, or platform responsibilities (like Twitter/GitHub bio)..."
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none resize-none leading-relaxed"
              />

              {/* Bio Quick Suggestions */}
              <div className="mt-2 space-y-1.5">
                <p className="text-[11px] text-zinc-500">Quick bio ideas (click to set):</p>
                <div className="flex flex-wrap gap-1.5">
                  {bioSuggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setBio(suggestion)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-zinc-200 transition-all text-left"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Card Preview */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">
                Live Header Preview
              </span>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-xs uppercase">
                  {name ? name.charAt(0) : 'A'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {name || userProfile?.email || 'Platform Admin'}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {bio || 'No bio specified yet. Add one above!'}
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Phone & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Phone Number</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5 mb-1.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Admin Email (Primary Auth)</span>
                </label>
                <input
                  type="email"
                  value={userProfile?.email || ''}
                  disabled
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-zinc-500 bg-white/[0.02] cursor-not-allowed border-white/5"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Profile & Bio</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: PASSWORD & SECURITY */}
        {activeTab === 'security' && (
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-200/90 leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <span>
                To protect your DukaanKhata SaaS platform, please enter your current password to verify your identity before setting a new one.
              </span>
            </div>

            {passSuccessMsg && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs animate-fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{passSuccessMsg}</span>
              </div>
            )}

            {passErrorMsg && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passErrorMsg}</span>
              </div>
            )}

            {/* Current Password */}
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                Current Password *
              </label>
              <div className="relative">
                <input
                  type={showCurrentPass ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current admin password"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">
                Default was <span className="font-mono text-zinc-400">Admin@123456</span> if recently initialized.
              </p>
            </div>

            {/* New Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  New Password *
                </label>
                {newPassword && (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${getStrengthBadge(passStrength).color}`}>
                    {getStrengthBadge(passStrength).label}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Strength Bar */}
              {newPassword && (
                <div className="w-full bg-white/10 h-1 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      passStrength <= 25
                        ? 'bg-red-500'
                        : passStrength <= 50
                        ? 'bg-amber-500'
                        : passStrength <= 75
                        ? 'bg-blue-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${passStrength}%` }}
                  />
                </div>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                Confirm New Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-[11px] text-red-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Passwords do not match
                </p>
              )}
              {confirmPassword && newPassword === confirmPassword && (
                <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Passwords match perfectly
                </p>
              )}
            </div>

            {/* Submit Password Change */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isChangingPass || !currentPassword || !newPassword || newPassword !== confirmPassword}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isChangingPass ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ACCOUNT DETAILS & METADATA */}
        {activeTab === 'account' && (
          <div className="space-y-3.5">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-zinc-400">Platform Role</span>
                <span className="font-mono font-semibold text-white px-2 py-0.5 rounded-md bg-white/10 border border-white/15">
                  Platform Admin (Superuser)
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-zinc-400">Account Status</span>
                <span className="font-semibold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  ACTIVE
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-zinc-400">Admin UID</span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-300">
                  <span className="truncate max-w-[160px] sm:max-w-[220px]">
                    {userProfile?.id}
                  </span>
                  <button
                    onClick={handleCopyUid}
                    title="Copy UID"
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all"
                  >
                    {copiedUid ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-zinc-400">Joined Platform</span>
                <span className="text-zinc-300 font-mono text-[11px] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Access Scope</span>
                <span className="text-zinc-300 text-[11px]">
                  Full Tenant Management & Provisioning
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
