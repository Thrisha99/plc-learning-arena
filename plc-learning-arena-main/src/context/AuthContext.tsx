import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { User, Badge } from '../types';
import { ALL_BADGES } from '../data/badgesData';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  register: (userData: {
    fullName: string;
    email: string;
    password: string;
    college: string;
    branch: string;
    year: string;
    role?: 'student' | 'faculty' | 'admin';
  }) => Promise<{ success: boolean; error?: string; verificationCode?: string }>;
  verifyEmail: (email: string, code: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string; resetCode?: string }>;
  resetPassword: (email: string, code: string, newPass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (fields: Partial<User>) => Promise<void>;
  completeLesson: (lessonId: string, xpEarned: number) => Promise<void>;
  completeChallenge: (challengeId: string, xpEarned: number, category: string) => Promise<void>;
  earnCertificate: (certId: string) => Promise<void>;
  recordGameResult: (result: {
    gameId: string;
    gameTitle: string;
    score: number;
    accuracy: number;
    timeSeconds: number;
    collisions: number;
    stars: number;
    xpEarned: number;
    details?: string;
  }) => Promise<{ success: boolean; newBadges?: string[]; newLots?: string[] }>;
  recordPLCGameResult: (result: {
    gameId: string;
    gameTitle: string;
    levelNumber: number;
    score: number;
    maxScore: number;
    timeSeconds: number;
    stars: number;
    xpEarned: number;
    coinsEarned: number;
    details?: string;
    skillCategory?: string;
  }) => Promise<{ success: boolean; newBadges?: string[]; levelUp?: { isLevelUp: boolean; oldLevel: number; newLevel: number } }>;
  buyReward: (rewardId: string, cost: number) => Promise<{ success: boolean; error?: string }>;
  levelUpInfo: { oldLevel: number; newLevel: number; oldTitle: string; newTitle: string } | null;
  clearLevelUpInfo: () => void;
  recentlyUnlockedBadge: Badge | null;
  clearRecentBadge: () => void;
  resetProgress: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'plc_arena_jwt_token';
const USER_CACHE_KEY = 'plc_arena_user_cache';

export const calculateLevelFromXp = (xp: number): number => {
  if (xp <= 0) return 1;
  if (xp >= 25000) return 50;
  const raw = Math.floor(Math.pow(xp / 25000, 0.6) * 49) + 1;
  return Math.min(50, Math.max(1, raw));
};

export const getRoleTitleForLevel = (level: number): string => {
  if (level >= 10) return 'PLC Legend';
  if (level === 9) return 'Master Integrator';
  if (level === 8) return 'Industrial Architect';
  if (level === 7) return 'PLC Expert';
  if (level === 6) return 'Automation Specialist';
  if (level === 5) return 'Senior Engineer';
  if (level === 4) return 'Engineer';
  if (level === 3) return 'Technician';
  if (level === 2) return 'Operator';
  return 'Beginner';
};

export const getNextLevelXp = (level: number): number => {
  if (level >= 50) return 25000;
  const nextLvl = level + 1;
  return Math.round(Math.pow((nextLvl - 1) / 49, 1 / 0.6) * 25000);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [recentlyUnlockedBadge, setRecentlyUnlockedBadge] = useState<Badge | null>(null);
  const [levelUpInfo, setLevelUpInfo] = useState<{ oldLevel: number; newLevel: number; oldTitle: string; newTitle: string } | null>(null);

  const clearLevelUpInfo = () => setLevelUpInfo(null);

  // Check saved session on app mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
        if (!storedToken) {
          setUser(null);
          setToken(null);
          setIsLoading(false);
          return;
        }

        setToken(storedToken);

        // Fetch fresh profile from backend
        const response = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${storedToken}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));
          } else {
            // Token rejected
            logout();
          }
        } else {
          // Token invalid or expired
          logout();
        }
      } catch (err) {
        console.warn('Network error checking auth token:', err);
        // Fallback to cache if offline
        const cached = localStorage.getItem(USER_CACHE_KEY);
        if (cached) {
          try {
            setUser(JSON.parse(cached));
          } catch {}
        }
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const checkBadgeUnlocks = (currentUser: User, newlyEarnedBadges: string[] = []): string[] => {
    const existing = new Set(currentUser.unlockedBadges || []);
    const toUnlock: string[] = [...newlyEarnedBadges];

    if (!existing.has('badge-first-login')) toUnlock.push('badge-first-login');
    if (!existing.has('badge-first-lesson') && currentUser.completedLessons.length >= 1) toUnlock.push('badge-first-lesson');
    if (!existing.has('badge-plc-explorer') && currentUser.completedLessons.length >= 5) toUnlock.push('badge-plc-explorer');
    if (!existing.has('badge-first-challenge') && currentUser.completedChallenges.length >= 1) toUnlock.push('badge-first-challenge');
    if (!existing.has('badge-automation-engineer') && (currentUser.level >= 10 || currentUser.xp >= 2500)) toUnlock.push('badge-automation-engineer');
    if (!existing.has('badge-7-day-streak') && currentUser.streak >= 7) toUnlock.push('badge-7-day-streak');
    if (!existing.has('badge-30-day-streak') && currentUser.streak >= 30) toUnlock.push('badge-30-day-streak');
    if (!existing.has('badge-plc-master') && (currentUser.level >= 30 || currentUser.xp >= 10000)) toUnlock.push('badge-plc-master');

    const fresh = toUnlock.filter(id => !existing.has(id));
    if (fresh.length > 0) {
      const firstNewBadge = ALL_BADGES.find(b => b.id === fresh[0]);
      if (firstNewBadge) {
        setRecentlyUnlockedBadge(firstNewBadge);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore
        }
      }
    }

    return Array.from(new Set([...(currentUser.unlockedBadges || []), ...toUnlock]));
  };

  const login = async (email: string, pass: string, rememberMe = false): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: pass, rememberMe })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to authenticate. Check credentials.' };
      }

      setToken(data.token);
      setUser(data.user);

      if (rememberMe) {
        localStorage.setItem(TOKEN_KEY, data.token);
      } else {
        sessionStorage.setItem(TOKEN_KEY, data.token);
        localStorage.removeItem(TOKEN_KEY);
      }
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network connection failed. Please retry.' };
    }
  };

  const register = async (userData: {
    fullName: string;
    email: string;
    password: string;
    college: string;
    branch: string;
    year: string;
    role?: 'student' | 'faculty' | 'admin';
  }): Promise<{ success: boolean; error?: string; verificationCode?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Registration failed.' };
      }

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));

      return {
        success: true,
        verificationCode: data.verificationCode
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Server connection error.' };
    }
  };

  const verifyEmail = async (email: string, code: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Verification failed.' };
      }

      if (user) {
        const updated = { ...user, isEmailVerified: true };
        setUser(updated);
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updated));
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Connection error.' };
    }
  };

  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string; resetCode?: string }> => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to process request.' };
      }

      return { success: true, resetCode: data.resetCode };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error.' };
    }
  };

  const resetPassword = async (email: string, code: string, newPass: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, resetCode: code, newPassword: newPass })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to reset password.' };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error.' };
    }
  };

  const logout = () => {
    try {
      const currentToken = token || localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
      if (currentToken) {
        fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${currentToken}`
          }
        }).catch(() => {});
      }
    } catch {}

    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_CACHE_KEY);
    setUser(null);
    setToken(null);
  };

  const syncProgressToBackend = async (payload: Partial<User>) => {
    const currentToken = token || localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (!currentToken) return;

    try {
      const res = await fetch('/api/user/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentToken}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));
        }
      }
    } catch (err) {
      console.warn('Background sync failed:', err);
    }
  };

  const updateUser = async (fields: Partial<User>) => {
    if (!user) return;
    const currentToken = token || localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (!currentToken) return;

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${currentToken}`
        },
        body: JSON.stringify(fields)
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));
        }
      }
    } catch (err) {
      console.error('Update profile error:', err);
    }
  };

  const completeLesson = async (lessonId: string, xpEarned: number) => {
    if (!user) return;
    const isNew = !user.completedLessons.includes(lessonId);
    const newCompletedLessons = isNew ? [...user.completedLessons, lessonId] : user.completedLessons;
    const addedXp = isNew ? xpEarned : Math.floor(xpEarned * 0.2);
    const newXp = user.xp + addedXp;
    const newLevel = calculateLevelFromXp(newXp);

    let updatedUser: User = {
      ...user,
      xp: newXp,
      level: newLevel,
      completedLessons: newCompletedLessons
    };

    const newBadges = checkBadgeUnlocks(updatedUser);
    updatedUser.unlockedBadges = newBadges;

    // Update UI immediately (optimistic)
    setUser(updatedUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser));

    // Persist to database
    await syncProgressToBackend({
      xp: newXp,
      level: newLevel,
      completedLessons: newCompletedLessons,
      unlockedBadges: newBadges
    });
  };

  const completeChallenge = async (challengeId: string, xpEarned: number, category: string) => {
    if (!user) return;
    const isNew = !user.completedChallenges.includes(challengeId);
    const newCompletedChallenges = isNew ? [...user.completedChallenges, challengeId] : user.completedChallenges;
    const addedXp = isNew ? xpEarned : Math.floor(xpEarned * 0.25);
    const newXp = user.xp + addedXp;
    const newLevel = calculateLevelFromXp(newXp);

    let updatedUser: User = {
      ...user,
      xp: newXp,
      level: newLevel,
      completedChallenges: newCompletedChallenges
    };

    const newlyEarnedBadges: string[] = [];
    if (category === 'Timers') {
      const timerCount = newCompletedChallenges.filter(id => id.startsWith('plc-1')).length;
      if (timerCount >= 5) newlyEarnedBadges.push('badge-timer-master');
    }
    if (category === 'Counters') {
      const counterCount = newCompletedChallenges.filter(id => id.startsWith('plc-2')).length;
      if (counterCount >= 5) newlyEarnedBadges.push('badge-counter-champion');
    }
    if (category === 'Ladder Logic') {
      const ladderCount = newCompletedChallenges.filter(id => id.startsWith('plc-0')).length;
      if (ladderCount >= 8) newlyEarnedBadges.push('badge-ladder-logic-expert');
    }

    const newBadges = checkBadgeUnlocks(updatedUser, newlyEarnedBadges);
    updatedUser.unlockedBadges = newBadges;

    setUser(updatedUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser));

    await syncProgressToBackend({
      xp: newXp,
      level: newLevel,
      completedChallenges: newCompletedChallenges,
      unlockedBadges: newBadges
    });
  };

  const earnCertificate = async (certId: string) => {
    if (!user) return;
    if (user.earnedCertificates.includes(certId)) return;
    const newCerts = [...user.earnedCertificates, certId];
    const updatedUser: User = {
      ...user,
      earnedCertificates: newCerts
    };

    setUser(updatedUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser));

    await syncProgressToBackend({
      earnedCertificates: newCerts
    });
  };

  const recordGameResult = async (result: {
    gameId: string;
    gameTitle: string;
    score: number;
    accuracy: number;
    timeSeconds: number;
    collisions: number;
    stars: number;
    xpEarned: number;
    details?: string;
  }): Promise<{ success: boolean; newBadges?: string[]; newLots?: string[] }> => {
    if (!user) return { success: false };

    try {
      const storedToken = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        const res = await fetch('/api/parking/game-result', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${storedToken}`
          },
          body: JSON.stringify(result)
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));

            if (data.newBadges && data.newBadges.length > 0) {
              const firstBadge = ALL_BADGES.find(b => b.id === data.newBadges[0]);
              if (firstBadge) setRecentlyUnlockedBadge(firstBadge);
              try {
                confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
              } catch {}
            } else if (result.stars === 3) {
              try {
                confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
              } catch {}
            }

            return { success: true, newBadges: data.newBadges, newLots: data.newLots };
          }
        }
      }
    } catch (err) {
      console.warn('Network error recording game result:', err);
    }

    // Client-side fallback if offline or request fails
    const newRecord = {
      id: `gm_${Date.now()}`,
      gameId: result.gameId,
      gameTitle: result.gameTitle,
      score: result.score,
      accuracy: result.accuracy,
      timeSeconds: result.timeSeconds,
      xpEarned: result.xpEarned,
      collisions: result.collisions,
      stars: result.stars,
      playedAt: new Date().toISOString(),
      details: result.details
    };

    const newXp = (user.xp || 0) + result.xpEarned;
    const newLevel = calculateLevelFromXp(newXp);
    const updatedHistory = [newRecord, ...(user.gameHistory || [])].slice(0, 100);
    const updatedLots = [...(user.unlockedParkingLots || ['lot-downtown-surface'])];
    if (newLevel >= 5 && !updatedLots.includes('lot-neotokyo-underground')) updatedLots.push('lot-neotokyo-underground');
    if (newLevel >= 12 && !updatedLots.includes('lot-cyberpunk-skyway')) updatedLots.push('lot-cyberpunk-skyway');
    if (newLevel >= 22 && !updatedLots.includes('lot-airport-terminal')) updatedLots.push('lot-airport-terminal');
    if (newLevel >= 35 && !updatedLots.includes('lot-ai-ev-supercharging')) updatedLots.push('lot-ai-ev-supercharging');

    const updatedUser: User = {
      ...user,
      xp: newXp,
      level: newLevel,
      gameHistory: updatedHistory,
      unlockedParkingLots: updatedLots,
      parkingHighScores: {
        ...(user.parkingHighScores || {}),
        [result.gameId]: Math.max(user.parkingHighScores?.[result.gameId] || 0, result.score)
      }
    };

    setUser(updatedUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser));
    return { success: true };
  };

  const clearRecentBadge = () => {
    setRecentlyUnlockedBadge(null);
  };

  const resetProgress = async () => {
    if (!user) return;
    const resetUser: User = {
      ...user,
      xp: 0,
      level: 1,
      streak: 0,
      completedLessons: [],
      completedChallenges: [],
      unlockedBadges: [],
      earnedCertificates: [],
      gameHistory: [],
      unlockedParkingLots: ['lot-downtown-surface'],
      parkingHighScores: {}
    };

    setUser(resetUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(resetUser));

    await syncProgressToBackend({
      xp: 0,
      level: 1,
      streak: 0,
      completedLessons: [],
      completedChallenges: [],
      unlockedBadges: [],
      earnedCertificates: []
    });
  };

  const recordPLCGameResult = async (result: {
    gameId: string;
    gameTitle: string;
    levelNumber: number;
    score: number;
    maxScore: number;
    timeSeconds: number;
    stars: number;
    xpEarned: number;
    coinsEarned: number;
    details?: string;
    skillCategory?: string;
  }): Promise<{ success: boolean; newBadges?: string[]; levelUp?: { isLevelUp: boolean; oldLevel: number; newLevel: number } }> => {
    if (!user) return { success: false };

    try {
      const storedToken = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        const res = await fetch('/api/game-center/result', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${storedToken}`
          },
          body: JSON.stringify(result)
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));

            if (data.levelUp && data.levelUp.isLevelUp) {
              const oldTitle = getRoleTitleForLevel(data.levelUp.oldLevel);
              const newTitle = getRoleTitleForLevel(data.levelUp.newLevel);
              setLevelUpInfo({
                oldLevel: data.levelUp.oldLevel,
                newLevel: data.levelUp.newLevel,
                oldTitle,
                newTitle
              });
              try {
                confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
              } catch {}
            }

            if (data.newBadges && data.newBadges.length > 0) {
              const firstBadge = ALL_BADGES.find(b => b.id === data.newBadges[0]);
              if (firstBadge) setRecentlyUnlockedBadge(firstBadge);
              try {
                confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
              } catch {}
            } else if (result.stars === 3) {
              try {
                confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
              } catch {}
            }

            return { success: true, newBadges: data.newBadges, levelUp: data.levelUp };
          }
        }
      }
    } catch (err) {
      console.warn('Network error recording PLC game result:', err);
    }

    // Client fallback
    const oldLevel = user.level || 1;
    const newXp = (user.xp || 0) + result.xpEarned;
    const newLevel = calculateLevelFromXp(newXp);
    const newCoins = (user.coins || 150) + result.coinsEarned + (result.stars === 3 ? 25 : 0);
    const isLevelUp = newLevel > oldLevel;

    const newRecord = {
      id: `plc_gm_${Date.now()}`,
      gameId: result.gameId as any,
      gameTitle: result.gameTitle,
      levelNumber: result.levelNumber,
      score: result.score,
      maxScore: result.maxScore,
      timeSeconds: result.timeSeconds,
      stars: result.stars,
      xpEarned: result.xpEarned,
      coinsEarned: result.coinsEarned,
      playedAt: new Date().toISOString(),
      details: result.details
    };

    const updatedUser: User = {
      ...user,
      xp: newXp,
      level: newLevel,
      coins: newCoins,
      gameCenterHistory: [newRecord, ...(user.gameCenterHistory || [])]
    };

    if (isLevelUp) {
      setLevelUpInfo({
        oldLevel,
        newLevel,
        oldTitle: getRoleTitleForLevel(oldLevel),
        newTitle: getRoleTitleForLevel(newLevel)
      });
      try {
        confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
      } catch {}
    }

    setUser(updatedUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser));
    return { success: true, levelUp: { isLevelUp, oldLevel, newLevel } };
  };

  const buyReward = async (rewardId: string, cost: number): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'Not authenticated' };
    if ((user.coins || 0) < cost) return { success: false, error: 'Insufficient coins' };

    try {
      const storedToken = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        const res = await fetch('/api/game-center/buy-reward', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${storedToken}`
          },
          body: JSON.stringify({ rewardId, cost })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem(USER_CACHE_KEY, JSON.stringify(data.user));
            try {
              confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
            } catch {}
            return { success: true };
          }
        }
      }
    } catch (err) {
      console.warn('Error buying reward:', err);
    }

    // Client fallback
    const updatedUser: User = {
      ...user,
      coins: (user.coins || 150) - cost,
      purchasedRewards: [...(user.purchasedRewards || []), rewardId]
    };
    setUser(updatedUser);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(updatedUser));
    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
    } catch {}
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        verifyEmail,
        forgotPassword,
        resetPassword,
        logout,
        updateUser,
        completeLesson,
        completeChallenge,
        earnCertificate,
        recordGameResult,
        recordPLCGameResult,
        buyReward,
        levelUpInfo,
        clearLevelUpInfo,
        recentlyUnlockedBadge,
        clearRecentBadge,
        resetProgress
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
