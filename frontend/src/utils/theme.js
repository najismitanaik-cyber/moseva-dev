// Dynamic Role-Based Design Token System for MoSeva

export const themes = {
  patron: {
    primary: '#2563EB',
    secondary: '#3B82F6',
    accent: '#60A5FA',
    bg: '#F8FAFC',
    cardBg: '#FFFFFF',
    text: '#0F172A',
    muted: '#64748B',
    border: '#E2E8F0',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
    glow: 'rgba(37, 99, 235, 0.08)'
  },
  service_partner: {
    primary: '#F97316',
    secondary: '#FB923C',
    accent: '#FDBA74',
    bg: '#FFF7ED',
    cardBg: '#FFFFFF',
    text: '#0F172A',
    muted: '#64748B',
    border: '#FFE4E6', // Soft warm border
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    gradient: 'linear-gradient(135deg, #F97316 0%, #FB923C 100%)',
    glow: 'rgba(249, 115, 22, 0.08)'
  },
  admin: {
    primary: '#7C3AED',
    secondary: '#8B5CF6',
    accent: '#A78BFA',
    bg: '#F5F3FF',
    cardBg: '#FFFFFF',
    text: '#0F172A',
    muted: '#64748B',
    border: '#E9D5FF', // Soft purple border
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%)',
    glow: 'rgba(124, 58, 237, 0.08)'
  }
};

themes.guest = themes.patron;
themes.steward = themes.admin;
themes.superadmin = themes.admin;
